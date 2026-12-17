import {legacyProductKey} from './brand-compat.mjs';
import {scheduleSessionExpiry} from './session-expiry.mjs';
import https from 'node:https';
import dns from 'node:dns/promises';
import net from 'node:net';
import crypto from 'node:crypto';
import {WebSocket,WebSocketServer} from 'ws';
import {brokerHeaders,assertNoAttribution} from './broker-policy.mjs';
import {assertPublicTradeTarget,publicTradeHeaders} from './public-trade-routing.mjs';

const suffixes=['bybit.com','bybit.nl','bybit.eu','binance.com','binance.us','okx.com','okcoin.com','okx.cab','blofin.com','bitget.com','bitunix.com','coinbase.com','grvt.io','hyperliquid.xyz','hyperliquid-testnet.xyz','paradex.trade','woox.io','woo.org','mexc.com','mexc.co','kucoin.com','kucoin.eu','gateio.ws','gate.io','phemex.com','bitmex.com','deribit.com','apex.exchange','orderly.org','orderly.network','vertexprotocol.com','zklighter.elliot.ai','lighter.xyz','backpack.exchange','asterdex.com','weex.com','kraken.com','cryptocompare.com','breakoutprop.com','polymarket.com','dydx.trade','dydx.exchange','bitfinex.com','coinex.com','xt.com','tokocrypto.com','bingx.com'];
export const exchangeDomains=suffixes;
suffixes.push('extended.exchange');
const destinations={};
export const networkStats=()=>({mode:'direct-exchange',schizoterminalProxy:false,brokerAttribution:false,destinations:structuredClone(destinations)});
function note(url,kind,status){const entry=destinations[url.hostname]??={https:0,websocket:0};if(kind)entry[kind]++;if(status)entry.lastStatus=status;entry.lastSeen=new Date().toISOString();}
export function allowedTarget(input,protocol='https:'){
 assertPublicTradeTarget(new URL(input),protocol);
 const url=new URL(input);if(url.protocol!==protocol||url.username||url.password||net.isIP(url.hostname)||!suffixes.some(v=>url.hostname===v||url.hostname.endsWith('.'+v)))throw new Error('Exchange destination is not allowlisted');if(url.port&&!['443','8443'].includes(url.port)&&!(protocol==='wss:'&&url.hostname==='stream.binance.com'&&url.port==='9443'))throw new Error('Exchange port is not allowed');return url;
}
function privateAddress(ip){return ip.includes(':')?/^(::|fc|fd|fe80)/i.test(ip)||ip.startsWith('::ffff:'): /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);}
async function resolve(url){const values=await dns.lookup(url.hostname,{all:true});if(!values.length||values.some(v=>privateAddress(v.address)))throw new Error('Non-public exchange address rejected');return values.find(v=>v.family===4)??values[0];}
export function headersFor(headers){
 const result={};for(const [key,value]of Object.entries(headers??{})){if(value==null||brokerHeaders.has(key.toLowerCase())||['host','connection','content-length','origin','cookie',legacyProductKey+'-authorization','schizoterminal-authorization','accept-encoding','x-local-profile-id'].includes(key.toLowerCase()))continue;if(key.toLowerCase()==='authorization'){try{const token=String(value).replace(/^Bearer /i,'');if(['schizoterminal-local',legacyProductKey+'-local'].includes(JSON.parse(Buffer.from(token.split('.')[1],'base64url')).iss))continue;}catch{}}
  result[key]=String(value);
 }
 for(const key of Object.keys(result)){
  if(key.toLowerCase()==='coinbase-authorization'){result.Authorization=result[key];delete result[key];}
  if(key.toLowerCase()==='x-ts-grvt-session'){result.Cookie='rm=true; gravity='+result[key];delete result[key];}
 }
 result['Accept-Encoding']='identity';return result;
}
export async function exchangeRequest(input,method='GET',headers={},body){
 const url=allowedTarget(input);
 assertPublicTradeTarget(url,'https:',method);
 assertNoAttribution(url.href,method,body);
 const address=await resolve(url);const outgoing=headersFor(publicTradeHeaders(url,headers));note(url,'https');
 return new Promise((resolve,reject)=>{
  const request=https.request(url,{method,headers:outgoing,family:address.family,lookup:(_h,_o,callback)=>callback(null,address.address,address.family),timeout:25000},response=>{
   note(url,null,response.statusCode);const chunks=[];let count=0;response.on('data',chunk=>{count+=chunk.length;if(count>32*1024*1024){response.destroy(new Error('Exchange response exceeded limit'));return;}chunks.push(chunk);});response.on('error',reject);response.on('end',()=>{
    const h={...response.headers};delete h['set-cookie'];delete h['transfer-encoding'];delete h['content-length'];
    const session=(response.headers['set-cookie']??[]).join('; ').match(/(?:^|[; ,])gravity=([^; ,]+)/);if(session)h['x-ts-grvt-session']=session[1];
    resolve({status:response.statusCode,statusText:response.statusMessage,headers:h,body:Buffer.concat(chunks)});
   });
  });request.on('error',reject);request.on('timeout',()=>request.destroy(new Error('Exchange request timed out')));if(body&&!['GET','HEAD'].includes(method))request.write(body);request.end();
 });
}
export function validToken(token,key){try{const [head,body,signature]=token.split('.');const expected=crypto.createHmac('sha256',key).update(head+'.'+body).digest();const found=Buffer.from(signature,'base64url');const data=JSON.parse(Buffer.from(body,'base64url'));return expected.length===found.length&&crypto.timingSafeEqual(expected,found)&&data.iss==='schizoterminal-local'&&data.exp>Date.now()/1000;}catch{return false;}}
export async function proxyHttp(req,res,url){
 let target;if(url.pathname.startsWith('/__proxy/'))target=url.pathname.slice(9)+url.search;else{const marker=url.pathname.indexOf('/https://');if(marker<0){res.writeHead(404);res.end('No exchange destination');return;}target=url.pathname.slice(marker+1)+url.search;}
 let count=0;const chunks=[];for await(const c of req){count+=c.length;if(count>8*1024*1024)throw new Error('Request exceeded limit');chunks.push(c);}
 const answer=await exchangeRequest(target,req.method,req.headers,Buffer.concat(chunks));res.writeHead(answer.status,{...answer.headers,'Cache-Control':'no-store','Access-Control-Expose-Headers':'X-Ts-Grvt-Session,X-Grvt-Account-Id'});res.end(answer.body);
}
const wsMappings={
 '/okx/private':'wss://ws.okx.com:8443/ws/v5/private','/okx/business':'wss://ws.okx.com:8443/ws/v5/business','/okxeu/private':'wss://wseea.okx.com:8443/ws/v5/private','/okxeu/business':'wss://wseea.okx.com:8443/ws/v5/business','/blofin/private':'wss://openapi.blofin.com/ws/private','/coinbase/private':'wss://advanced-trade-ws-user.coinbase.com','/bitget/v2/private':'wss://ws.bitget.com/v2/ws/private','/lighter/stream':'wss://mainnet.zklighter.elliot.ai/stream','/lighter-rh/stream':'wss://api.rh.lighter.xyz/stream'
};
async function openSocket(url,headers){const target=allowedTarget(url,'wss:');assertNoAttribution(target.href,'GET');const safeHeaders=Object.fromEntries(Object.entries(publicTradeHeaders(target,headers)).filter(([key])=>!brokerHeaders.has(key.toLowerCase())));const address=await resolve(target);return new Promise((resolve,reject)=>{const socket=new WebSocket(target,{headers:safeHeaders,family:address.family,lookup:(_h,_o,callback)=>callback(null,address.address,address.family),handshakeTimeout:20000,maxPayload:32*1024*1024});socket.once('open',()=>{note(target,'websocket');resolve(socket);});socket.once('error',reject);});}
export function relayCloseCode(code){return (code>=1000&&code<=1014&&![1004,1005,1006].includes(code))||(code>=3000&&code<=4999)?code:1011;}
export function relayCloseReason(code,reason){let text=String(reason??'');if(!text)text=code===1006?'Upstream connection ended without a close frame':code===1005?'Upstream closed without a reason':code===1011?'Upstream reported an internal error':'';while(Buffer.byteLength(text,'utf8')>120)text=text.slice(0,-1);return text;}
function sendUpstream(client,upstream,data,binary){try{if(binary)throw Error('Opaque packets are disabled in broker-free mode');assertNoAttribution(upstream.url,'WS',data);if(upstream.readyState===WebSocket.OPEN)upstream.send(data,{binary:false});}catch{client.close(1008,'Broker-free policy rejected outgoing packet');}}
function bridge(client,upstream){client.on('message',(data,binary)=>sendUpstream(client,upstream,data,binary));upstream.on('message',(data,binary)=>{if(client.readyState===WebSocket.OPEN)client.send(data,{binary});});client.once('close',()=>upstream.close());upstream.once('close',(code,reason)=>client.close(relayCloseCode(code),relayCloseReason(code,reason)));upstream.on('error',()=>client.close(1011,'Exchange socket error'));}
async function connectBridge(client,url,headers){
 // Browser subscriptions can arrive before the exchange handshake completes.
 const pending=[];let bytes=0;
 const queue=(data,binary)=>{bytes+=data.length;if(bytes>1024*1024||pending.length>=128){client.close(1009,'Subscription queue exceeded limit');return;}pending.push([data,binary]);};
 client.on('message',queue);
 try{const upstream=await openSocket(url,headers);client.off('message',queue);if(client.readyState!==WebSocket.OPEN){upstream.close();return;}bridge(client,upstream);for(const [data,binary]of pending)sendUpstream(client,upstream,data,binary);}
 finally{client.off('message',queue);}
}
export function attachGateway(server,port,defaultKey,auth){
 const wss=new WebSocketServer({noServer:true,maxPayload:8*1024*1024});
 const sessions=new Map();auth?.onRevoke(id=>{for(const client of sessions.get(id)??[])client.close(1008,'Signed out');sessions.delete(id);});
 server.on('upgrade',async(req,socket,head)=>{
  const host=req.headers.host,origin=req.headers.origin;if(!['127.0.0.1:'+port,'localhost:'+port].includes(host)||origin&&!['http://127.0.0.1:'+port,'http://localhost:'+port].includes(origin)){socket.destroy();return;}
  const context=auth?.resolve(req);if(auth&&!context){socket.write('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n');socket.destroy();return;}const key=context?.store.key??defaultKey;
  const url=new URL(req.url,'http://'+host);
  if(context&&url.searchParams.has('__local_profile')&&url.searchParams.get('__local_profile')!==context.user.id){socket.destroy();return;}url.searchParams.delete('__local_profile');
  wss.handleUpgrade(req,socket,head,async client=>{
   client.on('error',()=>client.terminate());
   if(context){const clients=sessions.get(context.sessionId)??new Set();clients.add(client);sessions.set(context.sessionId,clients);const cancelExpiry=scheduleSessionExpiry(context.expiresAt,()=>client.close(1008,'Sign-in expired'));client.once('close',()=>{cancelExpiry();clients.delete(client);if(!clients.size)sessions.delete(context.sessionId);});}
   const send=value=>{if(client.readyState===WebSocket.OPEN)client.send(JSON.stringify(value));};
   try{
    if(url.pathname==='/__ws'){await connectBridge(client,url.searchParams.get('url'));return;}
    const tail=url.pathname.startsWith('/__transport/')?url.pathname.slice(13):'';const slash=tail.indexOf('/');const sourceHost=tail.slice(0,slash),sourcePath=tail.slice(slash);
    if(sourcePath.startsWith('/tunnel')){
     let authenticated=false,relay=null,inflight=0;send({type:'serverTime',serverTime:Date.now()});
     const onMessage=async(data,binary)=>{
      if(relay){sendUpstream(client,relay,data,binary);return;}
      let packet;try{packet=JSON.parse(data);}catch{return;}
      if(packet.type==='rpc.auth'){authenticated=validToken(packet.token,key);send({type:'rpc.auth',status:authenticated?'success':'error'});if(!authenticated)client.close(1008,'Invalid local token');return;}
      if(!authenticated){client.close(1008,'Local authentication required');return;}
      if(packet.type==='rpc.ping'){send({type:'rpc.ping',nonce:packet.nonce,status:'success'});return;}
      if(packet.type==='rpc.relay'){
       relay=await openSocket(packet.upstream);relay.on('message',(message,isBinary)=>{if(client.readyState===WebSocket.OPEN)client.send(message,{binary:isBinary});});relay.on('close',(code,reason)=>client.close(relayCloseCode(code),relayCloseReason(code,reason)));relay.on('error',()=>client.close(1011,'Exchange socket error'));client.once('close',()=>relay.close());send({type:'rpc.relay',status:'open'});return;
      }
      if(packet.type==='rpc.http'){
       if(inflight>=32){send({type:'rpc.http',nonce:packet.nonce,data:{error:'Local request capacity reached'}});return;}inflight++;
       try{const arg=packet.arg??{};const target=new URL(arg.url);for(const [name,value]of Object.entries(arg.params??{})){if(value!=null)target.searchParams.append(name,typeof value==='object'?JSON.stringify(value):String(value));}
        const payload=arg.data==null?undefined:typeof arg.data==='string'?arg.data:JSON.stringify(arg.data);const answer=await exchangeRequest(target.href,String(arg.method??'GET').toUpperCase(),arg.headers,payload);const raw=answer.body.toString('utf8');let parsed;try{parsed=JSON.parse(raw);}catch{parsed=raw;}
        send({type:'rpc.http',nonce:packet.nonce,data:{status:answer.status,statusText:answer.statusText,headers:answer.headers,...packet.format==='raw'?{data_raw:raw}:{data:parsed,data_raw:raw}}});
       }catch(error){send({type:'rpc.http',nonce:packet.nonce,data:{error:error.message,status:502}});}finally{inflight--;}
      }
     };
     client.on('message',(data,binary)=>onMessage(data,binary).catch(()=>client.close(1011,'Local relay error')));return;
    }
    if(sourcePath==='/grvt'){
     client.once('message',async data=>{try{const p=JSON.parse(data);if(p.type!=='auth')return client.close(1008,'GRVT authentication required');const target='wss://trades.'+(p.testnet?'testnet.':'')+'grvt.io/ws';const upstream=await openSocket(target,{Cookie:p.session_cookie,'X-Grvt-Account-Id':p.account_id});send({type:'auth_success'});bridge(client,upstream);}catch{client.close(1011,'GRVT handshake failed');}});return;
    }
    let target,headers={};
    if(sourceHost.startsWith('bybit-proxy-ja.'))target='wss://stream.bybit.com'+sourcePath;
    else if(sourceHost.startsWith('okx-proxy-ja.'))target='wss://ws.okx.com:8443'+sourcePath;
    else if(sourceHost.startsWith('bitget-public-proxy-ja.'))target='wss://ws.bitget.com'+sourcePath;
    else if(sourceHost.startsWith('bitunix-fapi-proxy-ja.'))target='wss://fapi.bitunix.com'+sourcePath;
    else if(sourceHost.startsWith('bitunix-api-proxy-ja.'))target='wss://api.bitunix.com'+sourcePath;
    else if(sourcePath.startsWith('/bybitbra/')){target='wss://stream.bybit.com'+sourcePath.slice(9);headers['x-site-id']='BRA_BTL';}
    else if(sourcePath==='/apex/private')target='wss://quote.omni.apex.exchange/realtime_private?v=2&timestamp='+Date.now();
    else target=wsMappings[sourcePath];
    if(!target){client.close(1008,'Hosted service unavailable locally');return;}
    if(url.search&&!target.includes('?'))target+=url.search;
    await connectBridge(client,target,headers);
   }catch{client.close(1011,'Cannot connect to exchange');}
  });
 });
 return wss;
}
