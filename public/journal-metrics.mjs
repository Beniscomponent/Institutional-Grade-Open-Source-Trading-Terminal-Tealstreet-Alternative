export function capturedMove(trade){return trade.entry>0&&trade.exit>0?(trade.exit/trade.entry-1)*100*(trade.side==='Short'?-1:1):null;}
export function holdingDuration(trade){return Number.isFinite(trade.openedAt)&&trade.openedAt>0&&trade.closedAt>=trade.openedAt?trade.closedAt-trade.openedAt:null;}
export function durationLabel(milliseconds){if(milliseconds===null)return '—';const minutes=Math.floor(milliseconds/60000),days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60);return days?days+'d '+hours+'h':hours?hours+'h '+minutes%60+'m':minutes?minutes+'m':Math.max(0,Math.floor(milliseconds/1000))+'s';}
export function excursionKey(trade){return [trade.id,trade.openedAt,trade.closedAt,trade.entry,trade.exit,trade.qty,trade.executions?.length??0].join('|');}
// A candle-based estimate of the worst open-position heat. Intrabar fill/extreme
// ordering is unknown; all overlapping inventory states are included conservatively.
export function estimateTradeMae(trade,candles,interval){
 const opened=trade.openedAt,closed=trade.closedAt,step=(interval==='D'?1440:Number(interval))*60000;
 if(holdingDuration(trade)===null||opened==null||!(step>0)||!candles.length)return null;
 const bars=candles.filter(c=>c.time<closed&&c.time+step>opened).sort((a,b)=>a.time-b.time);
 if(!bars.length||bars[0].time>opened||bars.at(-1).time+step<closed||bars.some((b,i)=>i&&b.time-bars[i-1].time>step*1.01))return null;
 const inverse=trade.category==='inverse',direction=trade.side==='Short'?-1:1,fills=(trade.executions??[]).filter(f=>f.time>=opened&&f.time<=closed).sort((a,b)=>a.time-b.time);
 let index=0,qty=fills.length?0:trade.qty,cost=fills.length?0:inverse?trade.qty/trade.entry:trade.qty*trade.entry,minUsd=0,minNative=0,maxPercent=0;
 const apply=fill=>{if(fill.action==='entry'){qty+=fill.qty;cost+=inverse?fill.qty/fill.price:fill.qty*fill.price;}else{const remaining=Math.max(0,qty-fill.qty);cost=qty?cost*remaining/qty:0;qty=remaining;}};
 for(const bar of bars){
  while(index<fills.length&&fills[index].time<bar.time)apply(fills[index++]);const states=[[qty,cost]];
  while(index<fills.length&&fills[index].time<bar.time+step){apply(fills[index++]);states.push([qty,cost]);}
  const adverse=direction>0?bar.low:bar.high;if(!(adverse>0))return null;
  for(const [q,c]of states){if(!(q>0&&c>0))continue;const entry=inverse?q/c:c/q,native=direction*(inverse?c-q/adverse:q*adverse-c),usd=inverse?native*adverse:native,percent=Math.max(0,-direction*(adverse/entry-1)*100);if(usd<minUsd){minUsd=usd;minNative=native;}maxPercent=Math.max(maxPercent,percent);}
 }
 const coin=trade.native?.currency??trade.currency;if(!inverse&&!['USD','USDT','USDC'].includes(coin))return null;
 return{key:excursionKey(trade),usd:minUsd,native:minNative,percent:-maxPercent,interval:String(interval),source:'candle-estimate',at:Date.now()};
}
