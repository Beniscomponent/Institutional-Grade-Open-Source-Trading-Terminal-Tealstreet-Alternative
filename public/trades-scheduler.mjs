// Event-driven: idle tapes have no polling interval. Display coalescing is
// shorter than the previous 150 ms refresh; socket receipt is never throttled.
export function createTradeScheduler(paint,{timers=globalThis,now=()=>performance.now(),interval=100}={}){
 let timeout=null,last=-Infinity;
 const cancel=()=>{if(timeout!=null)timers.clearTimeout(timeout);timeout=null;};
 const draw=()=>{timeout=null;last=now();paint();};
 return{request(){const delay=interval-(now()-last);if(delay<=0){cancel();draw();}else if(timeout==null)timeout=timers.setTimeout(draw,delay);},cancel};
}
