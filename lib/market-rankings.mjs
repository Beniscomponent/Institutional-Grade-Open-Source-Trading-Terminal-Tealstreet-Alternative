// Shared across demo and signed-in requests. No visitor or trading data is sent.
const url='https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false';
export function createMarketRankings(fetcher=fetch,now=Date.now){
 let snapshot,pending,retryAt=0;
 async function update(){
  const response=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('Rankings unavailable');
  const rows=await response.json();
  if(!Array.isArray(rows)||rows.length!==100)throw Error('Incomplete ranking');
  const symbols=rows.sort((a,b)=>a.market_cap_rank-b.market_cap_rank).map((row,i)=>{
   const symbol=String(row.symbol||'').toUpperCase();
   if(row.market_cap_rank!==i+1||!symbol||symbol.length>64||!(row.market_cap>0))throw Error('Invalid ranking');
   return symbol;
  });
  snapshot={symbols,asOf:now()};
  retryAt=now()+15*60_000;
 }
 return async()=>{
  if(now()>=retryAt){
   pending??=update().catch(()=>{retryAt=now()+60_000}).finally(()=>{pending=null});
   await pending;
  }
  return snapshot&&now()-snapshot.asOf<6*3600_000?snapshot:null;
 };
}
export const marketRankings=createMarketRankings();
