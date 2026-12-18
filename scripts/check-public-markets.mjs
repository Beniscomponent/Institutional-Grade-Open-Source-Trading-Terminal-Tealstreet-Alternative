// Read-only checks: public prices and clocks only; no credentials or orders.
import {WebSocket} from 'ws';
import fs from 'node:fs/promises';
const base='http://127.0.0.1:'+(process.env.SCHIZO_TERMINAL_LOCAL_PORT??4364);
const Cookie=process.env.SCHIZO_TERMINAL_LOCAL_COOKIE,headers=Cookie?{Cookie}:{};
const results=[];
async function check(name,run){try{const detail=await run();results.push({name,ok:true,...detail});}catch(error){results.push({name,ok:false,error:error.message});}}
function socketPrice(upstream,subscribe,extract){return new Promise((resolve,reject)=>{
 const ws=new WebSocket(base.replace('http:','ws:')+'/__ws?url='+encodeURIComponent(upstream),{headers});
 let settled=false;
 const done=(error,detail)=>{if(settled)return;settled=true;clearTimeout(timer);ws.close();error?reject(error):resolve(detail);};
 const timer=setTimeout(()=>done(Error('No public price received in 30 seconds')),30000);
 ws.on('open',()=>{if(subscribe)ws.send(JSON.stringify(subscribe));});
 ws.on('close',(code,reason)=>done(Error('Stream closed before price data ('+code+')'+(reason.length?' '+reason.toString():''))));
 ws.on('error',error=>done(error));ws.on('message',raw=>{try{const packet=JSON.parse(raw),price=Number(extract(packet));if(Number.isFinite(price)&&price>0)done(null,{price});}catch{}});
});}
async function publicJson(url,options){
 const response=await fetch(base+'/__proxy/'+url,{...options,headers:{...headers,...options?.headers},signal:AbortSignal.timeout(28000)});
 if(!response.ok)throw Error('Public REST returned HTTP '+response.status);
 return response.json();
}
await Promise.all([
 check('Bybit public tickers',async()=>{const value=await publicJson('https://api.bybit.com/v5/market/tickers?category=linear&symbol=BTCUSDT');if(value.retCode!==0||!Number(value.result?.list?.[0]?.lastPrice))throw Error('Bybit ticker unavailable');return {status:200};}),
 check('Bybit public REST',async()=>{const value=await publicJson('https://api.bybit.com/v5/market/time');if(value.retCode!==0)throw Error('Bybit clock unavailable');return {status:200};}),
 check('Binance public REST',async()=>{const value=await publicJson('https://fapi.binance.com/fapi/v1/time');if(!Number.isFinite(value.serverTime))throw Error('Binance clock unavailable');return {status:200};}),
 check('Hyperliquid public REST',async()=>{const mids=await publicJson('https://api.hyperliquid.xyz/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'allMids'})});const price=Number(mids.BTC);if(!Number.isFinite(price)||price<=0)throw Error('Hyperliquid BTC price unavailable');return {price};}),
 check('Hyperliquid public WebSocket',()=>socketPrice('wss://api.hyperliquid.xyz/ws',{method:'subscribe',subscription:{type:'allMids'}},p=>p.data?.mids?.BTC)),
 check('Bybit public WebSocket with immediate subscription',()=>socketPrice('wss://stream.bybit.com/v5/public/linear',{op:'subscribe',args:['tickers.BTCUSDT']},p=>p.data?.lastPrice)),
 check('Bybit public orderbook snapshot',()=>socketPrice('wss://stream.bybit.com/v5/public/linear',{op:'subscribe',args:['orderbook.50.BTCUSDT']},p=>p.type==='snapshot'?p.data?.b?.[0]?.[0]:undefined)),
 check('Binance public WebSocket',()=>socketPrice('wss://fstream.binance.com/ws/btcusdt@bookTicker',null,p=>p.b))
]);
console.log(JSON.stringify({checkedAt:new Date().toISOString(),results},null,2));
if(process.argv.includes('--save')){await fs.mkdir(new URL('../qa/',import.meta.url),{recursive:true});await fs.writeFile(new URL('../qa/public-market-checks.json',import.meta.url),JSON.stringify({checkedAt:new Date().toISOString(),results},null,2));}
if(results.some(v=>!v.ok))process.exitCode=1;
