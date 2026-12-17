import test from 'node:test';
import assert from 'node:assert/strict';
import {createRiskEngine} from '../public/risk-engine.mjs';
import {validatePositionLimit,riskLauncherState} from '../public/risk-controls.mjs';
const order=(symbol,side='buy')=>({symbol,side,amount:1,type:'market'});
function setup(cap=1,send=async()=>['id']){
 let changed;const store={positions:[],orders:[],loaded:{orders:true,positions:true},marketsBySymbol:{SOLSPOT:{isSpot:true}},subscribe(fn){changed=fn}};
 const x={store,placeOrder:send,placeOrders:send,updateOrder:send};
 const engine=createRiskEngine(x,'Test',()=>{},{setInterval(){},clearInterval(){}});
 const configure=n=>engine.set({ready:true,accounts:{},states:{},positionLimits:n==null?{}:{Test:n}});
 configure(cap);
 return {x,engine,store,configure,changed};
}
test('position limit validation and launcher',()=>{
 for(const v of ['','0','-1','1.2','NaN',Infinity])assert.throws(()=>validatePositionLimit(v));
 assert.equal(validatePositionLimit('2'),2);
 assert.match(JSON.stringify(riskLauncherState({ready:true,positionLimits:{Test:2}},['Test'])),/Position limit/);
});
test('count the existing position once, allow adds, exits and spot, then reopen a free slot',async()=>{
 const {x,store,configure}=setup();
 store.positions=[{symbol:'BTC',contracts:2,side:'long'},{symbol:'SOL',contracts:0}];
 await assert.rejects(x.placeOrder(order('ETH')),/maximum/);
 await x.placeOrder(order('BTC'));await x.placeOrder({...order('BTC','sell'),reduceOnly:true});
 await x.placeOrder(order('SOLSPOT'));
 store.positions=[];await x.placeOrder(order('ETH'));
 configure(null);await x.placeOrder(order('ADA'));
});
test('no partial batch, no concurrent extra slot, no stale hold on rejection',async()=>{
 let fail=true,calls=0;const {x,store,changed}=setup(1,async()=>{calls++;if(fail)throw Error('declined');return ['entry']});
 await assert.rejects(x.placeOrders([order('BTC'),order('ETH')]),/maximum/);assert.equal(calls,0);
 await assert.rejects(x.placeOrder(order('BTC')),/declined/);fail=false;
 const results=await Promise.allSettled([x.placeOrder(order('ADA')),x.placeOrder(order('ETH'))]);
 assert.deepEqual(results.map(r=>r.status),['fulfilled','rejected']);
 store.orders=[{...order('ADA'),id:'entry'}];changed();
 await x.updateOrder({id:'entry',price:99});
 await assert.rejects(x.placeOrder(order('ETH')),/maximum/);
 store.orders=[];changed();await x.placeOrders([order('BTC'),order('BTC')]);
});
test('hedged legs, pending orders, disconnected feeds and malformed caps',async()=>{
 const {x,store,configure}=setup(2);
 store.positions=['long','short'].map(side=>({symbol:'BTC',contracts:1,side,positionMode:'hedge'}));
 await assert.rejects(x.placeOrder(order('ETH')),/maximum/);
 await x.placeOrder(order('BTC','sell'));
 store.positions=[];store.orders=[{...order('ADA'),reduceOnly:true},order('BTC')];await x.placeOrder(order('ETH'));
 store.loaded.positions=false;await assert.rejects(x.placeOrder(order('BTC')),/waiting/);
 store.loaded.positions=true;store.socketHealth={privateInitialized:true,privateHealthy:false};await assert.rejects(x.placeOrder(order('ETH')),/waiting/);
 configure(-2);await assert.rejects(x.placeOrder(order('ADA')),/Invalid/);
 await x.placeOrder({...order('BTC','sell'),reduceOnly:true});
});
