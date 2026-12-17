import {patchDiscardLogging} from './local-logging.mjs';
import {patchChartPerformance} from './chart-performance.mjs';
import {patchNavigationFollowups} from './navigation-followups.mjs';
import {patchTerminalAudio} from './terminal-audio.mjs';
import {patchExchangeSettings} from './exchange-settings.mjs';
import {patchHotkeyRouting} from './hotkey-routing.mjs';
import {patchBybitDerivatives} from './bybit-derivatives.mjs';
import {patchBybitChartBrackets} from './bybit-chart-brackets.mjs';
import {patchMobileChartDesign} from './mobile-chart-design.mjs';
import {patchBybitSpot} from './bybit-spot.mjs';
import {patchSpotExecutionDesign} from './spot-execution-design.mjs';
import {patchBinanceReliability} from './binance-reliability.mjs';
import {patchBinanceAutoConnection} from './binance-auto-connection.mjs';
import {patchHyperliquidConnection} from './hyperliquid-connection.mjs';
import {patchHyperliquidReliability} from './hyperliquid-reliability.mjs';
import {patchThemeSettingsDesign} from './theme-settings-design.mjs';
import {patchClosedPositions} from './closed-positions.mjs';
import {patchSplitCharts} from './split-charts.mjs';
import {patchTerminalExperience} from './terminal-experience.mjs';
import {patchBybitReliability} from './bybit-reliability.mjs';
import {patchCoinLogos} from './coin-logos.mjs';
import {patchWorkspacePolish} from './workspace-polish.mjs';
import {patchMarketAssetLabels} from './market-asset-labels.mjs';
import path from 'node:path';
import {parse} from '@babel/parser';
import {legacyProductKey} from './brand-compat.mjs';
import {enableTreeNews} from './news-source.mjs';
import {patchQuickOrderDesign} from './quick-order-design.mjs';
import {patchTerminalRefresh} from './terminal-refresh.mjs';
import {patchRiskControls} from './risk-controls.mjs';
import {patchAccountPanels} from './account-panels.mjs';
import {patchPnlCards} from './pnl-card-design.mjs';
import {patchMarketDepth} from './market-depth-design.mjs';
import {patchWorkspaceLayout} from './workspace-layout.mjs';
import {patchBybitConnectionDesign,retireAccountQrSync} from './bybit-setup-design.mjs';
import {patchConnectionHealth} from './connection-health-design.mjs';
import {retireTerminalFeatures} from './retired-terminal-features.mjs';
import {retiredWorkspaceModules,retireWorkspaceModules} from './retired-workspace-modules.mjs';
import {orderFlowWorkspace} from './order-flow-workspace.mjs';
import {patchPositionQuickActions} from './position-actions-design.mjs';
import {patchWorkspaceFollowups} from './workspace-followups.mjs';
import {patchWorkspaceRevision} from './workspace-revision.mjs';
import {patchChartResume} from './chart-resume.mjs';
import {patchTradesModule} from './trades-module.mjs';
import {patchLiquidationsModule} from './liquidations-module.mjs';
import {patchSettingsAppearance} from './settings-appearance.mjs';
import {patchAnalyticsWorkspace} from './analytics-workspace.mjs';
import {patchLighterConnection} from './lighter-connection.mjs';

export function createSchizoTheme(base){
 const buy='#32c6a0',sell='#ed5c7b',surface='#111518',raised='#1b2227',border='#2a343a',text='#d6e1e3',muted='#95a6ad',accent='#49cfb7';
 return {...base,name:{value:'Schizo Graphite'},
  baseColors:{...base.baseColors,foreground:'#edf2f9',white:'#0b1012',background:surface,primary1:buy,primary2:sell,text1:buy,text2:sell,orderside1:buy,orderside2:sell,secondary1:accent,secondary2:buy,gray:raised,button:accent,tertiary:muted},
  orderSizeButtons:{background:raised,text,hoverBorder:accent},
  tradingView:{...base.tradingView,background:surface,gradientStart:surface,gradientEnd:surface,grid:'#1d2529',pointer:muted,buy_wick:buy,sell_wick:sell,buy_body:buy,sell_body:sell,buy_border:buy,sell_border:sell,buy_fill:'#246d60',sell_fill:'#813d51',border},
  card:{...base.card,background:surface,text,text2:muted,text3:'#edf2f9',border,headerText:'#edf2f9',shadow:'0 4px 16px #00000018'},
  twitterFeed:{background:surface,hover:raised},favorites:{star:accent,background:'#49cfb715',hover:'#49cfb728',text:muted},
  table:{header:'#161d21',background:surface,zebra:'#161c20',border:'#242e33',hover:'#202c30',headerText:muted},
  layout:{...base.layout,background:'#090e10',inputShadow:'0 0 0 2px #090e10',darkBorder:border},
  blueTabs:{ACTIVE_BACK:'#244139',ACTIVE_HOVER_BORDER:accent,CARROT_HOVER_BACK:'#2e5148',INACTIVE_BACK:raised,INACTIVE_HOVER_BACK:'#263238'},
  slider:{...base.slider,handle:accent,handleInner:surface,track:accent,rail:border,dotActive:accent,dotBackground:surface,dotBorder:border},input:{background:raised}
 };
}

export function migrateSchizoTheme(theme,createTheme=createSchizoTheme,originalDefault){
 if(theme?.name?.value==='Kitty')return {...theme,name:{...theme.name,value:'Meowmeow'}};
 // Adopt the new default without overwriting a personally configured palette.
 const unchanged=(current,original)=>original&&typeof original==='object'?Object.entries(original).every(([key,value])=>key==='name'||unchanged(current?.[key],value)):current===original;
 if(originalDefault&&theme?.name?.value==='Default'&&!theme.customCss&&unchanged(theme,originalDefault))return createTheme(theme);
 return theme;
}

export function filterThemePresets(themes){
 const removed=new Set(['bambam','doctorlettuce','btcsniper','casper','chroma','cosku','hyrotrader','luvcat','mufanoir','tethermax','thelab','ubuntu','victorious','version2','standard','lala','koto']);
 const key=value=>String(value??'').toLowerCase().replace(/[^a-z0-9]/g,'');
 return Object.fromEntries(Object.entries(themes).filter(([name,theme])=>!removed.has(key(name))&&!removed.has(key(theme?.name?.value))).map(([name,theme])=>key(name)==='kitty'||key(theme?.name?.value)==='kitty'?['Meowmeow',{...theme,name:{...theme.name,value:'Meowmeow'}}]:[name,theme]));
}

export function filterLayoutPresets(presets,workspace){const kept=Object.fromEntries(Object.entries(presets).filter(([key])=>['current','default'].includes(key)));if(workspace)kept.orderFlow={name:'Order Flow',layout:workspace.panelLayout,invertedGridLayout:workspace.invertedGridLayout,tabStateDefaults:workspace.tabStateDefaults??{}};return kept;}

export function orderedModules(modules,label){const priority={chart:0,orderbook:1,placeorder:2,openpositions:3,newsfeed:4,chat:5};return [...modules].sort((a,b)=>(priority[a.toLowerCase()]??10)-(priority[b.toLowerCase()]??10)||label(a).localeCompare(label(b)));}

export function renderThemePreview(p,jsx,jsxs){
 const rect=(x,y,width,height,fill,rx=2)=>jsx('rect',{x,y,width,height,fill,rx});
 const candles=[[23,48,16,p.accent],[35,39,23,p.accent],[47,44,12,p.accentAlt],[59,29,26,p.accent],[71,20,20,p.accent],[83,27,14,p.accentAlt]];
 return jsxs('span',{className:'schizo-theme-preview',children:[jsxs('svg',{viewBox:'0 0 160 96','aria-hidden':true,children:[rect(0,0,160,96,p.background,8),rect(7,7,146,13,p.surface,3),...[[13,p.accent],[19,p.accentAlt],[25,p.border]].map(([cx,fill])=>jsx('circle',{cx,cy:13.5,r:1.5,fill},cx)),rect(108,11,37,5,p.input,1),rect(7,25,96,64,p.surface,3),rect(108,25,45,64,p.surface,3),...candles.flatMap(([x,y,h,color])=>[jsx('path',{d:'M'+x+' '+(y-4)+'v'+(h+8),stroke:color,strokeWidth:1},'wick'+x),rect(x-2,y,4,h,color,1)]),jsx('path',{d:'M14 78H96M14 58H96M14 38H96',stroke:p.border,strokeWidth:.5}),...[0,1,2,3].flatMap(i=>[rect(114,32+i*10,12+i*3,3,i<2?p.accentAlt:p.accent,1),rect(137,32+i*10,10,3,p.input,1)]),rect(114,77,14,6,p.accent,2),rect(132,77,15,6,p.accentAlt,2)]}),jsxs('span',{className:'schizo-theme-swatches','aria-hidden':true,children:[p.background,p.surface,p.accent,p.accentAlt].map((color,i)=>jsx('i',{style:{background:color}},i))})]});
}

function addWorkspaceControlsImport(source,mount){
 const position=source.indexOf(mount),ast=parse(source),modules=[];
 const visit=node=>{if(!node||typeof node!=='object')return;if(node.type==='ArrowFunctionExpression'&&node.params[0]?.type==='Identifier'&&node.params[0].name==='e'&&node.body.type==='BlockStatement'&&node.start<position&&node.end>position)modules.push(node);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(visit);else if(value?.type)visit(value);}};visit(ast);modules.sort((a,b)=>(a.end-a.start)-(b.end-b.start));
 if(!modules.length||source.includes('var stWorkspaceControls='))throw Error('Workspace controls import fingerprint changed');
 const body=modules[0].body,index=body.directives.at(-1)?.end??body.start+1;
 return source.slice(0,index)+'var stWorkspaceControls=e.i(684806);'+source.slice(index);
}

export function patchWorkspaceControls(source){
 const trigger='return(0,t.jsx)(I.Dropdown,{className:"top-btn",open:g,onOpenChange:v,popupRender:()=>z,trigger:["click"],children:(0,t.jsx)(O.Button,{type:"default",className:"top-btn",title:"Layout",children:(0,t.jsx)(f.FontAwesomeIcon,{icon:p.faTableCellsLarge})})})';
 if(source.split(trigger).length!==2)throw Error('Workspace controls trigger fingerprint changed');
 source=source.replace(trigger,'return(0,t.jsx)("div",{className:"schizo-workspace-controls",children:(0,t.jsx)(I.Dropdown,{open:g,onOpenChange:v,popupRender:()=>z,trigger:["click"],children:(0,t.jsxs)(O.Button,{type:"default",className:"schizo-workspace-action","aria-label":"Add modules","aria-haspopup":"dialog","aria-expanded":g,children:[(0,t.jsx)("span",{"aria-hidden":true,children:"+"}),"Add modules"]})})})');
 const popup='className:ee.default.dropdown,children:[';
 if(source.split(popup).length!==2)throw Error('Module library popup fingerprint changed');
 source=source.replace(popup,'className:ee.default.dropdown+" schizo-module-library",role:"dialog","aria-label":"Add modules",children:[(0,t.jsxs)("div",{className:"schizo-module-library-heading",children:[(0,t.jsx)("strong",{children:"Build your workspace"}),(0,t.jsx)("p",{children:"Choose a module to add. Drag its handle to arrange it."})]}),');
 source=source.replace('className:ee.default.profileButton,children:d','className:ee.default.profileButton,children:"Manage saved layouts →"');
 source=source.replace('placeholder:_("trade.search"),value:m','placeholder:"Search modules…",value:m');
 const order='R.sort((e,t)=>_(`trade.module-${e}`).localeCompare(_(`trade.module-${t}`)))',chat='className:ee.default.moduleButton,children:_(`trade.module-${e}`)';
 for(const marker of [order,chat])if(source.split(marker).length!==2)throw Error('Module catalog labels fingerprint changed');
 source=source.replace(order,'('+orderedModules.toString()+')(R,e=>_(`trade.module-${e}`))').replace(chat,'className:ee.default.moduleButton,children:_(`trade.module-${e}`)');
 const exportMarker='e.s(["PINNED_ACTIONS_MAP",0,eP';
 if(source.split(exportMarker).length!==2)throw Error('Workspace controls export fingerprint changed');
 source=source.replace(exportMarker,'e.s(["WorkspaceControls",0,et,"TradeGridLockControl",0,eS,"PINNED_ACTIONS_MAP",0,eP');
 // Keep Layouts in its original pinned-toolbar slot; Add modules stays separate.
 const layout='key:"LayoutControl",icon:(0,t.jsx)(f.FontAwesomeIcon,{icon:p.faTableCellsLarge,className:eM.default.iconLarge}),component:(0,t.jsx)(et,{})';
 if(source.split(layout).length!==2)throw Error('Pinned layout control fingerprint changed');
 source=source.replace(layout,'key:"LayoutControl",icon:(0,t.jsx)(f.FontAwesomeIcon,{icon:p.faTableCellsLarge,className:eM.default.iconLarge}),component:(0,t.jsx)(function SchizoLayoutsControl(){let[,open]=(0,K.useSettingsModal)();return(0,t.jsx)(O.Button,{type:"default",className:"top-btn schizo-layout-control",title:"Layouts","aria-label":"Layouts",onClick:()=>open("profile"),children:(0,t.jsx)(f.FontAwesomeIcon,{icon:p.faTableCellsLarge,"aria-hidden":true})})},{})');
 return source;
}

export async function signOutTerminal(context=globalThis){
 // A stale/locked vault must not keep the account signed in. Logout never
 // deletes the encrypted device record; preserve writes that can still finish.
 try{await context.__schizoTerminalDeviceVault?.flush();}catch{}
 const response=await context.fetch('/auth/logout',{method:'POST',credentials:'same-origin',redirect:'manual'});
 // A browser hides the Location/status of a manual redirect. Navigate the
 // top-level page after logout instead of fetching the provider across origins.
 if(!response.ok&&response.type!=='opaqueredirect'&&response.status!==303)throw Error('Sign out could not finish. Please try again.');
 context.location.replace('/auth/login?prompt=login');
 return {success:true};
}

export function orderSettingsSections(items){
 const archived=new Set(['connectedApps','webhooks','developer','priceAlerts']);
 const order=['general','profile','theme','hotkeys','performance','accounts','exchange','chart','placeOrder','positionTable','priceAlerts','screener','newsTrading','chat','notifications'];
 const rank=key=>{const index=order.indexOf(key);return index<0?order.length:index;};
 return items.filter(item=>!archived.has(item.key)).sort((a,b)=>rank(a.key)-rank(b.key));
}

export function availableSettingsTab(tab,community=false){return ['connectedApps','webhooks','developer','priceAlerts'].includes(tab)||(!community&&tab==='chat')?'general':tab;}

export function retireSettingsSections(source,community=false){
 const ast=parse(source,{sourceType:'unambiguous'}),retired=new Set(['connectedApps','webhooks','developer','priceAlerts']);let declaration,registry;
 if(!community)retired.add('chat');
 function visit(node){
  if(!node||typeof node!=='object')return;
  if(node.type==='VariableDeclaration')for(const item of node.declarations)if(item.id?.name==='eg'&&item.init?.type==='ArrayExpression'&&item.init.elements.some(entry=>entry?.properties?.some(p=>p.key?.name==='key'&&p.value?.value==='accounts'))){if(registry)throw Error('Settings registry is ambiguous');declaration=node;registry=item.init;}
  for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(visit);else if(value?.type)visit(value);}
 }
 visit(ast);if(!registry)throw Error('Settings registry fingerprint changed');
 const key=entry=>entry?.properties?.find(p=>p.key?.name==='key')?.value?.value,removed=registry.elements.filter(entry=>retired.has(key(entry)));
 if(removed.length!==retired.size||new Set(removed.map(key)).size!==retired.size)throw Error('Archived settings entries changed');
 const replacements=[{start:registry.start,end:registry.end,text:'['+registry.elements.filter(entry=>!retired.has(key(entry))).map(entry=>source.slice(entry.start,entry.end)).join(',')+']'}];
 for(const entry of removed){
  const alias=entry.properties.find(p=>p.key?.name==='Component')?.value?.name,loader=declaration.declarations.find(item=>item.id?.name===alias)?.init;
  if(loader?.type!=='CallExpression'||!source.slice(loader.start,loader.end).includes('a.lazy'))throw Error('Archived settings loader changed');
  replacements.push({start:loader.start,end:loader.end,text:'()=>null'});
 }
 // Archive: archive/settings-sections-2026-10-18/. Keep original assets and user data for restoration.
 for(const replacement of replacements.sort((a,b)=>b.start-a.start))source=source.slice(0,replacement.start)+replacement.text+source.slice(replacement.end);
 return source;
}

export function disableNewsTradingByDefault(settings){
 if(!settings||typeof settings!=='object'||settings.schizoNewsTradingOptInApplied)return settings;
 return {...settings,newsTrading:{...settings.newsTrading,enabled:false},schizoNewsTradingOptInApplied:true};
}

export function enableRealizedPnl(settings){
 if(!settings||typeof settings!=='object'||settings.schizoRealizedPnlDefaultApplied)return settings;
 const tableSort={...settings.tableSort},positions={...tableSort.openpositions};
 if(Array.isArray(positions.hiddenColumns))positions.hiddenColumns=positions.hiddenColumns.filter(key=>key!=='realizedPnlPnL');
 tableSort.openpositions=positions;
 return {...settings,tableSort,schizoRealizedPnlDefaultApplied:true};
}

export async function startTerminalClock(clock,context=globalThis){
 if(context.__schizoTerminalLocalUserId)clock.setServerTimeSource(async()=>{
  const warm=context.__schizoTerminalWarmClock;
  if(warm){delete context.__schizoTerminalWarmClock;const value=await warm();if(Number.isFinite(value))return value;}
  const started=Date.now(),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),1500);
  try{const response=await context.fetch('/__local/time',{cache:'no-store',signal:controller.signal});
   if(!response.ok)return;
   const {unixMs}=await response.json();
   if(Number.isFinite(unixMs))return unixMs+Math.floor((Date.now()-started)/2);
  }finally{clearTimeout(timer);}
 });
 await clock.start();
}

export function useWorkspaceReveal(React,loadedSettings,context=globalThis){
 const [ready,setReady]=React.useState(false);
 React.useLayoutEffect(()=>{
  if(ready||!loadedSettings)return;
  const doc=context.document;
  // The saved layout and grid are already committed before this effect runs.
  // If the grid belongs to a later commit, wait for that DOM change, not frames.
  if(doc.querySelector('[data-grid-content]')){setReady(true);return;}
  const observer=new context.MutationObserver(()=>{
   if(doc.querySelector('[data-grid-content]')){observer.disconnect();setReady(true);}
  });
  observer.observe(doc.body,{childList:true,subtree:true});
  return ()=>observer.disconnect();
 },[ready,loadedSettings]);
 React.useEffect(()=>{
  if(ready)return;
  const timer=context.setTimeout(()=>setReady(true),8000);
  return ()=>context.clearTimeout(timer);
 },[ready]);
 return ready;
}

export function versionTerminalAsset(input,context=globalThis){
 if(typeof input!=='string'||!context.TURBOPACK_ASSET_SUFFIX)return input;
 const url=new URL(input,context.location.href);
 if(url.origin!==context.location.origin||!url.pathname.startsWith('/_next/static/'))return input;
 for(const [key,value]of new URLSearchParams(context.TURBOPACK_ASSET_SUFFIX))url.searchParams.set(key,value);
 return url.pathname+url.search+url.hash;
}

export function removeModuleOrderPopover(source){
 const start='let eu=a.default.memo(({tabId:e})=>{',end='eu.displayName="OrderFormPopover";',mount='(0,t.jsx)(eu,{tabId:M})';
 for(const marker of [start,end,mount])if(source.split(marker).length!==2)throw Error('Module quick-order popover fingerprint changed');
 const first=source.indexOf(start),last=source.indexOf(end,first)+end.length;
 if(last<first)throw Error('Module quick-order popover boundaries changed');
 // Archive: archive/module-quick-order-popover-2026-10-18/. Remove both the
 // component body and the shared card-header mount, rather than hiding an
 // active trading popover with CSS. Every module uses this same renderer.
 return (source.slice(0,first)+'let eu=()=>null;'+source.slice(last)).replace(mount,'null');
}

export function removeModuleSplitPopover(source){
 const start='!e0&&(0,t.jsx)(V.Popover,{content:(0,t.jsx)("div",{className:eS.default.popoverContent,children:$.map(',end=',!H&&(0,t.jsx)("div",{className:eS.default.cursorPointer,onClick:()=>{Y===T?K(null):K(T)}',icon='y.AppstoreOutlined,{className:eS.default.appstoreIcon}';
 for(const marker of [start,end,icon])if(source.split(marker).length!==2)throw Error('Module split popover fingerprint changed');
 const first=source.indexOf(start),last=source.indexOf(end,first);
 if(last<first||!source.slice(first,last).includes(icon))throw Error('Module split popover boundaries changed');
 return source.slice(0,first)+'null'+source.slice(last);
}

export function removeActivityPanelHandle(source){
 const start='e.s(["ActivityPanelHandle",0,',end='],191520);',mount='!L&&!e&&(0,t.jsx)(h.ActivityPanelHandle,{})';
 for(const marker of [start,end,mount])if(source.split(marker).length!==2)throw Error('Activity panel handle fingerprint changed');
 const first=source.indexOf(start),last=source.indexOf(end,first)+end.length;
 if(last<first||!source.slice(first,last).includes('"data-testid":"activity-panel-handle"'))throw Error('Activity panel handle boundaries changed');
 // Retired edge control: archive/activity-panel-handle-2026-10-18/.
 // Preserve the module export for compatibility while removing the button body and mount.
 return (source.slice(0,first)+'e.s(["ActivityPanelHandle",0,()=>null],191520);'+source.slice(last)).replace(mount,'null');
}

export function retireHeaderUpdates(source){
 const ast=parse(source),components=new Map();
 const visit=node=>{if(!node||typeof node!=='object')return;if(node.type==='VariableDeclarator'&&['t2','t7'].includes(node.id?.name)&&node.init){const text=source.slice(node.init.start,node.init.end);if(node.id.name==='t2'&&text.includes('tU.default.triggerRead')||node.id.name==='t7'&&text.includes('(0,t.jsx)(t2,{mobile:e,panelOnly:r})')){if(components.has(node.id.name))throw Error('Updates component is ambiguous');components.set(node.id.name,node.init);}}for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(visit);else if(value?.type)visit(value);}};
 visit(ast);if(components.size!==2)throw Error('Updates component fingerprint changed');
 const mounts=['G&&(0,t.jsx)(t7,{})','G&&(0,t.jsx)(t7,{panelOnly:!0})'];
 const menu=',{label:ep||ef?"Updates (new)":"Updates",key:"whats-new",onClick:e=>{e?.domEvent?.preventDefault(),e?.domEvent?.stopPropagation(),em()}}';
 for(const marker of [...mounts,menu])if(source.split(marker).length!==2)throw Error('Updates launcher fingerprint changed');
 // Archive: archive/header-updates-2026-10-19/. Retire the launchers and panel
 // instead of leaving an invisible control or its desktop-update polling mounted.
 for(const component of [...components.values()].sort((a,b)=>b.start-a.start))source=source.slice(0,component.start)+'()=>null'+source.slice(component.end);
 for(const mount of mounts)source=source.replace(mount,'null');
 return source.replace(menu,'');
}

export function renderWorkspaceNavigation({items,router,pathname,onWorkspace,onSettings,developerItems,jsx,jsxs,Button,Dropdown,FontAwesomeIcon,chevron}){
 const activate=item=>{if(item.workspaceView)onWorkspace(item.workspaceView);else if(item.key==='/trade'&&pathname?.startsWith('/trade'))onWorkspace('trade');else if(item.key==='apikeys')onSettings('accounts',{directAccounts:true});else if(item.route)router.push(item.route);else item.onClick?.();};
 const primary=[...['/trade','apikeys'].map(key=>items.find(item=>item.key===key)).filter(Boolean),{key:'journal',label:'Journal',workspaceView:'journal'},{key:'analytics',label:'Analytics',workspaceView:'analytics'}];
 const more=items.filter(item=>!primary.includes(item)&&!['journal','analytics','/journal','/analytics','rewards','risk-controls','download-app'].includes(item.key)).map(item=>({key:item.key,label:item.label,onClick:event=>{event?.domEvent?.preventDefault?.();event?.domEvent?.stopPropagation?.();activate(item);}}));
 if(developerItems?.length)more.push({key:'developer-tools',label:'Developer Tools',type:'subMenu',children:developerItems});
 const children=primary.map(item=>jsx(Button,{type:'text',className:'buttonEl schizo-nav-link','aria-label':item.label,'aria-current':item.route&&pathname?.startsWith(item.route)?'page':undefined,'aria-haspopup':item.key==='apikeys'?'dialog':undefined,'data-testid':'workspace-'+(item.key==='apikeys'?'api-keys':item.key.replace(/^\//,'')),onClick:()=>activate(item),children:item.label},item.key));
 if(more.length)children.push(jsx(Dropdown,{menu:{items:more},trigger:['click'],placement:'bottomLeft',children:jsx(Button,{type:'text',className:'buttonEl schizo-nav-more','aria-label':'More navigation',title:'More navigation',children:jsx(FontAwesomeIcon,{icon:chevron})})},'more'));
 return jsxs('nav',{className:'schizo-main-nav','aria-label':'Workspace',children});
}

export function splitAccountConnections(accounts,{mobile=false,selected}={}){
 // Keep the existing active-first / user-dragged ordering, without mutating it.
 if(mobile){const visible=accounts.length?[accounts.find(a=>a.name===selected)??accounts[0]]:[];return {visible,overflow:accounts.filter(a=>!visible.includes(a))};}
 return {visible:accounts.slice(0,3),overflow:accounts.slice(3)};
}

export function patchScreenerSortToggle(source){
 const original='aN=()=>{let{t:e}=(0,d.useTranslation)(),[t,a]=(0,s.useAtom)(c.screenerAbsModeEnabledAtom);return(0,n.jsx)(Q.ButtonSwitch,{value:t,onChange:e=>a(e),options:[{value:!0,label:e("trade.abs")},{value:!1,label:e("trade.rel")}]})}';
 if(source.split(original).length!==2)throw Error('Screener sort toggle fingerprint changed');
 // Keep the stored boolean and the screener comparator unchanged. This only
 // replaces the two technical mode labels with one accessible on/off control.
 return source.replace(original,'aN=()=>{let[enabled,setEnabled]=(0,s.useAtom)(c.screenerAbsModeEnabledAtom);return(0,n.jsxs)("button",{type:"button",role:"switch",className:"schizo-screener-sort-toggle","aria-label":"Sort % by move size","aria-checked":!!enabled,"aria-description":"On: sort the % change column by move size, ignoring plus or minus. Off: use signed % change. Applies only when sorting the % column.",title:enabled?"Move size on: +10% and -10% rank equally. Applies when sorting the % column; its header controls ascending or descending order.":"Move size off: use signed % change. Applies when sorting the % column; its header controls ascending or descending order.",onClick:()=>setEnabled(!enabled),children:[(0,n.jsx)("span",{children:"Move size"}),(0,n.jsx)("span",{className:"schizo-screener-sort-toggle__track","aria-hidden":true})]})}');
}

export function patchBybitSetup(source){
 const visibility='E=s&&!d&&!k?.forbidCors&&!k?.requiresCors&&!k?.enforceWsTunnel&&k?.supportsTunnel&&!er.includes(s)';
 const submitted='schizoterminalTunnel:a.schizoterminalTunnel,bybitSiteId:';
 for(const marker of [visibility,submitted])if(source.split(marker).length!==2)throw Error('Bybit setup tunnel fingerprint changed');
 // Bybit setup and editing do not expose the optional transport control.
 // Discard a stale checkbox value carried over from another exchange as well.
 // Existing-account edits/imports and required exchange routing remain intact.
 return source.replace(visibility,'E=s&&!["bybit","bybitinverse","bybitspot","bybitdemo","binance","binancespot","binancepm"].includes(s)&&!d&&!k?.forbidCors&&!k?.requiresCors&&!k?.enforceWsTunnel&&k?.supportsTunnel&&!er.includes(s)')
  .replace(submitted,'schizoterminalTunnel:["bybit","bybitinverse","bybitspot","binance","binancespot","binancepm"].includes(s)&&!o?!1:a.schizoterminalTunnel,bybitSiteId:');
}

export function patchAccountConnections(source){
 const changes=[
  ['H=(0,a.memo)(()=>(0,A.default)("ENABLE_DRAGGABLE_ACCOUNT_BAR")?(0,t.jsx)(X,{}):(0,t.jsx)(W.TopBarAccountsLegacy,{}))','H=(0,a.memo)(()=>(0,t.jsx)(X,{}))'],
  [').filter(P.shouldShowAccountInTopBar),[et,V,Q])','),[et,V,Q])'],
  ['let eS="number"==typeof(e=A?Z:K)&&Number.isFinite(e)?Math.max(0,Math.floor(e)):1/0,e_=(0,a.useMemo)(()=>{if(eS===1/0)return el;let e=[],t=0;for(let a of el)a.active?e.push(a):t<eS&&(e.push(a),t+=1);return e},[el,eS]),eC=(0,a.useMemo)(()=>new Set(e_.map(e=>e.name)),[e_]),ew=(0,a.useMemo)(()=>el.filter(e=>!eC.has(e.name)),[el,eC]);','let {visible:e_,overflow:ew}=('+splitAccountConnections.toString()+')(el,{mobile:A,selected:V??X});'],
  ['(e.active||e.healthStatus&&"ok"!==e.healthStatus)&&(0,t.jsxs)("div",{className:z.default.accountInfo','(0,t.jsxs)("div",{className:z.default.accountInfo'],
  ['e.active&&(e.name?.length>10?e.name.slice(0,10)+"...":e.name)','e.name'],
  ['children:[e.active?" ":null,(0,t.jsx)(v.AccountHealthBadge','children:[" ",(0,t.jsx)(v.AccountHealthBadge'],
  ['"data-account-selected":i?"":void 0,type:e.active','"data-account-selected":i?"":void 0,"data-account-name":e.name,"aria-label":e.name,"aria-pressed":i,title:e.name+" · "+(o.prettyName??e.exchange),type:e.active'],
  ['e.active&&(0,t.jsx)("div",{className:z.default.latencyInfo,children:ef[e.name]})','(0,t.jsx)("div",{className:z.default.latencyInfo,children:e.active?ef[e.name]:(o.prettyName??e.exchange)})'],
  ['className:`${(r=0===a)&&d?"pill-single":r?"pill-first":d?"pill-last":"pill-middle"}${e.active?" account-active":""} ${z.default.accountButton}`','className:`schizo-account-chip${e.active?" account-active":""} ${z.default.accountButton}`'],
  ['className:"top-btn",children:(0,t.jsx)(d.FontAwesomeIcon,{icon:n.faAnglesDown})','className:"top-btn schizo-account-overflow","aria-label":"More API connections ("+ew.length+")","aria-haspopup":"menu","aria-expanded":ei,children:(0,t.jsxs)(t.Fragment,{children:["+"+ew.length,(0,t.jsx)(d.FontAwesomeIcon,{icon:n.faAnglesDown})]})'],
  ['ea.length>1&&eT(eA)','ew.length>0&&eT(ek)'],
  ['className:z.default.desktopContainer,children:[','className:z.default.desktopContainer,"data-schizo-account-row":true,children:['],
  ['className:z.default.container,children:[eN,ew.length','className:z.default.container,"data-schizo-account-row":true,"data-schizo-mobile-account-row":true,children:[eN,ew.length']
 ];
 for(const [from,to]of changes){if(source.split(from).length!==2)throw Error('API connection row fingerprint changed: '+from.slice(0,65));source=source.replace(from,to);}
 return source;
}

export function patchTerminalFeatures(source,filename,{community=false}={}){
 source=patchBybitChartBrackets(source,filename);
 source=patchMobileChartDesign(source,filename);
 source=patchTradesModule(source,filename);
 source=patchLiquidationsModule(source,filename);
 source=patchSettingsAppearance(source,filename);
 source=patchAnalyticsWorkspace(source,filename);
 source=patchTerminalAudio(source,filename);
 source=patchNavigationFollowups(source,filename);
 source=patchChartPerformance(source,filename);
 source=patchDiscardLogging(source,filename);
 source=patchWorkspaceRevision(source,filename);
 source=patchChartResume(source,filename);
 source=patchWorkspaceFollowups(source,filename);
 source=patchPositionQuickActions(source,filename);
 source=retireWorkspaceModules(source,filename,community?retiredWorkspaceModules:[...retiredWorkspaceModules,'chat']);
 if(path.basename(filename)!=='3tmun3y5qepa_.js')source=retireTerminalFeatures(source,filename);
 if(path.basename(filename)==='27sxjtkqju47w.js'){
  const marker='Array.from(new Set(e??[])).filter(e=>e in i.PINNED_ACTIONS_MAP),[e])';
  const component='e.s(["PinnedActionsBar",0,()=>{';
  if([marker,component].some(anchor=>source.split(anchor).length!==2))throw Error('Mobile toolbar fingerprint changed');
  source=source.replace(component,'e.s(["PinnedActionsBar",0,({layoutControlsInline:schizoInlineLayoutControls=!1})=>{')
   .replace(marker,'Array.from(new Set(e??[])).filter(e=>e in i.PINNED_ACTIONS_MAP&&(!schizoInlineLayoutControls||!["SettingsControl","TradeGridLockControl"].includes(e))),[e,schizoInlineLayoutControls])');
  const mount='children:i.PINNED_ACTIONS_MAP[e]';
  if(source.split(mount).length!==2)throw Error('Mobile action mount changed');
  source=source.replace(mount,'"data-workspace-action":e,'+mount);
 }
 source=patchTerminalRefresh(source,filename);
 source=patchPnlCards(source,filename);
 source=patchMarketDepth(source,filename);
 source=patchWorkspaceLayout(source,filename);
 source=patchBinanceAutoConnection(source,filename);
 source=patchBybitConnectionDesign(source,filename);
 source=patchHyperliquidConnection(source,filename);
 source=patchLighterConnection(source,filename);
 source=patchHotkeyRouting(source,filename);
 source=patchExchangeSettings(source,filename);
 source=retireAccountQrSync(source,filename);
 source=patchConnectionHealth(source,filename);
 source=patchAccountPanels(source,filename);
 source=patchRiskControls(source,filename);
 source=patchQuickOrderDesign(source,filename);
 if(path.basename(filename)==='119yjbhsexkym.js'){
  const workspaceMount='!e&&(0,t.jsx)(f.PinnedActionsBar,{})';
  if(source.split(workspaceMount).length!==2)throw Error('Header workspace controls fingerprint changed');
  source=addWorkspaceControlsImport(source,workspaceMount).replace(workspaceMount,'!e&&(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(stWorkspaceControls.WorkspaceControls,{}),(0,t.jsx)(f.PinnedActionsBar,{})]})');
  source=removeActivityPanelHandle(source);
  source=retireHeaderUpdates(source);
  const start='e.s(["NavDropdown",0,',end='],556170);';
  for(const marker of [start,end])if(source.split(marker).length!==2)throw Error('Workspace navigation fingerprint changed');
  const first=source.indexOf(start),last=source.indexOf(end,first)+end.length;
  source=source.slice(0,first)+start+'({items:e})=>{let a=(0,g.useRouter)(),n=(0,g.usePathname)(),o=(0,b.useDevToolbarMenuItems)();return ('+renderWorkspaceNavigation.toString()+')({items:e,router:a,pathname:n,onWorkspace:view=>globalThis.dispatchEvent(new CustomEvent("schizo-workspace-view",{detail:view})),onSettings:k.openSettingsModal,developerItems:o,jsx:t.jsx,jsxs:t.jsxs,Button:v.Button,Dropdown:w.Dropdown,FontAwesomeIcon:p.FontAwesomeIcon,chevron:m.faChevronDown})}'+end+source.slice(last);
  const navMount='!L&&Y.length>0&&(0,t.jsx)(S.NavDropdown,{items:Y})';
  if(source.split(navMount).length!==2)throw Error('Workspace navigation mount fingerprint changed');
  source=source.replace(navMount,'(0,t.jsx)(S.NavDropdown,{items:Y})');
  const settingsOptions='"exchange","webhooks","connectedApps","profile","cli"';
  if(source.split(settingsOptions).length!==2)throw Error('Settings command options fingerprint changed');
  source=source.replace(settingsOptions,'"exchange","profile","cli"');
 }
 if(path.basename(filename)==='09fi8b47cjm_-.js'){
  source=patchWorkspaceControls(source);
  source=patchAccountConnections(source);
  source=patchScreenerSortToggle(source);
  source=removeModuleSplitPopover(removeModuleOrderPopover(source));
  const handle='className:`draggable ${eS.default.draggableHandle}`,style:{cursor:e1?"grabbing":"grab"}';
  if(source.split(handle).length!==2)throw Error('Module drag handle fingerprint changed');
  source=source.replace(handle,'title:"Drag to move module",'+handle);
 }
 if(path.basename(filename)==='1h4j5r5nc5nxu.js'){
  source=patchBybitSetup(source);
  const mount='children:(0,t.jsx)(_.PinnedActionsBar,{})';
  if(source.split(mount).length!==2)throw Error('Mobile workspace controls fingerprint changed');
  source=addWorkspaceControlsImport(source,mount).replace(mount,'children:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(stWorkspaceControls.WorkspaceControls,{}),n&&(0,t.jsx)(stWorkspaceControls.TradeGridLockControl,{inline:!0}),(0,t.jsx)(_.PinnedActionsBar,{layoutControlsInline:n}),n&&(0,t.jsx)("span",{className:"schizo-mobile-settings",children:stWorkspaceControls.PINNED_ACTIONS_MAP.SettingsControl})]})');
 }
 if(path.basename(filename)==='2p-dk1feu_tkm.js'){
  const ast=parse(source),targets=[];
  const visit=node=>{if(!node||typeof node!=='object')return;if(node.type==='VariableDeclarator'&&node.id.name==='d'&&node.init?.type==='ObjectExpression'&&node.init.properties.some(p=>(p.key?.name??p.key?.value)==='pvpTerminal'))targets.push(node.init);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(visit);else if(value?.type)visit(value);}};visit(ast);
  if(targets.length!==1)throw Error('Layout preset catalog fingerprint changed');const catalog=targets[0];source=source.slice(0,catalog.start)+'('+filterLayoutPresets.toString()+')('+source.slice(catalog.start,catalog.end)+','+JSON.stringify(orderFlowWorkspace)+')'+source.slice(catalog.end);
 }
 if(path.basename(filename)==='08x14gq-5rvj8.js'){
  const ast=parse(source),targets=[];
  const visit=node=>{if(!node||typeof node!=='object')return;if(node.type==='CallExpression'&&node.arguments[0]?.value==='span'&&node.arguments[1]?.type==='ObjectExpression'&&node.arguments[1].properties.some(p=>p.key?.name==='className'&&source.slice(p.value.start,p.value.end)==='p.default.card'))targets.push(node);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(visit);else if(value?.type)visit(value);}};visit(ast);
  if(targets.length!==1)throw Error('Theme preview fingerprint changed');const card=targets[0];source=source.slice(0,card.start)+'('+renderThemePreview.toString()+')(w,t.jsx,t.jsxs)'+source.slice(card.end);
  const tile='className:p.default.tile,"aria-pressed":G';if(source.split(tile).length!==2)throw Error('Theme tile label fingerprint changed');source=source.replace(tile,'className:p.default.tile,"aria-label":e.label,"aria-pressed":G');
 }
 if(path.basename(filename)==='3a1gfsfm22gr9.js'){
  const topBarStart='let x=t.default.memo(({label:e,search:s})=>{let i=(0,j.useIsMobile)()',topBarEnd='x.displayName="TopBarSettings";';
  for(const marker of [topBarStart,topBarEnd])if(source.split(marker).length!==2)throw Error('API connection settings fingerprint changed');
  const topBarFirst=source.indexOf(topBarStart),topBarLast=source.indexOf(topBarEnd,topBarFirst);
  source=source.slice(0,topBarFirst)+'let x=t.default.memo(({label:e,search:s})=>(0,a.jsx)(d.default,{categoryLabel:e,search:s,settings:[{label:"API connection buttons",options:{details:"The first three saved connections appear in the row. Additional connections are available from its dropdown."},children:"3 visible · additional connections in dropdown"}]}));'+source.slice(topBarLast);
  const rows='}]},[T,L,p,g',affiliate=',(0,a.jsx)("div",{className:P.default.sectionTitle,children:"Affiliate"}),(0,a.jsx)(y,{search:o})',desktop='(0,a.jsx)(D,{search:o})';
  for(const marker of [rows,affiliate,desktop])if(source.split(marker).length!==2)throw Error('General settings fingerprint changed');
  // These recovered account services have no equivalent in this product.
  source=source.replace(rows,'}].filter(setting=>!["trade.marketplaceUsername","trade.enable2fa"].includes(setting.label))},[T,L,p,g')
   .replace(affiliate,'').replace(desktop,'globalThis.__schizoTerminalDeviceOnly?null:(0,a.jsx)(D,{search:o})');
 }
 if(path.basename(filename)==='009mucajhbd8f.js'){
  source=retireSettingsSections(source,community);
  const order='return[...[a,s].filter(e=>!!e),...l]',mobileOrder='return[...[t,a].filter(e=>!!e),...s]',labels='C.map(t=>({key:t.key,label:e(t.label),children:null}))',identity='className:Z.default.headerUserId,title:e("trade.user-id"),children:y?.sub||"guest"',width='u.Modal,{width:900,height:"panel",open:!!g',visible='A=(0,a.useCallback)((e,t)=>j?.length>0?t>0:e===g,[j,g])',mounted='P=(0,a.useCallback)((e,t)=>j?.length>0?t>0:e===g||x.has(e),[j,g,x])';
  for(const marker of [order,mobileOrder,labels,identity,width,visible,mounted])if(source.split(marker).length!==2)throw Error('Settings interface fingerprint changed');
  source=source.replace(order,'return ('+orderSettingsSections.toString()+')([...[a,s].filter(e=>!!e),...l])')
   .replace(mobileOrder,'return ('+orderSettingsSections.toString()+')([...[t,a].filter(e=>!!e),...s])')
   .replace(labels,'C.map(item=>({key:item.key,label:(0,t.jsxs)("span",{"data-schizo-setting":item.key,children:[({general:"Workspace",accounts:"Trading",chat:"Community & alerts"})[item.key]&&(0,t.jsx)("span",{className:"schizo-setting-group","aria-hidden":true,children:({general:"Workspace",accounts:"Trading",chat:"Community & alerts"})[item.key]}),e(item.label)]}),children:null}))')
   .replace(identity,'className:Z.default.headerUserId,title:"Account",children:y?.name||"Your workspace"')
   .replace(width,'u.Modal,{width:1040,height:"panel",open:!!g')
   .replace(visible,'A=(0,a.useCallback)((e,t)=>j?.length>0?e!=="accounts":e===g,[j,g])')
   .replace(mounted,'P=(0,a.useCallback)((e,t)=>j?.length>0?e!=="accounts":e===g||x.has(e),[j,g,x])');
  const mobileSettingsProps='tab:e,setTab:s,sortedTabComponents:l,tabId:n';
  const mobileIndex='(0,a.useState)(e&&"accounts"!==e?"detail":"index")';
  const mobileOpen='t&&!p.current?b("accounts"===e?"index":"detail")';
  const mobileEntry='sortedTabComponents:u,tabId:o?.tabId';
  if(source.split(mobileSettingsProps).length!==4||[mobileIndex,mobileOpen,mobileEntry].some(marker=>source.split(marker).length!==2))throw Error('Mobile Settings entry fingerprint changed');
  source=source.replaceAll(mobileSettingsProps,mobileSettingsProps+',directAccounts:schizoDirectAccounts')
   .replace(mobileIndex,'(0,a.useState)(e&&(e!=="accounts"||schizoDirectAccounts)?"detail":"index")')
   .replace(mobileOpen,'t&&!p.current?b(e==="accounts"&&!schizoDirectAccounts?"index":"detail")')
   .replace('p.current=t,f.current=e},[e])','p.current=t,f.current=e},[e,schizoDirectAccounts])')
   .replace(mobileEntry,mobileEntry+',directAccounts:o?.directAccounts===true');
 }
 if(path.basename(filename)==='0_657xkcjlgl4.js'){
  const marker='window.location.href="/api/logout",Promise.resolve({success:!0})',demo='||"default-demo"===r.trade.activeAccount)return;';
  if(source.split(marker).length!==2)throw Error('Browser sign-out fingerprint changed');
  if(source.split(demo).length!==2)throw Error('Settings persistence fingerprint changed');
  source=source.replace(marker,'('+signOutTerminal.toString()+')()').replace(demo,'||"default-demo"===r.trade.activeAccount&&!globalThis.__schizoTerminalLocalUserId)return;');
  const link='m(d||e))},[]),[u,h]';
  if(source.split(link).length!==2)throw Error('Settings deep-link fingerprint changed');
  source=source.replace(link,'m(('+availableSettingsTab.toString()+')(d||e,'+community+')))},[]),[('+availableSettingsTab.toString()+')(u,'+community+'),h]');
 }
 if(path.basename(filename)==='3q0tufxf9w3oo.js'){
  const open='n.set(i,e||"accounts")';if(source.split(open).length!==2)throw Error('Settings opener fingerprint changed');
  source=source.replace(open,'n.set(i,('+availableSettingsTab.toString()+')(e||"accounts",'+community+'))');
 }
 if(path.basename(filename)==='1ic7zcou65bjx.js'){
  const ast=parse(source,{sourceType:'unambiguous'});let defaults,catalogNode;
  function visit(node){
   if(!node||typeof node!=='object')return;
   if(node.type==='ObjectExpression'&&node.properties.some(p=>p.key?.name==='name'&&p.value?.properties?.some(v=>v.key?.name==='value'&&v.value?.value==='Default'))&&node.properties.some(p=>p.key?.name==='baseColors'&&p.value?.properties?.some(v=>v.key?.name==='background'&&v.value?.value==='#101114')))defaults=node;
   if(node.type==='VariableDeclarator'&&node.id?.name==='q'&&node.init?.type==='CallExpression'&&node.init.arguments[0]?.type==='ObjectExpression'&&node.init.arguments[0].properties.some(p=>p.key?.name==='Default'))catalogNode=node.init.arguments[0];
   for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(visit);else if(value?.type)visit(value);}
  }
  visit(ast);if(!defaults||!catalogNode)throw Error('Default theme fingerprint changed');const originalDefault=source.slice(defaults.start,defaults.end);
  const stored='let a=JSON.parse(t);if(r=a?.name?.value',catalog='q=Object.freeze({Default:l.defaultV3';
  for(const marker of [stored,catalog])if(source.split(marker).length!==2)throw Error('Theme storage fingerprint changed');
  const rawCatalog=source.slice(catalogNode.start,catalogNode.end).replace('Default:l.defaultV3','"Schizo Graphite":l.defaultV3'),changes=[{start:defaults.start,end:defaults.end,text:'('+createSchizoTheme.toString()+')('+originalDefault+')'},{start:catalogNode.start,end:catalogNode.end,text:'('+filterThemePresets.toString()+')('+rawCatalog+')'}];
  for(const change of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,change.start)+change.text+source.slice(change.end);
  source=source.replace(stored,'let a=('+migrateSchizoTheme.toString()+')(JSON.parse(t),'+createSchizoTheme.toString()+','+originalDefault+');if(r=a?.name?.value');
 }
 if(path.basename(filename)==='3zu-cmca70voo.js'){
  const legacy='e.s(["legacyThemes",0,F],347033)';if(source.split(legacy).length!==2)throw Error('Legacy theme catalog fingerprint changed');
  source=source.replace(legacy,'e.s(["legacyThemes",0,('+filterThemePresets.toString()+')(F)],347033)');
 }
 if(path.basename(filename)==='08x14gq-5rvj8.js'){
  const priority='l="disrupt"===h.tenant?["disrupt","Default","Standard"]:["Default","Standard"]';if(source.split(priority).length!==2)throw Error('Theme picker priority fingerprint changed');
  source=source.replace(priority,'l="disrupt"===h.tenant?["Schizo Graphite","disrupt","Default","Standard"]:["Schizo Graphite","Default","Standard"]');
 }
 if(path.basename(filename)==='turbopack-077yr9vpvm4wf.js'){
  // Flight also supplies complete chunk URLs through .L, bypassing the runtime's
  // normal suffix builder. Keep both loading paths on the same build and owner.
  const marker='return t=n.Parent,r=this.m.id,M(t,r,e)';
  if(source.split(marker).length!==2)throw Error('Flight chunk loader fingerprint changed');
  source=source.replace(marker,'return t=n.Parent,r=this.m.id,M(t,r,globalThis.__schizoTerminalAssetUrl?.(e)??e)');
 }
 if(path.basename(filename)==='1giv5g_07kp1s.js'){
  // Rendering the workspace needs a UTC clock, not a second exchange connection.
  // Exchange workers still perform their own venue-specific signing-time sync.
  const marker='await O.virtualClock.start()';
  if(source.split(marker).length!==2)throw Error('Terminal clock fingerprint changed');
  source=source.replace(marker,'await ('+startTerminalClock.toString()+')(O.virtualClock)');
  const revealStart='c=function(){let[e,t]=(0,r.useState)(!1),[n,i]=(0,r.useState)(!1),[o,s]=(0,r.useState)(!1)',revealEnd=',o}(),u=(0,rb.i18nSafe)';
  for(const fingerprint of [revealStart,revealEnd])if(source.split(fingerprint).length!==2)throw Error('Workspace reveal fingerprint changed');
  // The order panel retains its separate balance/orders/markets/tickers/positions
  // gate. Only the screen-wide cover stops waiting for account network calls.
  const revealAt=source.indexOf(revealStart),revealLast=source.indexOf(revealEnd,revealAt);
  if(revealLast<0)throw Error('Workspace reveal bounds changed');
  source=source.slice(0,revealAt)+'c=('+useWorkspaceReveal.toString()+')(r,e),u=(0,rb.i18nSafe)'+source.slice(revealLast+revealEnd.length);
 }
 if(path.basename(filename)==='396087eftczua.js'){
  // The device starter already verified the session before opening this vault.
  // Seed Auth0's SWR provider with that identity; normal revalidation remains on.
  const marker='fallback:{[s]:e}';
  if(source.split(marker).length!==2)throw Error('Auth0 provider fingerprint changed');
  source=source.replace(marker,'fallback:{[s]:globalThis.__schizoTerminalDeviceVault?.identity??e}');
 }
 if(path.basename(filename)==='339i44f20o250.js'){
  const marker='let L=(0,n.atom)(C),F=';
  if(source.split(marker).length!==2)throw Error('Positions settings fingerprint changed');
  const format='settings=>('+disableNewsTradingByDefault.toString()+')(('+enableTreeNews.toString()+')(('+enableRealizedPnl.toString()+')(settings)))';
  source=source.replace(marker,'C=('+format+')(C);'+marker);
  const formatter='e.s(["formatSettings",()=>v],397431)';
  if(source.split(formatter).length!==2)throw Error('Positions settings formatter fingerprint changed');
  source=source.replace(formatter,'e.s(["formatSettings",()=>settings=>('+format+')(v(settings))],397431)');
 }
 if(path.basename(filename)==='3_jrwyj0ehg0m.js'){
  // A reported zero belongs to the current position. Do not substitute a
  // previous closed trade's historical result when the exchange reports zero.
  const marker='return!a&&l&&(0!==e.realizedPnl||0===t)?e.realizedPnl:t';
  if(source.split(marker).length!==2)throw Error('Realized PnL renderer fingerprint changed');
  source=source.replace(marker,'return!a&&l?e.realizedPnl:t');
 }
 source=patchThemeSettingsDesign(source,filename,renderThemePreview);
 source=patchMarketAssetLabels(patchWorkspacePolish(source,filename),filename);
 return patchSpotExecutionDesign(patchHyperliquidReliability(patchBybitSpot(patchBinanceReliability(patchTerminalExperience(patchBybitReliability(patchSplitCharts(patchClosedPositions(patchBybitDerivatives(patchCoinLogos(source,filename),filename),filename),filename),filename),filename,community),filename),filename),filename),filename);
}

export function patchBranding(source,filename){
 const name=path.basename(filename);
 if(name==='2mfixh3m_1tdr.js'){
  const marker='(0,i.jsx)(n.default,{href:"/trade","aria-label":"Schizo Terminal",children:(0,i.jsx)("div",{className:`${l.default.logoWrapper} ${e?l.default.compact:""}`,children:(0,i.jsx)(o,{width:150})})})';
  if(source.split(marker).length!==2)throw Error('Header logo fingerprint changed');
  source=source.replace(marker,'(0,i.jsxs)(n.default,{href:"/trade","aria-label":"Schizo Terminal",className:"schizo-header-brand"+(e?" is-compact":""),children:[(0,i.jsx)("img",{className:"schizo-header-brand__mark",src:"/static/schizo/logo.svg",alt:"",width:30,height:30,draggable:false}),(0,i.jsxs)("span",{className:"schizo-header-brand__copy","aria-hidden":true,children:[(0,i.jsx)("span",{className:"schizo-header-brand__name",children:"Schizo"}),(0,i.jsx)("span",{className:"schizo-header-brand__caption",children:"Terminal"})]})]})');
 }
 if(!['2knyhfsorkqga.js','3y298ikja1u38.js'].includes(name)&&!source.includes('chartLayoutName:"schizoterminal"'))return source;
 const ast=parse(source,{sourceType:'unambiguous',plugins:['typescript','jsx']}),edits=[];
 function visit(node){
  if(!node||typeof node!=='object')return;
  if(node.type==='ArrowFunctionExpression'&&['2knyhfsorkqga.js','3y298ikja1u38.js'].includes(name)&&source.slice(node.start,node.start+45).includes('t=>(0,e.jsxs)("svg"')){
   edits.push({start:node.start,end:node.end,text:'t=>(0,e.jsx)("img",{src:"/static/schizo/wordmark.svg",alt:"Schizo Terminal",width:258.4,height:55,...t})'});return;
  }
  if(node.type==='ObjectProperty'&&(node.key.name??node.key.value)==='chartLayoutName'&&node.value.type==='StringLiteral'&&node.value.value==='schizoterminal'){
   edits.push({start:node.value.start,end:node.value.end,text:'"Schizo Terminal"'});return;
  }
  if(node.type==='ObjectProperty'&&(node.key.name??node.key.value)==='abbrev'&&node.value.value==='TS'){
   edits.push({start:node.value.start,end:node.value.end,text:'"ST"'});return;
  }
  for(const [key,value]of Object.entries(node)){if(['loc','start','end','extra','comments','tokens'].includes(key))continue;if(Array.isArray(value))for(const child of value)visit(child);else if(value?.type)visit(value);}
 }
 visit(ast);
 for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 return source;
}

export function brandedAsset(relative){
 relative=relative.replace(new RegExp(legacyProductKey,'gi'),'schizoterminal');
 if(relative==='favicon.ico')return 'static/schizo/icon.png';
 if(relative==='static/schizoterminal-logo-only.svg')return 'static/schizo/logo.svg';
 if(/^static\/pnl_cards\/ts-logos\/schizoterminal-logo-[^/]+\.png$/.test(relative))return 'static/schizo/wordmark.svg';
 return relative;
}

export function brandHtml(html,{community=false}={}){
 html=html.replace(/<title>[^<]*<\/title>/i,'<title>Schizo Terminal</title>').replace(/(<meta\b[^>]*content=")[^"]*SchizoTerminal[^"]*("[^>]*>)/gi,'$1Schizo Terminal$2');
 if(!html.includes('/terminal-brand.css'))html=html.replace('</head>','<link rel="stylesheet" href="/terminal-brand.css"></head>');
 if(!html.includes('/terminal-interface.css'))html=html.replace('</head>','<link rel="stylesheet" href="/terminal-interface.css"></head>');
 if(!html.includes('/workspace-pages.mjs'))html=html.replace('</head>','<link rel="stylesheet" href="/workspace-pages.css"><script type="module" src="/workspace-pages.mjs"></script></head>');
 if(!html.includes('/liquidations-store.mjs'))html=html.replace('</head>','<link rel="stylesheet" href="/liquidations.css"><script type="module" src="/liquidations-store.mjs"></script></head>');
 if(!html.includes('/heatmap.css'))html=html.replace('</head>','<link rel="stylesheet" href="/heatmap.css"></head>');
 if(!html.includes('/trades-module.css'))html=html.replace('</head>','<link rel="stylesheet" href="/trades-module.css"></head>');
 if(!html.includes('/risk-controls.mjs'))html=html.replace('</head>','<link rel="stylesheet" href="/risk-controls.css"><script type="module" src="/risk-controls.mjs"></script></head>');
 if(!html.includes('/terminal-experience.css'))html=html.replace('</head>','<link rel="stylesheet" href="/terminal-experience.css"></head>');
 if(!html.includes('/settings-appearance.css'))html=html.replace('</head>','<link rel="stylesheet" href="/settings-appearance.css"></head>');
 if(!html.includes('/theme-settings.css'))html=html.replace('</head>','<link rel="stylesheet" href="/theme-settings.css"></head>');
 if(!html.includes('/account-panels.css'))html=html.replace('</head>','<link rel="stylesheet" href="/account-panels.css"></head>');
 if(!html.includes('/workspace-followups.css'))html=html.replace('</head>','<link rel="stylesheet" href="/workspace-followups.css"></head>');
 if(!html.includes('/market-depth.css'))html=html.replace('</head>','<link rel="stylesheet" href="/market-depth.css"></head>');
 if(!html.includes('/bybit-setup.css'))html=html.replace('</head>','<link rel="stylesheet" href="/bybit-setup.css"></head>');
 if(!html.includes('/journal.css'))html=html.replace('</head>','<link rel="stylesheet" href="/journal.css"></head>');
 if(!html.includes('/pnl-card.css'))html=html.replace('</head>','<link rel="stylesheet" href="/pnl-card.css"></head>');
 if(!html.includes('/software-downloads.mjs'))html=html.replace('</head>','<link rel="stylesheet" href="/software-downloads.css"><script type="module" src="/software-downloads.mjs"></script></head>');
 if(!html.includes('/profile-avatar.mjs'))html=html.replace('</head>','<script type="module" src="/profile-avatar.mjs"></script></head>');
 return html;
}
