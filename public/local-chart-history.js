/* TradingView history ends immediately before PeriodParams.to. Return fresh
   objects because the chart library can modify bars supplied by its datafeed. */
globalThis.__schizoTerminalLocalChartDebug=typeof location!=='undefined'&&new URLSearchParams(location.search).has('chartDebug');
globalThis.__schizoTerminalLocalHistoryBars=(bars,to)=>{
 const end=Number(to)*1000,unique=new Map();
 for(const bar of bars??[]){
  if(!bar||!Number.isFinite(bar.time)||bar.time>=end)continue;
  if(!['open','high','low','close'].every(key=>Number.isFinite(bar[key])))continue;
  unique.set(bar.time,{...bar});
 }
 const result=[...unique.values()].sort((a,b)=>a.time-b.time);
 if(globalThis.__schizoTerminalLocalChartDebug)console.info('[local-chart-history]',JSON.stringify({to,received:bars?.length??0,first:bars?.[0]?.time,last:bars?.at(-1)?.time,returned:result.length,returnedFirst:result[0]?.time,returnedLast:result.at(-1)?.time}));
 return result;
};
