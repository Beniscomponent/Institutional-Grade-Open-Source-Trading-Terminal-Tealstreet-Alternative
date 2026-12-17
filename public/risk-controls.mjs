import {createRiskEngine} from './risk-engine.mjs';
import {createRiskPolicyTools,parseRiskDuration} from './risk-policy.mjs';
const tools=createRiskPolicyTools(),key='schizo:risk:v1',escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validatePositionLimit(raw){
 const value=Number(raw);
 if(!Number.isSafeInteger(value)||value<1)throw Error('Enter a positive whole number, or choose Off.');
 return value;
}
export function riskCoin(value){return tools.coin(value);}
export function dismissRiskBackdrop(dialog){
 let beganOutside=false;
 const outside=event=>{const rect=dialog.getBoundingClientRect();return event.target===dialog&&(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom);};
 dialog.addEventListener('pointerdown',event=>{beganOutside=outside(event);});
 dialog.addEventListener('click',event=>{const dismiss=beganOutside&&outside(event);beganOutside=false;if(dismiss)dialog.close();});
}
export function validateRiskRule({mode,value,cooldownMinutes},wallet){
 value=Number(value);cooldownMinutes=Number(cooldownMinutes);
 if(!['usd','percent'].includes(mode)||!Number.isFinite(value)||value<=0||mode==='percent'&&value>100||mode==='usd'&&value>=wallet)throw Error('Choose a positive loss limit below your wallet balance (percentage: up to 100%).');
 if(!tools.validMinutes(cooldownMinutes))throw Error('Choose a trading cooldown of up to 365 days.');
 if(!Number.isFinite(wallet)||wallet<=0)throw Error('Wait for a connected account with a positive wallet balance before arming.');
 return {id:crypto.randomUUID(),enabled:true,mode,value,cooldownMinutes,baselineMode:'wallet'};
}
export function riskArmPreview(rule,balance){
 const values=tools.balanceValues(balance);if(!values||values.wallet<=0)return null;
 const budget=rule.mode==='percent'?values.wallet*Number(rule.value)/100:Number(rule.value);
 if(!Number.isFinite(budget)||budget<=0)return null;
 const loss=Math.max(0,values.wallet-values.equity);
 return {...values,budget,loss,remaining:Math.max(0,budget-loss),threshold:values.wallet-budget,immediate:loss>=budget};
}
export function riskMarketAllowed(market,policy,t=Date.now(),venue){
 if(tools.marketRestriction(market?.market??market,venue??market?.exchange,policy,t))return false;
 const coin=riskCoin(market?.base??market?.market?.base??market?.symbol??market);
 return !tools.marketActive(policy,t)||!(policy.focus&&!(policy.focusCoins??['BTC','ETH']).includes(coin)||(policy.blocked??[]).includes(coin));
}
export function riskCommitments(policy,account,t=Date.now()){
 const rule=policy.accounts?.[account],state=policy.states?.[account],items=[];
 if(tools.active(policy.marketLockUntil,t))items.push({id:'market',label:'Market focus & ticker blocks',until:policy.marketLockUntil});
 const lossUntil=Math.max(rule?.lockUntil??0,state?.lockedUntil??0);
 if(tools.active(lossUntil,t))items.push({id:'loss',label:state?.lockedUntil>t?'Daily loss cooldown':'Daily loss protection',until:lossUntil});
 if(tools.active(policy.pauseLockUntil,t))items.push({id:'pause',label:'Trading break · all terminal entries',until:policy.pauseLockUntil});
 return items;
}
export function riskPlanMetrics(policy,account,liveEquity,t=Date.now(),liveWallet=liveEquity){
 const rule=policy.accounts?.[account],state=policy.states?.[account]??{},locked=(state.lockedUntil??0)>t||state.triggeredAt&&(['closing','verifying'].includes(state.status)||!!state.error);
 const confirmed=Number.isFinite(state.baseline)&&Number.isFinite(state.limit)&&state.status!=='waiting'&&(rule?.enabled&&state.ruleId===rule.id||locked);
 const reference=rule?.baselineMode==='wallet'?liveWallet:liveEquity,planned=rule?.enabled?(rule.mode==='percent'?(Number.isFinite(reference)?reference*rule.value/100:null):rule.value):null;
 return {enabled:!!rule?.enabled,confirmed:!!confirmed,pending:!!rule?.enabled&&!confirmed,budget:confirmed?state.limit:planned,loss:confirmed?state.loss:null,remaining:confirmed?Math.max(0,state.limit-(state.loss??0)):null,equity:Number.isFinite(liveEquity)?liveEquity:state.equity,baseline:confirmed?state.baseline:null,threshold:confirmed?state.baseline-state.limit:null,basis:confirmed?(state.baselineMode??'equity'):(rule?.baselineMode??'equity')};
}
export function riskBudgetPreview(policy,account,balance,draft,t=Date.now()){
 const rule=policy.accounts?.[account],state=policy.states?.[account]??{};
 const closing=state.triggeredAt&&(['closing','verifying'].includes(state.status)||!!state.error),locked=tools.active(rule?.lockUntil,t)||tools.active(state.lockedUntil,t)||closing;
 if(locked&&(rule?.enabled||state.triggeredAt)){
  const values=tools.balanceValues(balance),legacy=rule?.enabled&&rule.baselineMode!=='wallet'||(tools.active(state.lockedUntil,t)||closing)&&state.baselineMode!=='wallet';
  const plan=riskPlanMetrics(policy,account,values?(legacy?balance.total+balance.upnl:values.equity):null,t,values?.wallet??null);
  return {saved:true,pending:!plan.confirmed,basis:plan.basis,reference:plan.baseline,budget:plan.budget,loss:plan.loss,remaining:plan.remaining,threshold:plan.threshold};
 }
 const preview=riskArmPreview(draft,balance);return preview?{...preview,saved:false,basis:'wallet',reference:preview.wallet}:null;
}
export function showRiskArmReview({document=globalThis.document,parent,account,preview,lockedUntil=0,date,icon,onAccept}){
 const review=document.createElement('dialog');let accepted=false;
 review.className='schizo-risk-dialog sr-confirm-dialog sr-arm-review';review.setAttribute('role','alertdialog');review.setAttribute('aria-label','Review daily protection');
 const money=value=>new Intl.NumberFormat('en',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(value);
 review.innerHTML='<header class="sr-confirm-head"><span>'+icon('shield')+'</span><p class="sr-eyebrow">REVIEW DAILY PROTECTION</p><button type="button" data-arm-close aria-label="Cancel daily protection review">'+icon('close')+'</button></header><h3>'+escape(account)+'</h3><div data-arm-preview></div>'+(lockedUntil?'<p>Settings committed until <strong>'+escape(date(lockedUntil))+'</strong>.</p>':'')+'<label class="sr-review-ack"><input type="checkbox" data-arm-ack><span>I understand that reaching this equity level cancels orders and sends reduce-only market closes for this account’s derivatives. This can happen immediately when arming.</span></label><label data-arm-immediate hidden>To confirm immediate closing, type CLOSE POSITIONS<input type="text" autocomplete="off" spellcheck="false" data-arm-phrase></label><p class="sr-error" data-arm-error role="alert"></p><div class="sr-confirm-actions"><button type="button" data-arm-back>Go back</button><button type="button" data-arm-accept class="sr-primary">Arm protection</button></div>';
 const render=()=>{const current=preview();review.querySelector('[data-arm-preview]').innerHTML=current?'<dl class="sr-review-values"><div><dt>Wallet reference</dt><dd>'+money(current.wallet)+'</dd></div><div><dt>Loss already counted</dt><dd>'+money(current.loss)+'</dd></div><div><dt>Loss budget</dt><dd>'+money(current.budget)+'</dd></div><div><dt>Automatic close at equity</dt><dd>'+money(current.threshold)+'</dd></div></dl><div class="sr-risk-notice '+(current.immediate?'is-critical':'')+'">'+(current.immediate?'Your account is already '+money(current.loss)+' below its wallet balance. Arming now will start order cancellation and automatic closing.':money(current.remaining)+' remains before automatic closing. Existing unrealized losses count immediately.')+'</div>':'<p class="sr-error">Wait for a live wallet balance before arming.</p>';review.querySelector('[data-arm-immediate]').hidden=!current?.immediate;review.querySelector('[data-arm-accept]').textContent=current?.immediate?'Arm & start closing':'Arm protection';return current;};
 const close=()=>{if(review.open)review.close();else cleanup();},cleanup=()=>{parent.removeEventListener('close',close);review.remove();};
 review.addEventListener('close',cleanup,{once:true});parent.addEventListener('close',close,{once:true});
 review.querySelector('[data-arm-close]').onclick=close;review.querySelector('[data-arm-back]').onclick=close;
 review.querySelector('[data-arm-accept]').onclick=()=>{if(accepted)return;try{const current=render();if(!current)throw Error('A live wallet balance is required.');if(!review.querySelector('[data-arm-ack]').checked)throw Error('Acknowledge the closing behavior before arming.');if(current.immediate&&review.querySelector('[data-arm-phrase]').value!=='CLOSE POSITIONS')throw Error('Type CLOSE POSITIONS exactly to confirm immediate closing.');onAccept();accepted=true;close();}catch(e){review.querySelector('[data-arm-error]').textContent=e.message;}};
 document.body.append(review);review.showModal();render();review.querySelector('[data-arm-back]').focus();return review;
}
export function riskLauncherState(policy,names=[],t=Date.now(),error=''){
 const result=(state,hint)=>({state,hint});
 if(!policy.ready)return result('loading','Loading risk settings');
 if(error||names.some(name=>policy.states?.[name]?.error))return result('attention','Risk needs attention · review your protection status');
 if(tools.paused(policy,t))return result('paused','Terminal entries paused · closing and reducing stay available');
 if(names.some(name=>{const state=policy.states?.[name];return (state?.lockedUntil??0)>t||state?.triggeredAt&&['closing','verifying'].includes(state.status);}))return result('paused','Daily loss protection is blocking new entries');
 const plans=names.filter(name=>policy.accounts?.[name]?.enabled).map(name=>riskPlanMetrics(policy,name,null,t));
 if(plans.some(plan=>plan.pending))return result('pending','Daily plan saved · waiting for a confirmed exchange feed');
 if(plans.length)return result('armed','Daily loss protection armed · open to review your plan');
 if(policy.top50Only||policy.top100Only||policy.hideLegacy)return result('focus','Market access filters active · open Risk to review');
 if(names.some(name=>policy.positionLimits?.[name]))return result('armed','Position limit active · open to review your plan');
 if(tools.marketActive(policy,t)&&(policy.focus||policy.blocked?.length))return result('focus','Market focus plan active · open to review allowed markets');
 return result('idle','No active risk plan · set market focus, loss limits or a trading break');
}
export function showRiskCommitmentReview({document=globalThis.document,parent,label,end,date,icon,onAccept}){
 const review=document.createElement('dialog');let accepted=false;
 review.className='schizo-risk-dialog sr-confirm-dialog';review.setAttribute('role','alertdialog');review.setAttribute('aria-label','Review commitment');
 review.innerHTML='<header class="sr-confirm-head"><span>'+icon('lock')+'</span><p class="sr-eyebrow">REVIEW YOUR COMMITMENT</p><button type="button" data-review-close aria-label="Cancel commitment review">'+icon('close')+'</button></header><h3>'+escape(label)+'</h3><div class="sr-confirm-date"><small>LOCKED UNTIL</small><strong>'+escape(date(end))+'</strong></div><p>Normal controls cannot release this commitment before its end time. A setup correction requires a separate ten-minute recovery review. Closing and reducing positions stay available.</p><p class="sr-error" data-review-error role="alert"></p><div class="sr-confirm-actions"><button type="button" data-review-back>Go back</button><button type="button" data-review-accept class="sr-primary">Activate commitment</button></div>';
 const close=()=>{if(review.open)review.close();else cleanup();},cleanup=()=>{parent.removeEventListener('close',close);review.remove();};
 review.addEventListener('close',cleanup,{once:true});parent.addEventListener('close',close,{once:true});
 review.querySelector('[data-review-back]').onclick=close;review.querySelector('[data-review-close]').onclick=close;
 review.querySelector('[data-review-accept]').onclick=()=>{if(accepted)return;if(end<=Date.now()){review.querySelector('[data-review-error]').textContent='This end time has passed. Go back and choose a new period.';return;}accepted=true;close();onAccept();};
 document.body.append(review);review.showModal();review.querySelector('[data-review-back]').focus();
 return review;
}
if(typeof window!=='undefined'){
 const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="'+({shield:'m12 3 8 3v6c0 5-8 9-8 9S4 17 4 12V6Zm-4 9 3 3 5-6',focus:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M8 12h8m-4-4v8',pause:'M8 5v14M16 5v14',lock:'M6 10h12v11H6Zm3 0V6a3 3 0 0 1 6 0v4m-3 5v2',close:'m6 6 12 12M6 18 18 6',check:'m5 12 4 4L19 6',plus:'M12 5v14M5 12h14'}[name]??'')+'"/></svg>';
 const restricted=s=>(s?.lockedUntil??0)>Date.now()||!!s?.triggeredAt&&(['closing','verifying'].includes(s.status)||!!s.error);
 let policy={ready:false,focus:false,focusCoins:['BTC','ETH'],blocked:[],paused:false,accounts:{},states:{}},committed,dialog,selected='',saveError='',expiryTimer;
 const controller=()=>globalThis.__schizoRiskController,accounts=()=>controller()?.getActiveAccountNames?.()??[];
 const balance=name=>{const e=controller()?.getExchange(name),health=e?.store?.socketHealth;return e?.store?.loaded?.balance&&!(health?.privateInitialized&&!health.privateHealthy)?e.store.balance:null;};
 const equity=name=>{const b=balance(name),values=tools.balanceValues(b),rule=policy.accounts[name],state=policy.states[name],legacy=rule?.enabled&&rule.baselineMode!=='wallet'||restricted(state)&&state.baselineMode!=='wallet';return values?(legacy?b.total+b.upnl:values.equity):null;},wallet=name=>tools.balanceValues(balance(name))?.wallet??null;
 const money=n=>Number.isFinite(n)?new Intl.NumberFormat('en',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n):'—';
 const date=t=>new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'});
 const rankingEnabled=()=>policy.top50Only||policy.top100Only;
 // Only the preferences persist. Never restore a stale ranking as current.
 let ranks=null,fetching=false,rankTimer;
 let snapshot={};
 const accessPolicy=()=>snapshot;
 function rankStatus(){
  const line=dialog?.querySelector('[data-rank-status]');
  if(!line)return;
  const valid=ranks&&Date.now()-ranks.asOf<6*3600_000;
  line.textContent=!rankingEnabled()?'':valid?'Ranked by CoinGecko · '+new Date(ranks.asOf).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):fetching?'Loading rankings. New crypto entries paused.':'Rankings unavailable. New crypto entries paused. Retrying in one minute.';
 }
 async function refreshRankings(){
  clearTimeout(rankTimer);
  if(!rankingEnabled()||fetching){rankStatus();return}
  fetching=true;rankStatus();
  try{
   const res=await fetch('/__local/market-cap',{cache:'no-store',signal:AbortSignal.timeout(11000)});
   if(!res.ok)throw Error('No ranking');
   const data=await res.json();
   if(data?.symbols?.length!==100||!data.symbols.every(s=>typeof s==='string')||!Number.isFinite(data.asOf))throw Error('Incomplete ranking');
   ranks=data;
  }catch{
   if(ranks&&Date.now()-ranks.asOf>=6*3600_000)ranks=null;
  }finally{
   fetching=false;
   if(rankingEnabled()){
    syncWorkers();changed();
    rankTimer=setTimeout(refreshRankings,ranks&&Date.now()-ranks.asOf<15*60_000?15*60_000:60_000);
   }
   rankStatus();
  }
 }
 // Native tickets submit on the browser exchange. TWAP and other algorithms
 // use the worker. Bind each new instance once, including on reconnection.
 const guarded=new WeakSet();
 const syncWorkers=()=>{
  snapshot={...policy,marketRanks:ranks};
  globalThis.__schizoRiskSnapshot=structuredClone(snapshot);
  for(const name of accounts()){
   const exchange=controller()?.getExchange(name);
   if(exchange&&!guarded.has(exchange)){
    createRiskEngine(exchange,name,()=>{},globalThis,tools,accessPolicy);
    guarded.add(exchange);
   }
   const w=controller()?.getWorker(name);
   w?.worker?.postMessage({op:'schizo-risk-policy',instanceId:w.instanceId,data:globalThis.__schizoRiskSnapshot});
  }
 };
 const changed=()=>{globalThis.__schizoRiskVersion=(globalThis.__schizoRiskVersion??0)+1;window.dispatchEvent(new Event('schizo-risk-change'));};
 function schedule(){
  clearTimeout(expiryTimer);const t=Date.now(),next=[policy.marketUntil,policy.marketLockUntil,policy.pauseUntil,policy.pauseLockUntil,...Object.values(policy.accounts).map(r=>r.lockUntil),...Object.values(policy.states).map(s=>s.lockedUntil),...Object.values(policy.recoveryRequests??{}).map(r=>r.availableAt)].filter(v=>Number.isFinite(v)&&v>t).sort((a,b)=>a-b)[0];
  if(next)expiryTimer=setTimeout(()=>{changed();status();schedule();},Math.min(next-t+30,2**31-1));
 }
 function save(){
  policy=tools.protect(committed,policy);
  try{localStorage.setItem(key,JSON.stringify(policy));saveError='';committed=structuredClone(policy);}catch{saveError='Risk settings could not be saved. New entries have been paused.';policy.paused=true;}
  syncWorkers();changed();schedule();
 }
 globalThis.__schizoRiskHandle=(account,message)=>{
  if(!message?.state)return;const old=policy.states[account];policy.states[account]=message.state;if(message.persist)save();if(dialog?.open&&selected===account)status();window.dispatchEvent(new Event('schizo-risk-launch-change'));
  if(!old?.triggeredAt&&message.state.triggeredAt)window.dispatchEvent(new CustomEvent('schizo-risk-trigger',{detail:{account}}));
 };
 const presets=[[60,'1 hour'],[240,'4 hours'],[1440,'1 day'],[10080,'7 days'],[20160,'14 days'],[28800,'20 days'],[43200,'30 days']];
 function duration(id,label,options,value){
  const custom=value>0&&!options.some(([v])=>v===value),unit=value%1440===0?'days':value%60===0?'hours':'minutes',amount=value/({minutes:1,hours:60,days:1440}[unit]);
  return '<div class="sr-duration" data-duration="'+id+'"><span class="sr-label">'+label+'</span><div class="sr-presets" role="group" aria-label="'+label+'">'+options.map(([v,l])=>'<button type="button" data-duration-value="'+v+'" aria-pressed="'+(value===v)+'">'+l+'</button>').join('')+'<button type="button" data-duration-value="custom" aria-pressed="'+custom+'">Custom</button></div><div class="sr-custom" '+(custom?'':'hidden')+'><input type="number" min="0.000001" step="any" aria-label="'+label+' custom amount" value="'+(custom?amount:'')+'" placeholder="Duration"><select aria-label="'+label+' custom unit">'+['minutes','hours','days'].map(u=>'<option value="'+u+'" '+(u===unit?'selected':'')+'>'+u[0].toUpperCase()+u.slice(1)+'</option>').join('')+'</select></div><input type="hidden" data-duration-result value="'+(custom?'custom':value??'')+'"></div>';
 }
 const lockChoice=id=>'<label class="sr-lock-choice"><input type="checkbox" data-lock-choice="'+id+'" '+((id==='market'?policy.marketLockUntil:id==='pause'?policy.pauseLockUntil:policy.accounts[selected]?.lockUntil)>Date.now()?'checked':'')+'><span>'+icon('lock')+'<strong>Commit to this plan</strong><small>Lock these settings until the selected period ends.</small></span></label>';
 function status(){
  if(!dialog?.open)return;const t=Date.now(),s=policy.states[selected]??{},rule=policy.accounts[selected],lossLocked=restricted(s),planLocked=tools.active(rule?.lockUntil,t);
  const plan=riskPlanMetrics(policy,selected,equity(selected),t,wallet(selected)),left=plan.remaining,ratio=plan.confirmed&&s.limit?Math.min(100,(s.loss??0)/s.limit*100):0,helpOpen=dialog.querySelector('.sr-equity-help')?.open;
  dialog.querySelector('[data-risk-status]').innerHTML='<div class="sr-status-head"><span class="sr-status-dot '+(lossLocked?'is-locked':'')+'"></span><strong>'+(lossLocked?'Entries protected':rule?.enabled?(plan.pending?'Plan saved · awaiting live feed':'Daily protection armed'):'Your trading plan')+'</strong><span class="sr-badge">'+(lossLocked?'Protected':rule?.enabled?(plan.pending?'Waiting for feed':'Armed'):'Ready to set up')+'</span></div><div class="sr-metrics"><div><small>EQUITY DRAWDOWN</small><strong>'+money(plan.loss)+'</strong></div><div><small>'+(plan.pending?'PLANNED LOSS BUDGET':'REMAINING BUDGET')+'</small><strong>'+(plan.pending?(rule.mode==='percent'&&Number.isFinite(plan.budget)?'≈':'')+money(plan.budget):money(left))+'</strong></div><div><small>ACCOUNT EQUITY</small><strong>'+money(plan.equity)+'</strong><small>Includes unrealized P&amp;L</small></div></div><div class="sr-meter" role="meter" aria-label="Daily equity loss budget used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+ratio+'"><i style="width:'+ratio+'%"></i></div><p>'+(lossLocked?(tools.active(s.lockedUntil,t)?'New entries blocked until '+escape(date(s.lockedUntil))+'.':'New entries remain blocked while closes are verified.'):rule?.enabled?(plan.pending?'Your '+(rule.mode==='percent'?escape(rule.value)+'%':money(rule.value))+' daily plan is saved. Waiting for a fresh exchange balance; new entries are paused.':(plan.basis==='wallet'?'Reference wallet ':'Starting equity ')+money(s.baseline)+' · '+escape(s.day??'')+' UTC'):'Choose the protections that support your trading.')+'</p>'+(rule?.enabled?'<details class="sr-equity-help"><summary>How equity drawdown is measured</summary><p>'+(plan.basis==='wallet'?'Reference wallet minus current equity, floored at zero. The wallet reference is fixed at activation and renews on the first fresh balance after 00:00 UTC. Existing unrealized losses count immediately.':'This existing plan keeps its starting-equity reference. A newly armed or updated plan uses wallet balance and counts existing unrealized losses immediately.')+' Equity includes unrealized P&L. Realizing P&L does not count it twice, and exchange fees are not deducted again. Transfers, other positions and collateral changes affect equity too.</p></details>':'')+(s.error?'<p class="sr-error">'+escape(s.error)+'</p>':'')+(s.status==='verifying'?'<p class="sr-error">Close orders sent. Waiting for confirmation that positions are flat.</p>':'')+(s.error||s.status==='verifying'?'<button type="button" data-risk-retry>Retry close & verification</button>':'');
  if(helpOpen)dialog.querySelector('.sr-equity-help')?.setAttribute('open','');
  if(plan.confirmed)dialog.querySelector('[data-risk-status]').insertAdjacentHTML('beforeend','<div class="sr-close-threshold"><span>'+(plan.basis==='wallet'?'Reference wallet':'Starting equity')+' <strong>'+money(plan.baseline)+'</strong></span><span>Automatic close at <strong>'+money(plan.threshold)+' equity</strong></span></div>');
  dialog._updateBudget?.();dialog._updateRecovery?.();
  const commitments=riskCommitments(policy,selected,t),banner=dialog.querySelector('[data-active-commitments]'),signature=JSON.stringify(commitments);
  if(banner.dataset.signature!==signature){banner.dataset.signature=signature;banner.hidden=!commitments.length;banner.innerHTML=icon('lock')+'<div><strong>Commitment active</strong><p>Normal controls stay locked until these end dates. You can add time. Exits remain available.</p><ul>'+commitments.map(c=>'<li><span>'+escape(c.label)+'</span><time datetime="'+new Date(c.until).toISOString()+'">Until '+escape(date(c.until))+'</time><button type="button" data-risk-extend="'+c.id+'" aria-label="Add time to '+escape(c.label)+'">Add time '+icon('plus')+'</button></li>').join('')+'</ul></div>';}
  dialog.querySelector('[data-recovery-options]').innerHTML=commitments.length?commitments.map(c=>'<button type="button" data-risk-recover="'+c.id+'">Review '+escape(c.label)+'</button>').join(''):'<p>No active commitments. Use the normal controls above.</p>';
  const disable=(selector,value)=>dialog.querySelector(selector)?.querySelectorAll('input,select,button').forEach(e=>e.disabled=value);
  disable('[data-market-fields]',tools.active(policy.marketLockUntil,t));disable('[data-loss-fields]',lossLocked||planLocked);disable('[data-pause-fields]',tools.active(policy.pauseLockUntil,t));
  const disarm=dialog.querySelector('[data-risk-disable]');disarm.hidden=!rule?.enabled;disarm.disabled=lossLocked||planLocked;
  const release=dialog.querySelector('[data-risk-release]');release.hidden=!tools.paused(policy);release.disabled=tools.active(policy.pauseLockUntil,t);
  const info=(selector,text)=>{const e=dialog.querySelector(selector);e.textContent=text;e.hidden=!text;};
  info('[data-market-status]',tools.marketActive(policy)&&(policy.focus||policy.blocked.length)?(tools.active(policy.marketLockUntil,t)?'Committed · ':'Active · ')+(policy.marketUntil?'Until '+date(policy.marketUntil):'Until you change it'):'');
  info('[data-loss-status]',planLocked?'Settings committed until '+date(rule.lockUntil):lossLocked?'Normal controls cannot shorten this cooldown.':'');
  info('[data-pause-status]',tools.paused(policy)?(tools.active(policy.pauseLockUntil,t)?'Committed · ':'Entries paused · ')+(policy.pauseUntil?'Until '+date(policy.pauseUntil):'Until released'):'');
  dialog.querySelectorAll('[data-risk-overview]').forEach(e=>{const type=e.dataset.riskOverview,active=type==='market'?tools.marketActive(policy)&&(policy.focus||policy.blocked.length):type==='loss'?!!rule?.enabled:tools.paused(policy);e.classList.toggle('is-active',!!active);e.querySelector('small').textContent=active?(type==='loss'?(lossLocked?'Cooldown':plan.pending?'Awaiting feed':'Armed'):'Active'):'Optional';});
 }
 function open(){
  if(dialog?.open){dialog.focus();return;}if(!policy.ready)return;const names=accounts();if(!names.includes(selected))selected=names[0]??'';const rule=policy.accounts[selected]??{},draft={focus:policy.focus,coins:new Set(policy.focusCoins??['BTC','ETH']),blocked:[...policy.blocked]};
  const el=document.createElement('dialog');el.className='schizo-risk-dialog';el.setAttribute('aria-label','Risk controls');
  el.innerHTML='<header class="sr-header"><span class="sr-brand-icon">'+icon('shield')+'</span><div><p class="sr-eyebrow">YOUR PLAN. BEFORE THE NEXT TRADE.</p><h2>Trade with intention.</h2><p>Choose your markets. Protect your session. Give yourself room to reset.</p></div><button type="button" data-risk-close aria-label="Close Risk controls">'+icon('close')+'</button></header><nav class="sr-overview" aria-label="Risk protections">'+[['market','focus','Market focus','01'],['loss','shield','Daily protection','02'],['pause','pause','Trading break','03']].map(([id,i,label,n])=>'<button type="button" data-risk-overview="'+id+'">'+icon(i)+'<span><strong>'+label+'</strong><small>Optional</small></span><b>'+n+'</b></button>').join('')+'</nav><section class="sr-commitments" data-active-commitments aria-label="Active commitments" role="status" hidden></section><div class="sr-scope"><label>Trading account<select aria-label="Risk account">'+(names.length?names.map(n=>'<option '+(n===selected?'selected':'')+'>'+escape(n)+'</option>').join(''):'<option>No connected account</option>')+'</select></label><span>Saved on this device<br>Daily protection applies to the selected account</span></div><section class="sr-cap" aria-label="Position limit"><div><h3>Maximum open positions</h3><p>Per account · Derivatives only. Pending entries reserve a slot. You can still add to an open position or reduce it.</p><small data-cap-status role="status"></small></div><div><input type="number" min="1" step="1" aria-label="Maximum open positions" placeholder="Off" value="'+escape(policy.positionLimits?.[selected]??'')+'"><button type="button" class="sr-primary" data-cap-save>Save</button><button type="button" data-cap-clear>Off</button></div></section><section class="sr-market-filters" aria-label="Market access"><button type="button" role="switch" class="sr-focus" data-access="top50Only" aria-checked="'+!!policy.top50Only+'"><span><strong>Top 50 crypto only</strong><small>By global market cap · all accounts</small></span><i></i></button><button type="button" role="switch" class="sr-focus" data-access="top100Only" aria-checked="'+!!policy.top100Only+'"><span><strong>Top 100 crypto only</strong><small>By global market cap · all accounts</small></span><i></i></button><button type="button" role="switch" class="sr-focus" data-access="hideLegacy" aria-checked="'+!!policy.hideLegacy+'"><span><strong>Hide legacy markets</strong><small>Stocks, ETFs, indices, commodities &amp; FX</small></span><i></i></button><small class="sr-filter-note">Hidden markets are blocked for new entries. You can still close positions and cancel orders.<span data-rank-status role="status"></span></small></section><section data-risk-status class="sr-status"></section><div class="sr-grid"><section class="sr-section" id="risk-market-section"><div class="sr-section-heading"><span>'+icon('focus')+'</span><p class="sr-eyebrow">01 / FOCUS YOUR MARKETS</p></div><h3>Keep distractions out.</h3><p>Hide blocked coins from discovery and prevent new entries. Existing positions and exits remain available.</p><p class="sr-active-note" data-market-status hidden></p><fieldset data-market-fields><button type="button" class="sr-focus" role="switch" aria-checked="'+draft.focus+'" data-risk-focus><span><strong>Focus mode</strong><small>Only trade your selected focus markets.</small></span><i></i></button><div class="sr-focus-coins" role="group" aria-label="Focus markets">'+['BTC','ETH'].map(c=>'<button type="button" data-risk-coin="'+c+'" aria-pressed="'+draft.coins.has(c)+'"><span>'+(c==='BTC'?'₿':'Ξ')+'</span><strong>'+c+'</strong><small>'+(c==='BTC'?'Bitcoin':'Ethereum')+'</small><i>'+icon('check')+'</i></button>').join('')+'</div><label>Block specific coins<div class="sr-add-coin"><input aria-label="Blocked tickers" placeholder="SOL, DOGE, PEPE…" maxlength="800"><button type="button" data-add-tickers>Add</button></div></label><div class="sr-chips" data-blocked-chips></div>'+duration('market','Market plan duration',[[0,'Until changed'],...presets],policy.marketMinutes??0)+lockChoice('market')+'<button type="button" data-risk-tickers class="sr-primary">Apply market plan</button></fieldset></section><section class="sr-section" id="risk-loss-section"><div class="sr-section-heading"><span>'+icon('shield')+'</span><p class="sr-eyebrow">02 / PROTECT YOUR SESSION</p></div><h3>Draw the line in advance.</h3><p>At the equity loss limit: block new entries, cancel orders and send reduce-only market closes for this account’s derivatives.</p><p class="sr-active-note" data-loss-status hidden></p><form data-loss-fields><label>Maximum daily equity loss<div class="sr-amount"><input name="value" aria-label="Maximum daily loss" type="number" min="0.01" step="any" required value="'+escape(rule.value??'')+'" placeholder="Set your limit"><select name="mode" aria-label="Daily loss unit"><option value="usd" '+(rule.mode!=='percent'?'selected':'')+'>USD</option><option value="percent" '+(rule.mode==='percent'?'selected':'')+'>% of wallet</option></select></div></label><div class="sr-budget-preview" data-budget-preview aria-live="polite"></div>'+duration('loss','Trading cooldown',[[1,'Next UTC day'],[1440,'24 hours'],[2880,'48 hours'],...presets.slice(3)],rule.cooldownMinutes??null)+'<p class="sr-hint">The break starts when your limit is hit and lasts at least until the next UTC day.</p>'+lockChoice('loss')+'<button type="submit" class="sr-primary">'+(rule.enabled?'Update daily protection':'Arm daily protection')+'</button></form><button type="button" data-risk-disable class="sr-text-button">Disarm daily limit</button></section></div><section class="sr-section sr-break-section" id="risk-pause-section"><div><div class="sr-section-heading"><span>'+icon('pause')+'</span><p class="sr-eyebrow">03 / TAKE A TRADING BREAK</p></div><h3>Step away on your terms.</h3><p>Pause new entries across connected accounts. Closing and reducing positions stay available.</p><p class="sr-active-note" data-pause-status hidden></p></div><div><fieldset data-pause-fields>'+duration('pause','Pause duration',[[15,'15 min'],...presets],policy.pauseMinutes??60)+lockChoice('pause')+'<button type="button" data-risk-pause class="sr-secondary">Pause terminal entries</button></fieldset><button type="button" data-risk-release class="sr-text-button">Resume terminal entries</button></div></section><div role="alert" class="sr-error" data-risk-error>'+escape(saveError)+'</div><div data-risk-review></div><details class="sr-recovery"><summary>Correct a setup mistake</summary><p>Releasing a committed protection requires a ten-minute review. Your protections stay active during the wait. Automatic closing must finish verification first.</p><div data-recovery-options></div></details><footer><span>'+icon('lock')+' Encrypted on this device</span><span>Existing exchange feed · no extra price polling</span></footer><details><summary>Scope, commitment locks & closing behavior</summary><p>Commitment is optional. Review the end date before activating a lock. Normal controls cannot release an active commitment early. Correcting a setup mistake requires a separate ten-minute wait, a reason and typed acknowledgement. Locks and recovery requests survive a normal reload or restart.</p><p>This protection controls this terminal on this device and browser profile. It cannot prevent trading on the exchange or another device; a device owner can bypass it by modifying or clearing local data. It is a commitment tool, not an exchange-wide restriction.</p><p>Keep the terminal running and connected. Trading permissions, exchange availability and liquidity affect closing. Read-only keys cannot close positions. Failed or pending closes keep entries blocked until verification. Spot holdings are not liquidated.</p></details>';
  const error=message=>el.querySelector('[data-risk-error]').textContent=message,refresh=()=>{el.close();open();};
  for(const toggle of el.querySelectorAll('[data-access]')){
   toggle.onclick=()=>{
    const key=toggle.dataset.access;
    if(!['top50Only','top100Only','hideLegacy'].includes(key))return;
    policy[key]=!policy[key];
    if(key!=='hideLegacy'&&policy[key]){
     const other=key==='top50Only'?'top100Only':'top50Only';
     policy[other]=false;
     el.querySelector('[data-access="'+other+'"]').setAttribute('aria-checked','false');
    }
    save();
    toggle.setAttribute('aria-checked',String(policy[key]));
    if(key!=='hideLegacy')void refreshRankings();
    status();error(saveError);
   };
  }
  rankStatus();
  const capBox=el.querySelector('.sr-cap'),capInput=capBox.querySelector('input'),capStatus=capBox.querySelector('[data-cap-status]');
  function showCap(){
   const limit=policy.positionLimits?.[selected];
   capStatus.textContent=selected?(limit?'Active · '+limit+' maximum for '+selected:'No position limit'):'Select a connected account';
   capBox.classList.toggle('active',!!limit);
  }
  function setCap(off){
   if(!selected||!names.includes(selected))return;
   try{
    const next={...policy.positionLimits};
    if(off)delete next[selected];
    else Object.defineProperty(next,selected,{value:validatePositionLimit(capInput.value),enumerable:true,configurable:true});
    policy.positionLimits=next;save();error('');
    capInput.value=policy.positionLimits[selected]??'';showCap();
    if(saveError)capStatus.textContent=saveError;
   }catch(e){capStatus.textContent=e.message;capInput.focus();}
  }
  for(const control of capBox.querySelectorAll('button,input'))control.disabled=!selected;
  capBox.querySelector('[data-cap-save]').onclick=()=>setCap(false);
  capBox.querySelector('[data-cap-clear]').onclick=()=>setCap(true);
  capInput.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();setCap(false);}};
  showCap();
  function review(label,end,locked,run){
   if(!locked){run();return;}if(!Number.isFinite(end)||end<=Date.now())throw Error('Choose a timed period before enabling commitment.');
   showRiskCommitmentReview({parent:el,label,end,date,icon,onAccept:()=>{try{run();}catch(e){error(e.message);}}});
  }
  function readDuration(id,zero=false){const box=el.querySelector('[data-duration="'+id+'"]'),value=box.querySelector('[data-duration-result]').value;if(value==='custom')return parseRiskDuration(box.querySelector('input[type=number]').value,box.querySelector('select').value);if(value==='0'&&zero)return 0;const n=Number(value);if(!tools.validMinutes(n))throw Error('Choose a '+(id==='loss'?'trading cooldown':'duration')+'.');return n;}
  el.querySelectorAll('[data-duration]').forEach(box=>box.querySelectorAll('[data-duration-value]').forEach(b=>b.onclick=()=>{box.querySelectorAll('[data-duration-value]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));box.querySelector('[data-duration-result]').value=b.dataset.durationValue;box.querySelector('.sr-custom').hidden=b.dataset.durationValue!=='custom';if(b.dataset.durationValue==='custom')box.querySelector('input[type=number]').focus();}));
  function chips(){el.querySelector('[data-blocked-chips]').innerHTML=draft.blocked.map(c=>'<button type="button" data-remove-coin="'+escape(c)+'" aria-label="Unblock '+escape(c)+'">'+escape(c)+icon('close')+'</button>').join('');el.querySelectorAll('[data-remove-coin]').forEach(b=>b.onclick=()=>{draft.blocked=draft.blocked.filter(c=>c!==b.dataset.removeCoin);chips();});}
  function addTickers(){const input=el.querySelector('[aria-label="Blocked tickers"]'),values=input.value.split(/[\s,;]+/).filter(Boolean).map(riskCoin);if(values.some(c=>!/^\w{1,24}$/.test(c)))throw Error('Use coin symbols separated by commas.');draft.blocked=[...new Set([...draft.blocked,...values])].slice(0,100);input.value='';chips();}
  el.querySelector('[data-add-tickers]').onclick=()=>{try{addTickers();}catch(e){error(e.message);}};
  el.querySelector('[aria-label="Blocked tickers"]').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();try{addTickers();}catch(e){error(e.message);}}};chips();
  el.querySelector('[data-risk-focus]').onclick=e=>{draft.focus=!draft.focus;e.currentTarget.setAttribute('aria-checked',String(draft.focus));};
  el.querySelectorAll('[data-risk-coin]').forEach(b=>b.onclick=()=>{const c=b.dataset.riskCoin;if(draft.coins.has(c)&&draft.coins.size===1)return error('Keep at least one focus market selected.');if(draft.coins.has(c))draft.coins.delete(c);else draft.coins.add(c);b.setAttribute('aria-pressed',String(draft.coins.has(c)));});
  el.querySelector('[data-risk-tickers]').onclick=()=>{try{if(tools.active(policy.marketLockUntil,Date.now()))throw Error('Your market commitment is active.');addTickers();const minutes=readDuration('market',true),end=minutes?tools.end(minutes):0,locked=el.querySelector('[data-lock-choice="market"]').checked;review('Market focus & ticker blocks',end,locked,()=>{Object.assign(policy,{focus:draft.focus,focusCoins:[...draft.coins],blocked:draft.blocked,marketUntil:end,marketMinutes:minutes,marketLockUntil:locked?end:0});save();refresh();});}catch(e){error(e.message);}};
  const form=el.querySelector('form');
  const budget=()=>{const preview=riskBudgetPreview(policy,selected,balance(selected),{mode:form.elements.mode.value,value:form.elements.value.value}),box=el.querySelector('[data-budget-preview]');form.elements.mode.querySelector('[value="percent"]').textContent=preview?.saved&&preview.basis==='equity'?'% of starting equity':'% of wallet';if(preview?.pending){box.innerHTML='<span>Saved plan · waiting for a confirmed exchange feed.</span>';return;}box.innerHTML=preview?'<span>'+(preview.basis==='equity'?'Starting equity':'Wallet reference')+' <strong>'+money(preview.reference)+'</strong> · Loss budget <strong>'+money(preview.budget)+'</strong></span><div class="sr-risk-notice '+(preview.immediate?'is-critical':'')+'"><strong>'+(preview.saved?'Your saved automatic close level':preview.immediate?'Arming would start automatic closing':preview.loss>0?'Existing loss counts immediately':'Your automatic close level')+'</strong><span>'+(!preview.saved&&preview.loss>0?'Already '+money(preview.loss)+' below wallet. ':'')+money(preview.remaining)+' remaining. Closes start at '+money(preview.threshold)+' account equity or below.</span></div>':'';};el._updateBudget=budget;form.addEventListener('input',budget);budget();
  form.onsubmit=e=>{e.preventDefault();try{if(!selected)throw Error('Connect a trading account first.');if(restricted(policy.states[selected])||tools.active(policy.accounts[selected]?.lockUntil,Date.now()))throw Error('This protection is locked.');const target=selected,minutes=readDuration('loss'),rule=validateRiskRule({mode:form.elements.mode.value,value:form.elements.value.value,cooldownMinutes:minutes},wallet(target)),locked=el.querySelector('[data-lock-choice="loss"]').checked,end=tools.end(minutes,Date.now(),true);showRiskArmReview({parent:el,account:target,preview:()=>riskArmPreview(rule,balance(target)),lockedUntil:locked?end:0,date,icon,onAccept:()=>{if(restricted(policy.states[target])||tools.active(policy.accounts[target]?.lockUntil,Date.now()))throw Error('This protection changed while you reviewed it. Start again.');validateRiskRule(rule,wallet(target));policy.accounts[target]={...rule,lockUntil:locked?end:0};save();refresh();}});}catch(e){error(e.message);}};
  el.querySelector('[data-risk-disable]').onclick=()=>{if(restricted(policy.states[selected])||tools.active(policy.accounts[selected]?.lockUntil,Date.now()))return error('This protection is locked.');delete policy.accounts[selected];save();refresh();};
  el.querySelector('[data-risk-pause]').onclick=()=>{try{if(tools.active(policy.pauseLockUntil,Date.now()))throw Error('Your trading break is committed.');const minutes=readDuration('pause'),end=tools.end(minutes),locked=el.querySelector('[data-lock-choice="pause"]').checked;review('Pause all terminal entries',end,locked,()=>{Object.assign(policy,{paused:false,pauseUntil:end,pauseMinutes:minutes,pauseLockUntil:locked?end:0});save();refresh();});}catch(e){error(e.message);}};
  el.querySelector('[data-risk-release]').onclick=()=>{if(tools.active(policy.pauseLockUntil,Date.now()))return error('Your trading break is committed.');Object.assign(policy,{paused:false,pauseUntil:0,pauseLockUntil:0});save();refresh();};
  dismissRiskBackdrop(el);el.querySelector('[data-risk-close]').onclick=()=>el.close();el.addEventListener('close',()=>{el.remove();if(dialog===el)dialog=null;window.dispatchEvent(new Event('schizo-risk-launch-change'));});
  el.querySelector('[aria-label="Risk account"]').onchange=e=>{selected=e.target.value;refresh();};
  el.querySelectorAll('[data-risk-overview]').forEach(b=>b.onclick=()=>el.querySelector('#risk-'+b.dataset.riskOverview+'-section').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'}));
  function extendCommitment(kind){
   const target=selected,item=riskCommitments(policy,target).find(c=>c.id===kind);if(!item)return;
   const child=document.createElement('dialog');child.className='schizo-risk-dialog sr-confirm-dialog';child.setAttribute('aria-label','Add commitment time');
   child.innerHTML='<header class="sr-confirm-head"><span>'+icon('lock')+'</span><p class="sr-eyebrow">EXTEND YOUR COMMITMENT</p><button type="button" data-extension-close aria-label="Close time extension">'+icon('close')+'</button></header><h3>'+escape(item.label)+'</h3><p>Add time to the existing end date. Your current settings stay locked.'+(kind==='loss'?' The preset trading cooldown also increases by this amount.':'')+'</p><label class="sr-extension-label">Extra time<div class="sr-amount"><input type="number" min="1" step="any" value="1" aria-label="Extra time"><select aria-label="Extra time unit"><option value="minutes">Minutes</option><option value="hours">Hours</option><option value="days" selected>Days</option></select></div></label><div class="sr-confirm-date"><small>NEW END DATE</small><strong data-extension-date></strong></div><p class="sr-error" role="alert" data-extension-error></p><div class="sr-confirm-actions"><button type="button" data-extension-back>Go back</button><button type="button" data-extension-review class="sr-primary">Review extension</button></div>';
   const close=()=>child.close(),cleanup=()=>{el.removeEventListener('close',close);child.remove();};child.addEventListener('close',cleanup,{once:true});el.addEventListener('close',close,{once:true});
   const minutes=()=>parseRiskDuration(child.querySelector('input').value,child.querySelector('select').value),preview=()=>{try{const next=tools.extend(policy,kind,target,minutes()),updated=riskCommitments(next,target).find(c=>c.id===kind);child.querySelector('[data-extension-date]').textContent=date(updated.until);child.querySelector('[data-extension-error]').textContent='';}catch(e){child.querySelector('[data-extension-date]').textContent='—';child.querySelector('[data-extension-error]').textContent=e.message;}};
   child.addEventListener('input',preview);child.querySelector('[data-extension-close]').onclick=close;child.querySelector('[data-extension-back]').onclick=close;
   child.querySelector('[data-extension-review]').onclick=()=>{try{const amount=minutes(),next=tools.extend(policy,kind,target,amount),updated=riskCommitments(next,target).find(c=>c.id===kind),original=riskCommitments(policy,target).find(c=>c.id===kind)?.until;close();review('Extend '+item.label,updated.until,true,()=>{if(riskCommitments(policy,target).find(c=>c.id===kind)?.until!==original){error('This plan changed. Review its new end date before extending.');return;}policy=tools.extend(policy,kind,target,amount);save();refresh();});}catch(e){child.querySelector('[data-extension-error]').textContent=e.message;}};
   document.body.append(child);child.showModal();preview();child.querySelector('input').focus();
  }
  function openRecovery(kind){
   const target=selected,item=riskCommitments(policy,target).find(c=>c.id===kind);if(!item)return;
   const requestKey=tools.recoveryKey(kind,target),request=policy.recoveryRequests?.[requestKey],child=document.createElement('dialog');let timer;
   child.className='schizo-risk-dialog sr-confirm-dialog sr-recovery-review';child.setAttribute('aria-label','Correct a Risk setup mistake');
   child.innerHTML='<header class="sr-confirm-head"><span>'+icon('lock')+'</span><p class="sr-eyebrow">SETUP CORRECTION</p><button type="button" data-recovery-close aria-label="Close recovery review">'+icon('close')+'</button></header><h3>'+escape(item.label)+'</h3><p>This releases only this protection. Your other plans remain in place. Closing and reducing positions stay available.</p>'+(request?'<div class="sr-confirm-date"><small>REVIEW AVAILABLE AFTER</small><strong>'+escape(date(request.availableAt))+'</strong></div><p class="sr-recovery-reason">'+escape(request.reason)+'</p><p data-recovery-wait></p><label>Type RELEASE MY PROTECTION<input type="text" autocomplete="off" spellcheck="false" maxlength="40" data-recovery-phrase></label><label class="sr-review-ack"><input type="checkbox" data-recovery-ack><span>I understand that releasing this protection can allow new entries'+(kind==='loss'?' and disables this account’s automatic loss closing':'')+'. I am correcting a setup mistake.</span></label>':'<div class="sr-risk-notice"><strong>A deliberate ten-minute review</strong><span>The wait begins when you submit your reason. Protection stays active, including automatic closing, until you return and explicitly release it.</span></div><label>What was configured incorrectly?<textarea data-recovery-reason minlength="20" maxlength="500" rows="3" placeholder="Describe the setting you intended and the mistake you want to correct."></textarea></label>')+'<p class="sr-error" data-recovery-error role="alert"></p><div class="sr-confirm-actions"><button type="button" data-recovery-back>'+(request?'Cancel recovery':'Keep protection')+'</button><button type="button" data-recovery-continue class="sr-primary">'+(request?'Release this protection':'Begin ten-minute review')+'</button></div>';
   const close=()=>child.close(),cleanup=()=>{clearTimeout(timer);if(el._updateRecovery===paint)el._updateRecovery=null;el.removeEventListener('close',close);child.remove();};
   const paint=()=>{if(!request)return;const blocked=tools.pendingClose(policy),waiting=Date.now()<request.availableAt;child.querySelector('[data-recovery-continue]').disabled=blocked||waiting;child.querySelector('[data-recovery-wait]').textContent=blocked?'Automatic closing is still being verified. Recovery is blocked.':waiting?'Your protection is still active. Return after the time above to complete this review.':'The review period has ended. Your protection remains active until you acknowledge and release it.';};
   child.addEventListener('close',cleanup,{once:true});el.addEventListener('close',close,{once:true});el._updateRecovery=paint;
   child.querySelector('[data-recovery-close]').onclick=close;
   child.querySelector('[data-recovery-back]').onclick=()=>{if(request){delete policy.recoveryRequests[requestKey];save();}close();};
   child.querySelector('[data-recovery-continue]').onclick=()=>{try{
    if(request){if(!child.querySelector('[data-recovery-ack]').checked)throw Error('Acknowledge the effect of releasing this protection.');policy=tools.completeRecovery(policy,kind,target,child.querySelector('[data-recovery-phrase]').value);save();close();refresh();}
    else{policy=tools.requestRecovery(policy,kind,target,child.querySelector('[data-recovery-reason]').value,crypto.randomUUID());save();close();openRecovery(kind);}
   }catch(e){child.querySelector('[data-recovery-error]').textContent=e.message;}};
   document.body.append(child);child.showModal();paint();if(request&&request.availableAt>Date.now())timer=setTimeout(paint,request.availableAt-Date.now()+30);child.querySelector('[data-recovery-back]').focus();
  }
  el.addEventListener('click',e=>{const recovery=e.target.closest('[data-risk-recover]');if(recovery)openRecovery(recovery.dataset.riskRecover);const extension=e.target.closest('[data-risk-extend]');if(extension)extendCommitment(extension.dataset.riskExtend);if(e.target.closest('[data-risk-retry]')){const w=controller()?.getWorker(selected);w?.worker?.postMessage({op:'schizo-risk-retry',instanceId:w.instanceId});}});
  document.body.append(el);dialog=el;el.showModal();status();rankStatus();window.dispatchEvent(new Event('schizo-risk-launch-change'));
 }
 function initialize(){
  if(globalThis.__schizoTerminalDeviceOnly&&!globalThis.__schizoTerminalDeviceVault){setTimeout(initialize,100);return;}
  try{const saved=JSON.parse(localStorage.getItem(key)??'null');if(saved?.accounts&&saved?.states&&Array.isArray(saved.blocked))policy={...policy,...saved};policy.ready=true;}catch{policy={...policy,ready:true,paused:true};saveError='Saved Risk settings could not be read. Review your plan before resuming.';}
  committed=structuredClone(policy);globalThis.__schizoRisk={open,allowed:(market,venue)=>riskMarketAllowed(market,accessPolicy(),Date.now(),venue),launcher:()=>({...riskLauncherState(policy,accounts(),Date.now(),saveError),open:!!dialog?.open})};syncWorkers();changed();schedule();
  void refreshRankings();
  window.addEventListener('schizo-risk-controller',syncWorkers);window.addEventListener('schizo-risk-trigger',event=>{selected=event.detail.account;if(dialog?.open)dialog.close();open();});
 }
 initialize();
}
