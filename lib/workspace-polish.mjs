import path from 'node:path';
import {parse} from '@babel/parser';
const walk=(n,visit)=>{if(!n||typeof n!=='object')return;visit(n);for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(x=>walk(x,visit));else if(v?.type)walk(v,visit);}};
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Workspace polish fingerprint changed: '+a.slice(0,80));return s.replace(a,b);};
export function localEquityComponent(React,accounts,recent,balanceMode,privacy,dimensions,periods,setPeriods){
 const host=React.useRef(null),api=React.useRef(null),options=React.useRef(null);options.current={accounts:accounts.filter(a=>a.active).map(a=>({name:a.name,exchange:a.exchange})),recent,balanceMode,privacy,periods,setPeriods,...dimensions};
 React.useEffect(()=>{let disposed=false;import('/equity-curve.mjs').then(module=>{if(!disposed&&host.current)api.current=module.mountLocalEquity(host.current,options.current);});return()=>{disposed=true;api.current?.dispose();api.current=null;};},[]);
 React.useEffect(()=>{api.current?.update(options.current);},[accounts,recent,balanceMode,privacy,dimensions.width,dimensions.height,periods,setPeriods]);
 return React.createElement('div',{ref:host,style:{width:'100%',height:'100%',overflow:'auto'},'aria-label':'Equity curve'});
}
export function browserViewComponent(React,state){
 const h=React.createElement,[revision,setRevision]=React.useState(0),[loaded,setLoaded]=React.useState(false);let url='';try{const input=String(state?.url??'').trim();if(input){const parsed=new URL(/^https?:\/\//i.test(input)?input:'https://'+input);if(['https:','http:'].includes(parsed.protocol)&&!parsed.username&&!parsed.password)url=parsed.href;}}catch{}
 React.useEffect(()=>setLoaded(false),[url,revision]);
 if(!url)return h('div',{className:'schizo-browser-empty'},h('span',null,'BROWSER VIEW'),h('h3',null,'Keep a useful page in your workspace'),h('p',null,'Enter a complete website address in the header and press Enter.'),h('a',{href:'/docs',target:'_blank',rel:'noopener noreferrer'},'Open terminal documentation ↗'));
 return h('div',{className:'schizo-browser'},h('div',{className:'schizo-browser-tools'},h('span',{title:url},new URL(url).hostname),h('button',{type:'button',onClick:()=>setRevision(v=>v+1),'aria-label':'Reload browser page'},'Reload'),h('a',{href:url,target:'_blank',rel:'noopener noreferrer'},'Open in tab ↗')),h('div',{className:'schizo-browser-notice',role:'status'},loaded?'Some sites block embedded views. Use Open in tab if the page is unavailable.':'Loading page… Some sites require Open in tab.'),h('iframe',{key:url+':'+revision,src:url,title:'Browser View · '+new URL(url).hostname,sandbox:'allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',referrerPolicy:'no-referrer',onLoad:()=>setLoaded(true),onError:()=>setLoaded(true)}));
}
export function workspaceCommandCenter(jsx,jsxs,actions,details,pinned,setPinned,activate,controlClass){
 const groups=[['Trading tools',['HotkeysEnabledControl','ShowMacroPanelOverlayControl','ShowPlaceOrderOverlayControl']],['Workspace',['PrivacyModeControl','TradeGridLockControl','FocusModeControl','FullScreenControl','LayoutControl']],['Preferences',['VolumeControl','SettingsControl','ThemingControl','ThemeSwitcherControl']]];
 return jsxs('div',{className:'schizo-workspace-actions schizo-command-center',children:[
  jsxs('div',{className:'schizo-command-heading',children:[jsx('span',{className:'schizo-command-kicker',children:'SCHIZO TERMINAL'}),jsx('strong',{children:'Your workspace'}),jsx('span',{children:'Tools, display and preferences in one place.'})]}),
  ...groups.map(([label,keys])=>jsxs('section',{className:'schizo-command-section','aria-label':label,children:[jsx('h3',{children:label}),jsx('div',{className:'schizo-command-grid',children:keys.map(key=>{
   const action=actions.find(a=>a.key===key);if(!action)return null;
   const isPinned=pinned.includes(key),title=details[key]?.label||key;
   return jsxs('div',{className:'schizo-workspace-command','data-pinned':String(isPinned),children:[
    jsx('span',{className:controlClass+' schizo-command-control',children:action.component}),
    jsx('button',{type:'button',className:'schizo-command-name',title:details[key]?.description,onClick:e=>activate(e.currentTarget.closest('.schizo-workspace-command')),children:title}),
    jsx('button',{type:'button',className:'schizo-command-pin','aria-label':(isPinned?'Unpin ':'Pin ')+title,'aria-pressed':isPinned,onClick:()=>setPinned(isPinned?pinned.filter(k=>k!==key):[...pinned,key]),children:jsx('svg',{viewBox:'0 0 20 20',width:14,height:14,fill:isPinned?'currentColor':'none',stroke:'currentColor',strokeWidth:1.4,'aria-hidden':true,children:jsx('path',{d:'M6 3.5h8v13l-4-2.8-4 2.8Z',strokeLinejoin:'round'})})})
   ]},key);
  })})]},label)),
  jsx('div',{className:'schizo-command-footer',children:'Bookmark tools to keep them in your toolbar.'})
 ]});
}
export function moduleTabMenu(items,title,jsx,jsxs){
 const paths={duplicate:'M8 7V4h9v10h-3M3 8h10v9H3Z','split-horizontal':'M3 4h14v12H3ZM10 4v12','split-vertical':'M3 4h14v12H3ZM3 10h14',close:'m6 6 8 8M14 6l-8 8',closeAll:'M6 3h11v11M3 6h11v11H3Zm3 3 5 5m0-5-5 5',closeOthers:'M3 5h14v10H3Zm5 0v10m4-7 3 4m0-4-3 4',link:'m8 12 4-4M7 14l-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m0-2 1-1a3 3 0 0 1 4 4l-4 4a3 3 0 0 1-4 0',replace:'M3 7h12l-3-3m3 3-3 3M17 13H5l3-3m-3 3 3 3'};
 const icon=key=>jsx('svg',{viewBox:'0 0 20 20',width:15,height:15,fill:'none',stroke:'currentColor',strokeWidth:1.4,'aria-hidden':true,children:jsx('path',{d:paths[key],strokeLinecap:'round',strokeLinejoin:'round'})});
 const decorate=item=>{const split=item.key?.startsWith('split-'),label=({close:'Close tab',closeAll:'Close all tabs',closeOthers:'Close other tabs'})[item.key]??(split&&Array.isArray(item.label?.props?.children)?item.label.props.children.at(-1):item.label);return {...item,icon:icon(item.key),label:jsx('span',{className:'schizo-module-menu-label',children:label})};};
 const arrange=items.filter(i=>['duplicate','split-horizontal','split-vertical'].includes(i.key)).map(decorate),closing=items.filter(i=>['close','closeAll','closeOthers'].includes(i.key)).map(decorate),submenus=items.filter(i=>i.type==='subMenu');
 const configure=submenus.map((item,index)=>{const replace=index===submenus.length-1;return {...item,key:replace?'module-replace':'module-link',icon:icon(replace?'replace':'link'),popupClassName:[item.popupClassName,'schizo-module-submenu'].filter(Boolean).join(' '),label:typeof item.label==='string'?(replace?'Replace module':'Link account'):item.label};});
 return [{key:'module-heading',type:'group',label:jsxs('div',{className:'schizo-module-menu-heading',children:[jsx('span',{children:'MODULE OPTIONS'}),jsx('strong',{children:title})]}),children:[]},{key:'arrange-tabs',type:'group',label:'Arrange',children:arrange},...(configure.length?[{key:'configure-module',type:'group',label:'Configure',children:configure}]:[]),{key:'close-tabs',type:'group',label:'Close tabs',children:closing}];
}
export function patchWorkspacePolish(source,filename){
 const name=path.basename(filename);
 // Layout locking is separate from the existing mobile order-control lock.
 if(name==='339i44f20o250.js')source=once(source,'gridLocked:!1,gridMobileLocked:!1','gridLocked:!1,gridMobileLocked:!1,mobileLayoutLocked:!0');
 if(name==='0_657xkcjlgl4.js')source=once(source,'"trade.gridLocked","trade.gridMobileLocked"','"trade.gridLocked","trade.gridMobileLocked","trade.mobileLayoutLocked"');
 if(name==='1q3n-4fzb_3rf.js'){
  source=once(source,'I=(0,p.focusAtom)(S.appSettingsAtom,o=>o.prop("trade").prop("gridMobileLocked"));','I=(0,p.focusAtom)(S.appSettingsAtom,o=>o.prop("trade").prop("gridMobileLocked")),schizoMobileLayoutLock=(0,p.focusAtom)(S.appSettingsAtom,o=>o.prop("trade").prop("mobileLayoutLocked"));');
  source=once(source,'"gridLockedAtom",0,M,"gridMobileLockedAtom",0,I','"gridLockedAtom",0,M,"gridMobileLockedAtom",0,I,"mobileLayoutLockedAtom",0,schizoMobileLayoutLock');
 }
 if(name==='1h4j5r5nc5nxu.js')source=once(source,'V=(0,a.useAtomValue)(A.gridLockedAtom)','V=(0,a.useAtomValue)(S?A.mobileLayoutLockedAtom:A.gridLockedAtom)');
 if(name==='1e35vn43w8103.js'){
  source=once(source,'onDragEnd:l,top:i=5})','onDragEnd:l,top:i=5,dragDisabled:schizoDragDisabled})');
  source=once(source,'nE,{draggableId:t.id,index:r,children:','nE,{draggableId:t.id,index:r,isDragDisabled:schizoDragDisabled,children:');
 }
 if(name==='0vkb9lnqm1e6j.js'){
  source=once(source,'p=({popupClassName:e,popupStyle:r,onMouseEnter:o,onMouseLeave:n,children:l})=>{let d=(0,s.useOverlayEnvironment)(),u=(0,a.useRef)(null),[c,h]=(0,a.useState)(!1),[m,f]=(0,a.useState)(!1);','p=({popupClassName:e,popupStyle:r,onMouseEnter:o,onMouseLeave:n,children:l})=>{let d=(0,s.useOverlayEnvironment)(),u=(0,a.useRef)(null),[c,h]=(0,a.useState)(!1),[m,f]=(0,a.useState)(!1),[schizoRoom,schizoSetRoom]=(0,a.useState)(null);');
  source=once(source,'let t=e.getBoundingClientRect();h(d.sourcePoint({clientX:t.right,clientY:t.top})','let t=e.getBoundingClientRect();if(e.classList.contains("schizo-module-submenu"))schizoSetRoom(Math.max(120,d.sourceWindow.innerHeight-d.sourcePoint({clientX:t.left,clientY:t.top}).y-12));h(d.sourcePoint({clientX:t.right,clientY:t.top})');
  source=once(source,'style:{...r,visibility:m?r?.visibility:"hidden"}','style:{...r,"--schizo-submenu-room":schizoRoom?schizoRoom+"px":void 0,visibility:m?r?.visibility:"hidden"}');
 }
 if(name==='0qncei11cxu9_.js'){
  source=once(source,'let N=(0,i.memo)','const schizoEquityState=e.i(32539);let N=(0,i.memo)');
  source=once(source,'let N=(0,i.memo)(({height:e,width:i})=>(0,t.jsx)(r.ModuleErrorBoundary,{moduleName:"equityCurve",children:(0,t.jsx)(_,{width:i,height:e})}));','let N=(0,i.memo)(({height:e,width:t,tabId})=>{const [accounts]=(0,y.default)(),recent=(0,u.useAtomValue)(w.recentlyClosedPositionsAtom),balance=(0,u.useAtomValue)(s.equityCurveBalanceModeAtom),privacy=(0,u.useAtomValue)(s.privacyModeAtom),[periods,setPeriods]=(0,schizoEquityState.useTabStateField)(tabId,"equityPeriods");return ('+localEquityComponent.toString()+')(i,accounts,recent,balance,privacy,{height:e,width:t},periods,setPeriods);});');
 }
 if(name==='3ze_zixr3axvp.js'){
  const ast=parse(source);let component;walk(ast,n=>{if(n.type==='VariableDeclarator'&&n.id?.name==='i'&&n.init?.type==='CallExpression')component=n.init;});if(!component)throw Error('Browser View fingerprint changed');
  source=source.slice(0,component.start)+'(0,t.memo)(({tabId:id})=>{const [state]=(0,s.useTabStateField)(id,"browserView");return ('+browserViewComponent.toString()+')(t,state);})'+source.slice(component.end);
  source=once(source,'(0,a.isElectron)()?(0,r.jsx)(i,{height:e-2,width:t-2,tabId:s}):(0,r.jsx)(r.Fragment,{children:u("trade.only-supported-in-app")})','(0,r.jsx)(i,{height:e-2,width:t-2,tabId:s})');
 }
 if(name==='09fi8b47cjm_-.js'){
  source=once(source,'e0=(0,S.useAtomValue)(p.gridLockedAtom)','e0=(0,S.useAtomValue)(H?p.mobileLayoutLockedAtom:p.gridLockedAtom)');
  source=once(source,'let h=(0,L.useIsMobile)(),b=(0,a.useMemo)(()=>l.reduce','let h=(0,L.useIsMobile)(),schizoTabDragLocked=(0,S.useAtomValue)(p.mobileLayoutLockedAtom),b=(0,a.useMemo)(()=>l.reduce');
  source=once(source,'ew.HorizontalDraggableList,{items:eu,onDragEnd:em','ew.HorizontalDraggableList,{items:eu,dragDisabled:h&&schizoTabDragLocked,onDragEnd:em');
  const lockStart='let eS=(0,a.memo)(()=>{let e=(0,j.useAtomValue)(x.gridLockedAtom)',lockEnd='eS.displayName="TradeGridLockControl";';
  if([lockStart,lockEnd].some(marker=>source.split(marker).length!==2))throw Error('Grid Lock control fingerprint changed');
  const lockAt=source.indexOf(lockStart),lockLast=source.indexOf(lockEnd,lockAt);
  if(lockLast<0)throw Error('Grid Lock control end missing');
  source=source.slice(0,lockAt)+'const schizoGridViewport=e.i(760690);let eS=(0,a.memo)(({inline=!1})=>{let mobile=(0,schizoGridViewport.useIsMobile)(),atom=mobile?x.mobileLayoutLockedAtom:x.gridLockedAtom,locked=(0,j.useAtomValue)(atom);return(0,t.jsx)(O.Button,{type:"default",onClick:()=>{(0,ex.getDefaultStore)().set(atom,value=>!value),(0,Y.forceUpdateAppSettings)()},className:"top-btn schizo-grid-lock"+(inline?" schizo-grid-lock-inline":""),title:locked?"Unlock workspace layout":"Lock workspace layout","aria-label":"Grid Lock","aria-pressed":!!locked,children:(0,t.jsx)(f.FontAwesomeIcon,{icon:locked?c.faLock:ey.faLockOpen,"aria-hidden":true})})});'+source.slice(lockLast);
  const alertStart='let O=(0,a.memo)(({tabId:e})=>{',alertEnd='O.displayName="ChartAlertButton";',alertAt=source.indexOf(alertStart),alertLast=source.indexOf(alertEnd,alertAt)+alertEnd.length;
  if(alertAt<0||alertLast<alertAt||!source.slice(alertAt,alertLast).includes('icon:k.faBell'))throw Error('Archived Chart bell fingerprint changed');
  source=source.slice(0,alertAt)+'let O=()=>null;'+source.slice(alertLast);
  source=once(source,',chart:{component:O,width:20}','');
  source=once(source,'className:v.default.table,children:(0,t.jsx)(g.MarketDropdownContent','className:v.default.table+" schizo-market-picker-popup",children:(0,t.jsx)(g.MarketDropdownContent');
  source=once(source,'s.Dropdown,{placement:"bottom",open:c,onOpenChange:y,trigger:["click"],classNames:{root:"app-header-popover"}','s.Dropdown,{placement:"bottomLeft",open:c,onOpenChange:y,trigger:["click"],classNames:{root:"app-header-popover schizo-market-dropdown"}');
  source=once(source,'!H&&(0,t.jsx)("div",{className:eS.default.cursorPointer,onClick:()=>{Y===T?K(null):K(T)}','!H&&(Y===T||["chart","basicChart"].includes(M&&(0,et.getModuleIdFromTabId)(M)))&&(0,t.jsx)("div",{className:eS.default.cursorPointer,onClick:()=>{Y===T?K(null):K(T)}');
  source=once(source,'(0,t.jsx)("div",{className:eS.default.cursorPointer,onClick:()=>{Y===T?K(null):K(T)}','(0,t.jsx)("button",{type:"button",className:eS.default.cursorPointer+" schizo-module-expand",title:Y===T?"Restore module":"Expand module","aria-label":Y===T?"Restore module":"Expand module","aria-pressed":Y===T,onClick:()=>{Y===T?K(null):K(T)}');
  source=once(source,'(0,t.jsx)("div",{className:`${eS.default.cursorPointer} ${eS.default.closeButton}`,onClick:()=>eQ(T)','(0,t.jsx)("button",{type:"button",className:`${eS.default.cursorPointer} ${eS.default.closeButton} schizo-module-close`,title:"Close module","aria-label":"Close module",onClick:()=>eQ(T)');
  source=once(source,'(0,t.jsx)("div",{className:eS.default.newTabDropdown,children:','(0,t.jsx)("button",{type:"button",className:eS.default.newTabDropdown+" schizo-module-add",title:"Add module tab","aria-label":"Add module tab","aria-haspopup":"menu",children:');
  source=once(source,'browserView:!(0,eD.isElectron)()','browserView:!1');
  source=once(source,'(0,i.useState)(t?.url||"google.com")','(0,i.useState)(t?.url||"")');
  source=once(source,'onSubmit:e=>a(t=>({...t,url:e})),placeholder:o("trade.search"),"aria-label":o("trade.search")','onSubmit:e=>a(t=>({...t,url:e})),placeholder:"Enter website URL…","aria-label":"Browser website address"');
  const start='...Object.keys(ek.LinkedTabColor).map(e=>({key:`color-${e}`',a=source.indexOf(start),b=source.indexOf('...[...new Map(Object.values(ed)',a);if(a<0||b<a)throw Error('Color links fingerprint changed');source=source.slice(0,a)+source.slice(b);
  const tabAst=parse(source);let menu;
  walk(tabAst,node=>{if(node.type==='ObjectProperty'&&node.key?.name==='items'&&node.value.type==='ArrayExpression'&&node.value.elements[0]?.properties?.some(p=>p.key?.name==='key'&&p.value.value==='duplicate'))menu=node.value;});
  if(!menu)throw Error('Module tab menu registry changed');
  source=source.slice(0,menu.start)+'('+moduleTabMenu.toString()+')('+source.slice(menu.start,menu.end)+',a.title,t.jsx,t.jsxs)'+source.slice(menu.end);
  source=once(source,'ej.Dropdown,{open:ea===a.id,menu:','ej.Dropdown,{open:ea===a.id,overlayClassName:"schizo-module-menu",menu:');
  source=once(source,'className:`rgl-antd-card-tab ${eS.default.tab}','"data-schizo-module-tab":a.id,className:`rgl-antd-card-tab ${eS.default.tab}');
  source=once(source,'u&&(0,t.jsx)("div",{className:`rgl-antd-card-tab-dropdown-carrot ${eS.default.dropdownCarrot}`,','u&&(0,t.jsx)("button",{type:"button",title:"Options for "+a.title,"aria-label":"Options for "+a.title,"aria-haspopup":"menu","aria-expanded":ea===a.id,onKeyDown:event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();event.stopPropagation();es(ea===a.id?null:a.id);}},className:`rgl-antd-card-tab-dropdown-carrot ${eS.default.dropdownCarrot}`,');
  const ast=parse(source);let panel;
  walk(ast,node=>{if(node.type==='ReturnStatement'&&source.slice(node.start,node.end).startsWith('return(0,t.jsx)("div",{className:eM.default.dropdown,'))panel=node;});
  if(!panel)throw Error('Workspace command center panel changed');
  source=source.slice(0,panel.start)+'return ('+workspaceCommandCenter.toString()+')(t.jsx,t.jsxs,eO,l,e,a,eI,eM.default.actionControl);'+source.slice(panel.end);
  source=once(source,'className:`${eM.default.chevron} ${e>0?eM.default.chevronHasHidden:""}`','className:`${eM.default.chevron} schizo-workspace-launcher ${e>0?eM.default.chevronHasHidden:""}`');
  source=once(source,'children:[(0,t.jsx)(f.FontAwesomeIcon,{icon:l.faAnglesRight}),e>0&&','children:[(0,t.jsxs)("svg",{viewBox:"0 0 20 20",width:15,height:15,fill:"none",stroke:"currentColor",strokeWidth:1.4,"aria-hidden":true,children:[(0,t.jsx)("rect",{x:3,y:3,width:5,height:5,rx:1}),(0,t.jsx)("rect",{x:12,y:3,width:5,height:5,rx:1}),(0,t.jsx)("rect",{x:3,y:12,width:5,height:5,rx:1}),(0,t.jsx)("path",{d:"M12 14.5h5m-2.5-2.5v5"})]}),(0,t.jsx)("span",{className:"schizo-workspace-launcher-label",children:"Workspace"}),e>0&&');
  source=once(source,'d=e>0?`${n("trade.pinned-actions-dropdown-title")} (${e} hidden for space)`:n("trade.pinned-actions-dropdown-title")','d=e>0?`Workspace controls (${e} more tools)`:"Workspace controls"');
 }
 if(name==='0_657xkcjlgl4.js'){
  source=once(source,'let ec=(0,u.useAtomValue)(y.screenerHideMaxLeverageAtom),','let schizoShort=(0,u.useAtomValue)(y.screenerShowShortNamesAtom),ec=(0,u.useAtomValue)(y.screenerHideMaxLeverageAtom),');
  source=once(source,'let n,i=ee(r,ey),o=','let n,i=schizoShort?ee(r,ey):(r.market.prettySymbol||r.symbol),o=');
  source=once(source,'className:B.default.symbolText,children:i','className:B.default.symbolText,title:r.symbol,children:i');
  source=once(source,'[e_,ec,ef.length,ey,ed]','[e_,ec,ef.length,ey,ed,schizoShort]');
  source=once(source,'className:B.default.container,onClick:e=>e.stopPropagation()','className:B.default.container+" schizo-market-picker","data-full-symbols":String(!schizoShort),onClick:e=>e.stopPropagation()');
 }
 if(name==='2hhy3sord-w6p.js'){
  source=once(source,'className:eL.default.container,children:[','className:eL.default.container+" schizo-account-manager",children:[(0,a.jsxs)("div",{className:"schizo-account-manager-heading",children:[(0,a.jsx)("span",{children:"YOUR CONNECTIONS"}),(0,a.jsx)("h2",{children:"Trading accounts"}),(0,a.jsx)("p",{children:"Manage your exchange connections and local backups."})]}),');
  source=once(source,'title:"Edit",onClick:()=>eM(e)','title:"Edit connection","aria-label":"Edit connection",onClick:()=>eM(e)');
  source=source.replaceAll('(0,a.jsx)("span",{className:eL.default.actionIcon,','(0,a.jsx)("button",{type:"button",className:eL.default.actionIcon,').replaceAll('(0,a.jsx)("span",{className:eL.default.actionIconDanger,','(0,a.jsx)("button",{type:"button",className:eL.default.actionIconDanger,');
  source=once(source,'title:"Copy",onClick:','title:"Copy credentials","aria-label":"Copy connection credentials",onClick:');
  source=once(source,'title:"Delete",onClick:','title:"Delete connection","aria-label":"Delete connection",onClick:');
  source=once(source,'onClick:()=>eO(e),children:(0,a.jsx)(eu.FaTrashCan,{})','onClick:()=>globalThis.__schizoDeleteDeviceConnection?globalThis.__schizoDeleteDeviceConnection(e,()=>eO(e)):window.confirm("Delete connection "+e+"?")&&eO(e),children:(0,a.jsx)(eu.FaTrashCan,{})');
 }
 if(name==='1h4j5r5nc5nxu.js'){
  const update='b(t=>t.map(t=>t.name===c?{...t,...e,bybitSiteId:e.bybitSiteId??t.bybitSiteId,active:!0}:t))';
  source=once(source,update,'(globalThis.__schizoTerminalDeviceVault?globalThis.__schizoTerminalDeviceVault.withAccountChange(c,()=>'+update+'):'+update+')');
 }
 return source;
}
