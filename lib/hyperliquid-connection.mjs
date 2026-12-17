import path from 'node:path';
import {parse} from '@babel/parser';

export function hyperliquidInfoData(response){
 const status=Number(response?.status);
 if(status===429)throw Error('Hyperliquid rate limit reached. Wait a moment and verify again.');
 if(status===415)throw Error('Hyperliquid rejected the request format (HTTP 415). Reopen Schizo Terminal to load the latest connection fix.');
 if(Number.isFinite(status)&&status>=400)throw Error('Hyperliquid account verification failed (HTTP '+status+'). Try again shortly.');
 if(response?.data===undefined)throw Error('Hyperliquid returned no account verification data. Try again.');
 return response.data;
}

// Also serialized into the recovered account form and exchange workers.
// Queries contain public addresses only. Signing keys never enter an info request.
export async function verifyHyperliquidConnection(options,query,walletFromKey,requireAgent=false){
 const address=value=>{const text=String(value??'').trim();if(!/^0x[0-9a-f]{40}$/i.test(text)||/^0x0{40}$/i.test(text))throw Error('Enter a valid wallet address.');return text.toLowerCase();};
 const entered=address(options.applicationId);let owner=entered,signer;
 try{signer=address(walletFromKey(String(options.secret??'').trim()).address);}catch{throw Error('Enter a valid API wallet private key.');}
 if(options.key&&address(options.key)!==signer)throw Error('The API wallet address does not match its private key.');
 let [ownerRole,signerRole]=await Promise.all([query({type:'userRole',user:owner}),query({type:'userRole',user:signer})]);
 // Users often paste the public API wallet shown next to their generated key.
 // Resolve only the exchange-reported owner, then verify both roles again below.
 const resolvedFromAgent=ownerRole?.role==='agent';
 if(resolvedFromAgent){owner=address(ownerRole.data?.user);ownerRole=await query({type:'userRole',user:owner});}
 if(ownerRole?.role==='subAccount')throw Error('Enter your main wallet address'+(/^0x[0-9a-f]{40}$/i.test(ownerRole.data?.master)?' ('+ownerRole.data.master+')':'')+', then select “Trade from a subaccount” and enter this subaccount there.');
 if(ownerRole?.role==='vault')throw Error('Enter your main wallet address, then select “Trade from a subaccount or owned vault” and enter the vault there.');
 if(ownerRole?.role==='missing')throw Error('No Hyperliquid account was found on '+(options.testnet?'Testnet':'Mainnet')+'. Check the network and main wallet address. Activate the account in Hyperliquid first if it is new.');
 if(ownerRole?.role!=='user')throw Error('Hyperliquid could not verify the main wallet’s role. Try again.');
 const agent=signerRole?.role==='agent'&&String(signerRole.data?.user).toLowerCase()===owner;
 if(!agent&&!(signer===owner&&!requireAgent&&signerRole?.role==='user'))throw Error('This API wallet is not authorized for the main wallet on the selected network. Create or approve it in Hyperliquid API settings.');
 let target=owner,vault='';
 if(String(options.vault??'').trim()){
  const requested=String(options.vault).trim(),rows=await query({type:'subAccounts',user:owner});
  if(rows!==null&&!Array.isArray(rows))throw Error('Hyperliquid subaccounts could not be verified. Try again.');
  const matches=(rows??[]).filter(row=>String(row.master).toLowerCase()===owner&&(/^0x[0-9a-f]{40}$/i.test(requested)?String(row.subAccountUser).toLowerCase()===requested.toLowerCase():row.name===requested));
  if(matches.length>1)throw Error('More than one subaccount has that name. Enter its address.');
  if(matches.length===1)vault=address(matches[0].subAccountUser);
  else if(/^0x[0-9a-f]{40}$/i.test(requested)){
   const details=await query({type:'vaultDetails',vaultAddress:address(requested),user:owner});
   if(String(details?.leader).toLowerCase()!==owner||String(details?.vaultAddress).toLowerCase()!==requested.toLowerCase())throw Error('That trading account does not belong to this main wallet.');vault=address(requested);
  }else throw Error('That subaccount does not belong to this main wallet.');
  target=vault;
 }
 const state=await query({type:'clearinghouseState',user:target});
 if(!state?.marginSummary||!Array.isArray(state.assetPositions)||!Number.isFinite(Number(state.marginSummary.accountValue)))throw Error('Hyperliquid account data could not be verified. Try again.');
 if(options.enableSpotMarkets===true){const mode=await query({type:'userAbstraction',user:target});if(!['standard','default','disabled','unifiedAccount'].includes(mode))throw Error('Spot requires Standard or Unified account mode. Portfolio Margin can borrow automatically and is not supported for Spot in Schizo.');}
 return {owner,signer,target,vault,resolvedFromAgent,testnet:options.testnet===true,enableSpotMarkets:options.enableSpotMarkets===true};
}

export function hyperliquidConnectionForm(React,services,props){
 const h=React.createElement,initial=props.initialValues??{},editing=props.isEditing;
 const [values,setValues]=React.useState(()=>({name:initial.name??'',color:initial.color||'#31bda6',applicationId:initial.applicationId??'',apiSecret:initial.apiSecret??'',vault:initial.vault??'',subaccount:!!initial.vault,testnet:initial.testnet===true,enableSpotMarkets:props.exchange==='hyperliquidspot'||initial.enableSpotMarkets===true}));
 const [method,setMethod]=React.useState('manual'),[busy,setBusy]=React.useState(''),[error,setError]=React.useState(''),[review,setReview]=React.useState(null),[visible,setVisible]=React.useState(false),[connected,setConnected]=React.useState('');
 const lifecycle=React.useRef({alive:true,version:0}),pending=React.useRef(false),controller=React.useRef(null);
 React.useEffect(()=>{lifecycle.current.alive=true;return()=>{lifecycle.current.alive=false;lifecycle.current.version++;controller.current?.abort();};},[]);
 const change=(key,value)=>{setValues(old=>({...old,[key]:value}));setReview(null);setError('');};
 const validateName=()=>{const name=values.name.replace(/[\u200B-\u200D\uFEFF]/g,'').trim().replace(/^(['"])(.*)\1$/s,'$2').trim();if(!name)throw Error('Give this connection a name.');const error=props.nameError?.(name);if(error)throw Error(error);return name;};
 const validateTarget=()=>{if(values.subaccount&&!values.vault.trim())throw Error('Enter your subaccount address or name, or turn off “Trade from a subaccount or owned vault” to use your main account.');};
 const query=async body=>{const abort=controller.current,timeout=setTimeout(()=>abort?.abort(),15000);try{const response=await fetch((values.testnet?'https://api.hyperliquid-testnet.xyz':'https://api.hyperliquid.xyz')+'/info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:abort?.signal});if(!response.ok)services.infoData({status:response.status});return services.infoData({status:response.status,data:await response.json()});}finally{clearTimeout(timeout);}};
 const perform=async(label,task)=>{if(pending.current)return;pending.current=true;const generation=++lifecycle.current.version;controller.current=new AbortController();setBusy(label);setError('');try{await task(()=>lifecycle.current.alive&&lifecycle.current.version===generation);}catch(caught){if(lifecycle.current.alive&&lifecycle.current.version===generation)setError(caught?.name==='AbortError'?'The request timed out. Check your connection and try again.':String(caught?.message||'Connection could not be verified.'));}finally{pending.current=false;if(lifecycle.current.alive&&lifecycle.current.version===generation)setBusy('');}};
 const verify=()=>perform('Checking account…',async current=>{
  validateName();validateTarget();
  const result=await services.verify({applicationId:values.applicationId,secret:values.apiSecret,vault:values.subaccount?values.vault:'',testnet:values.testnet,enableSpotMarkets:values.enableSpotMarkets},query,services.walletFromKey,true);
  if(current()){setValues(old=>({...old,applicationId:result.owner}));setReview(result);}
 });
 const connect=()=>perform('Waiting for your wallet…',async current=>{const result=await services.wallet.connectBrowserWallet();if(!result.success)throw Error(result.error||'Wallet connection was declined.');if(current()){setConnected(result.address);change('applicationId',result.address);}});
 const approve=()=>perform('Approve the API wallet in your extension…',async current=>{
  const result=await services.wallet.createAgentWalletWithBrowserWallet(values.applicationId,values.testnet,'Schizo '+crypto.randomUUID().slice(0,8));
  if(!result.success)throw Error(result.error||result.message||'API wallet approval was declined.');
  // Keep the approved key on retry. Never create another agent during Save.
  if(current()){change('apiSecret',result.agentPrivateKey);setReview(null);}
 });
 const save=()=>perform('Saving connection…',async current=>{
  if(!review)return;const name=validateName();validateTarget();
  // Recheck authorization after review; roles may change while the dialog is open.
  const result=await services.verify({applicationId:review.owner,key:review.signer,secret:values.apiSecret,vault:review.vault,testnet:values.testnet,enableSpotMarkets:values.enableSpotMarkets},query,services.walletFromKey,true);
  if(current())await props.onSave({...initial,...values,name,applicationId:result.owner,apiKey:result.signer,apiSecret:values.apiSecret.trim(),vault:result.vault,exchange:props.exchange,enableSpotMarkets:values.enableSpotMarkets===true,testnet:values.testnet===true});
 });
 const disabled=!!busy||props.submitting;
 const field=(label,key,help,type='text')=>h('label',{className:'schizo-hl-field'},h('span',null,label),h('input',{type,autoComplete:'off',spellCheck:false,value:values[key],disabled,onChange:event=>change(key,event.target.value),required:key!=='vault','aria-label':label}),help?h('small',null,help):null);
 const section=(number,title,content)=>h('section',{className:'schizo-connect-section'},h('div',{className:'schizo-connect-section-heading'},h('span',null,number),h('h3',null,title)),content);
 const button=(label,onClick,extra={})=>h('button',{type:'button',onClick,disabled,...extra},label);
 return h('div',{className:'schizo-hl-form','data-testid':'hyperliquid-connection'},
  h('p',{className:'schizo-hl-intro'},'Connect an approved API wallet. Your main wallet stays in your wallet app.'),
  h('ol',{className:'schizo-hl-progress','aria-label':'Connection steps'},h('li',{'data-complete':!!review,'aria-current':!review?'step':undefined},h('span',null,review?'\u2713':'1'),h('div',null,h('strong',null,'Verify API wallet'),h('small',null,'Check ownership and access'))),h('li',{'aria-current':review?'step':undefined},h('span',null,'2'),h('div',null,h('strong',null,'Review and connect'),h('small',null,'Confirm the account below')))),
  section('01','Connection details',h(React.Fragment,null,
   h('div',{className:'schizo-hl-tiles',role:'group','aria-label':'Network'},...[[false,'Mainnet','Trade with real funds'],[true,'Testnet','Practice with test funds']].map(([testnet,title,note])=>button(h(React.Fragment,null,h('strong',null,title),h('small',null,note)),()=>{if(values.testnet===testnet)return;setValues(old=>({...old,testnet,applicationId:'',apiSecret:'',vault:'',subaccount:false}));setConnected('');setReview(null);setError('');},{key:title,'aria-pressed':values.testnet===testnet}))),
   h('div',{className:'schizo-hl-name-row'},field('Connection name','name','A name you will recognize in the account menu.'),h('label',{className:'schizo-hl-field schizo-hl-color'},h('span',null,'Color'),h('input',{type:'color','aria-label':'Connection color',value:/^#[\da-f]{6}$/i.test(values.color)?values.color:'#31bda6',disabled,onChange:event=>change('color',event.target.value)}))),
   h('label',{className:'schizo-hl-check'},h('input',{type:'checkbox',checked:values.enableSpotMarkets,disabled:disabled||props.exchange==='hyperliquidspot',onChange:event=>change('enableSpotMarkets',event.target.checked)}),h('span',null,h('strong',null,'Include Spot markets'),h('small',null,'Perpetuals are included. Spot uses available balances without borrowing. Portfolio Margin is not supported for Spot. You can change this later.'))))),
  section('02','API wallet access',h(React.Fragment,null,
   h('div',{className:'schizo-hl-methods',role:'group','aria-label':'Connection method'},button('API wallet key',()=>{setMethod('manual');setReview(null);},{'aria-pressed':method==='manual'}),button('Browser wallet',()=>{setMethod('browser');setReview(null);},{'aria-pressed':method==='browser',disabled:disabled||!services.wallet.hasEthereumWallet()})),
   !services.wallet.hasEthereumWallet()?h('p',{className:'schizo-hl-intro'},'On desktop, use an API wallet key. Browser wallet setup is available on the web with a wallet extension.'):null,
   method==='browser'?h('div',{className:'schizo-hl-wallet'},h('p',null,'Use MetaMask, Rabby or another installed Ethereum wallet to approve a separate trading key.'),connected?h('p',{className:'schizo-hl-connected'},'Connected · '+connected):button('Connect wallet',connect,{className:'schizo-hl-secondary'}),connected&&!values.apiSecret?button('Create and approve API wallet',approve,{className:'schizo-hl-secondary'}):null):null,
   field('Main wallet address','applicationId','Use the account address from Hyperliquid’s wallet menu. An approved API wallet address is also recognized and its owner is shown for review.'),
   method==='manual'?h('div',{className:'schizo-hl-secret'},field('API wallet private key','apiSecret','Create a separate API wallet in Hyperliquid API settings. Keep your main wallet private key in your wallet app.',visible?'text':'password'),button(visible?'Hide key':'Show key',()=>setVisible(!visible),{'aria-pressed':visible,className:'schizo-hl-reveal'})):values.apiSecret?h('p',{className:'schizo-hl-connected'},'API wallet approved · ready to verify'):null,
   h('a',{href:values.testnet?'https://app.hyperliquid-testnet.xyz/API':'https://app.hyperliquid.xyz/API',target:'_blank',rel:'noopener noreferrer',className:'schizo-hl-link'},'Open Hyperliquid API settings ↗'),
   h('label',{className:'schizo-hl-check'},h('input',{type:'checkbox',checked:values.subaccount,disabled,onChange:event=>change('subaccount',event.target.checked)}),h('span',null,'Trade from a subaccount or owned vault')),
   values.subaccount?field('Trading account address or subaccount name','vault','Use a subaccount you own or a vault you lead. Balances, orders and trades will use this account.'):null)),
  review?section('03','Review connection',h('div',{className:'schizo-hl-review'},review.resolvedFromAgent?h('p',{role:'status'},'API wallet recognized. Its verified main wallet has been filled in below. Review the addresses before connecting.'):null,...[["Network",values.testnet?'Testnet':'Mainnet'],['Main wallet',review.owner],['API wallet',review.signer],['Trading account',review.target],['Markets',values.enableSpotMarkets?'Perpetuals + Spot':'Perpetuals']].map(([label,value])=>h('div',{key:label},h('span',null,label),h('strong',null,value))),h('p',{role:'status'},'Verified. Review these details, then choose Connect account to finish. Your connection has not been saved yet.'))):null,
  busy?h('p',{role:'status',className:'schizo-hl-status'},busy):null,
  error?h('p',{role:'alert',className:'schizo-hl-error'},error):null,
  h('footer',{className:'schizo-hl-footer'},h('small',null,'Encrypted on this device. Revoke API wallet access in Hyperliquid at any time.'),h('div',null,props.onBack?button('Back',props.onBack):null,button('Cancel',props.onCancel),button(review?(editing?'Save connection':'Connect account'):'Verify connection',review?save:verify,{className:'schizo-hl-primary','data-step':review?'2':'1',disabled:disabled||!values.apiSecret.trim()||!values.applicationId.trim()||!values.name.trim()})))
 );
}

const walk=(node,visit)=>{if(!node||typeof node!=='object')return;visit(node);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(child=>walk(child,visit));else if(value?.type)walk(value,visit);}};
const edit=(source,changes)=>{for(const change of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,change.start)+change.text+source.slice(change.end);return source;};

export function patchHyperliquidConnection(source,filename){
 if(['1atqdsms8iom4.js','2suf5m1zb8vad.js'].includes(path.basename(filename))){
  const changes=[];walk(parse(source),node=>{if(node.type!=='FunctionDeclaration'||!source.slice(node.start,node.end).includes('action:{type:"approveAgent"'))return;const text=source.slice(node.start,node.end),response=text.match(/let ([a-z]+)=await fetch/)[1];walk(node,n=>{if(n.type==='IfStatement'&&source.slice(n.test.start,n.test.end)==='"err"===o.status')changes.push({start:n.test.start,end:n.test.end,text:'!'+response+'.ok||o?.status!=="ok"||o.response?.type!=="default"'});});});
  if(changes.length!==1)throw Error('Hyperliquid agent approval response fingerprint changed');return edit(source,changes);
 }
 if(path.basename(filename)!=='1h4j5r5nc5nxu.js')return source;
 const changes=[];let form=0,auto=0,fee=0,steps=0,manual=0;
 walk(parse(source),node=>{
  if(node.type!=='VariableDeclarator'||!node.init)return;
  const text=source.slice(node.init.start,node.init.end);
  if(node.id.name==='H'&&text.includes('approveBuilderFeeWithBrowserWallet')&&text.includes('walletAddress:')){fee++;changes.push({start:node.init.start,end:node.init.end,text:'()=>null'});}
  if(node.id.name==='ew'&&text==='["connect","builder-fee","create-wallet","details"]'){steps++;changes.push({start:node.init.start,end:node.init.end,text:'[]'});}
  if(node.id.name==='eA'&&text.includes('createAgentWalletWithBrowserWallet')&&text.includes('checkBuilderFeeApproved')){auto++;changes.push({start:node.init.start,end:node.init.end,text:'()=>null'});}
  if(node.id.name==='eE'&&text.includes('trade.manual-step1-title')){manual++;changes.push({start:node.init.start,end:node.init.end,text:'()=>null'});}
  if(node.id.name==='eP'&&text.includes('eI.default.formWrapper')){
   form++;const fn=node.init.arguments[0],returns=fn.body.body.filter(n=>n.type==='ReturnStatement');if(returns.length!==1)throw Error('Hyperliquid form return fingerprint changed');
   const insert=returns[0].start-node.init.start;
   let replacement=text.slice(0,insert)+'if(eB)return (0,t.jsx)(SchizoHyperliquidConnection,{exchange:ep,isEditing:u,initialValues:{...m,...f.getFieldsValue()},nameError:name=>(0,b.getAvailableExchanges)().includes(name)?"Choose a connection name different from the exchange identifier.":$.some(account=>account.name.toLowerCase()===name.toLowerCase()&&(!u||account.name!==m?.name))?"An account with this name already exists.":"",onSave:eh,onBack:i,onCancel:o,submitting:eg},J??ep);'+text.slice(insert);
   const retired=[];walk(parse('('+replacement+')'),child=>{if(child.type==='LogicalExpression'){const fragment=replacement.slice(child.start-1,child.end-1);if(fragment.startsWith('("hyperliquid"===ep||"hyperliquidspot"===ep)&&')&&fragment.includes('eI.default.builderFeeWrapper'))retired.push({start:child.start-1,end:child.end-1,text:'null'});}});if(retired.length!==1)throw Error('Hyperliquid manual fee gate changed');replacement=edit(replacement,retired);
   const gate='n=e&&!!r,a=n&&!1===X,o=n&&null===X';if(replacement.split(gate).length!==2)throw Error('Hyperliquid submit fee gate changed');replacement=replacement.replace(gate,'n=!1,a=!1,o=!1');
   changes.push({start:node.init.start,end:node.init.end,text:'(()=>{const services={wallet:em,walletFromKey:key=>new (e.i(654238).ethers.Wallet)(key),infoData:('+hyperliquidInfoData.toString()+'),verify:('+verifyHyperliquidConnection.toString()+')};const SchizoHyperliquidConnection=props=>('+hyperliquidConnectionForm.toString()+')(r,services,props);return '+replacement+';})()'});
  }
 });
 if(form!==1||fee!==1||auto!==1||steps!==1||manual!==1)throw Error('Hyperliquid setup fingerprint changed: '+JSON.stringify({form,fee,auto,steps,manual}));
 return edit(source,changes);
}
