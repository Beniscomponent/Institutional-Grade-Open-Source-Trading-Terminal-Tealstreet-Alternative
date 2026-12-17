import {mergeTreeRecords,normalizeTreeItem,newsLimit} from './news-normalize.mjs';

// Optional Tree credentials go only from this device to Tree's WebSocket.
// The local/hosted history endpoint always uses the public feed without a key.
export function startTreeNews({context,fetchImpl=fetch,Socket=WebSocket,origin,profile=null,now=Date.now,setTimer=setTimeout,clearTimer=clearTimeout}){
 let records=[],socket,apiKey='',stopped=false,started=false,retries=0,reconnect,heartbeat,poll,flush,loading=false,lastResponse=0;
 const status=connection=>context.postMessage({op:'status',data:{provider:'Tree News',connection,historyAvailable:records.length>0,lastUpdate:records[0]?.time??null,publicFeed:!apiKey}});
 const publish=()=>{flush=null;if(!stopped)context.postMessage({op:'update',raw:records,data:records.map(normalizeTreeItem).filter(Boolean)});};
 const ingest=items=>{const next=mergeTreeRecords(records,items);if(JSON.stringify(next)===JSON.stringify(records))return;records=next;if(!flush)flush=setTimer(publish,100);};
 async function history(){
  if(stopped||loading)return;loading=true;
  try{
   const response=await fetchImpl(origin+'/__news/history?limit='+newsLimit,{credentials:'same-origin',...(profile?{headers:{'X-Local-Profile-Id':profile}}:{}),signal:AbortSignal.timeout(15000)});
   if(response.status===401){status('signedout');dispose();return;}
   if(!response.ok)throw Error('History unavailable');const packet=await response.json();if(stopped)return;
   if(!Array.isArray(packet.items))throw Error('Invalid history');ingest(packet.items);status(socket?.readyState===Socket.OPEN?'live':packet.stale?'stale':'connecting');
  }catch{if(!stopped)status(socket?.readyState===Socket.OPEN?'live':records.length?'stale':'unavailable');}
  finally{loading=false;if(!stopped)poll=setTimer(()=>void history(),socket?.readyState===Socket.OPEN?300000:60000);}
 }
 const safeKey=value=>typeof value==='string'&&value.trim().length>10&&value.trim().length<=2048&&!/[\r\n]/.test(value)?value.trim():'';
 function login(value){const next=safeKey(value),removed=apiKey&&!next;apiKey=next;if(socket?.readyState===Socket.OPEN){if(removed)socket.close();else if(apiKey)socket.send('login '+apiKey);}}
 function connect(){
  if(stopped)return;status(records.length?'reconnecting':'connecting');
  try{socket=new Socket('wss://news.treeofalpha.com/ws');}catch{retry();return;}
  const current=socket;
  current.addEventListener('open',()=>{if(stopped||socket!==current)return;retries=0;lastResponse=now();login(apiKey);status('live');beat();});
  current.addEventListener('message',event=>{
   if(stopped||socket!==current)return;lastResponse=now();if(event.data==='pong')return;
   try{const value=JSON.parse(event.data);ingest(Array.isArray(value)?value:[value]);}catch{}
  });
  current.addEventListener('error',()=>{if(!stopped)status(records.length?'stale':'unavailable');current.close();});
  current.addEventListener('close',()=>{if(stopped||socket!==current)return;clearTimer(heartbeat);socket=null;retry();});
 }
 function beat(){
  if(stopped||socket?.readyState!==Socket.OPEN)return;
  if(now()-lastResponse>45000){socket.close();return;}
  socket.send('ping');heartbeat=setTimer(beat,15000);
 }
 function retry(){if(stopped)return;status(records.length?'reconnecting':'unavailable');clearTimer(reconnect);reconnect=setTimer(connect,Math.min(30000,1500*2**Math.min(retries++,5)));}
 function dispose(){stopped=true;for(const timer of [reconnect,heartbeat,poll,flush])clearTimer(timer);socket?.close();apiKey='';records=[];}
 return {init(key){if(started||stopped)return;started=true;apiKey=safeKey(key);void history();connect();},login,dispose};
}

if(typeof self!=='undefined'&&typeof document==='undefined'){
 const location=new URL(self.location.href),feed=startTreeNews({context:self,origin:location.origin,profile:location.searchParams.get('__local_profile')});
 self.addEventListener('message',({data})=>{if(data?.op==='init')feed.init(data.data);else if(data?.op==='login')feed.login(data.data);else if(data?.op==='dispose')feed.dispose();});
}
