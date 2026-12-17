const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const quantity=n=>new Intl.NumberFormat('en',{maximumSignificantDigits:12}).format(n);
export function executionMarkers(candles,trade,x,y,date,price){
 const fills=trade.executions??[],start=candles[0]?.time,end=candles.at(-1)?.time,step=candles.length>1?candles[1].time-start:60000;
 return fills.filter(f=>f.time>=start&&f.time<end+step).map(f=>{let i=0;while(i<candles.length-1&&candles[i+1].time<=f.time)i++;const xx=x(i),yy=y(f.price),buy=f.side==='Buy',label=(f.action==='entry'?'Entry':'Exit')+' · '+f.side+' '+quantity(f.qty)+' @ '+price(f.price)+' · '+date(f.time);return '<g class="sj-execution '+(buy?'sj-execution-buy':'sj-execution-sell')+'" role="button" tabindex="0" aria-label="'+esc(label)+'" data-j-fill="'+esc(f.id)+'"><title>'+esc(label)+'</title><circle cx="'+xx+'" cy="'+yy+'" r="10"/><path d="M'+xx+' '+(buy?yy-4:yy+4)+' l-5 '+(buy?9:-9)+' h10Z"/></g>';}).join('');
}
export function executionList(trade,date,price){
 if(!trade.executions?.length)return '';
 return '<div class="sj-execution-legend"><span>▲ Buy fill</span><span>▼ Sell fill</span><span>'+trade.executions.length+' executions · '+trade.executions.filter(f=>f.action==='exit').length+' exit fills</span></div><output class="sj-fill-output" data-fill-output>Select a triangle or execution to inspect the fill.</output><details class="sj-execution-details"><summary>Execution timeline · '+trade.executions.length+' fills</summary><div>'+trade.executions.map((f,i)=>'<button type="button" data-j-fill="'+esc(f.id)+'"><span class="'+(f.side==='Buy'?'sj-positive':'sj-negative')+'">'+(f.side==='Buy'?'▲':'▼')+'</span><b>'+String(i+1).padStart(2,'0')+' · '+(f.action==='entry'?'Entry':'Exit')+'</b><span>'+esc(date(f.time))+'</span><strong>'+esc(quantity(f.qty))+' @ '+esc(price(f.price))+'</strong></button>').join('')+'</div></details>';
}
export function tradeInterval(trade){const span=Math.max(0,trade.closedAt-(trade.openedAt??trade.closedAt))/60000;return ['5','15','60','240','D'].find(v=>span/(v==='D'?1440:Number(v))<940)??'D';}
