import path from 'node:path';
import {parse} from '@babel/parser';

export const retiredWorkspaceModules=['polymarketPreview','debug','cli','crossTrade','ticksChart','ticker'];

export function renderArchivedModule(jsx,label,id){
 return jsx('div',{'data-archived-module':id,role:'note',style:{padding:20,color:'var(--card-text2)',lineHeight:1.6},children:label+' is archived. You can close this tab. Its saved configuration has been preserved.'});
}

// Preserve saved layouts, but never load a retired module or start its workers.
// Exact original entry points and module sources live outside public/ in archive/.
export function workspaceModuleRetirementEdits(source,filename,retiredModules=retiredWorkspaceModules){
 const name=path.basename(filename),expected={'09fi8b47cjm_-.js':7,'0_657xkcjlgl4.js':3,'1h4j5r5nc5nxu.js':1,'1giv5g_07kp1s.js':2,'119yjbhsexkym.js':1},edits=[];
 if(!(name in expected))return edits;
 const add=(node,text,label)=>edits.push({start:node.start,end:node.end,text,label});
 const blocked=JSON.stringify(retiredModules);
 const guard=(node,module,label)=>{const text=source.slice(node.start,node.end),at=text.indexOf('{',text.indexOf('=>'))+1;if(!at)throw Error('Module open guard shape changed');add(node,text.slice(0,at)+'if('+blocked+'.includes('+module+'))return null;'+text.slice(at),label);};
 const walk=node=>{
  if(!node||typeof node!=='object')return;
  if(node.type==='VariableDeclarator'&&node.init){
   const text=source.slice(node.init.start,node.init.end);
   if(name==='09fi8b47cjm_-.js'){
    if(node.id.name==='eI'&&text.includes('"ENABLE_CROSS_TRADE"')){
     const marker='crossTrade:!e&&!l';if(text.split(marker).length!==2)throw Error('Hidden modules fingerprint changed');
     add(node.init,text.replace(marker,'crossTrade:true,cli:true,debug:true,polymarketPreview:true,ticksChart:true,ticker:true'),'hidden-modules');
    }
    const loaders={ae:['TickerModule','Ticker','ticker'],aa:['CliModule','CLI','cli'],aS:['DebugModule','Debug','debug'],aC:['CrossTradeModule','Cross Trade','crossTrade'],aA:['PolymarketPreviewModule','Polymarket','polymarketPreview'],at:['TicksChartModule','Ticks Chart','ticksChart']};
    const loader=loaders[node.id.name];if(loader&&text.startsWith('t4("'+loader[0]+'",'))add(node.init,'()=>('+renderArchivedModule.toString()+')(n.jsx,'+JSON.stringify(loader[1])+','+JSON.stringify(loader[2])+')','loader-'+loader[2]);
   }
   if(name==='0_657xkcjlgl4.js'){
    if(node.id.name==='_'&&text.startsWith('({module:e,tabState:t})=>')&&text.includes('createTabId'))guard(node.init,'e','add-module');
    if(node.id.name==='k'&&text.startsWith('e=>')&&text.includes('newsInActivityPanelAtom'))guard(node.init,'e','open-module');
   }
   if(name==='1h4j5r5nc5nxu.js'&&node.id.name==='A'&&text.includes('new p(')&&text.includes('useCrossTradeLeaderLock'))add(node.init,'()=>null','cross-trade-worker');
   if(name==='119yjbhsexkym.js'&&node.id.name==='f'&&text.includes('cliListenerConnectionStateAtom')&&text.includes('new WebSocket('))add(node.init,'()=>null','cli-listener-worker');
  }
  if(name==='0_657xkcjlgl4.js'&&node.type==='CallExpression'&&node.callee.property?.name==='s'&&node.arguments[0]?.type==='ArrayExpression'){
   const a=node.arguments[0].elements,index=a.findIndex(v=>v?.value==='ensureModuleOpen');if(index>=0)guard(a[index+2],'e','ensure-module');
  }
  if(name==='1giv5g_07kp1s.js'&&node.type==='CallExpression'&&node.callee.type==='SequenceExpression'){
   const member=node.arguments[0];if(member?.type==='MemberExpression'&&['CrossTradeWorker','CliListenerWorker'].includes(member.property?.name))add(node,'null','mount-'+member.property.name);
  }
  for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(walk);else if(value?.type)walk(value);}
 };walk(parse(source));
 if(edits.length!==expected[name])throw Error('Workspace module retirement fingerprint changed: '+name+' / '+edits.length);
 return edits;
}

export function retireWorkspaceModules(source,filename,retiredModules){
 for(const edit of workspaceModuleRetirementEdits(source,filename,retiredModules).sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 return source;
}
