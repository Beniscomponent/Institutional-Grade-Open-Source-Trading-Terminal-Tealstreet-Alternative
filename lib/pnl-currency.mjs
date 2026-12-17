import path from 'node:path';
import {parse} from '@babel/parser';
import {walk} from './terminal-refresh.mjs';

// Display conversion only. Native settlement amounts remain unchanged in stores,
// history, Journal calculations and Risk accounting.
export function pnlUsdValue(row,value,closed=false){
 const numeric=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
 const native=numeric(value),market=row.market??{},inverse=market.isInverse===true||(['bybit','bybitinverse','bybitdemo'].includes(row.exchangeName)&&/^[A-Z0-9]+USD(?:[FGHJKMNQUVXZ]\d{2})?$/.test(row.symbol??''));
 const currency=String(row.settleCurrency||row.currency||market.settle||(inverse?market.base||String(row.symbol).replace(/USD.*$/,''):market.quote)||'USD').toUpperCase();
 let rate=['USD','USDT','USDC'].includes(currency)?1:null,basis=closed?'closing price':'current mark price';
 if(rate===null&&inverse&&(!market.base||currency===market.base)&&(!market.quote||['USD','USDT','USDC'].includes(market.quote))){
  const prices=closed?[row.exitPrice]:[row.ticker?.mark,row.info?.markPrice,row.markPrice,row.ticker?.last,row.lastPrice];
  const index=prices.findIndex(v=>{const n=numeric(v);return n!==null&&n>0;});rate=index<0?null:numeric(prices[index]);if(!closed&&index>=3)basis='last traded price';
 }
 return {native,currency,rate,usd:native===null||rate===null?null:native*rate,closed,basis};
}

export function renderPnlUsd(jsx,row,native,privacy,closed,convert){
 const p=convert(row,native,closed),format=(v,digits)=>privacy(new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:digits}).format(v));
 if(p.native===null)return jsx('span',{className:'num',children:'—'});
 const original=format(p.native,['USD','USDT','USDC'].includes(p.currency)?2:8)+' '+p.currency;
 const detail=p.usd===null?'USD conversion unavailable. Original settlement P&L: '+original:p.rate===1?'Settlement P&L: '+original+(p.currency==='USD'?'':'. USD equivalent assumes '+p.currency+' = $1.'):'Original settlement P&L: '+original+'. USD equivalent at '+p.basis+' ('+format(p.rate,2)+' USD).';
 return jsx('span',{className:'num',title:detail,'data-pnl-currency':p.usd===null?p.currency:'USD',children:(p.usd===null?original:format(p.usd,Math.abs(p.usd)>0&&Math.abs(p.usd)<1?4:2)+' USD')+(closed&&row.pnlBasis==='gross'?' · before fees':'')});
}

export function isBybitUsdcPosition(row){
 if(!['bybit','bybitdemo'].includes(row.exchangeName)||row.market?.option||row.market?.isSpot||row.market?.isInverse)return false;
 return String(row.settleCurrency||row.market?.settle||row.market?.quote||row.currency||'').toUpperCase()==='USDC'||row.symbol==='BTCPERP';
}

export function patchPnlCurrency(source,filename){
 const name=path.basename(filename),value='('+pnlUsdValue.toString()+')',render='('+renderPnlUsd.toString()+')';
 const once=(before,after)=>{if(source.split(before).length!==2)throw Error('P&L currency fingerprint changed: '+name+' / '+before.slice(0,55));source=source.replace(before,after);};
 if(name==='3_jrwyj0ehg0m.js'){
  const bybit='('+isBybitUsdcPosition.toString()+')';
  once('i=e.i(210845);let n=', 'i=e.i(210845),schizoReact=e.i(271645);let schizoPnlCache;const SchizoBybitOpenPnl=schizoReact.lazy(()=>import("/bybit-open-pnl.mjs").then(module=>{schizoPnlCache=module.cachedBybitOpenPnl;return {default:module.BybitOpenPnl};}).catch(()=>({default:()=>schizoReact.createElement("span",{className:"num",title:"Trading P&L is unavailable. Reload to retry."},"—")})));let n=');
  once('className:w.default.valueWrapper,children:(0,c.jsx)(a.ColoredNumber,{value:+e.position.unrealizedPnl,children:i})','className:w.default.valueWrapper,title:e.position.bybitExpiryPnlSource==="mark"?"Unrealized P&L at Bybit’s mark price":e.position.bybitExpiryPnlSource==="position"?"Unrealized P&L from the latest Bybit position update":void 0,children:(0,c.jsx)(a.ColoredNumber,{value:+e.position.unrealizedPnl,children:i})');
  // getDisplayRealizedPnl is a UI helper shared with the Open Positions sorter.
  const replacements=[];walk(parse(source),n=>{
   if(n.type==='VariableDeclarator'&&n.id.name==='n'&&n.init&&source.slice(n.init.start,n.init.end).includes('e.realizedPnl:t')){
    const text=source.slice(n.init.start,n.init.end),marker='return!a&&l?e.realizedPnl:t';
    if(!text.includes(marker))throw Error('Current-position RPnL fallback changed');
    replacements.push({start:n.init.start,end:n.init.end,text:text.replace('(e,c)=>','(e,c,schizoNative=false)=>').replace(marker,'const amount=!a&&l?e.realizedPnl:t;return schizoNative?amount:'+bybit+'(e)?(schizoPnlCache?.(e)??NaN):('+value+'(e,amount).usd??NaN)')});
   }
   if(n.type==='CallExpression'&&n.callee.property?.name==='s'&&n.arguments[0]?.type==='ArrayExpression'){
    const a=n.arguments[0].elements,i=a.findIndex(v=>v?.value==='RealizedPnlColumn');if(i>=0)replacements.push({start:a[i+2].start,end:a[i+2].end,text:'e=>{let privacy=(0,l.usePrivacyMode)(),position=e.position;if(!position.account)return null;if('+bybit+'(position))return(0,c.jsx)(schizoReact.Suspense,{fallback:(0,c.jsx)("span",{className:"num",title:"Loading trading P&L",children:"—"}),children:(0,c.jsx)(SchizoBybitOpenPnl,{React:schizoReact,ColoredNumber:a.ColoredNumber,position,privacy})});let history=(0,i.getHistoricalPosition)(position.account,position.symbol,position.side);if(r(position,history))return(0,c.jsx)("span",{className:"num",children:"—"});let native=n(position,history,true),pnl='+value+'(position,native);return(0,c.jsx)(a.ColoredNumber,{value:pnl.usd??native,children:'+render+'(c.jsx,position,native,privacy,false,'+value+')});}'});
   }
  });if(replacements.length!==2)throw Error('Open RPnL currency component changed');for(const edit of replacements.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 }
 if(name==='0zdfv25th8u7t.js'){
  once('let e,i=(0,em.getHistoricalPosition)(o.account,o.symbol,o.side);if((0,J.isRealizedPnlAbsent)(o,i))e="—";else{let t=(0,J.getDisplayRealizedPnl)(o,i),n=Math.abs(t);e=(0,x.formatValue)(h(`${t}`),"USD",!0,n>0&&n<1?4:2)}n=(0,t.jsxs)("div",{className:ek.default.twoRowsSecondary,children:[(0,t.jsx)("span",{className:ek.default.twoRowsSecondaryLabel,children:g("trade.realizedPnlPrefix")}),(0,t.jsx)("span",{className:"num",children:e})]})','n=(0,t.jsxs)("div",{className:ek.default.twoRowsSecondary,children:[(0,t.jsx)("span",{className:ek.default.twoRowsSecondaryLabel,children:g("trade.realizedPnlPrefix")}),(0,t.jsx)(J.RealizedPnlColumn,{position:o})]})');
  once('return n-(0,J.getDisplayRealizedPnl)(t,i)','const r=(0,J.getDisplayRealizedPnl)(t,i);return ((Number.isFinite(n)?n:-Infinity)-(Number.isFinite(r)?r:-Infinity))||0');
  once('else n=(0,x.formatValue)(m(`${e}`));','else n='+render+'(t.jsx,o,e,m,true,'+value+');');
  once('sorter:(e,t)=>e.unrealizedPnl-t.unrealizedPnl},{title:a("trade.closed-time")','sorter:(e,t)=>{const usd=row=>'+value+'(row,row.realizedPnl,true).usd;return(usd(e)??-Infinity)-(usd(t)??-Infinity)}},{title:a("trade.closed-time")');
 }
 return source;
}
