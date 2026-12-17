import {bybitReader} from './journal-bybit.mjs';
import {bybitEnvironment} from './journal-connections.mjs';

const sameQuantity=(a,b)=>Math.abs(a-b)<=Math.max(1e-10,Math.abs(a)*1e-8,Math.abs(b)*1e-8);
const numeric=value=>value!=null&&value!==''&&Number.isFinite(Number(value))?Number(value):NaN;
const OPEN_TIME_BUFFER=60000;

export function bybitOpenTradingPnl(rows,{side,quantity,openedAt}){
 const direction=side==='long'?1:side==='short'?-1:0;
 if(!direction||!(quantity>0)||!(openedAt>0)||!rows?.length)return null;
 // Bybit's pages are newest first. Keep that order within the same millisecond.
 const newestFirst=rows.slice().sort((a,b)=>Number(b.transactionTime)-Number(a.transactionTime));
 const fills=[];
 let remaining=quantity,foundOpen=false;
 for(const row of newestFirst){
  if(row.type!=='TRADE')continue;
  const after=numeric(row.size)*direction,qty=numeric(row.qty),fee=numeric(row.fee),price=numeric(row.tradePrice);
  const buys=row.side==='Buy',sells=row.side==='Sell',entry=buys===(direction===1);
  if((!buys&&!sells)||!sameQuantity(after,remaining)||!(qty>0)||!(price>0)||!Number.isFinite(fee))return null;
  const before=after+(entry?-qty:qty);
  const opens=entry&&(before<0||sameQuantity(before,0));
  const used=opens?after:qty;
  fills.push({entry,qty:used,price,fee:fee*used/qty});
  if(opens){
   foundOpen=Math.abs(Number(row.transactionTime)-openedAt)<=OPEN_TIME_BUFFER;
   break;
  }
  remaining=before;
 }
 if(!foundOpen)return null;
 let size=0,average=0,net=0;
 for(const fill of fills.reverse()){
  if(fill.entry){
   average=(average*size+fill.price*fill.qty)/(size+fill.qty);
   size+=fill.qty;
  }else{
   net+=direction*fill.qty*(fill.price-average);
   size-=fill.qty;
  }
  net-=fill.fee;
 }
 return sameQuantity(size,quantity)&&Number.isFinite(net)?net:null;
}

function details(position){
 const {extra,info,market,symbol,account,exchangeName}=position;
 const openedAt=numeric(extra?.bybitPositionOpenedAt??info?.openTime);
 const quantity=Math.abs(numeric(extra?.contractsNative??position.contracts));
 const side=String(position.side).toLowerCase();
 const sequence=extra?.bybitPositionSequence||info?.seq||extra?.bybitPositionUpdatedAt||info?.updatedTime;
 const baseCoin=market?.base||(symbol==='BTCPERP'?'BTC':'');
 if(!account||!baseCoin||!(openedAt>0)||!(quantity>0))return null;
 const id=JSON.stringify([account,exchangeName,symbol,side]);
 const version=JSON.stringify([openedAt,quantity,sequence,position.entryPrice]);
 return {id,version,account,exchangeName,symbol,side,baseCoin,openedAt,quantity};
}

const requests=new Map();
let accountsRequest;
function readAccounts(){
 if(!accountsRequest){
  accountsRequest=fetch('/__local/accounts').then(response=>response.ok?response.json():[]).finally(()=>{accountsRequest=undefined;});
 }
 return accountsRequest;
}

async function readTradingPnl(position,entry,prior){
 const accounts=await readAccounts();
 const account=accounts.find(item=>item.active!==false&&item.name===position.account&&item.exchange===position.exchangeName);
 if(!account?.apiKey||!account.apiSecret)return null;
 const environment=bybitEnvironment(account);
 const reader=bybitReader({...account,environment});
 const oldest=Math.floor(position.openedAt-OPEN_TIME_BUFFER),end=Date.now();
 const previous=prior?.openedAt===position.openedAt&&prior?.apiKey===account.apiKey&&prior?.rows?prior:null;
 const start=previous?Math.max(oldest,previous.end-OPEN_TIME_BUFFER):oldest;
 const rows=await reader.positionTradeTransactions({symbol:position.symbol,baseCoin:position.baseCoin,start,end,signal:AbortSignal.any([entry.controller.signal,AbortSignal.timeout(45000)])});
 if(!rows)return null;
 const earlier=(previous?.rows??[]).filter(row=>Number(row.transactionTime)<start);
 const trades=[...earlier,...rows];
 Object.assign(entry,{rows:trades,end,apiKey:account.apiKey});
 return bybitOpenTradingPnl(trades,position);
}

function requestTradingPnl(position){
 const prior=requests.get(position.id);
 if(prior?.version===position.version&&(prior.pending||prior.amount!==null||Date.now()-prior.at<10000))return prior.promise;
 if(prior?.pending)prior.controller.abort();
 const entry={version:position.version,openedAt:position.openedAt,amount:null,pending:true,at:Date.now(),controller:new AbortController()};
 entry.promise=readTradingPnl(position,entry,prior).catch(()=>null).then(amount=>{
  Object.assign(entry,{amount,pending:false,at:Date.now()});
  return amount;
 });
 requests.delete(position.id);
 if(requests.size>=100)requests.delete(requests.keys().next().value);
 requests.set(position.id,entry);
 return entry.promise;
}

export function cachedBybitOpenPnl(position){
 const row=details(position),entry=row&&requests.get(row.id);
 return entry&&entry.version===row.version?entry.amount:null;
}

export function BybitOpenPnl({React,ColoredNumber,position,privacy}){
 const row=details(position),key=row?.id+row?.version;
 const [result,setResult]=React.useState(null);
 React.useEffect(()=>{
  if(!row)return;
  let current=true,timer;
  const read=(retry)=>requestTradingPnl(row).then(amount=>{
   if(!current)return;
   setResult({key,amount});
   if(retry&&amount===null)timer=setTimeout(()=>void read(false),10500);
  });
  void read(true);
  return ()=>{current=false;clearTimeout(timer);};
 },[key]);
 const amount=result?.key===key?result.amount:cachedBybitOpenPnl(position);
 const label=amount===null?'—':privacy(new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:Math.abs(amount)<1?4:2}).format(amount))+' USD';
 const title=amount===null?'Trading P&L is unavailable until Bybit provides matching fills for this position.':'Realized P&L from fills and trading fees. Session settlements and funding are excluded.';
 const value=React.createElement('span',{className:'num',title,children:label});
 return amount===null?value:React.createElement(ColoredNumber,{value:amount,children:value});
}
