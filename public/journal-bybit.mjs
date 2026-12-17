import {normalizeExecution,mergeExecutions,mergeAdjustments,mergeExecutionRanges} from './journal-lifecycle.mjs';
import {normalizeClosed,mergeTrades} from './journal-model.mjs';
const DAY=86400000;
export const BYBIT_HOSTS={mainnet:'https://api.bybit.com',testnet:'https://api-testnet.bybit.com',demo:'https://api-demo.bybit.com'};
export function bybitImportStart(environment,start,end){return environment==='demo'?Math.max(start,end-7*DAY+1):start;}
const allowed=new Set(['/v5/market/time','/v5/user/query-api','/v5/position/closed-pnl','/v5/execution/list','/v5/position/list','/v5/account/transaction-log','/v5/market/kline','/v5/market/instruments-info']);
const queues=new Map(),nextRead=new Map();
export async function fingerprint(value){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))].map(n=>n.toString(16).padStart(2,'0')).join('');}
export async function signGet(secret,key,timestamp,query,window='5000'){
 const encoder=new TextEncoder(),hmac=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return [...new Uint8Array(await crypto.subtle.sign('HMAC',hmac,encoder.encode(timestamp+key+window+query)))].map(n=>n.toString(16).padStart(2,'0')).join('');
}
const abort=signal=>{if(signal?.aborted)throw new DOMException('Sync stopped','AbortError');};
const pause=(ms,signal)=>new Promise((resolve,reject)=>{abort(signal);const stop=()=>{clearTimeout(timer);reject(new DOMException('Sync stopped','AbortError'));};const timer=setTimeout(()=>{signal?.removeEventListener('abort',stop);resolve();},ms);signal?.addEventListener('abort',stop,{once:true});});
// Deliberately no generic HTTP method: this adapter can only read the paths above.
export function bybitReader(connection,{fetcher=globalThis.fetch.bind(globalThis),now=Date.now,wait=pause}={}){
 const host=BYBIT_HOSTS[connection.environment??(connection.testnet?'testnet':'mainnet')];if(!host)throw Error('Unsupported Bybit environment.');let offset=0;const coins=new Map();
 const scope=host+'|'+connection.apiKey;
 function schedule(job,signal){const task=(queues.get(scope)??Promise.resolve()).catch(()=>{}).then(async()=>{abort(signal);const delay=(nextRead.get(scope)??0)-Date.now();if(delay>0)await wait(delay,signal);try{return await job();}finally{nextRead.set(scope,Math.max(nextRead.get(scope)??0,Date.now()+350));}});queues.set(scope,task.catch(()=>{}));return task;}
 async function get(path,params={},signal,privateRequest=true){
  if(!allowed.has(path))throw Error('Journal endpoint is not allowed.');abort(signal);
  const query=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined&&v!=='').map(([k,v])=>[k,String(v)])).toString();
  return schedule(async()=>{
  for(let attempt=0;attempt<3;attempt++){
   abort(signal);const timestamp=String(Math.round(now()+offset)),headers={};
   if(privateRequest){if(!connection.apiKey||!connection.apiSecret)throw Error('A Bybit API key and secret are required.');Object.assign(headers,{'X-BAPI-API-KEY':connection.apiKey,'X-BAPI-TIMESTAMP':timestamp,'X-BAPI-RECV-WINDOW':'5000','X-BAPI-SIGN':await signGet(connection.apiSecret,connection.apiKey,timestamp,query)});}
   const requestStarted=now();let response;try{response=await fetcher(host+path+(query?'?'+query:''),{method:'GET',headers,signal:AbortSignal.any([...(signal?[signal]:[]),AbortSignal.timeout(20000)]),cache:'no-store'});}catch(error){if(signal?.aborted)abort(signal);if(attempt<2){await wait(500*2**attempt,signal);continue;}throw Error('Bybit could not be reached. Check your connection and retry.');}
   let data;try{data=await response.json();}catch{throw Error('Bybit returned an unexpected response. Check the API region and connection.');}
   if(response.status===429||data.retCode===10006){if(attempt<2){await wait(1000*2**attempt,signal);continue;}throw Error('Bybit rate limit reached. Wait a moment and retry.');}
   if(!response.ok||data.retCode!==0){const messages={10003:'API key is invalid for this environment.',10004:'Bybit rejected the signature. Check the API secret.',10005:'This key does not have permission to read contract history.',10010:'The API key IP restriction does not include this connection.',33004:'The Bybit API key has expired.',10002:'The request expired. Check your device clock and retry.'};throw Error(messages[data.retCode]??'Bybit rejected the request (code '+(Number(data.retCode)||response.status)+'). Check the key permissions and region.');}
   if(path==='/v5/market/time'){const time=Number(data.time??Number(data.result?.timeSecond)*1000);if(!Number.isFinite(time))throw Error('Bybit time is unavailable.');offset=time-(requestStarted+now())/2;}
   const remaining=response.headers.get('X-Bapi-Limit-Status'),reset=response.headers.get('X-Bapi-Limit-Reset-Timestamp');if(remaining!==null&&Number(remaining)<3&&reset!==null&&Number.isFinite(Number(reset)))nextRead.set(scope,Date.now()+Math.min(30000,Math.max(500,Number(reset)-now()-offset)));
   return data;
  }
  },signal);
 }
 return {
  async verify(signal){await get('/v5/market/time',{},signal,false);const info=await get('/v5/user/query-api',{},signal);return {readOnly:info.result?.readOnly===1};},
  async positionTradeTransactions({symbol,baseCoin,start,end,signal}){
   if(!/^[A-Z0-9-]{1,32}$/.test(symbol)||!/^[A-Z0-9]{1,16}$/.test(baseCoin)||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<=0||end<start||end-start>365*DAY)return null;
   const rows=new Map();
   let pages=0;
   for(let lower=start;lower<=end;lower+=7*DAY){
    const upper=Math.min(end,lower+7*DAY-1);
    let cursor='';
    const seen=new Set();
    do{
     if(++pages>80)return null;
     const data=await get('/v5/account/transaction-log',{accountType:'UNIFIED',category:'linear',currency:'USDC',baseCoin,type:'TRADE',startTime:lower,endTime:upper,limit:50,cursor},signal);
     if(!Array.isArray(data.result?.list))return null;
     for(const row of data.result.list){
      if(row.symbol!==symbol||row.type!=='TRADE')continue;
      if(!row.id||!Number.isSafeInteger(Number(row.transactionTime)))return null;
      if(Number(row.transactionTime)>=lower&&Number(row.transactionTime)<=upper)rows.set(row.id,row);
     }
     cursor=data.result.nextPageCursor??'';
     if(cursor&&seen.has(cursor))return null;
     seen.add(cursor);
    }while(cursor);
   }
   return [...rows.values()];
  },
  async sync({start,end=now(),categories=['linear','inverse'],previous=[],previousExecutionData=null,includeExecutions=false,signal,progress=()=>{}}){
   if(!Number.isFinite(start)||!Number.isFinite(end)||end<start||end-start>731*DAY||categories.some(c=>!['linear','inverse'].includes(c)))throw Error('Select an import range of up to two years.');
   start=bybitImportStart(connection.environment,start,end);
   const adjustments=[];let rows=[],requests=0,done=0,excluded=0;const windows=Math.ceil((end-start+1)/(7*DAY)),total=windows*categories.length;
   for(const category of categories)for(let upper=end;upper>=start;upper-=7*DAY){
    const lower=Math.max(start,upper-7*DAY+1);let cursor='',seen=new Set();
    do{abort(signal);if(++requests>600)throw Error('Import request limit reached. Choose a shorter range; existing history is preserved.');
     const data=await get('/v5/position/closed-pnl',{category,startTime:lower,endTime:upper,limit:100,cursor},signal);
     if(!Array.isArray(data.result?.list))throw Error('Bybit history is incomplete. Retry this import.');
     const normalized=[];for(const raw of data.result.list){if(raw.execType&&!['Trade','BustTrade','Settle'].includes(raw.execType)){excluded++;if(raw.symbol&&Number.isFinite(Number(raw.updatedTime)))adjustments.push({category,symbol:String(raw.symbol),time:Number(raw.updatedTime),kind:String(raw.execType),id:String(raw.orderId??''),net:raw.execType==='SessionSettlePnL'&&raw.closedPnl!==''&&raw.closedPnl!=null&&Number.isFinite(Number(raw.closedPnl))?Number(raw.closedPnl):null,currency:raw.execType==='SessionSettlePnL'&&category==='linear'&&/PERP$|USDC(?:-|$)/.test(raw.symbol)?'USDC':null});continue;}let record=normalizeClosed(raw,category);if(record.currency.startsWith('UNKNOWN:')){const key=category+':'+record.symbol;if(!coins.has(key)){const instrument=await get('/v5/market/instruments-info',{category,symbol:record.symbol},signal,false);const coin=instrument.result?.list?.find(v=>v.symbol===record.symbol)?.settleCoin;coins.set(key,typeof coin==='string'&&/^[A-Z0-9]{1,16}$/.test(coin)?coin:null);await wait(160,signal);}if(coins.get(key))record=normalizeClosed(raw,category,coins.get(key));}normalized.push(record);}
     rows=mergeTrades(rows,normalized);cursor=data.result.nextPageCursor??'';
     if(cursor&&seen.has(cursor))throw Error('Bybit repeated a history page. Retry this import.');seen.add(cursor);
     progress({done,total,records:rows.length,requests});await wait(160,signal);
    }while(cursor);done++;progress({done,total,records:rows.length,requests});
   }
   let executionData,executionWarning='';
   if(includeExecutions){
    try{
    const incoming=[];let executionPages=0;
    for(const category of categories)for(let upper=end;upper>=start;upper-=7*DAY){
     const lower=Math.max(start,upper-7*DAY+1);let cursor='',seen=new Set();
     do{abort(signal);if(++requests>600)throw Error('Execution import limit reached. Select a shorter range; cached history is preserved.');
      const data=await get('/v5/execution/list',{category,startTime:lower,endTime:upper,limit:100,cursor},signal);
      if(!Array.isArray(data.result?.list))throw Error('Execution history is unavailable. Your saved journal is unchanged.');
      for(const raw of data.result.list){const fill=normalizeExecution(raw,category);if(fill)incoming.push(fill);}executionPages++;cursor=data.result.nextPageCursor??'';
      if(cursor&&seen.has(cursor))throw Error('Bybit repeated an execution page. Retry this import.');seen.add(cursor);progress({stage:'executions',done,total,records:rows.length,executions:incoming.length,requests});
     }while(cursor);
    }
    const positions=[],all=mergeTrades(previous,rows),settlements=[...new Set(['USDT','USDC',...all.filter(t=>t.category==='linear'&&!t.currency.startsWith('UNKNOWN:')).map(t=>t.currency)])];
    for(const category of categories)for(const settleCoin of category==='linear'?settlements:[undefined]){
     let cursor='',seen=new Set();do{if(++requests>600)throw Error('Position snapshot limit reached. Retry a shorter import.');const data=await get('/v5/position/list',{category,settleCoin,limit:200,cursor},signal);
      if(!Array.isArray(data.result?.list))throw Error('Position snapshot is unavailable. Your saved journal is unchanged.');
      for(const p of data.result.list)if(Number(p.size)>0){if(!['Buy','Sell'].includes(p.side)||!Number.isFinite(Number(p.updatedTime)))throw Error('Incomplete position snapshot.');positions.push({category,symbol:String(p.symbol),side:p.side==='Buy'?'Long':'Short',qty:Number(p.size),updatedAt:Number(p.updatedTime)});}
      cursor=data.result.nextPageCursor??'';if(cursor&&seen.has(cursor))throw Error('Bybit repeated a position page.');seen.add(cursor);
     }while(cursor);
    }
    executionData={ranges:mergeExecutionRanges(previousExecutionData?(previousExecutionData.ranges??[{start:previousExecutionData.start,end:previousExecutionData.end}]):[],[{start,end}]),adjustments:mergeAdjustments(previousExecutionData?.adjustments??[],adjustments),fills:mergeExecutions(previousExecutionData?.fills??[],incoming),positions,start:Math.min(previousExecutionData?.start??start,start),end,at:now(),complete:true};
    }catch(error){abort(signal);executionWarning=error.message;}
   }
   // Commit the complete close ledger independently. Failed reconstruction
   // never replaces cached fills; cancellation never commits either part.
   return {trades:mergeTrades(previous,rows),...(executionData?{executionData}:{}),sync:{at:now(),start,end,categories,records:rows.length,excluded,requests,complete:true,executionWarning}};
  },
  async candles(trade,{minutes=240,interval='5',signal}={}){if(!['1','5','15','60','240','D'].includes(interval))throw Error('Unsupported candle interval.');const barMinutes=interval==='D'?1440:Number(interval);const data=await get('/v5/market/kline',{category:trade.category,symbol:trade.symbol,interval,start:Math.max(trade.closedAt-(1000-20)*barMinutes*60000,Math.min(trade.openedAt??trade.closedAt,trade.closedAt)-20*barMinutes*60000),end:trade.closedAt+20*barMinutes*60000,limit:1000},signal,false);return(data.result?.list??[]).map(r=>({time:Number(r[0]),open:Number(r[1]),high:Number(r[2]),low:Number(r[3]),close:Number(r[4]),volume:Number(r[5])})).filter(r=>Object.values(r).every(Number.isFinite)).sort((a,b)=>a.time-b.time);}
 };
}
