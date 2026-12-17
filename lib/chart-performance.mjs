import path from 'node:path';

// Crosshair movement is canvas state, not a reason to reconcile the complete
// Depth Chart React tree. Keep the same Jotai provider store and native painter.
export function bindDepthCrosshair(store,atom,state,symbol,paint,env=globalThis){
 let disposed=false,frame=null;
 const update=()=>{
  if(disposed)return;const crosshair=store.get(atom),price=crosshair?.symbol===symbol&&Number.isFinite(crosshair.price)&&crosshair.price>0?crosshair.price:null;
  if(state.current.crosshairPrice===price)return;state.current.crosshairPrice=price;
  if(frame===null)frame=env.requestAnimationFrame(()=>{frame=null;if(!disposed)paint();});
 };
 const off=store.sub(atom,update);update();
 return()=>{disposed=true;off();if(frame!==null)env.cancelAnimationFrame(frame);frame=null;};
}

// A chart snapshot can serialize drawings, settings and encrypted device state.
// Coalesce dirty notices and run the existing saver after the current gesture.
export function bindGestureAwareChartSave(widget,save,env=globalThis){
 let active=false,pending=false,disposed=false,job=null,idle=false;
 const cancel=()=>{if(job!==null){if(idle)env.cancelIdleCallback(job);else env.clearTimeout(job);job=null;}};
 const flush=()=>{job=null;if(disposed||active||!pending)return;pending=false;save();};
 const schedule=()=>{if(disposed||active||!pending||job!==null)return;idle=typeof env.requestIdleCallback==='function'&&typeof env.cancelIdleCallback==='function';job=idle?env.requestIdleCallback(flush,{timeout:1500}):env.setTimeout(flush,150);};
 const down=()=>{active=true;cancel();},up=()=>{active=false;schedule();},dirty=()=>{pending=true;schedule();},finish=()=>{active=false;cancel();flush();};
 widget.subscribe('mouse_down',down);widget.subscribe('mouse_up',up);widget.subscribe('onAutoSaveNeeded',dirty);
 env.addEventListener?.('pointerup',up,true);env.addEventListener?.('blur',up);env.addEventListener?.('pagehide',finish);
 const remove=widget.remove;
 const dispose=()=>{if(disposed)return;finish();disposed=true;for(const [name,fn]of [['mouse_down',down],['mouse_up',up],['onAutoSaveNeeded',dirty]])widget.unsubscribe(name,fn);env.removeEventListener?.('pointerup',up,true);env.removeEventListener?.('blur',up);env.removeEventListener?.('pagehide',finish);widget.remove=remove;};
 widget.remove=function(...args){dispose();return remove.apply(this,args);};
 return dispose;
}

// React effects can outlive a removed iframe for one commit. Keep readiness
// registration and callbacks tied to the lifetime of their own widget.
export function guardChartWidgetLifecycle(widget){
 let removed=false;const ready=widget.onChartReady,remove=widget.remove,alive=()=>!removed&&widget._iFrame?.isConnected!==false;
 // React can detach the iframe before passive effect cleanup calls remove().
 widget.onChartReady=function(callback,...args){if(!alive())return;return ready.call(this,function(...values){if(alive())return callback.apply(this,values);},...args);};
 for(const method of ['subscribe','unsubscribe']){const original=widget[method];if(typeof original==='function')widget[method]=function(...args){if(alive())return original.apply(this,args);};}
 widget.remove=function(...args){if(removed)return;removed=true;return remove.apply(this,args);};
 return widget;
}

// A changing callback ref restarts ResizeObserver even when the list and its
// dimensions are unchanged. Keep the ref attached across quote and row updates.
export function useVirtualListMeasurement(React,measure,enabled,immediate){
 const ref=React.useRef(null),latest=React.useRef(measure);
 latest.current=measure;
 const observe=React.useMemo(()=>{
  if(typeof ResizeObserver!=='function')return null;
  let target=null,frame=null;
  const read=node=>{
   if(node===target&&node.isConnected&&node.offsetParent!==null)latest.current(node);
  };
  const observer=new ResizeObserver(entries=>{
   const node=entries[0]?.target;
   if(!node||node!==target)return;
   if(immediate){read(node);return;}
   if(frame!==null)return;
   frame=requestAnimationFrame(()=>{frame=null;read(node);});
  });
  return node=>{
   if(node===target)return;
   if(target)observer.unobserve(target);
   if(frame!==null)cancelAnimationFrame(frame);
   frame=null;
   target=node;
   if(target)observer.observe(target);
  };
 },[immediate]);
 const callbackRef=React.useCallback(node=>{
  ref.current=enabled?node:null;
  observe?.(ref.current);
 },[enabled,observe]);
 return {callbackRef,ref};
}

export function trackSliderBounds(node){
 const sourceWindow=node.ownerDocument.defaultView;
 let bounds;
 const invalidate=()=>{bounds=undefined;};
 sourceWindow.addEventListener('resize',invalidate);
 sourceWindow.addEventListener('scroll',invalidate,true);
 return {
  read(){return bounds??=node.getBoundingClientRect();},
  dispose(){
   sourceWindow.removeEventListener('resize',invalidate);
   sourceWindow.removeEventListener('scroll',invalidate,true);
  }
 };
}

export function patchChartPerformance(source,filename){
 if(path.basename(filename)==='02yy15781u2_s.js'){
  const once=(from,to)=>{
   if(source.split(from).length!==2)throw Error('Size slider gesture fingerprint changed');
   source=source.replace(from,to);
  };
  once('m=(0,i.useRef)(r);m.current=r;let[S,b]=(0,i.useState)(null),f=',
       'm=(0,i.useRef)(r),schizoBounds=(0,i.useRef)(null);m.current=r;let[S,b]=(0,i.useState)(null),f=');
  once('let t=c.current?.getBoundingClientRect();if(!t)return null;let i=7+',
       'let t=schizoBounds.current?.read()??c.current?.getBoundingClientRect();if(!t)return null;let i=7+');
  once('p.current={id:e.pointerId,element:e.currentTarget},u.current=!0,(0,q.getDefaultStore)().set(w.sliderDraggingAtom,!0),b(f(Number(e.currentTarget.value)))',
       'p.current={id:e.pointerId,element:e.currentTarget},u.current=!0,schizoBounds.current=c.current?('+trackSliderBounds.toString()+')(c.current):null,b(f(Number(e.currentTarget.value))),(0,q.getDefaultStore)().set(w.sliderDraggingAtom,!0)');
  once('let t=Number(e.target.value);c.current?.style.setProperty("--value",String(Math.min(t,100))),g(t),u.current&&b(f(t))',
       'let t=Number(e.target.value),tooltip=u.current?f(t):null;c.current?.style.setProperty("--value",String(Math.min(t,100))),g(t),u.current&&b(tooltip)');
  once('if(!u.current)return;u.current=!1;let t=p.current;',
       'if(!u.current)return;u.current=!1;schizoBounds.current?.dispose();schizoBounds.current=null;let t=p.current;');
  return source;
 }
 if(path.basename(filename)==='2lai7jw7eoefo.js'){
  const original='function D(e,t,n){let r=o.default.useRef(null),i=o.default.useMemo(()=>"u">typeof ResizeObserver?new ResizeObserver(t=>{let o=()=>{let o=t[0].target;null!==o.offsetParent&&e(o)};n?o():requestAnimationFrame(o)}):null,[e,n]);return{callbackRef:e=>{e&&t?(i?.observe(e),r.current=e):(r.current&&i?.unobserve(r.current),r.current=null)},ref:r}}';
  if(source.split(original).length!==2)throw Error('Virtual list measurement fingerprint changed');
  return source.replace(original,'function D(e,t,n){return ('+useVirtualListMeasurement.toString()+')(o.default,e,t,n)}');
 }
 if(path.basename(filename)==='3mudz806o3ejp.js'){
  const before='e.subscribe("onAutoSaveNeeded",()=>D(e))';if(source.split(before).length!==2)throw Error('Chart autosave gesture fingerprint changed');
  source=source.replace(before,'('+bindGestureAwareChartSave.toString()+')(e,()=>D(e))');
  const factory='a4({createWidget:S,containerReady:s',deps='[b,i,Y,j,H,w,S,C,k])',state='{widget:s,chartReady:h,shouldHandleMouseEvent:';
  for(const marker of [factory,deps,state])if(source.split(marker).length!==2)throw Error('Chart connection lifecycle fingerprint changed');
  return source.replace(factory,'a4({createWidget:()=>('+guardChartWidgetLifecycle.toString()+')(S()),containerReady:s').replace(deps,'[b,i,Y,j,H,w,S,C,k,e.hasExchange])').replace(state,'{widget:e.hasExchange?s:null,chartReady:!!e.hasExchange&&h,shouldHandleMouseEvent:');
 }

 if(path.basename(filename)!=='3-bgo1rcfx2li.js')return source;
 const once=(a,b)=>{if(source.split(a).length!==2)throw Error('Depth crosshair performance fingerprint changed');source=source.replace(a,b);};
 once('a=e.i(444307),','a=e.i(444307),schizoDepthHooks=e.i(338685),');
 once('eF=(0,a.useAtomValue)(h.crossHairAtom),','schizoDepthStore=(0,schizoDepthHooks.useStore)(),');
 once('(0,r.useEffect)(()=>{eF?.price&&eF.symbol===er?e3.current.crosshairPrice=eF.price:e3.current.crosshairPrice=null,cancelAnimationFrame(Y.current),Y.current=requestAnimationFrame(e8)},[eF,e8,er])','(0,r.useEffect)(()=>('+bindDepthCrosshair.toString()+')(schizoDepthStore,h.crossHairAtom,e3,er,e8),[schizoDepthStore,e8,er])');
 return source;
}
