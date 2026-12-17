// Exchange-independent native records. Combined reporting requires an explicit USD projection.
import {nativeNet} from './journal-usd.mjs';
export const PAGE_SIZE=50,MAX_TRADES=10000;
export const finite=value=>value!==null&&value!==''&&Number.isFinite(Number(value));
const number=(value,name)=>{if(!finite(value))throw Error('Invalid '+name+' in exchange history.');return Number(value);};
export function normalizeClosed(row,category,settleCoin){
 if(!['linear','inverse'].includes(category)||!row.orderId||!row.symbol||!['Buy','Sell'].includes(row.side))throw Error('Unrecognized Bybit close record.');
 const symbol=String(row.symbol),coin=settleCoin??(category==='linear'?( /USDT(?:-[A-Z0-9]+)?$/.test(symbol)?'USDT':/USDC(?:-[A-Z0-9]+)?$/.test(symbol)?'USDC':null):symbol.match(/^([A-Z0-9]+)USD(?:[A-Z0-9-]*)$/)?.[1]);
 const fees=finite(row.openFee)&&finite(row.closeFee)?Number(row.openFee)+Number(row.closeFee):null;
 const closedAt=number(row.updatedTime,'close time'),entry=number(row.avgEntryPrice,'entry price'),exit=number(row.avgExitPrice,'exit price'),qty=number(row.closedSize,'closed size');
 if(closedAt<=0||entry<=0||exit<=0||qty<=0)throw Error('Incomplete Bybit close record.');
 return {id:category+':'+symbol+':'+row.orderId,exchange:'bybit',category,symbol,currency:coin??'UNKNOWN:'+symbol,orderId:String(row.orderId),side:row.side==='Sell'?'Long':'Short',closedAt,entry,exit,qty,net:number(row.closedPnl,'closed P&L'),fees,entryValue:finite(row.cumEntryValue)?Number(row.cumEntryValue):null,exitValue:finite(row.cumExitValue)?Number(row.cumExitValue):null,leverage:finite(row.leverage)?Number(row.leverage):null,kind:row.execType??'Trade'};
}
export function mergeTrades(previous,incoming){
 const map=new Map(previous.map(row=>[row.id,row]));for(const row of incoming)map.set(row.id,row);
 if(map.size>MAX_TRADES)throw Error('This device journal supports 10,000 close records. Select a shorter import range. Your existing history is preserved.');
 return [...map.values()].sort((a,b)=>a.closedAt-b.closedAt||a.id.localeCompare(b.id));
}
export function marketCurrency(trades,symbol,current){if(current==='USD')return current;const matches=trades.filter(t=>t.symbol===symbol);return matches.some(t=>t.currency===current)?current:matches[0]?.currency??current;}
const dateFormatters=new Map(),hourFormatters=new Map();
export function dayKey(time,zone='UTC'){if(!dateFormatters.has(zone))dateFormatters.set(zone,new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}));return dateFormatters.get(zone).format(new Date(time));}
export function validDay(day){return /^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day;}
export function filterTrades(rows,{currency,from='',to='',symbol='',side='',outcome='',query='',day='',zone='UTC',review='',reviews={}}={}){
 return rows.filter(t=>{const d=dayKey(t.closedAt,zone);return(!currency||t.currency===currency)&&(!from||d>=from)&&(!to||d<=to)&&(!day||d===day)&&(!symbol||t.symbol===symbol)&&(!side||t.side===side)&&(!query||t.symbol.toLowerCase().includes(query.toLowerCase()))&&(!outcome||(outcome==='win'?t.net>0:outcome==='loss'?t.net<0:t.net===0))&&(!review||(review==='reviewed'?!!reviews[t.id]:!reviews[t.id]));});
}
export function reconcileLedgerTotals(raw,completed,allCloses,cycles){
 const selectedRawIds=new Set(raw.map(row=>row.id));
 const selectedCloseIds=new Set(completed.flatMap(trade=>trade.sourceIds));
 const openCloseIds=new Set(cycles.open.flatMap(trade=>trade.sourceIds));
 const completedCloseIds=new Set(cycles.completed.flatMap(trade=>trade.sourceIds));
 const net=rows=>rows.reduce((total,row)=>total+row.net,0);
 const rawOnly=raw.filter(row=>!selectedCloseIds.has(row.id));
 const completedOnly=allCloses.filter(row=>selectedCloseIds.has(row.id)&&!selectedRawIds.has(row.id));
 const rawNet=net(raw),completedNet=net(completed);
 const openExits=rawOnly.filter(row=>openCloseIds.has(row.id));
 const outsideSelection=rawOnly.filter(row=>!openCloseIds.has(row.id)&&completedCloseIds.has(row.id));
 const unassigned=rawOnly.filter(row=>!openCloseIds.has(row.id)&&!completedCloseIds.has(row.id));
 const adjustments=completedNet-net(allCloses.filter(row=>selectedCloseIds.has(row.id)));
 return {rawNet,completedNet,rawCount:raw.length,completedCount:completed.length,adjustments,
  openExits:{net:-net(openExits),count:openExits.length},
  outsideSelection:{net:-net(outsideSelection),count:outsideSelection.length},
  unassigned:{net:-net(unassigned),count:unassigned.length},
  completedOnly:{net:net(completedOnly),count:completedOnly.length}};
}
export function summarize(rows,zone='UTC'){
 if(new Set(rows.map(t=>t.currency)).size>1)throw Error('Choose one settlement currency.');
 let net=0,peak=0,drawdown=0,fees=0,feeCount=0,won=0,lost=0,wins=0,losses=0;const curve=[{time:rows.length?Math.min(...rows.map(t=>t.closedAt))-1:Date.now(),value:0}],days=new Map();
 for(const t of [...rows].sort((a,b)=>a.closedAt-b.closedAt)){net+=t.net;peak=Math.max(peak,net);drawdown=Math.max(drawdown,peak-net);if(t.fees!==null){fees+=t.fees;feeCount++;}if(t.net>0){wins++;won+=t.net;}if(t.net<0){losses++;lost-=t.net;}curve.push({time:t.closedAt,value:net});const d=dayKey(t.closedAt,zone),a=days.get(d)??{net:0,count:0};a.net+=t.net;a.count++;days.set(d,a);}
 return {count:rows.length,net,wins,losses,breakeven:rows.length-wins-losses,winRate:rows.length?wins/rows.length*100:null,profitFactor:lost?won/lost:won?Infinity:null,avgWin:wins?won/wins:null,avgLoss:losses?-lost/losses:null,expectancy:rows.length?net/rows.length:null,drawdown,fees:feeCount?fees:null,feeCount,curve,days};
}
export function breakdown(rows,key){const map=new Map();for(const t of rows){const k=typeof key==='function'?key(t):t[key],a=map.get(k)??{key:k,net:0,count:0,wins:0};a.net+=t.net;a.count++;a.wins+=t.net>0?1:0;map.set(k,a);}return [...map.values()].sort((a,b)=>b.net-a.net);}
export function session(time,zone){if(!hourFormatters.has(zone))hourFormatters.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'numeric',hourCycle:'h23'}));return Math.floor(Number(hourFormatters.get(zone).format(new Date(time)))/6);}
export function cleanReview(value){
 const text=(key,max)=>String(value?.[key]??'').trim().slice(0,max),risk=value?.risk===''||value?.risk==null?null:Number(value.risk);
 if(risk!==null&&(!Number.isFinite(risk)||risk<=0||risk>1e12))throw Error('Planned risk must be a positive amount in the settlement currency.');
 const options={setup:['Unclassified','Breakout','Pullback','Reversal','Range','Momentum','Scalp','Other'],grade:['Unrated','A · Followed plan','B · Minor deviation','C · Broke plan'],emotion:['Neutral','Focused','Confident','Anxious','Impatient','Frustrated'],mistake:['None recorded','Early entry','Late entry','Overtrading','Oversized','Moved stop','Early exit','Held loser','Other']};
 return {...Object.fromEntries(Object.entries(options).map(([k,v])=>[k,v.includes(value?.[k])?value[k]:v[0]])),risk,notes:text('notes',8000),tags:text('tags',200),updatedAt:Date.now()};
}
export function tradeCsv(rows,reviews={},zone='UTC'){
 const cell=value=>'"'+(typeof value==='number'&&Number.isFinite(value)?String(value):String(value??'').replace(/^\s*[=+@\-\t\r]/,"'$&")).replaceAll('"','""')+'"';
 return '\uFEFF'+[['Close time (UTC)','Local day ('+zone+')','Market','Category','Side','Closed quantity','Average entry','Average exit','Net P&L','Reporting currency','Trading fees (already included)','Order ID','Setup','Grade','Planned risk (original settlement currency)','R multiple','Tags','Notes','Original net P&L','Original settlement currency','Original trading fees','USD valuation method'],...rows.map(t=>{const r=reviews[t.id]??{};return[new Date(t.closedAt).toISOString(),dayKey(t.closedAt,zone),t.symbol,t.category,t.side,t.qty,t.entry,t.exit,t.net,t.currency,t.fees,t.orderId,r.setup,r.grade,r.risk,r.risk?nativeNet(t)/r.risk:'',r.tags,r.notes,(t.native??t).net,(t.native??t).currency,(t.native??t).fees,t.usdConversion?.method];})].map(row=>row.map(cell).join(',')).join('\r\n');
}
