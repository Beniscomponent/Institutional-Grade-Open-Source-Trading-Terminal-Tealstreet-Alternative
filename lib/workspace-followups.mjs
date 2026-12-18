import {marketEventPassed,marketEventVisible} from './market-events.mjs';
import path from 'node:path';
import {parse} from '@babel/parser';
import {settingsSectionMatches,settingsSearchNavigation} from './settings-search.mjs';
import {supportReportDraft} from './support-report.mjs';
import {defaultWorkspace,defaultWorkspaceTabStates} from './default-workspace.mjs';
const walk=(n,visit)=>{if(!n||typeof n!=='object')return;visit(n);for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(c=>walk(c,visit));else if(v?.type)walk(v,visit);}};
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Workspace follow-up fingerprint changed: '+a.slice(0,100));return s.replace(a,b);};
export function visibleChaser(entry,symbol,side){return !entry.isStopped&&(!symbol||entry.symbol===symbol)&&(!side||entry.side===side);}
// The catalogue is visible locally. Only reviewed adapters may open the credentials step.
export const enabledExchanges=['bybit','binance','hyperliquid','lighter'];
export function prioritizeIntegratedExchanges(entries,keys){
 const order=new Map(keys.map((key,index)=>[key,index]));
 return [...entries].sort((a,b)=>(order.get(a.key)??keys.length)-(order.get(b.key)??keys.length));
}
export function nativeFundingRate(value){return Number.isFinite(Number(value))?Number(value)*100:0;}
export function marketEventsImpact(settings){return ['all','high','medium'].includes(settings?.impact)?settings.impact:'all';}
export function marketEventMetric(jsx,jsxs,styles,{label,value,outcome}){
 if(!value)return null;
 const status=outcome==='beat'?['Beat','Better than forecast']:outcome==='miss'?['Miss','Worse than forecast']:outcome==='inline'?['In line','In line with forecast']:null;
 return jsxs('span',{className:styles.metric+(status?' schizo-calendar-result':''),'data-outcome':status?outcome:undefined,title:status?.[1],children:[
  jsx('span',{className:styles.metricLabel,children:label}),
  jsx('span',{className:styles.metricValue+(status?' schizo-calendar-result-value':''),children:value}),
  status&&jsx('span',{className:'schizo-calendar-result-status',children:status[0]}),
 ]});
}
export function positionDisplayMenu(jsx,jsxs,Popover,{open,setOpen,percent,roe,currency,controls,chart=false}){
 const title=chart?'Chart display':'Position display';
 const unit=['as-is','contracts','btc'].includes(currency)?'Base':'USD',summary=(percent?(chart?'Percent':roe?'ROE %':'ROI %'):'Amount')+' · '+unit;
 const labels=chart?['P&L format','Size units']:['P&L format','Return basis','Position size'];
 const content=jsxs('div',{className:'schizo-position-display-panel',role:'dialog','aria-label':title,children:[jsx('strong',{children:title}),...labels.map((label,index)=>jsxs('div',{className:'schizo-position-display-row',children:[jsx('span',{children:label}),controls[index]]},label)),!chart&&jsx('p',{children:'ROI / ROE applies when P&L is shown as a percentage.'})]});
 return jsx(Popover,{open,onOpenChange:setOpen,trigger:'click',placement:'bottomRight',arrow:false,content,children:jsxs('button',{type:'button',className:'schizo-position-display-trigger','aria-label':title+' options: '+summary,'aria-haspopup':'dialog','aria-expanded':open,children:[jsxs('svg',{viewBox:'0 0 20 20',width:14,height:14,fill:'none',stroke:'currentColor',strokeWidth:1.5,'aria-hidden':true,children:[jsx('path',{d:'M3 5h3m4 0h7M3 10h8m4 0h2M3 15h2m4 0h8'}),jsx('circle',{cx:8,cy:5,r:2}),jsx('circle',{cx:13,cy:10,r:2}),jsx('circle',{cx:7,cy:15,r:2})]}),jsx('span',{className:'schizo-position-display-label',children:'Display'}),jsx('span',{className:'schizo-position-display-summary',children:summary}),jsx('svg',{viewBox:'0 0 12 12',width:10,height:10,fill:'none',stroke:'currentColor',strokeWidth:1.4,'aria-hidden':true,children:jsx('path',{d:'m3 4.5 3 3 3-3'})})]})});
}
export function readableColumnWidth(column,saved){const preferred=saved?.[column.key],width=Number.isFinite(preferred)&&preferred>0?preferred:Number.isFinite(column.defaultWidth)?column.defaultWidth:column.width;return column.key==='symbol'&&!column.fitContent?Math.max(Number(column.minWidth)||110,Number(width)||150):width;}
export function renderMobileOpenPositions(jsx,jsxs,columns,positions,options){
 const byKey=new Map(columns.map(column=>[column.key,column]));
 const {visibleColumnKeys,defaultHiddenColumns,emptyDescription}=options;
 const visible=column=>column.unhidable||(visibleColumnKeys?.length?visibleColumnKeys.includes(column.key):!defaultHiddenColumns.includes(column.key));
 const primaryKeys=['notional','entryPrice','mark','liquidationPrice'];
 const primary=primaryKeys.map(key=>byKey.get(key)).filter(column=>column&&visible(column));
 const details=columns.filter(column=>!primaryKeys.includes(column.key)&&!['symbol','actions','unrealizedPnl','fundingRate','oneMinUpnl'].includes(column.key)&&visible(column));
 const pnl=byKey.get('unrealizedPnl'),actions=byKey.get('actions'),symbol=byKey.get('symbol');
 const value=(column,position)=>column.render(position[column.dataIndex],position);
 const metrics=(fields,position)=>jsx('dl',{className:'schizo-mobile-position-values',children:fields.map(column=>jsxs('div',{
  'data-position-field':column.key,children:[jsx('dt',{children:column.title}),jsx('dd',{children:value(column,position)})]
 },column.key))});
 const rows=[...positions].sort((a,b)=>String(a.symbol).localeCompare(String(b.symbol)));
 return jsx('div',{className:'schizo-mobile-positions','data-testid':options['data-testid'],children:rows.length?rows.map(position=>jsxs('article',{
  className:'schizo-mobile-position','data-side':String(position.side).toLowerCase(),children:[
   jsxs('header',{className:'schizo-mobile-position-summary',children:[
    value(symbol,position),
    visible(pnl)&&jsx('div',{className:'schizo-mobile-position-pnl',children:value(pnl,position)})
   ]}),
   primary.length>0&&metrics(primary,position),
   jsx('footer',{className:'schizo-mobile-position-actions','data-has-details':details.length>0,children:value(actions,position)}),
   details.length>0&&jsxs('details',{className:'schizo-mobile-position-details',children:[
    jsx('summary',{'aria-label':'Details for '+position.symbol,children:'Details'}),
    metrics(details,position)
   ]})
  ]
 },JSON.stringify([position.account,position.symbol,position.side,position.id]))):jsx('p',{className:'schizo-mobile-positions-empty',children:emptyDescription})});
}
// The grid measures its container, which excludes workspace padding and scrollbars.
// Dragging and splitting must write to the same saved layout the grid is showing.
export function workspaceGridCheck(breakpoint=999){
 return '(document.querySelector(".react-grid-layout")?.offsetWidth??window.innerWidth)>'+breakpoint;
}
export function patchWorkspaceFollowups(source,filename){
 const name=path.basename(filename);
 if(name==='09fi8b47cjm_-.js'||name==='0nc6sq6y1nyhe.js'){
  const check='window.innerWidth>=1e3?';
  if(source.split(check).length!==4)throw Error('Workspace layout checks changed in '+name);
  source=source.replaceAll(check,workspaceGridCheck()+'?');
 }
 if(name==='09fi8b47cjm_-.js'){
  source=once(source,'t.length>1&&(0,n.jsx)(h.Dropdown,{trigger:["click"],placement:"bottomRight",menu:{items:_}','e===c.chasersCurrencyTypeAtom&&t.length>1&&(0,n.jsx)(h.Dropdown,{trigger:["click"],placement:"bottomRight",menu:{items:_}');
  source=once(source,'p=(0,i.useMemo)(()=>t?.interval||60,[t?.interval])','p=(0,i.useMemo)(()=>String(t?.interval||"60"),[t?.interval])');
  const headerAst=parse(source),headerEdits=[];
  walk(headerAst,node=>{if(node.type!=='VariableDeclarator')return;const text=node.init&&source.slice(node.init.start,node.init.end);
   if(node.id?.name==='tC'&&text?.includes('tb.tableSortAtom'))headerEdits.push({node:node.init,text:'(0,i.memo)(()=>{const [open,setOpen]=(0,i.useState)(false),percent=(0,u.useAtomValue)(c.openPositionsShowPercentsAtom),roe=(0,u.useAtomValue)(c.openPositionsShowROEAtom),currency=(0,u.useAtomValue)(c.openPositionsCurrencyTypeAtom);return ('+positionDisplayMenu.toString()+')(n.jsx,n.jsxs,H.Popover,{open,setOpen,percent,roe,currency,controls:[(0,n.jsx)(tx,{}),(0,n.jsx)(tS,{}),(0,n.jsx)(ty,{})]});})'});
   if(node.id?.name==='tx'&&text?.includes('c.openPositionsShowPercentsAtom'))headerEdits.push({node:node.init,text:once(text,'options:[{value:!1,label:"="},{value:!0,label:"%"}]','options:[{value:!1,label:"Amount"},{value:!0,label:"Percent"}]')});
   if(node.id?.name==='ty'&&text?.includes('c.openPositionsCurrencyTypeAtom'))headerEdits.push({node:node.init,text:once(text,'J,{value:e,onChange:t}','J,{value:e,onChange:t,baseLabel:"Base",notionalLabel:"USD notional"}')});
   if(node.id?.name==='et'&&text?.includes('c.chartPnlDisplayAtom'))headerEdits.push({node:node.init,text:'(0,i.memo)(()=>{const [open,setOpen]=(0,i.useState)(false),[format,setFormat]=(0,s.useAtom)(c.chartPnlDisplayAtom),[currency,setCurrency]=(0,s.useAtom)(c.chartCurrencyTypeAtom),base=["as-is","contracts","btc"].includes(currency);const control=(options,value,onChange)=>(0,n.jsx)(Q.ButtonSwitch,{options,value,onChange});return ('+positionDisplayMenu.toString()+')(n.jsx,n.jsxs,H.Popover,{chart:true,open,setOpen,percent:format==="percent",currency,controls:[control([{value:"absolute",label:"Amount"},{value:"percent",label:"Percent"}],format??"absolute",setFormat),control([{value:"as-is",label:"Base units"},{value:"usd",label:"USD value"}],base?"as-is":"usd",setCurrency)]});})'});
  });if(headerEdits.length!==4)throw Error('Display controls fingerprint changed');for(const {node,text}of headerEdits.sort((a,b)=>b.node.start-a.node.start))source=source.slice(0,node.start)+text+source.slice(node.end);
  source=once(source,'(0,n.jsxs)("div",{className:t0.default.headerRow,children:[(0,n.jsx)(et,{}),(0,n.jsx)(ee,{})]})','(0,n.jsx)("div",{className:t0.default.headerRow,children:(0,n.jsx)(et,{})})');
  source=once(source,'et.displayName="ChartPnlDisplayToggle"','et.displayName="ChartDisplayMenu"');
  // The grid compares width > breakpoint. Use the same 1000px boundary as
  // module placement, splitting and dragging. Keep both saved layouts intact.
  source=once(source,'id:"default",name:"Default",grid:{breakpoints:{lg:1e3,md:996}', 'id:"default",name:"Default",grid:{breakpoints:{lg:999,md:0}');
  const ast=parse(source);let extra;
  walk(ast,n=>{if(n.type==='ObjectProperty'&&n.key?.name==='placeOrder'&&n.value.type==='ObjectExpression'){const props=n.value.properties.find(p=>p.key?.name==='props')?.value;extra=props?.properties.find(p=>p.key?.name==='extra')?.value;}});
  if(!extra||!source.slice(extra.start,extra.end).includes('t$.')){
   if(!extra||!source.slice(extra.start,extra.end).includes('(t$,'))throw Error('Place Order position-strip fingerprint changed');
  }
  source=source.slice(0,extra.start)+'()=>null'+source.slice(extra.end);
  const funding=parse(source),edits=[];let selector=0,row=0;
  walk(funding,n=>{if(n.type==='VariableDeclarator'&&n.id?.name==='tv'&&n.init&&source.slice(n.init.start,n.init.end).includes('fundingRateTimeframeAtom')){selector++;edits.push({start:n.init.start,end:n.init.end,text:'()=>null'});}
   if(n.type==='ArrayExpression')for(const item of n.elements??[])if(item?.type==='ObjectExpression'&&item.properties.some(p=>p.key?.name==='label'&&source.slice(p.value.start,p.value.end)==='"trade.funding-rate"')&&source.slice(item.start,item.end).includes('(tv,')){row++;const next=n.elements[n.elements.indexOf(item)+1];edits.push({start:item.start,end:next?next.start:item.end,text:''});}});
  if(selector!==1||row!==1)throw Error('Funding selector archive fingerprint changed');for(const e of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,e.start)+e.text+source.slice(e.end);
 }
 if(name==='107coxri2_nlr.js'){
  const ast=parse(source);let submit;walk(ast,node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='H'&&node.init&&source.slice(node.init.start,node.init.end).includes('/api/report-issue'))submit=node.init;});if(!submit)throw Error('Support report submit fingerprint changed');
  const handler='(0,n.useCallback)(async()=>{if(!$)return;T(true);try{const attachments=[];if(C)attachments.push({name:"screenshot."+(C.type==="image/jpeg"?"jpg":"png"),type:C.type,base64:await ew(C)});const diagnostic=b?eb():null;if(diagnostic){x(el());attachments.push({name:"schizo-diagnostics.zip",type:"application/zip",base64:ey(diagnostic)})}const draft=('+supportReportDraft.toString()+')({reportId:z.current,summary:l.trim(),description:u.trim(),expectedBehavior:f.trim(),stepsToReproduce:p.trim(),frequency:g,contactConsent:y,page:location.origin+location.pathname,attachments});schizoSetDraft({...draft,url:URL.createObjectURL(new Blob([draft.eml],{type:"message/rfc822"}))});}catch(error){(0,t2.errorToast)(error.message||"Could not prepare report")}finally{T(false)}},[$,y,u,f,g,b,C,p,l])';
  source=source.slice(0,submit.start)+handler+source.slice(submit.end);
  source=once(source,',$=!!(l.trim()',',[schizoDraft,schizoSetDraft]=(0,n.useState)(null),schizoDraftCleanup=(0,n.useEffect)(()=>()=>{if(schizoDraft?.url)URL.revokeObjectURL(schizoDraft.url)},[schizoDraft]),$=!!(l.trim()');
  source=once(source,'children:"Send private report"','children:"Prepare support email"');
  for(const [placeholder,label]of [['Positions disappeared after switching accounts','Short summary'],['Describe the incorrect behavior and its impact.','What happened?'],['Describe what should have happened instead.','What did you expect?'],['1. Open ...\n2. Select ...\n3. Observe ...','Steps to reproduce']])source=once(source,'placeholder:'+JSON.stringify(placeholder),'"aria-label":'+JSON.stringify(label)+',placeholder:'+JSON.stringify(placeholder));
  source=once(source,'layout:"vertical",children:[','layout:"vertical",children:[(0,e.jsxs)("div",{className:"schizo-support-draft",children:[(0,e.jsx)("p",{children:"Your report goes to support@schizo.pro. Prepare it here, then review and send it in your email app. Nothing is sent automatically."}),schizoDraft&&(0,e.jsxs)("div",{role:"status",children:[(0,e.jsx)("a",{href:schizoDraft.mailto,children:"Open email draft"}),(0,e.jsx)("a",{href:schizoDraft.url,download:"schizo-support-report.eml",children:"Download complete email report"}),(0,e.jsx)("small",{children:"The downloaded email includes selected attachments. Open it in your email app or attach it to the draft. You can also email support@schizo.pro directly."})]})]}),');
  source=once(source,'h(""),c(""),d(""),v(""),','schizoSetDraft(null),h(""),c(""),d(""),v(""),');
 }
 if(name==='009mucajhbd8f.js'){
  const ast=parse(source);let content;walk(ast,n=>{if(n.type==='ObjectProperty'&&n.key?.name==='children'&&n.value.type==='CallExpression'&&source.slice(n.value.start,n.value.end).startsWith('C.map((s,l)=>P('))content=n.value;});if(!content)throw Error('Settings search result fingerprint changed');
  source=source.slice(0,content.start)+'[('+settingsSearchNavigation.toString()+')(a,j,C,e,key=>{w("");_(key)},('+settingsSectionMatches.toString()+')),...'+source.slice(content.start,content.end)+']'+source.slice(content.end);
 }
 if(name==='0t60foocuo3w7.js'){
  source=once(source,'v=e.i(589833);','v=e.i(589833),schizoMarketState=e.i(32539);');
  source=once(source,'j=({label:e,value:a})=>a?(0,t.jsxs)("span",{className:v.default.metric,children:[(0,t.jsx)("span",{className:v.default.metricLabel,children:e}),(0,t.jsx)("span",{className:v.default.metricValue,children:a})]}):null','j=props=>('+marketEventMetric.toString()+')(t.jsx,t.jsxs,v.default,props)');
  source=once(source,'label:"Actual",value:e.actual','label:"Actual",value:e.actual,outcome:e.actualOutcome');
  source=once(source,'function({height:e,width:s}){let i,[l,d]=','function({height:e,width:s,tabId:schizoTabId}){let [schizoSaved,schizoSave]=(0,schizoMarketState.useTabStateField)(schizoTabId,"marketEvents"),i,[l,d]=');
  source=once(source,'[c,f]=(0,a.useState)("all")','c=('+marketEventsImpact.toString()+')(schizoSaved),f=(0,a.useCallback)(value=>schizoSave(state=>({...state,impact:('+marketEventsImpact.toString()+')({impact:value})})),[schizoSave])');
  source=once(source,'children:(0,t.jsx)(b,{width:e.width,height:e.height})','children:(0,t.jsx)(b,{width:e.width,height:e.height,tabId:e.tabId})');
  source=once(source,'children:"US Major Prints"','children:"Economic Calendar"');
  source=once(source,'[b,E]=(0,a.useState)(0),L=','[b,E]=(0,a.useState)(0),[schizoClock,schizoTick]=(0,a.useState)(Date.now()),L=');
  source=once(source,'let D="ready"===l.status?l.response:void 0;','(0,a.useEffect)(()=>{const timer=setInterval(()=>schizoTick(Date.now()),30000);return()=>clearInterval(timer);},[]);let D="ready"===l.status?l.response:void 0;');
  source=once(source,'J=Date.now(),C=','J=schizoClock,C=');
  source=once(source,'e.filter(e=>("high"!==c','e.filter(e=>('+marketEventVisible.toString()+')(e,schizoClock)&&("high"!==c');
  source=once(source,'},[c,j,D?.events])','},[c,j,D?.events,schizoClock])');
  source=once(source,'className:v.default.eventRow,"data-status":e.status??"scheduled"','className:v.default.eventRow+" schizo-calendar-event","data-past":('+marketEventPassed.toString()+')(e,a),"data-status":e.status??"scheduled"');
  source=once(source,'children:"watching"===(s=e.status)?','children:e.actual?"Released":('+marketEventPassed.toString()+')(e,a)?"Scheduled time passed":"watching"===(s=e.status)?');
  source=once(source,'if("estimated"===e.datePrecision)return{time:"Estimated"};','if(e.datePrecision==="date")return{time:"All day"};if("estimated"===e.datePrecision)return{time:"Estimated"};');
  source=once(source,'className:v.default.dayHeader,children:e','className:v.default.dayHeader+" schizo-calendar-day","data-past":a.every(event=>('+marketEventPassed.toString()+')(event,J)),children:e');
  source=once(source,'let t=Date.now();if(e.some','let t=Date.now();if(l.response.calendarOnly)return e.some(event=>event.actualSource&&!event.actual&&Math.abs(Date.parse(event.startsAt)-t)<900000)?60000:300000;if(e.some');
  source=once(source,'}),"error"===l.status&&','}),D?.calendarOnly&&(0,t.jsx)("p",{style:{margin:"8px 12px",fontSize:10,color:"var(--card-text2)"},children:"Times follow this device ("+Intl.DateTimeFormat().resolvedOptions().timeZone+"). Completed events stay visible today. Published results are shown for supported releases. Calendar: "+(D.provider||"BLS / BEA")+"."}),"error"===l.status&&');
 }
 if(name==='1h4j5r5nc5nxu.js'){
  const keys=JSON.stringify(enabledExchanges),available=keys+'.includes(e.key)';
  // Show disabled primary connectors in the local catalogue only. The runtime
  // environment and broker checks still gate every active integration.
  const allowed='(0,u.isHyrotraderAllowed)(t,S)',inEnvironment='(0,d.isExchangeAvailableInCurrentEnv)(t)';
  const hidden='a.exchangeMetadata[t].hiddenFromNewAccountPicker||(0,p.isSecondaryVariant)(t)';
  source=once(source,'!(!'+allowed+'||'+hidden+')&&'+inEnvironment,
   '!('+hidden+')&&(!'+keys+'.includes(a.exchangeMetadata[t].exchangeName)||('+allowed+'&&'+inEnvironment+'))');
  source=once(source,'o.filter(e=>S(e.key,b)).filter(e=>','('+prioritizeIntegratedExchanges.toString()+')(o,'+keys+').filter(e=>');
  source=once(source,'onClick:()=>a(e.key),tabIndex:0,','onClick:()=>'+available+'&&a(e.key),disabled:!'+available+',"data-exchange-unavailable":!'+available+',title:'+available+'?void 0:"In development. This connector is unavailable.",tabIndex:'+available+'?0:-1,');
  source=once(source,'disabled:0===k.length||!n,','disabled:!'+keys+'.includes(n)||!k.some(item=>item.key===n),');
  source=once(source,'iconSrc:e.logo,name:e.name,','iconSrc:e.logo,name:e.name,connectable:'+available+',marketTypes:S(e.key,"spot")?["Futures","Spot"]:["Futures"],');
  const ast=parse(source);let filter;walk(ast,n=>{if(n.type==='LogicalExpression'&&source.slice(n.start,n.end).startsWith('A.length>1&&')&&source.slice(n.start,n.end).includes('I.default.categoryFilter'))filter=n;});if(!filter)throw Error('Exchange category filter fingerprint changed');source=source.slice(0,filter.start)+'null'+source.slice(filter.end);
 }
 if(name==='339i44f20o250.js'){
  source=source.replaceAll('showShortSymbolMobile:!0','showShortSymbolMobile:!1');
  source=once(source,'panelLayout:(0,d.default)(h.defaultPanelLayoutCopy),tabStates:{}','panelLayout:(0,d.default)(h.defaultPanelLayoutCopy),tabStates:'+JSON.stringify(defaultWorkspaceTabStates));
  const ast=parse(source),edits=[];walk(ast,n=>{if(n.type==='CallExpression'&&n.arguments[0]?.type==='ArrayExpression'){const items=n.arguments[0].elements;for(const [key,value]of [['defaultPanelLayoutCopy',defaultWorkspace.panelLayout],['defaultInvertedGridLayoutCopy',defaultWorkspace.invertedGridLayout]]){const index=items.findIndex(i=>i?.value===key);if(index>=0)edits.push({node:items[index+2],text:JSON.stringify(value)});}}});if(edits.length!==2)throw Error('Default workspace export fingerprint changed');for(const {node,text}of edits.sort((a,b)=>b.node.start-a.node.start))source=source.slice(0,node.start)+text+source.slice(node.end);
 }
 if(name==='2p-dk1feu_tkm.js')source=once(source,'layout:l.defaultPanelLayoutCopy,invertedGridLayout:l.defaultInvertedGridLayoutCopy','layout:l.defaultPanelLayoutCopy,invertedGridLayout:l.defaultInvertedGridLayoutCopy,tabStateDefaults:'+JSON.stringify(defaultWorkspaceTabStates));
 if(name==='16jqayojqo37v.js'){
  source=once(source,'default:O,pvpTerminal:T','default:{src:"/workspace-default.svg"},orderFlow:{src:"/workspace-order-flow.svg"},pvpTerminal:T');
  source=once(source,'invertedGridLayout:a.invertedGridLayout??null,showPlaceOrderSidebar:','invertedGridLayout:a.invertedGridLayout??null,tabStates:a.tabStateDefaults??{},showPlaceOrderSidebar:');
 }
 if(name==='1q3n-4fzb_3rf.js')source=once(source,'tb=(0,p.focusAtom)(S.appSettingsAtom,o=>o.prop("openPositions").prop("fundingRateTimeframe"))','tb=(0,t.atom)(()=>"exchange",()=>{})');
 if(name==='1vm4indo-eug2.js')source=source.replaceAll('"module-screener":"Screener"','"module-screener":"Markets"').replaceAll('"settings-screener":"Screener"','"settings-screener":"Markets"');
 if(name==='0m4whmht3r2cp.js'){
  source=once(source,'height:50,width:"100%",minWidth:0,overflow:"auto"','height:"100%",width:"100%",minWidth:0,overflow:"auto"');
  // Open Positions uses intrinsic column widths. The shared observer only grows
  // its measured minima, so a temporarily wide row could otherwise force scrolling.
  source=once(source,'v=t&&g[t]?.hiddenColumns?.length||0;return','v=t&&g[t]?.hiddenColumns?.length||0,schizoFit=t==="openpositions";return');
  source=once(source,'if(!i.current||!e?.length)return;f.current=!0;','if(schizoFit||!i.current||!e?.length)return;f.current=!0;');
 }
 if(name==='1g_5ldqdq8pl1.js'){
  source=once(source,'key:"symbol",defaultWidth:180,','key:"symbol",defaultWidth:150,minWidth:X.reduce((width,row)=>Math.max(width,Math.min(240,String(row.market?.prettySymbol||row.symbol).length*6+54)),132),');
  source=once(source,'[K,e,O,y,Y,ee,ea,m,q,D,F,M,V,et,E,U]','[K,e,O,y,Y,ee,ea,m,q,D,F,M,V,et,E,U,X]');
  source=once(source,'"data-testid":"symbol-cell-text",style:{...q,','"data-testid":"symbol-cell-text",title:p,style:{...q,minWidth:0,overflow:"hidden",textOverflow:"ellipsis",');
 }
 if(name==='0nc6sq6y1nyhe.js'){
  const ast=parse(source);let target;walk(ast,n=>{if(n.type==='CallExpression'&&n.arguments[0]?.type==='ArrayExpression'){const a=n.arguments[0].elements,index=a.findIndex(v=>v?.value==='calculateFundingRate');if(index>=0)target=a[index+2];}});if(!target)throw Error('Native funding function fingerprint changed');source=source.slice(0,target.start)+nativeFundingRate.toString()+source.slice(target.end);
 }
 if(name==='0zdfv25th8u7t.js'){
  source=once(source,'}[L];','}[L]||"Native";');
  source=once(source,'key:"actions",width:e?280:200,fixed:l?"right":void 0,unhidable:!0,render:','key:"actions",width:e?280:200,fixed:"right",className:"schizo-position-actions",unhidable:!0,render:');
  source=once(source,'children:h(n+" ("+e+"%)")','children:h(n)!==n?h(n):(0,t.jsxs)(t.Fragment,{children:[n," ",(0,t.jsx)("span",{className:"schizo-position-liq-distance",children:"("+e+"%)"})]})');
  source=once(source,',y=(0,c.useAtomValue)(P.openPositionsUseTwoRowsLayoutAtom),f=(0,c.useAtomValue)(P.openPositionsUseTwoRowsLayoutMobileAtom),_=',',_=');
  source=once(source,'j=(0,c.useAtomValue)(P.openPositionsUseTwoRowsLayoutMobileAtom),N=l?_:f,w=l?j:C','N=l?_:f,w=!l&&C');
  source=once(source,'columns:_,dataSource:e,resizableColumns:!h,fixedItemHeight:(h?f:y)?void 0:32','columns:schizoFitColumns,dataSource:e,resizableColumns:!h');
  source=once(source,'})(r,g,n,l);return(0,t.jsx)(ew,','})(r,g,n,l),schizoFitColumns=eC(()=>_.map(column=>({...column,fitContent:true,defaultWidth:void 0,width:column.key==="symbol"||column.key==="actions"?"1%":void 0})),[_]);return h?('+renderMobileOpenPositions.toString()+')(t.jsx,t.jsxs,_,e,i):(0,t.jsx)(ew,');
 }
 if(name==='0vkb9lnqm1e6j.js'){
  const ast=parse(source);let target;walk(ast,n=>{if(n.type==='VariableDeclarator'&&n.id?.name==='m'&&n.init?.type==='ArrowFunctionExpression'&&source.slice(n.init.start,n.init.end).includes('e.defaultWidth')&&source.slice(n.init.start,n.init.end).includes('t?.[e.key]'))target=n.init;});if(!target)throw Error('Readable column width fingerprint changed');source=source.slice(0,target.start)+readableColumnWidth.toString()+source.slice(target.end);
 }
 if(name==='3yjzz4_umc3d2.js'){
  const ast=parse(source);let diagnostics,tooltip;
  walk(ast,n=>{if(n.type==='VariableDeclarator'&&n.id?.name==='B'&&n.init&&source.slice(n.init.start,n.init.end).includes('DIAGNOSIS'))diagnostics=n.init;
   if(n.type==='ReturnStatement'&&n.argument?.type==='ConditionalExpression'&&source.slice(n.argument.start,n.argument.end).startsWith('B?')&&source.slice(n.argument.start,n.argument.end).includes('k.default.tooltipPre'))tooltip=n.argument;});
  if(!diagnostics||!tooltip)throw Error('Quick-order hover diagnostics fingerprint changed');
  for(const [node,value]of [[diagnostics,'null'],[tooltip,'C']].sort((a,b)=>b[0].start-a[0].start))source=source.slice(0,node.start)+value+source.slice(node.end);
 }
 if(name==='0_657xkcjlgl4.js'){
  source=once(source,'accountName:e,symbol:r})=>{let m=', 'accountName:e,symbol:r,filterSide:schizoSide})=>{let m=');
  source=once(source,'filter(e=>!e.isStopped&&(!r||e.symbol===r))','filter(entry=>('+visibleChaser.toString()+')(entry,r,schizoSide))');
  source=once(source,'||[],.5,[e,r],u)','||[],.5,[e,r,schizoSide],u)');
 }
 if(name==='02yy15781u2_s.js'){
  source=once(source,'tr=eW&&(0,i.jsx)(eA.ActiveChasers,{})','schizoSellChasers=eW&&(T||k)&&(0,i.jsx)(eA.ActiveChasers,{accountName:t,symbol:n,filterSide:d.OrderSide.Sell}),tr=eW&&(0,i.jsx)(eA.ActiveChasers,{accountName:t,symbol:n,filterSide:T||k?d.OrderSide.Buy:void 0})');
  if(source.split('children:[tr,ta]').length!==4||source.split('children:[ta,tr]').length!==4)throw Error('Chaser placement fingerprint changed');
  source=source.replaceAll('children:[tr,ta]','children:[ta]').replaceAll('children:[ta,tr]','children:[ta]');
  const ast=parse(source),changes=[];let component;walk(ast,node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='e1'&&source.slice(node.start,node.end).includes('ClassicQuickOrder:storeData'))component=node;});let columns=0;
  walk(component,node=>{if(node.type!=='ObjectExpression')return;const cls=node.properties.find(p=>p.key?.name==='className')?.value,children=node.properties.find(p=>p.key?.name==='children')?.value;if(cls&&source.slice(cls.start,cls.end)==='eZ.default.column'&&children?.type==='ArrayExpression'&&source.slice(children.start,children.end).includes('eV.QuickOrderButton')){const side=columns++%2;changes.push({start:children.end-1,end:children.end-1,text:',(0,i.jsx)("div",{className:"schizo-active-chasers",children:'+(side?'schizoSellChasers':'tr')+'})'});}});if(columns!==6)throw Error('Chaser columns changed');for(const c of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,c.start)+c.text+source.slice(c.end);
 }
 return source;
}
