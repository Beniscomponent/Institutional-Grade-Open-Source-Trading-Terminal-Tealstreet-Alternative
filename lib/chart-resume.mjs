import path from 'node:path';
import {parse} from '@babel/parser';

export function bindChartExchange(feed,exchange,controller,account,invalidate=false){
 controller?.setExchange(exchange,account);
 const changed=!!feed&&feed._exchange!==exchange;
 if(changed)feed.setExchange?.(exchange);
 if(changed||invalidate)feed?.forceResetCacheCallbacks?.();
}

// Browser sleep can leave a socket open while its subscription has stopped.
// Recover the subscription and history together without changing timeframe.
export function chartReturnRecovery(widget,feed,isAlive,controller,env=globalThis){
 let hiddenAt=env.document.visibilityState==='hidden'?env.Date.now():null,timer=null,lastRecovery=-Infinity,disposed=false,pendingForce=false;
 const recover=force=>{
  timer=null;if(disposed||env.document.visibilityState==='hidden'||env.navigator.onLine===false||!isAlive())return;
  const now=env.Date.now(),stale=[...feed._lastBarTimestamps.values()].some(time=>now-time>70000);
  if((!force&&!stale)||now-lastRecovery<5000)return;
  lastRecovery=now;
  try{
   for(const bind of feed._schizoBarRebinds?.values()??[])bind();
   if(typeof widget.resetCache==='function')widget.resetCache();else feed.forceResetCacheCallbacks();
   for(let index=0;index<widget.chartsCount();index++)widget.chart(index).resetData();
  }catch(error){env.console?.warn?.('[Chart] Resume refresh failed; the next connection check will retry.',error);lastRecovery=-Infinity;}
 };
 const schedule=force=>{if(disposed)return;pendingForce||=force;env.clearTimeout(timer);timer=env.setTimeout(()=>{const forced=pendingForce;pendingForce=false;recover(forced);},250);};
 const visible=()=>{if(env.document.visibilityState==='hidden'){hiddenAt=env.Date.now();return;}const elapsed=hiddenAt===null?0:env.Date.now()-hiddenAt;hiddenAt=null;schedule(elapsed>=5000);};
 const focus=()=>schedule(false),online=()=>schedule(true),pageshow=event=>schedule(event?.persisted===true),returned=event=>schedule(event?.sleepDurationMs>=5000);
 env.document.addEventListener('visibilitychange',visible);env.addEventListener('focus',focus);env.addEventListener('pageshow',pageshow);env.addEventListener('online',online);controller?.on('runtimeReturn',returned);
 const interval=env.setInterval(()=>schedule(false),15000);
 return()=>{disposed=true;env.clearTimeout(timer);env.clearInterval(interval);env.document.removeEventListener('visibilitychange',visible);env.removeEventListener('focus',focus);env.removeEventListener('pageshow',pageshow);env.removeEventListener('online',online);controller?.off('runtimeReturn',returned);};
}

export function patchChartResume(source,filename){
 if(path.basename(filename)==='library.668013b6b41ce2feaa5c.js'){
  // TradingView cache instances can overlap during reset/recreation. A symbol
  // and resolution identify a stream, not its consumer. Give each cache its
  // own subscriber ID so late cleanup cannot cancel its replacement. Keep the
  // first two _#_ fields intact for the datafeed's resolution diagnostics.
  const from='qv(this._symbolInfo, this._resolution)',to='(this._schizoRealtimeSubscriberId ??= qv(this._symbolInfo, this._resolution) + "_#_schizo_" + (this._datafeed._schizoRealtimeSequence = (this._datafeed._schizoRealtimeSequence || 0) + 1))';
  if(source.split(from).length!==3)throw Error('Chart consumer subscription fingerprint changed');
  return source.replaceAll(from,to);
 }
 if(path.basename(filename)!=='3mudz806o3ejp.js')return source;
 const edits=[];const walk=node=>{if(!node||typeof node!=='object')return;
  if(node.type==='CallExpression'&&node.arguments[0]?.type==='ArrowFunctionExpression'&&node.arguments[1]?.type==='ArrayExpression'&&source.slice(node.arguments[1].start,node.arguments[1].end)==='[i,t,f,r]'&&source.slice(node.arguments[0].start,node.arguments[0].end).includes('"runtimeReturn"'))edits.push({start:node.arguments[0].start,end:node.arguments[0].end,text:'()=>{if(!i||!t||"hosted"===f||!r)return;return ('+chartReturnRecovery.toString()+')(t,r,()=>w.current&&!w.current.isDisposed,M.chartController);}'});
  for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(walk);else if(value?.type)walk(value);}
 };walk(parse(source));if(edits.length!==1)throw Error('Chart return effect fingerprint changed');
 for(const e of edits)source=source.slice(0,e.start)+e.text+source.slice(e.end);
 const once=(from,to)=>{if(source.split(from).length!==2)throw Error('Candle resume binding changed: '+from);source=source.replace(from,to);};
 once('e=()=>{n?.setExchange(b,s),r?.setExchange?.(b),r?.forceResetCacheCallbacks?.(),er.current=n?null:b,en.current=n??null}',
  'e=(invalidate=false)=>{('+bindChartExchange.toString()+')(r,b,n,s,invalidate);er.current=n?null:b;en.current=n??null}');
 once('if(i&&o){ei.current="reconnect",e();try','if(i&&o){ei.current="reconnect",e(true);try');
 once('ei.current="switch",e();try','ei.current="switch",e(true);try');
 once('pushOhlcvDiagnostic=e=>{','pushOhlcvDiagnostic=e=>{if(globalThis.__schizoTerminalLocalChartDebug)console.info("[chart-ohlcv] "+e);');
 once('l=()=>{this._klinesDisposers.get(r)?.();','l=()=>{s=!1;this._klinesDisposers.get(r)?.();');
 // The recovered inner disposer is also named s. Rename it before touching
 // the outer cache-reset latch, otherwise its temporal dead zone aborts bind.
 once('let s=this._exchange?.listenOHLCVWebworker','let schizoBarDisposer=this._exchange?.listenOHLCVWebworker');
 once('this._klinesDisposers.set(r,s)},h=','this._klinesDisposers.set(r,schizoBarDisposer)},h=');
 once('};l();let d=setTimeout(()=>{this._monitorStartTimers.delete(r)','};(this._schizoBarRebinds??=new Map).set(r,l);l();let d=setTimeout(()=>{this._monitorStartTimers.delete(r)');
 once('this._clearTickerRetry(e),this._klinesDisposers.get(e)?.()','this._schizoBarRebinds?.delete(e),this._clearTickerRetry(e),this._klinesDisposers.get(e)?.()');
 // Unique library IDs make every unsubscribe authoritative. The recovered
 // 250 ms guess could retain a disposed chart listener and hide this race.
 const stale='if(t&&t!==ty&&!this._tickerRetryTimers.has(e)&&r>=0&&r<tv.STALE_UNSUBSCRIBE_GRACE_MS)return void this.pushOhlcvDiagnostic(`ignored stale unsubscribeBars guid=${e} ageMs=${r} exchange=${this._exchangeName}`);';
 once(stale,'');
 return source;
}
