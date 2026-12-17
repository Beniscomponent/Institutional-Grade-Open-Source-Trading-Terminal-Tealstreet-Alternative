import test from 'node:test';
import assert from 'node:assert/strict';
import {createRiskEngine} from '../public/risk-engine.mjs';
import {riskMarketAllowed} from '../public/risk-controls.mjs';
import {createMarketRankings} from '../lib/market-rankings.mjs';
const now=Date.now(),symbolList=['BTC','ETH','PEPE',...Array.from({length:97},(_,i)=>'C'+i)];
const rows=symbolList.map((symbol,i)=>({symbol:symbol.toLowerCase(),market_cap_rank:i+1,market_cap:1000-i}));
const base={ready:true,accounts:{},states:{},marketRanks:{symbols:symbolList,asOf:now}};
const crypto={symbol:'1000PEPEUSDT',base:'1000PEPE',info:{symbolType:''}};
const other={symbol:'ABCUSDT',base:'ABC',info:{symbolType:'crypto'}};
const stock={symbol:'TSLAUSDT',base:'TSLA',info:{symbolType:'stock'}};
const order=symbol=>({symbol,amount:1,side:'buy',type:'market'});
test('top 50 crypto and legacy visibility are independent and preserve other Risk rules',()=>{
 for(const m of [crypto,other,stock])assert.ok(riskMarketAllowed(m,base));
 const top={...base,top50Only:true};
 assert.ok(riskMarketAllowed(crypto,top));assert.ok(!riskMarketAllowed(other,top));assert.ok(riskMarketAllowed(stock,top));
 assert.ok(!riskMarketAllowed(crypto,{...top,blocked:['PEPE']}));
 const legacy={...base,hideLegacy:true};
 assert.ok(riskMarketAllowed(other,legacy));assert.ok(!riskMarketAllowed(stock,legacy));
 for(const m of ['stock','commodity','index','forex','etf'])assert.ok(!riskMarketAllowed({...stock,info:{symbolType:m}},legacy,now,'bybit'));
 for(const [venue,market] of [['binance',{base:'SPY',info:{underlyingType:'EQUITY'}}],['lighter',{base:'XAU'}],['hyperliquid',{base:'GOLD',id:'xyz:GOLD'}]]){
  assert.equal(riskMarketAllowed(market,legacy,now,venue),false,venue);
 }
 assert.ok(!riskMarketAllowed(crypto,top,now+6*3600000));
 assert.ok(!riskMarketAllowed(crypto,{top50Only:true}));
 assert.ok(riskMarketAllowed(stock,{top50Only:true}));
});
test('rank boundaries 50, 51, 100 and 101 are independent of the legacy switch',()=>{
 const coin=rank=>({...other,base:symbolList[rank-1]??'OUTSIDE'});
 for(const cutoff of [50,100]){
  const policy={...base,['top'+cutoff+'Only']:true};
  for(const rank of [50,51,100,101])assert.equal(riskMarketAllowed(coin(rank),policy,now),rank<=cutoff);
  assert.equal(riskMarketAllowed(stock,policy,now),true);
  assert.equal(riskMarketAllowed(stock,{...policy,hideLegacy:true},now),false);
  assert.equal(riskMarketAllowed(crypto,policy,now+6*3600000),false);
 }
});
for(const direct of [true,false])test((direct?'browser ticket':'worker')+' blocks hidden entries, batches and amendments while preserving exits',async()=>{
 let policy={...base,top50Only:true,hideLegacy:true,positionLimits:{Demo:1}},sent=0;
 const store={positions:[],orders:[],loaded:{positions:true,orders:true},marketsBySymbol:Object.fromEntries([crypto,other,stock].map(m=>[m.symbol,m]))};
 const submit=async()=>{sent++;return ['id']};
 const x={name:'bybit',store,placeOrder:submit,placeOrders:submit,updateOrder:submit};
 const engine=createRiskEngine(x,'Demo',()=>{},{setInterval(){},clearInterval(){}},undefined,direct?()=>policy:null);
 if(!direct)engine.set(policy);
 await assert.rejects(x.placeOrder(order(stock.symbol)),/Legacy markets/);
 await assert.rejects(x.placeOrder(order(other.symbol)),/top 50/i);
 await assert.rejects(x.placeOrders([order(crypto.symbol),order(other.symbol)]),/top 50/i);
 await assert.rejects(x.updateOrder({order:order(stock.symbol),update:{price:1}}),/Legacy/);
 assert.equal(sent,0);
 store.positions=[{symbol:other.symbol,side:'long',contracts:2}];
 await assert.rejects(x.placeOrder(order(crypto.symbol)),/maximum/);
 await x.placeOrder({...order(other.symbol),side:'sell',reduceOnly:true});
 store.positions=[];await x.placeOrder(order(crypto.symbol));assert.equal(sent,2);
 policy={...base,top100Only:true};if(!direct)engine.set(policy);
 await assert.rejects(x.placeOrder(order(other.symbol)),/top 100/i);
 await x.placeOrder({...order(other.symbol),side:'sell',reduceOnly:true});
 policy={...base};if(!direct)engine.set(policy);
 await x.placeOrder(order(stock.symbol));await x.placeOrder(order(other.symbol));assert.equal(sent,5);
});
test('rankings use a single public request, retry failed reads, and expire incomplete or stale results',async()=>{
 let time=now,calls=0;
 const fetcher=async(url,options)=>{
  calls++;assert.equal(new URL(url).searchParams.get('per_page'),'100');assert.equal(new URL(url).hostname,'api.coingecko.com');assert.equal(options.headers,undefined);
  return Response.json(calls===1?rows:rows.slice(1));
 };
 const ranked=createMarketRankings(fetcher,()=>time);
 const results=await Promise.all([ranked(),ranked()]);
 assert.equal(calls,1);assert.deepEqual(results[0].symbols,symbolList);
 time+=16*60000;assert.equal((await ranked()).asOf,now);assert.equal(calls,2);
 time+=6*3600000;assert.equal(await ranked(),null);assert.equal(calls,3);
 assert.equal(await ranked(),null);assert.equal(calls,3);
});
