import {exchangeRequest} from './gateway.mjs';

export function alertMatches(alert,last,candles,now=Date.now()){
 const closed=candles.filter(c=>(c.endTime??c.time+60000)<=now),c=closed.at(-1);
 if(alert.condition==='price_above')return last>=alert.threshold;
 if(alert.condition==='price_below')return last<=alert.threshold;
 if(!c)return false;
 if(alert.condition==='candle_close_above')return c.close>=alert.threshold;
 if(alert.condition==='candle_close_below')return c.close<=alert.threshold;
 if(alert.condition==='no_wick_bull')return c.close>c.open&&c.open===c.low;
 if(alert.condition==='no_wick_bear')return c.close<c.open&&c.open===c.high;
 if(alert.condition==='pct_change_up'||alert.condition==='pct_change_down'){
  const reference=closed.filter(c=>(c.endTime??c.time+60000)<=now-(alert.intervalSec??60)*1000).at(-1);if(!reference||reference.close===0)return false;const change=last/reference.close-1;return alert.condition==='pct_change_up'?change>=alert.threshold:change<=-Math.abs(alert.threshold);
 }
 const fractal=alert.condition.match(/^fractal([35])_(high|low)$/);
 if(fractal){const n=Number(fractal[1]),bars=closed.slice(-n);if(bars.length!==n)return false;const center=bars[Math.floor(n/2)],key=fractal[2];return bars.every((bar,i)=>i===Math.floor(n/2)||(key==='high'?center.high>bar.high:center.low<bar.low));}
 return false;
}
async function market(exchange,symbol,interval=1){
 let ticker,candles;
 if(exchange==='bybit'){
  const [t,k]=await Promise.all([exchangeRequest('https://api.bybit.com/v5/market/tickers?category=linear&symbol='+encodeURIComponent(symbol)),exchangeRequest('https://api.bybit.com/v5/market/kline?category=linear&symbol='+encodeURIComponent(symbol)+'&interval='+interval+'&limit=250')]);
  const a=JSON.parse(t.body),b=JSON.parse(k.body);if(a.retCode!==0||b.retCode!==0)throw Error('Bybit alert data unavailable');ticker=Number(a.result.list[0].lastPrice);candles=b.result.list.map(v=>({time:Number(v[0]),open:Number(v[1]),high:Number(v[2]),low:Number(v[3]),close:Number(v[4])}));
 }else if(exchange==='binance'){
  const [t,k]=await Promise.all([exchangeRequest('https://fapi.binance.com/fapi/v1/ticker/price?symbol='+encodeURIComponent(symbol)),exchangeRequest('https://fapi.binance.com/fapi/v1/klines?symbol='+encodeURIComponent(symbol)+'&interval='+(interval===60?'1h':'1m')+'&limit=250')]);
  ticker=Number(JSON.parse(t.body).price);const a=JSON.parse(k.body);if(!Array.isArray(a))throw Error('Binance alert data unavailable');candles=a.map(v=>({time:Number(v[0]),open:Number(v[1]),high:Number(v[2]),low:Number(v[3]),close:Number(v[4])}));
 }else throw Error('Local alerts currently support Bybit and Binance');
 if(!Number.isFinite(ticker))throw Error('Invalid alert market price');return {last:ticker,candles:candles.map(c=>({...c,endTime:c.time+interval*60000})).sort((a,b)=>a.time-b.time)};
}
export function startAlerts(store){
 let running=false;
 const tick=async()=>{
  if(running)return;running=true;
  try{
   const alerts=(store.data.collections['/api/price-alerts']??[]).filter(v=>v.isActive!==false);if(!alerts.length)return;
   const cache=new Map();let changed=false;
   for(const alert of alerts){
    if(!['bybit','binance'].includes(alert.exchange))continue;
    const now=Date.now();if(alert.lastFiredAt&&now-Date.parse(alert.lastFiredAt)<(alert.cooldownSec??60)*1000)continue;
    try{
     const interval=alert.condition.startsWith('pct_change')&&alert.intervalSec>14400?60:1,key=alert.exchange+':'+alert.symbol+':'+interval;
     if(!cache.has(key))cache.set(key,market(alert.exchange,alert.symbol,interval));
     const data=await cache.get(key);if(!alertMatches(alert,data.last,data.candles,now))continue;
     const candleBased=!alert.condition.startsWith('price_')&&!alert.condition.startsWith('pct_change');const candle=data.candles.filter(v=>v.endTime<=now).at(-1)?.time;
     if(candleBased&&alert.localLastCandle===candle)continue;
     alert.localLastCandle=candle;alert.lastFiredAt=new Date(now).toISOString();alert.fireCount=(alert.fireCount??0)+1;if(alert.triggerMode==='once')alert.isActive=false;
     const events=store.data.alertEvents??=[];events.push({id:(events.at(-1)?.id??0)+1,alertId:alert.id,symbol:alert.symbol,exchange:alert.exchange,condition:alert.condition,price:data.last,note:alert.note??null,at:alert.lastFiredAt});if(events.length>200)events.splice(0,events.length-200);changed=true;
    }catch{ /* Keep the alert active and retry when its public feed recovers. */ }
   }
   if(changed)await store.save();
  }finally{running=false;}
 };
 const timer=setInterval(()=>tick().catch(()=>{}),5000);timer.unref();return ()=>clearInterval(timer);
}
