export function createLighterRuntime({WorkerClass=globalThis.Worker}={}){
 const worker=new WorkerClass(new URL('/lighter-signer-worker.js',globalThis.location?.origin??'http://localhost')),pending=new Map();let next=0,closed=false;
 worker.onmessage=event=>{const value=event.data,request=pending.get(value?.id);if(!request)return;pending.delete(value.id);clearTimeout(request.timeout);value.error?request.reject(Error(value.error)):request.resolve(value.result);};
 const fail=()=>{for(const request of pending.values()){clearTimeout(request.timeout);request.reject(Error('Lighter signer stopped. Reconnect this account.'));}pending.clear();};worker.onerror=fail;
 return{call(method,args){if(closed)return Promise.reject(Error('Lighter signer is closed.'));if(pending.size>=64)return Promise.reject(Error('Lighter signing queue is busy. Try again shortly.'));const id=++next;return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{pending.delete(id);reject(Error('Lighter signing timed out. Check order status before trying again.'));},30000);pending.set(id,{resolve,reject,timeout});worker.postMessage({id,method,args});});},close(){if(closed)return;closed=true;worker.terminate();fail();}};
}
// One worker per connection prevents account/key selection races. Disposal frees
// its WASM memory. Only Lighter accounts create one; Trades feeds do not use it.
export async function createLighterSigner({privateKey,accountIndex,apiKeyIndex,chainId,getNonce,runtime,generate=false}){
 const integer=(value,name,max=Number.MAX_SAFE_INTEGER)=>{const n=Number(value);if(!Number.isSafeInteger(n)||n<0||n>max)throw Error('Invalid Lighter '+name);return n;};
 const account=integer(accountIndex,'account index'),slot=integer(apiKeyIndex,'API key index',254),chain=integer(chainId,'network',0xffffffff);
 const key=String(privateKey??'').trim().replace(/^0x/,''),mode=generate?'_createClient':'_createClientByPrv';if(!/^[a-f\d]{80}$/i.test(key)&&!(generate&&/^[a-f\d]{64}$/i.test(key))){runtime?.close();throw Error('Enter the Lighter API private key.');}runtime??=createLighterRuntime();
 let client;try{client=await runtime.call(mode,[key,chain,account,0,slot,false]);}catch(error){runtime.close();throw error;}
 let nonce,tail=Promise.resolve(),disposed=false;
 const run=task=>{const result=tail.then(()=>{if(disposed)throw Error('Lighter signer is closed.');return task();});tail=result.catch(()=>{});return result;};
 const nextNonce=async()=>{if(nonce===undefined)nonce=BigInt(await getNonce());const current=nonce++;if(current<0n||current>BigInt(Number.MAX_SAFE_INTEGER))throw Error('Invalid Lighter nonce');return Number(current);};
 const raw=(result,txType)=>{if(typeof result?.txInfo!=='string')throw Error('Lighter signer returned an invalid transaction.');return{__schizoLighterSigned:true,txType,txInfoJson:result.txInfo};};
 const signed=(method,params,txType)=>run(async()=>raw(await runtime.call(method,[account,...params,await nextNonce()]),txType));
 const orderArgs=(order,defaultExpiry=Date.now()+28*86400000)=>{const type={limit:0,market:1,stop_loss:2,stop_loss_limit:3,take_profit:4,take_profit_limit:5}[order.orderType];if(type===undefined)throw Error('Unsupported Lighter order type.');const tif=type===1?0:order.postOnly||order.timeInForce==='PostOnly'?2:order.timeInForce==='ImmediateOrCancel'?0:order.timeInForce==='FillOrKill'?(()=>{throw Error('Lighter does not support Fill or Kill.');})():1;return[integer(order.marketId,'market'),integer(order.orderId,'client order index',2**48-1),String(order.amount),String(order.price),order.isBuy?0:1,type,tif,order.reduceOnly?1:0,String(order.triggerPrice??0),Number(order.orderExpiry??(tif===0&&type<2?0:defaultExpiry))];};
 return{
  publicKey:client.pk,privateKey:generate?client.prv:undefined,
  getCreateOrderTransaction:order=>signed('_signCreateOrder',orderArgs(order),14),
  async getCreateOrderTransactions(orders){const results=[];for(const order of orders)results.push(await this.getCreateOrderTransaction(order));return results;},
  getCreateGroupedOrdersTransaction:params=>{const expiry=Date.now()+28*86400000;return signed('_signCreateGroupedOrders',[params.groupingType,params.orders.length,...params.orders.flatMap(order=>orderArgs(order,expiry))],28);},
  getCancelOrderTransaction:order=>signed('_signCancelOrder',[order.marketId,String(order.orderId)],15),
  getUpdateLeverageTransaction:order=>signed('_signUpdateLeverage',[order.marketId,Math.round(10000/Number(order.leverage)),Number(order.marginMode??0)],20),
  getAuthToken:()=>run(async()=>{const result=await runtime.call('_createAuthToken',[account,slot]);if(!result.token)throw Error('Lighter auth token unavailable.');return result.token;}),
  prepareRegistration:()=>run(async()=>{const n=await nextNonce(),result=await runtime.call('_getChangePubKeyTransaction',[account,n,slot]);return{body:result.body,publicKey:result.pk,nonce:n};}),
  signRegistration:(signature,n)=>run(async()=>raw(await runtime.call('_signChangePubKey',[account,signature,n,slot]),8)),
  resetNonce(){nonce=undefined;},dispose(){disposed=true;runtime.close();}
 };
}
