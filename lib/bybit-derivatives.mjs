import path from 'node:path';

// Serialized inside the recovered Bybit worker, after its field initializers.
// The key, signer, private stream and UNIFIED wallet remain one connection.
export function isBybitTradingClose(row){return (!row.execType||['Trade','BustTrade','Settle'].includes(row.execType))&&Number(row.closedSize)>0&&Number(row.avgExitPrice)>0;}

function isBybitExpiryMarket(market){
 if(!market||market.option||market.isSpot)return false;
 const type=market.info?.contractType;
 if(type)return type==='LinearFutures'||type==='InverseFutures';
 // Older cached markets may lack contractType. A delivery time can also mark a delisting.
 return market.isExpiring===true&&/(?:-\d{1,2}[A-Z]{3}\d{2}|USD[FGHJKMNQUVXZ]\d{2})$/.test(market.symbol??'');
}

function bybitPositionDisplayFields(raw,market){
 const expiry=isBybitExpiryMarket(market),settlesInUsdc=market?.quote==='USDC';
 if(!expiry&&!settlesInUsdc)return;
 // The worker drops the raw position payload before sending it to the UI.
 return {
  ...(settlesInUsdc?{bybitPositionUpdatedAt:Number(raw.updatedTime),bybitPositionOpenedAt:Number(raw.openTime),bybitPositionSequence:String(raw.seq??'')}:{}),
  ...(expiry?{bybitExpiryPnl:{mark:Number(raw.markPrice),reported:parseFloat(raw.unrealisedPnl),sessionEntry:Number(raw.sessionAvgPrice)}}:{})
 };
}

// The UI uses USD. Inverse contracts settle the equivalent P&L in the base coin.
export function bybitExpiryDisplayPnl(exchange,position,ticker,market){
 if(!['bybit','bybitdemo','bybitinverse'].includes(exchange)||!isBybitExpiryMarket(market))return null;
 const inverse=market.isInverse===true;
 const snapshot=position.extra?.bybitExpiryPnl;
 const mark=Number(ticker?.mark);
 const entry=market.quote==='USDC'&&snapshot?.sessionEntry>0?snapshot.sessionEntry:Number(position.entryPrice);
 const qty=Math.abs(Number(inverse?position.extra?.contractsNative:position.contracts));
 const side=position.side==='long'?1:position.side==='short'?-1:0;
 const positive=value=>Number.isFinite(value)&&value>0;
 if(positive(mark)&&positive(entry)&&positive(qty)&&side){
  const change=side*qty*(mark-entry);
  const usd=inverse?change*(market.contractSize||1)/entry:change;
  if(Number.isFinite(usd))return {
   unrealizedPnl:usd,
   bybitExpiryPnlSource:'mark',
   ...(inverse?{extra:{...position.extra,unrealizedPnlNative:usd/mark}}:{})
  };
 }
 const reported=Number.isFinite(snapshot?.reported)?snapshot.reported:position.unrealizedPnl;
 const conversionMark=[snapshot?.mark,mark,entry].find(positive);
 return {
  unrealizedPnl:inverse&&conversionMark?reported*conversionMark:reported,
  bybitExpiryPnlSource:'position'
 };
}

export function installBybitDerivatives(exchange, PublicSocket, income){
 if(!['bybit','bybitdemo'].includes(exchange.name)||exchange._schizoDerivatives)return;
 exchange._schizoDerivatives=true;
 Object.defineProperty(exchange,'supportedCategories',{get:()=>['linear','inverse'],configurable:true});
 const original=name=>exchange[name].bind(exchange),market=symbol=>exchange.store.marketsBySymbol[symbol];
 let accountConfirmed=false;
 const unified=()=>accountConfirmed&&[5,6].includes(Number(exchange.unifiedMarginStatus));
 exchange._schizoInverseReady=unified;
 const oldCategory=original('getCategoryForSymbol');
 exchange.getCategoryForSymbol=symbol=>{
  const m=market(symbol);
  if(m)return m.option?'option':m.isInverse?'inverse':'linear';
  if(typeof symbol==='string'&&/^[A-Z0-9]+USD(?:[FGHJKMNQUVXZ]\d{2})?$/.test(symbol))return 'inverse';
  return oldCategory(symbol);
 };
 const accountInfo=original('fetchMarginAccountInfos');let accountInfoFlight;
 exchange.fetchMarginAccountInfos=()=>{
  if(!accountInfoFlight){accountConfirmed=false;accountInfoFlight=Promise.resolve().then(accountInfo).then(()=>{accountConfirmed=true;}).finally(()=>{accountInfoFlight=undefined;});}
  return accountInfoFlight;
 };
 const requireInverse=()=>{if(!unified())throw Error('Combined inverse trading requires a verified Bybit UTA 2.0 account. Refresh the connection or upgrade the account. Existing legacy inverse connections remain available.');};
 const verifyAccount=async()=>{if(accountInfoFlight||!accountConfirmed)await exchange.fetchMarginAccountInfos();};
 const prepareInverse=async orders=>{if(orders.some(o=>exchange.getCategoryForSymbol(o.symbol)==='inverse')){await verifyAccount();requireInverse();}};
 const placeOrder=original('placeOrder');
 exchange.placeOrder=async order=>{await prepareInverse([order]);return placeOrder(order);};
 const validate=original('validateOrderCapabilities');
 exchange.validateOrderCapabilities=order=>{
  validate(order);
  const m=market(order.symbol);if(!m||!m.active)throw Error('An active Bybit market is required: '+order.symbol);
  if(m.isInverse){requireInverse();const qty=Number(order.amount),step=Number(m.precision.amount),units=qty/step;
   if(!Number.isFinite(qty)||qty<=0||!Number.isFinite(step)||step<=0||Math.abs(units-Math.round(units))>1e-7)throw Error('Inverse quantity must use whole contract increments ('+step+' USD).');
  }
 };
 for(const name of ['placeOrders','placeBatchOrders','placeBatchOrdersForCategory','processBatch'])if(typeof exchange[name]==='function'){
  const submit=original(name);exchange[name]=async(...args)=>{const orders=Array.isArray(args[0])?args[0]:args[1];await prepareInverse(orders);orders.forEach(exchange.validateOrderCapabilities);return submit(...args);};
 }
 // Demo documents inverse single-order APIs, but limits batch APIs to linear/options.
 if(exchange.name==='bybitdemo'){
  const batch=original('placeBatchOrdersForCategory'),cancel=original('cancelOrdersHelper');
  exchange.placeBatchOrdersForCategory=async(category,orders)=>{
   if(category!=='inverse')return batch(category,orders);
   await prepareInverse(orders);orders.forEach(exchange.validateOrderCapabilities);const ids=[];
   for(const order of orders)ids.push(...await exchange.placeOrder(order));return ids;
  };
  exchange.cancelOrdersHelper=async(orders,category)=>{
   if(category!=='inverse')return cancel(orders,category);
   for(const order of orders){const {data}=await exchange.xhr.post('/v5/order/cancel',{category,symbol:order.symbol,orderId:order.id});
    if(Number(data?.retCode)!==0&&Number(data?.retCode)!==110001)throw Error(data?.retMsg||'Bybit Demo inverse cancellation failed.');
    exchange.retireCancelledOrders([order]);
   }
  };
 }
 if(typeof exchange.updateOrder==='function'){
  const amend=original('updateOrder');exchange.updateOrder=async packet=>{
   await prepareInverse([packet.order]);
   if(packet.update?.amount!==undefined)exchange.validateOrderCapabilities({...packet.order,...packet.update});
   else if(exchange.getCategoryForSymbol(packet.order.symbol)==='inverse')requireInverse();
   return amend(packet);
  };
 }
 const settle=original('getSettleCoinsForCategory');
 exchange.getSettleCoinsForCategory=category=>category==='inverse'?[undefined]:settle(category);
 // External linear-only services cannot provide the second category's instruments/feeds.
 exchange.initExternalPublicData=async()=>false;
 const marketsHelper=original('fetchMarketsHelper');
 exchange.fetchMarketsHelper=async category=>(await marketsHelper(category)).map(m=>({...m,category,isInverse:category==='inverse',settle:m.info?.settleCoin??(category==='inverse'?m.base:m.quote)}));
 const fetchMarkets=original('fetchMarkets');
 exchange.fetchMarkets=async()=>{
  const [linear,inverse]=await Promise.all([fetchMarkets(),exchange.fetchMarketsHelper('inverse')]);
  return [...new Map([...linear,...inverse].map(m=>[m.symbol,m])).values()];
 };
 exchange.fetchTickersRaw=async()=>{
  const rows=(await Promise.all(['linear','inverse'].map(c=>exchange.fetchTickersRawHelper(c)))).flat();
  if(rows.some(r=>!r))throw Error('Bybit derivatives tickers could not be refreshed.');return rows;
 };
 const parseTickers=original('parseTickers');
 exchange.parseTickers=rows=>parseTickers(rows).map(t=>{
  if(!market(t.symbol)?.isInverse)return t;
  const raw=rows.find(r=>r.symbol===t.symbol);return {...t,volume:Number(raw.turnover24h),quoteVolume:Number(raw.volume24h)};
 });
 const fetchOrders=original('fetchOrders'),fetchPositions=original('fetchPositions');
 exchange.fetchOrders=async()=>{
  const rows=await fetchOrders();if(!unified())return rows;
  const inverse=await exchange.fetchOrdersHelper('inverse',undefined);
  return exchange.preserveRecentlyPlacedOrders([...new Map([...rows,...inverse].map(o=>[o.id,o])).values()]);
 };
 exchange.fetchPositions=async symbols=>{
  if(symbols?.some(s=>exchange.getCategoryForSymbol(s)==='inverse'))requireInverse();
  if(symbols?.length)return fetchPositions(symbols);
  const rows=await fetchPositions();if(!unified())return rows;
  return exchange.dedupePositionsById([...rows,...await exchange.fetchPositionsHelper(undefined,'inverse',undefined,true)]);
 };
 const mapPosition=original('mapPosition');
 exchange.mapPosition=raw=>{
  const p=mapPosition(raw);if(!market(p.symbol)?.isInverse)return p;
  const native=Number(raw.size??0),ticker=exchange.store.tickersBySymbol[p.symbol],price=Number(raw.markPrice)||Number(ticker?.mark)||Number(ticker?.last)||p.entryPrice;
  if(native>0&&!(price>0))throw Error('Missing inverse mark price: '+p.symbol);
  return {...p,contracts:native?(native/price):0,notional:native,extra:{...p.extra,contractsNative:native,unrealizedPnlNative:p.unrealizedPnl}};
 };
 exchange.getRiskCloseAmount=p=>{
  const amount=market(p.symbol)?.isInverse?Number(p.extra?.contractsNative??p.info?.size):Number(p.contracts);
  if(!Number.isFinite(amount)||amount<=0)throw Error('A verified native close quantity is required for '+p.symbol);return amount;
 };
 const opposite=original('_hasFullSizedPositionOppositeSide');
 exchange._hasFullSizedPositionOppositeSide=(symbol,side,amount)=>market(symbol)?.isInverse?exchange.store.positions.some(p=>p.symbol===symbol&&p.side===(side==='buy'?'short':'long')&&Number(p.extra?.contractsNative)>0&&Number(p.extra.contractsNative)>=amount):opposite(symbol,side,amount);
 const exposure=()=>{
  const out={linear:{positions:0,notional:0,upnl:0},inverse:{positions:0,notional:0,upnl:0}};
  for(const p of exchange.store.positions){if(!(Number(p.contracts)>0))continue;const inverse=market(p.symbol)?.isInverse,c=out[inverse?'inverse':'linear'],ticker=exchange.store.tickersBySymbol[p.symbol];
   const rate=inverse?(Number(p.info?.markPrice)||Number(ticker?.mark)||Number(ticker?.last)):1;
   if(!(rate>0))throw Error('Missing USD mark for '+p.symbol);
   c.positions++;c.notional+=Math.abs(Number(p.notional)||0);c.upnl+=(Number(p.unrealizedPnl)||0)*rate;
  }return out;
 };
 const formatBalance=original('formatBalance');
 exchange.formatBalance=rows=>{
  const b=formatBalance(rows);if(!unified()||!b||!rows?.length)return b;
  const split=exposure(),upnl=split.linear.upnl+split.inverse.upnl,raw=rows[0],usd=v=>v!==''&&v!=null&&Number.isFinite(Number(v))?Number(v):undefined;
  // UTA isolated has no account-wide totals. Value each coin's equity in USD once.
  const coins=raw.coin??[],coinEquity=coins.length&&coins.every(c=>usd(c.usdValue)!==undefined)?coins.reduce((sum,c)=>sum+Number(c.usdValue),0):undefined;
  const equity=usd(raw.totalEquity)??coinEquity;if(equity===undefined)throw Error('Bybit did not provide a valued USD account equity.');
  const coinMargins=coins.map(c=>{
   const value=usd(c.usdValue),amount=usd(c.equity)??usd(c.walletBalance),rate=['USDT','USDC'].includes(c.coin)?1:amount&&value!==undefined?value/amount:undefined;
   const im=usd(c.totalPositionIM)??0,orders=usd(c.totalOrderIM)??0,mm=usd(c.totalPositionMM)??0;
   if(!(rate>0))return amount===0&&im===0&&orders===0&&mm===0?{used:0,free:0}:null;
   return {used:(im+orders+mm)*rate,free:Math.max(0,(amount-im-orders-(usd(c.locked)??0)-(usd(c.bonus)??0))*rate)};
  });
  const valued=coinMargins.length&&coinMargins.every(Boolean),used=usd(raw.totalInitialMargin)!==undefined?Number(raw.totalInitialMargin)+(usd(raw.totalMaintenanceMargin)??0):valued?coinMargins.reduce((s,c)=>s+c.used,0):undefined;
  const free=usd(raw.totalAvailableBalance)??(valued?coinMargins.reduce((s,c)=>s+c.free,0):undefined);
  if(used===undefined||free===undefined)throw Error('Bybit did not provide valued USD margin balances.');
  return {...b,total:equity-upnl,upnl,used,free,bybitDerivatives:{shared:true,mode:exchange.marginType,marginEstimated:usd(raw.totalAvailableBalance)===undefined,...split}};
 };
 const syncBalance=original('syncBalanceUpnlFromPositions');
 exchange.syncBalanceUpnlFromPositions=()=>{
  if(!unified())return syncBalance();const b=exchange.store.balance;if(!b)return;
  const split=exposure(),upnl=split.linear.upnl+split.inverse.upnl;
  exchange.store.update({balance:{...b,upnl,bybitDerivatives:{shared:true,mode:exchange.marginType,...split}}});
 };
 // The legacy inverse view uses base units for displayed remaining size.
 const local=original('recordRecentlyPlacedOrder');
 exchange.recordRecentlyPlacedOrder=o=>{
  if(market(o.symbol)?.isInverse){const t=exchange.store.tickersBySymbol[o.symbol],price=o.price||t?.mark||t?.last;
   o={...o,remaining:price?o.remaining/price:0,extra:{...o.extra,remainingNative:o.remaining}};
  }return local(o);
 };
 const mapOrder=original('mapOrder');
 exchange.mapOrder=raw=>mapOrder(raw).map(o=>{
  if(!market(o.symbol)?.isInverse)return o;
  const t=exchange.store.tickersBySymbol[o.symbol],price=Number(o.price)||Number(t?.mark)||Number(t?.last),synthetic=/__(?:stop_loss|take_profit)$/.test(o.id),native=synthetic?Number(o.amount):Number(o.extra?.remainingNative);
  return {...o,remaining:price>0?native/price:0,extra:{...o.extra,remainingNative:native}};
 });
 const localUpdate=original('applyLocalOrderUpdateAfterRestWrite');
 exchange.applyLocalOrderUpdateAfterRestWrite=(order,update)=>{
  localUpdate(order,update);if(!market(order.symbol)?.isInverse||!exchange.shouldUseLocalRestOrderLifecycleFallback())return;
  const current=exchange.store.orders.find(o=>o.id===order.id);if(!current)return;
  const native=Math.max(0,Number(update.amount??order.amount)-Number(order.filled||0)),t=exchange.store.tickersBySymbol[order.symbol],price=Number(update.price??order.price)||t?.mark||t?.last;
  const adjusted={...current,remaining:price?native/price:0,extra:{...current.extra,remainingNative:native}};
  const recent=exchange.recentlyPlacedOrders.get(order.id);if(recent)exchange.recentlyPlacedOrders.set(order.id,{...recent,order:adjusted});exchange.store.addOrUpdateOrders([adjusted]);
 };
 const history=original('fetchHistoricalOrders'),closed=original('fetchClosedPositionRows'),closedPnl=original('fetchClosedPnl');
 const categories=opts=>opts?.symbol?[exchange.getCategoryForSymbol(opts.symbol)]:opts?.category?[opts.category]:unified()?['linear','inverse']:['linear'];
 exchange.fetchHistoricalOrders=async opts=>{
  const rows=(await Promise.all(categories(opts).map(category=>history({...opts,category})))).flat();
  return rows.sort((a,b)=>b.createdTime-a.createdTime).slice(0,opts?.limit>0?opts.limit:undefined);
 };
 exchange.fetchClosedPositionRows=async opts=>{await verifyAccount();return(await Promise.all(categories(opts).map(category=>closed({...opts,category})))).flat();};
 exchange.fetchClosedPnl=async opts=>{await verifyAccount();return(await Promise.all(categories(opts).map(category=>closedPnl({...opts,category})))).flat().sort((a,b)=>b.closedTime-a.closedTime);};
 exchange.fetchIncomeHistory=async opts=>(await Promise.all(categories(opts).map(category=>income.fetchBybitIncomeHistory({...exchange.incomeContext,category},opts)))).flat();
 exchange.fetchIncomeHistoryRange=async(from,to,type)=>(await Promise.all(categories().map(category=>income.fetchBybitIncomeHistoryRange({...exchange.incomeContext,category},from,to,type)))).flat();
 const mode=original('changePositionMode');
 exchange.changePositionMode=async(hedged,symbol)=>{
  if(symbol&&exchange.getCategoryForSymbol(symbol)==='inverse'){requireInverse();if(hedged)throw Error('Bybit UTA 2.0 inverse contracts support one-way position mode only.');return;}
  return symbol?exchange.changePositionModeHelper(hedged,'linear',undefined,symbol):mode(hedged,symbol);
 };
 const inverse=new PublicSocket(exchange,'inverse'),linear=exchange.publicWebsocket;
 exchange.publicInverseWebsocket=inverse;
 const connect=linear.connectAndSubscribe.bind(linear),dispose=linear.dispose.bind(linear);
 linear.connectAndSubscribe=(...args)=>{connect(...args);inverse.connectAndSubscribe(...args);};
 linear.dispose=()=>{inverse.dispose();dispose();};
 const listen=symbol=>exchange.getCategoryForSymbol(symbol)==='inverse'?inverse:linear;
 exchange.listenOHLCV=(request,callback)=>listen(request.symbol).listenOHLCV(request,callback);
 exchange.listenOrderBook=(symbol,callback)=>listen(symbol).listenOrderBook(symbol,callback);
 exchange.listenOHLCVs=(request,callback)=>{
  const cleanups=[];for(const category of ['linear','inverse']){const symbols=request.symbols.filter(s=>exchange.getCategoryForSymbol(s)===category);if(symbols.length)cleanups.push((category==='inverse'?inverse:linear).listenOHLCVs({...request,symbols},callback));}
  return()=>cleanups.forEach(fn=>typeof fn==='function'&&fn());
 };
}

const replace=(source,from,to)=>{if(source.split(from).length!==2)throw Error('Bybit derivatives fingerprint changed: '+from.slice(0,90));return source.replace(from,to);};
export function patchBybitDerivatives(source,filename){
 const name=path.basename(filename);
 if(name==='3q0tufxf9w3oo.js'){
  source=replace(source,'throw eh&&(r.toLowerCase().includes("below exchange minimums")||r.toLowerCase().includes("min_base_amount")||r.toLowerCase().includes("min_quote_amount"))&&(0,f.errorToast)(r,eg,_),','throw globalThis.dispatchEvent(new CustomEvent("schizo-order-error",{detail:{message:r,account:_,symbol:e}})),(0,f.errorToast)(r,eg,_),');
  return replace(source,'throw(0,L.orderDebug)(i.DebugLevel.Error,`[${q}] Market order placement failed','throw globalThis.dispatchEvent(new CustomEvent("schizo-order-error",{detail:{message:r,account:c,symbol:e}})),(0,f.errorToast)(r,ei,c),(0,L.orderDebug)(i.DebugLevel.Error,`[${q}] Market order placement failed');
 }
 if(['38exit2sa1wv7.js','3vslc1zttlfqu.js'].includes(name))return replace(source,'if(!t?.isInverse||"bybitinverse"!==(r||e?.name))return!1;','if(!t?.isInverse||!["bybitinverse","bybit","bybitdemo"].includes(r||e?.name))return!1;');
 if(['06u_rjtv689cu.js','0mzogqsn6w3cm.js','1ubj5mimkds0g.js'].includes(name))return replace(source,'case"bybit":case"bybitdemo":case"hyrotrader":{let r=e.indexOf("-"),t=r>0?e.slice(0,r):e;','case"bybit":case"bybitdemo":case"hyrotrader":{let r=e.indexOf("-"),t=(r>0?e.slice(0,r):e).replace(/(USD)[FGHJKMNQUVXZ]\\d{2}$/,\"$1\");');
 if(name==='1zstwl5251zjo.js'){
  const helper='(()=>{const isBybitExpiryMarket='+isBybitExpiryMarket.toString()+';return '+bybitExpiryDisplayPnl.toString()+';})()';
  source=replace(source,'class d extends a.BasePostprocessor{calculateUnrealizedPnl','class d extends a.BasePostprocessor{bybitExpiryDisplayPnl='+helper+';calculateUnrealizedPnl');
  return replace(source,'unrealizedPnl:this.calculateUnrealizedPnl(r,d,t,n[r.symbol]),key:', '...(this.bybitExpiryDisplayPnl(this._exchangeName,r,d,n[r.symbol])??{unrealizedPnl:this.calculateUnrealizedPnl(r,d,t,n[r.symbol])}),key:');
 }
 const snapshot='(()=>{const isBybitExpiryMarket='+isBybitExpiryMarket.toString()+';return '+bybitPositionDisplayFields.toString()+';})()';
 if(name==='0dxj43sylvqpr.js')return replace(source,'extra:{contractsNative:r,unrealizedPnlNative:o},info:e','extra:{contractsNative:r,unrealizedPnlNative:o,...'+snapshot+'(e,a)},info:e');
 if(name!=='1r67jto895udn.js')return source;
 source=replace(source,'extra:{contractsNative:a},info:e','extra:{contractsNative:a,...'+snapshot+'(e,o)},info:e');
 source=replace(source,'this.publicWebsocket=new ed(this,"linear"),this.privateWebsocket=new er(this)}','this.publicWebsocket=new ed(this,"linear"),this.privateWebsocket=new er(this);('+installBybitDerivatives.toString()+')(this,ed,I);}');
 // A definite HTTP rejection must reach the order UI immediately. Returning an
 // empty result made the client wait for reconciliation as if the outcome were unknown.
 source=replace(source,'if(this.emitAndLogError(this.formatBybitVenueError(r?.response?.data,r?.message)),1===e.length&&t.clientOrderId&&(0,P.isUnknownOutcome)(r))throw r;return','if(this.emitAndLogError(this.formatBybitVenueError(r?.response?.data,r?.message)),1===e.length)throw r;return');
 source=replace(source,'(0,Q.resolveTransportRouting)(this.parent.name,this.parent.options).wsPublic','(0,Q.resolveTransportRouting)(this.category==="inverse"?"bybitinverse":this.parent.name,this.parent.options).wsPublic');
 source=replace(source,'price:s.value?(0,Z.cleanFloat)(s.value/s.qty):r.price','price:s.value?(0,Z.cleanFloat)(this.parent.store.marketsBySymbol[t[0].symbol]?.isInverse?s.qty/s.value:s.value/s.qty):r.price');
 source=replace(source,'let t=e.map(e=>this.parent.mapPosition(e));','let t=e.filter(e=>!this.parent._schizoDerivatives||this.parent.getCategoryForSymbol(e.symbol)!=="inverse"||this.parent._schizoInverseReady()).map(e=>this.parent.mapPosition(e));');
 source=replace(source,'t.turnover24h&&(i.quoteVolume=parseFloat(t.turnover24h)),this.parent.store.updateTicker(r,i)','t.turnover24h&&(i.quoteVolume=parseFloat(t.turnover24h)),this.category==="inverse"&&(t.volume24h&&(i.quoteVolume=parseFloat(t.volume24h)),t.turnover24h&&(i.volume=parseFloat(t.turnover24h))),this.parent.store.updateTicker(r,i)');
 // Explicit category arguments make concurrent no-symbol history reads safe.
 source=replace(source,'let t=this.getCategoryForSymbol(e.symbol),r=e.to??k.virtualClock.getCurrentTimeMs(),i=e.from??r-this.DEFAULT_EXECUTIONS_LOOKBACK_MS,s=[];for(let o','let t=e.category??this.getCategoryForSymbol(e.symbol),r=e.to??k.virtualClock.getCurrentTimeMs(),i=e.from??r-this.DEFAULT_EXECUTIONS_LOOKBACK_MS,s=[];for(let o');
 source=replace(source,'let t=this.getCategoryForSymbol(e.symbol),r=e.to??k.virtualClock.getCurrentTimeMs(),i=e.from??r-this.DEFAULT_EXECUTIONS_LOOKBACK_MS,s=[];try{for(let o','let t=e.category??this.getCategoryForSymbol(e.symbol),r=e.to??k.virtualClock.getCurrentTimeMs(),i=e.from??r-this.DEFAULT_EXECUTIONS_LOOKBACK_MS,s=[];try{for(let o');
 source=replace(source,'(0,F.mapBybitClosedPnl)(t,e.accountName||"")','(('+isBybitTradingClose.toString()+')(t)?(p=>p?{...p,id:t.orderId,settleCurrency:this.store.marketsBySymbol[t.symbol]?.settle||("inverse"===this.getCategoryForSymbol(t.symbol)?this.store.marketsBySymbol[t.symbol]?.base:"USDT")}:null)((0,F.mapBybitClosedPnl)(t,e.accountName||"","inverse"===this.getCategoryForSymbol(t.symbol))):null)');
 source=replace(source,'this.log(`Failed to fetch closed PnL: ${a.retMsg}`,m.LogSeverity.Error);break','throw Error(`Failed to fetch closed PnL: ${a.retMsg}`)');
 source=replace(source,'catch(e){return this.emitAndLogError(e?.response?.data?.retMsg||e?.message),[]}};fetchOHLCV=','catch(e){this.emitAndLogError(e?.response?.data?.retMsg||e?.message);throw e}};fetchOHLCV=');
 source=replace(source,'category:e?.symbol?this.getCategoryForSymbol(e.symbol):"linear"','category:e?.symbol?this.getCategoryForSymbol(e.symbol):e?.category??"linear"');
 source=replace(source,'resolveSettleCurrency:e=>this.store?.marketsBySymbol?.[e]?.quote||"USDT"','resolveSettleCurrency:e=>this.store?.marketsBySymbol?.[e]?.settle||(this.store?.marketsBySymbol?.[e]?.isInverse?this.store.marketsBySymbol[e].base:this.store?.marketsBySymbol?.[e]?.quote)||"USDT"');
 source=replace(source,'(p=e/c)','(p=this.getCategoryForSymbol(a.symbol||t)==="inverse"?c/e:e/c)');
 source=replace(source,'(s=t/i)','(s=this.getCategoryForSymbol(e.symbol||t)==="inverse"?i/t:t/i)');
 source=replace(source,'commissionAsset:a.feeCurrency||a.feeCcy||a.settleCoin||a.quoteCoin||void 0','commissionAsset:a.feeCurrency||a.feeCcy||a.settleCoin||(this.store.marketsBySymbol[a.symbol||t]?.isInverse?this.store.marketsBySymbol[a.symbol||t].base:a.quoteCoin)||void 0');
 source=replace(source,'commissionAsset:e.feeCurrency||e.feeCoin||e.quoteCoin','commissionAsset:e.feeCurrency||e.feeCoin||(this.store.marketsBySymbol[e.symbol||t]?.isInverse?this.store.marketsBySymbol[e.symbol||t].base:e.quoteCoin)');
 return source;
}
