import path from 'node:path';
import {parse} from '@babel/parser';
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Bybit reliability fingerprint changed: '+a.slice(0,80));return s.replace(a,b);};
const tradfiOrderPrompts={
 '0vkb9lnqm1e6j.js':[['(0,E.assertTradfiAcknowledged)(O.symbol,P,j);','']],
 '0_657xkcjlgl4.js':[['(0,D.assertTradfiAcknowledged)(e,F.name,$);','']],
 '38exit2sa1wv7.js':[['(0,F.assertTradfiAcknowledged)(e,W.name,q);','']],
 '3q0tufxf9w3oo.js':[
  ['(0,b.assertTradfiAcknowledged)(e,M.name,E),',''],
  [',(0,R.assertTradfiAcknowledged)(e,J.name,K);',';'],
  [',(0,D.assertTradfiAcknowledged)(e,Q.name,G);',';'],
  ['(0,p.assertTradfiAcknowledged)(e.activeMarket.symbol,h.name,e.activeMarket);','']
 ],
 '3vslc1zttlfqu.js':[['(0,x.assertTradfiAcknowledged)(e,W.name,V);','']],
 '3yjzz4_umc3d2.js':[['(0,x.assertTradfiAcknowledged)(e,L.name,f);','']]
};
export function optionalMarketResult(promise,timeoutMs,onTimeout,context=globalThis){
 let timer;const timeout=new Promise(resolve=>{timer=context.setTimeout(()=>{onTimeout();resolve([]);},timeoutMs);});
 return Promise.race([promise,timeout]).finally(()=>context.clearTimeout(timer));
}
export function armBybitCandleWatchdog(topic,tradeTopic,recovering=false,context=globalThis){
 this.clearOhlcvNoDataTimeout(topic);
 if(this.isDisposed||!this.messageHandlers[topic]?.length)return;
 const attempts=this._schizoCandleRecoveryAttempts??={};if(!recovering)attempts[topic]=0;
 // Bybit documents 1–60 second kline pushes. Allow transport jitter, then
 // back off repeated recovery rather than churning subscriptions every 25s.
 const delay=62000*2**Math.min(2,attempts[topic]||0);
 this.ohlcvNoDataTimeouts[topic]=context.setTimeout(()=>{delete this.ohlcvNoDataTimeouts[topic];if(this.isDisposed||!this.messageHandlers[topic]?.length)return;attempts[topic]=Math.min(2,(attempts[topic]||0)+1);this.maybeRecoverOhlcvStreamFromTopics(topic,tradeTopic,'no candle updates for '+delay/1000+'s');this.armOhlcvNoDataTimeout(topic,tradeTopic,true);},delay);
}
export function guardBybitCancellations(api,owner,context=globalThis){
 const post=api.post.bind(api),queues=new Map(),last=new Map();
 api.post=(url,body,...rest)=>{
  const all=String(url).endsWith('/cancel-all'),batch=String(url).endsWith('/cancel-batch');if(!all&&!batch)return post(url,body,...rest);
  const category=body?.category||'linear',key=(all?'all:':'batch:')+category,spacing=all?1100:125;
  const pending=(queues.get(key)||Promise.resolve()).catch(()=>{}).then(async()=>{if(owner.isDisposed)throw Error('The exchange connection closed before cancellation could be sent.');const now=context.Date.now(),wait=last.has(key)?Math.max(0,last.get(key)+spacing-now):0;if(wait)await new Promise(resolve=>context.setTimeout(resolve,wait));if(owner.isDisposed)throw Error('The exchange connection closed before cancellation could be sent.');last.set(key,context.Date.now());return post(url,body,...rest);});
  queues.set(key,pending);return pending;
 };return api;
}
export function createBybitPositionSync(now=()=>Date.now(),settleMs=1500){
 let streamVersion=0,requestId=0,appliedId=0;
 const recent=new Map();
 const timestamp=p=>Number(p?.info?.updatedTime)||0;
 const sequence=p=>{
  const value=String(p?.info?.seq??'');
  return /^\d+$/.test(value)?BigInt(value):null;
 };
 function compare(a,b){
  const at=timestamp(a),bt=timestamp(b);
  if(at>0&&bt>0&&at!==bt)return at>bt?1:-1;
  const as=sequence(a),bs=sequence(b);
  return as!==null&&bs!==null&&as!==bs?as>bs?1:-1:0;
 }
 const mark=()=>({at:now(),version:streamVersion});
 const protectedAt=(id,request)=>{
  const event=recent.get(id);
  return !!event&&(event.version>request.version||event.at>request.at-settleMs);
 };
 const keep=(row,current,request)=>{
  const order=compare(row,current);
  return order<0||order===0&&protectedAt(row.id,request);
 };
 const amount=p=>Number(p?.extra?.contractsNative??p?.contracts)||0;
 return {
  mark,
  begin:()=>({...mark(),id:++requestId}),
  stream(rows,current){
   if(!rows.length)return {rows,changed:false};
   const previous=new Map(current.map(row=>[row.id,row])),accepted=new Map(),at=now(),version=++streamVersion;
   for(const row of rows){
    if(compare(row,accepted.get(row.id)??previous.get(row.id))<0)continue;
    accepted.set(row.id,row);recent.set(row.id,{at,version});
   }
   const next=[...accepted.values()];
   return {rows:next,changed:next.some(row=>{const prior=previous.get(row.id);return amount(row)!==amount(prior)||amount(row)>0&&row.side!==prior?.side;})};
  },
  delta(rows,current,request){
   const previous=new Map(current.map(row=>[row.id,row]));
   return rows.filter(row=>!previous.has(row.id)||!keep(row,previous.get(row.id),request));
  },
  snapshot(rows,current,request){
   if(request.id<=appliedId)return null;
   if(!Array.isArray(rows))throw Error('Incomplete Bybit positions snapshot.');
   const previous=new Map(current.map(row=>[row.id,row])),next=new Map();
   for(const row of rows){const prior=previous.get(row.id);next.set(row.id,prior&&keep(row,prior,request)?prior:row);}
   for(const [id,row] of previous)if(!next.has(id)&&protectedAt(id,request))next.set(id,row);
   appliedId=request.id;return [...next.values()];
  },
 };
}

export function createBybitWalletSync(owner,context=globalThis){
 let pending,timer,dirty=false,lastStarted=-Infinity,sequence=0,published=0;
 const now=()=>context.Date.now();
 const clear=()=>{if(timer!==undefined)context.clearTimeout(timer);timer=undefined;};
 const read=()=>{
  if(pending)return pending;
  clear();dirty=false;lastStarted=now();
  const id=++sequence;
  pending=Promise.resolve().then(()=>owner.fetchRawBalance()).then(rows=>({id,rows}));
  const done=()=>{pending=undefined;schedule();};
  pending.then(done,done);return pending;
 };
 const publish=({id,rows})=>{
  if(owner.isDisposed||id<=published||!Array.isArray(rows)||!rows.length)return;
  const balance=owner.formatBalance(rows);
  if(!balance)return;
  published=id;owner.store.update({balance,loaded:{...owner.store.loaded,balance:true}});
 };
 function schedule(){
  if(!dirty||timer!==undefined||pending||owner.isDisposed||owner.isPublicDataOnly||!owner.store.loaded.balance)return;
  timer=context.setTimeout(()=>{
   timer=undefined;if(owner.isDisposed)return;
   read().then(publish).catch(error=>{if(!owner.isDisposed)owner.emitAndLogError(error);});
  },Math.max(125,1000-(now()-lastStarted)));
 }
 return {read,publish,notify(){dirty=true;schedule();},dispose(){dirty=false;clear();}};
}

export function guardBybitPositionReads(owner,now=()=>Date.now()){
 let retryAt=0,delay=0,reason='';
 const failure=retrying=>Object.assign(Error(reason),{bybitPositionCooldown:true,bybitPositionRetrying:retrying});
 return async read=>{
  if(now()<retryAt)throw failure(true);
  try{
   const response=await read();
   const code=Number(response?.data?.retCode);
   if(code===10006||code===429)throw Object.assign(Error('Bybit position request rate-limited'),{status:429});
   if(retryAt<=now()){delay=0;retryAt=0;}
   return response;
  }catch(error){
   const status=Number(error?.context?.statusCode??error?.response?.status??error?.status);
   if(status!==403&&status!==429){owner.needsReinit=true;throw error;}
   if(now()<retryAt)throw failure(true);
   const detail=[error?.response?.data,error?.enhancedMessage,error?.message].filter(value=>typeof value==='string').join(' ');
   const ipLimit=status===403&&/access too frequent/i.test(detail);
   delay=ipLimit?600000:Math.min(120000,Math.max(15000,delay*2));
   retryAt=now()+delay;
   const wait=delay===600000?'10 minutes':delay/1000+' seconds';
   reason=(ipLimit?'Bybit reported an IP rate limit.':'Bybit refused the position refresh (HTTP '+status+').')+' Position checks resume after '+wait+'. Live position updates may still come through.';
   throw Object.assign(failure(false),{cause:error});
  }
 };
}

export async function refreshBybitPrivateState(owner,withOrders=true){
 if(!owner._schizoPositionSnapshot){
  const request=owner.schizoPositionSync.begin();
  owner._schizoPositionSnapshot=Promise.resolve().then(()=>owner.fetchPositions()).then(rows=>{
   if(owner.isDisposed)return;
   const next=owner.schizoPositionSync.snapshot(rows,owner.store.positions,request);
   if(next===null)return;
   owner.store.addOrUpdatePositionsFull(next);
   if(!owner.store.loaded.positions)owner.store.update({loaded:{...owner.store.loaded,positions:true}});
  }).catch(error=>{if(!owner.isDisposed&&!error?.bybitPositionRetrying)owner.emitAndLogError(error);}).finally(()=>{owner._schizoPositionSnapshot=undefined;});
 }
 const positions=owner._schizoPositionSnapshot;
 const balance=owner.schizoWalletSync.read().then(async wallet=>{
  await positions;
  owner.schizoWalletSync.publish(wallet);
 });
 const jobs=[balance];
 if(withOrders)jobs.push(Promise.resolve().then(()=>owner.fetchOrders()).then(orders=>{
  if(!owner.isDisposed)owner.store.update({orders,loaded:{...owner.store.loaded,orders:true}});
 }));
 for(const result of await Promise.allSettled(jobs))if(result.status==='rejected'&&!owner.isDisposed)owner.emitAndLogError(result.reason);
}

export function patchBybitReliability(source,filename){
 const name=path.basename(filename),prompts=tradfiOrderPrompts[name];
 // The classifier reads public instrument metadata. Bybit enforces its own
 // account agreements, so a local per-symbol prompt cannot verify eligibility.
 if(prompts){
  for(const [from,to] of prompts)source=once(source,from,to);
  const imports=/,\w+=e\.i\(888958\)/g;
  if([...source.matchAll(imports)].length!==prompts.length)throw Error('TradFi prompt imports changed: '+name);
  source=source.replace(imports,'');
  if(name==='38exit2sa1wv7.js'||name==='3vslc1zttlfqu.js'){
   const module=source.match(/,888958,e=>\{"use strict";[^]*?\}(?=,451625,e=>)/);
   if(!module?.[0].includes('trade.tradfi-preflight-blocked'))throw Error('TradFi prompt module changed: '+name);
   source=once(source,module[0],'');
  }
  return source;
 }
 if(name==='1lfnc4dcw-vnp.js'){
  source=once(source,'var et=e.i(225285),er=e.i(19242),es=','var es=');
  return once(source,'let s=e.name,i=(0,et.tradfiPreflightMessage)(t.symbol,s,(0,er.classifyMarket)(s,r));if(i)throw new en.ScriptValidationError(i);','let s=e.name;');
 }
 const heartbeatBundles=['1b0xxfp4fn-6d.js','1hf2msmns-q6a.js','1sm0cevj7bro8.js','208c-vczv7d9j.js','3wu9s7l03xss3.js'];
 if(heartbeatBundles.includes(name)){
  const log='this.parent.log(`[trackLastReceived] ${this.parent.name} last received message ${e}ms ago (at ${t}), sending ping`,d.LogSeverity.Info);';
  return once(source,log,'if(!/^bybit/i.test(this.parent.name))'+log);
 }
 if(name!=='1r67jto895udn.js')return source;
 source=once(source,'lastWebsocketPositionsUpdate;', 'schizoPositionSync=('+createBybitPositionSync.toString()+')();schizoWalletSync=('+createBybitWalletSync.toString()+')(this);schizoPositionRead=('+guardBybitPositionReads.toString()+')(this);');
 source=once(source,'subscribe=()=>{this.sendWithLog(JSON.stringify({op:"subscribe",args:["order","position"]}))}', 'subscribe=()=>{this.sendWithLog(JSON.stringify({op:"subscribe",args:["order","position"]}));this.sendWithLog(JSON.stringify({op:"subscribe",args:["wallet"]}));}');
 source=once(source,'this.handlePositionTopic(t.data)),t?.op==="pong"','this.handlePositionTopic(t.data)),t?.topic==="wallet"&&Array.isArray(t.data)&&t.data.some(row=>row?.accountType==="UNIFIED")&&(this.recordMessageHandlerStats("wallet"),this.parent.schizoWalletSync.notify()),t?.op==="pong"');
 source=once(source,'this.store.addOrUpdatePositions(t),this.parent.syncBalanceUpnlFromPositions(),this.parent.lastWebsocketPositionsUpdate=k.virtualClock.getCurrentTimeMs()', 'const update=this.parent.schizoPositionSync.stream(t,this.store.positions);if(update.rows.length){this.store.addOrUpdatePositions(update.rows);if(update.changed)this.parent.schizoWalletSync.notify();this.parent.syncBalanceUpnlFromPositions();}');
 source=once(source,'this.debouncedPrivateSnapshotRefresh.cancel(),this.recentlyPlacedOrderReconciliationTimers.keys()', 'this.schizoWalletSync.dispose(),this.debouncedPrivateSnapshotRefresh.cancel(),this.recentlyPlacedOrderReconciliationTimers.keys()');
 source=once(source,'this.fetchPositionsHelper(void 0,"linear",e)','this.fetchPositionsHelper(void 0,"linear",e,true)');
 source=once(source,'this.reinitOnThrow(this.xhr.get(x.ENDPOINTS.POSITIONS,{params:{...e,limit:200,cursor:r}}))','this.schizoPositionRead(()=>this.xhr.get(x.ENDPOINTS.POSITIONS,{params:{...e,limit:200,cursor:r}}))');
 source=once(source,'await this.xhr.get(x.ENDPOINTS.POSITIONS,{params:{category:this.getCategoryForSymbol(e),symbol:e}}),i=','await this.schizoPositionRead(()=>this.xhr.get(x.ENDPOINTS.POSITIONS,{params:{category:this.getCategoryForSymbol(e),symbol:e}})),i=');
 source=once(source,'let a=[...i,...Array.isArray(o?.result?.list)?o.result.list:[]],n=o?.result?.nextPageCursor;', 'if(!Array.isArray(o?.result?.list))throw Error("Incomplete Bybit positions snapshot.");let a=[...i,...o.result.list],n=o?.result?.nextPageCursor;');
 source=once(source,'if(t?.positionMode)return t.positionMode;let{data:r}=','if(t?.positionMode)return t.positionMode;const schizoRequest=this.schizoPositionSync.mark();let{data:r}=');
 source=once(source,'return this.store.addOrUpdatePositions(o),o?.length>0?', 'return this.store.addOrUpdatePositions(this.schizoPositionSync.delta(o,this.store.positions,schizoRequest)),o?.length>0?');
 const privateAst=parse(source),privateEdits=[];
 const findPrivate=node=>{if(!node||typeof node!=='object')return;
  if(node.type==='ClassProperty'&&['fetchOrdersPositionsAndBalance','fetchAndSetPrivateSnapshotHelper'].includes(node.key?.name))privateEdits.push(node);
  for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(findPrivate);else if(value?.type)findPrivate(value);}
 };findPrivate(privateAst);
 if(privateEdits.length!==2)throw Error('Bybit private snapshot entry points changed');
 for(const node of privateEdits.sort((a,b)=>b.start-a.start)){
  const replacement=node.key.name==='fetchOrdersPositionsAndBalance'?'async()=>this.fetchAndSetPrivateSnapshotHelper()':'async(e=true)=>('+refreshBybitPrivateState.toString()+')(this,e)';
  source=source.slice(0,node.value.start)+replacement+source.slice(node.value.end);
 }
 // Fee overlays update existing markets when they arrive. Start independent
 // account/fee reads alongside public bootstrap, then wait before private trading.
 source=once(source,'if(this.needsAccountMarketOverlay&&(await this.loadAccountMarketOverlay(async()=>(0,R.bybitFeeOverlay)(await this.fetchFees("linear"))),this.isDisposed))return;let t=await this.initExternalPublicData(),r=e?null:this.fetchMarginAccountInfos().then(()=>void 0,e=>String(e?.message||e)||"request failed");','let schizoFeeOverlay=this.needsAccountMarketOverlay?this.loadAccountMarketOverlay(async()=>(0,R.bybitFeeOverlay)(await this.fetchFees("linear"))):null,r=e?null:this.fetchMarginAccountInfos().then(()=>void 0,e=>String(e?.message||e)||"request failed");let t=await this.initExternalPublicData();');
 source=once(source,'let i=r?await r:void 0;','let i=r?await r:void 0;await schizoFeeOverlay;if(this.isDisposed)return;');
 source=once(source,'this.unlimitedXHR=(0,w.createAPI)(r,this),','this.unlimitedXHR=('+guardBybitCancellations.toString()+')((0,w.createAPI)(r,this),this),');
 source=once(source,'await Promise.race([i,(0,c.sleep)(1500).then(()=>(r=!0,this.log("Timed out waiting for Bybit PreLaunch markets, continuing with Trading markets",m.LogSeverity.Warning),[]))])','await ('+optionalMarketResult.toString()+')(i,1500,()=>{r=!0;this.log("Optional Bybit PreLaunch markets are slow; Trading markets remain available",m.LogSeverity.Info);})');
 const ast=parse(source);let method;const walk=n=>{if(!n||typeof n!=='object')return;if(n.type==='ClassProperty'&&n.key?.name==='armOhlcvNoDataTimeout')method=n.value;for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);}};walk(ast);if(!method)throw Error('Bybit candle watchdog changed');
 source=source.slice(0,method.start)+'(topic,tradeTopic,recovering=false)=>('+armBybitCandleWatchdog.toString()+').call(this,topic,tradeTopic,recovering)'+source.slice(method.end);
 source=once(source,'this.messageHandlers[s]=[...this.messageHandlers[s]||[],d],this.sendOhlcvDiagnosticPayload(','this.messageHandlers[s]=[...this.messageHandlers[s]||[],d],this.messageHandlers[s].length===1&&this.sendOhlcvDiagnosticPayload(');
 source=once(source,'this.messageHandlers[o]=[...this.messageHandlers[o]||[],c],this.sendOhlcvDiagnosticPayload(','this.messageHandlers[o]=[...this.messageHandlers[o]||[],c],this.messageHandlers[o].length===1&&this.sendOhlcvDiagnosticPayload(');
 source=once(source,'delete this.lastOhlcvRecoveryAtByTopic[s]','delete this.lastOhlcvRecoveryAtByTopic[s],this._schizoCandleRecoveryAttempts&&delete this._schizoCandleRecoveryAttempts[s]');
 return source;
}
