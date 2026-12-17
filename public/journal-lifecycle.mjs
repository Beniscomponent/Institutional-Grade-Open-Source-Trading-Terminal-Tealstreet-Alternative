// Reconstruct flat-to-flat derivative positions, keeping the exchange close ledger intact.
// Sources: Bybit V5 execution/list (closedSize) and position/list (size/side).
import {cleanBinanceExecutionData,binancePositionLifecycles} from './journal-binance-model.mjs';
export const MAX_EXECUTIONS=50000;
const finite=v=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(Number(v));
export function normalizeExecution(raw,category){
 if(!['linear','inverse'].includes(category)||!raw.execId||!raw.orderId||!raw.symbol||!['Buy','Sell'].includes(raw.side)||!['Trade','BustTrade'].includes(raw.execType??'Trade'))return null;
 if(![raw.execQty,raw.execPrice,raw.execTime].every(finite)||Number(raw.execQty)<=0||Number(raw.execPrice)<=0||Number(raw.execTime)<=0)throw Error('Incomplete Bybit execution history.');
 const qty=Number(raw.execQty),closedQty=finite(raw.closedSize)?Number(raw.closedSize):null;if(closedQty!==null&&(closedQty<0||closedQty>qty))throw Error('Invalid execution close quantity.');
 return {id:category+':'+raw.execId,execId:String(raw.execId),orderId:String(raw.orderId),symbol:String(raw.symbol),category,side:raw.side,qty,closedQty,price:Number(raw.execPrice),time:Number(raw.execTime),fee:finite(raw.execFee)?Number(raw.execFee):null,sequence:String(raw.seq??''),leavesQty:finite(raw.leavesQty)?Number(raw.leavesQty):null};
}
export function mergeExecutions(previous=[],incoming=[]){const map=new Map(previous.map(e=>[e.id,e]));for(const e of incoming)if(e)map.set(e.id,e);if(map.size>MAX_EXECUTIONS)throw Error('Execution history exceeds this device’s 50,000-fill limit. Use a shorter import range. Cached history is preserved.');return [...map.values()].sort((a,b)=>a.time-b.time||a.sequence.localeCompare(b.sequence,undefined,{numeric:true})||a.execId.localeCompare(b.execId)||a.orderId.localeCompare(b.orderId)||(b.leavesQty??0)-(a.leavesQty??0));}
export function mergeAdjustments(previous=[],incoming=[]){const key=a=>a.category+':'+a.symbol+':'+a.time+':'+a.kind,map=new Map(previous.map(a=>[key(a)+':'+(a.id??''),a]));for(const a of incoming){const base=key(a);if(a.id)map.delete(base+':');else if([...map.values()].some(old=>old.id&&key(old)===base))continue;map.set(base+':'+(a.id??''),a);}if(map.size>10000)throw Error('Too many settlement adjustments for this import range.');return [...map.values()];}
export function mergeExecutionRanges(...sets){const ranges=sets.flat().map(r=>{if(!r||!Number.isFinite(r.start)||!Number.isFinite(r.end)||r.end<r.start)throw Error('Invalid execution coverage.');return {start:r.start,end:r.end};}).sort((a,b)=>a.start-b.start),merged=[];for(const range of ranges){const last=merged.at(-1);if(last&&range.start<=last.end+1)last.end=Math.max(last.end,range.end);else merged.push(range);}if(merged.length>100)throw Error('Too many separate execution import ranges.');return merged;}
export function cleanExecutionData(value){
 if(value?.exchange==='binance')return cleanBinanceExecutionData(value);
 if(value?.exchange&&value.exchange!=='bybit')throw Error('Unsupported execution provider.');
 if(!value||!Array.isArray(value.fills)||value.fills.length>MAX_EXECUTIONS||!Array.isArray(value.positions)||value.positions.length>1000||!value.complete||!['start','end','at'].every(k=>Number.isFinite(value[k]))||value.end<value.start)throw Error('Incomplete execution snapshot.');
 const fills=value.fills.map(f=>{if(!f||!['linear','inverse'].includes(f.category)||!['Buy','Sell'].includes(f.side)||!['qty','price','time'].every(k=>Number.isFinite(f[k])&&f[k]>0)||f.closedQty!==null&&(!Number.isFinite(f.closedQty)||f.closedQty<0||f.closedQty>f.qty)||!['id','execId','orderId','symbol','sequence'].every(k=>typeof f[k]==='string'&&f[k].length<240)||f.fee!==null&&!Number.isFinite(f.fee))throw Error('Invalid execution record.');return Object.fromEntries(['id','execId','orderId','symbol','category','side','qty','closedQty','price','time','fee','sequence','leavesQty'].map(k=>[k,f[k]]));});
 const positions=value.positions.map(p=>{if(!p||!['linear','inverse'].includes(p.category)||!['Long','Short'].includes(p.side)||typeof p.symbol!=='string'||p.symbol.length>120||!Number.isFinite(p.qty)||p.qty<0||!Number.isFinite(p.updatedAt))throw Error('Invalid position snapshot.');return {category:p.category,symbol:p.symbol,side:p.side,qty:p.qty,updatedAt:p.updatedAt};});
 const adjustments=(value.adjustments??[]).map(a=>{if(!a||!['linear','inverse'].includes(a.category)||typeof a.symbol!=='string'||a.symbol.length>120||!Number.isFinite(a.time)||typeof a.kind!=='string'||a.kind.length>80)throw Error('Invalid settlement adjustment.');if(a.net!=null&&(!Number.isFinite(a.net)||a.kind!=='SessionSettlePnL'||a.currency!=='USDC'||a.category!=='linear'))throw Error('Invalid session settlement value.');return {category:a.category,symbol:a.symbol,time:a.time,kind:a.kind,id:typeof a.id==='string'?a.id.slice(0,240):'',net:a.net??null,currency:a.currency??null};});
 return {fills:mergeExecutions([],fills),positions,adjustments:mergeAdjustments([],adjustments),ranges:mergeExecutionRanges(value.ranges??[{start:value.start,end:value.end}]),start:value.start,end:value.end,at:value.at,complete:true};
}
export function positionLifecycles(closeRecords,executionData){
 if(executionData?.exchange==='binance')return binancePositionLifecycles(closeRecords,executionData);
 if(!executionData?.complete)return {completed:[],open:[],incomplete:[],unassigned:closeRecords.length,available:false};
 const coverage=mergeExecutionRanges(executionData.ranges??[{start:executionData.start,end:executionData.end}]);
 const fills=mergeExecutions([],executionData.fills),groups=new Map(),orders=new Map(),closeTotals=new Map(),cycleOrders=new Map(),completed=[],open=[],incomplete=[];
 for(const c of closeRecords){const key=c.category+':'+c.symbol+':'+c.orderId;orders.set(key,c);}
 const quantityByOrder=new Map();for(const f of fills){const key=f.category+':'+f.symbol+':'+f.orderId;quantityByOrder.set(key,(quantityByOrder.get(key)??0)+f.qty);}
 for(const f of fills){const key=f.category+':'+f.symbol+':'+f.orderId,c=orders.get(key),closed=f.closedQty??(c?f.qty*Math.min(1,c.qty/(quantityByOrder.get(key)||1)):0),entry=f.qty-closed;
  const add=(side,kind,qty)=>{if(qty<=1e-10)return;const key=f.category+':'+f.symbol+':'+side;if(!groups.has(key))groups.set(key,[]);groups.get(key).push({...f,side:side,action:kind,qty,orderKey:f.category+':'+f.symbol+':'+f.orderId});};
  add(f.side==='Buy'?'Short':'Long','exit',closed);add(f.side==='Buy'?'Long':'Short','entry',entry);
  if(closed>0)closeTotals.set(key,(closeTotals.get(key)??0)+closed);
 }
 for(const [key,events]of groups){const [category,symbol,side]=key.split(':'),positions=executionData.positions.filter(p=>p.category===category&&p.symbol===symbol&&p.side===side),ending=positions.reduce((sum,p)=>sum+p.qty,0),delta=events.reduce((sum,e)=>sum+(e.action==='entry'?e.qty:-e.qty),0),initial=ending-delta,tolerance=Math.max(1e-9,Math.abs(ending)*1e-8),unsafe=initial<-tolerance||positions.some(p=>p.updatedAt>executionData.end);
  let quantity=Math.max(0,initial),cycle=quantity>tolerance?{events:[],unknown:true,openedAt:null}:null;
  for(const e of events){if(!cycle)cycle={events:[],unknown:unsafe,openedAt:e.action==='entry'?e.time:null};cycle.events.push(e);
   if(e.action==='entry')quantity+=e.qty;else{quantity-=e.qty;if(quantity<-tolerance){cycle.unknown=true;quantity=0;}}
   if(quantity<=tolerance){quantity=0;const c=finish(cycle,category,symbol,side);(c.incomplete?incomplete:completed).push(c);cycle=null;}
  }
  if(cycle)open.push({...finish(cycle,category,symbol,side),remainingQty:quantity,status:'open'});
 }
 function finish(cycle,category,symbol,side){
  const entries=cycle.events.filter(e=>e.action==='entry'),exits=cycle.events.filter(e=>e.action==='exit'),qty=entries.reduce((s,e)=>s+e.qty,0),exitQty=exits.reduce((s,e)=>s+e.qty,0),keys=[...new Set(exits.map(e=>e.orderKey))],records=keys.map(k=>orders.get(k)).filter(Boolean),first=cycle.events[0],last=cycle.events.at(-1),id='position:'+category+':'+symbol+':'+side+':'+(entries[0]?.execId??first.execId);
  const missing=keys.length!==records.length||keys.some(k=>Math.abs((orders.get(k)?.qty??0)-(closeTotals.get(k)??0))>Math.max(1e-9,(orders.get(k)?.qty??0)*1e-7));
  for(const k of keys){if(!cycleOrders.has(k))cycleOrders.set(k,[]);cycleOrders.get(k).push(id);}
  const weighted=events=>{const q=events.reduce((s,e)=>s+e.qty,0);return q?(category==='inverse'?q/events.reduce((s,e)=>s+e.qty/e.price,0):events.reduce((s,e)=>s+e.qty*e.price,0)/q):null;};
  return {id,exchange:'bybit',category,symbol,side,currency:records[0]?.currency??(category==='inverse'?symbol.replace(/USD.*$/,''):/USDT$/.test(symbol)?'USDT':/USDC$|PERP$/.test(symbol)?'USDC':'UNKNOWN:'+symbol),orderId:records.map(r=>r.orderId).join(' · '),sourceIds:records.map(r=>r.id),openedAt:cycle.openedAt,closedAt:last.time,entry:weighted(entries)??records[0]?.entry??last.price,exit:weighted(exits)??last.price,qty:qty||exitQty,net:records.reduce((s,r)=>s+r.net,0),fees:records.length&&records.every(r=>r.fees!==null)?records.reduce((s,r)=>s+r.fees,0):null,entryValue:records.length&&records.every(r=>r.entryValue!==null)?records.reduce((s,r)=>s+r.entryValue,0):null,exitValue:records.length&&records.every(r=>r.exitValue!==null)?records.reduce((s,r)=>s+r.exitValue,0):null,leverage:records[0]?.leverage??null,kind:'Complete position',executions:cycle.events.map(e=>({id:e.execId,orderId:e.orderId,action:e.action,qty:e.qty,price:e.price,time:e.time,side:e.action==='entry'?side==='Long'?'Buy':'Sell':side==='Long'?'Sell':'Buy'})),incomplete:!!cycle.unknown||missing||!entries.length||!coverage.some(r=>r.start<=cycle.openedAt&&r.end>=last.time)||(executionData.adjustments??[]).some(a=>a.category===category&&a.symbol===symbol&&a.time>=(cycle.openedAt??0)&&a.time<=last.time&&!(a.kind==='SessionSettlePnL'&&Number.isFinite(a.net)&&a.currency==='USDC'&&category==='linear')),status:'closed'};
 }
 // Session cash P&L belongs to the same flat-to-flat trade. It never creates
 // entry/exit fills or resets the quantity, duration, or original average entry.
 for(const adjustment of executionData.adjustments??[]){if(adjustment.kind!=='SessionSettlePnL'||!Number.isFinite(adjustment.net)||adjustment.currency!=='USDC'||adjustment.category!=='linear')continue;const candidates=[...completed,...open,...incomplete].filter(c=>c.category===adjustment.category&&c.symbol===adjustment.symbol&&c.currency===adjustment.currency&&c.openedAt!=null&&adjustment.time>=c.openedAt&&adjustment.time<=(c.status==='open'?executionData.end:c.closedAt));if(candidates.length===1){const cycle=candidates[0];cycle.net+=adjustment.net;cycle.sessionSettlementPnl=(cycle.sessionSettlementPnl??0)+adjustment.net;cycle.sessionSettlements=(cycle.sessionSettlements??0)+1;}else for(const c of candidates)c.incomplete=true;}
 for(let i=completed.length-1;i>=0;i--)if(completed[i].incomplete)incomplete.push(completed.splice(i,1)[0]);
 // One close order spanning separate position cycles cannot be allocated faithfully
 // from its aggregate P&L. Keep those cycles out of the performance statistics.
 for(let i=completed.length-1;i>=0;i--)if(completed[i].executions.some(e=>e.action==='exit'&&(cycleOrders.get(completed[i].category+':'+completed[i].symbol+':'+e.orderId)?.length??0)>1)){const c=completed.splice(i,1)[0];c.incomplete=true;incomplete.push(c);}
 const assigned=new Set(completed.flatMap(c=>c.sourceIds));
 return {completed:completed.sort((a,b)=>a.closedAt-b.closedAt||a.id.localeCompare(b.id)),open,incomplete,unassigned:closeRecords.filter(c=>!assigned.has(c.id)).length,available:true};
}
