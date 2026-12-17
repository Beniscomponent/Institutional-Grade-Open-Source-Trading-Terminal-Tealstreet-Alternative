export function workspaceScrollOffset(node){let x=0,y=0;for(let parent=node?.parentElement;parent;parent=parent.parentElement){x+=parent.scrollLeft||0;y+=parent.scrollTop||0;}return{x,y};}
export function workspaceEdgeSpeed(y,top,bottom){const zone=Math.min(72,(bottom-top)/4);if(!(zone>0)||!Number.isFinite(y))return 0;if(y>bottom-zone)return Math.min(24,Math.max(0,(y-bottom+zone)/zone*24));if(y<top+zone)return -Math.min(24,Math.max(0,(top+zone-y)/zone*24));return 0;}

// Only active workspace gestures receive extra scrolling room. Nested module
// tables are not the scroll target, and the temporary room disappears on release.
export function installWorkspaceScrolling(doc=document,win=doc.defaultView){
 let session=null,frame=null,pending=null,cleanupFrame=null;
 const point=(event,id)=>{const touches=event.changedTouches??event.touches;return touches?[...touches].find(p=>id==null||p.identifier===id):event;};
 function cleanup(s){s.grid.style.paddingBottom=s.padding;s.grid.style.boxSizing=s.boxSizing;s.root.style.overflowAnchor=s.anchor;doc.documentElement?.removeAttribute('data-workspace-gesture');}
 function finish(defer=false){
  if(frame!=null)win.cancelAnimationFrame(frame);frame=null;
  if(pending){win.cancelAnimationFrame(cleanupFrame);cleanup(pending);pending=null;cleanupFrame=null;}
  if(!session)return;const s=session;session=null;
  // Mouseup capture runs before the grid's resize-stop handler. Removing its
  // scroll room here can clamp scrollTop and change the final pointer offset.
  // Let the grid commit exactly the displayed geometry before removing it.
  if(defer){pending=s;cleanupFrame=win.requestAnimationFrame(()=>{cleanup(s);pending=null;cleanupFrame=null;});}else cleanup(s);
 }
 const release=()=>finish(true),cancel=()=>finish();
 function replay(s){
  if(s.touch&&win.Touch&&win.TouchEvent){const t=new win.Touch({identifier:s.id,target:s.target,clientX:s.x,clientY:s.y,pageX:s.x+win.scrollX,pageY:s.y+win.scrollY});s.target.dispatchEvent(new win.TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[t],targetTouches:[t],changedTouches:[t]}));}
  else if(!s.touch)doc.dispatchEvent(new win.MouseEvent('mousemove',{bubbles:true,cancelable:true,buttons:1,button:0,clientX:s.x,clientY:s.y,view:win}));
 }
 function tick(time){
  frame=null;const s=session;if(!s)return;
  if(!s.item.isConnected||doc.visibilityState==='hidden'||!(s.item.classList.contains('resizing')||s.item.classList.contains('react-draggable-dragging'))){finish();return;}
  const rect=s.root===doc.scrollingElement?{top:0,bottom:win.innerHeight}:s.root.getBoundingClientRect(),gridRect=s.grid.getBoundingClientRect(),top=Math.max(0,rect.top),bottom=Math.min(win.innerHeight,rect.bottom),dt=Math.max(0,Math.min(32,time-(s.time??time-16)));s.time=time;
  const speed=s.x>=gridRect.left&&s.x<=gridRect.right?workspaceEdgeSpeed(s.y,top,bottom)*dt/16:0;
  if(speed){const before=s.root.scrollTop;s.root.scrollTop+=speed;if(s.root.scrollTop!==before)replay(s);}
  if(session===s)frame=win.requestAnimationFrame(tick);
 }
 function start(event){
  if(event.button!=null&&event.button!==0)return;const target=event.target;if(!target?.closest)return;
  const handle=target.closest('.react-resizable-handle,.draggable'),item=handle?.closest('.react-grid-item'),grid=item?.closest('.react-grid-layout');
  if(!grid||!item||target.closest('button,input,select,textarea,a,[contenteditable=true]'))return;
  const p=point(event);if(!p)return;finish();let root=grid.parentElement;while(root&&root!==doc.scrollingElement&&!/(auto|scroll)/.test(win.getComputedStyle(root).overflowY))root=root.parentElement;root??=doc.scrollingElement;if(!root)return;
  session={grid,item,root,target:handle,x:p.clientX,y:p.clientY,id:p.identifier,touch:event.type==='touchstart',padding:grid.style.paddingBottom,boxSizing:grid.style.boxSizing,anchor:root.style.overflowAnchor};
  doc.documentElement?.setAttribute('data-workspace-gesture','active');grid.style.boxSizing='content-box';grid.style.paddingBottom=Math.max(240,Math.ceil(win.innerHeight*.65))+'px';root.style.overflowAnchor='none';frame=win.requestAnimationFrame(tick);
 }
 function move(event){if(!session)return;if(event.type==='mousemove'&&event.buttons===0){release();return;}const p=point(event,session.id);if(p){session.x=p.clientX;session.y=p.clientY;}}
 const options={capture:true,passive:true};doc.addEventListener('mousedown',start,options);doc.addEventListener('touchstart',start,options);doc.addEventListener('mousemove',move,options);doc.addEventListener('touchmove',move,options);
 for(const event of ['mouseup','touchend','touchcancel','pointercancel'])doc.addEventListener(event,release,true);win.addEventListener('blur',cancel);win.addEventListener('pagehide',cancel);
 return()=>{finish();doc.removeEventListener('mousedown',start,true);doc.removeEventListener('touchstart',start,true);doc.removeEventListener('mousemove',move,true);doc.removeEventListener('touchmove',move,true);for(const event of ['mouseup','touchend','touchcancel','pointercancel'])doc.removeEventListener(event,release,true);win.removeEventListener('blur',cancel);win.removeEventListener('pagehide',cancel);};
}
if(typeof document!=='undefined')installWorkspaceScrolling();
