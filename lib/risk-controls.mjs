import path from 'node:path';
import {parse} from '@babel/parser';
import {marketAssetClass,labels} from '../public/market-classes.mjs';
import {createRiskEngine} from '../public/risk-engine.mjs';
import {createRiskPolicyTools} from '../public/risk-policy.mjs';
const once=(source,from,to)=>{if(source.split(from).length!==2)throw Error('Risk integration fingerprint changed: '+from.slice(0,90));return source.replace(from,to);};
export function riskLauncher(React,jsx,jsxs,context=globalThis){
 const snapshot=React.useSyncExternalStore(callback=>{context.addEventListener('schizo-risk-change',callback);context.addEventListener('schizo-risk-launch-change',callback);return()=>{context.removeEventListener('schizo-risk-change',callback);context.removeEventListener('schizo-risk-launch-change',callback);};},()=>JSON.stringify(context.__schizoRisk?.launcher?.()??{state:'loading',hint:'Loading risk settings',open:false}),()=>'{"state":"loading","hint":"Loading risk settings","open":false}');
 const state=JSON.parse(snapshot);
 return jsxs('button',{type:'button',className:'schizo-risk-launch',title:state.hint,'aria-label':'Risk controls','aria-description':state.hint,'aria-haspopup':'dialog','aria-expanded':state.open,'data-risk-state':state.state,onClick:()=>context.__schizoRisk?.open(),children:[jsx('span',{children:'Risk'}),jsx('span',{className:'schizo-risk-launch-dot','aria-hidden':true})]});
}
export function patchRiskControls(source,filename){
 const name=path.basename(filename);
 if(name==='339i44f20o250.js'){
  source=once(source,'showShortNames:!1,hideExpiringFutures:!0','showShortNames:!1,hideExpiringFutures:!1');
  source=once(source,'showShortNames:!0,hideExpiringFutures:!0','showShortNames:!1,hideExpiringFutures:t.screener?.hideExpiringFutures??!1');
 }
 if(name==='09_skb6ke7_sc.js'){
  source=once(source,'this._exchange=new a(this._exchangeName,this._options,this._store),','this._exchange=new a(this._exchangeName,this._options,this._store),this._schizoRisk=('+createRiskEngine.toString()+')(this._exchange,this._accountName,data=>{if(data.stopAlgorithms)try{m.chaserOrderManagerInstance.cleanupExchange(this._exchange,"Risk limit reached");for(const twap of A.twapManager.runningTwaps.values())if(twap._exchange===this._exchange||twap.exchange===this._exchange)twap.terminate().catch(()=>{});}catch{}this._ctx.postMessage({op:"schizo-risk-state",data});},globalThis,('+createRiskPolicyTools.toString()+')(((known,classify)=>(market,venue)=>classify(market,venue,known))('+JSON.stringify(labels)+','+marketAssetClass.toString()+'))),this._ctx.postMessage({op:"schizo-risk-ready"}),');
  source=once(source,'handlePayload=e=>{if(!this._exchange)','handlePayload=e=>{if(e.op==="schizo-risk-policy"){this._schizoRisk?.set(e.data);return;}if(e.op==="schizo-risk-retry"){this._schizoRisk?.retry();return;}if(!this._exchange)');
  // Dispose is also invoked on account switches and worker reinitialization.
  source=once(source,'_clearRuntimePipeline(){this._throttledStoreUpdate.cancel()','_clearRuntimePipeline(){this._schizoRisk?.dispose();this._throttledStoreUpdate.cancel()');
 }
 if(name==='2p-dk1feu_tkm.js'){
  source=once(source,'this._exchanges.set(e.name,o),','this._exchanges.set(e.name,o),globalThis.__schizoRiskController=this,globalThis.dispatchEvent(new Event("schizo-risk-controller")),');
  source=once(source,'switch(a.op){case"signing_request":','switch(a.op){case"schizo-risk-ready":globalThis.__schizoRiskController=this;Y.postMessage({op:"schizo-risk-policy",instanceId:ee,data:globalThis.__schizoRiskSnapshot??{ready:false}});break;case"schizo-risk-state":globalThis.__schizoRiskHandle?.(e.name,a.data);break;case"signing_request":');
 }
 if(name==='119yjbhsexkym.js'){
  const updateButton='!e&&(0,t.jsx)("button",{type:"button",className:"schizo-update-control"';
  source=once(source,updateButton,'!e&&(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(function SchizoRiskLauncher(){return ('+riskLauncher.toString()+')(s,t.jsx,t.jsxs);},{}),(0,t.jsx)("button",{type:"button",className:"schizo-update-control"');
  const end='d:"M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"})})})';
  source=once(source,end,end+']})');
 }
 if(name==='0nc6sq6y1nyhe.js'){
  // Contract selection must include delivery futures even when the standalone
  // Screener has its own expiring-contract display filter enabled.
  source=once(source,'searchKey:d,showAnon:m,disableAggregates:g})=>','searchKey:d,showAnon:m,disableAggregates:g,includeExpiringFutures:schizoIncludeExpiring=false})=>');
  source=once(source,'y=(0,r.useAtomValue)(u.screenerHideExpiringFuturesAtom),M=','y=(0,r.useAtomValue)(u.screenerHideExpiringFuturesAtom)&&!schizoIncludeExpiring,M=');
  const ast=parse(source),changes=[];const walk=(n,fn)=>{if(!n||typeof n!=='object')return;fn(n);for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(x=>walk(x,fn));else if(v?.type)walk(v,fn);}};let hook;
  walk(ast,n=>{if(n.type==='ArrayExpression'){const i=n.elements.findIndex(v=>v?.value==='useScreenerRows');if(i>=0)hook=n.elements[i+2];}});
  if(!hook?.body?.body)throw Error('Risk market discovery hook changed');
  changes.push({start:hook.body.start+1,end:hook.body.start+1,text:'const schizoRiskVersion=(0,t.useSyncExternalStore)(callback=>{globalThis.addEventListener("schizo-risk-change",callback);return()=>globalThis.removeEventListener("schizo-risk-change",callback);},()=>globalThis.__schizoRiskVersion??0,()=>0);'});
  let rows=0;walk(hook,n=>{if(n.type==='ObjectProperty'&&n.key?.name==='rows'&&source.slice(n.value.start,n.value.end)==='H'){rows++;changes.push({start:n.value.start,end:n.value.end,text:'(0,t.useMemo)(()=>H.filter(row=>globalThis.__schizoRisk?.allowed(row.market??row,row.exchange)??true),[H,schizoRiskVersion])'});}});if(rows!==1)throw Error('Risk screener rows changed');
  for(const c of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,c.start)+c.text+source.slice(c.end);
 }
 if(name==='0_657xkcjlgl4.js')source=once(source,'accounts:eg,publicdataUpdateIntervalMs:3e3,refreshRate:15,searchKey:L.toLocaleUpperCase(),disableAggregates:j','accounts:eg,publicdataUpdateIntervalMs:3e3,refreshRate:15,searchKey:L.toLocaleUpperCase(),disableAggregates:j,includeExpiringFutures:true');
 if(name==='0vkb9lnqm1e6j.js')source=once(source,'let c=(0,d.getCachedOrFindMarketForAccount)(e,a);','let c=(0,d.getCachedOrFindMarketForAccount)(e,a);if(globalThis.__schizoRisk&&!globalThis.__schizoRisk.allowed(c??e,i.exchangeAccountController.getExchange(a)?.name)&&!i.exchangeAccountController.getExchange(a)?.store?.positions?.some(p=>p.symbol===e&&p.contracts>0)&&!(c?.isSpot&&Number(i.exchangeAccountController.getExchange(a)?.store?.balance?.info?.coin?.find(row=>row.coin===c.base)?.walletBalance)>0)){(0,n.logErrorToast)("This market is hidden by your Risk settings.");return;}');
 return source;
}
