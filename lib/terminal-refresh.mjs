import path from 'node:path';
import {parse} from '@babel/parser';

export function walk(node,visit){
 if(!node||typeof node!=='object')return;visit(node);
 for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(child=>walk(child,visit));else if(value?.type)walk(value,visit);}
}
const prop=(node,key)=>node?.properties?.find(p=>p.type==='ObjectProperty'&&(p.key.name??p.key.value)===key);
function once(source,before,after,label){if(source.split(before).length!==2)throw Error('Terminal refresh fingerprint changed: '+label);return source.replace(before,after);}
function apply(source,edits){for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);return source;}

// Raw recovered modules remain immutable. Their exact bodies, mounts and styles
// are kept in archive/terminal-controls-tps-2026-10-19/ for restoration.
export function retiredControlEdits(source){
 const ast=parse(source),edits=[];
 for(const [exportName,names]of [['DesktopActivityControl',['w','A']],['ExchangeServerStatusIndicator',['d','A']]]){
  let factory;walk(ast,node=>{if(node.type==='ArrowFunctionExpression'&&node.params[0]?.name==='e'&&node.body.type==='BlockStatement'&&source.slice(node.start,node.end).includes('e.s(["'+exportName+'",')&&(!factory||node.end-node.start<factory.end-factory.start))factory=node;});
  if(!factory)throw Error('Retired control module changed: '+exportName);
  for(const name of names){let target;walk(factory,node=>{if(node.type==='VariableDeclarator'&&node.id?.name===name)target=node.init;});if(!target)throw Error('Retired control binding changed');edits.push({start:target.start,end:target.end,text:'()=>null',feature:exportName,binding:name});}
 }
 return edits;
}

export function retireTps(source,name){
 const ast=parse(source),edits=[];let columns=0;
 walk(ast,node=>{
  if(node.type==='ArrayExpression'&&node.elements.some(e=>prop(e,'key')?.value?.value==='tps')){
   const entries=node.elements.filter(e=>prop(e,'key')?.value?.value!=='tps');columns++;
   edits.push({start:node.start,end:node.end,text:'['+entries.map(e=>source.slice(e.start,e.end)).join(',')+']'});
  }
  if(name==='0_657xkcjlgl4.js'&&node.type==='ObjectExpression'&&prop(node,'tps')){
   const entries=node.properties.filter(p=>(p.key?.name??p.key?.value)!=='tps');
   edits.push({start:node.start,end:node.end,text:'{'+entries.map(p=>source.slice(p.start,p.end)).join(',')+'}'});
  }
 });
 if(columns!==1)throw Error('TPS column registry changed: '+name);
 source=apply(source,edits);
 if(name==='0_657xkcjlgl4.js'){
  source=once(source,'W={column:"tps",order:"descend"}','W={column:"quoteVolume",order:"descend"}','market default sort');
  source=once(source,'new Set(["symbol","tps","last"','new Set(["symbol","last"','market valid sort');
  const cell='(0,t.jsx)("div",{className:`${B.default.numericCell} num`,children:null==(a=r.tps)?"-":a<1?a.toFixed(1):Math.round(a).toString()}),';
  source=once(source,cell,'','market TPS row');
 }else{
  source=once(source,'return t?.column?e:','return t?.column&&t.column!=="tps"?e:','saved screener sort');
  source=once(source,'screener:{column:"tps",asc:!1','screener:{column:"percentage",asc:!1','screener default sort');
 }
 return source;
}

export function retireTpsData(source){
 const ast=parse(source),edits=[];let hook;
 walk(ast,node=>{if(node.type==='ArrayExpression'){const index=node.elements.findIndex(entry=>entry?.value==='useScreenerRows');if(index>=0)hook=node.elements[index+2];}});
 if(hook?.type!=='ArrowFunctionExpression')throw Error('Screener data hook changed');
 walk(hook,node=>{
  if(node.type==='VariableDeclarator'&&node.id?.name==='R'&&source.slice(node.init.start,node.init.end).includes('w.getTpsVersion'))edits.push({start:node.init.start,end:node.init.end,text:'[]'});
  if(node.type==='VariableDeclarator'&&node.id?.name==='z'&&source.slice(node.init.start,node.init.end).includes('trade_count'))edits.push({start:node.init.start,end:node.init.end,text:'new Map()'});
  if(node.type==='ObjectProperty'&&node.key?.name==='rows'&&source.slice(node.value.start,node.value.end).includes('e.tps'))edits.push({start:node.value.start,end:node.value.end,text:'H'});
 });
 if(edits.length!==3)throw Error('TPS data subscription changed');
 return once(apply(source,edits),'&&Object.is(r.tps,e.tps)','', 'TPS row comparison');
}

export function profileAvatar(React,jsx,user){
 const [profile,setProfile]=React.useState(globalThis.__schizoProfile?.current);
 React.useEffect(()=>{const update=event=>setProfile(event.detail);globalThis.addEventListener('schizo-profile',update);globalThis.__schizoProfile?.load().then(setProfile).catch(()=>{});return()=>globalThis.removeEventListener('schizo-profile',update);},[]);
 return user?jsx('span',{className:'schizo-account-avatar',children:profile?.avatarUrl?jsx('img',{src:profile.avatarUrl,alt:'Your profile picture',width:28,height:28}):jsx('svg',{viewBox:'0 0 24 24',width:18,height:18,fill:'none',stroke:'currentColor',strokeWidth:1.6,'aria-hidden':true,children:jsx('path',{d:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2'})})}):null;
}

export function orderFeedback(React,jsx,{account,symbol}){
 const [error,setError]=React.useState('');
 React.useEffect(()=>{let timer;setError('');const update=event=>{if(event.detail?.account!==account||event.detail?.symbol!==symbol)return;globalThis.clearTimeout(timer);setError(event.detail.message);timer=globalThis.setTimeout(()=>setError(''),8000);};globalThis.addEventListener('schizo-order-error',update);return()=>{globalThis.clearTimeout(timer);globalThis.removeEventListener('schizo-order-error',update);};},[account,symbol]);
 return error?jsx('div',{className:'schizo-order-feedback',role:'alert',children:[jsx('div',{children:[jsx('strong',{children:'Order error'}),jsx('span',{children:error})]}),jsx('button',{type:'button','aria-label':'Dismiss order error',onClick:()=>setError(''),children:'×'})]}):null;
}

export function patchTerminalRefresh(source,filename){
 const name=path.basename(filename);
 if(name==='119yjbhsexkym.js'){
  source=once(source,'!e&&(0,t.jsx)(x.ExchangeServerStatusIndicator,{})','!e&&(0,t.jsx)("button",{type:"button",className:"schizo-download-control",title:"Download app","aria-label":"Download app","aria-haspopup":"dialog",onClick:()=>globalThis.__schizoDownloads?.open(),children:(0,t.jsx)("svg",{width:15,height:15,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.6,"aria-hidden":true,children:(0,t.jsx)("path",{d:"M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"})})})','hosted server mount');
  const activity='(0,t.jsx)(k.DesktopActivityControl,{})';if(source.split(activity).length!==3)throw Error('Desktop activity mounts changed');source=source.replaceAll(activity,'null');
  const menu='{label:J("trade.sign-out"),key:"signout"';
  if(source.split(menu).length!==3)throw Error('Account profile menus changed');
  source=source.replaceAll(menu,'{label:"Profile picture",key:"profile-picture",onClick:()=>globalThis.__schizoProfile?.open()},{label:J("trade.sign-out"),key:"signout"');
  const orderView='ey({id:"openOrders.view",title:"Open orders view",keywords:["orders tab","stops"],opens:{module:"openOrders"}},eH.openOrdersActiveTabAtom,{all:eJ.OpenOrdersTab.AllOrdersCombined,active:eJ.OpenOrdersTab.AllActiveOrders,stops:eJ.OpenOrdersTab.AllStopOrders,market:eJ.OpenOrdersTab.ActiveMarketAllOrders,"market-active":eJ.OpenOrdersTab.ActiveMarketActiveOrders,"market-stops":eJ.OpenOrdersTab.ActiveMarketStopOrders}),';
  source=once(source,orderView,'','retire open-order view command');
 }
 if(name==='2mfixh3m_1tdr.js')source=apply(source,retiredControlEdits(source));
 if(['0_657xkcjlgl4.js','1g_5ldqdq8pl1.js'].includes(name))source=retireTps(source,name);
 if(name==='0nc6sq6y1nyhe.js')source=retireTpsData(source);
 if(name==='0m4whmht3r2cp.js'){
  source=once(source,'style:F?m:f','style:F&&S!=="openpositions"?m:f','empty positions viewport');
  source=once(source,'ref:d,style:{height:"100%",width:"100%"},children:o||s?','ref:d,"data-schizo-table":e.id,style:{height:"100%",width:"100%"},children:o||s?','table scope');
 }
 if(name==='0zdfv25th8u7t.js'){
  const oldIcon='(0,t.jsx)(s.FontAwesomeIcon,{icon:V.faThunderstorm})';
  if(source.split(oldIcon).length!==7)throw Error('Position action icon fingerprint changed');
  source=source.replaceAll(oldIcon,'(0,t.jsxs)("svg",{className:"schizo-position-action-icon",viewBox:"0 0 24 24",width:14,height:14,fill:"none",stroke:"currentColor",strokeWidth:1.6,"aria-hidden":true,children:[(0,t.jsx)("path",{d:"M4 7h4m3 0h9M4 17h9m3 0h4"}),(0,t.jsx)("rect",{x:8,y:4,width:3,height:6,rx:1}),(0,t.jsx)("rect",{x:13,y:14,width:3,height:6,rx:1})]})');
  source=source.replace(/className:ek\.default\.(quickActionButton(?:WithMargin|Wide|Single)?),/g,'className:ek.default.$1,title:"Position actions","aria-label":"Position actions",');
  for(const [key,kind,label] of [['breakevenAllButton','protect','Set break-even stops for all positions'],['breakevenButton','protect','Set a break-even stop'],['closeAllButton','close','Close all positions'],['closeButton','close','Close position']]){
   source=once(source,'className:ek.default.'+key+',','className:ek.default.'+key+'+" schizo-position-action schizo-position-action--'+kind+'",title:'+JSON.stringify(label)+',"aria-label":'+JSON.stringify(label)+',','position action '+key);
  }
  source=once(source,'children:"BE ALL"','children:"Break even all"','bulk break-even label');
  source=once(source,'children:"BE"','children:"Break even"','break-even label');
  source=once(source,'key:"actions",width:e?280:200','key:"actions",width:e?280:212','position actions spacing');
 }
 if(name==='09fi8b47cjm_-.js'){
  source=once(source,'className:e9.default.container,children:[(0,n.jsx)(J,','className:e9.default.container+" schizo-order-actions",role:"group","aria-label":"Order actions",children:[(0,n.jsx)(J,','order actions group');
  for(const [id,kind,label] of [['close-buys-button','side','"Cancel buy orders for "+l'],['close-sells-button','side','"Cancel sell orders for "+l'],['close-all-orders-button','all','"Cancel all open orders across accounts"'],['close-by-symbol-dropdown','symbol','"Cancel orders by symbol"']]){
   source=once(source,'"data-testid":"'+id+'",className:e9.default.closeAction,','"data-testid":"'+id+'",className:e9.default.closeAction+" schizo-order-cancel schizo-order-cancel--'+kind+'",title:'+label+',"aria-label":'+label+',','order toolbar '+id);
  }
  source=once(source,'a("trade.close-all-orders-button","ALL Orders")','a("trade.cancel-all-orders-label","Cancel all")','cancel all toolbar label');
  source=once(source,',(0,n.jsxs)("button",{type:"button","data-testid":"close-all-orders-button"',',e!==c.openOrdersCurrencyTypeAtom&&(0,n.jsxs)("button",{type:"button","data-testid":"close-all-orders-button"','keep bulk cancel in Open Orders table only');
  for(const actions of ['tt','tu','tp']){
   source=once(source,'children:[(0,n.jsx)(to,{counts:e}),(0,n.jsx)('+actions+',{symbolsWithOrders:t})]','children:(0,n.jsx)('+actions+',{symbolsWithOrders:t})','remove order view selector '+actions);
  }
  for(const [header,actions] of [['tm','tu'],['th','tp']]){
   source=once(source,'let '+header+'=(0,i.memo)(()=>{let e=(0,eJ.useSyncedSelector)(()=>ts(),1,[],td),t=(0,i.useMemo)(()=>Object.keys(e.allOrdersBySymbol).sort(),[e.allOrdersBySymbol]);','let '+header+'=(0,i.memo)(()=>{','remove unused order counter '+header);
   source=once(source,'children:(0,n.jsx)('+actions+',{symbolsWithOrders:t})','children:(0,n.jsx)('+actions+',{symbolsWithOrders:[]})','simplify order toolbar '+actions);
  }
  source=once(source,'"data-testid":"market-dropdown-popover",children:','"data-testid":"market-dropdown-popover","aria-label":"Select market: "+x,"aria-haspopup":"dialog","aria-expanded":c,children:','market trigger');
  source=once(source,'j?.isSpot&&j?.prettySymbol||x,(0,t.jsx)(f.MarketMarginTag,{market:j})','(0,t.jsxs)("span",{className:"schizo-market-copy",children:[(0,t.jsx)("span",{className:"schizo-market-symbol",children:j?.isSpot&&j?.prettySymbol||x}),(0,t.jsx)("span",{className:"schizo-market-exchange",children:w==="bybitdemo"&&globalThis.__schizoTerminalDeveloperFeatures?.bybitDemoMarketLabel===true?"bybit":w})]}),(0,t.jsx)(f.MarketMarginTag,{market:j}),(0,t.jsx)("svg",{className:"schizo-market-chevron",viewBox:"0 0 16 16",width:12,height:12,fill:"none",stroke:"currentColor",strokeWidth:1.5,"aria-hidden":true,children:(0,t.jsx)("path",{d:"m4 6 4 4 4-4"})})','market content');
  const ast=parse(source),edits=[];walk(ast,node=>{if(node.type==='CallExpression'&&node.callee?.property?.name==='s'&&node.arguments[0]?.type==='ArrayExpression'&&node.arguments[0].elements[0]?.value==='UserIcon'){
   const fn=node.arguments[0].elements[2];if(fn.type!=='FunctionExpression')throw Error('User avatar changed');edits.push({start:fn.start,end:fn.end,text:'function(){let{user:e}=(0,l.useUser)();return ('+profileAvatar.toString()+')(a,t.jsx,e)}'});
  }});if(edits.length!==1)throw Error('User avatar export changed');source=apply(source,edits);
 }
 if(name==='2eo21fg8cmytx.js'){
  // Keep cancellation, confirmation, locking and pending-state handlers intact.
  source=once(source,'let a=(0,i.useAtomValue)(b.openOrdersActiveTabAtom)||h.OpenOrdersTab.AllOrdersCombined,n=(0,r.useMemo)(()=>f[a]||f[h.OpenOrdersTab.AllOrdersCombined],[a]);return(0,t.jsx)(G,{memoizedOrders:e,filter:n})','return(0,t.jsx)(G,{memoizedOrders:e,filter:f[h.OpenOrdersTab.AllOrdersCombined]})','show all open orders after retiring the selector');
  source=once(source,'className:M.default.cancelButton,onClick:','type:"button",className:M.default.cancelButton+" schizo-order-cancel schizo-order-cancel--row",title:"Cancel "+e.symbol+" order","aria-label":"Cancel "+e.symbol+" order",onClick:','cancel order row');
  source=once(source,'children:s("trade.close")','children:s("trade.cancel-order-label","Cancel")','cancel order row label');
  source=once(source,'"data-testid":"cancel-all-orders-table-button",style:','type:"button","data-testid":"cancel-all-orders-table-button",className:"schizo-order-cancel schizo-order-cancel--all schizo-order-cancel--row",title:"Cancel all orders in this table","aria-label":"Cancel all orders in this table",style:','cancel orders table header');
  source=once(source,'children:a("trade.close-all")','children:a("trade.cancel-all-orders-label","Cancel all")','cancel orders table label');
 }
 if(name==='02yy15781u2_s.js'){
  source=once(source,'let tV=(0,r.memo)(({height:e,width:t,tabId:p})=>','const SchizoOrderFeedback=props=>('+orderFeedback.toString()+')(r,i.jsx,props);let tV=(0,r.memo)(({height:e,width:t,tabId:p})=>','order feedback component');
  source=once(source,'className:tE.default.placeOrderWrapper,style:{"--po-scale":P},children:[','className:tE.default.placeOrderWrapper,style:{"--po-scale":P},children:[(0,i.jsx)(SchizoOrderFeedback,{account:f,symbol:b}),','order feedback mount');
  // Presentation only: preserve recovered validation and every order callback.
  source=once(source,'className:`place-order-container ${tE.default.placeOrderContainer}`','className:`place-order-container schizo-order-form ${tE.default.placeOrderContainer}`','order form scope');
  source=once(source,'className:(0,ei.default)("order-button",l===L.OrderSide.Buy?es.default.buyButton:es.default.sellButton,a)','"data-order-side":l===L.OrderSide.Buy?"buy":"sell",className:(0,ei.default)("order-button schizo-order-submit",l===L.OrderSide.Buy?es.default.buyButton:es.default.sellButton,a)','order actions');
  const ast=parse(source),edits=[];let forms=0;
  for(const id of ['ep','e_','tg','ty','tk','tL','F']){
   let component;walk(ast,node=>{if(node.type==='VariableDeclarator'&&node.id?.name===id&&node.init&&/displayName/.test(source.slice(node.end,node.end+100)))component=node.init;});
   // Several declarations share one statement; identify by their distinctive form state.
   if(!component)walk(ast,node=>{if(node.type==='VariableDeclarator'&&node.id?.name===id&&node.init?.type==='CallExpression'&&source.slice(node.init.start,node.init.end).includes('default.container'))component=node.init;});
   if(!component)throw Error('Order presentation component changed: '+id);
   walk(component,node=>{if(node.type!=='ObjectProperty'||node.key?.name!=='className')return;const value=source.slice(node.value.start,node.value.end),card=/\.default\.column(?:Narrow)?\b/.test(value);if(card||/\.default\.(?:container|regularContainer|scaledContainer|singleColumn)\b/.test(value)){
    edits.push({start:node.value.start,end:node.value.end,text:'('+value+')+" '+(card?'schizo-order-card':'schizo-order-layout')+'"'});forms++;
   }});
  }
  if(forms<20)throw Error('Order form layouts changed');source=apply(source,edits);
 }
 return source;
}
