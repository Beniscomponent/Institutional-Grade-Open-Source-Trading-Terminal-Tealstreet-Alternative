import {marketAssetClass} from './market-classes.mjs';
// Shared by the settings UI and the serialized order worker. No network access.
export function createRiskPolicyTools(classify=typeof marketAssetClass==='function'?marketAssetClass:()=>''){
 const clone=value=>JSON.parse(JSON.stringify(value)),validMinutes=value=>Number.isInteger(value)&&value>=1&&value<=525600;
 // Normalize exchange-prefixed symbols and Bybit delivery suffixes before quote removal.
 const coin=value=>{
  let symbol=String(value??'').trim().toUpperCase().split(':').pop();
  symbol=symbol.replace(/(?:[-_/](?:\d{2}[A-Z]{3}\d{2}|\d{6,8}|PERP))$/,'').replace(/(?:USDT|USDC|USD)([FGHJKMNQUVXZ]\d{2})$/,m=>m.replace(/[FGHJKMNQUVXZ]\d{2}$/,''));
  symbol=symbol.split(/[/_-]/)[0].replace(/^(.+?)(?:USDT|USDC|BUSD|USD|EUR|BTC|ETH)$/,'$1');
  return symbol.replace(/^(?:1000000|10000|1000)(?=[A-Z])/,'');
 };
 // Use the same classification as the market table, including venue-specific
 // symbols such as SPY, xyz:GOLD and 1000PEPE. Only filter the relevant asset class.
 function marketRestriction(market,venue,policy,t=Date.now()){
  const cutoff=policy?.top50Only?50:policy?.top100Only?100:0;
  if(!cutoff&&!policy?.hideLegacy)return '';
  const info=market?.info??{};
  const exchange=venue||market?.exchange||(info.symbolType!=null?'bybit':info.underlyingType?'binance':'');
  const type=classify(market,exchange)||market?.assetClass;
  if(type&&type!=='Crypto')return policy.hideLegacy?'Legacy markets are disabled in Risk.':'';
  if(!cutoff)return '';
  const ranking=policy.marketRanks;
  if(!Number.isFinite(ranking?.asOf)||t-ranking.asOf>=6*3600_000||!Array.isArray(ranking.symbols)||ranking.symbols.length<cutoff)
   return 'Top '+cutoff+' rankings unavailable. New crypto entries are paused.';
  const symbol=market?.base?String(market.base).toUpperCase().split(':').pop():coin(market?.symbol??market);
  const base=symbol.replace(/^(?:1000000|100000|10000|1000)(?=[A-Z])/,'');
  const ranked=value=>{const index=ranking.symbols.indexOf(value);return index>=0&&index<cutoff;};
  return ranked(base)||ranked(symbol)?'':'Only top '+cutoff+' crypto assets by market cap are enabled in Risk.';
 }
 const active=(until,t)=>Number.isFinite(until)&&until>t;
 const marketActive=(policy,t=Date.now())=>!policy.marketUntil||active(policy.marketUntil,t);
 const paused=(policy,t=Date.now())=>policy.paused===true||active(policy.pauseUntil,t);
 const balanceValues=balance=>{
  if(balance?.riskFresh===false)return null;
  if(!Number.isFinite(balance?.total)||!Number.isFinite(balance?.upnl))return null;
  const raw=balance.walletUsd??balance.info?.totalWalletBalance,wallet=raw!==undefined&&raw!==null&&String(raw).trim()!==''&&Number.isFinite(Number(raw))?Number(raw):balance.total;
  return {wallet,equity:wallet+balance.upnl,upnl:balance.upnl};
 };
 const recoveryKey=(kind,account)=>kind==='loss'?'loss:'+account:kind;
 const recoverySignature=(policy,kind,account)=>JSON.stringify(kind==='market'?[policy.focus===true,policy.focusCoins??['BTC','ETH'],policy.blocked??[],policy.marketUntil??0,policy.marketLockUntil??0]:kind==='pause'?[policy.paused===true,policy.pauseUntil??0,policy.pauseLockUntil??0]:[policy.accounts?.[account],policy.states?.[account]?.lockedUntil??0,policy.states?.[account]?.triggeredAt??0]);
 const pendingClose=policy=>Object.values(policy.states??{}).some(state=>state.triggeredAt&&(['closing','verifying'].includes(state.status)||!!state.error));
 const recoveryAllowed=(previous,next,kind,account,t=Date.now())=>{
  const key=recoveryKey(kind,account),request=previous?.recoveryRequests?.[key],done=next?.recoveryCompletions?.[key];
  return !!request&&request.kind===kind&&request.account===(kind==='loss'?account:'')&&Number.isFinite(request.requestedAt)&&request.availableAt>=request.requestedAt+600000&&t>=request.availableAt&&done?.id===request.id&&done.signature===request.signature&&request.signature===recoverySignature(previous,kind,account)&&!pendingClose(previous);
 };
 function requestRecovery(policy,kind,account,reason,id,t=Date.now()){
  const until=kind==='market'?policy.marketLockUntil:kind==='pause'?policy.pauseLockUntil:kind==='loss'?Math.max(policy.accounts?.[account]?.lockUntil??0,policy.states?.[account]?.lockedUntil??0):0;
  if(!active(until,t))throw Error('This commitment has ended. Use its normal controls.');
  if(pendingClose(policy))throw Error('Recovery is unavailable until automatic closing is verified.');
  reason=String(reason??'').trim();if(reason.length<20||reason.length>500)throw Error('Explain the setup mistake in 20 to 500 characters.');
  if(typeof id!=='string'||id.length<8)throw Error('A recovery reference is required.');
  const result=clone(policy),key=recoveryKey(kind,account);result.recoveryRequests??={};
  if(result.recoveryRequests[key])throw Error('A recovery request already exists. Continue or cancel it first.');
  result.recoveryRequests[key]={id,kind,account:kind==='loss'?account:'',reason,requestedAt:t,availableAt:t+600000,signature:recoverySignature(policy,kind,account)};
  return result;
 }
 function completeRecovery(policy,kind,account,ack,t=Date.now()){
  if(ack!=='RELEASE MY PROTECTION')throw Error('Type RELEASE MY PROTECTION exactly to acknowledge the change.');
  const result=clone(policy),key=recoveryKey(kind,account),request=policy.recoveryRequests?.[key];
  if(!request)throw Error('Begin a recovery review first.');
  result.recoveryCompletions??={};result.recoveryCompletions[key]={id:request.id,signature:request.signature,at:t};
  if(!recoveryAllowed(policy,result,kind,account,t))throw Error(pendingClose(policy)?'Automatic closing must be verified before recovery.':'The wait has not ended or this commitment changed. Cancel and begin a new review.');
  if(kind==='market')Object.assign(result,{focus:false,blocked:[],marketUntil:0,marketLockUntil:0});
  if(kind==='pause')Object.assign(result,{paused:false,pauseUntil:0,pauseLockUntil:0});
  if(kind==='loss'){delete result.accounts[account];delete result.states[account];}
  delete result.recoveryRequests[key];return result;
 }
 const later=(previous,next,t)=>Number.isFinite(next)&&next>previous&&next<=t+525600*60000?next:previous;
 function protect(previous,next,t=Date.now()){
  const result=clone(next);if(!previous)return result;
  if(active(previous.marketLockUntil,t)&&!recoveryAllowed(previous,next,'market','',t)){const until=later(previous.marketLockUntil,next.marketLockUntil,t);for(const key of ['focus','focusCoins','blocked','marketUntil','marketMinutes','marketLockUntil'])result[key]=clone(previous[key]??(key==='blocked'?[]:null));if(until>previous.marketLockUntil){result.marketLockUntil=until;result.marketUntil=Math.max(previous.marketUntil??0,until);result.marketMinutes=Math.ceil((result.marketUntil-t)/60000);}}
  if(active(previous.pauseLockUntil,t)&&!recoveryAllowed(previous,next,'pause','',t)){const until=later(previous.pauseLockUntil,next.pauseLockUntil,t);for(const key of ['paused','pauseUntil','pauseMinutes','pauseLockUntil'])result[key]=previous[key];if(until>previous.pauseLockUntil){result.pauseLockUntil=until;result.pauseUntil=Math.max(previous.pauseUntil??0,until);result.pauseMinutes=Math.ceil((result.pauseUntil-t)/60000);}}
  result.accounts??={};for(const [name,rule]of Object.entries(previous.accounts??{}))if(active(rule.lockUntil,t)&&!recoveryAllowed(previous,next,'loss',name,t)){const candidate=next.accounts?.[name];result.accounts[name]=clone(rule);result.accounts[name].lockUntil=later(rule.lockUntil,candidate?.lockUntil,t);if(validMinutes(candidate?.cooldownMinutes)&&candidate.cooldownMinutes>rule.cooldownMinutes)result.accounts[name].cooldownMinutes=candidate.cooldownMinutes;}
  return result;
 }
 function extend(policy,kind,account,minutes,t=Date.now()){
  if(!validMinutes(minutes))throw Error('Choose extra time from 1 minute to 365 days.');
  const result=clone(policy),rule=result.accounts?.[account],state=result.states?.[account],original=kind==='market'?result.marketLockUntil:kind==='pause'?result.pauseLockUntil:kind==='loss'?Math.max(rule?.lockUntil??0,state?.lockedUntil??0):0;
  if(!active(original,t))throw Error('This commitment has ended. Set a new plan instead.');
  const until=original+minutes*60000;if(until>t+525600*60000)throw Error('The extended end date must be within 365 days.');
  if(kind==='market'){result.marketLockUntil=until;result.marketUntil=Math.max(result.marketUntil??0,until);result.marketMinutes=Math.ceil((until-t)/60000);}
  if(kind==='pause'){result.pauseLockUntil=until;result.pauseUntil=Math.max(result.pauseUntil??0,until);result.pauseMinutes=Math.ceil((until-t)/60000);}
  if(kind==='loss'){if(rule){const cooldown=rule.cooldownMinutes+minutes;if(!validMinutes(cooldown))throw Error('The total trading cooldown must be within 365 days.');rule.lockUntil=Math.max(rule.lockUntil??0,until);rule.cooldownMinutes=cooldown;}if(active(state?.lockedUntil,t))state.lockedUntil=until;}
  return protect(policy,result,t);
 }
 return {coin,marketRestriction,validMinutes,active,marketActive,paused,protect,extend,balanceValues,recoveryKey,recoveryAllowed,requestRecovery,completeRecovery,pendingClose,end:(minutes,t=Date.now(),utc=false)=>utc&&minutes===1?(Math.floor(t/86400000)+1)*86400000:t+minutes*60000};
}
export function parseRiskDuration(value,unit='minutes'){
 const minutes=Number(value)*({minutes:1,hours:60,days:1440}[unit]??NaN);
 if(!createRiskPolicyTools().validMinutes(minutes))throw Error('Choose a duration from 1 minute to 365 days, using whole minutes.');
 return minutes;
}
