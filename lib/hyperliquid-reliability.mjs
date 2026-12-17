import path from 'node:path';
import {parse} from '@babel/parser';
import {verifyHyperliquidConnection,hyperliquidInfoData} from './hyperliquid-connection.mjs';

export function hyperliquidNonce(options){
 const key=(options.testnet?'testnet:':'mainnet:')+String(options.key).toLowerCase();
 const registry=globalThis[Symbol.for('schizo.hyperliquid.nonces')]??=new Map();
 const next=Math.max(Date.now(),(registry.get(key)??0)+1);
 registry.set(key,next);return next;
}

// Error responses are already rejected by the native SDK interceptor. Also
// reject incomplete acknowledgements before optimistic cancellation or a replace.
export function verifyHyperliquidAcknowledgement(result,body){
 const data=result?.data,action=body?.action;
 if(data?.status!=='ok'||!data.response||typeof data.response!=='object')throw Error('Hyperliquid did not confirm the request. Refresh orders before retrying.');
 if(action?.type==='cancel'||action?.type==='cancelByCloid'){
  const statuses=data.response.data?.statuses;
  if(data.response.type!=='cancel'||!Array.isArray(statuses)||statuses.length!==action.cancels.length||statuses.some(value=>value!=='success'))throw Error('Hyperliquid did not confirm every cancellation. Refresh orders before retrying.');
 }
 if(['updateLeverage','scheduleCancel'].includes(action?.type)&&data.response.type!=='default')throw Error('Hyperliquid did not confirm the account change.');
 return result;
}

export async function validateHyperliquidAccount(query,walletFromKey,verify){
 try{
  const identity=await verify(this.options,query,walletFromKey);
  this.options.applicationId=identity.owner;this.options.vault=identity.vault;
  return {error:''};
 }catch(error){const message=String(error?.message||'Hyperliquid connection could not be verified.');this.emitAndLogError(message);return {error:message};}
}

const walk=(node,visit)=>{if(!node||typeof node!=='object')return;visit(node);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(child=>walk(child,visit));else if(value?.type)walk(value,visit);}};
const replace=(source,from,to)=>{if(source.split(from).length!==2)throw Error('Hyperliquid routing fingerprint changed: '+from.slice(0,75));return source.replace(from,to);};
const legacyFiles=['1vn7i5qh9g6s-.js','31ohpku08_0-q.js','3o4ti2r4etfds.js'];

export function logHyperliquidHip3Snapshot(kind,dex,rows,severity,hadBefore=false){
 const states=this._schizoHip3LogSnapshots??=new Map(),key=kind+':'+dex;
 const fields=kind==='positions'?['id','symbol','contracts','entryPrice','leverage','marginType']:['oid','coin','side','sz','origSz','limitPx','triggerPx','orderType','reduceOnly','tif'];
 const signature=JSON.stringify(rows.map(row=>fields.map(field=>row[field]??null)).sort((a,b)=>String(a[0]).localeCompare(String(b[0])))),previous=states.get(key);
 states.set(key,signature);
 if(previous===signature&&!(hadBefore&&rows.length===0)||previous===undefined&&rows.length===0&&!hadBefore)return;
 this.log('HIP-3 '+dex+': '+rows.length+' open '+kind+' synchronized',severity);
}

export function quietHyperliquidHip3Logs(source){
 const edits=[];let traces=0,snapshots=0;
 walk(parse(source),method=>{
  if(method.type!=='ClassProperty'||!['fetchHip3Positions','fetchOrdersInternal'].includes(method.key?.name)||method.value?.type!=='ArrowFunctionExpression')return;
  const positions=method.key.name==='fetchHip3Positions';
  walk(method.value,node=>{
   if(node.type!=='CallExpression'||node.callee.property?.name!=='log'||node.arguments[0]?.type!=='TemplateLiteral')return;
   const text=node.arguments[0].quasis.map(q=>q.value.cooked).join('{}');let replacement;
   if(positions&&text.startsWith('Cleared HIP-3 positions for dex: ')&&text.endsWith('(empty response)'))replacement='('+logHyperliquidHip3Snapshot.toString()+').call(this,"positions",e,[],d.LogSeverity.Info,t)';
   else if(positions&&text.startsWith('Successfully updated '))replacement='('+logHyperliquidHip3Snapshot.toString()+').call(this,"positions",e,o,d.LogSeverity.Info)';
   else if(positions&&text.startsWith('Cleared HIP-3 positions for dex: ')&&text.endsWith('(all positions closed)'))replacement='('+logHyperliquidHip3Snapshot.toString()+').call(this,"positions",e,[],d.LogSeverity.Info,a)';
   else if(!positions&&text.startsWith('HIP-3 dex ')&&text.includes(' returned '))replacement='('+logHyperliquidHip3Snapshot.toString()+').call(this,"orders",i,Array.isArray(r)?r:[],d.LogSeverity.Info)';
   if(replacement){snapshots++;edits.push({start:node.start,end:node.end,text:replacement});return;}
   const routine=positions?['Processing HIP-3 position:','Skipping zero position for ','Found market via case-insensitive lookup:','Created position object:','Updating store:']:['Fetching orders from HIP-3 dex:','Successfully parsed '];
   if(routine.some(prefix=>text.startsWith(prefix))){traces++;edits.push({start:node.start,end:node.end,text:'void 0'});}
  });
 });
 if(traces!==7||snapshots!==4)throw Error('Hyperliquid diagnostic logging fingerprint changed: '+JSON.stringify({traces,snapshots}));
 for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 return source;
}

export function patchHyperliquidReliability(source,filename){
 const file=path.basename(filename),main=file==='3ih5w99-ecxls.js',legacy=legacyFiles.includes(file);
 if(main){source=patchHyperliquidPrivateSubscriptions(source);source=quietHyperliquidHip3Logs(source);}
 if(file==='2ae1m2p4pgp-m.js'){
  const invalid='"Content-Type":"application/json, charset=utf-8"';
  if(source.split(invalid).length!==3)throw Error('Hyperliquid JSON header fingerprint changed');
  return source.replaceAll(invalid,'"Content-Type":"application/json"');
 }
 if(!main&&!legacy)return source;
 const walletAlias=source.match(/([\w$]+)\.createWalletFromPrivateKey\)/)?.[1];if(!walletAlias)throw Error('Hyperliquid wallet helper fingerprint changed');
 const changes=[],ast=parse(source);let validate=0,nonce=0,market=0,leverage=0,margin=0,fee=0,ack=0,legacySigns=0,legacyNonces=0;
 walk(ast,node=>{
  if(node.type==='ClassMethod'&&node.key?.name==='generateNonce'&&main){nonce++;changes.push({start:node.body.start,end:node.body.end,text:'{return ('+hyperliquidNonce.toString()+')(this.options);}'});}
  if(node.type!=='ClassProperty'||node.value?.type!=='ArrowFunctionExpression')return;
  const name=node.key?.name,text=source.slice(node.value.start,node.value.end);
  if(name==='validateAccount'&&text.includes('validateWalletAndPrivateKey')){
   validate++;changes.push({start:node.value.start,end:node.value.end,text:'()=>('+validateHyperliquidAccount.toString()+').call(this,async body=>('+hyperliquidInfoData.toString()+')(await this.'+(main?'infoXhr':'xhr')+'.post("/info",body)),'+walletAlias+'.createWalletFromPrivateKey,('+verifyHyperliquidConnection.toString()+'))'});
  }
  if(name==='fetchBuilderFeeApproval'&&main){fee++;changes.push({start:node.value.start,end:node.value.end,text:'async()=>{}'});}
  if(['setLeverage','changeMarginType'].includes(name)&&main){
   name==='setLeverage'?leverage++:margin++;
   let next=replace(text,'y.virtualClock.getCurrentTimeMs()','this.generateNonce()');
   // Never substitute a guessed margin mode or leverage while the private
   // active-asset subscription is still loading.
   if(name==='setLeverage')next=replace(next,'if(r.isSpot)return;','if(r.isSpot)return;if(!["cross","isolated"].includes(this.activeAssetData.get(r.id)?.leverage?.type))throw Error("Waiting for Hyperliquid margin settings. Try again when the account connects.");if(!Number.isInteger(+t)||+t<1||+t>(r.limits?.leverage?.max??Infinity))throw Error("Choose leverage within this market’s limits.");');
   if(name==='changeMarginType')next=replace(next,'if(i.isSpot)return;','if(i.isSpot)return;if(!Number.isInteger(this.activeAssetData.get(i.id)?.leverage?.value))throw Error("Waiting for Hyperliquid leverage. Try again when the account connects.");');
   // The shared SDK rejects API errors; require the success envelope as well.
   next=wrapExchangeAcknowledgements(next,verifyHyperliquidAcknowledgement);ack++;
   changes.push({start:node.value.start,end:node.value.end,text:next});
  }
  if(name==='placeOrderWithCloid'&&main){market++;let next=replace(text,'tif:"Gtc"','tif:"Ioc"');next=replace(next,'rememberLimitOrderTimeInForce(y[0],l.OrderTimeInForce.GoodTillCancel)','rememberLimitOrderTimeInForce(y[0],l.OrderTimeInForce.ImmediateOrCancel)');next=replace(next,'if(!i)throw Error(`Market ${e.symbol} not found`);','if(!i)throw Error(`Market ${e.symbol} not found`);if(i.isSpot&&(e.reduceOnly||e.stopLoss||e.takeProfit||![l.OrderType.Market,l.OrderType.Limit].includes(e.type)))throw Error("Spot supports funded Market and Limit orders without reduce-only or attached TP/SL.");if(i.isSpot)await ('+verifyHyperliquidSpotMode.toString()+')(this.infoXhr,this.options);');changes.push({start:node.value.start,end:node.value.end,text:next});}
  if(['cancelOrders','scheduleCancel'].includes(name)&&main){ack++;changes.push({start:node.value.start,end:node.value.end,text:wrapExchangeAcknowledgements(text,verifyHyperliquidAcknowledgement)});}
  if(legacy&&['placeOrder','cancelOrders'].includes(name)){
   let next=text;
   if(name==='placeOrder'){market++;next=replace(next,'tif:"Gtc"','tif:"Ioc"');
    // Market IOC may fill immediately; return filled as well as resting ids.
    next=next.replaceAll('e=>e?.resting?.oid','e=>e?.resting?.oid??e?.filled?.oid');
    // Spot must not create an unbacked opposite-side bracket before it fills.
    next=replace(next,'async e=>{','async e=>{if(e.reduceOnly||e.stopLoss||e.takeProfit)throw Error("Spot supports funded Market and Limit orders without reduce-only or attached TP/SL.");await ('+verifyHyperliquidSpotMode.toString()+')(this.xhr,this.options);');
   }
   next=next.replaceAll('+Date.now()','('+hyperliquidNonce.toString()+')(this.options)');
   next=next.replace(/,null,([a-z]+)\)/g,(_,nonceName)=>{legacySigns++;return ',this.options.vault||null,'+nonceName+',!this.options.testnet)';});
   next=withVaultEnvelope(wrapExchangeAcknowledgements(next,verifyHyperliquidAcknowledgement));ack++;
   changes.push({start:node.value.start,end:node.value.end,text:next});legacyNonces++;
  }
 });
 if(main&&[validate,nonce,market,leverage,margin,fee].some(value=>value!==1)||main&&ack!==4||legacy&&(validate!==1||market!==1||legacySigns!==3||legacyNonces!==2||ack!==2))throw Error('Hyperliquid worker fingerprint changed: '+JSON.stringify({file,validate,nonce,market,leverage,margin,fee,ack,legacySigns,legacyNonces}));
 for(const change of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,change.start)+change.text+source.slice(change.end);
 return source;
}

// Account-wide channels already include every perp DEX. Never replay one copy
// per DEX or subscribe activeAssetData for the entire market catalogue.
export function startHyperliquidPrivateSubscriptions(){
 this._schizoSubscriptionStop?.();
 const user=this.parent.options.vault||this.parent.options.applicationId;
 const queue=[],wanted=new Map(),sent=new Map();let stopped=false,timer;
 const key=s=>JSON.stringify(s),enqueue=(method,subscription)=>queue.push({method,subscription});
 const add=subscription=>{const id=key(subscription);if(!wanted.has(id)){wanted.set(id,subscription);enqueue('subscribe',subscription);}};
 this._schizoSubscriptionAdd=add;
 const sync=()=>{
  if(stopped||this.isDisposed||this.parent.isDisposed)return;
  const coins=new Set();
  for(const topic of Object.keys(this.parent.publicWebsocket?.topics??{})){
   if(!(this.parent.publicWebsocket.topics[topic]>0))continue;
   const [type,coin]=topic.split('.');if(['candle','l2Book'].includes(type)&&coin)coins.add(coin);
  }
  for(const p of this.store.positions??[])if(Number(p.contracts)>0){const m=this.store.marketsBySymbol?.[p.symbol];if(m&&!m.isSpot)coins.add(m.id);}
  for(const o of this.store.orders??[]){const m=this.store.marketsBySymbol?.[o.symbol];if(m&&!m.isSpot)coins.add(m.id);}
  if(!coins.size&&this.store.marketsById?.BTC)coins.add('BTC');
  for(const [id,s]of wanted)if(s.type==='activeAssetData'&&!coins.has(s.coin)){wanted.delete(id);if(sent.has(id))enqueue('unsubscribe',s);}
  for(const coin of coins)if(!this.store.marketsById?.[coin]?.isSpot)add({type:'activeAssetData',user,coin});
 };
 const pump=()=>{
  if(stopped||this.isDisposed||this.parent.isDisposed)return;
  if(this.isConnected){let packet;while((packet=queue.shift())){const id=key(packet.subscription);if(packet.method==='subscribe'?!wanted.has(id)||sent.has(id):wanted.has(id)||!sent.has(id))continue;
   this.sendWithDiagnostics(JSON.stringify(packet));if(packet.method==='subscribe')sent.set(id,packet.subscription);else sent.delete(id);break;}}
  timer=setTimeout(pump,150);
 };
 for(const type of ['orderUpdates','userFills','userFundings','userNonFundingLedgerUpdates','notification','userEvents'])add({type,user});
 if(this.parent.shouldTrackSpotHoldings())add({type:'spotState',user,...this.parent.shouldRequestPortfolioMarginSpotState()?{isPortfolioMargin:true}:{}});
 add({type:'allDexsClearinghouseState',user});
 for(const dex of new Set(this.parent.hip3DexNames??[]))add({type:'allMids',dex});
 sync();const monitor=setInterval(sync,1000);pump();
 this._schizoSubscriptionStop=()=>{stopped=true;clearTimeout(timer);clearInterval(monitor);queue.length=0;wanted.clear();sent.clear();};
}

export function patchHyperliquidPrivateSubscriptions(source){
 const ast=parse(source),edits=[];let starts=0,coins=0,disposes=0;
 walk(ast,node=>{
  if(node.type!=='ClassDeclaration'||!node.body.body.some(n=>n.key?.name==='subscribeAllActiveAssetData'))return;
  for(const member of node.body.body){
   if(member.key?.name==='subscribe'){starts++;edits.push({start:member.value.start,end:member.value.end,text:'()=>('+startHyperliquidPrivateSubscriptions.toString()+').call(this)'});}
   if(['subscribeSystemTopics','subscribeAllActiveAssetData'].includes(member.key?.name)){coins++;edits.push({start:member.value.start,end:member.value.end,text:'()=>{}'});}
   if(member.key?.name==='dispose'){disposes++;const text=source.slice(member.value.start,member.value.end);edits.push({start:member.value.start,end:member.value.end,text:text.replace('this.stopPingLoop()','this._schizoSubscriptionStop?.(),this.stopPingLoop()')});}
   if(member.key?.name==='processMessage'){
    const text=source.slice(member.start,member.end).replace('case"userEvents":','case"user":case"userEvents":').replace('switch(e?.channel){','switch(e?.channel){case"allDexsClearinghouseState":for(const [dex,state] of e?.data?.clearinghouseStates??[]){if(dex)this.handleHip3ClearinghouseState(dex,state);else this.applyCoreClearinghouseState(state);}break;');
    edits.push({start:member.start,end:member.end,text});
   }
   if(member.key?.name==='isStaleMessage'){
    const text=source.slice(member.start,member.end).replace('`${i.markPx||""}:${i.leverage?.value||""}`','JSON.stringify([i.markPx,i.leverage,i.maxTradeSzs,i.availableToTrade])');
    edits.push({start:member.start,end:member.end,text});
   }
  }
 });
 if(starts!==1||coins!==2||disposes!==1)throw Error('Hyperliquid private subscription fingerprint changed');
 for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 return source;
}

export async function verifyHyperliquidSpotMode(xhr,options){
 const {data:mode}=await xhr.post('/info',{type:'userAbstraction',user:options.vault||options.applicationId});
 if(!['standard','default','disabled','unifiedAccount'].includes(mode))throw Error('Spot requires Standard or Unified account mode. Portfolio Margin borrowing is not supported for Spot in Schizo.');
}

function withVaultEnvelope(source){
 const edits=[];walk(parse('('+source+')'),node=>{if(node.type!=='ObjectExpression')return;const names=node.properties.map(p=>p.key?.name);if(['action','nonce','signature'].every(name=>names.includes(name)))edits.push({start:node.end-2,end:node.end-2,text:',...(this.options.vault?{vaultAddress:this.options.vault}:{})'});});
 if(!edits.length)throw Error('Hyperliquid legacy signing envelope changed');for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);return source;
}

function wrapExchangeAcknowledgements(source,verify){
 const edits=[];walk(parse('('+source+')'),node=>{
  if(node.type!=='CallExpression'||node.callee?.type!=='MemberExpression'||node.callee.property?.name!=='post'||!node.arguments[0])return;
  const offset=1,url=source.slice(node.arguments[0].start-offset,node.arguments[0].end-offset);if(!url.endsWith('.ENDPOINTS.EXCHANGE'))return;
  const body=source.slice(node.arguments[1].start-offset,node.arguments[1].end-offset),start=node.start-offset,end=node.end-offset;
  const call=source.slice(start,node.arguments[1].start-offset)+'schizoBody'+source.slice(node.arguments[1].end-offset,end);
  edits.push({start,end,text:'(async()=>{const schizoBody='+body+';const schizoResult=await '+call+';return ('+verify.toString()+')(schizoResult,schizoBody);})()'});
 });
 if(edits.length<1)throw Error('Hyperliquid acknowledgement fingerprint changed');
 for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);return source;
}
