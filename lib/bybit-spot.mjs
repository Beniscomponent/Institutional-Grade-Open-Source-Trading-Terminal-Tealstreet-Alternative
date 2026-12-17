export function bybitSpotCoverage(React,{checked=false,onChange}){
 const h=React.createElement;
 return h('section',{className:'schizo-spot-coverage','aria-label':'Trading markets'},
  h('div',{className:'schizo-spot-coverage-heading'},h('strong',null,'Trading markets'),h('span',null,'One API connection')),
  h('div',{className:'schizo-spot-coverage-futures'},h('span',{'aria-hidden':true},'✓'),h('div',null,h('strong',null,'Futures'),h('small',null,'Linear + Inverse · UTA 2.0 for inverse')),h('span',null,'Included')),
  h('label',{className:'schizo-spot-coverage-option','data-spot-enabled':Boolean(checked)},h('input',{type:'checkbox',checked:Boolean(checked),onChange:event=>onChange?.(event.target.checked),'aria-label':'Enable Spot without borrowing'}),h('div',null,h('strong',null,'Spot'),h('small',null,'Buy and sell using available balances.')),h('span',{className:'schizo-spot-no-borrow'},'No borrowing')),
  h('p',{className:'schizo-spot-coverage-note'},'Schizo does not borrow funds or enable Spot margin trading. You can turn Spot on or off here at any time.'),
  h('details',null,h('summary',null,'Shared wallet and daily Risk'),h('p',null,'Spot and Futures use this Bybit account’s shared wallet. Spot price changes and fees affect account equity and available margin, even when Spot is turned off in Schizo.'),h('p',null,'Risk focus, entry pauses and daily protection apply to Spot. Automatic closing covers derivatives only; Schizo does not automatically sell Spot holdings. Spot trades stay outside the derivatives Journal.'),h('p',null,'Turning Spot off hides its tickers from Markets and ticker search and blocks new Spot entries. It does not sell holdings, cancel orders or change an active Risk reference. Existing orders and wallet holdings remain available to manage.')));
}

export function bybitSpotTradingPanel(React,exchange,symbol,isSpot){
 const h=React.createElement,[state,setState]=React.useState({});
 React.useEffect(()=>{let alive=true,busy=false;setState({});if(!isSpot)return;const refresh=async()=>{if(busy)return;busy=true;try{const result=await exchange.callMethodInWorker('fetchSpotAvailability',symbol);if(alive)setState(result);}catch(error){if(alive)setState({error:error.message});}finally{busy=false;}};refresh();const timer=setInterval(refresh,15000);return()=>{alive=false;clearInterval(timer);};},[exchange,symbol,isSpot]);
 if(!isSpot)return null;
 const market=exchange.store.marketsBySymbol[symbol],enabled=exchange.options?.enableSpotMarkets===true;
 return h('div',{className:'schizo-spot-trading-panel'},h('div',null,h('strong',null,'Spot · No borrowing'),h('span',null,enabled?'Enabled':'Entries off')),h('p',null,'Orders use available balances. Schizo does not borrow funds or enable Spot margin trading.'),state.buy&&state.sell?h('div',{className:'schizo-spot-available'},h('span',null,'Available to buy: '+Number(state.buy.cost).toLocaleString(undefined,{maximumFractionDigits:4})+' '+market.quote),h('span',null,'Available to sell: '+Number(state.sell.amount).toLocaleString(undefined,{maximumFractionDigits:8})+' '+market.base)):h('p',{role:'status'},state.error||'Checking available balances…'),!enabled?h('p',null,'New entries are off. Existing orders and verified owned holdings can still be managed. Enable Spot in API Keys.'):null);
}

export function bybitSpotFormBalance(balance,market,availability){
 if(!market?.isSpot||!market.symbol?.endsWith('.SPOT'))return balance;
 const fresh=availability&&Date.now()-availability.at<30000;
 return {...balance,currencies:{...balance?.currencies,[market.base]:{...balance?.currencies?.[market.base],free:fresh?availability.sell.amount:0},[market.quote]:{...balance?.currencies?.[market.quote],free:fresh?availability.buy.cost:0}}};
}

export function bybitSpotOrderNotice(React,{enabled=true,error=''}){
 const h=React.createElement;
 return h('aside',{className:'schizo-spot-order-notice','aria-label':'Spot trading mode'},h('div',null,h('strong',null,'Spot'),h('span',null,'No borrowing')),h('p',null,enabled?'Orders use available balances. Schizo does not borrow funds or enable Spot margin trading.':'Spot is off for this connection. You can manage existing orders and sell verified owned holdings, or enable Spot in API Keys.'),error?h('p',{className:'schizo-spot-error',role:'status'},error):null);
}

// Pure boundaries for optional Spot coverage on the existing Bybit connection.
// Serialized into the worker; this factory has no credential or network access.
export function createBybitSpotTools(){
 const suffix='.SPOT',positive=value=>value!==''&&value!=null&&Number.isFinite(Number(value))&&Number(value)>0;
 const isSpot=symbol=>typeof symbol==='string'&&symbol.endsWith(suffix);
 const native=symbol=>isSpot(symbol)?symbol.slice(0,-suffix.length):symbol;
 const qualified=symbol=>{symbol=native(symbol);if(typeof symbol!=='string'||!/^[A-Z0-9]+$/.test(symbol))throw Error('A verified Bybit Spot symbol is required.');return symbol+suffix;};
 const number=value=>value!==''&&value!=null&&Number.isFinite(Number(value))?Number(value):null;
 const permission=result=>({readOnly:Number(result?.readOnly)!==0,trade:Number(result?.readOnly)===0&&Array.isArray(result?.permissions?.Spot)&&result.permissions.Spot.includes('SpotTrade')});
 function market(raw,enabled=true){
  const lot=raw?.lotSizeFilter??{},step=Number(lot.basePrecision),tick=Number(raw?.priceFilter?.tickSize);
  if(!positive(step)||!positive(tick)||!positive(lot.minOrderAmt))throw Error('Bybit Spot instrument limits are incomplete: '+(raw?.symbol??'unknown'));
  const symbol=qualified(raw.symbol),maxLimit=number(lot.maxLimitOrderQty)??number(lot.maxOrderQty),maxMarket=number(lot.maxMarketOrderQty)??number(lot.maxOrderQty);
  if(!(maxLimit>0)||!(maxMarket>0))throw Error('Bybit Spot maximum quantities are unavailable: '+raw.symbol);
  return {id:symbol,symbol,exchangeSymbol:raw.symbol,category:'spot',base:raw.baseCoin,quote:raw.quoteCoin,prettySymbol:raw.baseCoin+'/'+raw.quoteCoin+' · Spot',active:raw.status==='Trading',isSpot:true,isInverse:false,isExpiring:false,spotEnabled:enabled,
   precision:{amount:step,price:tick},limits:{amount:{min:step,max:Math.min(maxLimit,maxMarket)},leverage:{min:1,max:1}},
   spotLimits:{minAmount:Number(lot.minOrderAmt),maxLimit,maxMarket,quotePrecision:number(lot.quotePrecision),maxPostOnly:number(lot.postOnlyMaxLimitOrderSize)??maxLimit},info:raw};
 }
 const stepped=(value,step,label)=>{
  if(!positive(value)||!positive(step))throw Error('Enter a positive Spot '+label+'.');
  const n=Number(value),rounded=Math.round(n/step)*step;
  if(Math.abs(n-rounded)>Math.max(step*1e-6,Math.abs(n)*Number.EPSILON*8))throw Error('Spot '+label+' must use increments of '+step+'.');
  return n;
 };
 const decimal=n=>{const s=String(n);if(!s.includes('e'))return s;const [mantissa,exponent]=s.split('e'),digits=mantissa.replace('.',''),point=(mantissa.indexOf('.')<0?mantissa.length:mantissa.indexOf('.'))+Number(exponent);return point<=0?'0.'+'0'.repeat(-point)+digits:point>=digits.length?digits+'0'.repeat(point-digits.length):digits.slice(0,point)+'.'+digits.slice(point);};
 function order(input,market,ticker){
  if(!market?.isSpot||!isSpot(input?.symbol)||market.symbol!==input.symbol||!market.active)throw Error('Choose an active Bybit Spot market.');
  if(!['buy','sell'].includes(input.side))throw Error('Choose a Spot Buy or Sell side.');
  if(!['market','limit'].includes(input.type))throw Error('Combined Spot supports Market and Limit orders. Derivative stops, brackets and trailing stops are unavailable for Spot.');
  for(const key of ['stopLoss','takeProfit','triggerPrice','bboSideType','bboLevel','impliedVolatility','positionIdx'])if(input[key]!=null)throw Error(key+' is unavailable for fully funded Spot orders.');
  if(input.reduceOnly===true)throw Error('Spot cannot use derivative Reduce-only. Sell owned holdings to reduce Spot inventory.');
  if(input.isLeverage!=null&&Number(input.isLeverage)!==0)throw Error('Spot borrowing is disabled in this connection.');
  const amount=stepped(input.amount,market.precision.amount,'quantity'),limit=input.type==='limit',price=limit?stepped(input.price,market.precision.price,'price'):Number(input.side==='buy'?ticker?.ask:ticker?.bid);
  if(!positive(price))throw Error('Wait for a live Spot bid and ask before placing a market order.');
  const tif=limit?{gtc:'GTC',goodtillcancel:'GTC',ioc:'IOC',immediateorcancel:'IOC',fok:'FOK',fillorkill:'FOK',po:'PostOnly',post:'PostOnly',postonly:'PostOnly','post-only':'PostOnly'}[String(input.timeInForce??'gtc').toLowerCase()]:'IOC';
  if(limit&&!tif)throw Error('Unsupported Spot time in force.');
  const max=!limit?market.spotLimits.maxMarket:tif==='PostOnly'?market.spotLimits.maxPostOnly:market.spotLimits.maxLimit;
  if(amount>max)throw Error('Spot quantity exceeds this instrument’s '+(limit?'limit':'market')+' order maximum ('+max+').');
  const cost=amount*price;
  if(cost+Number.EPSILON*cost<market.spotLimits.minAmount)throw Error('Spot order must be at least '+market.spotLimits.minAmount+' '+market.quote+'.');
  const payload={category:'spot',symbol:market.exchangeSymbol,side:input.side==='buy'?'Buy':'Sell',orderType:limit?'Limit':'Market',qty:decimal(amount),isLeverage:0,orderFilter:'Order'};
  if(limit){payload.price=decimal(price);payload.timeInForce=tif;}else{payload.marketUnit='baseCoin';payload.slippageToleranceType='Percent';payload.slippageTolerance='1';}
  return {payload,amount,price,cost};
 }
 function quota(raw,market,side){
  if(raw?.symbol!==market.exchangeSymbol||String(raw?.side).toLowerCase()!==side)throw Error('Bybit returned a different Spot funding quote.');
  // maxTradeQty/maxTradeAmount can INCLUDE borrowing. Never use those fields.
  const amount=number(raw.spotMaxTradeQty),cost=number(raw.spotMaxTradeAmount);
  if(amount===null||cost===null||amount<0||cost<0)throw Error('Bybit did not confirm fully funded Spot availability.');
  return {amount,cost};
 }
 function funded(prepared,available,side,fee=0.002){
  // Market buys are bounded by the explicit 1% venue slippage limit above.
  const buffer=prepared.payload.orderType==='Market'?1.01:1;
  if(side==='sell'?prepared.amount>available.amount+Number.EPSILON*Math.max(1,available.amount):prepared.cost*buffer*(1+Math.max(0.002,Number(fee)||0))>available.cost)throw Error('Insufficient fully funded Spot balance. Shared margin and reserved funds are excluded; borrowing is disabled.');
 }
 function exit(input,market,balance,available){
  if(!market?.isSpot||input.side!=='sell'||!['USDT','USDC','USD'].includes(market.quote)||!positive(input.amount)||Number(input.amount)>available.amount)return false;
  const coin=balance?.info?.coin?.find(row=>row.coin===market.base);
  return !!coin&&number(coin.borrowAmount)===0&&(number(coin.spotBorrow)??0)===0&&number(coin.walletBalance)>=Number(input.amount);
 }
 return {isSpot,native,qualified,permission,market,order,quota,funded,exit};
}

// Installed only after the combined derivatives adapter. The caller supplies
// the factory when serializing this function into the recovered worker.
export function installBybitSpotData(exchange,PublicSocket,tools=createBybitSpotTools()){
 if(!['bybit','bybitdemo'].includes(exchange.name)||exchange._schizoSpotData)return;
 exchange._schizoSpotData=true;
 const original=name=>typeof exchange[name]==='function'?exchange[name].bind(exchange):null;
 const enabled=()=>exchange.options?.enableSpotMarkets===true;
 let cachedMarkets=[],cachedTickers=[],disposed=false;
 const status={enabled:enabled(),publicReady:false,ordersReady:false,permission:'pending',error:''};
 const publish=patch=>{Object.assign(status,patch,{enabled:enabled()});exchange.spotStatus={...status};exchange.store.updateUserData?.({...exchange.store.userData,bybitSpot:{...status}});};
 const response=async(path,params)=>{
  const {data}=await exchange.xhr.get(path,{params});
  if(Number(data?.retCode)!==0)throw Error(data?.retMsg||'Bybit Spot request failed.');
  return data.result;
 };
 const optional=async(fn,fallback)=>{try{return await fn();}catch(error){publish({error:String(error?.message??error).slice(0,180)});return fallback();}};
 const category=original('getCategoryForSymbol');
 exchange.getCategoryForSymbol=symbol=>tools.isSpot(symbol)?'spot':category(symbol);
 exchange.getTickerSymbolsForCategory=category=>{
  const symbols=exchange.store.markets.filter(m=>!m.option&&exchange.getCategoryForSymbol(m.symbol)===category).map(m=>category==='spot'?tools.native(m.symbol):m.symbol);
  return exchange.getTickerSymbolsForSubscription?exchange.getTickerSymbolsForSubscription(symbols):symbols;
 };
 Object.defineProperty(exchange,'supportedCategories',{get:()=>enabled()?['linear','inverse','spot']:['linear','inverse'],configurable:true});
 // Normalize only explicitly qualified Spot symbols, before request signing.
 // A plain BTCUSDT remains the existing derivatives market everywhere else.
 const get=exchange.xhr.get.bind(exchange.xhr);
 exchange.xhr.get=(path,config)=>{
  const params=config?.params;
  if(!tools.isSpot(params?.symbol))return get(path,config);
  if(params.category!=='spot')throw Error('A Spot market cannot be sent to a derivatives endpoint.');
  return get(path,{...config,params:{...params,symbol:tools.native(params.symbol)}});
 };
 exchange.fetchSpotMarkets=async()=>{
  const result=await response('/v5/market/instruments-info',{category:'spot'});
  if(!Array.isArray(result?.list))throw Error('Bybit Spot instruments are unavailable.');
  const rows=[];for(const raw of result.list){try{rows.push(tools.market(raw,enabled()));}catch(error){exchange.log?.(String(error.message));}}
  if(!rows.length)throw Error('Bybit returned no usable Spot instruments.');
  cachedMarkets=rows;return rows;
 };
 const markets=original('fetchMarkets');
 exchange.fetchMarkets=async()=>{
  const derivatives=await markets(),spot=await optional(exchange.fetchSpotMarkets,()=>cachedMarkets.length?cachedMarkets:exchange.store.markets.filter(m=>m.isSpot));
  return [...derivatives.filter(m=>!m.isSpot),...spot.map(m=>({...m,spotEnabled:enabled()}))];
 };
 const rawTickers=original('fetchTickersRaw'),parseTickers=original('parseTickers');
 exchange.fetchTickersRaw=async()=>{
  const derivatives=await rawTickers();
  const rows=await optional(async()=>{
   const result=await response('/v5/market/tickers',{category:'spot'});if(!Array.isArray(result?.list))throw Error('Bybit Spot tickers are unavailable.');
   cachedTickers=result.list.map(row=>({...row,symbol:tools.qualified(row.symbol),category:'spot'}));publish({publicReady:true,error:''});return cachedTickers;
  },()=>cachedTickers);
  return [...derivatives,...rows];
 };
 exchange.parseTickers=rows=>{
  if(!rows)return parseTickers(rows);
  const spot=rows.filter(row=>row.category==='spot').flatMap(row=>{
   const market=exchange.store.marketsBySymbol[row.symbol];if(!market?.isSpot)return [];
   const last=Number(row.lastPrice),baseVolume=Number(row.volume24h),open=Number(row.prevPrice24h);
   return [{id:market.id,symbol:market.symbol,bid:Number(row.bid1Price),ask:Number(row.ask1Price),last,mark:last,index:last,percentage:open>0?(last/open-1)*100:0,openInterest:0,fundingRate:0,fundingTime:0,volume:baseVolume,quoteVolume:Number(row.turnover24h)}];
  });
  return [...parseTickers(rows.filter(row=>row.category!=='spot')),...spot];
 };
 // Spot never becomes a synthetic derivatives position or a Journal close.
 const positions=original('fetchPositions');
 exchange.fetchPositions=async symbols=>symbols?.length?symbols.every(tools.isSpot)?[]:positions(symbols.filter(s=>!tools.isSpot(s))):positions(symbols);
 for(const method of ['fetchClosedPnl','fetchClosedPositionRows','fetchHistoricalOrders']){
  const read=original(method);if(read)exchange[method]=async options=>{if(options?.category==='spot'||tools.isSpot(options?.symbol))throw Error('Spot is outside the derivatives Journal.');return read(options);};
 }
 const mapOrder=original('mapOrder');
 exchange.mapOrder=raw=>{
  if(raw.category!=='spot')return mapOrder(raw);
  const symbol=tools.qualified(raw.symbol),conditional=Number(raw.triggerPrice)>0,quoteQuantity=raw.marketUnit==='quoteCoin'&&raw.orderType==='Market';
  const rows=mapOrder({...raw,symbol,stopLoss:'',takeProfit:'',tpslMode:'',reduceOnly:false,closeOnTrigger:false});
  return rows.slice(0,1).map(order=>({...order,symbol,category:'spot',reduceOnly:false,close:false,type:conditional?'conditional':String(raw.orderType).toLowerCase(),amount:quoteQuantity?0:Number(raw.qty),remaining:quoteQuantity?0:Number(raw.leavesQty??Math.max(0,Number(raw.qty)-Number(raw.cumExecQty??0))),info:{...raw,category:'spot'},extra:{...order.extra,quoteQuantity:quoteQuantity?Number(raw.qty):undefined}}));
 };
 exchange.fetchSpotOrdersStrict=async()=>{
  const rows=[],cursors=new Set();let cursor;
  do{
   const result=await response('/v5/order/realtime',{category:'spot',openOnly:0,limit:50,...cursor?{cursor}:{}});
   if(!Array.isArray(result?.list))throw Error('Bybit Spot open-order verification is unavailable.');
   rows.push(...result.list.map(row=>({...row,category:'spot'})));cursor=result.nextPageCursor;
   if(cursor&&cursors.has(cursor))throw Error('Bybit Spot order paging repeated a cursor.');if(cursor)cursors.add(cursor);
   if(cursors.size>100)throw Error('Bybit Spot order paging exceeded the verification limit.');
  }while(cursor);
  publish({ordersReady:true});return rows.flatMap(exchange.mapOrder);
 };
 const orders=original('fetchOrders');
 exchange.fetchOrders=async()=>{
  const derivatives=await orders();
  if(!exchange.options.key&&!exchange.options.remoteSigner)return derivatives;
  const spot=await optional(exchange.fetchSpotOrdersStrict,()=>exchange.store.orders.filter(order=>tools.isSpot(order.symbol)));
  return exchange.preserveRecentlyPlacedOrders([...derivatives.filter(order=>!tools.isSpot(order.symbol)),...spot]);
 };
 // Feed state is scoped to native Spot symbols, while the shared store always
 // retains category-qualified IDs. There is still one private account socket.
 const store=new Proxy(exchange.store,{get(target,key){
  if(key==='markets')return target.markets.filter(m=>m.isSpot).map(m=>({...m,symbol:m.exchangeSymbol}));
  if(key==='marketsBySymbol')return Object.fromEntries(target.markets.filter(m=>m.isSpot).map(m=>[m.exchangeSymbol,{...m,symbol:m.exchangeSymbol}]));
  if(key==='tickersBySymbol')return Object.fromEntries(Object.values(target.tickersBySymbol).filter(t=>tools.isSpot(t.symbol)).map(t=>[tools.native(t.symbol),t]));
  if(key==='update')return patch=>{const {latency,socketHealth,...rest}=patch;if(latency!==undefined)publish({latency});if(Object.keys(rest).length)target.update(rest);};
  const value=target[key];return typeof value==='function'?value.bind(target):value;
 }});
 const parent=Object.create(exchange);Object.defineProperty(parent,'store',{value:store});parent._schizoOptionalSpot=true;
 parent.getBybitPublicWsUrl=(_,network)=>network==='testnet'?'wss://stream-testnet.bybit.com/v5/public/spot':'wss://stream.bybit.com/v5/public/spot';
 parent.emitAndLogError=error=>publish({error:String(error?.message??error).slice(0,180)});
 const spotSocket=new PublicSocket(parent,'spot'),linear=exchange.publicWebsocket;
 exchange.publicSpotWebsocket=spotSocket;
 let connecting=false;
 const connectSpot=()=>{if(!connecting&&!disposed){connecting=true;spotSocket.connectAndSubscribe();}};
 const connect=linear.connectAndSubscribe.bind(linear),dispose=linear.dispose.bind(linear);
 linear.connectAndSubscribe=(...args)=>{connect(...args);if(enabled())connectSpot();};
 linear.dispose=()=>{disposed=true;spotSocket.dispose();dispose();};
 const candle=original('listenOHLCV'),book=original('listenOrderBook'),candles=original('listenOHLCVs');
 exchange.listenOHLCV=(request,callback)=>{
  if(!tools.isSpot(request.symbol))return candle(request,callback);
  connectSpot();return spotSocket.listenOHLCV({...request,symbol:tools.native(request.symbol)},callback);
 };
 exchange.listenOrderBook=(symbol,callback)=>{
  if(!tools.isSpot(symbol))return book(symbol,callback);
  connectSpot();return spotSocket.listenOrderBook(tools.native(symbol),callback);
 };
 exchange.listenOHLCVs=(request,callback)=>{
  const spot=request.symbols.filter(tools.isSpot),other=request.symbols.filter(s=>!tools.isSpot(s)),cleanups=[];
  if(other.length)cleanups.push(candles({...request,symbols:other},callback));
  for(const symbol of spot)cleanups.push(exchange.listenOHLCV({...request,symbol},bar=>callback({...bar,symbol,interval:request.interval})));
  return()=>cleanups.forEach(fn=>typeof fn==='function'&&fn());
 };
 for(const method of ['setLeverage','changePositionMode','fetchPositionMode']){
  const run=original(method);if(run)exchange[method]=async(...args)=>{const symbol=method==='changePositionMode'?args[1]:args[0];if(tools.isSpot(symbol)){if(method==='fetchPositionMode')return 'oneway';throw Error('Spot uses fully funded holdings; derivative leverage and position settings are unavailable.');}return run(...args);};
 }
 publish({});
 return {tools,enabled,publish,status,response,spotSocket};
}

export function installBybitSpotOrders(exchange,data,env=globalThis){
 if(!data||exchange._schizoSpotOrders)return;
 exchange._schizoSpotOrders=true;
 const {tools,enabled,publish,response}=data,original=name=>typeof exchange[name]==='function'?exchange[name].bind(exchange):null;
 const time=()=>env.Date?.now?.()??Date.now(),tickets=new WeakMap();
 let permission,permissionAt=0,permissionFlight,tail=Promise.resolve();
 const queued=fn=>{const task=tail.catch(()=>{}).then(fn);tail=task.then(()=>{},()=>{});return task;};
 const fingerprint=order=>JSON.stringify(order);
 const requirePermission=async()=>{
  if(!permission||time()-permissionAt>60000){
   if(!permissionFlight)permissionFlight=response('/v5/user/query-api').then(result=>{permission=tools.permission(result);permissionAt=time();publish({permission:permission.trade?'trade':'missing'});return permission;}).finally(()=>{permissionFlight=undefined;});
   await permissionFlight;
  }
  if(!permission.trade)throw Error('This API key needs Bybit SpotTrade permission and write access for Spot trading. Update permissions at Bybit, then reconnect. Withdrawals are not required.');
 };
 const freshWallet=async()=>{
  const result=await response('/v5/account/wallet-balance',{accountType:'UNIFIED'}),info=result?.list?.find(row=>row.accountType==='UNIFIED')??result?.list?.[0];
  if(!Array.isArray(info?.coin))throw Error('A fresh shared-wallet balance is required to verify a Spot exit.');return {info};
 };
 const quota=async(market,side)=>tools.quota(await response('/v5/order/spot-borrow-check',{category:'spot',symbol:market.exchangeSymbol,side:side==='buy'?'Buy':'Sell'}),market,side);
 const prepare=async(input,current)=>{
  const market=exchange.store.marketsBySymbol[input.symbol];
  // Validate incompatible fields before any private read or order write.
  tools.order(input,market,exchange.store.tickersBySymbol[input.symbol]);
  await requirePermission();
  const [tickers,available,wallet]=await Promise.all([response('/v5/market/tickers',{category:'spot',symbol:market.exchangeSymbol}),quota(market,input.side),input.side==='sell'?freshWallet():null]);
  const tick=tickers?.list?.find(row=>row.symbol===market.exchangeSymbol);
  if(!tick)throw Error('A live Bybit Spot quote is required.');
  const prepared=tools.order(input,market,{bid:Number(tick.bid1Price),ask:Number(tick.ask1Price)});
  let remaining=prepared.amount;
  if(current){
   if(String(current.info?.isLeverage)!=='0'||current.extra?.quoteQuantity)throw Error('This Spot order cannot be amended as a fully funded base-quantity order. Cancel it or manage it at Bybit.');
   remaining=Math.max(0,prepared.amount-Number(current.filled??0));if(!(remaining>0))throw Error('The amended Spot quantity must exceed the quantity already filled.');
   if(input.side==='sell')available.amount+=Number(current.remaining)||0;
   else available.cost+=(Number(current.remaining)||0)*(Number(current.price)||Number(current.info?.price)||0);
  }
  const funding={...prepared,amount:remaining,cost:remaining*prepared.price};
  tools.funded(funding,available,input.side,market.takerFee);
  const exit=input.side==='sell'&&tools.exit({...input,amount:remaining},market,wallet,available);
  if(!enabled()&&!exit)throw Error('Spot is disabled for this connection. Enable Spot in API Keys to place a new Spot entry.');
  return {...prepared,exit,wallet,available,remaining};
 };
 exchange.fetchSpotAvailability=async symbol=>{
  const market=exchange.store.marketsBySymbol[symbol];if(!market?.isSpot)throw Error('Choose a Bybit Spot market.');
  const [buy,sell]=await Promise.all([quota(market,'buy'),quota(market,'sell')]);
  const result={symbol,buy,sell,at:time(),borrowing:false};
  // Publish through the worker's store so the main-thread form and allocation
  // control receive the same snapshot. The UI store has no updateUserData method.
  exchange.store.updateUserData({...exchange.store.userData,bybitSpotAvailability:{...exchange.store.userData?.bybitSpotAvailability,[symbol]:result}});
  return result;
 };
 exchange.verifyRiskSpotExit=async(input,amendment)=>{
  if(!tools.isSpot(input?.symbol))return false;
  let current,effective=input;
  if(amendment?.order){current=(await exchange.fetchSpotOrdersStrict()).find(order=>order.id===amendment.order.id&&order.symbol===input.symbol);if(!current)throw Error('This Spot order is no longer open.');effective={...current,...amendment.update};}
  const prepared=await prepare(effective,current);tickets.set(input,{prepared,at:time(),fingerprint:fingerprint(input)});return prepared.exit;
 };
 const take=async input=>{
  const ticket=tickets.get(input);tickets.delete(input);
  return ticket&&time()-ticket.at<1000&&ticket.fingerprint===fingerprint(input)?ticket.prepared:prepare(input);
 };
 const place=original('placeOrder'),validate=original('validateOrderCapabilities');
 exchange.validateOrderCapabilities=input=>tools.isSpot(input?.symbol)?tools.order(input,exchange.store.marketsBySymbol[input.symbol],exchange.store.tickersBySymbol[input.symbol]):validate?.(input);
 exchange.placeOrder=async input=>{
  if(!tools.isSpot(input?.symbol))return place(input);
  return queued(async()=>{
   const prepared=await take(input);
   if(exchange.isDisposed)throw Error('The account connection changed before submission. No Spot order was sent.');
   exchange.checkRiskBeforeSpotWrite?.(input,prepared.exit);
   if(!enabled()&&!prepared.exit)throw Error('Spot was disabled before submission. No order was sent.');
   const clientOrderId=exchange.resolveCallerClientOrderId?.(input)??input.clientOrderId??env.crypto?.randomUUID?.();
   if(typeof clientOrderId!=='string'||!clientOrderId||clientOrderId.length>36)throw Error('A unique Spot order identifier is required.');
   const payload={...prepared.payload,orderLinkId:clientOrderId},opts={...input,clientOrderId};
   // Reuse the existing signer, attribution and execution reconciliation path.
   // A timeout is propagated; this layer never retries a create request.
   const replies=await exchange.submitCreateOrders([payload],opts),reply=replies?.[0];
   if(!reply)throw Error('Bybit did not confirm the Spot order. Check Open Orders before submitting again.');
   if(Number(reply.data?.retCode)!==0)throw Error(exchange.formatBybitVenueError?.(reply.data)??reply.data?.retMsg??'Bybit rejected the Spot order.');
   const id=reply.data?.result?.orderId;if(!id)throw Error('Bybit returned no Spot order ID. Check Open Orders before submitting again.');
   if(!reply.terminal&&!reply.recorded)exchange.recordRecentlyPlacedOrderFromOpts(id,opts,payload);
   return [id];
  });
 };
 const many=original('placeOrders');
 exchange.placeOrders=async orders=>{
  if(!Array.isArray(orders))throw Error('A valid order batch is required.');
  if(!orders.some(order=>tools.isSpot(order.symbol)))return many(orders);
  if(orders.some(order=>exchange.getCategoryForSymbol(order.symbol)==='inverse'))await exchange.fetchMarginAccountInfos();
  for(const order of orders){exchange.validateOrderCapabilities(order);if(tools.isSpot(order.symbol)){const prepared=await prepare(order);tickets.set(order,{prepared,at:time(),fingerprint:fingerprint(order)});}}
  const ids=[];for(const order of orders)ids.push(...await exchange.placeOrder(order));return ids;
 };
 for(const method of ['placeBatchOrders','placeBatchOrdersForCategory','processBatch']){
  const run=original(method);if(!run)continue;
  exchange[method]=async(...args)=>{const rows=Array.isArray(args[0])?args[0]:args[1];if(!Array.isArray(rows)||!rows.some(order=>tools.isSpot(order.symbol)))return run(...args);if(typeof args[0]==='string'&&args[0]!=='spot')throw Error('A Spot order cannot be included in a derivatives batch.');return exchange.placeOrders(rows);};
 }
 const amend=original('updateOrder');
 exchange.updateOrder=async packet=>{
  if(!tools.isSpot(packet?.order?.symbol))return amend(packet);
  return queued(async()=>{
   if(Object.keys(packet.update??{}).some(key=>!['amount','price'].includes(key)))throw Error('Spot amendments can change the limit price or quantity only.');
   const current=(await exchange.fetchSpotOrdersStrict()).find(order=>order.id===packet.order.id&&order.symbol===packet.order.symbol);
   if(!current)throw Error('This Spot order is no longer open. Refresh Open Orders.');
   if(current.type!=='limit')throw Error('Manage existing conditional Spot orders at Bybit or cancel them in Open Orders.');
   const order={...current,...packet.update},prepared=await prepare(order,current);
   if(exchange.isDisposed)throw Error('The account connection changed before amendment. No Spot change was sent.');
   exchange.checkRiskBeforeSpotWrite?.(order,prepared.exit);
   const result=await responseForWrite('/v5/order/amend',{category:'spot',symbol:tools.native(order.symbol),orderId:order.id,...packet.update.amount!==undefined?{qty:prepared.payload.qty}:{},...packet.update.price!==undefined?{price:prepared.payload.price}:{}});
   exchange.applyLocalOrderUpdateAfterRestWrite?.(current,packet.update);return [result.orderId??order.id];
  });
 };
 const responseForWrite=async(path,payload)=>{
  const {data}=await exchange.xhr.post(path,payload);if(Number(data?.retCode)!==0)throw Error(data?.retMsg||'Bybit Spot request failed.');return data.result??{};
 };
 const cancelHelper=original('cancelOrdersHelper');
 exchange.cancelOrdersHelper=async(orders,category)=>{
  if(category!=='spot')return cancelHelper(orders,category);
  for(const order of orders){
   if(!tools.isSpot(order.symbol))throw Error('Spot cancellation requires an explicit Spot market.');
   const stopType=order.info?.stopOrderType,orderFilter=order.info?.orderFilter??(['tpslOrder','OcoOrder','BidirectionalTpslOrder'].includes(stopType)?stopType:order.type==='conditional'?'StopOrder':'Order');
   await responseForWrite('/v5/order/cancel',{category:'spot',symbol:tools.native(order.symbol),orderId:order.id,...orderFilter?{orderFilter}:{}});
   exchange.retireCancelledOrders?.([order]);
  }
 };
 const cancelSymbol=original('cancelSymbolOrders');
 exchange.cancelSymbolOrders=async(symbol,all=true)=>{
  if(!tools.isSpot(symbol))return cancelSymbol(symbol,all);
  const orders=(await exchange.fetchSpotOrdersStrict()).filter(order=>order.symbol===symbol&&(all||order.type==='limit'));return exchange.cancelOrdersHelper(orders,'spot');
 };
 const cancelAll=original('cancelAllOrders');
 if(cancelAll)exchange.cancelAllOrders=async()=>{await cancelAll();const orders=await exchange.fetchSpotOrdersStrict();await exchange.cancelOrdersHelper(orders,'spot');};
 return {prepare,freshWallet,quota,requirePermission};
}

export function installBybitSpotRisk(exchange,data,trading){
 if(!data||!trading||exchange._schizoSpotRisk)return;
 exchange._schizoSpotRisk=true;
 const {tools,response,enabled}=data;
 const derivativeScopes=()=>{
  const scopes=[{category:'linear',settleCoin:'USDT'},{category:'linear',settleCoin:'USDC'}];
  if(exchange._schizoInverseReady?.())scopes.push({category:'inverse'});
  if(exchange.options?.enableOptionMarkets)scopes.push({category:'option'});
  return scopes;
 };
 const derivativeOrders=async()=>{
  const scopes=derivativeScopes();
  const result=[];
  for(const scope of scopes){let cursor;const cursors=new Set();do{
   const page=await response('/v5/order/realtime',{...scope,openOnly:0,limit:50,...cursor?{cursor}:{}});
   if(!Array.isArray(page?.list))throw Error('Bybit did not confirm the open '+scope.category+' orders.');
   result.push(...page.list.flatMap(row=>exchange.mapOrder({...row,category:scope.category})).filter(order=>!/__stop_loss$|__take_profit$/.test(order.id)));
   cursor=page.nextPageCursor;if(cursor&&cursors.has(cursor)||cursors.size>100)throw Error('Bybit order verification did not complete.');if(cursor)cursors.add(cursor);
  }while(cursor);}
  return [...new Map(result.map(order=>[order.id,order])).values()];
 };
 const spotSnapshot=async()=>{
  try{return {spot:await exchange.fetchSpotOrdersStrict()};}
  catch(error){
   // An optional product with no known orders must not prevent the original
   // Futures-only connection from closing its derivatives.
   if(enabled()||exchange.store.orders.some(order=>tools.isSpot(order.symbol)))return {spot:[],error:String(error.message??error)};
   return {spot:[]};
  }
 };
 exchange.cancelRiskEntryOrders=async()=>{
  const errors=[];
  // Cancel each derivatives category explicitly. Optional Spot read failures
  // cannot prevent these cancellations, and Spot exits are never in this scope.
  for(const scope of derivativeScopes())try{
   const {data:reply}=await exchange.xhr.post('/v5/order/cancel-all',scope);
   if(Number(reply?.retCode)!==0)throw Error(reply?.retMsg||'Derivative cancellation failed.');
  }catch(error){errors.push(String(error.message??error));}
  const before=await spotSnapshot(),cancel=[],preserve=new Set(),unresolved=[];
  if(before.error)errors.push(before.error);
  let wallet;
  if(before.spot.some(order=>order.side==='sell'))try{wallet=await trading.freshWallet();}catch(error){errors.push(String(error.message??error));}
  const allocated=new Map();
  for(const order of before.spot){
   if(order.side==='buy'){cancel.push(order);continue;}
   const market=exchange.store.marketsBySymbol[order.symbol],remaining=Number(order.remaining),coin=wallet?.info?.coin?.find(row=>row.coin===market?.base),owned=Number(coin?.walletBalance),used=allocated.get(market?.base)??0;
   const verified=String(order.info?.isLeverage)==='0'&&remaining>0&&tools.exit({...order,amount:remaining},market,wallet,{amount:Math.max(0,owned-used)});
   if(verified){preserve.add(order.id);allocated.set(market.base,used+remaining);}
   else unresolved.push(order.symbol+' sell '+order.id+' needs manual review');
  }
  if(cancel.length)try{await exchange.cancelOrdersHelper(cancel,'spot');}catch(error){errors.push(String(error.message??error));}
  // A venue acknowledgement is insufficient: verify against a new REST read.
  let derivatives=[];try{derivatives=await derivativeOrders();}catch(error){errors.push(String(error.message??error));}
  const after=await spotSnapshot();if(after.error)errors.push(after.error);
  const remaining=[...derivatives,...after.spot.filter(order=>!preserve.has(order.id))];
  if(unresolved.length||errors.length||remaining.length)throw Error([...errors,...unresolved,...remaining.length?[remaining.length+' entry/unknown orders remain unverified']:[]].join(' · ').slice(0,240));
  return {verified:true,preservedSpotExits:preserve.size};
 };
}

export function patchBybitSpot(source,filename){
 const name=String(filename).split(/[\\/]/).pop();
 const replace=(from,to,count=1)=>{if(source.split(from).length!==count+1)throw Error('Bybit Spot fingerprint changed: '+name+' '+from.slice(0,75));source=source.replaceAll(from,to);};
 if(name==='1qh0to2p-vcgj.js'){
  replace('exchangeName:"bybit",supportsOptionsToggle:!0','exchangeName:"bybit",supportsSpotToggle:!0,supportsOptionsToggle:!0');
  for(const legacy of ['bybitspot','bybitinverse','hyrotrader'])replace('exchangeName:"'+legacy+'",','exchangeName:"'+legacy+'",supportsSpotToggle:!1,');
 }
 if(['1atqdsms8iom4.js','2suf5m1zb8vad.js'].includes(name)){
  const metadata=name==='1atqdsms8iom4.js'?'u':'d';
  replace('...'+metadata+'.supportsSpotToggle&&e.enableSpotMarkets?{enableSpotMarkets:!0}:{}','...'+metadata+'.supportsSpotToggle?{enableSpotMarkets:!!e.enableSpotMarkets}:{}');
  replace('...f?{extra:m}:{},...l}','...f?{extra:m}:{},...l,...'+metadata+'.supportsSpotToggle?{enableSpotMarkets:!!e.enableSpotMarkets}:{}}');
 }
 if(name==='1r67jto895udn.js'){
  replace('(this,ed,I);}','(this,ed,I);let schizoSpotData=('+installBybitSpotData.toString()+')(this,ed,('+createBybitSpotTools.toString()+')());let schizoSpotOrders=('+installBybitSpotOrders.toString()+')(this,schizoSpotData);('+installBybitSpotRisk.toString()+')(this,schizoSpotData,schizoSpotOrders);}');
  replace('this.category==="inverse"?"bybitinverse":this.parent.name','this.category==="spot"?"bybitspot":this.category==="inverse"?"bybitinverse":this.parent.name');
  replace('!e.option&&("linear"===this.category?"USDT"===e.quote||"USDC"===e.quote:"USDT"!==e.quote&&"USDC"!==e.quote)','!e.option&&("spot"===this.category?e.isSpot:!e.isSpot&&("linear"===this.category?"USDT"===e.quote||"USDC"===e.quote:"USDT"!==e.quote&&"USDC"!==e.quote))',2);
  replace('map(e=>`tickers.${e.symbol}`)','map(e=>`tickers.${e.exchangeSymbol??e.symbol}`)',2);
  replace('i=`orderbook.1000.${e}`','i=`orderbook.${this.category==="spot"?200:1000}.${e}`');
  replace('volume:i.volume+c/y','volume:i.volume+(this.category==="spot"?c:c/y)');
 }
 if(name==='09_skb6ke7_sc.js')replace('case"fetchHistoricalOrders":','case"fetchSpotAvailability":a=await this._exchange.fetchSpotAvailability(...s);break;case"fetchHistoricalOrders":');
 if(name==='02yy15781u2_s.js'){
  replace('className:s})=>(0,i.jsxs)("div",{className:`${tB.default.wrapper}','className:s,spotNotice:schizoSpotNotice})=>(0,i.jsxs)("div",{className:`${tB.default.wrapper}');
  replace('testIdPrefix:"toggle-tabs"}),(0,i.jsx)("div",{className:tB.default.content','testIdPrefix:"toggle-tabs"}),schizoSpotNotice,(0,i.jsx)("div",{className:tB.default.content');
  replace('let j=(0,r.useMemo)(()=>y?','const schizoIsSpot=!!k?.store.marketsBySymbol[b]?.isSpot,schizoSpotNotice=('+bybitSpotTradingPanel.toString()+')(r,k,b,schizoIsSpot);(0,r.useEffect)(()=>{if(schizoIsSpot)L({buyReduce:false,sellReduce:false});},[schizoIsSpot,L]);let j=(0,r.useMemo)(()=>y?');
  replace('j.filter(e=>!1!==v[e.key]),[j,v]','j.filter(e=>!1!==v[e.key]&&(!schizoIsSpot||[tU.OrderFormTab.Limit,tU.OrderFormTab.Market].includes(e.key))),[j,v,schizoIsSpot]');
  replace('height:e,items:w,className:`place-order-container','height:e,items:w,spotNotice:schizoSpotNotice,className:`place-order-container');
  replace('l=e?.balance,a=e?.fetchedLeverage?.[t]','l=('+bybitSpotFormBalance.toString()+')(e?.balance,i,e?.userData?.bybitSpotAvailability?.[t]),a=e?.fetchedLeverage?.[t]');
 }
 return source;
}
