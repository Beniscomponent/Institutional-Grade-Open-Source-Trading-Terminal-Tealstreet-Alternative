import {tradeTier,tradeVenueLogo,formatTradeValue as number} from './trades-model.mjs';
const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}),times=new Map();
function timeText(time){const second=Math.floor(time/1000);if(times.has(second))return times.get(second);const value=clock.format(time);times.set(second,value);if(times.size>120)times.delete(times.keys().next().value);return value;}
const text=(view,key,node,value)=>{if(view.last[key]===value)return;view.last[key]=value;node.textContent=value;};
const attribute=(view,key,node,name,value)=>{if(view.last[key]===value)return;view.last[key]=value;node.setAttribute(name,value);};
export function createTradeRenderer(tbody){
 const doc=tbody.ownerDocument,views=new Map(),byNode=new WeakMap();
 function create(){const node=doc.createElement('tr'),cells=Array.from({length:4},()=>doc.createElement('td'));for(const cell of cells)node.appendChild(cell);const logo=doc.createElement('img'),meaning=doc.createElement('span');logo.className='st-tape-venue-logo';logo.width=17;logo.height=17;logo.alt='';logo.decoding='async';meaning.className='st-tape-accessible';cells[0].appendChild(logo);cells[0].appendChild(meaning);cells[2].className='st-tape-size';const view={node,cells,logo,meaning,key:null,version:null,last:Object.create(null)};byNode.set(node,view);return view;}
 return{
  render(rows,config){
   const needed=new Set(rows.map(row=>row.key)),free=[];for(const node of tbody.children){const view=byNode.get(node);if(view&&!needed.has(view.key)){views.delete(view.key);free.push(view);}}
   const version=[config.mode,config.units,config.round,config.buy,config.sell,...config.levels].join('|');let cursor=tbody.firstElementChild,index=0,created=0,moved=0,updated=0;
   for(const row of rows){let view=views.get(row.key);if(!view){view=free[index++];if(!view){view=create();created++;}views.set(row.key,view);}
    if(view.key!==row.key||view.version!==version){updated++;view.key=row.key;view.version=version;const tier=tradeTier(row.quoteSize,config.levels),color=row.side==='both'?'var(--st-muted,#95a6ad)':row.side==='buy'?config.buy:config.sell,meaning=row.venue+' '+row.kind+' · '+row.symbol+' · taker '+row.side+(row.aggregated?' · venue aggregate':'')+(row.block?' · block trade':''),value=config.units==='coin'?row.baseSize:row.quoteSize,formatted=number(value,config.round);
     attribute(view,'key',view.node,'data-trade-key',row.key);attribute(view,'side',view.node,'data-side',row.side);attribute(view,'tier',view.node,'data-tier',String(tier));attribute(view,'description',view.node,'title',meaning);
     if(view.last.color!==color){view.last.color=color;view.node.style.setProperty('--tape-side',color);}const opacity=String(tier ? .12+tier*.09 : .025);if(view.last.opacity!==opacity){view.last.opacity=opacity;view.node.style.setProperty('--tape-opacity',opacity);}
     attribute(view,'logo',view.logo,'src',tradeVenueLogo(row.marketId));view.meaning.className=config.mode==='liquidations'?'st-liq-side':'st-tape-accessible';text(view,'meaning',view.meaning,config.mode==='liquidations'?row.liquidated:meaning);text(view,'price',view.cells[1],number(row.price,false));attribute(view,'quote',view.cells[1],'title',row.quote+' per '+row.base);text(view,'size',view.cells[2],formatted);attribute(view,'size-label',view.cells[2],'aria-label',(row.side==='both'?'Both ':row.side==='buy'?'Buy ':'Sell ')+formatted);attribute(view,'size-detail',view.cells[2],'title',number(row.baseSize,false)+' '+row.base+' · '+number(row.quoteSize,false)+' '+row.quote);text(view,'time',view.cells[3],timeText(row.time));attribute(view,'timestamp',view.cells[3],'title',new Date(row.time).toISOString());
    }
    if(view.node!==cursor){tbody.insertBefore(view.node,cursor);moved++;}cursor=view.node.nextElementSibling;
   }
   const unused=free.slice(index);for(const view of unused)view.node.remove();return{created,moved,removed:unused.length,updated,rows:rows.length};
  },
  destroy(){views.clear();tbody.replaceChildren();}
 };
}
