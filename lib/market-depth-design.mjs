import path from 'node:path';
import {parse} from '@babel/parser';

export function groupDepthLevels({data,groupSize,side,maxGroups,market,convertTo='base'}){
 const step=Number(groupSize),bid=side==='bids',contract=Number(market?.contractSize)||1,inverse=!!market?.isInverse;
 if(!(step>0&&Number.isFinite(step)))return [];
 const rows=(data??[]).filter(row=>Number.isFinite(row.price)&&row.price>0&&Number.isFinite(row.amount)&&row.amount>=0).sort((a,b)=>bid?b.price-a.price:a.price-b.price);
 if(!rows.length)return [];
 const bin=price=>bid?Math.floor(price/step+1e-9):Math.ceil(price/step-1e-9),start=bin(rows[0].price),last=bin(rows.at(-1).price),limit=Math.min(100000,Number.isFinite(maxGroups)&&maxGroups>0?Math.floor(maxGroups):Math.abs(last-start)+1),buckets=new Map();
 for(const row of rows){const index=bin(row.price),distance=bid?start-index:index-start;if(distance<0||distance>=limit)continue;
  const quantity=convertTo==='native'?row.amount:convertTo==='quote'?row.amount*contract*(inverse?1:row.price):row.amount*contract/(inverse?row.price:1);
  buckets.set(index,(buckets.get(index)??0)+quantity);
 }
 const result=[];let total=0;
 for(let offset=0;offset<limit;offset++){const index=start+(bid?-offset:offset),price=Number((index*step).toPrecision(14));if(price<=0)break;const amount=buckets.get(index)??0;total+=amount;result.push({price,amount,total});}
 return result;
}

export function measuredLiquidityModule({React,render,tabId,width,height}){
 const ref=React.useRef(null),[size,setSize]=React.useState({width,height});
 React.useLayoutEffect(()=>{
  const parent=ref.current?.closest('[class*="__bodyWrapper"]');if(!parent)return;
  const measure=()=>{const style=getComputedStyle(parent),extra=parent.querySelector(':scope > [class*="__extraNewLine"]'),next={width:Math.max(0,parent.clientWidth-parseFloat(style.paddingLeft||0)-parseFloat(style.paddingRight||0)),height:Math.max(0,parent.clientHeight-parseFloat(style.paddingTop||0)-parseFloat(style.paddingBottom||0)-(extra?.getBoundingClientRect().height??0))};setSize(old=>old.width===next.width&&old.height===next.height?old:next);};
  measure();const observer=new ResizeObserver(measure);observer.observe(parent);return()=>observer.disconnect();
 },[]);
 return React.createElement('div',{className:'schizo-measured-liquidity',ref,style:{width:size.width,height:size.height}},render({width:size.width,height:size.height,tabId}));
}

export function orderbookBalance(React,{bidPercentLabel,askPercentLabel,bidPercentWidth,askPercentWidth}){
 const h=React.createElement;
 return h('div',{className:'schizo-book-balance',title:'Share of bid and ask size in the loaded order book'},
  h('div',{className:'schizo-book-side is-bid'},h('span',null,'Bid depth'),h('strong',{className:'num'},bidPercentLabel+'%')),
  h('div',{className:'schizo-book-side is-ask'},h('span',null,'Ask depth'),h('strong',{className:'num'},askPercentLabel+'%')),
  h('div',{className:'schizo-book-balance-track','aria-hidden':true},h('i',{style:{width:bidPercentWidth}}),h('i',{style:{width:askPercentWidth}})));
}

export function depthQuoteSummary(React,ref){
 const h=React.createElement;
 return h('div',{className:'schizo-depth-summary',ref,title:'Loaded order-book levels. Bars show grouped size; the path shows cumulative size. Aligned or scaled aggregate overlays are comparisons, not executable quotes.'},...[
  ['bid','Best bid'],['spread','Spread'],['ask','Best ask']
 ].map(([id,label])=>h('div',{key:id,className:'schizo-depth-quote is-'+id},h('small',null,label),h('strong',{className:'num','data-depth-quote':id},'—'))));
}

export function updateDepthQuoteSummary(root,book,symbol){
 if(!root)return;
 const bid=book?.bids?.[0]?.price,ask=book?.asks?.[0]?.price,valid=Number.isFinite(bid)&&Number.isFinite(ask)&&bid>0&&ask>=bid&&book.activeMarket?.symbol===symbol;
 const tick=book?.activeMarket?.precision?.price,[coefficient,exponent]=String(Number.isFinite(tick)&&tick>0?tick:1).split(/e/i),digits=Math.min(12,Math.max(0,(coefficient.split('.')[1]?.length??0)-Number(exponent??0))),format=new Intl.NumberFormat('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 const values=valid?{bid:format.format(bid),ask:format.format(ask),spread:format.format(ask-bid)+' '+String(book.activeMarket.quote??'')}:{bid:'—',ask:'—',spread:'—'};
 for(const [id,value]of Object.entries(values)){const node=root.querySelector('[data-depth-quote="'+id+'"]');if(node&&node.textContent!==value)node.textContent=value;}
}

export function domQuoteSummary(React,{last,spreadRef,notionalRef,wide,reset,resetIcon,title}){
 const h=React.createElement;
 return h('div',{className:'schizo-dom-summary'},h('div',{className:'schizo-dom-stat'},h('small',null,'Last price'),h('strong',{className:'num'},last)),h('div',{className:'schizo-dom-stat is-spread'},h('small',null,'Spread'),h('strong',{className:'num'},h('span',{ref:spreadRef},'—'),h('span',{className:'schizo-dom-ticks'},' ticks'),wide?h('span',{className:'schizo-dom-notional',ref:notionalRef}):null)),h('button',{type:'button',className:'schizo-dom-center',onClick:reset,title,'aria-label':title},resetIcon,h('span',null,'Center')));
}

const walk=(node,visit)=>{if(!node||typeof node!=='object')return;visit(node);for(const v of Object.values(node)){if(Array.isArray(v))v.forEach(n=>walk(n,visit));else if(v?.type)walk(v,visit);}};
const replace=(source,from,to)=>{if(source.split(from).length!==2)throw Error('Market depth fingerprint changed: '+from.slice(0,90));return source.replace(from,to);};

export function patchMarketDepth(source,filename){
 const name=path.basename(filename);
 if(name==='2p-dk1feu_tkm.js'){
  const ast=parse(source);let grouping;walk(ast,node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='eI'&&node.init?.type==='ArrowFunctionExpression'&&source.slice(node.init.start,node.init.end).includes('maxGroups:'))grouping=node.init;});
  if(!grouping)throw Error('Orderbook grouping fingerprint changed');return source.slice(0,grouping.start)+groupDepthLevels.toString()+source.slice(grouping.end);
 }
 if(!['09fi8b47cjm_-.js','1jzaniym6xbb-.js','3-bgo1rcfx2li.js','0lf1fn4cs90rm.js'].includes(name))return source;
 if(name==='09fi8b47cjm_-.js'){
  const ast=parse(source);let component;
  walk(ast,n=>{if(n.type==='VariableDeclarator'&&n.id?.name==='eV'&&n.init?.type==='CallExpression'&&source.slice(n.init.start,n.init.end).includes('eS.default.rglAntdCard'))component=n.init.arguments[0];});
  if(component?.body?.type!=='BlockStatement')throw Error('Liquidity module body measurement changed');
  source=source.slice(0,component.body.start+1)+'const schizoReact=a,SchizoMeasuredModule=(0,a.useMemo)(()=>('+measuredLiquidityModule.toString()+'),[]);'+source.slice(component.body.start+1);
  source=replace(source,'children:ej&&!a?null:u({height:N,width:L,tabId:e})','children:ej&&!a?null:["depthChart","orderbook","dom"].includes((0,et.getModuleIdFromTabId)(e))?(0,t.jsx)(SchizoMeasuredModule,{React:schizoReact,render:u,tabId:e,width:L,height:N}):u({height:N,width:L,tabId:e})');
 }
 if(name==='1jzaniym6xbb-.js'){
  const ast=parse(source),changes=[];
  walk(ast,n=>{if(n.type==='VariableDeclarator'&&n.id?.name==='J'&&source.slice(n.start,n.end).includes('askPercentLabel:e'))changes.push({start:n.init.start,end:n.init.end,text:'(0,t.memo)(props=>('+orderbookBalance.toString()+')(t,props))'});});
  if(changes.length!==1)throw Error('Orderbook balance component changed');
  for(const c of changes)source=source.slice(0,c.start)+c.text+source.slice(c.end);
  source=replace(source,'eX=e-44-24-40*!!ey','eX=Math.max(0,e-(eF?60:92)-40*!!ey)');
  source=replace(source,'className:R.default.container,children:','className:R.default.container+" schizo-orderbook",children:');
  source=replace(source,'height:22,borderBottom:','height:32,borderBottom:');
  source=replace(source,'height:22,backgroundColor:','height:24,backgroundColor:');
  source=replace(source,'id:"orderbook",ref:eg','id:"orderbook","aria-label":"Orderbook price ladder",ref:eg');
  source=replace(source,'(0,W.rescaleCanvas)(eg.current,l,eX)},[l,eX])','(0,W.rescaleCanvas)(eg.current,l,eX),eZ(),cancelAnimationFrame(eh.current),eh.current=requestAnimationFrame(()=>e5.current())},[l,eX,eZ])');
 }
 if(name==='3-bgo1rcfx2li.js'){
  source=replace(source,'t="aggregate"===e?"agg":o.exchangePrettyNames[e]||e','t="aggregate"===e?(ed?"Agg · aligned":"Aggregate"):o.exchangePrettyNames[e]||e');
  source=replace(source,'var B;let W,U,H=','var B;const schizoQuoteRef=(0,r.useRef)(null);e=Math.max(0,e-44);let W,U,H=');
  source=replace(source,'eB.current=e,eV(),et()','eB.current=e,('+updateDepthQuoteSummary.toString()+')(schizoQuoteRef.current,e,er),eV(),et()');
  source=replace(source,'let td=(0,p.useIsDocumentVisible)();','(0,r.useEffect)(()=>{('+updateDepthQuoteSummary.toString()+')(schizoQuoteRef.current,(0,z.getOrderBook)(eI,er),er);},[er,el]);let td=(0,p.useIsDocumentVisible)();');
  source=replace(source,'(0,t.jsx)("div",{children:(0,t.jsx)(i.default,{onPinch:','(0,t.jsxs)("div",{className:"schizo-depth-chart",children:[('+depthQuoteSummary.toString()+')(r,schizoQuoteRef),(0,t.jsx)(i.default,{onPinch:');
  source=replace(source,'onContextMenu:tu})})]})})})','onContextMenu:tu})})]})})]})');
  source=replace(source,'id:"depth-chart",ref:eb','id:"depth-chart","aria-label":"Market depth chart. Scroll to zoom, drag to pan.",ref:eb');
  source=replace(source,'p=e.createLinearGradient(r,0,i,c);p.addColorStop(0,l.fill),p.addColorStop(1,"rgba(0, 0, 0, 0)")','p=e.createLinearGradient(0,0,0,c);p.addColorStop(0,j(e2.current,l.fill,.4)),p.addColorStop(1,j(e2.current,l.fill,.025))');
  source=replace(source,'(0,D.rescaleCanvas)(eb.current,M,e)},[M,e])','(0,D.rescaleCanvas)(eb.current,M,e),eV(),cancelAnimationFrame(Y.current),Y.current=requestAnimationFrame(e8)},[M,e,eV,e8])');
 }
 if(name==='0lf1fn4cs90rm.js'){
  const ast=parse(source),changes=[];
  walk(ast,n=>{if(n.type==='CallExpression'&&source.slice(n.start,n.start+90).startsWith('(0,t.jsxs)("div",{className:"flex items-center w-full",style:{height:30'))changes.push({start:n.start,end:n.end,text:'('+domQuoteSummary.toString()+')(r,{last:(0,t.jsx)(S.LastTradeTitle,{activeAccount:et,activeSymbol:ee}),spreadRef:eB,notionalRef:eL,wide:a>300,reset:e9,resetIcon:(0,t.jsx)(c,{size:14,style:{transform:"none"}}),title:Z("trade.dom-reset")})'});});
  if(changes.length!==1)throw Error('DOM quote header changed');
  for(const c of changes)source=source.slice(0,c.start)+c.text+source.slice(c.end);
  source=replace(source,'e-=30;','e=Math.max(0,e-64);');
  source=replace(source,'let v=12*f/18,','let v=Math.min(12*f/18,Math.max(7,(l/h-4)/4.6)),');
  source=replace(source,'title:Z(`trade.dom-col-${e}`),key:e,width:a/eT','title:a<380?({buys:"Buy",bids:"Bid",price:"Price",asks:"Ask",sells:"Sell",liquidityChanges:"Δ Size",volumeProfile:"Vol"}[e]??Z(`trade.dom-col-${e}`)):Z(`trade.dom-col-${e}`),key:e,width:a/eT');
  source=replace(source,'(0,t.jsxs)(t.Fragment,{children:[('+domQuoteSummary.toString(),'(0,t.jsxs)("div",{className:"schizo-dom",children:[('+domQuoteSummary.toString());
  source=replace(source,'id:"dom",ref:ey','id:"dom","aria-label":"Depth of market ladder",ref:ey');
  source=replace(source,'(0,j.rescaleCanvas)(ey.current,a,e)},[a,e])','(0,j.rescaleCanvas)(ey.current,a,e),eJ(),cancelAnimationFrame(Y.current),Y.current=requestAnimationFrame(()=>e4.current())},[a,e,eJ])');
  source=replace(source,'["#1a0804","#3a0808","#6a1810","#a83018","#d85020","#e87830","#f09040"]','["#171015","#291721","#49232f","#6f3043","#a34460","#d65b7b","#f085a0"]');
  source=replace(source,'["#041210","#082820","#104030","#186048","#249868","#40c890","#60e8b0"]','["#0b1716","#102b28","#18463e","#216253","#298d76","#38b89b","#63dbbc"]');
 }
 return source;
}
