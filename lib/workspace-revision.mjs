import path from 'node:path';
import {parse} from '@babel/parser';

export function inactiveAccount(React,onManage){
 const h=React.createElement;
 return h('div',{className:'schizo-account-empty',role:'status'},
  h('span',{className:'schizo-account-empty-icon','aria-hidden':true},h('svg',{viewBox:'0 0 24 24',width:21,height:21,fill:'none',stroke:'currentColor',strokeWidth:1.4},h('path',{d:'M4 6h16v14H4zM8 6V4h8v2M4 11h16M10 15h4'}))),
  h('strong',null,'Choose a trading account'),h('p',null,'Activate an account in the top bar to load this module.'),
  h('button',{type:'button',onClick:onManage},'Manage accounts'));
}

export function sizeDisplay(React,{value,onChange,disabled=false}){
 const h=React.createElement,base=['as-is','contracts','btc'].includes(value);
 return h('label',{className:'schizo-display-select',title:'Display size in base units or USD notional'},h('span',null,'Size'),h('select',{'aria-label':'Size display',value:base?'base':'usd',disabled,onChange:event=>onChange(event.target.value==='base'?'as-is':'usd')},h('option',{value:'base'},'Base units'),h('option',{value:'usd','aria-label':'USD notional'},'USD value')));
}

const walk=(node,visit)=>{if(!node||typeof node!=='object')return;visit(node);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(child=>walk(child,visit));else if(value?.type)walk(value,visit);}};
const once=(source,from,to)=>{if(source.split(from).length!==2)throw Error('Workspace revision fingerprint changed: '+from.slice(0,80));return source.replace(from,to);};
export function patchWorkspaceRevision(source,filename){
 const name=path.basename(filename),edits=[];
 if(name==='1pyu_e63ur2oa.js')return once(source,'u="https://schizo.pro/help"','u="https://discord.gg/GYghPjNWgX"');
 if(name==='1giv5g_07kp1s.js'){
  walk(parse(source),node=>{if(node.type==='VariableDeclarator'&&['nQ','rA','iS'].includes(node.id?.name)&&node.init)edits.push({start:node.init.start,end:node.init.end,text:'()=>null'});});
  if(edits.length!==3)throw Error('Archived price-alert workers fingerprint changed');
 }
 if(name==='119yjbhsexkym.js'){
  const marker='{label:J("trade.sign-out"),key:"signout"';
  if(source.split(marker).length!==3)throw Error('Device backup menu fingerprint changed');
  source=source.replaceAll(marker,'...(globalThis.__schizoDeviceTools?[{label:"Device backups",key:"device-backups",onClick:()=>globalThis.__schizoDeviceTools.open()}]:[]),'+marker);
 }
 if(name==='1h4j5r5nc5nxu.js'){
  walk(parse(source),node=>{if(node.type==='CallExpression'&&source.slice(node.start,node.end).startsWith('(0,t.jsxs)("div",{className:ep.default.overlayContainer,')&&source.slice(node.start,node.end).includes('c("trade.noActiveAccount")'))edits.push({start:node.start,end:node.end,text:'('+inactiveAccount.toString()+')(r,()=>(0,ed.openSettingsModal)("accounts"))'});});
  if(edits.length!==1)throw Error('Inactive account overlay fingerprint changed');
 }
 if(name==='09fi8b47cjm_-.js'){
  source=once(source,'children:C(o?"trade.loading":"trade.noActiveAccount")','children:"Choose account"');
  source=once(source,'children:(0,t.jsx)(r.FontAwesomeIcon,{icon:D.faColumns})','children:(0,t.jsxs)("svg",{viewBox:"0 0 20 20",width:15,height:15,fill:"none",stroke:"currentColor",strokeWidth:1.35,"aria-hidden":true,children:[(0,t.jsx)("rect",{x:2.5,y:3.5,width:15,height:13,rx:2}),(0,t.jsx)("path",{d:"M11.5 4v12M14 7h1M14 10h1M5 7h3M5 10h3M5 13h3"})]})');
  source=once(source,'className:R.default.button,"data-testid":"news-feed-open-in-panel"','className:R.default.button+" schizo-news-panel-button","data-testid":"news-feed-open-in-panel"');
  source=once(source,'options:[{value:"absolute",label:"="},{value:"percent",label:"%"}],value:e??"absolute",onChange:e=>t(e),buttonMinWidth:"26px",buttonPadding:"0 10px"','options:[{value:"absolute",label:"P&L"},{value:"percent",label:"P&L %"}],value:e??"absolute",onChange:e=>t(e),buttonMinWidth:"34px",buttonPadding:"0 8px"');
  walk(parse(source),node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='J'&&node.init&&source.slice(node.init.start,node.init.end).includes('notionalLabel:l="Not."'))edits.push({start:node.init.start,end:node.init.end,text:'(0,i.memo)(props=>('+sizeDisplay.toString()+')(i,props))'});});
  if(edits.length!==1)throw Error('Shared size selector fingerprint changed');
 }
 for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 return source;
}
