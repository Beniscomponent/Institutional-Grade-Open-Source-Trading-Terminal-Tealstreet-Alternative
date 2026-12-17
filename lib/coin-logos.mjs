import fs from 'node:fs';
import path from 'node:path';
const manifest=JSON.parse(fs.readFileSync(new URL('../public/static/coins/manifest.json',import.meta.url),'utf8'));
export const coinAssets=Object.fromEntries(Object.entries(manifest.icons).map(([coin,value])=>[coin,value.file]));
// Serialized into the recovered client module; no API key or runtime package needed.
export function createCoinLogos(assets){
 const own=coin=>Object.prototype.hasOwnProperty.call(assets,coin),clean=value=>String(value??'').trim().toUpperCase();
 function base(value){let coin=clean(value);if(coin==='XBT')coin='BTC';if(!/^[A-Z0-9$-]{1,32}$/.test(coin))return '';if(!own(coin)&&/^(?:10{2,})[A-Z]/.test(coin))coin=coin.replace(/^10+/, '');return coin;}
 function fromSymbol(symbol,fallback){const value=clean(symbol).split(':').at(-1),match=value.match(/^(.+?)(?:USDT|USDC|FDUSD|BUSD|USD)(?:(?:[-_]?[FGHJKMNQUVXZ]\d{2})|(?:[-_]\d{1,2}[A-Z]{3}\d{2,4}))?$/);return base((value.includes('/')?value.split('/')[0]:match?.[1])??value.split(/[\/_-]/)[0].replace(/PERP$/,'')??fallback)||base(fallback);}
 function placeholder(value){const coin=base(value),label=(coin||'?').slice(0,3),svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#223237" stroke="#46636a"/><text x="16" y="20" text-anchor="middle" font-family="sans-serif" font-size="'+(label.length>2?10:12)+'" font-weight="600" fill="#c4d7d9">'+label+'</text></svg>';return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);}
 function remote(value,exchange){const coin=base(value);if(!coin)return '';if(String(exchange).toLowerCase().startsWith('hyperliquid'))return 'https://app.hyperliquid.xyz/coins/'+encodeURIComponent(coin)+'.svg';if(String(exchange).toLowerCase().startsWith('bybit'))return 'https://www.bybit.com/bycsi-root/assets/image/coins/light/'+encodeURIComponent(coin.toLowerCase())+'.svg';return '';}
 function logo(value,exchange){const coin=base(value);return own(coin)?'/static/coins/'+assets[coin]:remote(coin,exchange)||placeholder(coin);}
 function fallback(image,exchange,value){const current=image.getAttribute('src'),coin=base(value||image.dataset.coin||image.alt||current?.match(/\/([^/]+)\.(?:svg|png)$/)?.[1]),local=own(coin)?'/static/coins/'+assets[coin]:'',next=remote(coin,exchange),last=placeholder(coin);if(current===last)return;if(current===local&&next)image.setAttribute('src',next);else image.setAttribute('src',last);}
 return {base,fromSymbol,logo,fallback,placeholder};
}
export function patchCoinLogos(source,filename){
 const once=(a,b)=>{if(source.split(a).length!==2)throw Error('Coin logos fingerprint changed: '+a.slice(0,80));source=source.replace(a,b);};
 if(path.basename(filename)==='0vkb9lnqm1e6j.js'){
  const a=source.indexOf('let n=e=>a.exchangeMetadata?.[e]?.logo?'),b=source.indexOf('},471517,e=>',a);if(a<0||b<a)throw Error('Coin logo helper fingerprint changed');
  const original=source.slice(a,b);if(!original.includes('"getSymbolLogoFromBase",0,l])'))throw Error('Coin logo exports changed');
  source=source.slice(0,a)+'const schizoCoins=('+createCoinLogos.toString()+')('+JSON.stringify(coinAssets)+');let l=(base,exchange)=>schizoCoins.logo(base,exchange),i=(0,t.default)((symbol,exchange)=>l(schizoCoins.fromSymbol(symbol,(0,o.getBaseCoinFromSymbol)(symbol,exchange)),exchange),(symbol,exchange)=>`${exchange}:${symbol}`);e.s(["applySymbolLogoFallback",0,(image,exchange,base)=>schizoCoins.fallback(image,exchange,base),"getSymbolLogo",0,i,"getSymbolLogoFromBase",0,l])'+source.slice(b);
 }
 if(path.basename(filename)==='0_657xkcjlgl4.js'){
  once('src:(0,M.getSymbolLogo)(r.symbol,r.exchange),alt:"",onError:e=>(0,M.applySymbolLogoFallback)(e.currentTarget,r.exchange)','src:(0,M.getSymbolLogoFromBase)(r.market.base,r.exchange),alt:"","data-coin":r.market.base,loading:"lazy",decoding:"async",referrerPolicy:"no-referrer",onError:e=>(0,M.applySymbolLogoFallback)(e.currentTarget,r.exchange,r.market.base)');
 }
 return source;
}
