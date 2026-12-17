const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={chart:'Chart',placeOrder:'Place Order',newsFeed:'News Feed',openPositions:'Positions',closedPositions:'Closed',margin:'Margin',openOrders:'Orders',fills:'Fills',twap:'TWAP',chasers:'Chasers',screener:'Markets',orderbook:'Orderbook',depthChart:'Depth Chart',basicChart:'Market Chart',equityCurve:'Equity Curve',aggrTicker:'Ticker Trades',liquidations:'Liquidations'};
const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="2" fill="${fill}" ${extra}/>`;
export function workspacePreview(workspace,name){
 const panels=Object.entries(workspace.panelLayout).map(([id,p])=>({id,tabs:p.tabs,type:p.activeTab.split('_')[0],grid:workspace.invertedGridLayout[id].lg}));
 const totalRows=Math.max(...panels.map(p=>p.grid.y+p.grid.h)),scaleX=620/36,scaleY=318/totalRows;
 const blocks=panels.map((panel,index)=>{
  const {x,y,w,h}=panel.grid,left=10+x*scaleX,top=32+y*scaleY,width=w*scaleX-4,height=h*scaleY-4,header=Math.min(14,height*.28),bodyHeight=Math.max(0,height-header-8),bodyTop=header+4,clip='panel-'+index;
  const label=panel.tabs.map(t=>names[t.split('_')[0]]??t.split('_')[0]).join(' · '),accent=['aggrTicker','liquidations'].includes(panel.type),innerWidth=width-12;
  let body='';
  if(['chart','basicChart','equityCurve'].includes(panel.type)){
   const points=panel.type==='equityCurve'?[.75,.77,.7,.71,.58,.6,.5,.52,.31,.3,.26,.17]:[.63,.59,.67,.38,.44,.29,.41,.24,.35,.31,.56,.49,.64,.51,.28,.38,.19,.25];
   for(let i=1;i<4;i++)body+=`<path d="M6 ${bodyTop+bodyHeight*i/4}H${width-6}" stroke="#263840" stroke-width=".5"/>`;
   const path=points.map((p,i)=>`${i?'L':'M'}${6+innerWidth*i/(points.length-1)},${bodyTop+bodyHeight*p}`).join('');
   if(panel.type==='equityCurve')body+=`<path d="${path}L${width-6},${bodyTop+bodyHeight}H6Z" fill="url(#curve-fill)"/>`;
   body+=`<path d="${path}" fill="none" stroke="${panel.type==='basicChart'?'#7798aa':'#48cbb0'}" stroke-width="1.1"/>`;
   if(panel.type==='chart')for(let i=0;i<points.length;i++){const px=6+innerWidth*i/(points.length-1),py=bodyTop+bodyHeight*points[i],up=i%3!==0;body+=`<path d="M${px} ${py-3}v7" stroke="${up?'#48cbb0':'#c7657f'}" stroke-width=".7"/>`+rect(px-1.2,py,2.4,2.5,up?'#48cbb0':'#c7657f');}
  }else if(panel.type==='depthChart'){
   const mid=width/2,base=height-5,band=Math.max(3,bodyHeight*.75);
   body+=`<path d="M6 ${base}H${mid*.6}l${mid*.15} -${band*.2}h${mid*.09}v-${band*.3}h${mid*.08}v-${band*.45}H${mid-3}V${base}Z" fill="#2c9d88" opacity=".7"/><path d="M${mid+3} ${base}v-${band*.95}h${mid*.08}v${band*.45}h${mid*.09}v${band*.3}h${mid*.15}l${mid*.6} ${band*.2}Z" fill="#a84f69" opacity=".65"/>`;
  }else if(panel.type==='placeOrder'){
   const gap=bodyHeight*.12,inputHeight=bodyHeight*.19;body+=rect(6,bodyTop,innerWidth,inputHeight,'#263840')+rect(6,bodyTop+inputHeight+gap,innerWidth,inputHeight,'#203038');
   body+=`<path d="M7 ${bodyTop+bodyHeight*.67}H${width-7}" stroke="#49626a" stroke-width="1.2"/>`;
   body+=rect(6,bodyTop+bodyHeight*.8,(innerWidth-4)/2,bodyHeight*.18,'#256b5e')+rect(width/2+2,bodyTop+bodyHeight*.8,(innerWidth-4)/2,bodyHeight*.18,'#743447');
  }else if(panel.type==='margin'){
   body+=rect(6,bodyTop,innerWidth,bodyHeight*.24,'#1d2d34');
   for(let i=0;i<4;i++){body+=rect(7,bodyTop+bodyHeight*(.35+i*.14),innerWidth*.42,2,'#779299');body+=rect(width*.62,bodyTop+bodyHeight*(.35+i*.14),innerWidth*.23,2,i===2?'#3dbaa4':'#56747d');}
  }else if(panel.type==='newsFeed'){
   const count=Math.max(2,Math.min(4,Math.floor(bodyHeight/20))),size=(bodyHeight-4*(count-1))/count;
   for(let i=0;i<count;i++){const yy=bodyTop+i*(size+4);body+=rect(6,yy,innerWidth,size,'#1c2a30');body+=rect(10,yy+5,innerWidth*.7,2,'#91a5ae')+rect(10,yy+10,innerWidth*.5,2,'#4d6a73');}
  }else{
   const tape=['aggrTicker','liquidations','orderbook'].includes(panel.type),count=Math.max(2,Math.min(7,Math.floor(bodyHeight/7))),rowHeight=bodyHeight/count;
   for(let i=0;i<count;i++){const yy=bodyTop+i*rowHeight,up=i%3!==1,colour=up?'#44bda5':'#d36380';
    if(tape)body+=rect(5,yy,innerWidth+2,Math.max(2,rowHeight-1),colour,`opacity="${i===1||i===4?.19:.065}"`);
    body+=rect(8,yy+rowHeight*.35,Math.min(24,innerWidth*.2),1.6,'#89a1ab')+rect(width*.5,yy+rowHeight*.35,innerWidth*.13,1.6,'#5b7883')+rect(width*.77,yy+rowHeight*.35,innerWidth*.13,1.6,colour);
   }
  }
  return `<g data-panel="${esc(panel.id)}" data-grid="${x},${y},${w},${h}" transform="translate(${left} ${top})"><title>${esc(label)}</title>${rect(0,0,width,height,'#10191e','stroke="#2a3d45" stroke-width=".7"')}<clipPath id="${clip}">${rect(1,1,width-2,height-2,'#fff')}</clipPath><g clip-path="url(#${clip})">${rect(1,1,width-2,header,'#18252b')}<circle cx="6" cy="${header/2+1}" r="1.3" fill="${accent?'#4bd5ba':'#538b8e'}"/><text x="11" y="${header/2+3}" fill="${accent?'#68dfc7':'#bdced5'}" font-size="${Math.min(6.5,header*.6)}">${esc(label)}</text>${body}</g></g>`;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360" role="img" aria-labelledby="title desc"><title id="title">${esc(name)} layout</title><desc id="desc">Stylized diagram of the actual saved desktop panel positions and relative sizes. ${panels.length} panels. Illustrative content, no market or account data.</desc><defs><linearGradient id="curve-fill" x2="0" y2="1"><stop stop-color="#40c8ad" stop-opacity=".22"/><stop offset="1" stop-color="#40c8ad" stop-opacity="0"/></linearGradient></defs><rect width="640" height="360" rx="8" fill="#0b1114"/><g font-family="Arial,sans-serif"><circle cx="13" cy="14" r="2" fill="#35505a"/><circle cx="21" cy="14" r="2" fill="#35505a"/><circle cx="29" cy="14" r="2" fill="#3fb9a2"/><text x="41" y="17" fill="#a6bcc6" font-size="8">${esc(name)}</text><text x="629" y="17" text-anchor="end" fill="#52717d" font-size="6">WORKSPACE PREVIEW</text>${blocks}</g></svg>\n`;
}
