/* Shared by the page and exchange workers. No signing material is sent to the
   capability service: only the endpoint path, verb and request header names. */
(()=>{
 if(globalThis.__schizoTerminalCreateDirectTransport)return;
 globalThis.__schizoTerminalCreateDirectTransport=function({fetchNative,origin,profile,encode}){
  const domains=globalThis.__schizoTerminalLocalExchangeDomains??[],allowed=url=>globalThis.__schizoTerminalDirectTarget?.(url,domains),eligible=url=>globalThis.__schizoTerminalDirectTarget?.(url,globalThis.__schizoTerminalDirectExchangeDomains??[]),guard=globalThis.__schizoTerminalAssertExchangePacket;
  const caps=new Map(),routes=new Map(),authProbes=new Map(),failedOrigins=new Map(),broker=new Set(globalThis.__schizoTerminalBrokerHeaders??[]);
  const state=globalThis.__schizoTerminalRouteSnapshot??=new Map();let channel;
  try{if(globalThis.BroadcastChannel){channel=new BroadcastChannel('schizo-exchange-routing');channel.onmessage=event=>{const d=event.data;if(d&&typeof d.host==='string'&&['direct','relay','unknown'].includes(d.route))state.set(d.host+':'+d.kind,d);};}}catch{}
  const report=(url,kind,route,reason)=>{const d={host:new URL(url).hostname,kind,route,reason,at:Date.now()};state.set(d.host+':'+kind,d);try{channel?.postMessage(d);}catch{}};
  const normalize=headers=>{const h=new Headers(headers),internal=new Set(globalThis.__schizoTerminalInternalHeaders??[]);for(const name of [...h.keys()])if(broker.has(name)||internal.has(name)||['x-local-profile-id','host','content-length','origin','user-agent','accept-encoding','connection'].includes(name))h.delete(name);try{const token=(h.get('authorization')??'').replace(/^Bearer /i,''),part=token.split('.')[1],issuer=JSON.parse(atob(part.replace(/-/g,'+').replace(/_/g,'/'))).iss;if(globalThis.__schizoTerminalRelayIssuers?.includes(issuer))h.delete('authorization');}catch{}return h;};
  const readOnly=(url,method,body)=>['GET','HEAD'].includes(method)||method==='POST'&&/hyperliquid/.test(new URL(url).hostname)&&new URL(url).pathname==='/info';
  const credential=(url,h)=>{for(const name of ['x-bapi-api-key','x-mbx-apikey','ok-access-key','kc-api-key','x-api-key','api-key','apikey','authorization'])if(h.has(name))return new URL(url).origin+'|'+name+'|'+h.get(name);return '';};
  const boundedSet=(map,key,value)=>{if(map.size>=256&&!map.has(key))map.delete(map.keys().next().value);map.set(key,value);};
  const relay=async(packet,signal)=>fetchNative(origin+'/__exchange',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',...(profile?{'X-Local-Profile-Id':profile}:{})},body:JSON.stringify({...packet,bodyBase64:await encode(packet.body),body:undefined}),signal});
  const capability=async(url,method,h,signal)=>{
   if((failedOrigins.get(new URL(url).origin)??0)>Date.now())return {direct:false,reason:'direct-unavailable'};
   if(['cookie','coinbase-authorization','x-ts-grvt-session','x-grvt-account-id'].some(n=>h.has(n)))return {direct:false,reason:'adapter-headers'};
   const u=new URL(url);u.search='';u.hash='';const names=[...h.keys()].filter(n=>!['accept','accept-language','content-language'].includes(n)).sort(),key=JSON.stringify([u.href,method,names]),old=caps.get(key);
   if(old&&old.expires>Date.now())return old.promise;
   // A public simple GET needs no preflight. Signed/custom-header requests and
   // every write require the endpoint's explicit CORS capability first.
   if(['GET','HEAD'].includes(method)&&!names.length)return {direct:true,reason:'public'};
   const promise=(async()=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);try{const r=await fetchNative(origin+'/__local/direct-capability',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',...(profile?{'X-Local-Profile-Id':profile}:{})},body:JSON.stringify({url:u.href,method,headers:names}),signal:controller.signal});if(!r.ok)return {direct:false,reason:'capability-unavailable'};const d=await r.json();return d.direct===true?{direct:true,reason:'cors'}:{direct:false,reason:String(d.reason??'cors')};}catch{return {direct:false,reason:'capability-unavailable'};}finally{clearTimeout(timer);}})();
   boundedSet(caps,key,{expires:Date.now()+300000,promise});return promise;
  };
  const unknown=()=>{const message='Exchange request outcome is unknown. Check orders, fills and account state before submitting again. This request was not resent through the relay.';return new Response(JSON.stringify({code:-900999,retCode:-900999,msg:message,retMsg:message,message,error:message,executionUnknown:true}),{status:409,headers:{'Content-Type':'application/json','X-Schizo-Execution-Unknown':'true'}});};
  const accessDenied=async r=>{try{const d=await r.clone().json();return d?.code===-2015||d?.retCode===10010;}catch{return false;}};
  const success=async r=>{if(!r.ok)return false;try{const d=await r.clone().json();return !(d?.error||d?.retCode&&d.retCode!==0||typeof d?.code==='number'&&d.code!==0&&d.code!==200);}catch{return false;}};
  const request=async(packet,{signal}={})=>{
   const method=String(packet.method??'GET').toUpperCase(),url=packet.url,h=normalize(packet.headers),body=packet.body;
   if(!allowed(url))throw Error('Exchange destination is not allowed');const text=body instanceof ArrayBuffer||ArrayBuffer.isView(body)?new TextDecoder().decode(body):typeof Blob!=='undefined'&&body instanceof Blob?await body.text():body instanceof URLSearchParams?body.toString():body;guard?.(url,method,text);
   const outgoing={url,method,headers:Object.fromEntries(h),body},read=readOnly(url,method,body),id=credential(url,h),pinned=id&&routes.get(id);
   if(!eligible(url)){report(url,read?'read':'write','relay','provider');return relay(outgoing,signal);}
   if(pinned&&pinned.expires>Date.now()){report(url,read?'read':'write','relay',pinned.reason);return relay(outgoing,signal);}
   const cap=await capability(url,method,h,signal);if(signal?.aborted)throw signal.reason??new Error('Request aborted');
   if(!cap.direct){report(url,read?'read':'write','relay',cap.reason);return relay(outgoing,signal);}
   let response;
   try{response=await fetchNative(url,{method,headers:h,...body!=null&&!['GET','HEAD'].includes(method)?{body}:{},credentials:'omit',mode:'cors',redirect:'error',referrerPolicy:'no-referrer',signal});if(!read){const bytes=await response.arrayBuffer();response=new Response([204,205,304].includes(response.status)?null:bytes,{status:response.status,statusText:response.statusText,headers:response.headers});}}
   catch(error){
    if(!read){report(url,'write','unknown','response-lost');return unknown();}
    if(signal?.aborted)throw error;
    boundedSet(failedOrigins,new URL(url).origin,Date.now()+30000);
    report(url,'read','relay','direct-unavailable');return relay(outgoing,signal);
   }
   report(url,read?'read':'write','direct','connected');
   // Read-only connection validation can identify a key whose allowlist permits
   // the existing relay but not this device. An order rejection is never retried.
   if(read&&id&&Date.now()-(authProbes.get(id)??0)>60000&&await accessDenied(response)){
    boundedSet(authProbes,id,Date.now());const alternative=await relay(outgoing,signal);
    if(await success(alternative)){boundedSet(routes,id,{expires:Date.now()+300000,reason:'key-ip-access'});report(url,'read','relay','key-ip-access');return alternative;}
   }
   return response;
  };
  const runXhr=(xhr,packet)=>{
   const controller=new AbortController(),state={readyState:1,status:0,statusText:'',responseURL:'',text:'',bytes:null,headers:new Headers()},type=xhr.responseType;let ended=false,timedOut=false,timer;
   const event=name=>xhr.dispatchEvent(new Event(name));
   const finish=name=>{if(ended)return;ended=true;clearTimeout(timer);xhr.__directAbort=null;event(name);event('loadend');};
   const descriptors={readyState:()=>state.readyState,status:()=>state.status,statusText:()=>state.statusText,responseURL:()=>state.responseURL,responseText:()=>state.text,responseXML:()=>null,response:()=>type==='arraybuffer'?state.bytes:type==='blob'?new Blob([state.bytes],{type:state.headers.get('content-type')??''}):type==='json'?(()=>{try{return JSON.parse(state.text);}catch{return null;}})():state.text};
   for(const [name,get]of Object.entries(descriptors))Object.defineProperty(xhr,name,{configurable:true,get});
   xhr.getResponseHeader=name=>state.readyState>=2?state.headers.get(name):null;
   xhr.getAllResponseHeaders=()=>state.readyState>=2?[...state.headers].map(([k,v])=>k+': '+v+'\r\n').join(''):'';
   xhr.__directReset=()=>{for(const name of [...Object.keys(descriptors),'getResponseHeader','getAllResponseHeaders'])delete xhr[name];xhr.__directReset=null;};
   xhr.__directAbort=()=>{if(ended)return;controller.abort();state.readyState=0;finish('abort');};
   if(xhr.timeout>0)timer=setTimeout(()=>{timedOut=true;controller.abort();},xhr.timeout);
   void(async()=>{try{
    const response=await request(packet,{signal:controller.signal});if(ended)return;
    state.status=response.status;state.statusText=response.statusText;state.responseURL=packet.url;state.headers=response.headers;state.readyState=2;event('readystatechange');
    state.bytes=await response.arrayBuffer();if(ended)return;state.text=new TextDecoder().decode(state.bytes);state.readyState=3;event('readystatechange');state.readyState=4;event('readystatechange');finish('load');
   }catch(error){if(ended)return;state.readyState=4;event('readystatechange');finish(timedOut?'timeout':controller.signal.aborted?'abort':'error');}})();
  };
  const socketAllowed=url=>eligible(url)&&new URL(url).protocol==='wss:';
  return {request,runXhr,report,socketAllowed,httpEligible:eligible,guard,readOnly};
 };
})();
