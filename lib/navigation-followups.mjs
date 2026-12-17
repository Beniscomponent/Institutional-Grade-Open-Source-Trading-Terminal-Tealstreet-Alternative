import path from 'node:path';import {parse} from '@babel/parser';
export function themeTriggerEvent(event,anchor,source){
 const native=event?.event??event;if(native?.target?.closest?.('[data-schizo-theme-trigger]'))return true;
 const x=Number(native?.clientX)+(source?.scrollX??0),y=Number(native?.clientY)+(source?.scrollY??0);
 return !!anchor&&Number.isFinite(x)&&Number.isFinite(y)&&x>=anchor.left&&x<=anchor.right&&y>=anchor.top&&y<=anchor.bottom;
}
export function selectOrDeactivateConnection(account,focused,select,deactivate){
 return account.active&&account.name===focused?deactivate(account.name):select(account.name);
}
export function patchNavigationFollowups(source,filename){
 const name=path.basename(filename),once=(from,to)=>{if(source.split(from).length!==2)throw Error('Navigation fingerprint changed: '+from.slice(0,65));source=source.replace(from,to);};
 if(name==='02yy15781u2_s.js'){
  let banner;const walk=n=>{if(!n||typeof n!=='object')return;if(n.type==='VariableDeclarator'&&n.id.name==='k'&&n.init&&source.slice(n.init.start,n.init.end).includes('builderForUi'))banner=n.init;for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);};walk(parse(source));if(!banner)throw Error('Builder fee banner changed');source=source.slice(0,banner.start)+'()=>null'+source.slice(banner.end);
 }
 if(name==='09fi8b47cjm_-.js'){
  once('title:l("trade.theme-settings"),children:', '"data-schizo-theme-trigger":true,title:l("trade.theme-settings"),children:');
  const changes=[];const walk=n=>{if(!n||typeof n!=='object')return;if(n.type==='CallExpression'&&n.arguments[1]?.type==='ObjectExpression'&&n.arguments[1].properties.some(p=>p.key?.name==='className'&&p.value?.value==='account-close-btn'))changes.push({start:n.start,end:n.end});for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);};walk(parse(source));if(changes.length!==2)throw Error('Account close buttons changed');for(const c of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,c.start)+'null'+source.slice(c.end);
  once('onClick:()=>{e.active&&n?en(e.name):eo(e.name)}','onClick:()=>{('+selectOrDeactivateConnection.toString()+')(e,V??X,eo,en)}');
  once('let a=e=>{let t=e.name===X&&e.active;e.active&&t?en(e.name):eo(e.name),es(!1,!0)}','let a=e=>{('+selectOrDeactivateConnection.toString()+')(e,V??X,eo,en),es(!1,!0)}');
 }
 if(name==='2e4g9nd-qmsgr.js'){
  once('s=()=>{S.current||a()}', 's=event=>{S.current||('+themeTriggerEvent.toString()+')(event,n,T.sourceWindow)||a()}');
  once('"pointerdown"!==e.type||(0,f.isOverlayEventInside)(e,_.surfaceId)||a()', '"pointerdown"!==e.type||(0,f.isOverlayEventInside)(e,_.surfaceId)||('+themeTriggerEvent.toString()+')(e,n,C.sourceWindow)||a()');
 }
 return source;
}
