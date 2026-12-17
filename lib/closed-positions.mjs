import {patchPnlCurrency} from './pnl-currency.mjs';
import path from 'node:path';
import {parse} from '@babel/parser';
import {walk} from './terminal-refresh.mjs';

export function selectClosedPositions(rows,account,active){return active.includes(account)?rows.filter(row=>row.account===account):[];}

export function useRecentClosedHistory(React,api){
 const accounts=api.useActiveAccounts(),key=accounts.map(a=>a.name).sort().join('\n');
 const current=React.useRef(accounts);current.current=accounts;
 React.useEffect(()=>{
  let disposed=false,running=false,rerun=false;
  const active=new Set(current.current.map(a=>a.name));
  api.store.set(api.atom,rows=>rows.filter(row=>active.has(row.account)));
  const notify=accounts=>{if(disposed)return;const values=Object.values(accounts),status={accounts,loading:values.some(s=>s.loading),error:values.map(s=>s.error).filter(Boolean).join('; ')};globalThis.__schizoClosedHistoryStatus=status;globalThis.dispatchEvent(new CustomEvent('schizo-closed-positions-status',{detail:status}));};
  const refresh=async()=>{
   if(running){rerun=true;return;}running=true;
   try{
    const selected=[...current.current],status=Object.fromEntries(selected.map(a=>[a.name,{loading:true,error:''}]));notify(status);
    const results=[];
    for(let index=0;index<selected.length;index+=3){
     if(disposed)return;
     results.push(...await Promise.all(selected.slice(index,index+3).map(async account=>{
      const exchange=api.controller.getExchange(account.name);
      try{const rows=!exchange||exchange.isPublicDataOnly?[]:await api.reader({exchange:exchange.name,account:account.name});return {name:account.name,rows:rows.map(api.enrich),error:''};}
      catch(error){return {name:account.name,rows:null,error:String(error?.message||error)};}
     })));
    }
    if(disposed)return;
    const valid=new Set(selected.map(a=>a.name)),succeeded=new Set(results.filter(r=>r.rows!==null).map(r=>r.name));
    api.store.set(api.atom,rows=>[...rows.filter(row=>valid.has(row.account)&&!succeeded.has(row.account)),...results.flatMap(r=>r.rows??[])].sort((a,b)=>(b.closedTime??0)-(a.closedTime??0)));
    notify(Object.fromEntries(results.map(r=>[r.name,{loading:false,error:r.error}])));
   }finally{running=false;if(rerun&&!disposed){rerun=false;void refresh();}}
  };
  void refresh();const unsubscribe=api.ticks.subscribe(15000,refresh,{label:'HistoricalPositionsWorker',invalidateOnAccountLoad:true});
  globalThis.addEventListener('schizo-closed-positions-refresh',refresh);
  return()=>{disposed=true;unsubscribe();globalThis.removeEventListener('schizo-closed-positions-refresh',refresh);};
 },[key]);
 return null;
}

// Runs in the browser against the existing exchange proxy. Credentials stay in
// its signer; this reader never opens another connection or submits an order.
export async function readRecentBybitCloses(exchange,account,{now=Date.now(),days=30,limit=2000}={}){
 if(exchange.isPublicDataOnly)return [];
 const rows=await exchange.fetchClosedPnl({accountName:account,from:now-days*86400000,to:now});
 if(!Array.isArray(rows))throw Error('Bybit returned an invalid closed-trade history.');
 const unique=new Map();
 for(const row of rows){
  if(!row?.symbol||!Number.isFinite(Number(row.closedTime)))continue;
  const id=row.id||[row.symbol,row.side,row.time,row.closedTime,row.contracts,row.entryPrice,row.exitPrice].join(':');
  const market=exchange.store?.marketsBySymbol?.[row.symbol],settleCurrency=row.settleCurrency||market?.settle||(market?.isInverse?market.base:market?.quote)||(/USDT(?:-|$)/.test(row.symbol)?'USDT':/PERP$|USDC(?:-|$)/.test(row.symbol)?'USDC':row.symbol.match(/^(.+?)USD(?:$|[-A-Z0-9])/)?.[1]);
  if(!settleCurrency)throw Error('Missing settlement currency for '+row.symbol);
  unique.set(id,{...row,id,account,exchangeName:exchange.name,totalSize:row.contracts,realizedPnl:row.unrealizedPnl,settleCurrency,currency:settleCurrency});
 }
 return [...unique.values()].sort((a,b)=>b.closedTime-a.closedTime).slice(0,limit);
}

export function closedPositionsStatus(React,jsx,account){
 const [all,setStatus]=React.useState(()=>globalThis.__schizoClosedHistoryStatus??{accounts:{}}),status=all.accounts?.[account]??{loading:false,error:''};
 React.useEffect(()=>{const update=e=>setStatus(e.detail);globalThis.addEventListener('schizo-closed-positions-status',update);return()=>globalThis.removeEventListener('schizo-closed-positions-status',update);},[]);
 return jsx('div',{className:'schizo-closed-history-tools',children:[
  jsx('span',{children:account||'No active account',className:'schizo-closed-history-label'}),
  jsx('span',{role:'status',title:status.error||'History follows this account and refreshes automatically after order activity.',className:status.error?'has-error':'',children:status.loading?'Updating…':status.error?'Update failed · retry': 'Last 30 days · Auto'}),
  jsx('button',{type:'button',disabled:status.loading,'aria-label':'Refresh closed positions',onClick:()=>globalThis.dispatchEvent(new Event('schizo-closed-positions-refresh')),children:'Refresh'})
 ]});
}

export function closedPnlLabel(value,currency,privacy){
 const digits=['USD','USDT','USDC'].includes(currency)?2:8;
 return privacy(new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:digits}).format(Number(value)))+' '+currency;
}

export function closedSizeUsd(row){
 const numeric=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
 const market=row.market??{},native=numeric(row.totalSize??row.contracts),inverse=market.isInverse===true||(['bybit','bybitinverse','bybitdemo'].includes(row.exchangeName)&&/^[A-Z0-9]+USD(?:[FGHJKMNQUVXZ]\d{2})?$/.test(row.symbol??'')),currency=market.base??'';
 if(inverse){const contracts=numeric(row.notional??row.extra?.contractsNative);if(contracts!==null)return{usd:contracts,native,currency,basis:'Native USD contract value'};}
 const quote=String(market.quote??row.settleCurrency??row.currency??'').toUpperCase(),exit=numeric(row.exitPrice);
 return{usd:native!==null&&exit>0&&(inverse||['USD','USDT','USDC'].includes(quote))?native*exit:null,native,currency,basis:'Closed size × recorded exit price'+(quote&&quote!=='USD'?' · '+quote+' estimated at $1':'')};
}
export function renderClosedSize(jsx,row,privacy,convert){
 const value=convert(row),format=(n,digits=2)=>privacy(new Intl.NumberFormat('en-US',{maximumFractionDigits:digits,minimumFractionDigits:digits===2?2:0}).format(n)),native=value.native===null?'unavailable':format(value.native,8)+' '+value.currency;
 return jsx('span',{className:'num','data-size-currency':'USD',title:value.usd===null?'USD size unavailable. Native closed size: '+native:value.basis+'. Native closed size: '+native,children:value.usd===null?'—':format(value.usd)+' USD'});
}

const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Closed positions fingerprint changed: '+a.slice(0,70));return s.replace(a,b);};
export function patchClosedPositions(source,filename){
 const name=path.basename(filename);
 if(name==="09fi8b47cjm_-.js"){
  return once(source,'let e=(0,S.useAtomValue)(H.recentlyClosedPositionsAtom);return(0,t.jsxs)("span",{children:["(",e.length,")"]})','let rows=(0,S.useAtomValue)(H.recentlyClosedPositionsAtom),controller=e.i(670643).exchangeAccountController,active=(0,S.useAtomValue)(e.i(913677).activeAccountAtom),loaded=(0,S.useAtomValue)(e.i(726792).exchangesLoadedAtom),count=('+selectClosedPositions.toString()+')(rows,active,Object.keys(controller.getActiveStores()||{})).length;return(0,t.jsxs)("span",{children:["(",count,")"]})');
 }
 if(['1jmy3_k45r_kw.js','30qjbv4ztilmy.js'].includes(name)){
  let owner;walk(parse(source),node=>{if(node.type==='ClassDeclaration'&&node.body.body.some(n=>n.type==='ClassMethod'&&n.key.name==='constructor'&&source.slice(n.start,n.end).includes(name==='30qjbv4ztilmy.js'?'this.papiXhr=':'this.xhr=s,')))owner=node;});
  if(!owner)throw Error('Binance history worker class changed: '+name);
  const at=owner.body.start+1;return source.slice(0,at)+'fetchClosedPnl=async options=>(await import("/closed-history-binance.mjs")).readBinanceClosedHistory(this,options);'+source.slice(at);
 }
 if(name==='1h4j5r5nc5nxu.js'){
  source=once(source,'u=async e=>{let{exchange:t,account:r,symbol:n,limit:a}=e,','u=async e=>{const direct=a.exchangeAccountController.getExchange(e.account);if(direct&&["bybit","bybitdemo","bybitinverse"].includes(direct.name))return ('+readRecentBybitCloses.toString()+')(direct,e.account,{limit:e.limit??2000});let{exchange:t,account:r,symbol:n,limit:schizoLimit}=e,');
  source=once(source,'let{exchange:t,account:r,symbol:n,limit:schizoLimit}=e,','if(direct&&["binance","binancepm"].includes(direct.name))return direct.fetchClosedPnl({accountName:e.account,limit:e.limit??2000});let{exchange:t,account:r,symbol:n,limit:schizoLimit}=e,');
  source=once(source,'limit:String(a??2e3)','limit:String(schizoLimit??2e3)');
  let worker;walk(parse(source),node=>{if(node.type==='VariableDeclarator'&&node.id.name==='h'&&source.slice(node.start,node.end).includes('HistoricalPositionsWorker'))worker=node.init;});
  if(!worker)throw Error('Recent history lifecycle changed');
  return source.slice(0,worker.start)+'(0,t.memo)(()=>('+useRecentClosedHistory.toString()+')(t,{useActiveAccounts:o.useActiveAccounts,controller:a.exchangeAccountController,store:(0,r.getDefaultStore)(),atom:n.recentlyClosedPositionsAtom,enrich:g,reader:u,ticks:m.sharedRenderTicksManager}))'+source.slice(worker.end);
 }
 if(name==='3q0tufxf9w3oo.js'){
  // Both submission paths already request an account snapshot after acceptance.
  for(const value of ['v.exchangeAccountController.scheduleUserActivityPositionRefetch(_,[e])','h.exchangeAccountController.scheduleUserActivityPositionRefetch(c,[e])'])source=once(source,value,'('+value+',[1200,4000,10000].forEach(delay=>setTimeout(()=>globalThis.dispatchEvent(new Event("schizo-closed-positions-refresh")),delay)))');
 }
 if(name==='0zdfv25th8u7t.js'){
  source=once(source,'let B=(0,o.memo)','var schizoHistoryController=e.i(670643).exchangeAccountController,schizoHistoryLoadedAtom=e.i(726792).exchangesLoadedAtom;let B=(0,o.memo)');
  source=once(source,'className:z.default.container,children:[','className:z.default.container+" schizo-closed-history",children:[('+closedPositionsStatus.toString()+')(o,t.jsx,S),');
  source=once(source,'S=(0,N.useBoundAccount)(n),j=','schizoBound=(0,N.useBoundAccount)(n),schizoActive=(0,c.useAtomValue)(P.activeAccountAtom),schizoLoaded=(0,c.useAtomValue)(schizoHistoryLoadedAtom),S=schizoBound||schizoActive,j=');
  source=once(source,'T=(0,o.useMemo)(()=>S?j.filter(e=>e.account===S):j,[j,S])','T=(0,o.useMemo)(()=>('+selectClosedPositions.toString()+')(j,S,Object.keys(schizoHistoryController.getActiveStores()||{})),[j,S,schizoLoaded])');
  source=once(source,'className:z.default.tableWrapper,style:{height:e-55}','className:z.default.tableWrapper,style:{height:Math.max(80,e-88)}');
  source=once(source,'id:"closedpositions",visibleColumnKeys:M,','id:"closedpositions",emptyDescription:"No closed positions for this account in the last 30 days",visibleColumnKeys:M,');
  source=once(source,'{title:a("trade.size"),dataIndex:"totalSize",key:"totalSize",render:(e,o)=>(0,t.jsx)(k.ColoredNumber,{value:o.side===p.PositionSide.Long?1:-1,children:(0,t.jsx)("span",{className:"num",children:`${m(`${o.totalSize}`)}${o.market?.base?` ${o.market.base}`:""}`})}),sorter:(e,t)=>(e.totalSize||0)-(t.totalSize||0)}','{title:"Size (USD)",dataIndex:"totalSize",key:"totalSize",render:(_,row)=>('+renderClosedSize.toString()+')(t.jsx,row,m,('+closedSizeUsd.toString()+')),sorter:(a,b)=>{const value=('+closedSizeUsd.toString()+');return(value(a).usd??-Infinity)-(value(b).usd??-Infinity)}}');
  source=once(source,'render:e=>e?new Date(e).toISOString():null','render:e=>e?new Date(e).toLocaleString(undefined,{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit"}):null');
  source=once(source,'return(0,t.jsxs)("div",{className:z.default.container+" schizo-closed-history"','(0,o.useEffect)(()=>$(page=>Math.max(1,Math.min(page,Math.ceil(q/E)||1))),[q,E]);(0,o.useEffect)(()=>$(1),[S]);return(0,t.jsxs)("div",{className:z.default.container+" schizo-closed-history"');
 }
 return patchPnlCurrency(source,filename);
}
