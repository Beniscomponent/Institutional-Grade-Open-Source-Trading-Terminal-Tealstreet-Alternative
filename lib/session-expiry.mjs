// Node clamps delays above 2^31-1 ms to one millisecond. Long browser sessions
// must schedule in bounded pieces so their exchange streams remain connected.
export function scheduleSessionExpiry(expiresAt,expire,{now=Date.now,setTimer=setTimeout,clearTimer=clearTimeout}={}){
 let timer,stopped=false;
 const check=()=>{
  if(stopped)return;
  const remaining=expiresAt-now();
  if(remaining<=0){stopped=true;expire();return;}
  timer=setTimer(check,Math.min(remaining,2**31-1));timer.unref?.();
 };
 check();return ()=>{stopped=true;clearTimer(timer);};
}
