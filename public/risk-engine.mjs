import {createRiskPolicyTools} from './risk-policy.mjs';
// The worker owns loss monitoring. The browser also submits orders directly
// through its own exchange instance and needs the same slot accounting.
export function createRiskEngine(exchange,account,emit,env=globalThis,tools=createRiskPolicyTools(),readAccess=null){
 let policy=null,state={},closed=false,busy=false,lastCheck=0,lastReport=0,lastAttempt=0,attempts=0,balanceReference=exchange.store?.balance,freshBalance=false;
 const now=()=>env.Date?.now?.()??Date.now(),day=t=>new Date(t).toISOString().slice(0,10),nextDay=t=>(Math.floor(t/86400000)+1)*86400000;
 const number=v=>typeof v==='number'&&Number.isFinite(v);
 const coin=symbol=>{const m=exchange.store?.marketsBySymbol?.[symbol];return tools.coin(m?.base??symbol);};
 const report=(persist=false)=>{if(closed)return;lastReport=now();emit({account,state:{...state},persist});};
 const locked=()=>number(state.lockedUntil)&&state.lockedUntil>now();
 const isBlocked=symbol=>{const c=coin(symbol);return !!policy&&tools.marketActive(policy,now())&&(policy.focus===true&&!(policy.focusCoins??['BTC','ETH']).includes(c)||(policy.blocked??[]).some(v=>v===c||v===String(symbol).toUpperCase()));};
 const exposure=()=>/spot$/i.test(exchange.name??exchange._exchangeName??'')?[]:exchange.store?.positions?.filter(p=>Number(p.contracts)>0&&!exchange.store?.marketsBySymbol?.[p.symbol]?.isSpot)??[];
 const closeAmount=p=>typeof exchange.getRiskCloseAmount==='function'?exchange.getRiskCloseAmount(p):Number(p.contracts);
 // Count open derivatives and reserve a slot for each distinct pending entry.
 // Recheck synchronously after any asynchronous spot validation, before dispatch.
 const reserved=new Map();
 const access=()=>readAccess?readAccess():policy;
 const cap=()=>{const limits=access()?.positionLimits;return Object.hasOwn(limits??{},account)?limits[account]:null;};
 function positionKey(item){
  const hedged=item.positionMode==='hedge'||item.positionMode==='hedged'||Number(item.positionIdx)>0||exchange.store?.positions?.some(p=>p.symbol===item.symbol&&['hedge','hedged'].includes(p.positionMode));
  const direction=Number(item.positionIdx)===1?'long':Number(item.positionIdx)===2?'short':['buy','long'].includes(String(item.side).toLowerCase())?'long':'short';
  return item.symbol+(hedged?':'+direction:'');
 }
 const isSpot=o=>o?.symbol?.endsWith('.SPOT')||exchange.store?.marketsBySymbol?.[o?.symbol]?.isSpot===true||/spot$/i.test(exchange.name??exchange._exchangeName??'');
 function occupied(){
  const keys=new Set(exposure().map(positionKey));
  for(const o of exchange.store?.orders??[]){
   if(!o.symbol||o.reduceOnly||o.closeOnTrigger||isSpot(o)||['cancelled','canceled','filled','rejected','closed'].includes(String(o.status).toLowerCase()))continue;
   keys.add(positionKey(o));
  }
  for(const [key,v] of reserved){
   if(keys.has(key)||v.until<=now())reserved.delete(key);
   else keys.add(key);
  }
  return keys;
 }
 function checkSlots(entries,hold=false){
  const max=cap();
  if(max==null||!entries.length)return [];
  const store=exchange.store,health=store?.socketHealth;
  if(!Number.isSafeInteger(max)||max<1)throw Error('Invalid position limit. Review Risk before opening new positions.');
  if(!Array.isArray(store?.positions)||!Array.isArray(store?.orders)||!store.loaded?.positions||!store.loaded?.orders||health?.privateInitialized&&!health.privateHealthy)
   throw Error('Risk is waiting for current positions and orders. Reduce-only exits remain available.');
  const keys=occupied(),added=[];
  for(const item of entries){
   if(typeof item?.symbol!=='string'||!item.symbol)throw Error('Risk needs the market to check your position limit.');
   const key=positionKey(item);
   if(keys.has(key))continue;
   if(keys.size>=max)throw Error('Risk: maximum of '+max+' open position'+(max===1?'':'s')+' reached. Close a position or cancel a pending entry first.');
   keys.add(key);added.push(key);
  }
  if(!hold)return [];
  return added.map(key=>{const row={until:Infinity};reserved.set(key,row);return [key,row];});
 }
 function checkMarket(order){
  const market=exchange.store?.marketsBySymbol?.[order?.symbol]??{symbol:order?.symbol};
  const reason=tools.marketRestriction(market,exchange.name??exchange._exchangeName,access(),now());
  if(reason)throw Error('Risk: '+reason);
 }
 function assertOrder(order,verifiedSpotExit=false){
  if(!order||typeof order.symbol!=='string')throw Error('Risk: an explicit market is required.');
  const positions=exposure(),spot=exchange.store?.marketsBySymbol?.[order.symbol]?.isSpot===true||order.symbol.endsWith('.SPOT')||/spot$/i.test(exchange.name??exchange._exchangeName??''),exit=spot?verifiedSpotExit:order.reduceOnly===true||(['stop_market','take_profit_market','trailing_stop_market'].includes(order.type)&&positions.some(p=>p.symbol===order.symbol&&String(order.side).toLowerCase()===(p.side==='long'?'sell':'buy')&&Number(order.amount)>0&&Number(order.amount)<=closeAmount(p)));
  if(exit)return;
  checkMarket(order);
  if(!policy?.ready)throw Error('Risk controls are loading. New orders are paused; exits remain available.');
  if(locked()||state.triggeredAt&&(exposure().length||state.error))throw Error('Risk cooldown or closing verification is active. Open Risk to review.');
  if(tools.paused(policy,now()))throw Error('New entries are paused in Risk.');
  if(isBlocked(order.symbol))throw Error('Risk: '+coin(order.symbol)+' is outside your trading plan.');
  if(!spot)checkSlots([order]);
  const rule=policy.accounts?.[account],health=exchange.store?.socketHealth;if(rule?.enabled&&(!state.baseline||!freshBalance||!tools.balanceValues(exchange.store?.balance)||!exchange.store?.loaded?.balance||health?.privateInitialized&&!health.privateHealthy))throw Error('Risk is waiting for a live account balance. New entries are paused.');
  return true;
 }
 const beforeSpotWrite=(order,verifiedExit)=>{if(closed||exchange.isDisposed)throw Error('The account connection changed. No new order was sent.');check(true);assertOrder(order,verifiedExit===true);};
 if(!readAccess)exchange.checkRiskBeforeSpotWrite=beforeSpotWrite;
 else if(typeof exchange.verifyRiskSpotExit==='function')exchange.checkRiskBeforeSpotWrite=(order,exit)=>{if(!exit)checkMarket(order);};
 const original={};
 for(const name of ['placeOrder','placeOrders','updateOrder'])if(typeof exchange[name]==='function'){
  original[name]=exchange[name];exchange[name]=async function(value,...args){
   if(readAccess&&cap()==null&&!access()?.top50Only&&!access()?.top100Only&&!access()?.hideLegacy)return original[name].call(this,value,...args);
   check(true);
   let rows=[value];
   if(name==='placeOrders'){
    if(!Array.isArray(value))throw Error('Invalid order batch');
    rows=value;
   }else if(name==='updateOrder'){
    const old=exchange.store?.orders?.find(o=>o.id===value?.id||o.id===value?.orderId);
    rows=[value?.order?{...value.order,...value.update}:{...old,...value}];
   }
   const entries=[];
   for(const row of rows){
    const spot=isSpot(row);
    if(readAccess){
     if(!spot&&row?.reduceOnly===true)continue;
     if(spot&&String(row?.side).toLowerCase()==='sell'){
      if(typeof exchange.verifyRiskSpotExit==='function'){
       if(await exchange.verifyRiskSpotExit(row,name==='updateOrder'?value:undefined))continue;
      }else if(exchange.store?.marketsBySymbol?.[row.symbol]?.isSpot&&!row.isLeverage)continue;
     }
     checkMarket(row);
     if(!spot)entries.push(row);
     continue;
    }
    const exit=spot&&typeof exchange.verifyRiskSpotExit==='function'?await exchange.verifyRiskSpotExit(row,name==='updateOrder'?value:undefined):false;
    if(closed||exchange.isDisposed)throw Error('The account connection changed. No new order was sent.');
    check(true);
    if(assertOrder(row,exit===true)&&!spot)entries.push(row);
   }
   const holds=checkSlots(entries,true);
   let accepted=false;
   try{
    const result=await original[name].call(this,value,...args);
    accepted=result!==false&&!(Array.isArray(result)&&!result.length);
    return result;
   }finally{
    // Cover the delay between acknowledgement and the next private stream event.
    for(const [key,hold] of holds)if(reserved.get(key)===hold){
     if(accepted)hold.until=now()+15000;
     else reserved.delete(key);
    }
   }
  };
 }
 async function flatten(){
  if(busy||closed||!state.triggeredAt||now()-lastAttempt<10000)return;
  if(attempts>=6){if(exposure().length&&!state.error){state.error='Closing remains unconfirmed after six attempts. Check exchange positions and use Retry in Risk.';report(true);}return;}
  busy=true;lastAttempt=now();attempts++;state.status='closing';state.error='';report();
  try{
   // Stop order-producing algorithms before cancellation and closing.
   emit({account,stopAlgorithms:true});
   try{await (typeof exchange.cancelRiskEntryOrders==='function'?exchange.cancelRiskEntryOrders():exchange.cancelAllOrders());}catch(e){state.error='Order cancellation: '+String(e.message??e).slice(0,180);}
   const errors=[];
   for(const p of exposure())try{await exchange.placeOrder({symbol:p.symbol,side:p.side==='long'?'sell':'buy',type:'market',amount:closeAmount(p),reduceOnly:true});}catch(e){errors.push(p.symbol+': '+String(e.message??e).slice(0,160));}
   if(errors.length)state.error=errors.join(' · ');state.status=exposure().length?'verifying':'cooldown';report(true);
  }finally{busy=false;}
 }
 function check(force=false){
  if(closed||!policy)return;if(exchange.isDisposed){dispose();return;}const t=now();if(!force&&t-lastCheck<500)return;lastCheck=t;
  const rule=policy.accounts?.[account],walletMode=rule?.baselineMode==='wallet'||state.baselineMode==='wallet';
  if(locked()||state.triggeredAt&&(exposure().length||state.error)){const b=exchange.store?.balance,values=tools.balanceValues(b);if(exchange.store?.loaded?.balance&&values)state.equity=walletMode?values.equity:b.total+b.upnl;if(exposure().length||state.error)void flatten();else if(state.status!=='cooldown'){state.status='cooldown';report(true);}if(t-lastReport>5000)report();return;}
  if(state.lockedUntil){state={...state,lockedUntil:0,status:'ready',baseline:null};attempts=0;report(true);}
  if(!rule?.enabled)return;
  const b=exchange.store?.balance;if(b!==balanceReference){balanceReference=b;freshBalance=true;}const loaded=exchange.store?.loaded?.balance,health=exchange.store?.socketHealth,values=tools.balanceValues(b),equity=loaded&&freshBalance&&!(health?.privateInitialized&&!health.privateHealthy)&&values?(walletMode?values.equity:b.total+b.upnl):null;
  if(equity===null){if(state.status!=='waiting'){state.status='waiting';report();}return;}
  const reset=!number(state.baseline)||state.day!==day(t)||state.ruleId!==rule.id,resumed=state.status==='waiting',wallet=tools.balanceValues(b)?.wallet,basis=rule.baselineMode==='wallet'?wallet:equity;
  if(reset&&(!number(basis)||basis<=0)){state.status='waiting';state.error='A positive live '+(rule.baselineMode==='wallet'?'wallet':'equity')+' balance is required to start a daily plan.';report();return;}
  if(reset)state={day:day(t),ruleId:rule.id,baseline:basis,baselineMode:rule.baselineMode==='wallet'?'wallet':'equity',walletAtStart:wallet,startedAt:t,lockedUntil:0,status:'armed',error:''};
  else if(resumed){state.status='armed';state.error='';}
  state.equity=equity;state.loss=Math.max(0,state.baseline-equity);state.limit=rule.mode==='percent'?state.baseline*rule.value/100:rule.value;
  if(state.limit>0&&state.loss>=state.limit){state.lockedUntil=Math.max(nextDay(t),t+rule.cooldownMinutes*60000);state.triggeredAt=t;state.status='closing';attempts=0;report(true);void flatten();}
  else if(reset||resumed||t-lastReport>3000)report(reset||resumed);
 }
 function set(next){
  if(!next||next.ready!==true)return;
  const previous=policy?{...policy,states:{...policy.states,[account]:state}}:null,recovered=tools.recoveryAllowed(previous,next,'loss',account,now())&&!busy&&!(state.triggeredAt&&(exposure().length||state.error));
  if(recovered){state={};attempts=0;lastAttempt=0;}
  next=tools.protect(previous,next,now());
  const rule=next.accounts?.[account];if(next.focus&&(!Array.isArray(next.focusCoins??['BTC','ETH'])||!(next.focusCoins??['BTC','ETH']).length||(next.focusCoins??['BTC','ETH']).some(c=>!['BTC','ETH'].includes(c)))){policy={ready:false};state.error='Choose at least one valid focus market.';report();return;}if(rule?.enabled&&(!['usd','percent'].includes(rule.mode)||!number(rule.value)||rule.value<=0||rule.mode==='percent'&&rule.value>100||!tools.validMinutes(rule.cooldownMinutes)||typeof rule.id!=='string')){policy={...(policy??{}),ready:false,paused:true};state.error='Invalid saved risk plan. Review your settings.';report();return;}
  const saved=next.states?.[account];if(!policy&&saved&&number(saved.baseline))state={...saved};
  // A later policy message can never shorten a running cooldown.
  if(saved?.lockedUntil>Number(state.lockedUntil??0))state={...saved};policy=next;check(true);if(recovered)report(true);
 }
 const timer=readAccess?null:env.setInterval(()=>check(),1000),unsubscribe=exchange.store?.subscribe?.(()=>{if(reserved.size)occupied();check();});
 const dispose=()=>{closed=true;if(timer!=null)env.clearInterval(timer);unsubscribe?.();};
 return {set,check,assertOrder,isBlocked,get state(){return {...state};},retry(){attempts=0;lastAttempt=0;void flatten();},dispose};
}
