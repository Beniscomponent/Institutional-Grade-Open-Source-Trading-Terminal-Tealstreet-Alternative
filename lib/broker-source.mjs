import {parse} from '@babel/parser';
import {generate} from '@babel/generator';
import path from 'node:path';
import {brokerHeaders,brokerIds,zeroBuilderCode} from './broker-policy.mjs';

const normalize=key=>String(key??'').toLowerCase().replace(/[-_]/g,'');
const dropped=new Set(['brokerid','brokercode','brokertag','ordertag','partnerid','partnercode','builderfee','builderfeeint','builderfeerate','integratoraccountindex','integratormakerfee','integratortakerfee']);
const memberName=node=>['MemberExpression','OptionalMemberExpression'].includes(node?.type)?(node.computed?node.property.value:node.property.name):null;
const propertyName=node=>node?.computed?node.key?.value:node.key?.name??node.key?.value;
const empty=()=>({type:'UnaryExpression',operator:'void',prefix:true,argument:{type:'NumericLiteral',value:0}});
const literal=value=>({type:typeof value==='number'?'NumericLiteral':'StringLiteral',value});
const constantFunction=value=>({type:'ArrowFunctionExpression',async:false,params:[],body:value});
const disabledApproval=()=>parse('(async()=>({success:false,message:"Broker attribution is disabled in this terminal"}))').program.body[0].expression;
const disabledResolvers=new Set(['resolveAsterBuilderFeeConfig','resolveLighterBuilderFeeConfig','createGrvtBuilderInfo']);
const approvalFunctions=new Set(['approveBuilderFeeWithBrowserWallet','authorizeGrvtBuilderWithBrowserWallet','approveAsterBuilderFeeWithBrowserWallet','approveLighterBuilderFeeWithBrowserWallet','prepareLighterBuilderApprovalContext','submitLighterBuilderApprovalWithL1Signature']);

export function patchBrokerAttribution(source,filename){
 // Include dynamic header setters, Kraken's broker field and Polymarket's
 // builderCode. The previous short fingerprint skipped these adapters entirely.
 if(!/broker|builderFee|builder_fee|builderCode|integrator|X-Referer|X-SOURCE-KEY|X-CHANNEL-API-CODE|PARADEX-PARTNER|POLY_BUILDER|x-phemex-request-source|x-gate-channel-id|order_tag|x-s3vFFRQp|SchizoTerminal_/i.test(source))return source;
 const ast=parse(source,{sourceType:'unambiguous',plugins:['typescript','jsx']});let changed=false;
 const polymarket=path.basename(filename)==='1vovvg2z8dxaz.js';
 const attributionKey=key=>dropped.has(normalize(key))||brokerHeaders.has(String(key).toLowerCase());
 function visit(node){
  if(!node||typeof node!=='object')return node;
  if(node.type==='ObjectExpression')node.properties=node.properties.filter(prop=>{
   const key=propertyName(prop),value=prop.value;
   // Polymarket signs a required bytes32 field. Zero it before signing and keep
   // the typed-data/serializer shape; removing the field breaks V2 signatures.
   if(polymarket&&key==='builder'){prop.value=literal(zeroBuilderCode);prop.shorthand=false;changed=true;return true;}
   const remove=attributionKey(key)||(key==='broker'&&brokerIds.includes(value?.value))||(key==='tag'&&(memberName(value)==='BROKER_ID'||brokerIds.includes(value?.value)))||(key==='builder'&&!['BooleanLiteral','ArrayExpression'].includes(value?.type));
   if(remove)changed=true;return !remove;
  });
  if(node.type==='AssignmentExpression'&&(attributionKey(memberName(node.left))||['builder','builderCode'].includes(memberName(node.left))||(memberName(node.left)==='broker'&&brokerIds.includes(node.right?.value)))){changed=true;return empty();}
  if(node.type==='CallExpression'&&['set','append','setHeader'].includes(memberName(node.callee))&&attributionKey(node.arguments[0]?.value)){
   changed=true;return visit(node.callee.object);
  }
  if(node.type==='ClassProperty'&&propertyName(node)==='getBuilderInfo'&&['3ih5w99-ecxls.js','3-x3ugnitkidw.js'].includes(path.basename(filename))){
   node.value={...constantFunction(empty()),async:true};changed=true;
  }
  // Replace exported approval functions too, so no wallet prompt can authorize
  // an old builder before a network guard gets a chance to reject the request.
  if(node.type==='CallExpression'&&memberName(node.callee)==='s'&&node.arguments[0]?.type==='ArrayExpression'){
   const entries=node.arguments[0].elements;
   for(let index=0;index<entries.length-2;index++){
    if(entries[index]?.type!=='StringLiteral'||entries[index+1]?.type!=='NumericLiteral'||entries[index+1].value!==0)continue;
    const key=entries[index].value;
    if(approvalFunctions.has(key)){entries[index+2]=disabledApproval();changed=true;}
    else if(disabledResolvers.has(key)){entries[index+2]=constantFunction(empty());changed=true;}
    else if(key==='getBuilderAddress'||key==='getGrvtBuilderAddress'||/^SCHIZO_TERMINAL_BUILDER_ADDRESS_/.test(key)){entries[index+2]=key.startsWith('get')?constantFunction(literal('0x'+'0'.repeat(40))):literal('0x'+'0'.repeat(40));changed=true;}
    else if(key==='SCHIZO_TERMINAL_BUILDER_FEE'||key==='LIGHTER_INTEGRATOR_TAKER_FEE_VALUE'||key==='DEFAULT_GRVT_BUILDER_FEE_RATE'){entries[index+2]=literal(0);changed=true;}
    else if(/^SCHIZO_TERMINAL_LIGHTER_INTEGRATOR_ACCOUNT_INDEX_/.test(key)){entries[index+2]=literal('');changed=true;}
    else if(key==='resolveHyperliquidBuilder'){entries[index+2]=constantFunction(parse('({address:"0x'+'0'.repeat(40)+'",feeTenthsBps:0})').program.body[0].expression);changed=true;}
    else if(key==='isKnownHyperliquidBuilder'){entries[index+2]=constantFunction({type:'BooleanLiteral',value:false});changed=true;}
   }
  }
  if(node.type==='StringLiteral'){
   if(node.value.startsWith('SchizoTerminal_')){node.value='local_'+node.value.slice('SchizoTerminal_'.length);delete node.extra;changed=true;}
   if(node.value==='x-s3vFFRQp'){node.value='local_';delete node.extra;changed=true;}
   else if(brokerIds.includes(node.value)){node.value='';delete node.extra;changed=true;}
   else if(node.value==='158385'&&path.basename(filename)==='2agylozje29l8.js'){node.value='';delete node.extra;changed=true;}
   else if(node.value==='Schizo Terminal'&&path.basename(filename)==='1ucvf4yllegyk.js'){node.value='Local';delete node.extra;changed=true;}
  }
  for(const [key,value]of Object.entries(node)){if(['loc','start','end','extra','comments','tokens','leadingComments','trailingComments','innerComments'].includes(key))continue;if(Array.isArray(value))node[key]=value.map(visit);else if(value&&typeof value==='object'&&value.type)node[key]=visit(value);}
  return node;
 }
 visit(ast);return changed?generate(ast,{compact:true,comments:false}).code:source;
}
