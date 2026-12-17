/* Runs in browser and worker scopes. Routing happens at the network boundary,
   after request signatures are constructed against original exchange URLs. */
(()=>{
 if(globalThis.__schizoTerminalLocalNetwork)return;globalThis.__schizoTerminalLocalNetwork=true;
 const origin=globalThis.location.origin,wsOrigin=origin.replace(/^http/,'ws');
 const localUser=globalThis.__schizoTerminalLocalUserId,scope=localUser?'ts-local:'+localUser+':':null;
 if(scope&&globalThis.indexedDB){const open=indexedDB.open.bind(indexedDB),drop=indexedDB.deleteDatabase.bind(indexedDB);indexedDB.open=(name,...args)=>open(scope+name,...args);indexedDB.deleteDatabase=(name,...args)=>drop(scope+name,...args);}
 if(scope&&globalThis.SharedWorker){const Shared=globalThis.SharedWorker;globalThis.SharedWorker=class extends Shared{constructor(url,options){super(url,typeof options==='string'?scope+options:{...options,name:scope+(options?.name??'')});}};}
 if(scope&&globalThis.BroadcastChannel){const Channel=globalThis.BroadcastChannel;globalThis.BroadcastChannel=class extends Channel{constructor(name){super(scope+name);}};}
 const exchanges=/\.(bybit\.com|bybit\.nl|bybit\.eu|binance\.com|binance\.us|okx\.com|blofin\.com|bitget\.com|bitunix\.com|coinbase\.com|grvt\.io|hyperliquid\.xyz|hyperliquid-testnet\.xyz|paradex\.trade|woox\.io|mexc\.com|kucoin\.com|gateio\.ws|phemex\.com|bitmex\.com|deribit\.com|apex\.exchange|orderly\.org|backpack\.exchange|weex\.com|kraken\.com|bingx\.com)$/;
 const route=input=>{try{const u=new URL(input,globalThis.location.href);if(u.origin===origin||u.origin===wsOrigin)return u.href;
  if(/(^|\.)schizoterminal\.invalid$/.test(u.hostname)){
   if(/^https?:$/.test(u.protocol)&&/^(preview|trade|www)\./.test(u.hostname))return origin+u.pathname+u.search;
   if(u.hostname==='time.schizoterminal.invalid')return origin+'/__local/time';
   if(u.hostname==='news.schizoterminal.invalid'&&/^\/notifications\/(rules|devices|test)$/.test(u.pathname))return origin+'/api'+u.pathname+u.search;
   if(/log-ingest|snapshot-ingest/.test(u.hostname))return origin+'/__local/telemetry';
   if(/fsjnpy143pbz|exchange-proxy|proxy-ja/.test(u.hostname))return(/^ws/.test(u.protocol)?wsOrigin:origin)+'/__transport/'+u.hostname+u.pathname+u.search;
   if(/^ws/.test(u.protocol))return wsOrigin+'/__transport/'+u.hostname+u.pathname+u.search;
   return origin+'/__services/'+u.hostname+u.pathname+u.search;
  }
  const domains=globalThis.__schizoTerminalLocalExchangeDomains;
  if(domains?domains.some(v=>u.hostname===v||u.hostname.endsWith('.'+v)):exchanges.test('.'+u.hostname)){if(u.protocol==='https:')return origin+'/__proxy/'+u.href;if(u.protocol==='wss:')return wsOrigin+'/__ws?url='+encodeURIComponent(u.href);}
 }catch{}return input;};
 if(globalThis.fetch){const fetchOriginal=globalThis.fetch.bind(globalThis);globalThis.fetch=(input,options)=>{const raw=typeof input==='string'?input:input instanceof URL?input.href:input.url;const target=route(raw),request=input instanceof Request&&target!==raw?new Request(target,input):input instanceof Request?input:target;const local=new URL(target,origin).origin===origin;const headers=new Headers(options?.headers??(input instanceof Request?input.headers:undefined));if(localUser&&local)headers.set('X-Local-Profile-Id',localUser);return fetchOriginal(request,{...options,headers,...local?{credentials:'same-origin'}:{}});};}
 if(globalThis.XMLHttpRequest){const open=XMLHttpRequest.prototype.open,setHeader=XMLHttpRequest.prototype.setRequestHeader;XMLHttpRequest.prototype.open=function(method,url,...rest){const target=route(String(url)),result=open.call(this,method,target,...rest);if(localUser&&new URL(target,origin).origin===origin)setHeader.call(this,'X-Local-Profile-Id',localUser);return result;};}
 if(globalThis.WebSocket){const Native=globalThis.WebSocket;globalThis.WebSocket=class extends Native{constructor(url,protocols){let target=route(String(url));if(localUser){const parsed=new URL(target,globalThis.location.href);if(parsed.origin===wsOrigin){parsed.searchParams.set('__local_profile',localUser);target=parsed.href;}}super(target,protocols);}};}
})();
