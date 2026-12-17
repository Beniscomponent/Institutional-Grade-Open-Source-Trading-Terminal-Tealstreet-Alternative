// Explicit opt-in tour. Fictional data never enters a connected account's cache.
export function sampleJournal(now=Date.now()){
 const markets=['BTCUSDT','ETHUSDT','SOLUSDT','HYPEUSDT','XRPUSDT','SUIUSDT'],prices=[68000,3200,152,32,.63,2.8],trades=[];
 const midnight=Date.parse(new Date(now).toISOString().slice(0,10)+'T00:00:00Z');
 for(let i=0;i<126;i++){
  const m=i%6,side=i%2?'Long':'Short',entry=prices[m]*(1+Math.sin(i*.8)*.04),net=i%7===0?-90-i%19:i%5===0?-22-i%13:14+(i*31)%103,qty=(1800+(i%9)*130)/entry,fees=2.1+(i%8)*.27,exit=entry+(net+fees)/qty*(side==='Long'?1:-1);
  trades.push({id:'sample:'+i,exchange:'bybit',category:'linear',symbol:markets[m],currency:'USDT',orderId:'SAMPLE-'+String(i+1).padStart(5,'0'),side,closedAt:midnight-(42-Math.floor(i/3))*86400000+((i*3+8)%24)*3600000+i%59*60000,entry,exit,qty,net,fees,entryValue:entry*qty,exitValue:exit*qty,leverage:5,kind:'Trade'});
 }
 for(const t of trades){t.openedAt=t.closedAt-3*3600000;t.kind='Complete position';t.executions=[{action:'entry',time:t.openedAt,qty:t.qty*.6,price:t.entry},{action:'entry',time:t.openedAt+35*60000,qty:t.qty*.4,price:t.entry},{action:'exit',time:t.closedAt-40*60000,qty:t.qty*.35,price:t.exit},{action:'exit',time:t.closedAt,qty:t.qty*.65,price:t.exit}].map((e,i)=>({...e,id:t.id+':fill:'+i,orderId:t.orderId+':'+i,side:e.action==='entry'?(t.side==='Long'?'Buy':'Sell'):(t.side==='Long'?'Sell':'Buy')}));}
 return {trades:trades.sort((a,b)=>a.closedAt-b.closedAt),reviews:{},sync:null};
}
export function sampleCandles(trade,interval='5'){
 const step=(interval==='D'?1440:Number(interval))*60000,rows=[];
 for(let i=0;i<81;i++){const drift=(trade.exit-trade.entry)*i/60,open=trade.entry+drift+Math.sin(i*.4)*trade.entry*.0018,close=open+Math.sin(i*.9)*trade.entry*.0007;rows.push({time:trade.closedAt+(i-60)*step,open,close,high:Math.max(open,close)+trade.entry*.0008,low:Math.min(open,close)-trade.entry*.0008,volume:120+i%17*12});}
 return rows;
}
