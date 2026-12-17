const labels={binance:'Standard Futures',binancepm:'Portfolio Margin'};
export function binanceSetupFailure(attempts){
 const detail=attempts.map(a=>labels[a.exchange]+': '+String(a.error).slice(0,700)).join('\n'),text=attempts.at(-1)?.error??'Binance could not verify the account.';
 if(/-1021|timestamp|recvWindow|device clock/i.test(text))return {kind:'clock',title:'Check your device clock',message:'Synchronize your device date and time, then retry. Binance rejected the request timestamp.',detail};
 if(/-1003|-1015|429|rate.?limit|too many requests/i.test(text))return {kind:'rate',title:'Binance asked us to wait',message:'Wait for Binance’s request limit to reset, then retry. Your connection has not been saved.',detail};
 if(/-2015|-1022|Invalid API-key|permissions|signature|allowed IP|API secret/i.test(text))return {kind:'access',title:'Binance could not verify this key',message:'Check the key, Reading and trading permissions, and its allowed IPs. If you recently changed account mode, create a new API key after the change.',detail};
 if(/wallet could not be verified/i.test(text))return {kind:'wallet',title:'The wallet could not be verified',message:'Binance accepted the account check, but did not return a usable wallet balance. Retry before connecting.',detail};
 return {kind:'connection',title:'Could not reach or verify Binance',message:'Check your connection and retry. If the problem continues, review Binance’s response below.',detail};
}

// Temporary validators reuse the existing signer and transport. No account mode,
// permissions or orders are changed; the input changes only after verification.
export function createBinanceAutoValidator(account,createExchange,{onState=()=>{}}={}){
 let active=null,disposed=false,running=false;
 const update=state=>{if(!disposed)onState(state);},dispose=()=>{if(disposed)return;disposed=true;const candidate=active;active=null;candidate?.dispose();};
 return {dispose,async validateAccount(){
  if(disposed)throw Error('Connection setup was closed.');if(running)throw Error('Binance verification is already running.');running=true;
  const modes=account.testnet?['binance']:account.exchange==='binancepm'?['binancepm','binance']:['binance','binancepm'],attempts=[];
  try{for(const exchange of modes){
   if(disposed)throw Error('Connection setup was closed.');update({phase:'checking',mode:exchange,label:labels[exchange]});
   let result,error='';try{
    active=await createExchange({...account,exchange,testnet:!!account.testnet});if(disposed)throw Error('Connection setup was closed.');
    result=await active.validateAccount();error=result?.error||'';
    if(!error&&!Number.isFinite(result?.balance?.total))error='The wallet could not be verified.';
   }catch(reason){error=String(reason?.response?.data?.msg||reason?.message||reason);}finally{active?.dispose();active=null;}
   if(disposed)throw Error('Connection setup was closed.');
   if(!error){account.exchange=exchange;update({phase:'verified',mode:exchange,label:labels[exchange]});return {...result,error:'',detectedExchange:exchange};}
   attempts.push({exchange,error});
   // A credential/permission rejection can mean the other account mode. Never
   // reinterpret clock errors, rate limits or failed transports as a mode signal.
   if(!/-2015|Invalid API-key, IP, or permissions|rejected Portfolio Margin access/i.test(error)||/secondary/i.test(error))break;
  }
  const error=binanceSetupFailure(attempts);update({phase:'error',...error});return {error:error.message,setupError:error};
  }finally{running=false;}
 }};
}
