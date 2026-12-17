import path from 'node:path';
import {parse} from '@babel/parser';
const walk=(n,visit)=>{if(!n||typeof n!=='object')return;visit(n);for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(x=>walk(x,visit));else if(v?.type)walk(v,visit);}};
const edit=(source,changes)=>{for(const c of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,c.start)+c.text+source.slice(c.end);return source;};
export function exchangeTile(React,p){
 const h=React.createElement,name=String(p.name).replace(/ (Demo|Testnet|Spot|Portfolio Margin)$/,''),tested=/^Bybit(?:\s|$)/i.test(name)||/^(?:Binance|Hyperliquid|Lighter)$/i.test(String(p.name));
 return h('span',{className:'schizo-exchange-tile','data-exchange-tested':String(tested)},h('span',{className:'schizo-exchange-mark'},p.iconSrc?h('img',{src:p.iconSrc,alt:'',width:28,height:28}):h('span',null,name.slice(0,1))),h('span',{className:'schizo-exchange-name'},h('strong',null,name),h('span',{className:'schizo-exchange-markets'},...(p.marketTypes??[]).map(type=>h('span',{key:type},type))),h('small',null,tested?'Connect account':'In development')),h('svg',{viewBox:'0 0 24 24',width:14,height:14,fill:'none',stroke:'currentColor',strokeWidth:1.5,'aria-hidden':true},h('path',{d:'m9 5 7 7-7 7'})));
}
export function combinedHoldings(stores,active,exchangeName){
 const groups=[];for(const [account,store]of Object.entries(stores??{})){if(!store?.balance||!active(account))continue;const balance=store.balance,raw=new Map((Array.isArray(balance.info?.coin)?balance.info.coin:[]).map(row=>[row.coin,row])),coins=balance.coins??{},currencies=balance.currencies??{};
  const assets=[...new Set([...raw.keys(),...Object.keys(coins),...Object.keys(currencies)])].map(symbol=>{const row=raw.get(symbol),value=row?.walletBalance??currencies[symbol]?.total??coins[symbol]?.amount,amount=value==null||value===''?NaN:Number(value),usdValue=row?.usdValue??coins[symbol]?.notional;return{symbol,amount,usd:usdValue==null||usdValue===''?null:Number(usdValue)};}).filter(row=>Number.isFinite(row.amount)&&row.amount!==0).sort((a,b)=>Math.abs(b.usd??0)-Math.abs(a.usd??0)||a.symbol.localeCompare(b.symbol));
  groups.push({account,exchange:exchangeName(account),assets});
 }return groups;
}
export function combinedHoldingsView(React,groups,format){
 const h=React.createElement,number=value=>new Intl.NumberFormat('en',{maximumFractionDigits:8}).format(value),title=key=>({bybit:'Bybit',bybitdemo:'Bybit Demo',bybitinverse:'Bybit',binance:'Binance',binancepm:'Binance Portfolio Margin',binancespot:'Binance Spot',hyperliquid:'Hyperliquid',lighter:'Lighter'})[key]??key;
 return h('details',{className:'schizo-combined-holdings'},h('summary',null,h('span',null,'Wallet holdings'),h('small',null,groups.length+' connections'),h('svg',{width:14,height:14,viewBox:'0 0 20 20',fill:'none',stroke:'currentColor','aria-hidden':true},h('path',{d:'m6 8 4 4 4-4'}))),...groups.map(group=>h('section',{key:group.account},h('header',null,h('strong',null,title(group.exchange)),h('span',null,group.account)),group.assets.length?group.assets.map(asset=>h('div',{key:asset.symbol,className:'schizo-combined-holding','data-liability':asset.amount<0},h('span',null,asset.symbol,asset.amount<0?h('small',null,'Liability'):null),h('strong',null,format(number(asset.amount),asset.symbol)))):h('p',null,'No non-zero wallet balances reported.'))));
}
export function marginPanel(React,rows,rest,balance,spot,format=(value,unit)=>value+(unit?' '+unit:''),holdingsView){
 if(spot){
  const h=React.createElement,coins=balance.coins??{},currencies=balance.currencies??{},raw=new Map((Array.isArray(balance.info?.coin)?balance.info.coin:[]).map(row=>[row.coin,row]));
  const assets=[...new Set([...Object.keys(coins),...Object.keys(currencies),...raw.keys()])].map(symbol=>{const info=raw.get(symbol),amount=Number(info?.walletBalance??currencies[symbol]?.total??coins[symbol]?.amount),usd=Number(info?.usdValue??coins[symbol]?.notional);return {symbol,amount,usd};}).filter(row=>Number.isFinite(row.amount)&&Math.abs(row.amount)>1e-12).sort((a,b)=>Math.abs(b.usd||0)-Math.abs(a.usd||0)||a.symbol.localeCompare(b.symbol));
  const hasDebt=assets.some(row=>row.amount<0),derivatives=balance.bybitDerivatives,fmt=value=>new Intl.NumberFormat('en-US',{maximumFractionDigits:8}).format(value),money=value=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(value);
  return h('div',{className:'schizo-margin-panel schizo-spot-wallet'},
   h('div',{className:'schizo-spot-wallet-heading'},h('strong',null,'Spot wallet'),h('span',null,'No borrowing')),
   h('div',{className:'schizo-spot-wallet-value'},h('span',null,'Wallet value'),h('strong',null,rows[0]?.value),h('small',null,derivatives?'Shared with Futures':'Assets in this account')),
   h('div',{className:'schizo-margin-balances'},...rows.slice(1,4).map(row=>h('div',{key:row.id,className:'schizo-margin-stat'},h('span',null,row.type),h('strong',null,row.value)))),
   h('div',{className:'schizo-spot-wallet-market'},rest(rows.slice(4,5))),
   h('section',{className:'schizo-spot-wallet-holdings','aria-label':'Wallet holdings'},h('div',{className:'schizo-spot-wallet-columns'},h('strong',null,'Holdings'),h('span',null,'Balance')),
    assets.length?assets.map(row=>h('div',{key:row.symbol,className:'schizo-spot-wallet-asset','data-liability':row.amount<0},h('div',null,h('strong',null,row.symbol),row.amount<0?h('small',null,'Liability'):null),h('div',null,h('strong',null,format(fmt(row.amount),row.symbol)),Number.isFinite(row.usd)?h('small',null,format(row.usd.toFixed(2),'USD')):null))):h('p',{className:'schizo-spot-wallet-empty'},'No wallet holdings to display.')),
   hasDebt?h('p',{className:'schizo-spot-wallet-debt'},'This wallet includes a liability. Schizo does not create Spot borrowing; existing account liabilities still affect equity and available funds.'):null,
   derivatives?h('details',{className:'schizo-spot-wallet-context'},h('summary',null,'Shared wallet and Futures'),h('p',null,'Daily Risk includes this account’s wallet equity and unrealized P&L. Futures exposure is shown below.'),h('div',null,...['linear','inverse'].map(key=>h('div',{key},h('span',null,key==='linear'?'Linear exposure':'Inverse exposure'),h('strong',null,format(derivatives[key].notional.toFixed(2),'USD')),h('small',null,derivatives[key].positions+' open · ',format(derivatives[key].upnl.toFixed(2),'USD'),' P&L'))))):null);
 }
 const h=React.createElement,count=spot?4:7,primary=rows.slice(0,spot?1:2),secondary=rows.slice(spot?1:2,spot?4:5),exposure=spot?[]:rows.slice(5,7),denominator=Number(balance.free)+Number(balance.used),ratio=Number.isFinite(denominator)&&denominator>0?Math.max(0,Math.min(100,Number(balance.used)/denominator*100)):null;
 const cell=(row,cls='')=>{let value=row.value;const parts=value?.props?.children;if(cls.includes('is-pnl')&&Array.isArray(parts)&&React.cloneElement)value=React.cloneElement(value,{children:parts.map((part,i)=>h('span',{key:i,className:typeof part==='string'&&part.trim().startsWith('(')?'schizo-margin-percent':'schizo-margin-amount'},part))});return h('div',{key:row.id,className:'schizo-margin-stat '+cls},h('span',null,row.type),h('strong',null,value));};
 const derivatives=balance.bybitDerivatives,money=value=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(value);
 const categories=derivatives?h('section',{className:'schizo-margin-categories','aria-label':'Bybit derivatives exposure'},h('div',{className:'schizo-margin-wallet-label'},h('strong',null,'One unified wallet'),h('span',null,derivatives.mode==='isolated'?'Isolated margin':'Shared collateral')),h('div',null,...['linear','inverse'].map(category=>{const data=derivatives[category];return h('div',{key:category},h('span',null,category==='linear'?'Linear':'Inverse'),h('strong',null,money(data.notional)),h('small',null,data.positions+' open · '+money(data.upnl)+' P&L'));}))):null;
 return h('div',{className:'schizo-margin-panel'},h('div',{className:'schizo-margin-hero'},...primary.map((r,i)=>cell(r,'is-primary'+(!spot&&i===1?' is-pnl':'')))),h('div',{className:'schizo-margin-balances'},...secondary.map(r=>cell(r))),!spot?h('div',{className:'schizo-margin-utilization'},h('div',null,h('span',null,'Margin utilization'),h('strong',null,ratio===null?'—':ratio.toFixed(1)+'%')),h('div',{role:'meter','aria-label':'Margin utilization','aria-valuemin':0,'aria-valuemax':100,...ratio===null?{}:{'aria-valuenow':ratio},className:'schizo-margin-track'},h('i',{style:{width:(ratio??0)+'%'}}))):null,categories,exposure.length?h('div',{className:'schizo-margin-exposure'},...exposure.map(r=>cell(r))):null,h('div',{className:'schizo-margin-details'},rest(rows.slice(count))),balance.holdings&&holdingsView?holdingsView(balance.holdings):null);
}
export function patchAccountPanels(source,filename){
 const name=path.basename(filename);if(!['1h4j5r5nc5nxu.js','2j_04j4cdt05m.js'].includes(name))return source;
 const ast=parse(source),changes=[];let tiles=0,chooser=0,margin=0;
 walk(ast,n=>{
  if(name==='1h4j5r5nc5nxu.js'){
   if(n.type==='VariableDeclarator'&&n.id?.name==='B'&&source.slice(n.init.start,n.init.end).includes('exchangeFullLogo')){tiles++;changes.push({start:n.init.start,end:n.init.end,text:'p=>('+exchangeTile.toString()+')(r,p)'});}
   if(n.type==='ObjectProperty'&&n.key?.name==='className'&&source.slice(n.value.start,n.value.end)==='I.default.container'){chooser++;changes.push({start:n.value.start,end:n.value.end,text:'I.default.container+" schizo-exchange-chooser"+(globalThis.__schizoTerminalDeveloperFeatures?.unfinishedExchangePreview===true?" schizo-exchange-preview":"")'});}
  }else if(n.type==='ReturnStatement'&&n.argument?.type==='CallExpression'&&source.slice(n.argument.start,n.argument.end)==='(0,t.jsx)(j.SimpleTable,{columns:ea,hideHeader:!0,dataSource:eT})'){
   margin++;changes.push({start:n.argument.start,end:n.argument.end,text:'('+marginPanel.toString()+')(a,eT,rows=>(0,t.jsx)(j.SimpleTable,{columns:ea,hideHeader:!0,dataSource:rows}),C,!!r?.isSpot,W,groups=>('+combinedHoldingsView.toString()+')(a,groups,W))'});
  }
 });
 if(name==='1h4j5r5nc5nxu.js'&&(tiles!==1||chooser!==1)||name==='2j_04j4cdt05m.js'&&margin!==1)throw Error('Account panel fingerprint changed: '+JSON.stringify({name,tiles,chooser,margin}));
 source=edit(source,changes);
 if(name==='2j_04j4cdt05m.js'){
  const replace=(a,b)=>{if(source.split(a).length!==2)throw Error('Combined holdings fingerprint changed');source=source.replace(a,b);};
  replace('return n})(x,n,r),1,','n.holdings=('+combinedHoldings.toString()+')(L.exchangeAccountController.getActiveStores(),U.accountIsActive,name=>L.exchangeAccountController.getExchange(name)?.name??name);return n})(x,n,r),.5,');
  replace('ef=ev(C),','ef=e?ev(C):[],');
 }
 return source;
}
