import path from 'node:path';
import {parse} from '@babel/parser';

export function suppressTradingKey(event){
 const target=event?.target;
 return !!(event?.repeat||event?.isComposing||event?.keyCode===229||target?.isContentEditable||target?.closest?.('input,textarea,select,[role="textbox"],[role="combobox"],[contenteditable="true"],[data-command-bar]'));
}

export function hasVisibleAppModal(view){
 return Array.from(view?.document?.querySelectorAll('[role="dialog"],[aria-modal="true"],.ant-modal-content,.ant-drawer-content')??[]).some(element=>element.checkVisibility?.()??!!element.getClientRects?.().length);
}

export function bindHotkeyRelease(view,_down,_up,release){
 const visibility=()=>{if(view.document?.visibilityState!=='visible')release();};
 view.addEventListener('blur',release);view.addEventListener('pagehide',release);view.document?.addEventListener('visibilitychange',visibility);
 return()=>{view.removeEventListener('blur',release);view.removeEventListener('pagehide',release);view.document?.removeEventListener('visibilitychange',visibility);release();};
}

export function resolveGlobalShortcut(mappings,custom,name,fallback){
 const value=entry=>typeof entry==='string'?entry:entry?.key??'';
 if(Object.prototype.hasOwnProperty.call(mappings,name))return value(mappings[name]);
 return [...Object.values(mappings).map(value),...custom.map(item=>item.key)].includes(fallback)?'':fallback;
}

export function blocksBybitSpotShortcut(key,mappings,market,exchange){
 return !!market?.isSpot&&String(exchange?.name).startsWith('bybit')&&['clickToStop','clickToTP','placeScaledOrder','flattenPositions','marketCloseActivePosition','limitCloseActivePosition','chaseCloseActivePosition','toggleReduce','chaseBid','chaseAsk'].some(name=>mappings[name]&&mappings[name]===key);
}

const walk=(n,visit)=>{if(!n||typeof n!=='object')return;visit(n);for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>walk(x,visit));else if(v?.type)walk(v,visit);};

export function patchHotkeyRouting(source,filename){
 const file=path.basename(filename),edits=[];
 if(['2lzmp_panoa4k.js','119yjbhsexkym.js','3mudz806o3ejp.js'].includes(file)){
  // The recovered modal/overlay utility module is absent from the captured
  // catalogue. Supply its used interfaces without importing that missing ID.
  let imports=0;
  walk(parse(source),n=>{if(n.type==='VariableDeclarator'&&n.init?.type==='CallExpression'&&n.init.callee.property?.name==='i'&&n.init.arguments[0]?.value===246225){imports++;edits.push({start:n.init.start,end:n.init.end,text:'({hasVisibleAppModal:('+hasVisibleAppModal.toString()+'),bindDesktopOverlayHotkeys:('+bindHotkeyRelease.toString()+')})'});}});
  if(imports!==1)throw Error('Hotkey utility import changed: '+file);
 }
 if(file==='2lzmp_panoa4k.js'){
  let keyboard=0,click=0,mappings=0;
  walk(parse(source),n=>{
   if(n.type==='VariableDeclarator'&&n.id.name==='ek'&&n.init?.type==='CallExpression'){
    const fn=n.init.arguments[0];if(fn?.type!=='ArrowFunctionExpression')return;keyboard++;
    let body=source.slice(fn.body.start+1,fn.body.end-1);
    const marker='let i=(0,M.formatHotkeyFromEvent)(e);';if(body.split(marker).length!==2)throw Error('Hotkey dispatch changed');
    body=body.replace(marker,marker+'if(!i||!Object.values(em).includes(i))return;e.preventDefault?.();');
    const account='let{activeAccount:n,activeSymbol:s,dynamicHotkeys:u,getHotkeyValue:f}=ey.current;';
    if(body.split(account).length!==2)throw Error('Hotkey account routing changed');
    body=body.replace(account,account+'if(('+blocksBybitSpotShortcut.toString()+')(i,em,D(s,n),O.exchangeAccountController.getExchange(n))){(0,S.errorToast)("This shortcut is unavailable for Bybit Spot. Use a fully funded Limit or Market order.");return;}');
    body=body.replace(';(0,$.createMarketOrder)(s,n,e)',';await (0,$.createMarketOrder)(s,n,e)').replaceAll(';(0,E.chaseOrder)(',';await (0,E.chaseOrder)(').replace('r?r():(console.warn(`No handler found for dynamic custom hotkey','r?await r():(console.warn(`No handler found for dynamic custom hotkey');
    edits.push({start:fn.body.start,end:fn.body.end,text:'{if(('+suppressTradingKey.toString()+')(e))return;try{'+body+'}catch(error){(0,S.errorToast)(String(error?.message||"Hotkey action could not finish."));}}'});
   }
   if(n.type==='VariableDeclarator'&&n.id.name==='ev'&&n.init?.type==='CallExpression'){
    const fn=n.init.arguments[0];if(fn?.type!=='ArrowFunctionExpression'||!source.slice(fn.start,fn.end).includes('onPriceClick')&&!source.slice(fn.start,fn.end).includes('clickToBuy'))return;click++;
    edits.push({start:fn.body.start+1,end:fn.body.start+1,text:'if(!Number.isFinite(e)||e<=0)return false;'});
    const text=source.slice(fn.body.start,fn.body.end),marker='let s=i?.trigger??"left-click";',at=text.indexOf(marker);if(at<0)throw Error('Clicked-price spot routing changed');edits.push({start:fn.body.start+at,end:fn.body.start+at,text:'if(el.current.some(key=>('+blocksBybitSpotShortcut.toString()+')(key,em,n,O.exchangeAccountController.getExchange(o)))){(0,S.errorToast)("This shortcut is unavailable for Bybit Spot. Use a fully funded Limit or Market order.");return false;}'});
   }
  });
  const lifecycle='let e=j===window?(0,g.bindDesktopOverlayHotkeys)(window,eg,eS,eh):void 0';const lifecycleAt=source.indexOf(lifecycle);if(lifecycleAt<0)throw Error('Hotkey release lifecycle changed');edits.push({start:lifecycleAt,end:lifecycleAt+lifecycle.length,text:'let e=(0,g.bindDesktopOverlayHotkeys)(j.document?j:j.ownerDocument?.defaultView??window,eg,eS,eh)'});
  const marker='.filter(([,e])=>e)),r=Object.fromEntries(ec.filter';const at=source.indexOf(marker);if(at<0||source.indexOf(marker,at+1)>=0)throw Error('Hotkey mapping filter changed');mappings++;
  edits.push({start:at,end:at+marker.length,text:'.filter(([name,key])=>key&&name!=="modifySingleScaledOrder")),r=Object.fromEntries(ec.filter'});
  if(keyboard!==1||click!==1||mappings!==1)throw Error('Hotkey handlers changed');
 }
 if(file==='3mudz806o3ejp.js'){const marker='mappings:l.get(u.hotkeyMappingsAtom)';const at=source.indexOf(marker);if(at<0||source.indexOf(marker,at+1)>=0)throw Error('Chart hotkey mappings changed');edits.push({start:at,end:at+marker.length,text:'mappings:Object.fromEntries(Object.entries(l.get(u.hotkeyMappingsAtom)).filter(([key])=>key!=="modifySingleScaledOrder"))'});}
 if(file==='07g5akvn5rzv9.js'){
  let inactive=0,conflicts=0;walk(parse(source),n=>{
   if(n.type==='ObjectProperty'&&n.key?.name==='modifySingleScaledOrder'){inactive++;edits.push({start:n.start,end:n.end,text:'...{}'});}
   if(n.type==='ObjectProperty'&&n.value?.type==='ObjectExpression'){
    const copy={cancelAll:{label:'Cancel Account Orders',description:'Cancel cancellable orders across all markets for the focused account.'},flattenPositions:{description:'Close the focused account’s open futures positions with reduce-only market orders.'},focusCommandBar:{description:'Focus the command bar in the header. Set a binding to enable this shortcut; it can work while trading hotkeys are off.'},toggleActivityPanel:{description:'Show or hide the activity panel when the command bar is enabled. Set a binding to enable this shortcut.'}}[n.key?.name];
    if(copy)for(const[key,text]of Object.entries(copy)){const property=n.value.properties.find(p=>p.key?.name===key);if(!property)throw Error('Hotkey description changed');edits.push({start:property.value.start,end:property.value.end,text:JSON.stringify(text)});}
   }
   if(n.type==='VariableDeclarator'&&n.id.name==='C'&&n.init?.arguments?.[0]?.type==='ArrowFunctionExpression'){
    const fn=n.init.arguments[0],text=source.slice(fn.start,fn.end);if(!text.includes('i.split("_")')||!text.includes('onFieldsChange')&&!text.includes('updateSingleHotkeyAtom')&&!text.includes('setField'))return;
    conflicts++;edits.push({start:fn.start,end:fn.end,text:text.replaceAll('.includes("_")','.startsWith("key_")').replace('let[e,t]=i.split("_")','let e="key",t=i.slice(4)').replace('let[,e]=t.split("_")','let e=t.slice(4)')});
   }
  });if(inactive!==1||conflicts!==1)throw Error('Hotkey catalogue or conflict handler changed');
 }
 if(file==='0u3e00kzdzoph.js'){
  let globalKey=0,resolver=0;walk(parse(source),n=>{
   if(n.type==='VariableDeclarator'&&n.id.name==='s'&&n.init?.type==='ArrowFunctionExpression'&&source.slice(n.start,n.end).includes('get(r.hotkeyMappingsAtom)')){resolver++;edits.push({start:n.init.start,end:n.init.end,text:'(name,fallback)=>('+resolveGlobalShortcut.toString()+')((0,t.getDefaultStore)().get(r.hotkeyMappingsAtom)??{},(0,t.getDefaultStore)().get(a.dynamicCustomHotkeysAtom)??[],name,fallback)'});}
   if(n.type!=='CallExpression'||n.callee.property?.name!=='s'||n.arguments[0]?.type!=='ArrayExpression')return;const a=n.arguments[0].elements;for(let i=0;i<a.length;i++)if(a[i]?.value==='isGlobalKey'){const fn=a[i+2];globalKey++;edits.push({start:fn.body.start+1,end:fn.body.start+1,text:'if(('+suppressTradingKey.toString()+')(e))return false;'});}
  });if(globalKey!==1||resolver!==1)throw Error('Global navigation hotkey changed');
 }
 for(const e of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,e.start)+e.text+source.slice(e.end);return source;
}
