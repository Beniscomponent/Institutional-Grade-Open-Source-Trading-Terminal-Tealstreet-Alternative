import {tradeBase,tradeMarkets,tradeSymbol,tradeSubscription,decodeTrades} from './trades-model.mjs';
import {createTradeResolver,parseTradePacket} from './trades-resolve.mjs';

// Share each public stream between panels. The final subscriber owns teardown.
// This class never reads exchange accounts, sends credentials or submits orders.
export class TradeFeedPool{
 constructor({Socket=globalThis.WebSocket,now=Date.now,timers=globalThis,resolveMarket=createTradeResolver(),idleGrace=0,markets=tradeMarkets,subscription=tradeSubscription,decode=decodeTrades,acknowledge}={}){this.Socket=Socket;this.now=now;this.timers=timers;this.resolveMarket=resolveMarket;this.markets=markets;this.subscription=subscription;this.decode=decode;this.acknowledge=acknowledge;this.idleGrace=Math.min(1000,Math.max(0,Number(idleGrace)||0));this.streams=new Map();}
 subscribe(base,marketId,listener){
  const market=this.markets.find(m=>m.id===marketId);if(!market)throw Error('Unknown trade market');base=tradeBase(base);
  const key=base+':'+marketId;let entry=this.streams.get(key);
  if(!entry){entry={key,base,market,listeners:new Set(),socket:null,state:'connecting',attempt:0,timer:null,heartbeat:null,lastPacket:this.now(),generation:0,closed:false,gap:false};this.streams.set(key,entry);}
  this.timers.clearTimeout(entry.idleTimer);entry.idleTimer=null;entry.listeners.add(listener);listener({type:'status',marketId,state:entry.state,gap:entry.gap});if(!entry.socket&&!entry.timer&&!entry.preparing)this.connect(entry);
  let removed=false;return()=>{if(removed)return;removed=true;entry.listeners.delete(listener);if(!entry.listeners.size){if(this.idleGrace)entry.idleTimer=this.timers.setTimeout(()=>{entry.idleTimer=null;if(!entry.listeners.size)this.disposeEntry(entry);},this.idleGrace);else this.disposeEntry(entry);}};
 }
 disposeEntry(e){e.closed=true;e.generation++;this.timers.clearTimeout(e.idleTimer);this.clear(e);try{e.socket?.close();}catch{}if(this.streams.get(e.key)===e)this.streams.delete(e.key);}
 emit(e,packet){for(const listener of e.listeners)listener(packet);}
 status(e,state,detail=''){e.state=state;this.emit(e,{type:'status',marketId:e.market.id,state,detail,gap:e.gap});}
 clear(e){this.timers.clearTimeout(e.timer);this.timers.clearTimeout(e.handshake);this.timers.clearInterval(e.heartbeat);e.timer=null;e.handshake=null;e.heartbeat=null;}
 reconnect(e){if(e.closed)return;e.gap=true;e.generation++;this.clear(e);e.socket=null;if(!e.listeners.size)return;this.status(e,'reconnecting');const delay=Math.min(30000,1000*2**Math.min(e.attempt++,5));e.timer=this.timers.setTimeout(()=>{e.timer=null;this.connect(e);},delay);}
 connect(e){
  if(e.closed||!e.listeners.size||e.preparing)return;const generation=++e.generation,current=()=>!e.closed&&e.generation===generation;this.status(e,e.attempt?'reconnecting':'connecting');
  const failed=error=>{if(!current())return;e.preparing=false;if(error.permanent)this.status(e,'unavailable',error.message);else this.reconnect(e);};
  try{const resolved=this.resolveMarket(e.market,e.base);if(resolved?.then){e.preparing=true;resolved.then(market=>{if(!current())return;e.preparing=false;this.open(e,generation,market);}).catch(failed);}else this.open(e,generation,resolved);}catch(error){failed(error);}
 }
 open(e,generation,prepared){
  const current=()=>!e.closed&&e.generation===generation,market={...prepared},symbol=tradeSymbol(market,e.base);let socket;
  try{socket=new this.Socket(market.url);e.socket=socket;}catch{this.reconnect(e);return;}
  let failed=false;const fail=()=>{if(failed||!current())return;failed=true;try{socket.close();}catch{}this.reconnect(e);};
  e.handshake=this.timers.setTimeout(fail,15000);
  e.lastPacket=this.now();e.heartbeat=this.timers.setInterval(()=>{
   if(!current())return;if(this.now()-e.lastPacket>90000)return fail();if(socket.readyState===1){try{const protocol=market.protocol,packet=protocol==='bybit'?{op:'ping'}:protocol==='hyperliquid'?{method:'ping'}:protocol==='kraken'?{method:'ping',req_id:2}:protocol==='bitfinex'?{event:'ping',cid:2}:protocol==='lighter'?{type:'ping'}:protocol==='deribit'?{jsonrpc:'2.0',id:2,method:'public/test'}:null;if(packet)socket.send(JSON.stringify(packet));if(protocol==='okx')socket.send('ping');}catch{fail();}}
  },20000);
  socket.onopen=()=>{if(!current())return;try{const packet=this.subscription(market,e.base);if(packet)socket.send(JSON.stringify(packet));else{this.timers.clearTimeout(e.handshake);e.handshake=null;e.attempt=0;this.status(e,'live');}if(market.protocol==='coinbase')socket.send(JSON.stringify({type:'subscribe',channel:'heartbeats'}));}catch{fail();}};
  socket.onmessage=event=>{if(!current()||typeof event.data!=='string'||event.data.length>4*1024*1024)return;e.lastPacket=this.now();if(!e.listeners.size&&e.state==='live')return;let packet;try{packet=parseTradePacket(event.data);}catch{return;}
   if(market.protocol==='bitfinex'&&packet.event==='info'&&[20051,20060].includes(packet.code))return fail();
   if(packet.type==='ping'&&market.protocol==='lighter'){socket.send(JSON.stringify({type:'pong'}));return;}
   if(market.protocol==='okx'&&packet.event==='notice')return;
   if(packet.success===false||packet.error||packet.event==='error'||packet.type==='error'||packet.channel==='error'||packet.status==='ERROR'||packet.code&&![0,200].includes(Number(packet.code))){this.status(e,'unavailable',String(packet.ret_msg??packet.error?.message??packet.error?.msg??packet.message??packet.msg??(typeof packet.error==='string'?packet.error:typeof packet.data==='string'?packet.data:'Market subscription rejected')));failed=true;this.clear(e);try{socket.close();}catch{}return;}
   let acknowledged=false;switch(market.protocol){
    case 'bybit':acknowledged=packet.op==='subscribe'&&packet.success===true;break;
    case 'binance':acknowledged=packet.id===1&&packet.result===null;break;
    case 'hyperliquid':acknowledged=packet.channel==='subscriptionResponse';break;
    case 'bitfinex':acknowledged=packet.event==='subscribed'&&packet.channel==='trades'&&packet.symbol===symbol;if(acknowledged)market.channelId=packet.chanId;break;
    case 'kraken':acknowledged=packet.method==='subscribe'&&packet.success===true&&packet.result?.channel==='trade'&&packet.result?.symbol===symbol;break;
    case 'deribit':acknowledged=packet.id===1&&Array.isArray(packet.result)&&packet.result.includes('trades.'+symbol+'.100ms');break;
    case 'okx':acknowledged=packet.event==='subscribe'&&packet.arg?.channel==='trades'&&packet.arg.instId===symbol;break;
    case 'lighter':acknowledged=packet.type==='subscribed/trade'&&packet.channel==='trade:'+market.marketIndex;break;
    case 'coinbase':acknowledged=packet.channel==='subscriptions'&&packet.events?.some(event=>event.subscriptions?.market_trades?.includes(symbol));break;
   }
   if(this.acknowledge)acknowledged=this.acknowledge(market,e.base,packet);
   const rows=this.decode(market,e.base,packet,this.now());
   if(acknowledged||rows.length){this.timers.clearTimeout(e.handshake);e.handshake=null;e.attempt=0;if(e.state!=='live')this.status(e,'live');}
   if(rows.length)this.emit(e,{type:'trades',marketId:e.market.id,rows});
  };
  socket.onerror=fail;socket.onclose=fail;
 }
 refresh(){for(const e of this.streams.values()){if(e.closed||e.preparing)continue;if(e.state==='unavailable')continue;if(e.socket?.readyState===1&&this.now()-e.lastPacket<90000)continue;e.generation++;this.clear(e);try{e.socket?.close();}catch{}e.socket=null;this.connect(e);}}
 suspend(){for(const e of this.streams.values()){e.generation++;e.preparing=false;e.gap=true;this.clear(e);try{e.socket?.close();}catch{}e.socket=null;this.status(e,'reconnecting');}}
 close(){for(const e of this.streams.values())this.disposeEntry(e);this.streams.clear();}
}
export const tradeFeedPool=new TradeFeedPool({idleGrace:150});
if(typeof window!=='undefined'){
 window.addEventListener('online',()=>tradeFeedPool.refresh());
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')tradeFeedPool.refresh();});
 window.addEventListener('pagehide',()=>tradeFeedPool.suspend());
 window.addEventListener('pageshow',()=>tradeFeedPool.refresh());
}
