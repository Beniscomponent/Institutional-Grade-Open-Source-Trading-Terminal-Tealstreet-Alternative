// Reporting projections only. Exchange records and settlement balances stay native.
export const USD_METHOD_NOTE='USDT and USDC are estimated at $1. Coin-settled closes use their recorded average exit price in USD; entry and exit values use their respective execution prices. These are reporting estimates.';
const valid=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
// Older native-history rows can omit or mislabel category. The exact USD
// contract and settlement coin still establish the historical price's unit.
// Exclude USDT/USDC pairs and unknown products rather than inferring from a prefix.
export function usdQuotedSettlement(trade){
 const coin=String(trade.currency??'').toUpperCase(),symbol=String(trade.symbol??'').toUpperCase();
 if(!/^[A-Z0-9]+$/.test(coin)||['USD','USDT','USDC'].includes(coin))return false;
 const suffix=symbol.slice((coin+'USD').length);
 return symbol.startsWith(coin+'USD')&&(!suffix||/^(?:[FGHJKMNQUVXZ]\d{2}|-\d{1,2}[A-Z]{3}\d{2})$/.test(suffix));
}
export const nativeNet=trade=>trade.native?.net??trade.net;
export function usdValuationIssue(trade){
 const currency=String(trade.currency??'');
 if(!currency||currency.startsWith('UNKNOWN:'))return 'Settlement currency not identified';
 if((trade.category==='inverse'||usdQuotedSettlement(trade))&&!valid(trade.exit))return 'Historical exit price missing';
 if(trade.category==='inverse'&&!usdQuotedSettlement(trade))return 'Settlement currency does not match the contract';
 return closeUsdRate(trade)?'Incomplete valuation values':'Unsupported settlement conversion';
}
export function closeUsdRate(trade){
 const currency=String(trade.currency??'').toUpperCase();
 if(['USD','USDT','USDC'].includes(currency))return {rate:1,method:currency==='USD'?'USD':'Stablecoin $1 estimate'};
 // USD inverse contracts quote dollars per settlement coin. Unknown assets stay unpriced.
 if(usdQuotedSettlement(trade)&&valid(trade.exit))return {rate:trade.exit,method:'Recorded close execution price'};
 return null;
}
export function usdProjection(rows,closeRecords=rows){
 const key=t=>(t.account??'')+'|'+t.id,originals=new Map(closeRecords.map(t=>[key(t),t])),converted=new Map();
 function convert(t){
  if(converted.has(key(t)))return converted.get(key(t));
  if(t.currency==='USD'&&t.native&&t.usdConversion)return t;
  const fx=closeUsdRate(t);if(!fx)return null;
  const result={...t,currency:'USD',net:t.net*fx.rate,fees:t.fees==null?null:t.fees*fx.rate,entryValue:t.entryValue==null?null:t.entryValue*(usdQuotedSettlement(t)?t.entry:fx.rate),exitValue:t.exitValue==null?null:t.exitValue*fx.rate,native:{currency:t.currency,net:t.net,fees:t.fees,entryValue:t.entryValue,exitValue:t.exitValue},usdConversion:fx};
  if(!Number.isFinite(result.net)||['fees','entryValue','exitValue'].some(k=>result[k]!=null&&!Number.isFinite(result[k])))return null;
  converted.set(key(t),result);return result;
 }
 const trades=[],unconverted=[];
 for(const t of rows){
  let result;
  if(t.currency==='USD'&&t.native&&t.usdConversion){trades.push(t);continue;}
  if(t.sourceIds?.length){
   const sources=t.sourceIds.map(id=>originals.get(key({...t,id}))),parts=sources.every(Boolean)?sources.map(convert):[];
   if(parts.length&&parts.every(Boolean)){
    const sum=key=>parts.every(p=>p[key]!=null)?parts.reduce((s,p)=>s+p[key],0):null;
    result={...t,currency:'USD',net:sum('net')+(['USD','USDT','USDC'].includes(t.currency)?t.sessionSettlementPnl??0:0),fees:sum('fees'),entryValue:sum('entryValue'),exitValue:sum('exitValue'),native:{currency:t.currency,net:t.net,fees:t.fees,entryValue:t.entryValue,exitValue:t.exitValue},usdConversion:{rate:null,method:'Each close converted before position aggregation',closes:parts.length}};
   }
  }else result=convert(t);
  if(result)trades.push(result);else unconverted.push(t);
 }
 return {trades,unconverted};
}
