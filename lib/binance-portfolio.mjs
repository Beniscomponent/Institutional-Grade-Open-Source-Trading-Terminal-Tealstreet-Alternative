import {parse} from '@babel/parser';import {walk} from './terminal-refresh.mjs';

export async function portfolioAlgoOrders(exchange,types){
 const path='/papi/v1/um/algo/openAlgoOrders',{data}=await exchange.papiXhr.get(path);if(!Array.isArray(data))throw Error('Binance Portfolio Margin returned invalid Algo order history.');
 const kinds={STOP:types.OrderType.StopLoss,STOP_MARKET:types.OrderType.StopLoss,TAKE_PROFIT:types.OrderType.TakeProfit,TAKE_PROFIT_MARKET:types.OrderType.TakeProfit,TRAILING_STOP_MARKET:types.OrderType.TrailingStopLoss};
 return data.map(row=>{
  const type=kinds[row.orderType],id=String(row.clientAlgoId??''),amount=Number(row.quantity??0),price=Number(row.triggerPrice||row.price||row.activatePrice||0),close=row.closePosition===true||row.closePosition==='true';
  if(!id||!row.symbol||!type||!['BUY','SELL'].includes(row.side)||!Number.isFinite(amount)||amount<0||!Number.isFinite(price)||price<0)throw Error('Binance returned an incomplete Portfolio Margin Algo order.');
  const position=exchange.store.positions.find(p=>p.symbol===row.symbol&&p.side===(row.side==='SELL'?types.PositionSide.Long:types.PositionSide.Short));
  return {id,status:types.OrderStatus.Open,symbol:row.symbol,type,side:row.side==='BUY'?types.OrderSide.Buy:types.OrderSide.Sell,price,amount:close?Number(position?.contracts)||0:amount,filled:0,remaining:close?Number(position?.contracts)||0:amount,reduceOnly:close||row.reduceOnly===true||row.reduceOnly==='true',lastUpdate:Number(row.updateTime)||Date.now(),info:row,...type===types.OrderType.StopLoss?{slTriggerType:row.workingType==='CONTRACT_PRICE'?types.OrderStopTriggerType.LastPrice:types.OrderStopTriggerType.MarkPrice}:{},...type===types.OrderType.TakeProfit?{tpTriggerType:row.workingType==='MARK_PRICE'?types.OrderStopTriggerType.MarkPrice:types.OrderStopTriggerType.LastPrice}:{}};
 });
}

export function portfolioOrderPlans(orders){
 return orders.map(order=>{
  const conditional=['STOP','STOP_MARKET','TAKE_PROFIT','TAKE_PROFIT_MARKET','TRAILING_STOP_MARKET'].includes(order.type);
  if(!conditional)return {path:'/papi/v1/um/order',payload:order,id:order.newClientOrderId,algo:false};
  const {newClientOrderId,stopPrice,activationPrice,...payload}=order;payload.algoType='CONDITIONAL';payload.clientAlgoId=newClientOrderId;
  if(!payload.clientAlgoId)throw Error('Portfolio Margin Algo orders require a client order ID.');
  if(stopPrice!==undefined)payload.triggerPrice=stopPrice;if(activationPrice!==undefined)payload.activatePrice=activationPrice;
  const close=payload.closePosition===true||payload.closePosition==='true';
  if(close){if(!['STOP_MARKET','TAKE_PROFIT_MARKET'].includes(payload.type))throw Error('Close-all requires a Stop Market or Take Profit Market order.');delete payload.quantity;delete payload.reduceOnly;}
  else if(!(Number(payload.quantity)>0))throw Error('Portfolio Margin Algo order quantity must be positive.');
  if(['STOP_MARKET','TAKE_PROFIT_MARKET'].includes(payload.type)&&!(Number(payload.triggerPrice)>0))throw Error('Portfolio Margin Algo order trigger price must be positive.');
  if(payload.type==='TRAILING_STOP_MARKET'&&(!(Number(payload.callbackRate)>=.1)||Number(payload.callbackRate)>10))throw Error('Trailing-stop distance must be between 0.1% and 10%.');
  if(!['STOP','TAKE_PROFIT'].includes(payload.type))delete payload.timeInForce;
  return {path:'/papi/v1/um/algo/order',payload,id:payload.clientAlgoId,algo:true};
 });
}
export async function portfolioPlaceOrders(exchange,orders,plans){
 const prepared=plans(orders),ids=[]; // Validate the entire batch before sending any order.
 for(const plan of prepared){const {data}=await exchange.unlimitedXHR.post(plan.path,plan.payload);if(Number(data?.code)<0||!data||!(plan.algo?data.algoId:data.orderId))throw Error(data?.msg||'Binance did not confirm the Portfolio Margin order. Check live orders before retrying.');ids.push(plan.id);exchange.ordersSnapshotStale=true;exchange.lastOrdersRetryAt=0;exchange.privateWebsocket?.throttledFetchOrders?.();}
 return ids;
}
export async function portfolioCancelOrders(exchange,orders,types){
 for(const order of orders){const algo=[types.OrderType.StopLoss,types.OrderType.TakeProfit,types.OrderType.TrailingStopLoss].includes(order.type),stored=exchange.store.orders.find(o=>o.id===order.id),info=order.info??stored?.info;
  const params=algo?info?.algoId?{algoId:info.algoId}:{clientAlgoId:order.id}:{symbol:order.symbol,origClientOrderId:order.id};
  const {data}=await exchange.papiXhr.delete(algo?'/papi/v1/um/algo/order':'/papi/v1/um/order',{params});
  if(Number(data?.code)<0||!(algo?data?.complete===true:data?.orderId&&data?.status==='CANCELED'))throw Error(data?.msg||'Binance did not confirm the cancellation.');
  exchange.store.updateOrdersStatus([{id:order.id}],types.OrderStatus.Canceled);exchange.ordersSnapshotStale=true;exchange.lastOrdersRetryAt=0;exchange.privateWebsocket?.throttledFetchOrders?.();
 }
}
export async function portfolioCancelSymbol(exchange,symbol,types){
 for(const algo of [false,true]){const {data}=await exchange.papiXhr.delete(algo?'/papi/v1/um/algo/allOpenOrders':'/papi/v1/um/allOpenOrders',{params:{symbol}});if(Number(data?.code)!==200)throw Error(data?.msg||'Binance did not confirm the symbol cancellation.');
  const kinds=[types.OrderType.StopLoss,types.OrderType.TakeProfit,types.OrderType.TrailingStopLoss];exchange.store.updateOrdersStatus(exchange.store.orders.filter(o=>o.symbol===symbol&&kinds.includes(o.type)===algo),types.OrderStatus.Canceled);exchange.ordersSnapshotStale=true;exchange.lastOrdersRetryAt=0;exchange.privateWebsocket?.throttledFetchOrders?.();
 }
}

export async function portfolioRefreshOrders(socket){
 if(socket.isDisposed)return;if(socket._schizoOrdersFetching){socket._schizoOrdersAgain=true;return;}socket.ordersThrottleTimeout=undefined;socket._schizoOrdersFetching=true;socket._schizoOrdersReadAt=Date.now();
 try{const orders=await socket.parent.fetchOrders();if(!socket.isDisposed&&!socket.parent.ordersSnapshotStale)socket.parent.store.update({orders,loaded:{...socket.parent.store.loaded,orders:true}});}
 finally{socket._schizoOrdersFetching=false;if(socket._schizoOrdersAgain&&!socket.isDisposed){socket._schizoOrdersAgain=false;socket.throttledFetchOrders();}}
}
export function portfolioScheduleOrders(socket){
 if(socket.isDisposed||socket.ordersThrottleTimeout)return;
 const since=Math.max(0,Date.now()-(socket._schizoOrdersReadAt??0)),delay=Math.max(250,1000-since);
 socket.ordersThrottleTimeout=setTimeout(()=>{socket.ordersThrottleTimeout=undefined;void socket.fetchThrottledOrders();},delay);
}

export function patchBinancePortfolio(source){
 const changes=[],counts={fetchConditionalOrders:0,placeOrderBatch:0,cancelOrders:0,cancelSymbolOrders:0,tick:0,stream:0,throttledFetchOrders:0,fetchThrottledOrders:0};
 walk(parse(source),node=>{if(node.type!=='ClassProperty'||!node.value)return;const name=node.key.name,text=source.slice(node.value.start,node.value.end);let replacement;
  if(name==='fetchConditionalOrders')replacement='async()=>('+portfolioAlgoOrders.toString()+')(this,d)';
  if(name==='placeOrderBatch')replacement='async orders=>('+portfolioPlaceOrders.toString()+')(this,orders,('+portfolioOrderPlans.toString()+'))';
  if(name==='cancelOrders')replacement='async orders=>('+portfolioCancelOrders.toString()+')(this,orders,d)';
  if(name==='cancelSymbolOrders')replacement='async symbol=>('+portfolioCancelSymbol.toString()+')(this,symbol,d)';
  if(name==='throttledFetchOrders')replacement='()=>('+portfolioScheduleOrders.toString()+')(this)';
  if(name==='fetchThrottledOrders')replacement='async()=>{try{await ('+portfolioRefreshOrders.toString()+')(this);}catch(error){this.parent.emitAndLogError(error?.message);}}';
  if(replacement){counts[name]++;changes.push({start:node.value.start,end:node.value.end,text:replacement});}
  if(name==='tick'&&text.includes('this.ordersSnapshotStale&&await this.retryOrdersSnapshot()')){counts.tick++;changes.push({start:node.value.start,end:node.value.end,text:text.replace('this.ordersSnapshotStale&&await this.retryOrdersSnapshot()','(this.ordersSnapshotStale||Date.now()-this.lastOrdersRetryAt>=30000)&&await this.retryOrdersSnapshot()')});}
  if(name==='onMessage'&&text.includes('CONDITIONAL_ORDER_TRADE_UPDATE')){counts.stream++;changes.push({start:node.value.start,end:node.value.end,text:text.replace('t?.e==="CONDITIONAL_ORDER_TRADE_UPDATE"','t?.e==="ALGO_UPDATE"&&(this.recordMessageHandlerStats("order"),this.throttledFetchOrders()),t?.e==="CONDITIONAL_ORDER_TRADE_UPDATE"')});}
 });
 if(Object.values(counts).some(n=>n!==1))throw Error('Binance Portfolio migration fingerprint changed '+JSON.stringify(counts));
 for(const c of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,c.start)+c.text+source.slice(c.end);return source;
}
