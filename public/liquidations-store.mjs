import {TradeBuffer} from './trades-model.mjs';
import {normalizeLiquidationConfig,liquidationMarkets,liquidationSubscription,decodeLiquidations,liquidationAcknowledged} from './liquidations-model.mjs';
import {TradeFeedPool} from './trades-feeds.mjs';
const manifestKey='schizo:liquidations:modules:v1',historyKey='schizo:liquidations:history:v1';
export class LiquidationRecorder{
 constructor({storage=globalThis.localStorage,pool,now=Date.now,timers=globalThis,limit=3000}={}){
  this.storage=storage;this.now=now;this.timers=timers;this.pool=pool??new TradeFeedPool({markets:liquidationMarkets,subscription:liquidationSubscription,decode:decodeLiquidations,acknowledge:liquidationAcknowledged});this.buffer=new TradeBuffer(limit);this.modules=new Map();this.activeScopes=new Set(['terminal']);this.feeds=new Map();this.listeners=new Set();this.error='';this.gaps=[];
  try{const history=JSON.parse(storage?.getItem(historyKey)??'null');this.buffer.append((history?.rows??[]).filter(t=>t&&liquidationMarkets.some(m=>m.id===t.marketId)&&Number.isFinite(t.time)&&t.time<=now()+120000&&t.time>now()-7*86400000&&t.key&&Number.isFinite(t.quoteSize)&&t.quoteSize>0));this.gaps=(history?.gaps??[]).slice(-30);if(history?.savedAt)this.gaps.push({time:now(),detail:'Application reopened; events while closed are unavailable.'});const manifest=JSON.parse(storage?.getItem(manifestKey)??'{}');for(const [id,c]of Object.entries(manifest))if(/^(terminal-liq:liquidations_|analytics-)[\w-]+$/.test(id))this.modules.set(id,normalizeLiquidationConfig(c));}catch{this.error='Saved liquidation history could not be read.';}
  this.sync();
 }
 subscribe(listener){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 emit(packet){for(const fn of this.listeners)fn(packet);}
 saveConfig(){try{this.storage?.setItem(manifestKey,JSON.stringify(Object.fromEntries(this.modules)));}catch{this.error='Settings could not be saved on this device.';this.emit({type:'status'});}}
 configure(id,config){const next=normalizeLiquidationConfig(config),old=this.modules.get(id);if(JSON.stringify(old)===JSON.stringify(next))return next;this.modules.set(id,next);this.saveConfig();this.sync();this.emit({type:'config',id});return next;}
 remove(id){if(this.modules.delete(id)){this.saveConfig();this.sync();}}
 reconcile(scope,ids){const keep=new Set(ids);for(const id of this.modules.keys())if((scope==='terminal'?id.startsWith('terminal-liq:'):id.startsWith('analytics-'))&&!keep.has(id))this.remove(id);for(const id of ids)if(!this.modules.has(id))this.configure(id,{});}
 setScopeActive(scope,active){if(!['terminal','analytics'].includes(scope))return;if(active)this.activeScopes.add(scope);else this.activeScopes.delete(scope);this.sync();this.emit({type:'status'});}
 sync(){const wanted=new Map();for(const [owner,c] of this.modules){if(c.paused||!this.activeScopes.has(owner.startsWith('analytics-')?'analytics':'terminal'))continue;for(const id of c.markets)wanted.set(c.asset+':'+id,{base:c.asset,id});}for(const [key,feed]of this.feeds)if(!wanted.has(key)){feed.stop();this.feeds.delete(key);}for(const [key,{base,id}]of wanted)if(!this.feeds.has(key)){const feed={state:'connecting',detail:'',gap:false,stop:()=>{}};this.feeds.set(key,feed);feed.stop=this.pool.subscribe(base,id,p=>{if(p.type==='status'){if(p.gap&&!feed.gap){this.gaps.push({time:this.now(),detail:base+' · '+id+' disconnected; events during the gap are unavailable.'});this.gaps=this.gaps.slice(-30);this.scheduleSave();}Object.assign(feed,p);this.emit({type:'status'});}else{const rows=this.buffer.append(p.rows);if(rows.length){this.scheduleSave();this.emit({type:'rows',rows});}}});}}
 scheduleSave(){if(this.saveTimer)return;this.saveTimer=this.timers.setTimeout(()=>{this.saveTimer=null;this.flush();},1000);}
 flush(){try{const rows=this.buffer.rows.filter(r=>r.time>this.now()-7*86400000);this.storage?.setItem(historyKey,JSON.stringify({version:1,savedAt:this.now(),rows,gaps:this.gaps}));if(this.error)this.error='';}catch{this.error='Device storage is full or unavailable. New events remain in memory until this page closes.';this.emit({type:'status'});}}
 visible(config,limit=150){return this.buffer.rows.filter(r=>r.base===config.asset&&config.markets.includes(r.marketId)&&r.quoteSize>=config.minimum).slice(0,limit);}
 clear(asset){this.buffer.rows=this.buffer.rows.filter(r=>r.base!==asset);this.flush();this.emit({type:'status'});}
 destroy(){this.timers.clearTimeout(this.saveTimer);this.flush();for(const feed of this.feeds.values())feed.stop();this.feeds.clear();this.listeners.clear();}
}
let singleton;
export function liquidationRecorder(){return singleton??=new LiquidationRecorder();}
export function reconcileTerminalLiquidations(ids){liquidationRecorder().reconcile('terminal',ids.map(id=>'terminal-liq:'+id));}
export function setAnalyticsLiquidationsActive(active){liquidationRecorder().setScopeActive('analytics',active);}
export function reconcileAnalyticsLiquidations(panels){liquidationRecorder().reconcile('analytics',panels.filter(p=>p.type==='liquidations').map(p=>p.id));}
if(typeof window!=='undefined'){
 const boot=()=>{if(globalThis.__schizoTerminalDeviceOnly&&!globalThis.__schizoTerminalDeviceVault){setTimeout(boot,150);return;}const recorder=liquidationRecorder();let last;
 const analytics=()=>{const raw=localStorage.getItem('schizo:analytics-layout:v1');if(raw===last)return;last=raw;try{const value=JSON.parse(raw);if(Array.isArray(value?.panels))reconcileAnalyticsLiquidations(value.panels);}catch{}};analytics();setInterval(analytics,5000);
 window.addEventListener('online',()=>recorder.pool.refresh());window.addEventListener('pagehide',()=>{recorder.flush();recorder.pool.suspend();});window.addEventListener('pageshow',()=>recorder.pool.refresh());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')recorder.flush();else recorder.pool.refresh();});
 };boot();
}
