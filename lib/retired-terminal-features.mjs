import path from 'node:path';
import {parse} from '@babel/parser';

// Original implementations are retained outside public/ in the dated archive.
export function terminalRetirementEdits(source,filename){
 const name=path.basename(filename),edits=[];
 if(!['0rxoryae546ly.js','2p-dk1feu_tkm.js','2mfixh3m_1tdr.js','1giv5g_07kp1s.js','1qc3hb088u-6y.js','3tmun3y5qepa_.js','119yjbhsexkym.js','3a1gfsfm22gr9.js','1q3n-4fzb_3rf.js'].includes(name))return edits;
 const add=(node,text,label)=>edits.push({start:node.start,end:node.end,text,label});
 const walk=n=>{if(!n||typeof n!=='object')return;
  if(name==='3a1gfsfm22gr9.js'&&n.type==='CallExpression'){const text=source.slice(n.start,n.end);if(text==='(0,a.jsx)(q,{search:o})'||text==='(0,a.jsx)("div",{className:P.default.sectionTitle,children:"Language"})')add(n,'null','general-language-mount');}
  if(name==='3a1gfsfm22gr9.js'&&n.type==='ObjectExpression'&&n.properties.some(p=>p.key?.name==='label'&&['trade.enableNuke','trade.commandBar'].includes(p.value?.value)))add(n,'...[]','retired-manual-trading-control');
  if(n.type==='VariableDeclarator'&&n.init){const text=source.slice(n.init.start,n.init.end);
   if(name==='1q3n-4fzb_3rf.js'&&['ob','ow'].includes(n.id.name)&&text.includes('appSettingsAtom')&&['enableNuke','commandBar'].some(key=>text.includes('prop("'+key+'")')))add(n.init,'(0,t.atom)(()=>false,()=>{})','retired-manual-control-atom');
   if(name==='3a1gfsfm22gr9.js'&&n.id.name==='q'&&text.includes('trade.interface-language'))add(n.init,'()=>null','general-language-selector');
   if(name==='2p-dk1feu_tkm.js'&&n.id.name==='el'&&text.includes('isCypressUseExchangeServer'))add(n.init,'()=>false','hosted-routing');
   if(name==='1giv5g_07kp1s.js'&&n.id.name==='ie'&&text.includes('r6.clear()'))add(n.init,'()=>{}','hosted-onboarding');
   // Keep the hook in place while retiring the interactive locale selector.
   // Translation resources and the user's saved language remain intact.
   if(name==='119yjbhsexkym.js'&&n.id.name==='ev'&&text.includes('Object.entries(t4.languages)'))add(n.init,'(0,s.useMemo)(()=>[],[])','language-options');
   if(name==='0rxoryae546ly.js'&&n.id.name==='C'&&text.includes('label:"trade.hosted-server"')){
    const array=n.init.arguments[0].body;if(array.type!=='ArrayExpression'||array.elements[0].properties[0].value.value!=='trade.hosted-server')throw Error('Hosted settings shape changed');
    edits.push({start:array.elements[0].start,end:array.elements[2].start,text:'',label:'hosted-settings-row'});
   }
   if(name==='1qc3hb088u-6y.js'){
    const filters=[['newsFeed:onlyWithTickers','false'],['newsFeed:languageFilter','"all"'],['newsFeed:impactFilter','"all"'],['newsFeedActiveTab','"everything"'],['prop("positionAlertFeedsV2")','[]']];
    for(const [key,value]of filters)if(text.includes(key)&&text.length<500)add(n.init,'(0,o.atom)(()=>'+value+',()=>{})','news-preference-'+n.id.name);
   }
   if(name==='3tmun3y5qepa_.js'){
    if(n.id.name==='ax'&&text.includes('onSearchInputChange:'))add(n.init,'a.default.memo(({searchInput:i,onSearchInputChange:n})=>(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(SchizoNewsStatus,{}),(0,t.jsx)("div",{className:a_.default.topPanel+" schizo-news-toolbar",children:(0,t.jsx)(x.Input,{value:i,onChange:e=>n(e.target.value),placeholder:"Search news…",allowClear:true,className:"search-input","aria-label":"Search news feed"})})]}))','news-header');
    if(['ag','ta','td'].includes(n.id.name)&&/News feed filter|Manage custom handles/.test(text))add(n.init,'()=>null','news-control-'+n.id.name);
    if(n.id.name==='k'&&text.includes('title:"Communities"')||n.id.name==='S'&&text.includes('title:"Handle preferences"')||n.id.name==='e9'&&text.includes('Manage custom Twitter lists'))add(n.init,'()=>null','news-control-'+n.id.name);
   }
  }
  if(name==='119yjbhsexkym.js'&&n.type==='ArrayExpression')for(const item of n.elements??[]){
   if(item?.type==='ObjectExpression'&&item.properties.some(p=>p.key?.name==='key'&&p.value?.value==='language'))add(item,'...[]','language-menu');
  }
  if(n.type==='CallExpression'&&n.callee.property?.name==='s'&&n.arguments[0]?.type==='ArrayExpression'){
   const a=n.arguments[0].elements;for(let i=0;i<a.length;i++){
    if(name==='2p-dk1feu_tkm.js'&&a[i]?.value==='resolveExchangeServerEnabled')add(a[i+2],'()=>false','hosted-preference-resolver');
    if(name==='2mfixh3m_1tdr.js'&&a[i]?.value==='startHostedModeWatcher')add(a[i+2],'()=>()=>{}','hosted-watcher');
    if(name==='2mfixh3m_1tdr.js'&&a[i]?.value==='useExchangeServerEnabled')add(a[i+2],'function(){return[false,()=>{}]}','hosted-settings-hook');
   }
  }
  for(const value of Object.values(n)){if(Array.isArray(value))value.forEach(walk);else if(value?.type)walk(value);}
 };walk(parse(source));
 const expected={'0rxoryae546ly.js':1,'2p-dk1feu_tkm.js':2,'2mfixh3m_1tdr.js':2,'1giv5g_07kp1s.js':1,'1qc3hb088u-6y.js':5,'3tmun3y5qepa_.js':7,'119yjbhsexkym.js':4,'3a1gfsfm22gr9.js':5,'1q3n-4fzb_3rf.js':2};
 if(edits.length!==expected[name])throw Error('Retired feature fingerprint changed: '+name+' / '+edits.length);
 return edits;
}
export function retireTerminalFeatures(source,filename){
 for(const edit of terminalRetirementEdits(source,filename).sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 if(path.basename(filename)==='1h4j5r5nc5nxu.js'){
  let modal;const walk=n=>{if(!n||typeof n!=='object')return;if(n.type==='VariableDeclarator'&&n.init&&source.slice(n.init.start,n.init.end).includes('/api/rewards-iframe?t=')&&source.slice(n.init.start,n.init.end).includes('rewardsModalOpenAtom'))modal=n.init;for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);}};walk(parse(source));
  if(!modal)throw Error('Rewards modal retirement fingerprint changed');
  source=source.slice(0,modal.start)+'()=>null'+source.slice(modal.end);
 }
 return source;
}
