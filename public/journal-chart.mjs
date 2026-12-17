// The same small Canvas chart engine used by the Breakout journal. No live feeds.
let engine;
export function journalCurveRows(curve){
 const [baseline,...closes]=(curve??[]).filter(point=>Number.isFinite(point.time)&&Number.isFinite(point.value)).sort((a,b)=>a.time-b.time);
 if(!baseline)return [];
 const rows=new Map(closes.map(point=>[Math.floor(point.time/1000),point.value]));
 const start=Math.min(Math.floor(baseline.time/1000),(rows.keys().next().value??Infinity)-1);
 return [{time:start,value:baseline.value},...Array.from(rows,([time,value])=>({time,value}))];
}
export function mountJournalChart(host,{candles,curve,trade,zone='UTC',currency='USD',range,onFill=()=>{},load=()=>engine??=import('./vendor/lightweight-charts/lightweight-charts-5.2.0.mjs')}={}){
 let disposed=false,chart,markers;const reset=host.querySelector('[data-chart-reset]'),canvas=host.querySelector('[data-chart-canvas]'),output=host.querySelector('[data-chart-output]');
 const ready=load().then(api=>{
  if(disposed)return;const style=getComputedStyle(host),color=(name,fallback)=>style.getPropertyValue(name).trim()||fallback,accent=color('--st-accent','#32c6a0'),ink=color('--st-muted','#95a6ad'),border=color('--st-border','#2b383d');
  const formatDate=options=>new Intl.DateTimeFormat('en-GB',{timeZone:zone,...options});
  const full=formatDate({day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),day=formatDate({day:'2-digit',month:'short'}),clock=formatDate({hour:'2-digit',minute:'2-digit'}),year=formatDate({year:'numeric'}),month=formatDate({month:'short'});
  const date=time=>full.format(Number(time)*1000);
  const tick=(time,type)=>(type===0?year:type===1?month:type===2?day:clock).format(Number(time)*1000);
  const isFiat=['USD','USDT','USDC'].includes(currency),precision=isFiat?2:8;
  const number=new Intl.NumberFormat('en',{maximumFractionDigits:8});
  const pnl=new Intl.NumberFormat('en',{minimumFractionDigits:isFiat?2:0,maximumFractionDigits:precision,signDisplay:'exceptZero'});
  chart=api.createChart(canvas,{autoSize:true,layout:{background:{type:api.ColorType.Solid,color:color('--st-surface','#101618')},textColor:ink,fontFamily:'Inter, system-ui, sans-serif',fontSize:11,attributionLogo:true},grid:{vertLines:{visible:false},horzLines:{color:border}},rightPriceScale:{borderColor:border,autoScale:true,minimumWidth:65,scaleMargins:{top:.12,bottom:.12}},timeScale:{borderColor:border,timeVisible:true,secondsVisible:false,rightOffset:3,minBarSpacing:1,tickMarkFormatter:tick},localization:{timeFormatter:date},crosshair:{mode:api.CrosshairMode.Normal,vertLine:{color:ink,labelBackgroundColor:border},horzLine:{color:ink,labelBackgroundColor:border}},handleScroll:{mouseWheel:false,pressedMouseMove:true,horzTouchDrag:true,vertTouchDrag:false},handleScale:{mouseWheel:true,pinch:true,axisPressedMouseMove:true}});
  let series;
  if(candles){
   series=chart.addSeries(api.CandlestickSeries,{upColor:accent,downColor:'#ef5b80',borderVisible:false,wickUpColor:accent,wickDownColor:'#ef5b80',priceFormat:{type:'price',precision:trade.entry<1?8:2,minMove:trade.entry<1?1e-8:.01}});
   const rows=[...new Map(candles.map(c=>[Math.floor(c.time/1000),{...c,time:Math.floor(c.time/1000)}])).values()].sort((a,b)=>a.time-b.time);series.setData(rows);
   for(const [value,label,c]of [[trade.entry,'Entry average',accent],[trade.exit,'Exit average',ink]])if(value>0)series.createPriceLine({price:value,color:c,lineWidth:1,lineStyle:api.LineStyle.Dashed,axisLabelVisible:true,title:label});
   const times=rows.map(c=>c.time),step=times.length>1?times[1]-times[0]:60;
   const fills=(trade.executions??[]).filter(f=>f.time/1000>=times[0]&&f.time/1000<times.at(-1)+step);
   markers=api.createSeriesMarkers(series,fills.map(f=>{let index=0;while(index<times.length-1&&times[index+1]<=f.time/1000)index++;return{time:times[index],id:f.id,position:f.side==='Buy'?'belowBar':'aboveBar',color:f.side==='Buy'?accent:'#ef5b80',shape:f.side==='Buy'?'arrowUp':'arrowDown',text:'',size:1};}).sort((a,b)=>a.time-b.time));
   chart.subscribeClick(event=>{if(event.hoveredObjectId)onFill(String(event.hoveredObjectId));});
   const update=(value,time)=>{output.textContent=value?date(time)+' · O '+number.format(value.open)+' · H '+number.format(value.high)+' · L '+number.format(value.low)+' · C '+number.format(value.close):'Price data unavailable';};
   const last=rows.at(-1);update(last,last?.time);
   chart.subscribeCrosshairMove(event=>{const value=event.seriesData.get(series);update(value??last,value?event.time:last?.time);});
  }else{
   series=chart.addSeries(api.AreaSeries,{lineColor:accent,topColor:'rgba(50,198,160,.18)',bottomColor:'rgba(50,198,160,0)',lineWidth:2,lineType:api.LineType.WithSteps,priceLineVisible:false,lastValueVisible:false,priceFormat:{type:'price',precision,minMove:10**-precision}});
   const rows=journalCurveRows(curve);series.setData(rows);
   series.createPriceLine({price:0,color:border,lineWidth:1,lineStyle:api.LineStyle.Dashed,axisLabelVisible:false});
   const update=(value,time)=>{output.textContent=value?date(time)+' · '+pnl.format(value.value)+' '+currency:'Closed P&L unavailable';};
   const last=rows.at(-1);update(last,last?.time);
   chart.subscribeCrosshairMove(event=>{const value=event.seriesData.get(series);update(value??last,value?event.time:last?.time);});
  }
  const scale=chart.timeScale();if(range)scale.setVisibleLogicalRange(range);else scale.fitContent();
  if(reset)reset.onclick=()=>{chart.priceScale('right').applyOptions({autoScale:true});scale.fitContent();};
 }).catch(()=>{if(!disposed){canvas.textContent='Chart could not load. Reopen the Journal to retry.';}});
 return{ready,range:()=>chart?.timeScale().getVisibleLogicalRange(),destroy(){if(disposed)return;disposed=true;if(reset)reset.onclick=null;markers?.detach();chart?.remove();}};
}
export function journalChartShell(label){return '<div class="sj-interactive-chart" role="group" aria-label="'+label+'"><div class="sj-chart-actions"><output data-chart-output>Loading chart…</output><button class="sj-button" type="button" data-chart-reset>Reset view</button></div><div data-chart-canvas></div><p class="sj-chart-hint">Drag to pan · scroll or pinch to zoom</p></div>';}
