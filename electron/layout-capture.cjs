const fs=require('node:fs');
const path=require('node:path');

const layoutReads=['getBoundingClientRect','getClientRects','offsetParent','offsetWidth',
 'offsetHeight','clientWidth','clientHeight','scrollWidth','scrollHeight','getComputedStyle'];

// This function runs in the terminal's own renderer for a single requested
// sample. Retain only slow reads and source locations from this app's origin.
function sampleLayoutReads(operations){
 const started=performance.now(),entries=[],restore=[];
 const localOrigin=location.origin;
 function install(owner,key,frame){
  const descriptor=Object.getOwnPropertyDescriptor(owner,key);
  const native=descriptor?.get??descriptor?.value;
  if(!descriptor?.configurable||typeof native!=='function')return;
  function read(...args){
   const before=performance.now();
   const value=Reflect.apply(native,this,args);
   const duration=performance.now()-before;
   if(duration>=16&&entries.length<180)try{
    const stack=[];
    for(const line of (new Error().stack??'').split('\n')){
     const match=line.match(/(https?:\/\/[^\s)]+):(\d+):(\d+)\)?$/);
     if(!match)continue;
     try{
      const url=new URL(match[1]);
      if(url.origin!==localOrigin)continue;
      stack.push({source:url.pathname,line:Number(match[2]),column:Number(match[3])});
     }catch{}
     if(stack.length===8)break;
    }
    entries.push({operation:key,frame,startTime:before-started,duration,stack});
   }catch{}
   return value;
  }
  const field=descriptor.get?'get':'value';
  try{Object.defineProperty(owner,key,{...descriptor,[field]:read});}catch{return;}
  restore.push(()=>{
   try{if(Object.getOwnPropertyDescriptor(owner,key)?.[field]===read)Object.defineProperty(owner,key,descriptor);}catch{}
  });
 }
 function instrument(target,frame){
  for(const key of operations){
   if(key==='getComputedStyle')install(target,key,frame);
   else if(key.startsWith('offset'))install(target.HTMLElement.prototype,key,frame);
   else install(target.Element.prototype,key,frame);
  }
 }
 instrument(window,'terminal');
 for(const frame of [...document.querySelectorAll('iframe[id^="tradingview"]')].slice(0,4)){
  try{if(frame.contentWindow.location.origin===localOrigin)instrument(frame.contentWindow,'chart');}catch{}
 }
 return new Promise(resolve=>{
  let finished=false;
  const finish=()=>{
   if(finished)return;
   finished=true;
   clearTimeout(timer);
   window.removeEventListener('pagehide',finish);
   for(const undo of restore.reverse())undo();
   resolve({duration:performance.now()-started,entries});
  };
  const timer=setTimeout(finish,15000);
  window.addEventListener('pagehide',finish,{once:true});
 });
}

function sanitizeLayoutSample(value){
 const duration=n=>Number.isFinite(n)?Math.max(0,Math.min(1e6,n)):0;
 const rows=Array.isArray(value?.entries)?value.entries:[];
 return {duration:duration(value?.duration),entries:rows.slice(0,180)
  .filter(row=>layoutReads.includes(row?.operation))
  .map(row=>({
   operation:row.operation,frame:row.frame==='chart'?'chart':'terminal',
   startTime:duration(row.startTime),duration:duration(row.duration),
   stack:(Array.isArray(row.stack)?row.stack:[]).slice(0,8)
    .filter(frame=>typeof frame?.source==='string'&&/^\/[\w./-]{1,240}\.(?:js|mjs)$/.test(frame.source))
    .map(frame=>({source:frame.source,line:duration(frame.line),column:duration(frame.column)}))
  }))};
}

function armLayoutCapture(contents,directory,{fsImpl=fs,now=Date.now}={}){
 const dispose=()=>contents.removeListener('before-input-event',start);
 const start=async(event,input)=>{
  if(input.type!=='keyDown'||!input.control||!input.alt||!input.shift||input.key!=='F9')return;
  dispose();
  event.preventDefault();
  try{
   const result=await contents.executeJavaScript('('+sampleLayoutReads.toString()+')('+JSON.stringify(layoutReads)+')');
   const report=sanitizeLayoutSample(result);
   fsImpl.writeFileSync(path.join(directory,'chart-layout-'+now()+'.json'),JSON.stringify(report,null,2),{flag:'wx'});
  }catch(error){console.warn('[Layout capture] Could not save timing:',error.message);}
 };
 contents.on('before-input-event',start);
 contents.once('destroyed',dispose);
 return dispose;
}

module.exports={armLayoutCapture,sanitizeLayoutSample};
