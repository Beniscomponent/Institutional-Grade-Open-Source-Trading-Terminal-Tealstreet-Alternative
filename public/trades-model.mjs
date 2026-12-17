export const tradeMarkets=[
 {id:'binance-perp',venue:'Binance',short:'BN',kind:'Futures',quote:'USDT',protocol:'binance',url:'wss://fstream.binance.com/market/ws',suffix:'USDT'},
 {id:'binance-usdc',venue:'Binance',short:'BN',kind:'Futures',quote:'USDC',protocol:'binance',url:'wss://fstream.binance.com/market/ws',suffix:'USDC'},
 {id:'bybit-perp',venue:'Bybit',short:'BY',kind:'Futures',quote:'USDT',protocol:'bybit',url:'wss://stream.bybit.com/v5/public/linear',suffix:'USDT'},
 {id:'hyperliquid-perp',venue:'Hyperliquid',short:'HL',kind:'Futures',quote:'USD',protocol:'hyperliquid',url:'wss://api.hyperliquid.xyz/ws',suffix:''},
 {id:'bybit-inverse',venue:'Bybit',short:'BY',kind:'Coin perps',quote:'USD',protocol:'bybit',url:'wss://stream.bybit.com/v5/public/inverse',suffix:'USD',inverse:true},
 {id:'binance-spot',venue:'Binance',short:'BN',kind:'Spot',quote:'USDT',protocol:'binance',url:'wss://stream.binance.com:9443/ws',suffix:'USDT'},
 {id:'bybit-spot',venue:'Bybit',short:'BY',kind:'Spot',quote:'USDT',protocol:'bybit',url:'wss://stream.bybit.com/v5/public/spot',suffix:'USDT'},
 {id:'bitfinex-spot',venue:'Bitfinex',short:'BF',kind:'Spot',quote:'USD',protocol:'bitfinex',url:'wss://api-pub.bitfinex.com/ws/2',format:'bitfinex-spot'},
 {id:'coinbase-spot',venue:'Coinbase',short:'CB',kind:'Spot',quote:'USD',protocol:'coinbase',url:'wss://advanced-trade-ws.coinbase.com',format:'dash'},
 {id:'deribit-spot',venue:'Deribit',short:'DB',kind:'Spot',quote:'USDT',protocol:'deribit',url:'wss://www.deribit.com/ws/api/v2',prepare:'deribit-spot'},
 {id:'kraken-spot',venue:'Kraken',short:'KR',kind:'Spot',quote:'USD',protocol:'kraken',url:'wss://ws.kraken.com/v2',format:'slash'},
 {id:'okx-spot',venue:'OKX',short:'OK',kind:'Spot',quote:'USDT',protocol:'okx',url:'wss://ws.okx.com/ws/v5/public',format:'dash'},
 {id:'bitfinex-perp',venue:'Bitfinex',short:'BF',kind:'Futures',quote:'USDT',protocol:'bitfinex',url:'wss://api-pub.bitfinex.com/ws/2',format:'bitfinex-perp'},
 {id:'deribit-perp',venue:'Deribit',short:'DB',kind:'Futures',quote:'USDC',protocol:'deribit',url:'wss://www.deribit.com/ws/api/v2',prepare:'deribit-linear'},
 {id:'extended-perp',venue:'Extended',short:'EX',kind:'Futures',quote:'USD',protocol:'extended',url:'wss://api.starknet.extended.exchange',prepare:'extended'},
 {id:'hyperliquid-xyz',venue:'Hyperliquid · XYZ',short:'HX',kind:'Futures',quote:'USD',protocol:'hyperliquid',url:'wss://api.hyperliquid.xyz/ws',prepare:'hyperliquid-xyz',description:'The separate trade[XYZ] market catalogue on Hyperliquid. Native Hyperliquid BTC is in the Hyperliquid source.'},
 {id:'lighter-perp',venue:'Lighter',short:'LT',kind:'Futures',quote:'USD',protocol:'lighter',url:'wss://mainnet.zklighter.elliot.ai/stream?readonly=true',prepare:'lighter'},
 {id:'okx-perp',venue:'OKX',short:'OK',kind:'Futures',quote:'USDT',protocol:'okx',url:'wss://ws.okx.com/ws/v5/public',prepare:'okx-perp'},
 {id:'binance-inverse',venue:'Binance',short:'BN',kind:'Coin perps',quote:'USD',protocol:'binance',url:'wss://dstream.binance.com/ws',prepare:'binance-inverse',inverse:true},
 {id:'deribit-inverse',venue:'Deribit',short:'DB',kind:'Coin perps',quote:'USD',protocol:'deribit',url:'wss://www.deribit.com/ws/api/v2',prepare:'deribit-inverse',inverse:true}
];
export function tradeVenueLogo(id){
 if(id==='hyperliquid-xyz')return '/static/trade-venues/xyz.png';
 const venue=String(id).split('-')[0],extra={bitfinex:'bitfinex.ico',deribit:'deribit.png',extended:'extended.svg'};
 if(extra[venue])return '/static/trade-venues/'+extra[venue];
 const names={binance:'BINANCE',bybit:'BYBIT',hyperliquid:'HYPERLIQUID',coinbase:'COINBASE',kraken:'KRAKEN',okx:'OKEX',lighter:'LIGHTER'};
 return names[venue]?'/static/exchanges/logos/'+names[venue]+'/logo.svg':null;
}
export const defaultTradeConfig=Object.freeze({version:1,paused:false,markets:['binance-perp','bybit-perp','hyperliquid-perp'],minimum:0,units:'usd',round:true,buy:'#32c6a0',sell:'#ed5c7b',sound:false,audioMinimum:100000,levels:[100000,500000,1000000,5000000]});
const formats={compact:new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2}),small:new Intl.NumberFormat('en-US',{maximumSignificantDigits:3}),smallExact:new Intl.NumberFormat('en-US',{maximumSignificantDigits:10}),round:new Intl.NumberFormat('en-US',{maximumFractionDigits:2}),exact:new Intl.NumberFormat('en-US',{maximumFractionDigits:8})};
const formattedValues=new Map();
export function formatTradeValue(value,round=true){if(!Number.isFinite(value))return '—';const key=(round?'r:':'e:')+value,cached=formattedValues.get(key);if(cached!==undefined)return cached;const small=value!==0&&Math.abs(value)<1,result=(small?(round?formats.small:formats.smallExact):round?(Math.abs(value)>=1000?formats.compact:formats.round):formats.exact).format(value);formattedValues.set(key,result);if(formattedValues.size>2048)formattedValues.delete(formattedValues.keys().next().value);return result;}
const nonnegative=(value,fallback)=>Number.isFinite(Number(value))&&Number(value)>=0?Number(value):fallback;
export function tradeBase(symbol){let value=String(symbol??'BTC').toUpperCase().replace(/[-/_: ]/g,'');if(value.length>4)value=value.replace(/(?:USDT|USDC|USD)(?:PERP|SWAP)?$/,'').replace(/(?:PERP|SWAP)$/,'');if(value==='XBT')value='BTC';return /^[A-Z0-9]{1,20}$/.test(value)?value:'BTC';}
export function normalizeTradeConfig(value={}){
 if(!value||typeof value!=='object')value={};
 const markets=Array.isArray(value.markets)?[...new Set(value.markets.filter(id=>tradeMarkets.some(m=>m.id===id)))]:[...defaultTradeConfig.markets];
 const levels=Array.isArray(value.levels)&&value.levels.length===4?value.levels.map(Number):[...defaultTradeConfig.levels];
 const validLevels=levels.every((n,i)=>Number.isFinite(n)&&n>0&&(!i||n>levels[i-1]));
 const color=(v,fallback)=>/^#[0-9a-f]{6}$/i.test(v??'')?v:fallback;
 return {...defaultTradeConfig,paused:value.paused===true,markets,minimum:nonnegative(value.minimum,0),units:value.units==='coin'?'coin':'usd',round:value.round!==false,buy:color(value.buy,defaultTradeConfig.buy),sell:color(value.sell,defaultTradeConfig.sell),sound:value.sound===true,audioMinimum:nonnegative(value.audioMinimum,defaultTradeConfig.audioMinimum),levels:validLevels?levels:[...defaultTradeConfig.levels]};
}
export function tradeSymbol(market,base){base=tradeBase(base);if(market.symbol)return market.symbol;switch(market.format){case 'dash':return base+'-'+market.quote;case 'slash':return base+'/'+market.quote;case 'bitfinex-spot':return 't'+base+(base.length>3?':':'')+'USD';case 'bitfinex-perp':return 't'+base+'F0:USTF0';default:return base+(market.suffix??'');}}
export function tradeSubscription(market,base){
 const symbol=tradeSymbol(market,base);
 if(market.protocol==='binance')return {method:'SUBSCRIBE',params:[symbol.toLowerCase()+'@aggTrade'],id:1};
 if(market.protocol==='bybit')return {op:'subscribe',args:['publicTrade.'+symbol]};
 if(market.protocol==='hyperliquid')return {method:'subscribe',subscription:{type:'trades',coin:symbol}};
 if(market.protocol==='bitfinex')return {event:'subscribe',channel:'trades',symbol};
 if(market.protocol==='coinbase')return {type:'subscribe',channel:'market_trades',product_ids:[symbol]};
 if(market.protocol==='kraken')return {method:'subscribe',params:{channel:'trade',symbol:[symbol],snapshot:false},req_id:1};
 if(market.protocol==='deribit')return {jsonrpc:'2.0',id:1,method:'public/subscribe',params:{channels:['trades.'+symbol+'.100ms']}};
 if(market.protocol==='okx')return {op:'subscribe',args:[{channel:'trades',instId:symbol}]};
 if(market.protocol==='lighter')return {type:'subscribe',channel:'trade/'+market.marketIndex};
 if(market.protocol==='extended')return null;
 throw Error('Unsupported public trade protocol');
}
export function decodeTrades(market,base,packet,receivedAt=Date.now()){
 const symbol=tradeSymbol(market,base),raw=packet?.data??packet;
 let rows=[];
 if(market.protocol==='binance'&&raw?.e==='aggTrade'&&raw.s===symbol)rows=[{price:raw.p,size:raw.q,side:raw.m===false?'buy':raw.m===true?'sell':null,time:raw.T,id:raw.a,aggregated:true}];
 if(market.protocol==='bybit'&&packet?.topic==='publicTrade.'+symbol&&Array.isArray(raw))rows=raw.filter(t=>t.s===symbol).map(t=>({price:t.p,size:t.v,side:t.S==='Buy'?'buy':t.S==='Sell'?'sell':null,time:t.T,id:t.i,block:t.BT===true}));
 if(market.protocol==='hyperliquid'&&packet?.channel==='trades'&&Array.isArray(raw))rows=raw.filter(t=>t.coin===symbol).map(t=>({price:t.px,size:t.sz,side:t.side==='B'?'buy':t.side==='A'?'sell':null,time:t.time,id:t.tid??t.hash,aggregated:false}));
 if(market.protocol==='bitfinex'&&Array.isArray(packet)&&packet[0]===market.channelId){const trades=Array.isArray(packet[1])?packet[1]:['te','tu'].includes(packet[1])?[packet[2]]:[];rows=trades.filter(t=>Array.isArray(t)&&t.length>=4).map(t=>({price:t[3],size:Math.abs(Number(t[2])),side:Number(t[2])>0?'buy':Number(t[2])<0?'sell':null,time:t[1],id:t[0]}));}
 // Coinbase explicitly publishes maker side; invert it to the tape's taker side.
 if(market.protocol==='coinbase'&&packet?.channel==='market_trades')rows=(packet.events??[]).flatMap(e=>e.trades??[]).filter(t=>t.product_id===symbol).map(t=>({price:t.price,size:t.size,side:t.side==='BUY'?'sell':t.side==='SELL'?'buy':null,time:Date.parse(t.time),id:t.trade_id}));
 if(market.protocol==='kraken'&&packet?.channel==='trade'&&Array.isArray(raw))rows=raw.filter(t=>t.symbol===symbol).map(t=>({price:t.price,size:t.qty,side:['buy','sell'].includes(t.side)?t.side:null,time:Date.parse(t.timestamp),id:t.trade_id}));
 if(market.protocol==='deribit'&&packet?.method==='subscription'&&packet.params?.channel==='trades.'+symbol+'.100ms')rows=(packet.params.data??[]).filter(t=>t.instrument_name===symbol).map(t=>({price:t.price,size:t.amount,side:['buy','sell'].includes(t.direction)?t.direction:null,time:t.timestamp,id:t.trade_id}));
 if(market.protocol==='okx'&&packet?.arg?.channel==='trades'&&packet.arg.instId===symbol&&Array.isArray(raw))rows=raw.filter(t=>t.instId===symbol).map(t=>({price:t.px,size:t.sz,side:['buy','sell'].includes(t.side)?t.side:null,time:t.ts,id:t.tradeId,aggregated:true}));
 if(market.protocol==='extended'&&Array.isArray(raw))rows=raw.filter(t=>t.m===symbol).map(t=>({price:t.p,size:t.q,side:t.S==='BUY'?'buy':t.S==='SELL'?'sell':null,time:t.T,id:t.i}));
 if(market.protocol==='lighter'&&packet?.channel==='trade:'+market.marketIndex)rows=[...(packet.trades??[]),...(packet.liquidation_trades??[])].filter(t=>Number(t.market_id)===market.marketIndex).map(t=>({price:t.price,size:t.size,side:t.is_maker_ask===true?'buy':t.is_maker_ask===false?'sell':null,time:Number(t.timestamp)<1e12?Number(t.timestamp)*1000:t.timestamp,id:t.trade_id_str??t.trade_id}));
 return rows.flatMap(t=>{
  const price=Number(t.price),size=Number(t.size),time=Number(t.time),id=String(t.id??'');
  if(!t.side||!(price>0&&size>0)||![price,size,time].every(Number.isFinite)||time<1||time>receivedAt+120000||!id||typeof t.id==='number'&&!Number.isSafeInteger(t.id))return [];
  const quantity=size*(market.sizeMultiplier??1),quoteSize=market.inverse?quantity:quantity*price,baseSize=market.inverse?quantity/price:quantity;
  if(!Number.isFinite(quoteSize)||!Number.isFinite(baseSize))return [];
  return [{key:market.id+':'+symbol+':'+id,id,marketId:market.id,venue:market.venue,short:market.short,kind:market.kind,base:tradeBase(base),quote:market.quote,symbol,price,baseSize,quoteSize,side:t.side,time,receivedAt,aggregated:t.aggregated===true,block:t.block===true}];
 });
}
export function tradeTier(notional,levels){let tier=0;for(let i=0;i<levels.length;i++)if(notional>=levels[i])tier=i+1;return tier;}
export class TradeBuffer{
 constructor(limit=1500){this.limit=Math.min(5000,Math.max(100,limit));this.rows=[];this.seen=new Map();}
 append(trades){const added=[];for(const t of trades){if(this.seen.has(t.key))continue;this.seen.set(t.key,true);added.push(t);}if(!added.length)return added;
  const compare=(a,b)=>b.time-a.time||b.receivedAt-a.receivedAt||b.key.localeCompare(a.key),incoming=added.toSorted(compare),merged=[];let i=0,j=0;
  while(merged.length<this.limit&&(i<incoming.length||j<this.rows.length)){if(j>=this.rows.length||i<incoming.length&&compare(incoming[i],this.rows[j])<=0)merged.push(incoming[i++]);else merged.push(this.rows[j++]);}this.rows=merged;
  while(this.seen.size>this.limit*6)this.seen.delete(this.seen.keys().next().value);return added;
 }
 visible(config,limit=250){return this.rows.filter(t=>config.markets.includes(t.marketId)&&t.quoteSize>=config.minimum).slice(0,limit);}
 clear(){this.rows=[];this.seen.clear();}
}
export class TradeAccumulator{
 constructor(buffer){this.buffer=buffer;this.pending=[];this.keys=new Set();}
 append(rows,minimum=0){const added=[];for(const row of rows)if(row.quoteSize>=minimum&&!this.keys.has(row.key)&&!this.buffer.seen.has(row.key)){this.keys.add(row.key);this.pending.push(row);added.push(row);}if(this.pending.length>=this.buffer.limit*4)this.flush();return added;}
 flush(){if(!this.pending.length)return[];const rows=this.pending;this.pending=[];this.keys.clear();return this.buffer.append(rows);}
 clear(){this.pending=[];this.keys.clear();}
}
