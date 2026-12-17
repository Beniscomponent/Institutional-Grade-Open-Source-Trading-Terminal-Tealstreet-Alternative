import {tradeBase} from './trades-model.mjs';
const unsupported=message=>Object.assign(new Error(message),{permanent:true});
// Preserve 64-bit public trade IDs without rounding them into duplicate numbers.
export function parseTradePacket(text){
 // Most packets contain only safe numeric timestamps and string IDs. Native
 // JSON parsing avoids walking/replacing every field in those packets.
 if(!/(?:^|[:,\[])\s*-?\d{16,}(?=\s*[,}\]])/.test(text))return JSON.parse(text);
 return JSON.parse(text.replace(/("(?:\\.|[^"\\])*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,(token,string,number)=>!string&&/^-?\d+$/.test(number)&&!Number.isSafeInteger(Number(number))?JSON.stringify(number):token));
}
export function createTradeResolver(fetcher=(...args)=>globalThis.fetch(...args),now=Date.now){
 const cache=new Map();
 const get=(url,options)=>{const key=url+(options?.body??''),old=cache.get(key);if(old&&now()-old.time<600000)return old.promise;
  const promise=(async()=>{const r=await fetcher(url,{...options,signal:AbortSignal.timeout(20000)});if(!r.ok){const error=Error('Public metadata request returned HTTP '+r.status);error.permanent=[400,401,403,404,451].includes(r.status);throw error;}return parseTradePacket(await r.text());})();cache.set(key,{time:now(),promise});promise.catch(()=>cache.delete(key));while(cache.size>50)cache.delete(cache.keys().next().value);return promise;
 };
 return function resolve(market,base){
  if(!market.prepare)return market;base=tradeBase(base);
  return(async()=>{
   if(market.prepare==='binance-inverse'){const d=await get('https://dapi.binance.com/dapi/v1/exchangeInfo'),m=d.symbols?.find(m=>m.baseAsset===base&&m.quoteAsset==='USD'&&m.contractType==='PERPETUAL'&&m.contractStatus==='TRADING');if(!m||!(Number(m.contractSize)>0))throw unsupported(base+' coin perpetual is not listed on Binance');return {...market,symbol:m.symbol,sizeMultiplier:Number(m.contractSize)};}
   if(market.prepare.startsWith('deribit')){
    let m;if(market.prepare==='deribit-spot'){const d=await get('https://www.deribit.com/api/v2/public/get_instruments?currency=any&kind=spot');const candidates=d.result?.filter(m=>m.base_currency===base&&m.is_active&&['USDC','USDT'].includes(m.quote_currency));m=candidates?.find(m=>!m.is_cbe_routed&&!m.is_csr);if(!m)throw unsupported(candidates?.length?'Deribit routes this Spot market to Coinbase; its public trade channel is unavailable. Select Coinbase instead.':base+' Spot is not listed on Deribit');}
    else{const symbol=base+(market.inverse?'-PERPETUAL':'_USDC-PERPETUAL'),d=await get('https://www.deribit.com/api/v2/public/get_instrument?instrument_name='+encodeURIComponent(symbol));m=d.result;if(!m?.is_active)throw unsupported(symbol+' is not listed on Deribit');}
    return {...market,symbol:m.instrument_name,quote:m.quote_currency};
   }
   if(market.prepare==='okx-perp'){const symbol=base+'-USDT-SWAP',d=await get('https://www.okx.com/api/v5/public/instruments?instType=SWAP&instId='+symbol),m=d.data?.find(m=>m.instId===symbol&&m.state==='live');if(!m||m.ctValCcy!==base||!(Number(m.ctVal)>0))throw unsupported(base+' linear perpetual is not listed on OKX');return {...market,symbol,sizeMultiplier:Number(m.ctVal)};}
   if(market.prepare==='lighter'){const d=await get('https://mainnet.zklighter.elliot.ai/api/v1/orderBooks'),m=d.order_books?.find(m=>m.symbol===base&&m.market_type==='perp'&&m.status==='active'&&!m.is_frozen);if(!m||!Number.isSafeInteger(Number(m.market_id)))throw unsupported(base+' perpetual is not listed on Lighter');return {...market,symbol:base,marketIndex:Number(m.market_id)};}
   if(market.prepare==='extended'){const symbol=base+'-USD',d=await get('https://api.starknet.extended.exchange/api/v1/info/markets?market='+symbol),m=d.data?.find(m=>m.name===symbol&&m.type==='PERPETUAL'&&m.status==='ACTIVE');if(!m)throw unsupported(symbol+' perpetual is not listed on Extended');return {...market,symbol,url:market.url+'/stream.extended.exchange/v1/publicTrades/'+symbol};}
   if(market.prepare==='hyperliquid-xyz'){const d=await get('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'meta',dex:'xyz'})}),m=d.universe?.find(m=>m.name==='xyz:'+base&&!m.isDelisted);if(!m)throw unsupported(base+' is not listed on Hyperliquid XYZ');return {...market,symbol:m.name};}
   throw unsupported('Unknown public market discovery method');
  })();
 };
}
