import crypto from 'node:crypto';
import {parse} from '@babel/parser';
import {emptyJournal,journalChange} from '../public/journal-storage.mjs';
import {saveEquitySamples} from '../public/equity-storage.mjs';

export async function handleApi(req,res,url,store,json,body){
 const p=url.pathname.replace(/\/$/,''),m=req.method,s=store.data;
 const write=async(value)=>{await store.save();return json(res,value);};
 const list=key=>(s.collections[key]??=[]);
 if(p==='/api/equity-curve'){
  if(m==='GET')return json(res,{samples:saveEquitySamples(s.equitySamples??[])});
  if(m!=='POST')return json(res,{error:'Method not allowed'},405);
  try{s.equitySamples=saveEquitySamples(s.equitySamples??[],(await body(req)).samples);}catch{return json(res,{error:'Invalid equity samples'},400);}
  await store.save();return json(res,{samples:s.equitySamples});
 }
 if(p==='/api/journal'){
  const current=s.journal??emptyJournal();
  if(m==='GET')return json(res,current);
  if(m!=='POST')return json(res,{error:'Method not allowed'},405);
  let next;try{const change=await body(req);next=journalChange(s.journal??emptyJournal(),change);}catch(error){return json(res,{error:error.message},error.status??400);}
  s.journal=next;await store.save();return json(res,next);
 }
 if(p==='/__local/alert-events')return json(res,{events:(s.alertEvents??[]).filter(v=>v.id>Number(url.searchParams.get('since')??0))});
 if(p==='/__local/accounts'){
  if(m==='GET'){if(!s.accounts){s.accounts=[{name:'default-demo',exchange:'bybit',apiKey:'',apiSecret:'',active:true,pinned:true,testnet:false}];await store.save();}return json(res,s.accounts);}
  const b=await body(req);if(!Array.isArray(b)||b.length>200)return json(res,{error:'Invalid accounts list'},400);
  if(store.replaceAccounts)store.replaceAccounts(b);else s.accounts=b;
  return write({ok:true});
 }
 if(p==='/auth/profile')return json(res,s.user);
 if(['/auth/login','/auth/logout','/api/auth/logout'].includes(p)){res.writeHead(302,{Location:'/__local'});res.end();return;}
 if(p==='/__local/profile'){if(m==='GET')return json(res,s.user);const b=await body(req);if(typeof b.name!=='string'||!b.name.trim())return json(res,{error:'A name is required'},400);s.user.name=b.name.trim().slice(0,80);s.user.nickname=s.user.name;return write(s.user);}
 if(p==='/api/version')return json(res,{revision:'2026-10-15-1add05c0'});
 if(p==='/api/logs/token')return json(res,{token:'local-discard-only',expiresAt:Date.now()+3600000});
 if(p==='/api/feature-flags')return json(res,{ENABLE_HOSTED_SERVER:false,FORCE_ENABLE_HOSTED_SERVER:false,...(s.featureFlags??{})});
 if(p==='/api/entitlements')return json(res,{});
 if(p==='/api/settings'){
  const id=url.searchParams.get('profile')??'default';
  if(m==='GET')return json(res,{settings:s.settings[id]??{}});
  if(['POST','PUT'].includes(m)){s.settings[id]=await body(req);return write({ok:true});}
 }
 if(p==='/api/settings_profiles'){
  if(m==='GET')return json(res,Object.keys(s.settings).map(profile=>({profile,createdAt:new Date(0).toISOString()})));
  if(m==='DELETE'){delete s.settings[url.searchParams.get('profile')];return write({ok:true});}
 }
 if(p==='/api/cli/aliases'){
  if(m==='POST'){const b=await body(req);for(const change of b.changes??[]){if(typeof change.name!=='string')continue;s.aliases[change.name]={name:change.name,command:change.command,revision:++s.aliasRevision};}await store.save();}
  return json(res,{entries:Object.values(s.aliases),revision:s.aliasRevision,skipped:[]});
 }
 if(p==='/api/synced-exchanges'){
  if(m==='GET')return json(res,s.vault);
  if(m==='DELETE'){s.vault={metadata:{revision:s.vault.metadata.revision+1,schemaVersion:null,kdfSalt:null,verifier:null},data:null,corrupt:false};return write({ok:true});}
  if(m==='POST'){const b=await body(req);if(b.expectedRevision!==s.vault.metadata.revision)return json(res,{currentRevision:s.vault.metadata.revision},409);if(!b.encrypted_exchanges?.client_encrypted||typeof b.encrypted_exchanges.data!=='string')return json(res,{error:'Client-encrypted vault required'},400);s.vault={metadata:{...s.vault.metadata,revision:s.vault.metadata.revision+1,schemaVersion:b.schemaVersion??2,...(b.kdfSalt?{kdfSalt:b.kdfSalt}:{}),...(b.verifier?{verifier:b.verifier}:{})},data:b.encrypted_exchanges.data,corrupt:false};return write({revision:s.vault.metadata.revision});}
 }
 if(p==='/api/encrypted-exchanges'){if(m==='GET')return json(res,{encrypted_exchanges:s.encryptedExchanges??null});if(m==='POST'){s.encryptedExchanges=(await body(req)).encrypted_exchanges;return write({encrypted:true});}}
 if(p==='/api/encrypted-exchanges-raw'&&m==='DELETE'){delete s.encryptedExchanges;return write({ok:true});}
 if(p==='/api/local-vault'){if(m==='GET')return s.localDek?json(res,{dek:s.localDek}):json(res,{error:'Not created'},404);if(m==='POST'){const b=await body(req);if(typeof b.dek!=='string'||Buffer.from(b.dek,'base64').length!==32)return json(res,{error:'Invalid key'},400);s.localDek=b.dek;return write({dek:s.localDek});}}
 if(p==='/api/proxykey'){
  const b64=v=>Buffer.from(JSON.stringify(v)).toString('base64url');const part=b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:s.user.sub,iss:'schizoterminal-local',iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600});return json(res,{token:part+'.'+crypto.createHmac('sha256',store.key).update(part).digest('base64url')});
 }
 const news={'my-community-handles':{communities:[]},communities:{communities:[]},builtins:{accounts:[]},'handle-prefs':{prefs:{}},'custom-twitter-lists':{lists:[]},'me/subscription':{limits:{customHandlesCap:0}}};
 if(p.startsWith('/api/news-feed/')&&news[p.slice(15)])return json(res,news[p.slice(15)]);
 if(p==='/api/affiliate/builder-assignment')return json(res,{assignments:[],assignment:null});
 if(p==='/api/affiliate/summary')return json(res,{summary:null,referrals:[],commissions:[]});
 if(p==='/api/user-geo')return json(res,{country:null,region:null,local:true});
 if(p==='/api/position-alerts-token')return json(res,{error:'Hosted aggregate position alerts are unavailable locally'},501);
 if(p==='/api/arkham')return json(res,{addresses:[]});
 if(p==='/api/themes'){if(m==='GET')return json(res,{themes:s.themes??{}});s.themes=await body(req);return write({ok:true});}
 if(p==='/api/notifications/rules'){if(m==='GET')return json(res,{settings:s.notificationSettings??{rules:[]},isDefault:!s.notificationSettings});s.notificationSettings=await body(req);return write({settings:s.notificationSettings,isDefault:false});}
 if(p==='/api/notifications/devices')return json(res,{devices:[]});
 if(p==='/api/notifications/test')return json(res,{error:'Mobile push delivery is unavailable locally'},501);
 if(p==='/api/modules/screen'){
  const b=await body(req);if(typeof b.code!=='string'||b.code.length>1024*1024)return json(res,{allowed:false,tier:'blocked',reason:'Code must be text under 1 MB'});
  try{parse(b.code,{sourceType:'unambiguous',plugins:['typescript','jsx']});}catch(error){return json(res,{allowed:false,tier:'blocked',reason:'Syntax error: '+error.message});}
  // Local execution still uses the recovered client sandbox and user-approved
  // capabilities. This does not issue a hosted attestation or certify safety.
  return json(res,{allowed:true,tier:'local-only',reason:'Local code: syntax checked; original client sandbox and capability approvals apply'});
 }
 if(p.startsWith('/api/tv/')){
  const items=list(p);const type=p.split('/').at(-1);const nameKey={studyTemplate:'study_template_name',drawingTemplate:'drawing_template_name',chartTemplate:'chart_template_name'}[type];const id=url.searchParams.get('chart_id')??url.searchParams.get(nameKey);
  if(m==='GET'){if(!id)return json(res,items);const row=items.find(v=>String(v.id??v[nameKey])===id);return row?json(res,{content:row.content}):json(res,{error:'Not found'},404);}
  if(m==='DELETE'){s.collections[p]=items.filter(v=>String(v.id??v[nameKey])!==id);return write({ok:true});}
  const b=await body(req);const row=type==='charts'?{...b,id:b.id??crypto.randomUUID(),timestamp:Math.floor(Date.now()/1000)}:{...Object.fromEntries(url.searchParams),content:b};const at=items.findIndex(v=>String(v.id??v[nameKey])===String(row.id??row[nameKey]));if(at<0)items.push(row);else items[at]=row;return write({id:row.id??row[nameKey]});
 }
 if(p==='/api/custom-modules/sync'){
  const b=await body(req);const deleted=new Set((b.tombstones??[]).map(id=>id.id??id));s.deletedIds??={};const tombstones=new Set([...(s.deletedIds['/api/custom-modules']??[]),...deleted]);s.collections['/api/custom-modules']=list('/api/custom-modules').filter(v=>!deleted.has(v.id));for(const row of b.modules??[]){const a=list('/api/custom-modules');const at=a.findIndex(v=>v.id===row.id);if(at<0)a.push(row);else a[at]=row;tombstones.delete(row.id);}s.deletedIds['/api/custom-modules']=[...tombstones];if('globalModule'in b)s.globalModule=b.globalModule;return write({skipped:[],tombstonesApplied:b.tombstones??[]});
 }
 const shapes={'/api/themes':'themes','/api/custom-modules':'modules','/api/custom-modules/drafts':'drafts','/api/custom-hotkeys':'hotkeys','/api/custom-chart-studies':'studies','/api/price-alerts':'alerts','/api/notification-rules':'rules','/api/notifications/rules':'rules','/api/modules/marketplace/listings':'listings','/api/modules/marketplace/indicator-templates':'templates'};
 if(shapes[p]){
  const key=shapes[p],items=list(p);
  s.deletedIds??={};const deletedIds=s.deletedIds[p]??=[];
  if(m==='GET')return json(res,{[key]:items,data:items,items,total:items.length,revision:0,deletedIds,...(key==='modules'?{withheld:[],globalModule:s.globalModule??null}:{})});
  if(m==='DELETE'){const id=url.searchParams.get('id')??url.searchParams.get('moduleId');s.collections[p]=items.filter(v=>String(key==='drafts'?v.moduleId:v.id)!==id);if(id&&!deletedIds.includes(id))deletedIds.push(id);return write({ok:true});}
  const b=await body(req);if(Array.isArray(b[key]))s.collections[p]=b[key].filter(v=>!deletedIds.includes(v.id));else if(Array.isArray(b))s.collections[p]=b.filter(v=>!deletedIds.includes(v.id));else{
   if(key==='alerts'&&m==='POST'&&!['bybit','binance'].includes(b.exchange))return json(res,{error:'Local price-alert monitoring currently supports Bybit and Binance'},400);
   const id=b.id??crypto.randomUUID(),at=items.findIndex(v=>key==='drafts'?v.moduleId===b.moduleId:v.id===id);
   const row={...items[at],...b,id,createdAt:b.createdAt??items[at]?.createdAt??new Date().toISOString()};
   if(key==='alerts'){for(const [from,to]of Object.entries({interval_sec:'intervalSec',trigger_mode:'triggerMode',cooldown_sec:'cooldownSec',is_active:'isActive'}))if(from in b)row[to]=b[from];row.isActive??=true;row.fireCount??=0;}
   s.deletedIds[p]=deletedIds.filter(v=>v!==id);if(at<0)items.push(row);else items[at]=row;if(m==='PUT')return write(row);
  }return write({ok:true,[key]:s.collections[p]});
 }
 return json(res,{error:'This service has not been implemented locally',path:p},501);
}
