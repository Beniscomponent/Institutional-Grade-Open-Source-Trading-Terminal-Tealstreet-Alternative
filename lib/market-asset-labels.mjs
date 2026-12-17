import path from 'node:path';

export function renderMarketsVisibilityButton(jsx,jsxs,hidden,setHidden){
  return jsxs('button',{type:'button',className:'schizo-markets-visibility','data-tickers-hidden':String(hidden),onClick:()=>setHidden(!hidden),
    title:hidden?'Show the market list':'Hide the market list in this module',
    children:[jsx('svg',{viewBox:'0 0 16 16',width:13,height:13,fill:'none',stroke:'currentColor',strokeWidth:1.3,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true,
      children:jsx('path',{d:hidden?'M1.5 8s2.2-4 6.5-4 6.5 4 6.5 4-2.2 4-6.5 4-6.5-4-6.5-4Zm8.1 0a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 0 1 3.2 0Z':'M2 2l12 12M4.8 4.8A6.9 6.9 0 0 1 8 4c4.3 0 6.5 4 6.5 4a9 9 0 0 1-2.1 2.5m-2.7 1.2c-.5.2-1.1.3-1.7.3-4.3 0-6.5-4-6.5-4a9 9 0 0 1 1.8-2.2'})}),jsx('span',{children:hidden?'Show tickers':'Hide tickers'})]});
}

import {marketAssetClass,labels} from "../public/market-classes.mjs";
export {marketAssetClass};

export function marketAssetBadge(jsx, market, exchange, classify) {
  const category = classify(market, exchange);
  if (!category) return jsx('span', {className:'schizo-asset-unknown', title:'Asset class unavailable', children:'—'});
  return jsx('span', {className:'schizo-asset-badge', 'data-asset-class':category, children:category});
}

function marketsTableSettings(tables){
  const current=tables.screener;
  const validSort=current?.column&&current.column!=='tps';
  let columnOrder=current?.columnOrder;
  const hasSavedOrder=Array.isArray(columnOrder)&&columnOrder.length>0;
  const insertAsset=hasSavedOrder&&!columnOrder.includes('assetClass');
  if(validSort&&!insertAsset)return tables;
  if(insertAsset){
    const symbolIndex=columnOrder.indexOf('symbol');
    columnOrder=symbolIndex<0?['symbol','assetClass',...columnOrder]:
      [...columnOrder.slice(0,symbolIndex+1),'assetClass',...columnOrder.slice(symbolIndex+1)];
  }
  return {...tables,screener:{...current,...(!validSort?{column:'percentage',asc:false}:{}),columnOrder}};
}

export function patchMarketAssetLabels(source, filename) {
  const name = path.basename(filename);
  const once = (from, to) => {
    if (source.split(from).length !== 2) throw Error('Market asset label anchor changed: ' + name + ' / ' + from);
    source = source.replace(from, to);
  };
  if (name === '1jmy3_k45r_kw.js' || name === '30qjbv4ztilmy.js') {
    const row = name === '1jmy3_k45r_kw.js' ? 'e' : 't';
    const marker = `symbol:${row}.symbol,base:${row === 'e' ? 'n' : 'd'},quote:l,active:"TRADING"===${row}.status`;
    once(marker, `${marker},info:{underlyingType:${row}.underlyingType,contractType:${row}.contractType}`);
  }
  const badge = `(()=>{const known=${JSON.stringify(labels)},classify=${marketAssetClass.toString()},badge=${marketAssetBadge.toString()};return (jsx,market,exchange)=>badge(jsx,market,exchange,(m,e)=>classify(m,e,known));})()`;
  if (name === '0_657xkcjlgl4.js') {
    once('let schizoShort=', `const schizoAssetBadge=(0,r.useMemo)(()=>${badge},[]);let schizoShort=`);
    once('children:V.map(eS)', 'children:[eS(V[0]),(0,t.jsx)("span",{className:"schizo-picker-asset-heading",children:"Asset class"}),...V.slice(1).map(eS)]');
    once('key:"percentage",label:"24h Change",defaultOrder:', 'key:"percentage",label:"24h Change",className:B.default.changeCell,defaultOrder:');
    once('className:B.default.tokenCell,children:', 'className:B.default.tokenCell,"data-market-kind":r.market.isSpot?"spot":"derivative","data-spot-in-name":r.market.isSpot&&/\\bspot$/i.test(i),children:');
    once('children:s})]}),(0,t.jsx)("div",{className:`${B.default.numericCell} num`,children:(0,O.formatLastPriceValue)', 'children:s})]}),(0,t.jsx)("div",{className:"schizo-picker-asset",children:schizoAssetBadge(t.jsx,r.market,r.exchange)}),(0,t.jsx)("div",{className:`${B.default.numericCell} num`,children:(0,O.formatLastPriceValue)');
    once('[e_,ec,ef.length,ey,ed,schizoShort]', '[e_,ec,ef.length,ey,ed,schizoShort,schizoAssetBadge]');
    once('computeItemKey:(e,t)=>t.key,itemContent:eT,style:{height:"100%"}', 'computeItemKey:(e,t)=>t.key,itemContent:eT,className:"schizo-picker-scroller",style:{height:"100%"}');
  }
  if (name === '09fi8b47cjm_-.js') {
    once('tX=(0,i.memo)(()=>{let e=(0,tH.useDevMode)(),t=', 'schizoMarketsHeader=({tabId})=>{const [hidden,setHidden]=(0,C.useTabStateField)(tabId,"hideMarketTickers");return(0,n.jsxs)("div",{className:t0.default.headerRow+" schizo-markets-actions",children:['
      +'('+renderMarketsVisibilityButton.toString()+')(n.jsx,n.jsxs,hidden===!0,setHidden),hidden!==!0&&(0,n.jsx)(k,{tabId,multi:!0}),hidden!==!0&&(0,n.jsx)(aN,{})]})},tX=(0,i.memo)(({tabId})=>{let e=(0,tH.useDevMode)(),[hideSpot,setHideSpot]=(0,C.useTabStateField)(tabId,"hideSpotMarkets"),t=');
    const expiry = '{label:"trade.hideExpiringFutures",children:(0,n.jsx)(z.Switch,{size:"small",atom:c.screenerHideExpiringFuturesAtom})}';
    once(expiry, expiry+',{"label":"Hide Spot",children:(0,n.jsx)(z.Switch,{size:"small",checked:!!hideSpot,onChange:checked=>setHideSpot(checked),"aria-label":"Hide Spot"})}');
    once('}]:[]],[e]);return(0,n.jsx)(E.default,{settings:t,hideDivider:!0})});tX.displayName=', '}]:[]],[e,hideSpot,setHideSpot]);return(0,n.jsx)(E.default,{settings:t,hideDivider:!0})});tX.displayName=');
    once('settings:(0,n.jsx)(tJ,{ariaLabel:"Screener settings",content:(0,n.jsx)(tX,{})})', 'settings:e=>(0,n.jsx)(tJ,{ariaLabel:"Screener settings",content:(0,n.jsx)(tX,{tabId:e})})');
    once('extra:e=>(0,n.jsxs)("div",{className:t0.default.headerRow,children:[(0,n.jsx)(k,{tabId:e,multi:!0}),(0,n.jsx)(aN,{})]})',
      'extra:e=>(0,n.jsx)(schizoMarketsHeader,{tabId:e})');
  }
  if (name === '1g_5ldqdq8pl1.js') {
    once('Q=(0,a.memo)(({symbol:', `schizoAssetBadge=${badge},Q=(0,a.memo)(({symbol:`);
    once('Z(e=>{let t=e.screener;return t?.column&&t.column!=="tps"?e:{...e,screener:{column:"percentage",asc:!1,hiddenColumns:t?.hiddenColumns,columnOrder:t?.columnOrder,columnWidths:t?.columnWidths}}})','Z('+marketsTableSettings.toString()+')');
    once('{title:y("trade.percentage"),dataIndex:"percentage",key:"percentage"', '{title:"Asset class",dataIndex:"symbol",key:"assetClass",defaultWidth:86,unhidable:!0,render:(_symbol,row)=>schizoAssetBadge(t.jsx,row.market,row.exchange)},{title:y("trade.percentage"),dataIndex:"percentage",key:"percentage"');
    once('accounts:h,showAnon:x,...p', 'accounts:h,showAnon:x,hideSpotMarkets:schizoHideSpot,...p');
    once('columns:er,dataSource:G,resizableColumns:', 'columns:er,dataSource:schizoSpotRows,resizableColumns:');
    once('[en,eo]=(0,r.useAtom)(s.visibleColumnsScreenerAtom);', '[en,eo]=(0,r.useAtom)(s.visibleColumnsScreenerAtom),schizoSpotRows=(0,a.useMemo)(()=>schizoHideSpot?G.filter(row=>!row.market?.isSpot):G,[G,schizoHideSpot]);');
    once('e.searchKey!==t.searchKey||e.onlyPinned', 'e.hideSpotMarkets!==t.hideSpotMarkets||e.searchKey!==t.searchKey||e.onlyPinned');
    once('activeAccounts:l,exchangesLoadedKey:i,height:s,width:d', 'activeAccounts:l,exchangesLoadedKey:i,height:s,width:d,spotFilter:schizoSpot');
    once('activeAccounts:r,exchangesLoadedKey:n})', 'activeAccounts:r,exchangesLoadedKey:n,spotFilter:schizoSpot})');
    once('accounts:m,exchangesLoadedKey:i})},{label:', 'accounts:m,exchangesLoadedKey:i,hideSpotMarkets:schizoSpot[0]})},{label:');
    once('accounts:m,exchangesLoadedKey:i})}];', 'accounts:m,exchangesLoadedKey:i,hideSpotMarkets:schizoSpot[0]})}];');
    once('accounts:o,exchangesLoadedKey:n})', 'accounts:o,exchangesLoadedKey:n,hideSpotMarkets:schizoSpot[0]})');
    once('[p]=(0,y.useTabStateField)(e,"activeAccounts"),f=', '[p]=(0,y.useTabStateField)(e,"activeAccounts"),schizoSpot=(0,y.useTabStateField)(e,"hideSpotMarkets"),f=');
    once('exchangesLoadedKey:g,height:o,width:c}', 'exchangesLoadedKey:g,height:o,width:c,spotFilter:schizoSpot}');
    once('activeAccounts:p,exchangesLoadedKey:g}', 'activeAccounts:p,exchangesLoadedKey:g,spotFilter:schizoSpot}');
    once('ea.displayName="ScreenerComponent",e.s(["ScreenerModule",0,ea],463968)',
      'ea.displayName="ScreenerComponent";const schizoMarkets=(0,a.memo)(props=>{const [hidden]=(0,y.useTabStateField)(props.tabId,"hideMarketTickers");return hidden===!0?(0,t.jsx)("div",{className:"schizo-markets-hidden",children:(0,t.jsx)("span",{role:"status",children:"Tickers hidden"})}):(0,t.jsx)(ea,props)});e.s(["ScreenerModule",0,schizoMarkets],463968)');
  }
  return source;
}
