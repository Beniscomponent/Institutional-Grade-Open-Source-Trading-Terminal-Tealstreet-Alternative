import {cleanExecutionData,mergeExecutions,mergeAdjustments,mergeExecutionRanges,positionLifecycles} from './journal-lifecycle.mjs';
import {cleanReview,MAX_TRADES,mergeTrades,validDay} from './journal-model.mjs';
import {mergeBinanceFunding} from './journal-binance-model.mjs';
import {normalizeMarketEdgeSort} from './journal-market-sort.mjs';
export const emptyJournal=()=>({version:1,revision:0,connections:[],accounts:{},preferences:{}});
export const JOURNAL_PERIODS=['all','7','14','30','90','custom'];
export function normalizeJournalDateRange(value){
 const period=JOURNAL_PERIODS.includes(value?.period)?value.period:'all';
 if(period!=='custom')return {period};
 const date=key=>typeof value[key]==='string'&&validDay(value[key])?value[key]:'';
 return {period,from:date('from'),to:date('to')};
}
export function journalChange(current,change){
 if(!change||change.revision!==current.revision)throw Object.assign(Error('The journal changed in another tab. Reopen Journal and retry.'),{status:409});
 const next=structuredClone(current),id=change.id,validId=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
 if(['connection','sync','review','forget','restore','candles','excursion'].includes(change.action)&&!validId(id))throw Error('Invalid journal connection.');
 if(change.action==='connection'){
  if(next.connections.length>=20&&!next.connections.some(c=>c.id===id))throw Error('Up to 20 journal connections are supported.');
  const c=change.connection;if(!c||!['mainnet','testnet','demo'].includes(c.environment)||!['saved','journal'].includes(c.source)||c.exchange&&!['bybit','binance'].includes(c.exchange)||c.exchange==='binance'&&c.environment==='demo')throw Error('Invalid connection settings.');
  const row={id,name:String(c.name??(c.exchange==='binance'?'Binance':'Bybit')).trim().slice(0,60)||'Trading account',environment:c.environment,source:c.source,readOnly:!!c.readOnly,...c.exchange?{exchange:c.exchange}:{}};
  if(c.source==='journal'){if(typeof c.apiKey!=='string'||typeof c.apiSecret!=='string'||!c.apiKey.trim()||!c.apiSecret.trim()||c.apiKey.length>256||c.apiSecret.length>512||!c.readOnly)throw Error('Use a read-only, system-generated exchange key.');row.apiKey=c.apiKey;row.apiSecret=c.apiSecret;}
  next.connections=next.connections.filter(c=>c.id!==id).concat(row);next.accounts[id]??={trades:[],reviews:{},sync:null};
 }else if(change.action==='sync'){
  const connection=next.connections.find(c=>c.id===id),exchange=connection?.exchange??'bybit';
  if(!connection||!Array.isArray(change.trades)||change.trades.length>MAX_TRADES)throw Error('Invalid journal history.');
  const fields=['id','exchange','category','symbol','currency','orderId','side','closedAt','entry','exit','qty','net','fees','entryValue','exitValue','leverage','kind'],seen=new Set();
  const trades=change.trades.map(t=>{if(!t||t.exchange!==exchange||!['linear','inverse'].includes(t.category)||exchange==='binance'&&t.category!=='linear'||!['Long','Short'].includes(t.side)||!['closedAt','entry','exit','qty','net'].every(k=>typeof t[k]==='number'&&Number.isFinite(t[k]))||['closedAt','entry','exit','qty'].some(k=>t[k]<=0)||!['id','symbol','currency','orderId','kind'].every(k=>typeof t[k]==='string'&&t[k].length<240)||seen.has(t.id)||!['fees','entryValue','exitValue','leverage'].every(k=>t[k]===null||typeof t[k]==='number'&&Number.isFinite(t[k])))throw Error('Invalid journal record.');seen.add(t.id);return Object.fromEntries(fields.map(k=>[k,t[k]]));});
  const sync=change.sync;if(!sync?.complete||![sync.at,sync.start,sync.end].every(Number.isFinite)||sync.end<sync.start)throw Error('Incomplete sync cannot replace history.');
  const account=next.accounts[id]??{reviews:{}};const executionData=change.executionData?cleanExecutionData(change.executionData):account.executionData;if(executionData&&(executionData.exchange??'bybit')!==exchange)throw Error('Execution history belongs to a different exchange.');next.accounts[id]={...account,trades,reviews:account.reviews,...(executionData?{executionData}:{}),sync:{at:sync.at,start:sync.start,end:sync.end,complete:true,records:Number(sync.records)||0,excluded:Math.max(0,Number(sync.excluded)||0),categories:(sync.categories??[]).filter(v=>['linear','inverse'].includes(v)),...(sync.executionWarning?{executionWarning:String(sync.executionWarning).slice(0,2000)}:{})}};
 }else if(change.action==='excursion'){
  const account=next.accounts[id],v=change.value,t=account?.trades.find(t=>t.id===change.tradeId)??positionLifecycles(account?.trades??[],account?.executionData).completed.find(t=>t.id===change.tradeId);
  if(!t||!v||typeof v.key!=='string'||v.key.length>1000||!['usd','native','percent','at'].every(k=>typeof v[k]==='number'&&Number.isFinite(v[k]))||v.usd>0||v.percent>0||!['1','5','15','60','240','D'].includes(v.interval)||v.source!=='candle-estimate')throw Error('Invalid excursion estimate.');
  account.excursions={...(account.excursions??{}),[t.id]:Object.fromEntries(['key','usd','native','percent','at','interval','source'].map(k=>[k,v[k]]))};
 }else if(change.action==='candles'){
  const account=next.accounts[id],c=change.cache;if(!(account?.trades.some(t=>t.id===change.tradeId)||positionLifecycles(account?.trades??[],account?.executionData).completed.some(t=>t.id===change.tradeId))||!c||!['1','5','15','60','240','D'].includes(c.interval)||!Number.isFinite(c.at)||!Array.isArray(c.rows)||c.rows.length>1000)throw Error('Invalid candle cache.');
  const rows=c.rows.map(row=>{const keys=['time','open','high','low','close','volume'];if(!row||!keys.every(k=>typeof row[k]==='number'&&Number.isFinite(row[k]))||row.time<=0||row.low<=0||row.high<row.low||row.volume<0)throw Error('Invalid candle.');return Object.fromEntries(keys.map(k=>[k,row[k]]));});
  const key=change.tradeId+':'+c.interval+':'+(account.trades.find(t=>t.id===change.tradeId)??positionLifecycles(account.trades,account.executionData).completed.find(t=>t.id===change.tradeId)).closedAt,cache=account.candles??{};cache[key]={at:c.at,interval:c.interval,rows};account.candles=Object.fromEntries(Object.entries(cache).sort((a,b)=>b[1].at-a[1].at).slice(0,40));
 }else if(change.action==='restore'){
  const account=next.accounts[id];if(!account||!change.backup||!Array.isArray(change.backup.trades))throw Error('Connect the matching exchange account before restoring.');
  const checked=journalChange(current,{revision:current.revision,action:'sync',id,trades:change.backup.trades,sync:change.backup.sync,...(change.backup.executionData?{executionData:change.backup.executionData}:{})});
  account.trades=mergeTrades(checked.accounts[id].trades,account.trades);account.sync??=checked.accounts[id].sync;
  const restored=checked.accounts[id].executionData;if(restored){const current=account.executionData;account.executionData={...((current?.at??0)>restored.at?current:restored),fills:mergeExecutions(current?.fills??[],restored.fills),ranges:mergeExecutionRanges(current?(current.ranges??[{start:current.start,end:current.end}]):[],restored.ranges??[{start:restored.start,end:restored.end}]),adjustments:mergeAdjustments(current?.adjustments??[],restored.adjustments??[]),...(restored.exchange==='binance'?{funding:mergeBinanceFunding(current?.funding??[],restored.funding??[])}:{}),start:Math.min(current?.start??restored.start,restored.start)};}
  const reviews=change.backup.reviews??{};if(typeof reviews!=='object'||Array.isArray(reviews)||Object.keys(reviews).length>MAX_TRADES)throw Error('Invalid review backup.');
  const ids=new Set([...account.trades.map(t=>t.id),...positionLifecycles(account.trades,account.executionData).completed.map(t=>t.id)]);for(const [key,value]of Object.entries(reviews)){if(!ids.has(key))throw Error('Backup review does not match its history.');if(!account.reviews[key])account.reviews[key]=cleanReview(value);}
 }else if(change.action==='review'){
  const account=next.accounts[id];if(!(account?.trades.some(t=>t.id===change.tradeId)||positionLifecycles(account?.trades??[],account?.executionData).completed.some(t=>t.id===change.tradeId)))throw Error('This close record is not in your journal.');account.reviews[change.tradeId]=cleanReview(change.review);
 }else if(change.action==='forget'){
  next.connections=next.connections.filter(c=>c.id!==id);delete next.accounts[id];if(next.preferences.active===id)delete next.preferences.active;
 }else if(change.action==='preferences'){
  const p=change.preferences??{};if(p.active&&!validId(p.active))throw Error('Invalid account selection.');
  let zone=String(p.zone??'UTC');try{new Intl.DateTimeFormat('en',{timeZone:zone});}catch{zone='UTC';}
  const reportingCurrency=typeof p.reportingCurrency==='string'&&/^[A-Z0-9:._-]{1,240}$/.test(p.reportingCurrency)?p.reportingCurrency:'USD';
  next.preferences={active:p.active??'',zone,reportingCurrency,autoSync:p.autoSync===true,autoSyncConfigured:p.autoSyncConfigured===true,binanceFullScan:p.binanceFullScan===true,marketEdgeSort:normalizeMarketEdgeSort(p.marketEdgeSort??next.preferences.marketEdgeSort),dateRange:normalizeJournalDateRange(p.dateRange??next.preferences.dateRange)};
 }else throw Error('Unknown journal operation.');
 next.revision++;return next;
}
