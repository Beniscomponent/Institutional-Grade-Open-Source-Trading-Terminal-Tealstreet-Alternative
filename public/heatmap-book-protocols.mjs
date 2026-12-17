import {tradeMarkets,tradeSymbol} from './trades-model.mjs';
import {createTradeResolver,parseTradePacket} from './trades-resolve.mjs';
export function createHeatBookResolver(fetcher){
 const resolve=createTradeResolver(fetcher);
 return async(id,asset)=>{
  const raw=tradeMarkets.find(m=>m.id===id);if(!raw)throw Object.assign(Error('Unknown heatmap source'),{permanent:true});let m;
  if(id==='extended-perp'){
   const symbol=asset+'-USD',r=await fetcher('https://api.starknet.extended.exchange/api/v1/info/markets?market='+symbol,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Extended market metadata is unavailable');const d=await r.json(),market=d.data?.find(v=>v.name===symbol&&v.type==='PERPETUAL'&&v.status==='ACTIVE');if(!market)throw Object.assign(Error(asset+' is not listed on Extended'),{permanent:true});m={...raw,symbol,url:'wss://api.starknet.extended.exchange/stream.extended.exchange/v1/orderbooks/'+(market.isRfq?'rfq/':'')+symbol};
  }else m=await resolve(raw,asset);
  m={...m,symbol:tradeSymbol(m,asset)};
  if(m.protocol==='binance'&&m.kind!=='Spot')m.url='wss://fstream.binance.com/public/ws';
  return m;
 };
}
export function heatBookSubscription(m){
 const symbol=m.symbol;
 switch(m.protocol){
  case'bybit':return{op:'subscribe',args:['orderbook.1000.'+symbol]};
  case'binance':return{method:'SUBSCRIBE',params:[symbol.toLowerCase()+'@depth@100ms'],id:1};
  case'hyperliquid':return{method:'subscribe',subscription:{type:'l2Book',coin:symbol}};
  case'lighter':return{type:'subscribe',channel:'order_book/'+m.marketIndex};
  case'bitfinex':return{event:'subscribe',channel:'book',symbol,prec:'P0',freq:'F0',len:'100'};
  case'coinbase':return{type:'subscribe',channel:'level2',product_ids:[symbol]};
  case'kraken':return{method:'subscribe',params:{channel:'book',symbol:[symbol],depth:1000,snapshot:true},req_id:1};
  case'deribit':return{jsonrpc:'2.0',method:'public/subscribe',id:1,params:{channels:['book.'+symbol+'.100ms']}};
  case'okx':return{op:'subscribe',args:[{channel:'books',instId:symbol}]};
  case'extended':return null;
  default:throw Error('Public order book is unavailable');
 }
}
export function baseBookLevels(m,rows){return rows.map(row=>{const price=Number(row[0]??row.price??row.px),amount=Number(row[1]??row.size??row.sz??row.qty);return[price,m.inverse?amount*(m.sizeMultiplier??1)/price:amount*(m.sizeMultiplier??1)];});}
export function trimBook(book,depth){for(const [map,direction]of [[book.bids,-1],[book.asks,1]]){const keys=[...map.keys()].sort((a,b)=>(a-b)*direction);for(const price of keys.slice(depth))map.delete(price);}}
export function parseHeatBookPacket(text,m){
 if(m.protocol!=='kraken')return parseTradePacket(text);
 // Keep the original decimal representations required by Kraken's checksum.
 let field='',end=0;return parseTradePacket(text.replace(/("(?:\\.|[^"\\])*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,(token,string,number,offset)=>{if(string){field=string;end=offset+token.length;return token;}return ['"price"','"qty"'].includes(field)&&/^\s*:\s*$/.test(text.slice(end,offset))?JSON.stringify(number):token;}));
}
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
export function bookCrc32(text){let crc=0xffffffff;for(let i=0;i<text.length;i++)crc=crcTable[(crc^text.charCodeAt(i))&255]^(crc>>>8);return(crc^0xffffffff)>>>0;}
function decimalDigits(value){let s=String(value).toLowerCase();if(s.includes('e')){const [a,b]=s.split('e'),digits=a.replace('.',''),point=(a.indexOf('.')<0?a.length:a.indexOf('.'))+Number(b);s=point<=0?'0'.repeat(-point)+digits:point>=digits.length?digits+'0'.repeat(point-digits.length):digits;}return s.replace('.','').replace(/^0+/,'');}
function wireUpdate(m,bids,asks,snapshot,depth){
 if(snapshot||!m.wire)m.wire=[new Map(),new Map()];for(const [side,rows]of [[0,bids],[1,asks]])for(const row of rows){const p=String(row[0]??row.price),q=String(row[1]??row.qty);if(Number(q)===0)m.wire[side].delete(Number(p));else m.wire[side].set(Number(p),[p,q]);}
 if(depth)for(const [side,map]of m.wire.entries())for(const p of [...map.keys()].sort((a,b)=>(a-b)*(side===0?-1:1)).slice(depth))map.delete(p);
}
export function verifyBookChecksum(m,checksum){
 if(!Number.isFinite(checksum))return true;const [bid,ask]=m.wire.map((map,index)=>[...map.entries()].sort((a,b)=>(a[0]-b[0])*(index===0?-1:1)).map(([,row])=>row));let text;
 if(m.protocol==='kraken')text=[...ask.slice(0,10),...bid.slice(0,10)].flatMap(row=>row.map(decimalDigits)).join('');
 else{const fields=[];for(let i=0;i<25;i++){if(bid[i])fields.push(...bid[i]);if(ask[i])fields.push(...ask[i]);}text=fields.join(':');}
 const crc=bookCrc32(text);return m.protocol==='okx'?(crc|0)===checksum:crc===checksum;
}
export function decodeHeatBook(m,p,book,now=Date.now()){
 let bids,asks,snapshot=false,sequence,previous,checkPrevious=false,depth,checksum;
 if(m.protocol==='coinbase'&&Number.isSafeInteger(p.sequence_num)){if(Number.isSafeInteger(m.packetSequence)&&p.sequence_num!==m.packetSequence+1)throw Error('Coinbase connection sequence gap');m.packetSequence=p.sequence_num;}
 if(m.protocol==='bybit'&&p.topic==='orderbook.1000.'+m.symbol){({b:bids,a:asks,u:sequence}=p.data);snapshot=p.type==='snapshot';depth=1000;}
 if(m.protocol==='hyperliquid'&&p.channel==='l2Book'&&p.data?.coin===m.symbol){[bids,asks]=p.data.levels;snapshot=true;}
 if(m.protocol==='lighter'&&p.channel==='order_book:'+m.marketIndex&&['subscribed/order_book','update/order_book'].includes(p.type)){const d=p.order_book;bids=d.bids;asks=d.asks;snapshot=p.type==='subscribed/order_book';sequence=d.nonce;previous=d.begin_nonce;checkPrevious=!snapshot&&Number.isFinite(previous);}
 if(m.protocol==='bitfinex'){
  if(p.event==='subscribed'&&p.channel==='book'&&p.symbol===m.symbol){m.channelId=p.chanId;m.packetSequence=null;return false;}
  if(Array.isArray(p)&&p[0]===m.channelId){const id=p.at(-1);if(!Number.isSafeInteger(id))throw Error('Bitfinex sequence number missing');if(m.packetSequence!==null&&id!==m.packetSequence+1)throw Error('Bitfinex sequence gap');m.packetSequence=id;if(p[1]==='hb')return false;const rows=Array.isArray(p[1]?.[0])?p[1]:[p[1]];snapshot=Array.isArray(p[1]?.[0]);bids=[];asks=[];for(const [price,count,amount]of rows)(amount>0?bids:asks).push([price,count===0?0:Math.abs(amount)]);depth=100;}
 }
 if(m.protocol==='coinbase'&&p.channel==='l2_data')for(const event of p.events??[])if(event.product_id===m.symbol){snapshot=event.type==='snapshot';sequence=p.sequence_num;checkPrevious=false;bids=[];asks=[];for(const row of event.updates??[]){if(!['bid','offer'].includes(row.side))throw Error('Unknown Coinbase book side');(row.side==='bid'?bids:asks).push([row.price_level,row.new_quantity]);}if(snapshot){bids.sort((a,b)=>Number(b[0])-Number(a[0]));asks.sort((a,b)=>Number(a[0])-Number(b[0]));bids=bids.slice(0,1000);asks=asks.slice(0,1000);m.knownLow=Number(bids.at(-1)?.[0]);m.knownHigh=Number(asks.at(-1)?.[0]);}else{bids=bids.filter(r=>Number(r[0])>=m.knownLow&&Number(r[0])<=m.knownHigh);asks=asks.filter(r=>Number(r[0])>=m.knownLow&&Number(r[0])<=m.knownHigh);}}
 if(m.protocol==='deribit'&&p.params?.channel==='book.'+m.symbol+'.100ms'){const d=p.params.data;snapshot=d.type==='snapshot';bids=d.bids.map(row=>row.slice(1));asks=d.asks.map(row=>row.slice(1));sequence=d.change_id;previous=d.prev_change_id;checkPrevious=!snapshot;}
 if(m.protocol==='extended'&&p.data?.m===m.symbol&&['SNAPSHOT','DELTA'].includes(p.type)){snapshot=p.type==='SNAPSHOT';bids=p.data.b.map(r=>[r.p,r.c??(snapshot?r.q:NaN)]);asks=p.data.a.map(r=>[r.p,r.c??(snapshot?r.q:NaN)]);sequence=p.seq;previous=p.seq-1;checkPrevious=!snapshot;}
 if(m.protocol==='kraken'&&p.channel==='book')for(const d of p.data??[])if(d.symbol===m.symbol){snapshot=p.type==='snapshot';bids=d.bids??[];asks=d.asks??[];checksum=d.checksum;depth=1000;wireUpdate(m,bids,asks,snapshot,depth);}
 if(m.protocol==='okx'&&p.arg?.channel==='books'&&p.arg.instId===m.symbol){const d=p.data?.[0];if(d){snapshot=p.action==='snapshot';bids=d.bids;asks=d.asks;sequence=d.seqId;previous=d.prevSeqId;checkPrevious=!snapshot;/* OKX retired CRC in June 2026; seqId / prevSeqId remain authoritative. */}}
 if(!bids||!asks)return false;
 const changed=book.apply(baseBookLevels(m,bids),baseBookLevels(m,asks),{snapshot,sequence,previous,checkPrevious,time:now});if(depth)trimBook(book,depth);if(m.protocol==='coinbase'&&book.mid&&(book.mid<=m.knownLow||book.mid>=m.knownHigh))throw Error('Refreshing Coinbase depth range');if(!verifyBookChecksum(m,checksum))throw Error('Public order-book checksum mismatch');return changed;
}
