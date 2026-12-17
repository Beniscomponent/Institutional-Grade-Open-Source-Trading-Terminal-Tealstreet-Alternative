import {normalizeBinanceFill,binancePositionLifecycles} from './journal-binance-model.mjs';

// Uses the connection's existing signed GET client inside its exchange worker.
// Never receives credentials or changes orders, positions or leverage.
export async function readBinanceClosedHistory(exchange,options={}){
 if(exchange.isPublicDataOnly)return [];
 const day=86400000,end=options.now??Date.now(),start=options.from??end-30*day,to=Math.min(options.to??end,end),portfolio=!!exchange.papiXhr;
 if(!Number.isFinite(start)||!Number.isFinite(to)||to<start||to-start>31*day)throw Error('Select up to 30 days of recent Binance closes.');
 const client=portfolio?exchange.papiXhr:exchange.xhr,prefix=portfolio?'/papi/v1/um':'/fapi/v1',positionPath=portfolio?'/papi/v1/um/positionRisk':'/fapi/v3/positionRisk';
 let requests=0;
 const get=async(path,params={})=>{if(++requests>512)throw Error('Binance history is too large for a recent-closes refresh. Open Journal for a full import.');const {data}=await client.get(path,{params});if(!Array.isArray(data))throw Error('Binance returned invalid closed-trade history.');return data;};
 async function range(path,params,lower,upper){const rows=await get(path,{...params,startTime:lower,endTime:upper,limit:1000});if(rows.some(r=>!Number.isFinite(Number(r.time))||Number(r.time)<lower||Number(r.time)>upper))throw Error('Binance history is outside the requested period.');if(rows.length<1000)return rows;if(lower>=upper)throw Error('Binance history pagination could not be verified.');const middle=Math.floor((lower+upper)/2);return [...await range(path,params,lower,middle),...await range(path,params,middle+1,upper)];}
 const prior=exchange._schizoClosedHistory,incremental=prior&&prior.start<=start&&prior.to>=to-120000;
 const lower=incremental?Math.max(start,prior.to-120000):start;
 const income=await range(prefix+'/income',{},lower,to),symbols=new Set(income.map(r=>r.symbol).filter(Boolean));
 if(options.symbol)symbols.add(options.symbol);
 const positions=await get(positionPath);
 for(const p of positions)if(Number(p.positionAmt)!==0)symbols.add(p.symbol);
 for(const p of prior?.fills??[])if(p.time>=start)symbols.add(p.symbol);
 const fills=new Map((incremental?prior.fills:[]).filter(f=>f.time>=start&&f.time<=to).map(f=>[f.id,f]));
 for(const symbol of symbols){
  const market=exchange.store?.marketsBySymbol?.[symbol],currency=market?.settle??market?.quote??(/USDC$/.test(symbol)?'USDC':/USDT$/.test(symbol)?'USDT':null);
  if(!['USDT','USDC'].includes(currency))continue;
  for(let from=lower;from<=to;from+=7*day){const rows=await range(prefix+'/userTrades',{symbol},from,Math.min(to,from+7*day-1));for(const raw of rows){if(raw.symbol!==symbol)throw Error('Binance returned a different history market.');const f=normalizeBinanceFill(raw,currency);fills.set(f.id,f);}}
 }
 if(fills.size>50000)throw Error('Recent history exceeds the 50,000-fill limit. Open Journal for a narrower import.');
 const final=await get(positionPath);
 if(final.some(p=>Number(p.updateTime)>to))throw Error('Binance positions changed during the history read. Retrying on the next refresh.');
 const snapshot=final.map(p=>({symbol:p.symbol,lane:p.positionSide,signedQty:p.positionSide==='SHORT'?-Number(p.positionAmt):Number(p.positionAmt),updatedAt:Number(p.updateTime)||0}));
 const events=[...fills.values()].sort((a,b)=>a.time-b.time||(BigInt(a.execId)<BigInt(b.execId)?-1:1));
 const model=binancePositionLifecycles([],{complete:true,fills:events,positions:snapshot,start,end:to,ranges:[{start,end:to}]}),net=new Map(model.rawRecords.map(r=>[r.id,r]));
 const remaining=new Map(snapshot.map(p=>[p.symbol+':'+p.lane,p.signedQty])),rows=[];
 for(const f of [...events].reverse()){
  const key=f.symbol+':'+f.lane,after=remaining.get(key)??0,delta=(f.lane==='SHORT'?(f.side==='Sell'?1:-1):(f.side==='Buy'?1:-1))*f.qty,before=after-delta;
  remaining.set(key,before);const closing=before*delta<0?Math.min(Math.abs(before),f.qty):0;if(closing<1e-10)continue;
  const side=f.lane==='SHORT'?'Short':before>0?'Long':'Short',record=net.get(f.id),pnl=record?.net??f.realizedPnl;
  rows.push({id:f.id,symbol:f.symbol,account:options.accountName,exchangeName:exchange.name,side,contracts:closing,totalSize:closing,notional:closing*f.price,entryPrice:record?.entry??f.price+(side==='Short'?1:-1)*f.realizedPnl/closing,exitPrice:f.price,realizedPnl:pnl,unrealizedPnl:pnl,fees:record?.fees??null,settleCurrency:f.currency,currency:f.currency,time:record?.openedAt??f.time,closedTime:f.time,isOpen:false,pnlBasis:record?'net':'gross',provenance:'venue'});
 }
 exchange._schizoClosedHistory={start,to,fills:events};
 return rows.filter(r=>!options.symbol||r.symbol===options.symbol).sort((a,b)=>b.closedTime-a.closedTime).slice(0,options.limit??2000);
}
