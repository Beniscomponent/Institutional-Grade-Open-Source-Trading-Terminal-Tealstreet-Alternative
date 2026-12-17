import {heatColor,heatValue,heatmapPeriods} from './heatmap-model.mjs';
const price=n=>new Intl.NumberFormat('en',{maximumFractionDigits:n<1?8:2}).format(n);
export function heatmapIntensity(value,minimum,maximum,gamma=1){
 if(!(value>0)||value<=minimum||!(maximum>minimum))return 0;
 const normalized=Math.max(0,Math.min(1,(Math.log1p(value)-Math.log1p(minimum))/(Math.log1p(maximum)-Math.log1p(minimum))));
 return normalized**Math.max(.01,gamma);
}
// Preserve the strongest recorded cell when several price/time cells occupy
// one display pixel. Summing here would invent liquidity; overwriting would
// hide a wall depending on iteration order.
export function heatmapRaster(samples,domain,columns,rows,units='coin'){
 const values=new Float64Array(columns*rows),timeScale=columns/(domain.end-domain.start),priceScale=rows/(domain.high-domain.low);
 for(const sample of samples){
  const x0=(sample.time-domain.start)*timeScale,x1=(sample.time+sample.duration-domain.start)*timeScale;
  if(x1<=0||x0>=columns)continue;
  const from=Math.max(0,x1-x0<1?Math.floor((x0+x1)/2):Math.ceil(x0-.5)),until=Math.min(columns,x1-x0<1?from+1:Math.ceil(x1-.5));
  if(until<=from)continue;
  for(let i=0;i<sample.levels.length;i+=3){
   const p=sample.levels[i],value=(sample.levels[i+1]+sample.levels[i+2])*(units==='usd'?p:1);if(!(value>0)||p>=domain.high||p+sample.step<=domain.low)continue;
   const y0=(domain.high-p-sample.step)*priceScale,y1=(domain.high-p)*priceScale;
   const first=Math.max(0,y1-y0<1?Math.floor((y0+y1)/2):Math.ceil(y0-.5)),last=Math.min(rows,y1-y0<1?first+1:Math.ceil(y1-.5));
   for(let row=first;row<last;row++)for(let col=from;col<until;col++){const at=row*columns+col;values[at]=Math.max(values[at],value);}
  }
 }
 return values;
}
export function heatmapDomain(history,candles,config,{now=Date.now(),duration=config.window*60000,offset=0,center}={}){
 const last=history.at(-1),close=candles.at(-1)?.close,mid=center??last?.mid??close;if(!(mid>0))return null;const span=mid*config.range/100,end=now-offset,start=end-duration;return{start,end,low:mid-span,high:mid+span,mid};
}
export class HeatmapRenderer{
 constructor(canvas,overlay){this.canvas=canvas;this.overlay=overlay;this.texture=document.createElement('canvas');this.textureKey='';}
 draw(history,candles,config,view={}){
  const rect=this.canvas.getBoundingClientRect(),width=Math.round(rect.width),height=Math.round(rect.height);if(width<80||height<80)return null;
  const ratio=Math.min(1.5,globalThis.devicePixelRatio||1);for(const c of [this.canvas,this.overlay])if(c.width!==Math.round(width*ratio)||c.height!==Math.round(height*ratio)){c.width=Math.round(width*ratio);c.height=Math.round(height*ratio);}
  const ctx=this.canvas.getContext('2d',{alpha:false}),cs=getComputedStyle(this.canvas),ink=cs.color||'#d6e1e3',muted='#81969e',domain=heatmapDomain(history,candles,config,view);ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle=cs.backgroundColor==='rgba(0, 0, 0, 0)'?'#0c1216':cs.backgroundColor;ctx.fillRect(0,0,width,height);
  this.overlay.getContext('2d').clearRect(0,0,this.overlay.width,this.overlay.height);if(!domain){ctx.fillStyle=muted;ctx.font='12px system-ui';ctx.fillText('Waiting for public market data…',18,30);this.geometry=null;return null;}
  const right=75,profileWidth=config.profile?Math.min(160,width*config.profileWidth):0,left=10,top=14,bottom=30,w=Math.max(20,width-left-right-profileWidth),h=Math.max(20,height-top-bottom),x=t=>left+(t-domain.start)/(domain.end-domain.start)*w,y=p=>top+(domain.high-p)/(domain.high-domain.low)*h;
  const sampled=heatmapPeriods(history,config.interval,config.resolution).filter(r=>r.time+r.duration>=domain.start&&r.time<=domain.end),samples=sampled.map((r,i)=>config.extendLatest&&view.live&&i===sampled.length-1&&view.now-(r.observedAt??r.time)<10000?{...r,duration:Math.max(r.duration,view.now-r.time)}:r),columns=Math.min(1600,Math.ceil(w*ratio)),rows=Math.min(1024,Math.ceil(h*ratio));
  const key=[view.version,domain.start-domain.end,Math.floor(domain.end/1000),domain.low,domain.high,columns,rows,config.units,config.palette,config.minimum,config.maximum,config.gamma,config.interval].join('|');
  if(key!==this.textureKey){this.textureKey=key;this.texture.width=columns;this.texture.height=rows;const texture=this.texture.getContext('2d'),image=texture.createImageData(columns,rows),values=heatmapRaster(samples,domain,columns,rows,config.units),palette=Array.from({length:256},(_,i)=>heatColor(i/255,config.palette));let maximum=config.maximum;if(!maximum)for(const value of values)maximum=Math.max(maximum,value);maximum=Math.max(maximum,config.minimum+1e-12);
   for(let at=0;at<values.length;at++){const intensity=heatmapIntensity(values[at],config.minimum,maximum,config.gamma);if(!intensity)continue;const rgb=palette[Math.round(intensity*255)],pixel=at*4;image.data[pixel]=rgb[0];image.data[pixel+1]=rgb[1];image.data[pixel+2]=rgb[2];image.data[pixel+3]=255;}
   texture.putImageData(image,0,0);
  }
  ctx.save();ctx.beginPath();ctx.rect(left,top,w,h);ctx.clip();ctx.globalAlpha=config.opacity;ctx.imageSmoothingEnabled=false;ctx.drawImage(this.texture,left,top,w,h);ctx.globalAlpha=1;
  if(config.grid){ctx.strokeStyle='#cce8ed0c';ctx.lineWidth=1;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(left,top+h*i/5);ctx.lineTo(left+w,top+h*i/5);ctx.stroke();}}
  const visible=candles.filter(c=>c.time+Number(config.interval)*60000>=domain.start&&c.time<=domain.end),bodyWidth=Math.min(12,Math.max(1,w/(domain.end-domain.start)*Number(config.interval)*60000*.65)),maxVolume=Math.max(1,...visible.map(c=>c.volume));
  for(const c of visible){const xx=x(c.time+Number(config.interval)*30000);if(config.volume){ctx.fillStyle=c.close>=c.open?'#32c6a033':'#ed5c7b33';const vh=c.volume/maxVolume*h*.14;ctx.fillRect(xx-bodyWidth/2,top+h-vh,bodyWidth,vh);}if(config.candles){const colour=c.close>=c.open?'#4de4b6':'#ff6b88';ctx.strokeStyle=colour;ctx.fillStyle=colour;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(xx,y(c.high));ctx.lineTo(xx,y(c.low));ctx.stroke();ctx.fillRect(xx-bodyWidth/2,Math.min(y(c.open),y(c.close)),bodyWidth,Math.max(1,Math.abs(y(c.open)-y(c.close))));}}
  const latest=candles.at(-1)?.close??history.at(-1)?.mid;if(latest>=domain.low&&latest<=domain.high){ctx.strokeStyle='#70d4bd88';ctx.setLineDash([2,4]);ctx.beginPath();ctx.moveTo(left,y(latest));ctx.lineTo(left+w,y(latest));ctx.stroke();ctx.setLineDash([]);}ctx.restore();
  const last=history.at(-1);if(profileWidth&&last&&Date.now()-(last.observedAt??last.time)<15000){const levels=last.levels;let max=0;for(let i=0;i<levels.length;i+=3)max=Math.max(max,levels[i+1]+levels[i+2]);const px=left+w+profileWidth;for(let i=0;i<levels.length;i+=3){const p=levels[i];if(p<domain.low||p>domain.high)continue;const value=levels[i+1]+levels[i+2],bar=Math.min(profileWidth-4,value/(max||1)*(profileWidth-4)*config.profileScale);ctx.fillStyle=levels[i+1]>=levels[i+2]?'#2ac49a88':'#ed5c7b88';ctx.fillRect(px-bar,y(p+last.step),bar,Math.max(1,h*last.step/(domain.high-domain.low)));}if(config.outline){const sides=[1,2].map(side=>{let total=0;const points=[];for(let i=side===1?levels.length-3:0;i>=0&&i<levels.length;i+=side===1?-3:3)if(levels[i]>=domain.low&&levels[i]<=domain.high&&levels[i+side]>0){total+=levels[i+side];points.push([levels[i],total]);}return{side,points,total};}),maximum=Math.max(1e-12,...sides.map(s=>s.total));for(const {side,points}of sides){ctx.strokeStyle=side===1?'#32c6a0':'#ed5c7b';ctx.lineWidth=1;ctx.beginPath();points.forEach(([p,v],i)=>ctx[i?'lineTo':'moveTo'](px-v/maximum*profileWidth,y(p)));ctx.stroke();}}}
  ctx.fillStyle=muted;ctx.font='10px system-ui';ctx.textAlign='left';for(let i=0;i<6;i++){const p=domain.high-(domain.high-domain.low)*i/5;ctx.fillText(price(p),width-right+9,Math.max(12,Math.min(height-bottom,y(p)+3)));}for(let i=0;i<4;i++){ctx.textAlign=i===0?'left':i===3?'right':'center';const time=domain.start+(domain.end-domain.start)*i/3;ctx.fillText(new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit'}).format(time),x(time),height-9);}ctx.textAlign='left';ctx.fillStyle=ink;this.geometry={...domain,left,top,w,h,width,height,ratio,x,y,samples};return this.geometry;
 }
 hover(clientX,clientY){
  const g=this.geometry;if(!g)return null;const rect=this.canvas.getBoundingClientRect(),xx=clientX-rect.left,yy=clientY-rect.top,ctx=this.overlay.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,this.overlay.width,this.overlay.height);if(xx<g.left||xx>g.left+g.w||yy<g.top||yy>g.top+g.h)return null;ctx.setTransform(g.ratio,0,0,g.ratio,0,0);ctx.strokeStyle='#d6e1e366';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(xx,g.top);ctx.lineTo(xx,g.top+g.h);ctx.moveTo(g.left,yy);ctx.lineTo(g.left+g.w,yy);ctx.stroke();return{time:g.start+(xx-g.left)/g.w*(g.end-g.start),price:g.high-(yy-g.top)/g.h*(g.high-g.low),x:xx,y:yy};
 }
 clearHover(){this.overlay.getContext('2d').clearRect(0,0,this.overlay.width,this.overlay.height);}
}
export function heatmapLens(history,point,config){
 history=heatmapPeriods(history,config.interval,config.resolution);if(!history.length)return[];const index=history.findIndex(r=>r.time<=point.time&&r.time+r.duration>point.time);if(index<0)return[];const sample=history[index];
 const half=Math.floor(config.lensSize/2),center=Math.floor(point.price/sample.step)*sample.step;return Array.from({length:config.lensSize},(_,row)=>{const p=center+(half-row)*sample.step;return{price:p,values:Array.from({length:config.lensSize},(_,col)=>{const r=history[index+col-half];return r&&Math.abs(r.time-sample.time)<=sample.duration*(half+1)?heatValue(r,p,config.units):null;})};});
}
