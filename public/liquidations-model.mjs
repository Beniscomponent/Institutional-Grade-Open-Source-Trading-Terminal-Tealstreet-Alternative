import {tradeMarkets,tradeSymbol,tradeBase,normalizeTradeConfig} from './trades-model.mjs';

const source=(id,extra={})=>({...tradeMarkets.find(m=>m.id===id),...extra});

export const liquidationMarkets=[

 source('binance-perp',{venue:'Binance',quote:'USDT / USDC',note:'Latest liquidation per symbol per second; not a complete liquidation history.'}),

 source('binance-inverse',{url:'wss://fstream.binance.com/market/ws',note:'Coin perpetuals. Latest liquidation per symbol per second.'}),

 source('bybit-perp',{note:'All-liquidation feed. Price is the bankruptcy price, not an execution price.'}),

 source('bybit-perp',{id:'bybit-usdc',quote:'USDC',suffix:'PERP',note:'All-liquidation feed. Bankruptcy prices.'}),

 source('bybit-inverse',{note:'Coin perpetuals. Contract quantities are USD; bankruptcy prices.'}),

 source('lighter-perp',{note:'Only liquidation-tagged public trades; excludes ordinary trades and ADL.'}),

 source('deribit-perp',{note:'Public trades tagged as maker and/or taker liquidations.'}),

 source('deribit-inverse',{note:'Coin perpetual liquidation-tagged public trades. Amount is USD.'}),

 source('extended-perp',{note:'Only LIQUIDATION-tagged public trades; excludes TRADE and ADL.'}),
 source('bitfinex-perp',{kind:'Margin / perps',quote:'USD / USDT',note:'Public executed liquidations for USD margin and USDT perpetuals; excludes initial trigger notices.'}),
 source('okx-perp',{note:'Published liquidation snapshots are partial; price is the liquidation mark price.'})

];

export const liquidationDefaults={markets:['binance-perp','bybit-perp','lighter-perp'],minimum:0,units:'usd',round:true,buy:'#32c6a0',sell:'#ed5c7b',sound:false,audioMinimum:10000,levels:[50000,100000,500000,2500000],asset:'BTC'};

export function normalizeLiquidationConfig(value={}){const config=normalizeTradeConfig({...liquidationDefaults,...value});config.markets=[...new Set((Array.isArray(value?.markets)?value.markets:liquidationDefaults.markets).filter(id=>liquidationMarkets.some(m=>m.id===id)))];if(Array.isArray(value?.levels)&&(value.levels.length!==4||!value.levels.every((n,i)=>Number(n)>0&&Number.isFinite(Number(n))&&(!i||Number(n)>Number(value.levels[i-1])))))config.levels=[...liquidationDefaults.levels];config.asset=tradeBase(value?.asset??'BTC');return config;}

export function liquidationSubscription(m,base){

 const symbol=tradeSymbol(m,base);

 if(m.protocol==='extended')return null;
 if(m.protocol==='bitfinex')return{event:'subscribe',channel:'status',key:'liq:global'};
 if(m.protocol==='binance')return{method:'SUBSCRIBE',params:['!forceOrder@arr'],id:1};

 if(m.protocol==='bybit')return{op:'subscribe',args:['allLiquidation.'+symbol]};

 if(m.protocol==='lighter')return{type:'subscribe',channel:'trade/'+m.marketIndex};

 if(m.protocol==='deribit')return{jsonrpc:'2.0',method:'public/subscribe',id:1,params:{channels:['trades.'+symbol+'.100ms']}};

 if(m.protocol==='okx')return{op:'subscribe',args:[{channel:'liquidation-orders',instType:'SWAP'}]};

 throw Error('Liquidation source unavailable');

}

export function liquidationAcknowledged(m,base,p){if(m.protocol==='bitfinex'&&p.event==='subscribed'&&p.channel==='status'&&p.key==='liq:global'){m.channelId=p.chanId;return true;}return m.protocol==='bybit'?p.op==='subscribe'&&p.success===true:m.protocol==='binance'?p.id===1&&p.result===null:m.protocol==='lighter'?p.type==='subscribed/trade'&&p.channel==='trade:'+m.marketIndex:m.protocol==='okx'?p.event==='subscribe'&&p.arg?.channel==='liquidation-orders':m.protocol==='deribit'?p.id===1&&p.result?.includes('trades.'+tradeSymbol(m,base)+'.100ms'):false;}

export function decodeLiquidations(m,base,p,receivedAt=Date.now()){

 base=tradeBase(base);const symbol=tradeSymbol(m,base),raw=p?.data??p;let rows=[];

 if(m.protocol==='bybit'&&p.topic==='allLiquidation.'+symbol)rows=(Array.isArray(raw)?raw:[]).filter(t=>t.s===symbol).map((t,i)=>({price:t.p,size:t.v,time:t.T,side:t.S==='Buy'?'sell':t.S==='Sell'?'buy':null,id:[p.ts??t.T,i,t.T,t.S,t.p,t.v].join(':'),priceType:'Bankruptcy price'}));

 if(m.protocol==='binance'&&raw?.e==='forceOrder'){

  const o=raw.o,s=o?.s;if(o&&s&&(m.inverse?s===symbol:[base+'USDT',base+'USDC'].includes(s))&&(!o.st||Number(o.st)===(m.inverse?2:1))){const filled=Number(o.z);if(filled>0)rows=[{price:Number(o.ap)>0?o.ap:o.p,size:filled,time:o.T,side:o.S==='BUY'?'buy':o.S==='SELL'?'sell':null,id:[s,o.T,o.S,o.z,o.ap].join(':'),symbol:s,quote:s.endsWith('USDC')?'USDC':s.endsWith('USDT')?'USDT':'USD',priceType:'Average fill price · sampled stream'}];}

 }

 if(m.protocol==='lighter'&&p.channel==='trade:'+m.marketIndex)rows=[...(p.trades??[]),...(p.liquidation_trades??[])].filter(t=>t.type==='liquidation'&&Number(t.market_id)===m.marketIndex).map(t=>({price:t.price,size:t.size,time:Number(t.timestamp)<1e12?Number(t.timestamp)*1000:t.timestamp,side:t.is_maker_ask===true?'buy':t.is_maker_ask===false?'sell':null,id:t.trade_id_str??t.trade_id,liquidated:'Liq.',priceType:'Liquidation trade price · liquidated position side unspecified'}));

 if(m.protocol==='deribit'&&p.params?.channel==='trades.'+symbol+'.100ms')rows=(p.params.data??[]).filter(t=>t.instrument_name===symbol&&['M','T','MT'].includes(t.liquidation)).map(t=>({price:t.price,size:t.amount,time:t.timestamp,side:t.liquidation==='MT'?'both':t.liquidation==='M'?(t.direction==='buy'?'sell':'buy'):t.direction,id:t.trade_id,priceType:'Liquidation trade price',liquidated:t.liquidation==='MT'?'Both':t.liquidation==='M'?(t.direction==='buy'?'Long':'Short'):(t.direction==='buy'?'Short':'Long')}));

 if(m.protocol==='extended'&&Array.isArray(raw))rows=raw.filter(t=>t.m===symbol&&t.tT==='LIQUIDATION').map(t=>({price:t.p,size:t.q,time:t.T,side:t.S==='BUY'?'buy':t.S==='SELL'?'sell':null,id:t.i,liquidated:'Liq.',priceType:'Liquidation trade price · liquidated account side unspecified'}));
 if(m.protocol==='bitfinex'&&Array.isArray(p)&&p[0]===m.channelId){const records=Array.isArray(p[1])?(p[1][0]==='pos'?[p[1]]:p[1]):[];rows=records.filter(t=>Array.isArray(t)&&t[0]==='pos'&&['t'+base+'USD',symbol].includes(t[4])&&Number(t[8])===1&&Number(t[11])>0).map(t=>({price:t[11],size:Math.abs(Number(t[5])),time:Math.floor(Number(t[2])),side:Number(t[5])>0?'sell':Number(t[5])<0?'buy':null,id:[t[1],t[2],t[4],t[5],t[11]].join(':'),symbol:t[4],quote:t[4]===symbol?'USDT':'USD',priceType:Number(t[9])===1?'Liquidation execution price':'System acquisition price'}));}

 if(m.protocol==='okx'&&p.arg?.channel==='liquidation-orders')rows=(p.data??[]).filter(t=>t.instId===symbol).flatMap(t=>(t.details??[]).map(t=>({price:t.bkPx,size:t.sz,time:t.ts,side:t.side,id:[t.ts,t.side,t.sz,t.bkPx].join(':'),priceType:'Liquidation mark price · partial stream'})));

 return rows.flatMap(t=>{const price=Number(t.price),size=Number(t.size),time=Number(t.time),id=String(t.id??'');if(!(price>0&&size>0&&time>0)||![price,size,time].every(Number.isFinite)||time>receivedAt+120000||!['buy','sell','both'].includes(t.side)||!id||typeof t.id==='number'&&!Number.isSafeInteger(t.id))return[];const quantity=size*(m.sizeMultiplier??1),quoteSize=m.inverse?quantity:quantity*price,baseSize=m.inverse?quantity/price:quantity;if(!Number.isFinite(quoteSize)||!Number.isFinite(baseSize))return[];return[{key:m.id+':'+(t.symbol??symbol)+':'+id,marketId:m.id,venue:m.venue,kind:m.kind,base,quote:t.quote??m.quote,symbol:t.symbol??symbol,price,baseSize,quoteSize,side:t.side,liquidated:t.liquidated??(t.side==='buy'?'Short':'Long'),priceType:t.priceType,time,receivedAt}];});

}
