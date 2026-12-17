// Official Lighter signer runs only in this lazily created worker. No network
// requests carry private keys, and no integrator/transfer methods are exposed.
importScripts('/vendor/lighter/wasm_exec.js');
let runtime,queue=Promise.resolve();
const allowed=new Set(['_createClient','_createClientByPrv','_getChangePubKeyTransaction','_signChangePubKey','_signCreateOrder','_signCreateGroupedOrders','_signCancelOrder','_signUpdateLeverage','_createAuthToken','_selectClient','_resetClients']);
async function ready(){
 if(!runtime)runtime=(async()=>{const response=await fetch('/vendor/lighter/signer.wasm');if(!response.ok)throw Error('Signer unavailable');const go=new Go(),result=await WebAssembly.instantiate(await response.arrayBuffer(),go.importObject);void go.run(result.instance).catch(()=>{});if(globalThis._signerVersion!==2)throw Error('Unsupported signer');})();
 return runtime;
}
onmessage=event=>{const {id,method,args}=event.data??{};queue=queue.then(async()=>{try{if(!Number.isSafeInteger(id)||!allowed.has(method)||!Array.isArray(args)||args.length>4096)throw Error('Invalid signer request');await ready();const response=await globalThis[method](...args),result=typeof response==='function'?await response():response;if(result?.error)throw Error(result.error);postMessage({id,result});}catch{postMessage({id,error:'Lighter could not sign this request. Check the account, API key and order values.'});}});};
