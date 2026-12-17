import path from 'node:path';
import {parse} from '@babel/parser';
import {workspaceScrollOffset} from '../public/workspace-scroll.mjs';

export function workspaceCompact(layout){
 // Keep each column and panel size; only remove unused vertical space.
 const next=layout.map(panel=>({...panel})),fixed=panel=>panel.static||panel.isDraggable===false;
 const collides=(a,b)=>a.i!==b.i&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const placed=next.filter(fixed);
 for(const panel of [...next].sort((a,b)=>a.y-b.y||a.x-b.x)){
  if(fixed(panel))continue;
  panel.y=0;
  let obstacles;
  while((obstacles=placed.filter(other=>collides(panel,other))).length)panel.y=Math.max(...obstacles.map(other=>other.y+other.h));
  placed.push(panel);
 }
 return next;
}

export function workspaceDrop(original,layout,item,context,event,compact=workspaceCompact){
 // A move is a translation, never an implicit resize or a split operation.
 // Always return a placement so the recovered auto-fit path cannot run later.
 const current=layout.find(p=>p.i===item.i);if(!current)return null;
 const unchanged=()=>({...current,__schizoLayout:layout.map(p=>({...p}))});
 if(current.static||current.isDraggable===false)return unchanged();
 const {pointer,cols}=context;if(!Number.isFinite(cols)||current.w>cols)return unchanged();
 const collides=(a,b)=>a.i!==b.i&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const targets=!event?.altKey&&pointer&&Number.isFinite(pointer.x)&&Number.isFinite(pointer.y)?layout.filter(p=>p.i!==item.i&&pointer.x>=p.x&&pointer.x<=p.x+p.w&&pointer.y>=p.y&&pointer.y<=p.y+p.h).flatMap(p=>[
  {target:p,side:'top',distance:(pointer.y-p.y)/p.h},{target:p,side:'bottom',distance:(p.y+p.h-pointer.y)/p.h},
  {target:p,side:'left',distance:(pointer.x-p.x)/p.w},{target:p,side:'right',distance:(p.x+p.w-pointer.x)/p.w}
 ]).filter(t=>t.distance<=.22).sort((a,b)=>a.distance-b.distance):[];
 const placements=targets.map(({target,side})=>({x:side==='left'?target.x-current.w:side==='right'?target.x+target.w:Math.min(target.x,cols-current.w),y:side==='bottom'?target.y+target.h:target.y}));
 placements.push({x:Math.max(0,Math.min(cols-current.w,Math.round(item.x))),y:Math.max(0,Math.round(item.y))});
 for(const placement of placements){
  if(!Number.isFinite(placement.x)||!Number.isFinite(placement.y)||placement.x<0||placement.x+current.w>cols)continue;
  const others=layout.filter(p=>p.i!==item.i).map(p=>({...p})).sort((a,b)=>a.y-b.y||a.x-b.x);
  const dropped={...current,...placement},queue=[dropped];let valid=true,steps=0;
  while(queue.length&&valid&&steps++<=layout.length*layout.length+1){const moved=queue.shift();for(const other of others)if(collides(moved,other)){if(other.static){valid=false;break;}other.y=moved.y+moved.h;queue.push(other);}}
  if(!valid||queue.length)continue;
  const next=layout.map(p=>p.i===item.i?dropped:others.find(v=>v.i===p.i));
  if(next.some(p=>p.x<0||p.y<0||p.x+p.w>cols||next.some(q=>collides(p,q))))continue;
  const packed=compact(next);
  return {...packed.find(panel=>panel.i===item.i),__schizoLayout:packed};
 }
 return unchanged();
}

const replace=(source,from,to)=>{if(source.split(from).length!==2)throw Error('Workspace drop fingerprint changed: '+from.slice(0,90));return source.replace(from,to);};
export function workspaceResize(original,layout,item,context,place=workspaceDrop){
 const fallback=()=> (context.currentLayout??layout).map(p=>({...p}));
 const current=layout.find(p=>p.i===item.i);if(!current||current.static||current.isResizable===false)return fallback();
 const resized={...current,x:item.x,y:item.y,w:item.w,h:item.h};
 if(![resized.x,resized.y,resized.w,resized.h,context.cols].every(Number.isFinite)||resized.x<0||resized.y<0||resized.x+resized.w>context.cols||resized.w<(current.minW??1)||resized.h<(current.minH??1)||resized.w>(current.maxW??Infinity)||resized.h>(current.maxH??Infinity))return fallback();
 const result=place(original,layout.map(p=>p.i===item.i?resized:p),resized,{cols:context.cols},{altKey:true})?.__schizoLayout;
 if(!result||result.some(a=>result.some(b=>a.i!==b.i&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y)))return fallback();
 return result.map(p=>({...p}));
}
export function patchWorkspaceLayout(source,filename){
 const name=path.basename(filename);
 if(name==='0vkb9lnqm1e6j.js'){
  source=replace(source,'e?e.focus():R.current&&R.current.focus()','e?e.focus({preventScroll:!0}):R.current&&R.current.focus({preventScroll:!0})');
 }
 if(name==='1h4j5r5nc5nxu.js'){
  source=replace(source,'compactType:null,preventCollision:!0','compactType:"vertical",preventCollision:!0');
  source=replace(source,'j=(0,r.useCallback)(()=>{B(!1)},[B]),F=(0,r.useCallback)(()=>{B(!0)},[B])','j=(0,r.useCallback)(()=>{eN.throttleScrollToModule.cancel();B(!1)},[B]),F=(0,r.useCallback)(()=>{eN.throttleScrollToModule.cancel();B(!0)},[B])');
 }
 if(name==='09fi8b47cjm_-.js'){
  source=replace(source,'let t=G(e);if(t){t.focus();break}','let t=G(e);if(t){t.focus({preventScroll:!0});break}');
 }
 if(name==='3sorjbyjjo41_.js'){
  const ast=parse(source);let target,resize;
  const walk=n=>{if(!n||typeof n!=='object')return;if(n.type==='CallExpression'&&n.callee.property?.name==='s'&&n.arguments[0]?.type==='ArrayExpression'){const values=n.arguments[0].elements,i=values.findIndex(v=>v?.value==='getDragSnap');if(i>=0)target=values[i+2];}for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);}};walk(ast);
  if(!target||target.type!=='ArrowFunctionExpression')throw Error('Workspace snap export changed');
  const find=n=>{if(!n||typeof n!=='object')return;if(n.type==='CallExpression'&&n.callee.property?.name==='s'&&n.arguments[0]?.type==='ArrayExpression'){const a=n.arguments[0].elements,i=a.findIndex(v=>v?.value==='getResizeLayout');if(i>=0)resize=a[i+2];}for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(find);else if(v?.type)find(v);}};find(ast);
  if(resize?.type!=='ArrowFunctionExpression')throw Error('Workspace resize export changed');
  const drop='(original,layout,item,context,event)=>('+workspaceDrop.toString()+')(original,layout,item,context,event,('+workspaceCompact.toString()+'))';
  const edits=[[target,'(layout,item,context,event)=>('+drop+')('+source.slice(target.start,target.end)+',layout,item,context,event)'],[resize,'(layout,item,context)=>('+workspaceResize.toString()+')('+source.slice(resize.start,resize.end)+',layout,item,context,('+drop+'))']];
  for(const [node,text]of edits.sort((a,b)=>b[0].start-a[0].start))source=source.slice(0,node.start)+text+source.slice(node.end);return source;
 }
 if(name==='10ed_nk0afagl.js'){
  source=replace(source,'params:this.getPositionParams()});let l=this.layoutResizeStart','params:this.getPositionParams(),scroll:('+workspaceScrollOffset.toString()+')(e)});let l=this.layoutResizeStart');
  source=replace(source,'let u=(s.clientX-l.x)/l.scale,c=(s.clientY-l.y)/l.scale,','let schizoScroll=('+workspaceScrollOffset.toString()+')(e),u=(s.clientX-l.x)/l.scale+schizoScroll.x-l.scroll.x,c=(s.clientY-l.y)/l.scale+schizoScroll.y-l.scroll.y,');
  source=replace(source,'let e=(0,r(56).cloneLayout)(this.dragStartLayout),n={...p,placeholder:!0};','let e=(0,r(56).cloneLayout)(p.__schizoLayout??this.dragStartLayout),{__schizoLayout,...schizoPlacement}=p,n={...schizoPlacement,placeholder:!0};');
  source=replace(source,'let e=(0,r(56).cloneLayout)(this.dragStartLayout).map(e=>e.i===t?{...p}:e);','let {__schizoLayout,...schizoPlacement}=p,e=(0,r(56).cloneLayout)(__schizoLayout??this.dragStartLayout).map(e=>e.i===t?{...schizoPlacement}:e);');
 }
 return source;
}
