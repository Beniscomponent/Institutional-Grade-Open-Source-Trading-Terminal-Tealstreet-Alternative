// Import progress is independent of the ledger: never rebuild charts for a page count.
export function createJournalProgress(update,{timers=globalThis,now=()=>performance.now(),interval=100}={}){
 let timer=null,last=-Infinity,value;
 const flush=()=>{timer=null;last=now();update(value);};
 return {push(next){value=next;if(timer!==null)return;const wait=interval-(now()-last);if(wait<=0)flush();else timer=timers.setTimeout(flush,wait);},cancel(){if(timer!==null)timers.clearTimeout(timer);timer=null;}};
}
export function updateJournalProgress(host,progress){
 const area=host?.querySelector('.sj-sync-progress');if(!area||!progress)return;
 const label=area.querySelector('[data-sync-label]'),bar=area.querySelector('progress');
 if(label)label.textContent=progress.stage==='executions'?'Reading execution history · '+progress.executions+' fills':'Importing '+progress.records+' close records · '+progress.done+' of '+progress.total+' history windows';
 if(bar){bar.max=Math.max(1,progress.total||1);bar.value=Math.max(0,progress.done||0);}
}
