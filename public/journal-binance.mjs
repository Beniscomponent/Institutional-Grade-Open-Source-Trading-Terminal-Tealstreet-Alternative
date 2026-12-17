import {mergeExecutions,mergeExecutionRanges} from './journal-lifecycle.mjs';
import {mergeTrades} from './journal-model.mjs';
import {normalizeBinanceFill,cleanBinanceExecutionData,binancePositionLifecycles,mergeBinanceFunding} from './journal-binance-model.mjs';
const DAY=86400000,queues=new Map(),nextRead=new Map();
export const BINANCE_HOSTS={mainnet:'https://fapi.binance.com',testnet:'https://demo-fapi.binance.com'};
const allowed=new Set(['/fapi/v1/time','/fapi/v3/account','/fapi/v3/positionRisk','/fapi/v1/income','/fapi/v1/userTrades','/fapi/v1/exchangeInfo','/fapi/v1/klines','/sapi/v1/account/apiRestrictions']);
const abort=signal=>{if(signal?.aborted)throw new DOMException('Sync stopped','AbortError');};
const pause=(ms,signal)=>new Promise((resolve,reject)=>{abort(signal);const stop=()=>{clearTimeout(timer);reject(new DOMException('Sync stopped','AbortError'));};const timer=setTimeout(()=>{signal?.removeEventListener('abort',stop);resolve();},ms);signal?.addEventListener('abort',stop,{once:true});});
export function binanceImportStart(start,end){const d=new Date(end),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-3);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return Math.max(start,d.getTime()+1000);}
export async function binanceSignature(secret,query){const encoder=new TextEncoder(),key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return [...new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(query)))].map(n=>n.toString(16).padStart(2,'0')).join('');}
export function parseBinanceJson(text){return JSON.parse(text,(key,value,context)=>{if(['id','orderId','tranId','tradeId'].includes(key)&&typeof value==='number'&&!Number.isSafeInteger(value)){if(!context?.source||!/^\d+$/.test(context.source))throw Error('This browser cannot safely preserve Binance identifiers. Update the browser before importing.');return context.source;}return value;});}

// Strict GET allowlist: this Journal reader cannot place, amend or cancel orders.
export function binanceReader(connection,{fetcher=globalThis.fetch.bind(globalThis),now=Date.now,wait=pause}={}){
 const host=BINANCE_HOSTS[connection.environment??(connection.testnet?'testnet':'mainnet')];if(!host)throw Error('Choose Binance Mainnet or Testnet.');
 const scope=host+'|'+connection.apiKey;let offset=0;
 function schedule(job,signal){const task=(queues.get(scope)??Promise.resolve()).catch(()=>{}).then(async()=>{abort(signal);const delay=(nextRead.get(scope)??0)-Date.now();if(delay>0)await wait(delay,signal);try{return await job();}finally{nextRead.set(scope,Math.max(nextRead.get(scope)??0,Date.now()+400));}});queues.set(scope,task.catch(()=>{}));return task;}
 async function get(path,params={},signal,privateRequest=true){
  if(!allowed.has(path))throw Error('Journal endpoint is not allowed.');abort(signal);
  if(path.startsWith('/sapi/')&&connection.environment==='testnet')throw Error('Read-only permission verification is unavailable on Binance Testnet. Use a saved terminal connection.');
  return schedule(async()=>{for(let attempt=0;attempt<3;attempt++){
   abort(signal);const query=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==undefined&&v!=='').map(([k,v])=>[k,String(v)])),headers={};
   if(privateRequest){if(!connection.apiKey||!connection.apiSecret)throw Error('A Binance API key and secret are required.');query.set('timestamp',String(Math.round(now()+offset)));query.set('recvWindow','10000');query.set('signature',await binanceSignature(connection.apiSecret,query.toString()));headers['X-MBX-APIKEY']=connection.apiKey;}
   const began=now();let response;try{response=await fetcher((path.startsWith('/sapi/')?'https://api.binance.com':host)+path+(query.size?'?'+query:''),{method:'GET',headers,signal:AbortSignal.any([...(signal?[signal]:[]),AbortSignal.timeout(20000)]),cache:'no-store'});}catch{abort(signal);if(attempt<2){await wait(500*2**attempt,signal);continue;}throw Error('Binance could not be reached. Check the connection and retry.');}
   let data;try{data=response.text?parseBinanceJson(await response.text()):await response.json();}catch(e){if(e.message?.includes('identifiers'))throw e;throw Error('Binance returned an unexpected history response.');}
   const code=Number(data?.code);if(response.status===429||response.status===418||code===-1003){const delay=Math.max(1000,Number(response.headers?.get('retry-after')||0)*1000,1000*2**attempt);if(attempt<2){await wait(delay,signal);continue;}throw Error('Binance rate limit reached. Existing history is preserved; retry later.');}
   if(!response.ok||code<0){const messages={'-1022':'Binance rejected the signature. Check the saved API secret.','-1021':'The Binance request expired. Check the device clock.','-2014':'The Binance API key format is invalid.','-2015':'Binance rejected this key, its permissions or the connection IP.'};throw Error(messages[code]??'Binance rejected a history request (code '+(code||response.status)+'). Check the product, environment and permissions.');}
   if(path==='/fapi/v1/time'){if(!Number.isFinite(Number(data.serverTime)))throw Error('Binance time is unavailable.');offset=Number(data.serverTime)-(began+now())/2;}
   const weight=Number(response.headers?.get('x-mbx-used-weight-1m'));if(weight>=1800)nextRead.set(scope,Date.now()+60000);
   return data;
  }},signal);
 }
 return {
  async verify(signal,{requireReadOnly=false}={}){
   await get('/fapi/v1/time',{},signal,false);const account=await get('/fapi/v3/account',{},signal);
   if(!Array.isArray(account.assets))throw Error('Binance did not return a Futures account.');
   if(!requireReadOnly)return {readOnly:false};
   const permissions=await get('/sapi/v1/account/apiRestrictions',{},signal),writeFlags=['enableFutures','enableSpotAndMarginTrading','enableMargin','enableWithdrawals','enableInternalTransfer','permitsUniversalTransfer','enableVanillaOptions'];
   if(permissions.enableReading!==true||writeFlags.some(k=>permissions[k]===true))return {readOnly:false};
   if(writeFlags.some(k=>permissions[k]!==undefined&&typeof permissions[k]!=='boolean'))throw Error('Binance key permissions could not be verified.');return {readOnly:true};
  },
  async sync({start,end=now(),previous=[],previousExecutionData=null,signal,progress=()=>{},scanAllMarkets=false}={}){
   if(!Number.isFinite(start)||!Number.isFinite(end)||end<start||end-start>731*DAY)throw Error('Select a history range of up to two years.');
   const requestedStart=start;start=binanceImportStart(start,end);let requests=0;const maxRequests=scanAllMarkets?10000:1200;
   const read=async(path,params,privateRequest=true)=>{abort(signal);if(++requests>maxRequests)throw Error('History request limit reached. Select a shorter range; existing history is preserved.');return get(path,params,signal,privateRequest);};
   // Bisection handles full pages, including equal timestamps, without combining
   // Binance's mutually exclusive fromId and start/end parameters.
   async function range(path,params,from,to){const rows=await read(path,{...params,startTime:from,endTime:to,limit:1000});if(!Array.isArray(rows))throw Error('Binance history is incomplete. Existing history is preserved.');if(rows.some(row=>!Number.isFinite(Number(row.time))||Number(row.time)<from||Number(row.time)>to))throw Error('Binance returned history outside the requested interval.');if(rows.length<1000)return rows;if(from>=to)throw Error('Too many executions share one timestamp to verify this import.');const middle=Math.floor((from+to)/2);return [...await range(path,params,from,middle),...await range(path,params,middle+1,to)];}
   const instrumentData=await read('/fapi/v1/exchangeInfo',{},false);if(!Array.isArray(instrumentData.symbols))throw Error('Binance markets are unavailable.');
   const instruments=new Map(instrumentData.symbols.filter(m=>['USDT','USDC'].includes(m.marginAsset)&&['USDT','USDC'].includes(m.quoteAsset)).map(m=>[m.symbol,m]));
   const income=await range('/fapi/v1/income',{},start,end),symbols=new Set(),funding=[];let excluded=0;
   const currency=symbol=>instruments.get(symbol)?.marginAsset??(/USDT$/.test(symbol)?'USDT':/USDC$/.test(symbol)?'USDC':null);
   for(const row of income){if(row.symbol&&currency(row.symbol))symbols.add(row.symbol);if(row.incomeType==='FUNDING_FEE'&&['USDT','USDC'].includes(row.asset)){if(!/^\d+$/.test(String(row.tranId??''))||row.income==null||!Number.isFinite(Number(row.income))||Number(row.time)<=0)throw Error('Incomplete Binance funding history.');funding.push({id:'funding:'+row.asset+':'+row.tranId,symbol:String(row.symbol??''),asset:row.asset,amount:Number(row.income),time:Number(row.time)});}else if(!['REALIZED_PNL','COMMISSION'].includes(row.incomeType))excluded++;}
   for(const fill of previousExecutionData?.fills??[])symbols.add(fill.symbol);
   for(const symbol of connection.symbols??[])if(currency(symbol))symbols.add(symbol);
   if(scanAllMarkets)for(const symbol of instruments.keys())symbols.add(symbol);
   const snapshot=await read('/fapi/v3/positionRisk',{});if(!Array.isArray(snapshot))throw Error('Binance positions are unavailable.');
   for(const p of snapshot)if(Number(p.positionAmt)!==0&&currency(p.symbol))symbols.add(p.symbol);
   if(symbols.size>1000)throw Error('Too many market histories for one import. Select a shorter scope.');
   const rawFills=[],total=Math.max(1,symbols.size*Math.ceil((end-start+1)/(7*DAY)));let done=0;
   for(const symbol of [...symbols].sort())for(let lower=start;lower<=end;lower+=7*DAY){
    const upper=Math.min(end,lower+7*DAY-1),rows=await range('/fapi/v1/userTrades',{symbol},lower,upper);
    for(const row of rows){if(row.symbol!==symbol||Number(row.time)<lower||Number(row.time)>upper)throw Error('Binance returned executions outside the requested market or interval.');rawFills.push(row);}
    if(rawFills.length>50000)throw Error('Execution history exceeds this device’s 50,000-fill limit. Use a shorter range.');
    done++;progress({stage:'executions',done,total,records:0,executions:rawFills.length,requests});
   }
   const fx=new Map();
   async function feeValue(row,coin){
    if(Number(row.commission)===0||row.commissionAsset===coin)return Number(row.commission);
    if(['USDT','USDC'].includes(row.commissionAsset))return Number(row.commission);
    if(!/^[A-Z0-9]{1,16}$/.test(row.commissionAsset??''))return null;
    const pair=row.commissionAsset+coin;if(!instruments.has(pair))return null;
    const minute=Math.floor(Number(row.time)/60000)*60000,bucket=Math.floor(minute/36000000)*36000000,key=pair+':'+bucket;
    if(!fx.has(key)){const candles=await read('/fapi/v1/klines',{symbol:pair,interval:'1m',startTime:bucket,endTime:bucket+36000000-1,limit:1000},false);if(!Array.isArray(candles))throw Error('Fee conversion history is unavailable.');fx.set(key,new Map(candles.map(c=>[Number(c[0]),Number(c[4])])));}
    const rate=fx.get(key).get(minute);return rate>0?Number(row.commission)*rate:null;
   }
   const incoming=[];for(const row of rawFills){const coin=currency(row.symbol);if(!coin){excluded++;continue;}incoming.push(normalizeBinanceFill(row,coin,await feeValue(row,coin)));}
   const finalSnapshot=await read('/fapi/v3/positionRisk',{});if(!Array.isArray(finalSnapshot))throw Error('Binance positions could not be confirmed.');
   const positions=[];for(const p of finalSnapshot){if(!currency(p.symbol))continue;const amount=Number(p.positionAmt),updatedAt=Number(p.updateTime??0);if(!Number.isFinite(amount)||!Number.isFinite(updatedAt)||!['BOTH','LONG','SHORT'].includes(p.positionSide))throw Error('Incomplete Binance position snapshot.');if(updatedAt>end)throw Error('Binance positions changed during the import. Retry to include the latest fills; saved history is unchanged.');positions.push({category:'linear',symbol:p.symbol,lane:p.positionSide,signedQty:p.positionSide==='BOTH'?amount:Math.abs(amount),updatedAt});}
   const fills=mergeExecutions(previousExecutionData?.fills??[],incoming),executionData=cleanBinanceExecutionData({exchange:'binance',fills,positions,funding:mergeBinanceFunding(previousExecutionData?.funding??[],funding),ranges:mergeExecutionRanges(previousExecutionData?.ranges??[],[{start,end}]),start:Math.min(previousExecutionData?.start??start,start),end,at:now(),complete:true});
   const cycles=binancePositionLifecycles([],executionData),trades=mergeTrades(previous,cycles.rawRecords),warning=(start>requestedStart?'Binance exposes only the latest three months; older cached history is retained. ':'')+(!scanAllMarkets?'Markets were discovered from account income, open positions and saved history. Enable the full market audit to include markets with only zero-fee, zero-P&L activity. ':'')+(incoming.some(f=>f.feeEstimated)?'Non-settlement trading fees use historical one-minute conversion estimates. ':'')+(incoming.some(f=>f.fee===null)?'Some fees could not be valued; affected position cycles are excluded from completed-trade statistics.':'');
   return {trades,executionData,sync:{at:now(),start,end,categories:['linear'],records:cycles.rawRecords.length,excluded,requests,complete:true,executionWarning:warning}};
  },
  async candles(trade,{interval='5',signal}={}){
   const intervals={'1':'1m','5':'5m','15':'15m','60':'1h','240':'4h',D:'1d'};if(!intervals[interval])throw Error('Unsupported candle interval.');const minutes=interval==='D'?1440:Number(interval),start=Math.max(trade.closedAt-980*minutes*60000,Math.min(trade.openedAt??trade.closedAt,trade.closedAt)-20*minutes*60000);
   const rows=await get('/fapi/v1/klines',{symbol:trade.symbol,interval:intervals[interval],startTime:start,endTime:trade.closedAt+20*minutes*60000,limit:1000},signal,false);if(!Array.isArray(rows))throw Error('Binance candle history is unavailable.');return rows.map(r=>({time:Number(r[0]),open:Number(r[1]),high:Number(r[2]),low:Number(r[3]),close:Number(r[4]),volume:Number(r[5])})).filter(r=>Object.values(r).every(Number.isFinite)).sort((a,b)=>a.time-b.time);
  }
 };
}
