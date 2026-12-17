const fs=require('node:fs');
const path=require('node:path');
const {armLayoutCapture}=require('./layout-capture.cjs');

function sanitizePerformanceReport(value){
  const number=value=>Number.isFinite(value)?Math.max(0,Math.min(1e9,value)):0;
  const script=value=>{
    value=value&&typeof value==='object'?value:{};
    let source='';try{source=new URL(String(value.sourceURL)).pathname;}catch{source=String(value.sourceURL||'').split(/[?#]/)[0];}
    return {duration:number(value.duration),executionStart:number(value.executionStart),forcedStyleAndLayoutDuration:number(value.forcedStyleAndLayoutDuration),source:source.slice(-240),function:typeof value.sourceFunctionName==='string'&&/^[\w.$<> -]{0,100}$/.test(value.sourceFunctionName)?value.sourceFunctionName:'',charPosition:Number.isFinite(value.sourceCharPosition)?Math.max(-1,Math.min(1e9,value.sourceCharPosition)):-1,frame:['self','descendant','ancestor','other'].includes(value.windowAttribution)?value.windowAttribution:'unknown',invokerType:String(value.invokerType||'').replace(/[^\w-]/g,'').slice(0,40)};
  };
  return {version:1,seconds:number(value?.seconds),heapStartMB:number(value?.heapStartMB),heapEndMB:number(value?.heapEndMB),supported:(Array.isArray(value?.supported)?value.supported:[]).filter(type=>['long-animation-frame','longtask'].includes(type)),entries:(Array.isArray(value?.entries)?value.entries:[]).slice(0,300).map(entry=>{entry=entry&&typeof entry==='object'?entry:{};return {type:entry.type==='long-animation-frame'?'long-animation-frame':'longtask',startTime:number(entry.startTime),duration:number(entry.duration),blockingDuration:number(entry.blockingDuration),focused:entry.focused===true,scripts:(Array.isArray(entry.scripts)?entry.scripts:[]).slice(0,12).map(script)};})};
}

// Local, one-shot timing capture. No debugger port, account payloads or uploads.
function attachPerformanceCapture({contents,ipcMain,root,fsImpl=fs,now=Date.now}){
  const directory=path.join(root,'qa'),request=path.join(directory,'chart-performance-capture.request');
  if(!fsImpl.existsSync(request))return ()=>{};
  let mode='';
  try{mode=fsImpl.readFileSync?.(request,'utf8')?.trim();fsImpl.unlinkSync(request);}catch{return ()=>{};}
  if(mode==='layout')return armLayoutCapture(contents,directory,{fsImpl,now});
  let accepted=false;
  const receive=(event,value)=>{
    if(accepted||event.sender!==contents||!value||typeof value!=='object')return;
    const report=sanitizePerformanceReport(value);accepted=true;
    try{
      fsImpl.mkdirSync(directory,{recursive:true});
      fsImpl.writeFileSync(path.join(directory,'chart-performance-'+now()+'.json'),JSON.stringify(report,null,2),{flag:'wx'});
    }catch(error){console.warn('[Performance capture] Could not save local timing report:',error.message);}
    finally{ipcMain.removeListener('schizo-performance:report',receive);}
  };
  const begin=()=>contents.send('schizo-performance:capture',{seconds:45});
  ipcMain.on('schizo-performance:report',receive);contents.once('did-finish-load',begin);
  const dispose=()=>{ipcMain.removeListener('schizo-performance:report',receive);contents.removeListener('did-finish-load',begin);};
  contents.once('destroyed',dispose);return dispose;
}
module.exports={attachPerformanceCapture,sanitizePerformanceReport};
