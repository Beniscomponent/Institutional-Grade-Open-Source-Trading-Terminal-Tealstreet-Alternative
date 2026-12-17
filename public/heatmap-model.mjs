import {tradeMarkets} from './trades-model.mjs';
export const heatmapSources=tradeMarkets.map(m=>({...m,name:m.venue,depth:m.protocol==='hyperliquid'?'20 published levels / side':m.protocol==='bitfinex'?'100 published levels / side':m.protocol==='okx'?'400 published levels / side':'Published public book; depth varies by source'}));
export const heatmapDefaults={asset:'BTC',sources:['bybit-perp'],resolution:'sd',palette:'viridis',opacity:.8,gamma:1,minimum:0,maximum:0,profile:true,outline:true,profileWidth:.16,profileScale:1,units:'coin',lens:true,lensSize:5,cellValues:true,compact:true,extendLatest:false,grid:true,candles:true,volume:true,reference:'bybit',interval:'1',window:30,range:1,recordRange:1};
export function normalizeHeatmapConfig(value={}){
 const n=(key,min,max)=>Number.isFinite(Number(value[key]))?Math.max(min,Math.min(max,Number(value[key]))):heatmapDefaults[key],b=key=>typeof value[key]==='boolean'?value[key]:heatmapDefaults[key];
 return {...heatmapDefaults,asset:/^[A-Z0-9]{1,16}$/.test(String(value.asset??'BTC').toUpperCase())?String(value.asset??'BTC').toUpperCase():'BTC',sources:[...new Set((Array.isArray(value.sources)?value.sources:heatmapDefaults.sources).filter(id=>heatmapSources.some(s=>s.id===id)))],resolution:value.resolution==='hd'?'hd':'sd',palette:Object.hasOwn(heatmapPalettes,value.palette)?value.palette:'viridis',opacity:n('opacity',.05,1),gamma:n('gamma',.1,4),minimum:n('minimum',0,1e12),maximum:n('maximum',0,1e15),profile:b('profile'),outline:b('outline'),profileWidth:n('profileWidth',.08,.35),profileScale:n('profileScale',.25,4),units:value.units==='usd'?'usd':'coin',lens:b('lens'),lensSize:[3,5,7].includes(+value.lensSize)?+value.lensSize:5,cellValues:b('cellValues'),compact:b('compact'),extendLatest:b('extendLatest'),grid:b('grid'),candles:b('candles'),volume:b('volume'),reference:value.reference==='binance'?'binance':'bybit',interval:['1','5','15','30','60'].includes(String(value.interval))?String(value.interval):'1',window:[5,15,30,60,240].includes(+value.window)?+value.window:30,range:n('range',.05,10),recordRange:n('recordRange',.05,10)};
}
export const heatmapPalettes={viridis:['#440154','#3b528b','#21918c','#5ec962','#fde725'],plasma:['#0d0887','#7e03a8','#cc4778','#f89540','#f0f921'],deep:['#080d23','#163d67','#127b8e','#38bfa6','#e1ed88'],dark:['#0d1019','#273748','#436c77','#80a2a7','#e4efdd'],hot:['#120609','#8f112a','#e55415','#ffce30','#fffadc'],cool:['#053061','#2166ac','#67a9cf','#ef8a62','#b2182b'],mint:['#091923','#174b48','#198d79','#49cfb7','#e4ffd2'],greys:['#111518','#3b4449','#718087','#a7b3b8','#f5fafb'],spectral:['#542788','#3288bd','#66c2a5','#fee08b','#d53e4f']};
export function heatColor(value,palette='viridis'){
 const colors=heatmapPalettes[palette]??heatmapPalettes.viridis,t=Math.max(0,Math.min(1,value))*(colors.length-1),i=Math.min(colors.length-2,Math.floor(t)),mix=t-i;
 const rgb=hex=>[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)),a=rgb(colors[i]),b=rgb(colors[i+1]);return a.map((n,j)=>Math.round(n+(b[j]-n)*mix));
}
export class HeatOrderBook{
 constructor(){this.reset();}
 reset(){this.bids=new Map();this.asks=new Map();this.ready=false;this.sequence=null;this.time=0;this.revision=0;this.midRevision=-1;this.cachedMid=null;}
 apply(bids,asks,{snapshot=false,sequence,time=Date.now(),previous,checkPrevious=false}={}){
  if(!snapshot&&!this.ready)return false;
  if(!snapshot&&Number.isFinite(sequence)&&Number.isFinite(this.sequence)&&sequence<=this.sequence)return false;
  if(!snapshot&&checkPrevious&&previous!==this.sequence){this.reset();throw Error('Order-book sequence gap');}
  const read=rows=>{if(!Array.isArray(rows)||rows.length>20000)throw Error('Invalid public order book');return rows.map(row=>{const price=Number(row[0]??row.price??row.px),size=Number(row[1]??row.size??row.sz);if(!(price>0)||size<0||![price,size].every(Number.isFinite))throw Error('Invalid public price level');return[price,size];});},b=read(bids),a=read(asks);
  if(snapshot){this.bids.clear();this.asks.clear();}
  for(const [map,rows]of [[this.bids,b],[this.asks,a]])for(const [price,size]of rows)if(size===0)map.delete(price);else map.set(price,size);
  if(this.bids.size>20000||this.asks.size>20000){this.reset();throw Error('Order-book capacity exceeded');}
  this.sequence=sequence??this.sequence;this.time=time;this.ready=this.bids.size>0&&this.asks.size>0;this.revision++;return this.ready;
 }
 get mid(){if(!this.ready)return null;if(this.midRevision===this.revision)return this.cachedMid;let bid=0,ask=Infinity;for(const price of this.bids.keys())bid=Math.max(bid,price);for(const price of this.asks.keys())ask=Math.min(ask,price);this.midRevision=this.revision;return this.cachedMid=bid<ask?(bid+ask)/2:null;}
}
export function nicePriceStep(value){const scale=10**Math.floor(Math.log10(value)),n=value/scale;return(n<=1?1:n<=2?2:n<=5?5:10)*scale;}
export function sampleHeatmap(books,config,time=Date.now()){
 const active=books.filter(b=>b.ready&&b.mid&&time-b.time<10000);if(!active.length)return null;
 const mid=active.reduce((sum,b)=>sum+b.mid,0)/active.length,rows=512,span=mid*(config.recordRange??1)/100,step=nicePriceStep(span*2/rows),low=Math.floor((mid-span)/step)*step,high=mid+span,bins=new Map();
 for(const book of active)for(const [side,levels]of [[0,book.bids],[1,book.asks]])for(const [price,size]of levels){if(price<low||price>high)continue;const p=Math.floor(price/step)*step,key=Math.round(p/step),bin=bins.get(key)??[p,0,0];bin[side+1]+=size;bins.set(key,bin);}
 const levels=Float64Array.from([...bins.values()].sort((a,b)=>a[0]-b[0]).flat()),bucket=Math.floor(time/60000)*60000;return{time:bucket,observedAt:time,mid,step,levels,sources:active.length,duration:Math.min(60000,time-bucket+1000)};
}
export class HeatmapHistory{
 constructor(limit=900){this.limit=limit;this.rows=[];this.version=0;}
 append(sample){if(!sample||!Number.isFinite(sample.time)||!sample.levels?.length)return false;const last=this.rows.at(-1);if(last&&sample.time<=last.time)return false;this.rows.push(sample);if(this.rows.length>this.limit)this.rows.splice(0,this.rows.length-this.limit);this.version++;return true;}
 record(sample){if(!sample)return false;const last=this.rows.at(-1);if(last&&last.time===sample.time){if(!(sample.observedAt>last.observedAt))return false;this.rows[this.rows.length-1]=sample;this.version++;return true;}return this.append(sample);}
 restore(rows,now=Date.now()){const valid=(Array.isArray(rows)?rows:[]).filter(r=>r&&Number.isFinite(r.time)&&r.time<=now&&r.time>now-86400000&&Number.isFinite(r.mid)&&r.mid>0&&Number.isFinite(r.step)&&r.step>0&&r.levels instanceof Float64Array&&r.levels.length%3===0&&r.levels.length<=1800&&r.levels.every(Number.isFinite)).sort((a,b)=>a.time-b.time);const byTime=new Map([...valid,...this.rows].map(r=>[r.time,r]));this.rows=[...byTime.values()].sort((a,b)=>a.time-b.time).slice(-this.limit);this.version++;}
 clear(){this.rows=[];this.version++;}
}
// A higher-timeframe column is the last observed book in its period, never a
// sum of consecutive snapshots (resting liquidity is a stock, not a flow).
export function heatmapPeriods(rows,interval='1',resolution='hd'){
 const duration=Number(interval)*60000;if(!(duration>=60000))return rows;const buckets=new Map();
 for(const row of rows){const time=Math.floor(row.time/duration)*duration,last=buckets.get(time);if(!last||(row.observedAt??row.time)>=(last.observedAt??last.time))buckets.set(time,{...row,time,duration:Math.min(duration,row.time+row.duration-time)});}
 return [...buckets.values()].map(row=>{
  if(resolution==='hd')return row;const step=row.step*4,bins=new Map();for(let i=0;i<row.levels.length;i+=3){const key=Math.floor(row.levels[i]/step+1e-9),bin=bins.get(key)??[key*step,0,0];bin[1]+=row.levels[i+1];bin[2]+=row.levels[i+2];bins.set(key,bin);}return{...row,step,levels:Float64Array.from([...bins.values()].sort((a,b)=>a[0]-b[0]).flat())};
 });
}
export function heatValue(sample,price,units='usd'){
 const key=Math.floor(price/sample.step),levels=sample.levels;let total=0;for(let i=0;i<levels.length;i+=3)if(Math.round(levels[i]/sample.step)===key)total+=(levels[i+1]+levels[i+2])*(units==='usd'?levels[i]:1);return total;
}
