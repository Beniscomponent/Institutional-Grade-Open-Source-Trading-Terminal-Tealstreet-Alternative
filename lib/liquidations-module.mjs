import path from 'node:path';import {parse} from '@babel/parser';
export function renderLiquidationsModule(React,{tabId}){
 const ref=React.useRef(null);
 React.useEffect(()=>{let disposed=false,view;import('/liquidations-module.mjs').then(({mountLiquidations})=>{if(!disposed&&ref.current)view=mountLiquidations(ref.current,{storageKey:'terminal-liq:'+tabId});}).catch(()=>{if(!disposed&&ref.current)ref.current.textContent='Liquidations could not load. Reopen this module to retry.';});return()=>{disposed=true;view?.destroy();};},[tabId]);
 return React.createElement('div',{ref,style:{height:'100%',width:'100%',minHeight:180},'data-schizo-liquidations':true});
}
export function publishLiquidationDeployment(React,settings,loaded){
 const ids=Object.values(settings?.trade?.panelLayout??settings?.panelLayout??{}).flatMap(panel=>panel.tabs??[]).filter(id=>id.startsWith('liquidations_')),key=ids.toSorted().join('|');
 React.useEffect(()=>{if(!loaded)return;let cancelled=false;import('/liquidations-store.mjs').then(({reconcileTerminalLiquidations})=>{if(!cancelled)reconcileTerminalLiquidations(ids);});return()=>{cancelled=true;};},[loaded,key]);
}
export function patchLiquidationsModule(source,filename){
 const file=path.basename(filename);
 if(file==='2w090s73omk98.js'){const anchor='.aggr="Aggr (BTC)"';if(source.split(anchor).length!==2)throw Error('Liquidation module enum changed');return source.replace(anchor,'.liquidations="Liquidations",t.aggr="Aggr (BTC)"');}
 if(file==='1vm4indo-eug2.js'){const anchor='"module-aggr":';if(!source.includes(anchor))throw Error('Module translations changed');return source.replaceAll(anchor,'"module-liquidations":"Liquidations",'+anchor);}
 if(file!=='09fi8b47cjm_-.js')return source;
 const ast=parse(source),edits=[];let registry=0,coordinator=0;
 const walk=n=>{if(!n||typeof n!=='object')return;
  if(n.type==='ObjectProperty'&&n.key?.name==='ticker'&&source.slice(n.value.start,n.value.end).includes('component:ae')){registry++;edits.push({start:n.start,end:n.start,text:'liquidations:{component:props=>('+renderLiquidationsModule.toString()+')(i,{tabId:props.tabId||"liquidations_default"}),props:{allowAnon:true,allowNoActiveAccount:true,bodyStyle:{overflow:"hidden",padding:0}}},'});}
  if(n.type==='VariableDeclarator'&&n.id?.name==='eN'&&n.init?.type==='CallExpression'&&source.slice(n.init.start,n.init.end).includes('x.soundEnabledAtom')){
   const functions=[];const find=f=>{if(!f||typeof f!=='object')return;if(f.type==='ArrowFunctionExpression'&&f.body?.type==='BlockStatement'&&f.body.body.some(v=>v.type==='ReturnStatement')&&source.slice(f.start,f.end).includes('x.soundEnabledAtom'))functions.push(f);for(const v of Object.values(f))if(Array.isArray(v))v.forEach(find);else if(v?.type)find(v);};find(n.init);functions.sort((a,b)=>(a.end-a.start)-(b.end-b.start));const fn=functions[0],ret=fn?.body.body.find(r=>r.type==='ReturnStatement');if(!ret)throw Error('Liquidation deployment hook changed');coordinator++;
   const text=source.slice(fn.start,ret.start)+'('+publishLiquidationDeployment.toString()+')(stLiqReact,(0,v.useAtom)(stLiqSettings.appSettingsAtom)[0],(0,v.useAtom)(stLiqSettings.settingsLoadedAtom)[0]);'+source.slice(ret.start,fn.end);
   edits.push({start:fn.start,end:fn.end,text:'((stLiqReact,stLiqSettings)=>('+text+'))(a,e.i(353574))'});
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);
 };walk(ast);if(registry!==1||coordinator!==1)throw Error('Liquidation registry fingerprint changed '+registry+'/'+coordinator);for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);return source;
}
