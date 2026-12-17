import path from 'node:path';
import {parse} from '@babel/parser';
import {notificationPreferences} from './notification-settings.mjs';
export {notificationPreferences} from './notification-settings.mjs';
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Terminal experience fingerprint changed: '+a.slice(0,75));return s.replace(a,b);};
const walk=(n,fn)=>{if(!n||typeof n!=='object')return;fn(n);for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(x=>walk(x,fn));else if(v?.type)walk(v,fn);}};

export function executionNotice(jsx,jsxs,{status,side,orderType,symbol,amount,price}){
 const direction=String(side??'').toLowerCase();
 const heading=[orderType,side].filter(Boolean).join(' ');
 const hasAmount=amount!=null&&amount!==''&&amount!==0;
 const hasPrice=price!=null&&price!==''&&price!==0;
 return jsxs('div',{className:'schizo-execution-notice','data-side':direction,children:[
  jsx('span',{className:'schizo-execution-status',children:status}),
  jsxs('div',{className:'schizo-execution-heading',children:[heading&&jsx('strong',{children:heading}),symbol&&jsx('span',{className:'schizo-execution-symbol',children:symbol})]}),
  (hasAmount||hasPrice)&&jsxs('div',{className:'schizo-execution-details',children:[
   hasAmount&&jsxs('span',{children:['Size ',jsx('b',{children:amount})]}),
   hasPrice&&jsxs('span',{children:['Price ',jsx('b',{children:price})]}),
  ]}),
 ]});
}

// Orders only need to cross the worker boundary when their Chaser decoration changes.
export function chaserOrderDecorationKey(chasers){
 return JSON.stringify((chasers??[]).filter(chaser=>chaser.currentOrderIds?.length).map(chaser=>[chaser.id,chaser.attempts,chaser.maxAttempts,chaser.currentOrderIds]));
}

export function bootScreen(jsx,jsxs,message,stage=0){
 const status=stage>=100?'Workspace ready':message||'Opening your workspace';
 return jsx('div',{className:'schizo-boot','data-testid':'boot-progress-loader','aria-busy':stage<100,children:jsxs('main',{className:'schizo-boot-main','aria-label':'Schizo Terminal startup',children:[jsxs('div',{className:'schizo-boot-brand',children:[jsx('img',{src:'/static/schizo/logo.svg',alt:'',width:36,height:36}),jsxs('span',{children:[jsx('strong',{children:'Schizo'}),jsx('small',{children:'TERMINAL'})]})]}),jsx('div',{className:'schizo-boot-activity',role:'progressbar','aria-label':'Opening workspace',children:jsx('span',{'data-testid':'boot-progress-fill'})}),jsx('div',{className:'schizo-boot-status',role:'status','aria-live':'polite','aria-atomic':true,'data-testid':'boot-status-message',children:status})]})});
}

export function accountLoadingScreen(jsx,jsxs,account,rows,label){
 const ready=rows.filter(([,value])=>value).length,total=rows.length,complete=total>0&&ready===total,waiting=rows.filter(([,loaded])=>!loaded).map(([key])=>label(key));
 const detail=rows.map(([key,loaded])=>label(key)+': '+(loaded?'Ready':'Waiting')).join('; ');
 return jsxs('section',{className:'schizo-account-loading','data-testid':'exchange-loading-status','aria-label':'Account connection status','aria-busy':!complete,children:[jsx('h3',{title:account||undefined,children:account||'Trading account'}),jsxs('div',{className:'schizo-account-loading-summary',role:'status','aria-live':'polite','aria-atomic':true,children:[jsx('span',{className:'schizo-account-loading-dot','aria-hidden':true}),jsx('span',{children:complete?'Account ready':ready?'Syncing account':'Connecting account'})]}),jsx('div',{className:'schizo-account-loading-track','data-indeterminate':String(!total),role:'progressbar','aria-label':'Account data ready',title:detail,'aria-valuemin':0,...total?{'aria-valuemax':total,'aria-valuenow':ready,'aria-valuetext':ready+' of '+total+' ready. '+detail}:{},children:jsx('span',{className:'schizo-account-loading-fill',style:{width:total?ready/total*100+'%':undefined},'aria-hidden':true})}),jsx('small',{className:'schizo-account-loading-detail',title:detail,children:total?ready+' of '+total+' ready'+(waiting.length?' · Waiting for '+waiting.slice(0,2).join(', ')+(waiting.length>2?'…':''):''):'Waiting for account data'})]});
}

export function confirmationContent(jsx,jsxs,{title,action,okText,cancelText,onCancel,onConfirm}){
 const text=node=>typeof node==='string'||typeof node==='number'?String(node):Array.isArray(node)?node.map(text).join(' '):node?.props?text(node.props.children):'';
 const label=text(action).trim().replace(/\s+/g,' ').slice(0,90),danger=/close|cancel|delete|remove|sell/i.test(label);
 const symbol=typeof title==='string'?title.match(/^\[([^\]]{1,40})\]/)?.[1]:null,positionClose=/^close$/i.test(label)&&!!symbol,bulkClose=/^close all$/i.test(label);
 const heading=positionClose?'Close '+symbol+' position?':bulkClose?'Close all positions?':label?'Confirm '+label.toLowerCase():title;
 const detail=positionClose?'This closes the selected position.':bulkClose?'This closes the positions included in this action.':typeof title==='string'&&title!=='Are you sure?'?title:'Review the action before continuing.';
 return jsxs('div',{className:'schizo-confirm-content','data-tone':danger?'danger':'standard',children:[jsxs('div',{className:'schizo-confirm-heading',children:[jsx('span',{className:'schizo-confirm-icon','aria-hidden':true,children:jsx('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round',strokeLinejoin:'round',children:jsx('path',{d:'M10 5H5v14h5M9 12h11m-4-4 4 4-4 4'})})}),jsx('h3',{children:heading})]}),jsx('p',{children:detail}),jsxs('div',{className:'schizo-confirm-actions',children:[jsx('button',{type:'button','data-confirm-cancel':true,onClick:onCancel,children:cancelText==='No'?'Cancel':cancelText}),jsx('button',{type:'button',className:'schizo-confirm-primary',onClick:onConfirm,children:positionClose?'Close position':label||okText})]})]});
}

export function positionCloseIdentity(position){
 return JSON.stringify([position.account,position.symbol,position.side,position.id??null]);
}

export function findPositionForClose(positions,key,identity){
 let match;
 for(const position of positions??[]){
  if(identity(position)!==key||position.isFakePosition||!(position.contracts>0))continue;
  if(match)return;
  match=position;
 }
 return match;
}

// Keep the review with the table: the virtual list can replace or unmount a row
// on any sort update. Its old screen coordinates are only used to place the popup.
export function usePositionCloseReview(React,positions,resolvePosition,identity,find){
 const [request,setRequest]=React.useState(null),pending=React.useRef(null),serial=React.useRef(0);
 const dismiss=React.useCallback(review=>{
  if(pending.current!==review)return;
  pending.current=null;setRequest(null);
 },[]);
 const open=React.useCallback((position,anchor,close)=>{
  if(!anchor||!position.account||!position.symbol||position.isFakePosition||!(position.contracts>0))return;
  const review={serial:++serial.current,key:identity(position),account:position.account,symbol:position.symbol,anchor,close};
  pending.current=review;setRequest(review);
 },[identity]);
 const visible=!!request&&!!find(positions,request.key,identity);
 React.useEffect(()=>{if(request&&!visible)dismiss(request);},[request,visible,dismiss]);
 const cancel=React.useCallback(()=>dismiss(request),[request,dismiss]);
 return {open,request:visible?request:null,cancel,confirm:()=>{
  if(!visible||pending.current!==request)return;
  dismiss(request);
  const current=resolvePosition(request);
  if(current)request.close(current);
 }};
}

export function twapExecutionOptions(jsx,jsxs,{setUseLimitOrdersCallback,usingLimitOrders,setUseChaserOrdersCallback,usingChaserOrders}){
 const mode=usingChaserOrders?'chase':usingLimitOrders?'limit':'market';
 const detail={market:'Each slice uses a market order.',limit:'Limit slices use the bid or ask and can take liquidity. Post-only is unavailable in TWAP.',chase:'Each slice follows the bid or ask using the limit chaser.'};
 return jsxs('section',{className:'schizo-twap-execution',children:[jsx('label',{children:jsxs('span',{children:[jsx('span',{children:'Child order type'}),jsx('select',{'aria-label':'TWAP child order type',value:mode,onChange:event=>{const value=event.target.value;if(!['market','limit','chase'].includes(value))return;setUseLimitOrdersCallback?.(value==='limit');setUseChaserOrdersCallback?.(value==='chase');},children:[jsx('option',{value:'market',children:'Market orders'}),jsx('option',{value:'limit',children:'Limit orders'}),jsx('option',{value:'chase',children:'Limit chaser'})]})]})}),jsx('p',{children:detail[mode]})]});
}

export function openOrderDisplayAmount(amount,order,market,unit,field){
 const quote=unit==='usd';
 // Bybit reports inverse fills in contracts and normalizes the remaining base
 // amount separately. The saved native remainder gives both fields one basis.
 if(market?.isInverse&&order.extra?.remainingNative!=null){
  const contracts=field==='remaining'?order.extra.remainingNative:order.extra.filledInPlacementUnits??amount;
  const notional=Number(contracts)*(market.contractSize||1);
  return quote?notional:order.price>0?notional/order.price:null;
 }
 if(!quote)return amount;
 return field==='remaining'?(order.extra?.remainingNotional??amount*order.price):amount*order.price;
}

export function patchTerminalExperience(source,filename,community=false){
 const name=path.basename(filename);
 if(name==='09_skb6ke7_sc.js'){
  source=once(source,'_lastPayloadHadActiveChasers=!1','_lastChaserOrderDecoration="[]"');
  source=once(source,'i=(e.activeChasers?.length??0)>0,r=!(!i&&!this._lastPayloadHadActiveChasers)||this._shouldSendUpdateIdBackedSnapshot','i=('+chaserOrderDecorationKey.toString()+')(e.activeChasers),r=i!==this._lastChaserOrderDecoration||this._shouldSendUpdateIdBackedSnapshot');
  source=once(source,'this._lastPayloadHadActiveChasers=i','this._lastChaserOrderDecoration=i');
 }
 if(name==='1zstwl5251zjo.js'){
  source=once(source,'return void this.log(`hold steady: ${Date.now()-e.lastPartialFillAt}ms since last partial fill`,e);','return;');
 }
 if(name==='38exit2sa1wv7.js'||name==='3vslc1zttlfqu.js'){
  const original='(0,r.jsxs)("div",{className:l.default.toastContent,children:[(0,s.i18nSafe)(`trade.order-type-${e.type}`)," ",(0,s.i18nSafe)(`trade.${e.side===o.OrderSide.Buy?"buy":"sell"}`),":"," ",0!=e.amount?e.amount:""," ",e.symbol," @ ",e.price]})';
  source=once(source,original,'('+executionNotice.toString()+')(r.jsx,r.jsxs,{status:"Order submitted",side:(0,s.i18nSafe)(`trade.${e.side===o.OrderSide.Buy?"buy":"sell"}`),orderType:(0,s.i18nSafe)(`trade.order-type-${e.type}`),symbol:e.symbol,amount:e.amount,price:e.price})');
 }
 if(name==='2p-dk1feu_tkm.js'){
  const ast=parse(source),notices=[];
  walk(ast,node=>{
   if(node.type!=='ObjectProperty'||node.key?.name!=='showToast'||node.value.type!=='ArrowFunctionExpression')return;
   walk(node.value,child=>{
    if(child.type!=='CallExpression'||child.arguments[0]?.value!=='div')return;
    const props=child.arguments[1]?.properties,callee=child.callee.expressions?.at(-1);
    if(callee?.property?.name!=='jsxs'||!props?.some(prop=>prop.key?.name==='className'&&prop.value?.property?.name==='toastContent'))return;
    const items=props.find(prop=>prop.key?.name==='children')?.value?.elements;
    if(items?.length===9&&items[6]?.property?.name==='symbol'&&items[7]?.value===' @ ')notices.push({child,items,runtime:callee.object.name});
   });
  });
  if(notices.length!==1)throw Error('Fill notification fingerprint changed');
  const {child,items,runtime}=notices[0],read=index=>source.slice(items[index].start,items[index].end);
  source=source.slice(0,child.start)+'('+executionNotice.toString()+')('+runtime+'.jsx,'+runtime+'.jsxs,{status:"Order filled",side:'+read(2)+',symbol:'+read(6)+',amount:'+read(4)+',price:'+read(8)+'})'+source.slice(child.end);
 }
 if(name==='37qo5gky0c7xg.js'){
  source=once(source,'let r=localStorage.getItem(l.ACCOUNT_LS_KEY);localStorage.clear(),r&&localStorage.setItem(l.ACCOUNT_LS_KEY,r),(0,c.clearAllCachedData)(),window.location.reload()','window.location.reload()');
  source=once(source,'Try refreshing or clearing your local storage:','Reload the workspace to retry.');
  source=once(source,'label:"Clear Storage"','label:"Reload workspace"');
 }
 if(name==='2eo21fg8cmytx.js'){
  const display='('+openOrderDisplayAmount.toString()+')(e,r,(0,I.getCachedOrFindMarketForAccount)(r.symbol,r.account),l,';
  source=once(source,'size:"usd"===l?e*r.price:e,','size:'+display+'"filled"),');
  source=once(source,'size:"usd"===l?r.extra?.remainingNotional||e*r.price:e,','size:'+display+'"remaining"),');
  source=once(source,'var m=e.i(971599),p=e.i(548930);','var m=e.i(971599),p=e.i(548930),schizoChaserUnits=e.i(341625),schizoChaserFormat=new Intl.NumberFormat(void 0,{maximumFractionDigits:2});');
  source=once(source,'t?.activeChasers?.map(t=>({...t,accountName:e}))','t?.activeChasers?.map(chaser=>{const market=t.marketsBySymbol?.[chaser.symbol];return {...chaser,accountName:e,notional:market?(0,schizoChaserUnits.convertFromNativeSizeToQuote)(chaser.size,market,e):null,quote:market?.quote};})');
  source=once(source,'title:a("trade.size"),dataIndex:"size",key:"size",render:e=>(0,t.jsx)("span",{className:"num",children:e}),sorter:(e,t)=>e.size-t.size','title:a("trade.size"),dataIndex:"size",key:"size",render:(_size,row)=>(0,t.jsx)("span",{className:"num",children:Number.isFinite(row.notional)&&row.quote?e(schizoChaserFormat.format(row.notional))+" "+row.quote:"—"}),sorter:(e,t)=>(e.notional??0)-(t.notional??0)');
 }
 if(name==='339i44f20o250.js'){
  for(const [from,to]of [['partialTPSL:!1','partialTPSL:!0'],['useLimitForPositionTP:!1','useLimitForPositionTP:!0'],['chartCurrencyType:"as-is"','chartCurrencyType:"usd"'],['openPositionsCurrencyType:"as-is"','openPositionsCurrencyType:"usd"']])source=once(source,from,to);
 }
 if(name==='02yy15781u2_s.js'){
  source=once(source,'atomWithStorage)("placeOrder:sizeUnit",null,','atomWithStorage)("placeOrder:sizeUnit","quote",');
  source=once(source,'$=O?"quote":"base"','$="quote"');
 }
 if(name==='1pyu_e63ur2oa.js'){
  const ast=parse(source),edits=[];walk(ast,node=>{if(node.type==='CallExpression'&&node.callee.property?.name==='s'&&node.arguments[0]?.type==='ArrayExpression'){const list=node.arguments[0].elements;for(let index=0;index<list.length;index++){const key=list[index]?.value,entry=list[index+2];if(['NotificationRulesWorker','loadNotificationRules','saveRulesDocument'].includes(key)){edits.push({start:entry.start,end:entry.end,text:key==='NotificationRulesWorker'?'()=>null':key==='loadNotificationRules'?'async()=>true':'async()=>{throw Error("Notification channels and rules are archived");}'});}}}});if(edits.length!==3)throw Error('Archived notification rule exports changed');for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 }
 if(name==='3by7t4d44i9-s.js')source=once(source,'o=(0,t.atom)({status:"idle",settings:null,rules:[],isDefault:!0})','o=(0,t.atom)({status:"loaded",settings:{rules:[]},rules:[],isDefault:!1})');
 if(name==='1giv5g_07kp1s.js'){
  source=once(source,'var(--background, var(--layout-background, #1a1a1a))','var(--layout-background, #090e10)');
  const ast=parse(source);let loader;walk(ast,n=>{if(n.type==='VariableDeclarator'&&n.id?.name==='ed'&&source.slice(n.start,n.end).includes('boot-progress-loader'))loader=n.init;});if(!loader)throw Error('Boot screen component changed');
  source=source.slice(0,loader.start)+'(0,r.memo)(function({message}){const stage=(0,r.useSyncExternalStore)(eu,el,()=>0);return ('+bootScreen.toString()+')(n.jsx,n.jsxs,message,stage);})'+source.slice(loader.end);
 }
 if(name==='02yy15781u2_s.js'){
  const ast=parse(source);let render;walk(ast,n=>{if(n.type==='VariableDeclarator'&&n.id?.name==='tR'&&source.slice(n.start,n.end).includes('exchange-loading-status'))walk(n.init,child=>{if(child.type==='ReturnStatement')render=child.argument;});});if(!render)throw Error('Account loading component changed');
  source=source.slice(0,render.start)+'(0,i.jsx)("div",{className:"schizo-account-loading-stage",children:('+accountLoadingScreen.toString()+')(i.jsx,i.jsxs,e,a,key=>(0,ey.i18nSafe)("trade."+key))})'+source.slice(render.end);
  const optionsAst=parse(source);let options;walk(optionsAst,node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='tT'&&source.slice(node.start,node.end).includes('setUseLimitOrdersCallback'))options=node.init;});
  if(!options)throw Error('TWAP execution options fingerprint changed');
  source=source.slice(0,options.start)+'(0,r.memo)(props=>('+twapExecutionOptions.toString()+')(i.jsx,i.jsxs,props))'+source.slice(options.end);
  const unavailable='U.ClassicPostReduceOptions,{disablePost:!0,post:!1,reduce:n.';
  if(source.split(unavailable).length!==4)throw Error('TWAP post-only controls fingerprint changed');
  source=source.replaceAll(unavailable,'U.ClassicPostReduceOptions,{hidePost:!0,reduceAlignLeft:!0,disablePost:!0,post:!1,reduce:n.');
 }
 if(name==='0vkb9lnqm1e6j.js'){
  const ast=parse(source);let children;
  walk(ast,node=>{if(node.type==='ObjectExpression'&&node.properties.some(p=>p.key?.name==='className'&&source.slice(p.value.start,p.value.end)==='i.default.popup'))children=node.properties.find(p=>p.key?.name==='children')?.value;});
  if(!children)throw Error('Confirmation content changed');
  source=source.slice(0,children.start)+'('+confirmationContent.toString()+')(t.jsx,t.jsxs,{title:e,action:f,okText:u,cancelText:c,onCancel:()=>{v(!1);d?.();},onConfirm:()=>{v(!1);s?.();}})'+source.slice(children.end);
  source=once(source,'className:i.default.popup,','className:i.default.popup+" schizo-confirm",role:"alertdialog","aria-label":typeof e==="string"?e:"Confirm action",');
  source=once(source,'let T=g&&(!S.native||S.environment)?','(0,a.useEffect)(()=>{if(g&&_)x.current?.querySelector("[data-confirm-cancel]")?.focus({preventScroll:true});},[g,_]);let T=g&&(!S.native||S.environment)?');
  source=once(source,'disabled:m=!1,children:f})=>{let p=(0,l.useOverlayEnvironment)(),[g,v]=(0,a.useState)(!1)','disabled:m=!1,children:f,anchorRect:schizoAnchor,onDismiss:schizoDismiss})=>{let p=(0,l.useOverlayEnvironment)(),[g,v]=(0,a.useState)(!!schizoAnchor)');
  source=once(source,'if(!w.current||!x.current)return;let e=w.current.getBoundingClientRect(),t=p.sourcePoint','let e=schizoAnchor??w.current?.getBoundingClientRect();if(!e||!x.current)return;let t=p.sourcePoint');
  source=once(source,'},[h,C,p]);(0,a.useEffect)','},[h,C,p,schizoAnchor]);(0,a.useEffect)');
  source=once(source,'&&w.current&&!w.current.contains(e.target)&&v(!1)','&&(schizoAnchor||w.current)&&!w.current?.contains(e.target)&&(v(!1),schizoDismiss?.())');
  source=once(source,'(e.preventDefault(),v(!1))','(e.preventDefault(),v(!1),schizoDismiss?.())');
  source=once(source,'(a.sourceId===S.surfaceId||o)&&t(a.event)','(a.sourceId===S.surfaceId||o||schizoAnchor&&a.sourceId===p.surfaceId)&&t(a.event)');
  source=once(source,'},[g,C,S.native,S.surfaceId,p]);','},[g,C,S.native,S.surfaceId,p,schizoAnchor,schizoDismiss]);');
  source=once(source,'children:[(0,t.jsx)("div",{ref:w,onClick:e=>{e.stopPropagation(),m||v(!0)}','children:[!schizoAnchor&&(0,t.jsx)("div",{ref:w,onClick:e=>{e.stopPropagation(),m||v(!0)}');
 }
 if(name==='0zdfv25th8u7t.js'){
  source=once(source,'{FastTable:ew}=eS,eF=', '{FastTable:ew}=eS,schizoPopconfirm=e.i(802787),schizoPositionCloseKey='+positionCloseIdentity.toString()+',schizoFindPositionForClose='+findPositionForClose.toString()+',schizoCloseReview='+usePositionCloseReview.toString()+',eF=');
  source=once(source,'eF=({positions:e,columnOptions:n,...i})=>{let r=', 'eF=({positions:e,columnOptions:n,...i})=>{const schizoConfirm=(0,c.useAtomValue)(P.showConfirmationDialogsAtom),{t:schizoTranslate}=(0,d.useTranslation)(),schizoReview=schizoCloseReview(o,e,review=>{if(!(0,eg.accountIsActive)(review.account))return;const live=schizoFindPositionForClose(S.exchangeAccountController.getActiveStores()?.[review.account]?.displayedPositions,review.key,schizoPositionCloseKey);return live&&!(0,ef.getCachedOrFindMarketForAccount)(live.symbol,live.account)?.isReadOnly?live:void 0;},schizoPositionCloseKey,schizoFindPositionForClose);let r=');
  source=once(source,'(0,t.jsx)(ei.ButtonWithConfirm,{size:"small",disabled:i,...{type:"default"},className:ek.default.closeButton', '(0,t.jsx)(en.Button,{size:"small",disabled:i,...{type:"default"},className:ek.default.closeButton');
  source=once(source,'popConfirmProps:{title:"["+n.symbol+"] "+g("trade.button-confirm")},onClick:()=>X(n)', 'onClick:event=>{event.stopPropagation();if(schizoConfirm)schizoReview.open(n,event.currentTarget.getBoundingClientRect(),X);else X(n);}');
  source=once(source,'eC,eP,eS,X])})(r,g,n,l)', 'eC,eP,eS,X,schizoConfirm,schizoReview.open])})(r,g,n,l)');
  source=once(source,'[_]);return h?(', '[_]);return(0,t.jsxs)(t.Fragment,{children:[h?(');
  source=once(source,'reuseSortedOrderWhenStable:!0,...i})};', 'reuseSortedOrderWhenStable:!0,...i}),schizoReview.request&&(0,t.jsx)(schizoPopconfirm.Popconfirm,{anchorRect:schizoReview.request.anchor,title:"["+schizoReview.request.symbol+"] "+schizoTranslate("trade.button-confirm"),onDismiss:schizoReview.cancel,onCancel:schizoReview.cancel,onConfirm:schizoReview.confirm,okText:schizoTranslate("trade.yes"),cancelText:schizoTranslate("trade.no"),children:schizoTranslate("trade.close")},schizoReview.request.serial)]})};');
 }
 if(name==='09fi8b47cjm_-.js')source=once(source,'tX.PostReduceOptions,{disablePost:!0,post:!1,reduce:_','tX.PostReduceOptions,{hidePost:!0,disablePost:!0,post:!1,reduce:_');
 if(name==='2yw5kjqwms00z.js'){
  const ast=parse(source);let component;walk(ast,node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='X'&&source.slice(node.start,node.end).includes('notificationsLocationAtom'))component=node.init;});if(!component)throw Error('Notification preferences changed');
  const keys=[['position','notificationsLocation'],['avoidChat','toastsAvoidChat'],['create','showCreateOrderNotifications'],['fills','showFillNotifications'],['cancel','showCancelOrderNotifications'],['update','showUpdateOrderNotifications'],['banner','showReconnectingBanner'],['sound','soundEnabled'],['volume','soundVolume']].filter(([key])=>community||key!=='avoidChat');
  const hooks=keys.map(([key,atom])=>'const ['+key+',set_'+key+']=(0,a.useAtom)(r.'+atom+'Atom);').join('');
  source=source.slice(0,component.start)+'i.default.memo(({search=""})=>{'+hooks+'return ('+notificationPreferences.toString()+')(t.jsx,t.jsxs,{'+keys.map(([k])=>k).join(',')+'},{'+keys.map(([k])=>k+':set_'+k).join(',')+'},search,'+community+');})'+source.slice(component.end);
 }
 return source;
}
