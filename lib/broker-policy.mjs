// No broker/referral attribution leaves this independent local host.
import {legacyProductKey} from './brand-compat.mjs';
import {assertLighterTransport,browserLighterPolicySource} from './lighter-policy.mjs';
export const brokerHeaders=new Set(['referer','referrer','x-referer','x-referrer','x-source-key','x-channel-api-code','x-broker-id','x-broker-code','broker-id','broker-code','kc-api-partner','kc-api-partner-sign','kc-api-partner-verify','kc-broker-name','paradex-partner','x-phemex-request-source','x-gate-channel-id','poly-builder-api-key','poly-builder-signature','poly-builder-timestamp','poly-builder-passphrase','poly-builder-code']);
for(const header of ['poly_builder_api_key','poly_builder_signature','poly_builder_timestamp','poly_builder_passphrase','poly_builder_code'])brokerHeaders.add(header);
export const brokerIds=['x-s3vFFRQp','b3cdedc0a20880ba','e847386590ce4dBC','ab82cb09-cfec-4473-80a3-b740779d0644','e708a644-9ce5-46c6-b50c-74b15f62d8ca','3zexp','AA73 N84G 7YOF J26Y','AA73N84G7YOFJ26Y','0xea629e1e8534B82f704A818643F2DAF38cB7Fd4d','0x76676949EA8f83A3a461AdfefD9a8C35d8e41fba','0x79a52a6658c23cF7e7Fe4fE43Ff91c5195Eb86Ca','0xb0108ae4c07218ce320e5e22dd911a01c2042162','0xee8f3559f298fffa79b8253437969d15b5dccff3'];
export const zeroBuilderCode='0x'+'0'.repeat(64);
const forbiddenKeys=new Set(['broker','brokerid','brokercode','brokertag','ordertag','partnerid','partnercode','builder','buildercode','builderfee','builderfeeint','builderfeerate','builderaddress','builderaccountid','integratoraccountindex','integratormakerfee','integratortakerfee','referralcode','affiliateid']);
const unsupportedWrites=/(^|\.)(grvt\.io|orderly\.(org|network)|asterdex\.com|apex\.exchange)$/;
export function assertNoAttribution(input,method='GET',body){
 const url=new URL(input),raw=typeof body==='string'?body:body==null?'':typeof Buffer!=='undefined'&&Buffer.isBuffer(body)?body.toString('utf8'):JSON.stringify(body);
 assertLighterTransport(url,method,raw);
 const known=text=>text.toLowerCase().includes(legacyProductKey)||/schizoterminal|tealsalsa|tealkodiak|tealmode|tealwhat/i.test(text)||brokerIds.some(id=>text.toLowerCase().includes(id.toLowerCase()));
 const websocket=method.toUpperCase()==='WS';
 let creates=!['GET','HEAD','DELETE','OPTIONS'].includes(method.toUpperCase())&&!/cancel|amend|modify|\/info$|query|status/i.test(url.pathname);
 if(websocket){let packet;try{packet=JSON.parse(raw);}catch{if(!['ping','pong'].includes(raw.trim()))throw Error('Opaque packets are disabled in broker-free mode');}const operation=[packet?.op,packet?.method,packet?.type,packet?.action?.type].filter(v=>typeof v==='string').join(' ');creates=!/cancel|amend|modify|query|status|list|get[._]?order|order[._]?get/i.test(operation);}
 const references=new Set(['orderlinkid','clientorderid','newclientorderid','origclientorderid','clordid','clientalgoid','clientoid','algoclordid']);
 if(!['GET','HEAD'].includes(method.toUpperCase())&&/(?:^|\/)(?:authorize_builder|approve_builder|approve_integrator|set_referrer)(?:\/|$)/i.test(url.pathname))throw Error('Broker fee approval and referral binding are disabled');
 if(!websocket&&!['GET','HEAD','OPTIONS'].includes(method.toUpperCase())&&unsupportedWrites.test(url.hostname)&&!/^\/(info|auth\/|v1\/auth\/|auth$)/.test(url.pathname))throw Error('Broker-free order signing has not been verified for this venue');
 function inspect(value,depth=0,parentKey=''){
  if(depth>12)throw Error('Broker-free policy cannot inspect this nested payload');
  if(typeof value==='string'){if(!creates&&references.has(parentKey))return;if(known(value))throw Error("Broker-free policy rejected Schizo Terminal attribution");if(value.startsWith('{')||value.startsWith('[')){try{inspect(JSON.parse(value),depth+1);}catch(error){if(! (error instanceof SyntaxError))throw error;}}return;}
  if(!value||typeof value!=='object')return;
  for(const [key,item]of Object.entries(value)){
   const normalized=key.toLowerCase().replace(/[-_]/g,'');
   if(unsupportedWrites.test(url.hostname)&&['op','method','type'].includes(normalized)&&/(?:^|[./_])(order(?:[._]?(?:create|place|submit))?|create[._]?order|submit|send[._]?tx(?:batch)?|private\/(?:buy|sell)|approve)(?:$|[./_])/i.test(String(item)))throw Error('Broker-free order signing has not been verified for this venue');
   if(/lighter|zklighter/.test(url.hostname)&&normalized==='txtype'&&Number(item)===45)throw Error('Integrator fee approval is disabled');
   const neutralBuilder=normalized==='builder'&&(url.hostname==='polymarket.com'||url.hostname.endsWith('.polymarket.com'))&&item===zeroBuilderCode;
   if(!neutralBuilder&&(forbiddenKeys.has(normalized)||brokerHeaders.has(key.toLowerCase())||(normalized==='tag'&&(url.hostname==='okx.com'||url.hostname.endsWith('.okx.com'))))&&item!==undefined&&item!==null&&item!==''&&item!==0&&item!==false)throw Error('Broker-free policy rejected attribution field '+key);
   if(normalized==='type'&&/approveBuilderFee|approveIntegrator|setReferrer|registerReferralCode/i.test(String(item)))throw Error('Broker fee approval and referral binding are disabled');
   if(normalized==='l2txattributes'&&item&&typeof item==='object'&&Object.keys(item).some(k=>['1','2','3'].includes(k)))throw Error('Integrator attribution is disabled');
   inspect(item,depth+1,normalized);
  }
 }
 // Inspect every occurrence: collapsing duplicate form/query keys could hide a
 // broker value behind a later empty value while the exchange uses the first.
 for(const [key,value]of url.searchParams)inspect({[key]:value});
 if(raw){try{inspect(JSON.parse(raw));}catch(error){if(!(error instanceof SyntaxError))throw error;else if(raw.includes('=')){for(const[key,value]of new URLSearchParams(raw))inspect({[key]:value});}else if(known(raw))throw Error('Broker-free policy rejected opaque attribution');}}
}

// Direct browser traffic must enforce the same outbound policy as the gateway.
export const browserBrokerPolicySource=()=>`(()=>{const legacyProductKey=${JSON.stringify(legacyProductKey)},brokerHeaders=new Set(${JSON.stringify([...brokerHeaders])}),brokerIds=${JSON.stringify(brokerIds)},zeroBuilderCode=${JSON.stringify(zeroBuilderCode)},forbiddenKeys=new Set(${JSON.stringify([...forbiddenKeys])}),unsupportedWrites=${unsupportedWrites.toString()},assertLighterTransport=${browserLighterPolicySource()};return ${assertNoAttribution.toString()};})()`;
