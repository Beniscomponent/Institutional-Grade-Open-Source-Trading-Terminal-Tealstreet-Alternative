import {HeatOrderBook} from './heatmap-model.mjs';
import {createHeatBookResolver,heatBookSubscription,baseBookLevels,parseHeatBookPacket,decodeHeatBook} from './heatmap-book-protocols.mjs';
// One public subscription per source/asset, shared by all Analytics charts.
export class HeatBookPool{
 constructor({Socket=globalThis.WebSocket,fetcher=globalThis.fetch?.bind(globalThis),timers=globalThis,now=Date.now,resolveMarket}={}){Object.assign(this,{Socket,fetcher,timers,now});this.resolveMarket=resolveMarket??createHeatBookResolver(fetcher);this.entries=new Map();}
 subscribe(asset,source,listener){
  const key=source+':'+asset;let e=this.entries.get(key);if(!e){e={key,asset,source,book:new HeatOrderBook(),listeners:new Set(),state:'connecting',detail:'',generation:0,attempt:0,closed:false};this.entries.set(key,e);}e.listeners.add(listener);listener(e);if(!e.socket&&!e.pending&&!e.retry&&e.state!=='unavailable')void this.connect(e);
  let removed=false;return()=>{if(removed)return;removed=true;e.listeners.delete(listener);if(!e.listeners.size){e.closed=true;e.generation++;this.clear(e);e.abort?.abort();try{e.socket?.close();}catch{}this.entries.delete(key);}};
 }
 clear(e){this.timers.clearTimeout(e.retry);this.timers.clearTimeout(e.handshake);this.timers.clearInterval(e.heartbeat);e.retry=e.handshake=e.heartbeat=null;}
 emit(e,state=e.state,detail=''){e.state=state;e.detail=detail;for(const fn of e.listeners)fn(e);}
 async connect(e){
  if(e.closed||e.pending)return;const generation=++e.generation,current=()=>!e.closed&&e.generation===generation;e.pending=true;e.book.reset();this.emit(e,e.attempt?'reconnecting':'connecting');const abort=new AbortController();e.abort=abort;let finished=false;
  const fail=error=>{if(finished||!current())return;finished=true;e.pending=false;e.generation++;this.clear(e);abort.abort();e.book.reset();try{e.socket?.close();}catch{}e.socket=null;this.emit(e,error?.permanent?'unavailable':'reconnecting',error?.message||'Waiting for a fresh book snapshot');if(!error?.permanent)e.retry=this.timers.setTimeout(()=>{e.retry=null;void this.connect(e);},Math.min(30000,1000*2**Math.min(e.attempt++,5)));};
  try{
   const m=await this.resolveMarket(e.source,e.asset);if(!current())return;e.market=m;e.pending=false;const socket=new this.Socket(m.url);e.socket=socket;let lastPacket=this.now(),buffer=[],synced=false,snapshotReady=false;
   const changed=()=>{if(!e.book.mid)throw Error('Crossed or incomplete public book');e.attempt=0;this.timers.clearTimeout(e.handshake);e.handshake=null;this.emit(e,'live');};
   const binance=p=>{
    if(!snapshotReady){if(buffer.length>2000)throw Error('Snapshot buffer limit reached');buffer.push(p);return;}
    const spot=m.kind==='Spot';if(p.u<e.book.sequence||synced&&p.u===e.book.sequence)return;
    const first=spot?e.book.sequence+1:e.book.sequence;if(!synced&&!(p.U<=first&&p.u>=first))throw Error('Snapshot did not overlap the live stream');
    if(synced&&spot&&p.U>e.book.sequence+1)throw Error('Spot order-book sequence gap');
    const covered=rows=>rows.filter(row=>Number(row[0])>=m.knownLow&&Number(row[0])<=m.knownHigh);
    e.book.apply(baseBookLevels(m,covered(p.b)),baseBookLevels(m,covered(p.a)),{sequence:p.u,previous:p.pu,checkPrevious:synced&&!spot,time:this.now()});synced=true;changed();
    if(e.book.mid<=m.knownLow||e.book.mid>=m.knownHigh)throw Error('Refreshing the recorded depth range');
   };
   e.handshake=this.timers.setTimeout(()=>fail(Error('No valid public book snapshot received')),20000);
   e.heartbeat=this.timers.setInterval(()=>{if(!current())return;if(this.now()-lastPacket>45000)return fail(Error('Public stream timed out'));if(socket.readyState===1){const p=m.protocol,packet=p==='bybit'?{op:'ping'}:p==='hyperliquid'?{method:'ping'}:p==='bitfinex'?{event:'ping',cid:2}:p==='kraken'?{method:'ping',req_id:2}:p==='deribit'?{jsonrpc:'2.0',id:2,method:'public/test'}:null;try{if(packet)socket.send(JSON.stringify(packet));if(p==='okx')socket.send('ping');}catch{fail();}}},15000);
   socket.onopen=()=>{if(!current())return;try{
    if(m.protocol==='bitfinex')socket.send(JSON.stringify({event:'conf',flags:65536}));const packet=heatBookSubscription(m);if(packet)socket.send(JSON.stringify(packet));if(m.protocol==='coinbase')socket.send(JSON.stringify({type:'subscribe',channel:'heartbeats'}));
    if(m.protocol==='binance'){
     const url=m.kind==='Spot'?'https://api.binance.com/api/v3/depth':m.inverse?'https://dapi.binance.com/dapi/v1/depth':'https://fapi.binance.com/fapi/v1/depth';
     void this.fetcher(url+'?symbol='+encodeURIComponent(m.symbol)+'&limit=1000',{signal:abort.signal}).then(async response=>{if(!response.ok)throw Error('Public snapshot returned HTTP '+response.status);const snapshot=await response.json();if(!current())return;if(!Array.isArray(snapshot.bids)||!Array.isArray(snapshot.asks))throw Object.assign(Error(String(snapshot.msg??'Invalid public book snapshot')),{permanent:true});m.knownLow=Math.min(...snapshot.bids.map(r=>Number(r[0])));m.knownHigh=Math.max(...snapshot.asks.map(r=>Number(r[0])));e.book.apply(baseBookLevels(m,snapshot.bids),baseBookLevels(m,snapshot.asks),{snapshot:true,sequence:snapshot.lastUpdateId,time:this.now()});snapshotReady=true;for(const p of buffer)binance(p);buffer=[];}).catch(fail);
    }
   }catch(error){fail(error);}};
   socket.onmessage=event=>{if(!current()||typeof event.data!=='string')return;if(event.data.length>(m.protocol==='coinbase'?32:4)*1024*1024){fail(Object.assign(Error('Published book exceeds supported snapshot size'),{permanent:true}));return;}lastPacket=this.now();if(m.protocol==='okx'&&event.data==='pong'){if(e.book.ready)e.book.time=this.now();return;}try{const p=parseHeatBookPacket(event.data,m);
    if(p.type==='ping'&&m.protocol==='lighter'){socket.send('{"type":"pong"}');if(e.book.ready)e.book.time=this.now();return;}
    if(m.protocol==='bitfinex'&&p.event==='info'&&[20051,20060].includes(p.code)||m.protocol==='okx'&&p.event==='notice')throw Error('Venue requested a reconnect');
    if(p.success===false||p.error||p.event==='error'||p.type==='error'||p.code&&![0,200].includes(Number(p.code))){throw Object.assign(Error(String(p.ret_msg??p.msg??p.message??p.error?.message??p.error??'Market subscription rejected')),{permanent:true});}
    if(m.protocol==='bitfinex'&&p.event==='info'&&[20051,20060].includes(p.code))throw Error('Venue requested a reconnect');
    if(m.protocol==='binance'&&p.e==='depthUpdate'&&p.s===m.symbol&&(!p.st||p.st===(m.inverse?2:1)))binance(p);
    else if(decodeHeatBook(m,p,e.book,this.now()))changed();
    if(e.book.ready)e.book.time=this.now();if(m.protocol==='lighter'&&p.type==='shutdown')throw Error('Venue requested a reconnect');
   }catch(error){fail(error);}};
   socket.onerror=()=>fail(Error('Public socket disconnected'));socket.onclose=()=>fail(Error('Public socket closed'));
  }catch(error){fail(error);}
 }
 close(){for(const e of this.entries.values()){e.closed=true;e.generation++;this.clear(e);e.abort?.abort();try{e.socket?.close();}catch{}}this.entries.clear();}
}
export class HeatCandlePool{
 constructor({Socket=globalThis.WebSocket,fetcher=globalThis.fetch?.bind(globalThis),timers=globalThis}={}){Object.assign(this,{Socket,fetcher,timers});this.entries=new Map();}
 subscribe(asset,reference,interval,listener){
  const key=[asset,reference,interval].join(':');let e=this.entries.get(key);if(!e){e={key,asset,reference,interval,rows:new Map(),listeners:new Set(),generation:0,state:'connecting',attempt:0};this.entries.set(key,e);this.connect(e);}e.listeners.add(listener);listener(e);let done=false;
  return()=>{if(done)return;done=true;e.listeners.delete(listener);if(!e.listeners.size){e.closed=true;e.generation++;this.timers.clearTimeout(e.retry);this.timers.clearInterval(e.heartbeat);e.abort?.abort();try{e.socket?.close();}catch{}this.entries.delete(key);}};
 }
 emit(e){for(const fn of e.listeners)fn(e);}
 async connect(e){
  const generation=++e.generation,current=()=>!e.closed&&e.generation===generation,abort=new AbortController();e.abort=abort;e.state='connecting';this.emit(e);const live=new Map();let initialized=false,failed=false,last=Date.now();
  const put=(raw,target)=>{const [time,open,high,low,close,volume]=raw.map(Number);if(![time,open,high,low,close,volume].every(Number.isFinite)||!(time>0&&low>0&&high>=Math.max(open,close,low)&&low<=Math.min(open,close,high)&&volume>=0))return;target.set(time,{time,open,high,low,close,volume});};
  const fail=()=>{if(failed||!current())return;failed=true;e.generation++;abort.abort();try{e.socket?.close();}catch{}this.timers.clearInterval(e.heartbeat);e.state='reconnecting';this.emit(e);e.retry=this.timers.setTimeout(()=>this.connect(e),Math.min(30000,1000*2**Math.min(e.attempt++,5)));};
  try{
   const binance=e.reference==='binance',symbol=e.asset+'USDT',unit=e.interval==='60'?'1h':e.interval+'m',url=binance?'https://fapi.binance.com/fapi/v1/klines?symbol='+symbol+'&interval='+unit+'&limit=500':'https://api.bybit.com/v5/market/kline?category=linear&symbol='+symbol+'&interval='+e.interval+'&limit=500';
   const socket=new this.Socket(binance?'wss://fstream.binance.com/market/ws':'wss://stream.bybit.com/v5/public/linear');e.socket=socket;socket.onopen=()=>socket.send(JSON.stringify(binance?{method:'SUBSCRIBE',params:[symbol.toLowerCase()+'@kline_'+unit],id:1}:{op:'subscribe',args:['kline.'+e.interval+'.'+symbol]}));
   socket.onmessage=event=>{if(!current()||typeof event.data!=='string')return;last=Date.now();try{const p=JSON.parse(event.data);if(p.success===false||p.error||p.code)throw Error();if(binance&&p.e==='kline'&&p.s===symbol){const k=p.k;put([k.t,k.o,k.h,k.l,k.c,k.v],live);}if(!binance&&p.topic==='kline.'+e.interval+'.'+symbol)for(const k of p.data??[])put([k.start,k.open,k.high,k.low,k.close,k.volume],live);if(initialized){for(const [time,candle]of live)e.rows.set(time,candle);live.clear();e.rows=new Map([...e.rows].sort((a,b)=>a[0]-b[0]).slice(-600));e.state='live';e.attempt=0;this.emit(e);}}catch{fail();}};
   socket.onerror=fail;socket.onclose=fail;e.heartbeat=this.timers.setInterval(()=>{if(Date.now()-last>60000)return fail();if(!binance&&socket.readyState===1)socket.send('{"op":"ping"}');},20000);
   const response=await this.fetcher(url,{signal:abort.signal});if(!response.ok)throw Error();const data=await response.json();if(!current())return;if(!binance&&data.retCode)throw Error();const rows=binance?data:data.result?.list;if(!Array.isArray(rows))throw Error();const next=new Map();for(const row of rows)put(row.slice(0,6),next);for(const [time,candle]of live)next.set(time,candle);live.clear();e.rows=next;initialized=true;e.state='live';e.attempt=0;this.emit(e);
  }catch{fail();}
 }
}
export const heatBookPool=new HeatBookPool(),heatCandlePool=new HeatCandlePool();
