import {mountHeatmap} from './heatmap-module.mjs';
import {mountTrades} from './trades-module.mjs';
import {mountLiquidations} from './liquidations-module.mjs';
import {reconcileAnalyticsLiquidations,setAnalyticsLiquidationsActive} from './liquidations-store.mjs';
const panelTitle=type=>type==='heatmap'?'Heatmap Chart':type==='liquidations'?'Liquidations':type==='trades'?'Trades':'Ticker Trades';
export const analyticsColumns=Object.freeze({lg:24,md:12,sm:6});
const defaults=()=>({version:1,locked:false,panels:[{id:'analytics-btc',type:'trades'},{id:'analytics-ticker',type:'tickerTrades'}],layouts:{lg:[{i:'analytics-btc',x:0,y:0,w:12,h:18},{i:'analytics-ticker',x:12,y:0,w:12,h:18}],md:[{i:'analytics-btc',x:0,y:0,w:6,h:18},{i:'analytics-ticker',x:6,y:0,w:6,h:18}],sm:[{i:'analytics-btc',x:0,y:0,w:6,h:14},{i:'analytics-ticker',x:0,y:14,w:6,h:14}]}});
export function normalizeAnalyticsLayout(value){
 if(!value||!Array.isArray(value.panels))return normalizeAnalyticsLayout(defaults());
 const ids=new Set(),panels=value.panels.filter(p=>p&&typeof p.id==='string'&&/^analytics-[a-zA-Z0-9_-]{1,70}$/.test(p.id)&&['trades','tickerTrades','liquidations','heatmap'].includes(p.type)&&!ids.has(p.id)&&ids.add(p.id)).slice(0,16),layouts={};
 const integer=(n,fallback,min,max)=>Number.isFinite(Number(n))?Math.min(max,Math.max(min,Math.round(Number(n)))):fallback;
 for(const [breakpoint,cols]of Object.entries(analyticsColumns))layouts[breakpoint]=panels.map((panel,index)=>{const rows=value.layouts?.[breakpoint],saved=(Array.isArray(rows)?rows.find(row=>row?.i===panel.id):null)??{},w=integer(saved.w,cols,3,cols),h=integer(saved.h,18,8,1000);return{i:panel.id,w,h,x:integer(saved.x,0,0,cols-w),y:integer(saved.y,index*18,0,100000),minW:3,minH:8};});
 return{version:1,locked:value.locked===true,panels,layouts};
}
export function mountAnalyticsWorkspace(host,{storage=globalThis.localStorage}={}){
 let disposed=false,bridge=null,rendered=false;
 function start(){
  if(disposed||rendered||!globalThis.__schizoAnalyticsRenderer)return;
  bridge=globalThis.__schizoAnalyticsRenderer;rendered=true;setAnalyticsLiquidationsActive(true);window.removeEventListener('schizo-analytics-ready',start);
  const {React,Grid,geometry}=bridge,h=React.createElement;
  function Tape({panel}){
   const selected=bridge.useTicker(),symbol=panel.type==='trades'?'BTC':selected||'BTC',ref=React.useRef(null);
   React.useEffect(()=>{const tape=panel.type==='heatmap'?mountHeatmap(ref.current,{storageKey:panel.id,storage}):panel.type==='liquidations'?mountLiquidations(ref.current,{storageKey:panel.id}):mountTrades(ref.current,{symbol,storageKey:panel.id==='analytics-btc'?'analytics-trades':'analytics-trades:'+panel.id,storage});return()=>tape.destroy();},[['liquidations','heatmap'].includes(panel.type)?panel.type:symbol,panel.id]);
   return h('div',{ref,style:{height:'100%',minHeight:0},'data-analytics-tape':panel.type});
  }
  function Workspace(){
   const gridHost=React.useRef(null),[width,setWidth]=React.useState(0);
   React.useLayoutEffect(()=>{const measure=()=>{const next=gridHost.current?.clientWidth??0;if(next>0)setWidth(previous=>Math.abs(previous-next)<1?previous:next);};measure();const observer=new ResizeObserver(measure);if(gridHost.current)observer.observe(gridHost.current);return()=>observer.disconnect();},[]);
   const [state,setState]=React.useState(()=>{try{return normalizeAnalyticsLayout(JSON.parse(storage?.getItem('schizo:analytics-layout:v1')??'null'));}catch{return normalizeAnalyticsLayout();}});
   React.useEffect(()=>{reconcileAnalyticsLiquidations(state.panels);try{storage?.setItem('schizo:analytics-layout:v1',JSON.stringify(state));}catch{}},[state]);
   const change=React.useCallback((_,layouts)=>setState(previous=>{const next=normalizeAnalyticsLayout({...previous,layouts:{...previous.layouts,...layouts}});return JSON.stringify(next)===JSON.stringify(previous)?previous:next;}),[]);
   const add=type=>{if(!['trades','tickerTrades','liquidations','heatmap'].includes(type))return;setState(previous=>{if(previous.panels.length>=16)return previous;const id='analytics-'+(globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2)),layouts={};for(const [key,cols]of Object.entries(analyticsColumns))layouts[key]=[...previous.layouts[key],{i:id,x:0,y:Math.max(0,...previous.layouts[key].map(row=>row.y+row.h)),w:cols===24?12:cols,h:18}];return normalizeAnalyticsLayout({...previous,panels:[...previous.panels,{id,type}],layouts});});};
   const remove=id=>setState(previous=>normalizeAnalyticsLayout({...previous,panels:previous.panels.filter(panel=>panel.id!==id)}));
   return h('div',{className:'schizo-analytics-workspace','data-locked':String(state.locked)},h('header',{className:'schizo-analytics-toolbar'},h('div',null,h('h1',{id:'schizo-workspace-title',tabIndex:-1},'Analytics'),h('p',null,'Arrange market tools for analysis.')),h('div',{className:'schizo-analytics-tools'},h('select',{'aria-label':'Add analytics module',value:'',disabled:state.panels.length>=16,onChange:event=>add(event.target.value)},h('option',{value:''},'+ Add module'),h('option',{value:'trades'},'Trades · BTC'),h('option',{value:'tickerTrades'},'Ticker Trades'),h('option',{value:'liquidations'},'Liquidations'),h('option',{value:'heatmap'},'Heatmap Chart · SD / HD')),h('button',{type:'button','aria-pressed':state.locked,onClick:()=>setState(previous=>({...previous,locked:!previous.locked}))},state.locked?'Unlock layout':'Lock layout'))),
    state.panels.length?h('div',{ref:gridHost,className:'schizo-analytics-grid-host'},width>0?h(Grid,{width,className:'schizo-analytics-grid',layouts:state.layouts,breakpoints:{lg:1200,md:800,sm:0},cols:analyticsColumns,rowHeight:24,margin:[8,8],containerPadding:[0,0],compactType:'vertical',preventCollision:true,draggableHandle:'.draggable',draggableCancel:'button,input,select',isDraggable:!state.locked,isResizable:!state.locked,resizeHandles:['se','e','w','s','n'],getDragSnap:geometry.getDragSnap,getResizeLayout:geometry.getResizeLayout,onLayoutChange:change},state.panels.map(panel=>h('div',{key:panel.id,'data-analytics-panel':panel.id},h('section',{className:'schizo-analytics-module ant-card', 'aria-label':'Analytics '+panelTitle(panel.type)},h('header',{className:'ant-card-head draggable'},h('span',{className:'schizo-analytics-module-title'},h('span',{'aria-hidden':true},'⠿'),panelTitle(panel.type)),h('button',{type:'button','aria-label':'Close '+(panelTitle(panel.type)),onClick:()=>remove(panel.id)},'×')),h('div',{className:'ant-card-body'},h(Tape,{panel})))))):null):
    h('div',{ref:gridHost,className:'schizo-analytics-empty'},h('h2',null,'Build your analysis workspace'),h('p',null,'Use Add module to open a market tool.')),
    h('p',{className:'schizo-analytics-layout-note'},'Analytics layout saves on this device. Your trading layout is separate.'));
  }
  bridge.render(h(Workspace),host);
 }
 host.textContent='Loading Analytics modules…';window.addEventListener('schizo-analytics-ready',start);start();
 return{destroy(){if(disposed)return;disposed=true;if(rendered)setAnalyticsLiquidationsActive(false);window.removeEventListener('schizo-analytics-ready',start);if(rendered)bridge.unmount(host);else host.replaceChildren();}};
}
