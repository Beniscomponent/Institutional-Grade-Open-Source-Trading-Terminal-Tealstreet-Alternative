import {marketRankings} from './lib/market-rankings.mjs';
import {patchTerminalFeatures,patchBranding,brandedAsset,brandHtml} from './lib/terminal-features.mjs';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {openStore} from './lib/store.mjs';
import {createAuth} from './lib/auth.mjs';
import {handleApi} from './lib/api.mjs';
import {createNewsService} from './lib/news-service.mjs';
import {createMarketEventsService} from './lib/market-events.mjs';
import {patchTreeNews} from './lib/news-source.mjs';
import {proxyHttp,attachGateway,exchangeDomains,networkStats} from './lib/gateway.mjs';
import {patchChartDialogs,patchTradingViewHistory,patchTradingViewCache,patchTradingViewExport,patchSymbolNavigation,patchTradingViewPreferences} from './lib/served-source.mjs';
import {patchBrokerAttribution} from './lib/broker-source.mjs';
import {developerFeatures} from './lib/developer-features.mjs';
import {isLocalChatAsset,removeLocalChat} from './lib/local-chat.mjs';

const root=path.dirname(fileURLToPath(import.meta.url)),port=Number(process.env.SCHIZO_TERMINAL_LOCAL_PORT??4364);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Use a valid local backend port.');
let developerConfig={};try{developerConfig=JSON.parse(await fs.readFile(path.join(root,'developer.config.json'),'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
const developerPrelude=context=>'globalThis.__schizoTerminalDeveloperFeatures='+JSON.stringify(developerFeatures(developerConfig))+';';
const store=await openStore(process.env.SCHIZO_TERMINAL_LOCAL_DATA??path.join(root,'data'));
const auth=await createAuth(store,{cookieName:'schizo_local_edition_'+port});
// Price Alerts is archived; saved configurations remain available for restoration.
const mime={'.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.ts':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.woff2':'font/woff2','.ttf':'font/ttf','.wasm':'application/wasm','.wav':'audio/wav'};
const json=(res,value,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
async function body(req){let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>8*1024*1024)throw Error('Request too large');chunks.push(chunk);}let data=Buffer.concat(chunks);if(req.headers['content-encoding']==='gzip')data=gunzipSync(data,{maxOutputLength:16*1024*1024});const text=data.toString('utf8');if(!text)return {};if(req.headers['content-type']?.includes('application/x-www-form-urlencoded'))return Object.fromEntries(new URLSearchParams(text));try{return JSON.parse(text);}catch{return text;}}
const {version}=JSON.parse(await fs.readFile(path.join(root,'package.json'),'utf8'));
const authPage=await fs.readFile(path.join(root,'assets/auth.html'));
const authHtml=res=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"});res.end(authPage);};
const news=createNewsService(),marketEvents=createMarketEventsService(),cache=new Map();
const patchLocalTerminal=(source,target)=>removeLocalChat(patchTerminalFeatures(source,target,{community:false}),target);
async function staticFile(res,relative,context){
 relative=brandedAsset(relative);
 if(isLocalChatAsset('public/'+relative))return false;
 const base=path.join(root,'public'),target=path.resolve(base,relative);if(!target.startsWith(path.resolve(base)+path.sep))return false;
 let file;try{file=await fs.readFile(target);}catch(error){if(['ENOENT','EISDIR'].includes(error.code))return false;throw error;}
 if(/\.(js|mjs|ts)$/.test(target)&&!['local-network.js','local-bootstrap.js','local-auth.js','local-chart-history.js','local-chart-settings.js'].includes(path.basename(target))){
  let entry=cache.get(target);
  if(!entry){let source=[patchLocalTerminal,patchSymbolNavigation,patchTradingViewPreferences,patchTradingViewCache,patchTradingViewExport,patchTradingViewHistory,patchChartDialogs,patchBrokerAttribution,patchBranding,patchTreeNews].reduce((source,patch)=>patch(source,target),file.toString('utf8')).replaceAll('https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs','/vendor/monaco-editor/0.52.2/min/vs').replaceAll("Use Schizo Terminal IPs",'Use local gateway').replaceAll('Save to Cloud','Save local backup').replaceAll('Retrieve from Cloud','Restore local backup');entry={file:Buffer.from(source),network:source.includes('importScripts(')||source.includes('TURBOPACK')};cache.set(target,entry);}
  file=entry.file;
  if(entry.network){const prelude=developerPrelude(context)+'globalThis.__schizoTerminalLocalUserId='+JSON.stringify(context?.user.id??null)+';globalThis.__schizoTerminalLocalExchangeDomains='+JSON.stringify(exchangeDomains)+';\n'+await fs.readFile(path.join(root,'public/brand-migration.js'),'utf8')+'\n'+await fs.readFile(path.join(root,'public/local-network.js'),'utf8')+'\n';file=Buffer.concat([Buffer.from(prelude),file]);}
 }
 res.writeHead(200,{'Content-Type':mime[path.extname(target)]??'application/octet-stream','Cache-Control':'no-cache',...(relative==='local-news-worker.mjs'?{'Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self' wss://news.treeofalpha.com"}:{})});res.end(file);return true;
}
const server=http.createServer(async(req,res)=>{
 try{
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return json(res,{error:'Loopback host required'},403);
  if(req.headers.origin&&!['http://127.0.0.1:'+port,'http://localhost:'+port].includes(req.headers.origin))return json(res,{error:'Same-origin access required'},403);
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  const url=new URL(req.url,'http://127.0.0.1:'+port);
  if(url.pathname==='/__local/health')return json(res,{ok:true,version,mode:'local',edition:'local-fork',persistentStorage:true,authentication:true,identityProvider:'local',brokerAttribution:false,exchangeMode:'browser-worker',community:false});
  if(url.pathname==='/help'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','Content-Security-Policy':"default-src 'self'; script-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self'; frame-ancestors 'self'; base-uri 'none'"});res.end(await fs.readFile(path.join(root,'public/help.html')));return;}
  if(await auth.handle(req,res,url,json,body,authHtml))return;
  const context=auth.resolve(req),relative=decodeURIComponent(url.pathname).replace(/^\/+/, '');
  if(relative==='community'||relative.startsWith('community/'))return json(res,{error:'Not found'},404);
  if(url.pathname.startsWith('/__local/auth0/')||['/auth/callback','/auth/link'].includes(url.pathname))return json(res,{error:'This edition uses local accounts'},404);
  if((url.pathname==='/software-downloads.json'||/\.(js|mjs|ts|css|woff2?|ttf|png|jpe?g|svg|ico|wasm|wav)$/.test(url.pathname))&&url.pathname!=='/__local/network-config.js'){
   if(await staticFile(res,relative,context))return;res.writeHead(404);res.end('Asset not recovered');return;
  }
  if(!context){if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/__'))return json(res,{error:'Sign in required'},401);res.writeHead(302,{Location:'/auth/login','Cache-Control':'no-store'});res.end();return;}
  if(req.headers['x-local-profile-id']&&req.headers['x-local-profile-id']!==context.user.id)return json(res,{error:'Local account changed; reload the terminal'},401);
  if(url.pathname==='/__local/market-cap'&&req.method==='GET'){
   const ranks=await marketRankings();
   return ranks?json(res,ranks):json(res,{error:'Rankings unavailable'},503);
  }
  if(await news.handle(req,res,url,json))return;
  if(await marketEvents.handle(req,res,url,json))return;
  if(url.pathname==='/api/auth/token')return json(res,{ok:true,expiresAt:context.expiresAt});
  if(url.pathname==='/__local/time'){const unixMs=Date.now();return json(res,{time:unixMs,unixMs,serverTime:unixMs,timestamp:unixMs});}
  if(url.pathname==='/__local/network')return json(res,networkStats());
  if(url.pathname==='/__local/network-config.js'){res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'});res.end(developerPrelude(context)+'globalThis.__schizoTerminalLocalUserId='+JSON.stringify(context.user.id)+';globalThis.__schizoTerminalLocalExchangeDomains='+JSON.stringify(exchangeDomains)+';');return;}
  if(url.pathname==='/__local/telemetry'){res.writeHead(204);res.end();return;}
  if(url.pathname.startsWith('/__services/'))return json(res,{error:'External service is not available locally'},501);
  if(url.pathname.startsWith('/__proxy/')||url.pathname.startsWith('/__transport/'))return await proxyHttp(req,res,url);
  if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/auth/')||['/__local/profile','/__local/accounts','/__local/alert-events'].includes(url.pathname))return await handleApi(req,res,url,context.store,json,body);
  if(url.pathname==='/__local'){
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(`<!doctype html><html><head><title>Schizo Terminal</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#111a21;color:#d8e1e8;font:16px system-ui;max-width:780px;margin:60px auto;padding:20px}a{color:#72e7da}input,button{font:inherit;padding:10px;background:#20313c;color:white;border:1px solid #456}p{line-height:1.6}</style></head><body><h1>Schizo Terminal</h1><p id="identity"></p><p>Your interface and encrypted storage run on this computer. Live exchange requests use this computer’s connection directly to the exchange. Broker attribution is disabled.</p><p><a href='/trade'>Open trading terminal</a></p><form id="profile"><label>Display name <input name='name' required maxlength='80'></label> <button>Save profile</button></form><p id='result'></p><p>Use Account → API Keys in the terminal to add exchange connections.</p><form method="post" action="/auth/logout"><button>Sign out</button></form><p><a href="/auth/register">Create another local account</a></p><script>fetch('/auth/profile').then(r=>r.json()).then(u=>{document.querySelector('input').value=u.name;document.querySelector('#identity').textContent='Signed in as '+u.localUsername+' · '+'local account';});document.querySelector('#profile').onsubmit=async e=>{e.preventDefault();const r=await fetch('/__local/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:document.querySelector('input').value})});document.querySelector('#result').textContent=r.ok?'Profile saved locally':'Unable to save';};</script></body></html>`);return;
  }
  if(!['/','/trade','/trade/'].includes(url.pathname)){res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end('<h1>This hosted page is unavailable locally</h1><a href="/trade">Return to the trading terminal</a>');return;}
  if(req.headers.rsc==='1'){const flight=await fs.readFile(path.join(root,'research/trade-flight.txt'),'utf8');res.writeHead(200,{'Content-Type':'text/x-component','Cache-Control':'no-store'});res.end(flight.replaceAll('"host":"preview.schizoterminal.invalid"','"host":"localhost"'));return;}
  let html=brandHtml(await fs.readFile(path.join(root,'assets/trade.html'),'utf8'),{community:false});html=html.replace('<head>','<head><script src="/brand-migration.js"></script><script src="/__local/network-config.js"></script><script src="/local-network.js"></script><script src="/local-bootstrap.js"></script><script src="/local-chart-settings.js"></script><script src="/local-chart-history.js"></script>').replaceAll('\\"host\\":\\"preview.schizoterminal.invalid\\"','\\"host\\":\\"localhost\\"');
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(html);
 }catch(error){console.error('Local request failed');json(res,{error:'Local service error'},500);}
});
attachGateway(server,port,store.key,auth);
server.listen(port,'127.0.0.1',()=>{
 console.log('Schizo Terminal Local: http://127.0.0.1:'+port+'/trade');
 process.send?.({type:'local-edition-ready'});
});
if(process.send)process.once('disconnect',()=>server.close(()=>process.exit(0)));
