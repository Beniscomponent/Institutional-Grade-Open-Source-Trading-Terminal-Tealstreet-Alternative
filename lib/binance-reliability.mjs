import path from 'node:path';
import {parse} from '@babel/parser';
import {patchBinancePortfolio} from './binance-portfolio.mjs';

export function binancePortfolioValidationError(error){
 const message=String(error?.response?.data?.msg||error?.message||'Invalid API key or secret');
 if(Number(error?.response?.data?.code)!==-2015&&!/Invalid API-key, IP, or permissions/i.test(message))return message;
 return 'Binance rejected Portfolio Margin access (-2015). Use this connection only if Portfolio Margin is enabled on your Binance account. Check Reading and Portfolio Margin Trading permissions, and allow the request IP in your key’s IP restrictions. After changing account mode, create a new API key and reconnect through Futures setup. Binance: '+message;
}
export function binanceWalletRefreshError(error){
 const message=String(error?.response?.data?.msg||error?.message||'Wallet request failed');
 if(Number(error?.response?.data?.code)===-2015||/Invalid API-key, IP, or permissions/i.test(message))return 'Binance could not refresh this Futures wallet. Check the key permissions and allowed IPs. If you switched to Portfolio Margin, edit and save this connection to detect Portfolio Margin, using a new API key created after the switch. Binance: '+message;
 return 'Binance wallet refresh failed: '+message;
}

export function binanceCollateralStatus(balance,market){
 if(!market||market.isSpot)return null;
 const quote=market.quote,number=value=>new Intl.NumberFormat('en-US',{maximumFractionDigits:4}).format(value);
 if(balance?.marginAccountMode==='multi')return {mode:'Multi-Assets',unavailable:!(Number(balance.free)>0),message:'Multi-Assets Mode · '+number(Math.max(0,Number(balance.free)||0))+' USD shared margin'};
 if(balance?.marginAccountMode!=='single')return {mode:'Checking',unavailable:true,message:'Checking Binance collateral mode…'};
 const free=Math.max(0,Number(balance.currencies?.[quote]?.free)||0),other=Object.entries(balance.currencies??{}).some(([asset,row])=>asset!==quote&&Number(row.free)>0);
 return {mode:'Single-Asset',unavailable:free===0,message:'Single-Asset Mode · '+number(free)+' '+quote+' available'+(free===0&&other?'. This contract requires '+quote+'; other wallet assets are not shared.':'')};
}

export function binanceAccountBalance(raw,balance){
 const finite=v=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(Number(v));
 // In single-asset mode the top-level totals describe USDT only. Keep the
 // adapter's valued per-asset sum (including USDC); multi-assets totals are USD.
 const multi=raw?.multiAssetsMargin===true||raw?.multiAssetsMargin==='true';
 if(multi&&['totalWalletBalance','availableBalance','totalInitialMargin','totalUnrealizedProfit'].every(k=>finite(raw[k])))balance={...balance,total:Number(raw.totalWalletBalance),free:Number(raw.availableBalance),used:Number(raw.totalInitialMargin),upnl:Number(raw.totalUnrealizedProfit)};
 const currencies=Object.fromEntries((raw?.assets??[]).map(row=>[row.asset,{total:Number(row.walletBalance)||0,free:Number(row.availableBalance)||0,used:Number(row.initialMargin)||0,upnl:Number(row.unrealizedProfit)||0}]));
 return {...balance,currencies,marginAccountMode:multi?'multi':'single',walletUsd:balance.total,riskFresh:true};
}

export function binanceConfirmedLeverage(exchange,symbol,leverage){
 if(!Number.isInteger(Number(leverage))||Number(leverage)<1)throw Error('Binance did not confirm the symbol leverage.');
 leverage=Number(leverage);
 const previous=exchange.store.fetchedLeverage??{};
 exchange.store.update({fetchedLeverage:{...previous,[symbol]:{...previous[symbol],buyLeverage:leverage,sellLeverage:leverage,isFetching:false}},positions:exchange.store.positions.map(p=>p.symbol===symbol?{...p,leverage}:p)});
 return {symbol,leverage};
}

export async function binanceSetLeverage(symbol,requested,confirm){
 const market=this.store.marketsBySymbol[symbol];if(!market)throw Error('Market '+symbol+' not found');
 const leverage=Math.min(Math.max(Number(requested),market.limits.leverage.min),market.limits.leverage.max);
 if(!Number.isInteger(leverage))throw Error('Choose a whole-number leverage.');
 try{const {data}=await this.xhr.post('/fapi/v1/leverage',{symbol,leverage});if(data?.symbol!==symbol)throw Error('Binance returned a different leverage market.');return confirm(this,symbol,data.leverage);}catch(error){this.emitAndLogError(error?.response?.data?.msg||error.message);throw error;}
}

// Serialized inside the existing USD-M worker. No new polling or transport.
export function binanceTrailingStop(order,types,venue,numbers,objects,ids){
 const market=this.store.marketsBySymbol[order.symbol],ticker=this.store.tickersBySymbol[order.symbol];
 const side=order.side===types.OrderSide.Buy?types.PositionSide.Short:types.PositionSide.Long;
 const position=this.store.positions.find(p=>p.symbol===order.symbol&&p.side===side&&Number(p.contracts)>0);
 if(!market||!ticker||!position)throw Error('A live market, ticker and open position are required for a trailing stop.');
 const last=Number(ticker.last),price=Number(order.price),requested=Number(order.amount??0);
 if(!(last>0)||!(price>0)||!Number.isFinite(requested)||requested<0)throw Error('Use a positive trailing-stop price and valid quantity.');
 const callback=Math.round(1000*numbers.adjust(Math.abs(last-price),market.precision.price)/last)/10;
 if(callback<0.1||callback>10)throw Error('Binance trailing-stop distance must be between 0.1% and 10%.');
 const quantity=numbers.adjust(Math.min(requested>0?requested:position.contracts,position.contracts),market.precision.amount);
 if(!(quantity>0))throw Error('Trailing-stop quantity is below the market minimum.');
 return [{algoType:'CONDITIONAL',symbol:order.symbol,positionSide:this.getOrderPositionSide(order),side:objects.inverseObj(venue.ORDER_SIDE)[order.side],type:objects.inverseObj(venue.ORDER_TYPE)[types.OrderType.TrailingStopLoss],quantity:String(quantity),callbackRate:String(callback),...this.store.options.isHedged?{}:{reduceOnly:'true'},priceProtect:'TRUE',clientAlgoId:'schizo_'+ids.uuid()}];
}

const walk=(node,visit)=>{if(!node||typeof node!=='object')return;visit(node);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(n=>walk(n,visit));else if(value?.type)walk(value,visit);}};
export function patchBinanceReliability(source,filename){
 if(path.basename(filename)==='02yy15781u2_s.js'){
  const before='return V.isDevelopment&&T?(0,t.jsx)(h.Tooltip,{title:_,placement:"top",children:L}):L';
  if(source.split(before).length!==2)throw Error('Binance sizing feedback fingerprint changed');
  source=source.replace(before,'const schizoCollateral=u?.name==="binance"?('+binanceCollateralStatus.toString()+')(p,d):null;return schizoCollateral?(0,t.jsxs)("div",{className:"schizo-binance-sizing",children:[L,(0,t.jsx)("small",{role:"status","data-unavailable":schizoCollateral.unavailable,children:schizoCollateral.message})]}):V.isDevelopment&&T?(0,t.jsx)(h.Tooltip,{title:_,placement:"top",children:L}):L');
  const snapshot='accountType:l.info?.accountType,marginCurrency:s',equal='Object.is(l.accountType,a.accountType)&&l.marginCurrency===a.marginCurrency';
  if(source.split(snapshot).length!==2||source.split(equal).length!==2)throw Error('Order form collateral snapshot changed');
  return source.replace(snapshot,'accountType:l.info?.accountType,marginAccountMode:l.marginAccountMode,marginCurrency:s').replace(equal,'Object.is(l.accountType,a.accountType)&&l.marginAccountMode===a.marginAccountMode&&l.marginCurrency===a.marginCurrency');
 }

 if(path.basename(filename)==='30qjbv4ztilmy.js'){
  source=patchBinancePortfolio(source);
  let constructor;walk(parse(source),node=>{if(node.type==='ClassMethod'&&node.key?.name==='constructor'&&source.slice(node.start,node.end).includes('this.papiXhr='))constructor=node;});if(!constructor)throw Error('Binance Portfolio constructor changed');
  source=source.slice(0,constructor.body.start+1)+'if(t?.testnet)throw Error("Binance Portfolio Margin has no Testnet. Edit this connection and choose Mainnet to continue.");'+source.slice(constructor.body.start+1);
  const from='error:e?.response?.data?.msg||e?.message||"Invalid API key or secret"';if(source.split(from).length!==2)throw Error('Portfolio validation fingerprint changed');
  return source.replace(from,'error:('+binancePortfolioValidationError.toString()+')(e)');
 }
 if(['3vslc1zttlfqu.js','3q0tufxf9w3oo.js'].includes(path.basename(filename))){
  const from='return""===i?e:e.currencies?.[i]||e';
  if(source.split(from).length!==2)throw Error('Balance slice fingerprint changed');
  return source.replace(from,'if(e.marginAccountMode==="single")return e.currencies?.[t.quote]??{total:0,free:0,used:0,upnl:0};if(e.marginAccountMode==="multi")return e;return""===i?e:e.currencies?.[i]||e');
 }
 if(path.basename(filename)!=='1jmy3_k45r_kw.js')return source;
 const ast=parse(source),changes=[];let orders=0,cancel=0,mode=0,leverage=0,trailing=0,balance=0,events=0,tick=0,config=0;
 walk(ast,node=>{
  if(node.type!=='ClassProperty'||!node.value||node.value.type!=='ArrowFunctionExpression')return;
  const name=node.key?.name,text=source.slice(node.value.start,node.value.end);
  if(name==='fetchPositionsAndBalance'){
   const from='balance:{total:i,free:r,used:o,upnl:s,info:l}';if(text.split(from).length!==2||text.split('async()=>{try{').length!==2||text.split('balance:this.store.balance,positions:this.store.positions').length!==2)throw Error('Binance balance fingerprint changed');balance++;
   let updated=text.replace(from,'balance:('+binanceAccountBalance.toString()+')({...e,multiAssetsMargin:this._schizoAccountConfig.multiAssetsMargin},{total:i,free:r,used:o,upnl:s,info:l})');
   updated=updated.replace('async()=>{try{','async()=>{try{if(!this._schizoAccountConfig||Date.now()-(this._schizoAccountConfigAt??0)>300000){const {data:config}=await this.xhr.get("/fapi/v1/accountConfig");if(typeof config?.multiAssetsMargin!=="boolean")throw Error("Binance margin-account mode could not be verified.");this._schizoAccountConfig=config;this._schizoAccountConfigAt=Date.now();}');
   updated=updated.replace('balance:this.store.balance,positions:this.store.positions','balance:{...this.store.balance,riskFresh:false,refreshError:('+binanceWalletRefreshError.toString()+')(e)},positions:this.store.positions');
   changes.push({start:node.value.start,end:node.value.end,text:updated});
  }
  if(name==='onMessage'&&text.includes('ACCOUNT_UPDATE')){
   const from='t?.e==="ACCOUNT_UPDATE"';if(text.split(from).length!==2)throw Error('Binance mode event fingerprint changed');config++;
   changes.push({start:node.value.start,end:node.value.end,text:text.replace(from,'t?.e==="ACCOUNT_CONFIG_UPDATE"&&(t.ac?.s&&t.ac?.l&&('+binanceConfirmedLeverage.toString()+')(this.parent,t.ac.s,t.ac.l),this.parent._schizoAccountConfigAt=0,this.parent._schizoBalanceVersion=(this.parent._schizoBalanceVersion??0)+1,this.parent.lastAccountReconciliationAt=0,this.store.update({balance:{...this.store.balance,riskFresh:false}})),t?.e==="ACCOUNT_UPDATE"')});
  }
  if(name==='handleAccountEvents'){
   const from='e=>{e.forEach';if(text.split(from).length!==2)throw Error('Binance private balance fingerprint changed');events++;
   changes.push({start:node.value.start,end:node.value.end,text:text.replace(from,'e=>{if(e.some(event=>event.a?.B?.length)){this.parent._schizoBalanceVersion=(this.parent._schizoBalanceVersion??0)+1;this.parent.lastAccountReconciliationAt=0;this.store.update({balance:{...this.store.balance,riskFresh:false}});}e.forEach')});
  }
  if(name==='tick'){
   const from='let e=this.getPositionStateVersion(),{balance:t,positions:i}=await this.fetchPositionsAndBalance();if(this.isDisposed)return;this.store.update';if(text.split(from).length!==2)throw Error('Binance balance refresh fingerprint changed');tick++;
   changes.push({start:node.value.start,end:node.value.end,text:text.replace(from,'let e=this.getPositionStateVersion(),schizoBalanceVersion=this._schizoBalanceVersion??0,{balance:t,positions:i}=await this.fetchPositionsAndBalance();if(this.isDisposed)return;if((this._schizoBalanceVersion??0)!==schizoBalanceVersion)throw Error("Waiting for a fresh Binance wallet after the private account update.");if(t?.riskFresh===false)throw Error(t.refreshError||"Waiting for a fresh Binance wallet after the private account update.");t={...t,riskFresh:true};this.store.update')});
  }
  if(name==='fetchOrders'){
   const from='i=e.data,r=t.data;';if(text.split(from).length!==2)throw Error('Binance orders fingerprint changed');orders++;
   changes.push({start:node.value.start,end:node.value.end,text:text.replace(from,'i=q(k.ENDPOINTS.OPEN_ORDERS,e.data),r=q(k.ENDPOINTS.OPEN_ALGO_ORDERS,t.data);')});
  }
  if(name==='cancelOrders')walk(node.value,n=>{
   if(n.type!=='CallExpression'||source.slice(n.callee.start,n.callee.end)!=='this.xhr.delete'||source.slice(n.arguments[0]?.start,n.arguments[0]?.end)!=='k.ENDPOINTS.BATCH_ORDERS')return;
   cancel++;const call=source.slice(n.start,n.end);
   changes.push({start:n.start,end:n.end,text:'(async()=>{const result=await '+call+';if(!Array.isArray(result.data)||result.data.length!==t.length)throw Error("Binance batch cancellation could not be verified.");const failed=result.data.filter(row=>Number(row.code)<0&&Number(row.code)!==-2011);if(failed.length)throw Error("Binance did not cancel every requested order: "+failed.map(row=>row.msg||row.code).join("; "));return result;})()'});
  });
  if(name==='changePositionMode'){
   mode++;changes.push({start:node.value.start,end:node.value.end,text:'async(hedged,symbol)=>{if(this.store.positions.some(p=>p.contracts>0)){const error=Error("Please close all positions before switching position mode");this.emitAndLogError(error.message);throw error;}try{await this.xhr.post(k.ENDPOINTS.HEDGE_MODE,{dualSidePosition:hedged?"true":"false"});this.applyConfirmedPositionMode(hedged,symbol);}catch(error){if(Number(error?.response?.data?.code)===-4059){this.applyConfirmedPositionMode(hedged,symbol);return;}this.emitAndLogError(error?.response?.data?.msg||error.message);throw error;}}'});
  }
  if(name==='setLeverage'){leverage++;changes.push({start:node.value.start,end:node.value.end,text:'(symbol,leverage)=>('+binanceSetLeverage.toString()+').call(this,symbol,leverage,('+binanceConfirmedLeverage.toString()+'))'});}
  if(name==='fetchPositions'){
   const from='i=Object.fromEntries(t.map(e=>[e.symbol,e]))';if(text.split(from).length!==2)throw Error('Binance symbol configuration fingerprint changed');
   changes.push({start:node.value.start,end:node.value.end,text:text.replace(from,from+',schizoLeverage=this.store.update({fetchedLeverage:{...this.store.fetchedLeverage,...Object.fromEntries(t.filter(row=>Number(row.leverage)>0).map(row=>[row.symbol,{...this.store.fetchedLeverage?.[row.symbol],buyLeverage:Number(row.leverage),sellLeverage:Number(row.leverage),isFetching:false}]))}})')});
  }
  if(name==='formatCreateTrailingStopLossOrder'){
   trailing++;changes.push({start:node.value.start,end:node.value.end,text:'order=>('+binanceTrailingStop.toString()+').call(this,order,d,k,T,y,E)'});
  }
 });
 if([orders,cancel,mode,leverage,trailing,balance,events,tick,config].some(n=>n!==1))throw Error('Binance worker fingerprint changed: '+JSON.stringify({orders,cancel,mode,leverage,trailing,balance,events,tick,config}));
 for(const c of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,c.start)+c.text+source.slice(c.end);
 return source;
}
