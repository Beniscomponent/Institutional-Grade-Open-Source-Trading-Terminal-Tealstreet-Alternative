import crypto from 'node:crypto';
import {promisify} from 'node:util';
export const desktopSessionLifetime=60*24*60*60*1000;
const scrypt=promisify(crypto.scrypt),lifetime=desktopSessionLifetime;
const parameters={N:131072,r:8,p:1,maxmem:160*1024*1024};
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');

export async function createAuth(store,{cookieName='ts_local_session',onSignOut=()=>{},clock=Date.now}={}){
 const sessionCookie=(token,age=lifetime/1000)=>`${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}`;
 const state=store.data;state.auth??={users:[],sessions:[]};state.profiles??={};await store.save();
 const revoked=new Set(),revokeListeners=new Set(),profileListeners=new Set(),attempts=new Map();let inflight=0,registration=Promise.resolve();
 const tokenFrom=req=>{const pairs=(req.headers.cookie??'').split(';').map(v=>v.trim());const own=pairs.find(v=>v.startsWith(cookieName+'='));if(own)return own.slice(cookieName.length+1);const legacy=pairs.find(v=>v.startsWith('ts_local_session='));return legacy?.slice('ts_local_session='.length);};
 const facade=user=>({get data(){return state.profiles[user.id];},save:store.save,key:crypto.createHmac('sha256',store.key).update('profile:'+user.id).digest()});
 const resolve=req=>{
  const token=tokenFrom(req);if(!token||!/^[A-Za-z0-9_-]{43}$/.test(token))return null;
  const hash=digest(token),session=state.auth.sessions.find(v=>v.hash===hash&&v.expiresAt>clock());if(!session||revoked.has(hash))return null;
  const user=state.auth.users.find(v=>v.id===session.userId);if(!user||!state.profiles[user.id])return null;
  return {user,store:facade(user),sessionId:hash,expiresAt:session.expiresAt};
 };
 const publicProfile=ctx=>({...ctx.store.data.user,localUsername:ctx.user.username,authProvider:'local',localMigrationOwner:ctx.user.legacyOwner===true});
 async function issue(user,res,expiresAt=clock()+lifetime){
  const token=crypto.randomBytes(32).toString('base64url'),now=clock(),sessionExpiresAt=Math.min(expiresAt,now+lifetime);if(!Number.isFinite(sessionExpiresAt)||sessionExpiresAt<=now)throw Error('Sign-in expired. Continue with your terminal account again.');state.auth.sessions=state.auth.sessions.filter(v=>v.expiresAt>now);
  const own=state.auth.sessions.filter(v=>v.userId===user.id);if(own.length>=10){const oldest=own[0];state.auth.sessions=state.auth.sessions.filter(v=>v!==oldest);for(const listener of revokeListeners)listener(oldest.hash);}
  state.auth.sessions.push({hash:digest(token),userId:user.id,createdAt:now,expiresAt:sessionExpiresAt});await store.save();res.setHeader('Set-Cookie',sessionCookie(token,Math.max(1,Math.floor((sessionExpiresAt-now)/1000))));
 }
 async function handle(req,res,url,json,body,html){
  const p=url.pathname,m=req.method;
  if(p==='/__local/auth/status'){const ctx=resolve(req);json(res,{registered:state.auth.users.length>0,authenticated:Boolean(ctx),provider:'local',migrationAvailable:false,...(ctx?{username:ctx.user.username,profileProvider:'local'}:{} )});return true;}
  if(p==='/auth/profile'){const ctx=resolve(req);json(res,ctx?publicProfile(ctx):{error:'Sign in required'},ctx?200:401);return true;}
  if(['/auth/logout','/api/auth/logout','/api/logout'].includes(p)){
   const ctx=resolve(req);if(ctx){revoked.add(ctx.sessionId);state.auth.sessions=state.auth.sessions.filter(v=>v.hash!==ctx.sessionId);for(const listener of revokeListeners)listener(ctx.sessionId);await onSignOut(ctx.user.id);await store.save();}
   res.setHeader('Set-Cookie',sessionCookie('',0));res.writeHead(303,{Location:'/auth/login','Cache-Control':'no-store'});res.end();return true;
  }
  if(!['/auth/login','/auth/register'].includes(p))return false;
  if(m==='GET'){html(res,{mode:p.endsWith('register')?'register':'login',first:state.auth.users.length===0});return true;}
  if(m!=='POST'){json(res,{error:'Method not allowed'},405);return true;}
  const b=(await body(req))??{},username=typeof b.username==='string'?b.username.trim().toLowerCase():'',password=b.password;
  if(!/^[a-z0-9_.-]{3,40}$/.test(username)||typeof password!=='string'||password.length>128){json(res,{error:'Use a username of 3–40 letters, numbers, dots, underscores or hyphens, and a password up to 128 characters'},400);return true;}
  const now=Date.now(),rate=attempts.get(username)??{count:0,until:now+15*60*1000};if(rate.until<now){rate.count=0;rate.until=now+15*60*1000;}attempts.set(username,rate);
  if(rate.count>=10||inflight>=2){json(res,{error:'Too many attempts. Try again later.'},429);return true;}rate.count++;inflight++;
  try{
   if(p==='/auth/register'){
    if(password.length<12){json(res,{error:'Use at least 12 characters for your password'},400);return true;}
    const salt=crypto.randomBytes(16),hash=await scrypt(password,salt,64,parameters);
    let done;const previous=registration;registration=new Promise(r=>done=r);await previous;
    try{
     if(state.auth.users.some(v=>v.username===username)){json(res,{error:'This username is already in use'},409);return true;}
     if(state.auth.users.length>=100){json(res,{error:'Local account limit reached'},409);return true;}
     const first=state.auth.users.length===0,id=first?state.user.sub:'local|'+crypto.randomUUID(),name=String(b.name??username).trim().slice(0,80)||username;
     const user={id,username,legacyOwner:first,password:{algorithm:'scrypt',salt:salt.toString('base64'),hash:hash.toString('base64')},createdAt:new Date().toISOString()};
     const profile=first?structuredClone(Object.fromEntries(Object.entries(state).filter(([key])=>!['auth','profiles'].includes(key)))):{user:{sub:id,name,nickname:name,email:username+'@localhost'},settings:{},collections:{},aliases:{},aliasRevision:0,vault:{metadata:{revision:0,schemaVersion:null,kdfSalt:null,verifier:null},data:null,corrupt:false}};
     profile.user={...profile.user,sub:id,name,nickname:name};state.profiles[id]=profile;state.auth.users.push(user);await issue(user,res);for(const listener of profileListeners)listener(facade(user));rate.count=0;json(res,{ok:true,redirect:'/trade',preservedExistingData:first});return true;
    }finally{done();}
   }
   const user=state.auth.users.find(v=>v.username===username&&v.password),salt=user?Buffer.from(user.password.salt,'base64'):Buffer.alloc(16),expected=user?Buffer.from(user.password.hash,'base64'):Buffer.alloc(64);
   const found=await scrypt(password,salt,64,parameters);
   if(!user||expected.length!==found.length||!crypto.timingSafeEqual(found,expected)){json(res,{error:'Username or password is incorrect'},401);return true;}
   await issue(user,res);rate.count=0;json(res,{ok:true,redirect:'/trade'});return true;
  }finally{inflight--;if(attempts.size>1000)for(const [key,value]of attempts)if(value.until<Date.now())attempts.delete(key);}
 }
 return {resolve,handle,publicProfile,onRevoke:fn=>revokeListeners.add(fn),onProfile:fn=>profileListeners.add(fn),profiles:()=>state.auth.users.map(facade)};
}
