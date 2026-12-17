import path from 'node:path';import {parse} from '@babel/parser';
const bundles=new Set(['0ska15o5v1yqi.js','16uhu169e8qc2.js','3qlb864-6m5y9.js','3sorjbyjjo41_.js']);

// The compatibility log-token endpoint is discard-only, not an ingest service.
// Do not allocate upload batches or retry that retired transport. Exchange
// emitter logs, local consoles, order errors and the Exchange Log UI are separate.
export function patchDiscardLogging(source,filename){
 if(!bundles.has(path.basename(filename)))return source;
 const edits=[];let enqueue=0,start=0;
 const walk=n=>{if(!n||typeof n!=='object')return;
  if(n.type==='VariableDeclarator'&&n.init?.type==='ArrowFunctionExpression'&&source.slice(n.init.start,n.init.end).includes('Error in pushLogsToQueue')){enqueue++;edits.push({start:n.init.start,end:n.init.end,text:'()=>{}'});}
  if(n.type==='CallExpression'&&n.arguments[0]?.type==='ArrayExpression'){
   const values=n.arguments[0].elements,index=values.findIndex(v=>v?.value==='startLoggingToGrafana');
   if(index>=0){const value=values[index+2];if(value?.type!=='ArrowFunctionExpression')throw Error('Legacy log initializer changed');start++;edits.push({start:value.start,end:value.end,text:'()=>()=>{}'});}
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);
 };walk(parse(source));if(enqueue!==1||start!==1)throw Error('Legacy logging fingerprint changed');
 for(const e of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,e.start)+e.text+source.slice(e.end);
 return source;
}
