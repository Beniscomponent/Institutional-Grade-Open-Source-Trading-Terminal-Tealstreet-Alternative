// Only runs on disposable GitHub-hosted machines with an empty app profile.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {existsSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import path from 'node:path';
import os from 'node:os';
import {setTimeout as wait} from 'node:timers/promises';

assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.env.GITHUB_ACTIONS,'true');
const appData=process.env.APPDATA || (process.platform==='darwin'?path.join(os.homedir(),'Library/Application Support'):process.env.XDG_CONFIG_HOME||path.join(os.homedir(),'.config'));
assert.equal(existsSync(path.join(appData,'SchizoTerminal-Local-Fork','vault')),false);
const origin='http://127.0.0.1:4364';
const binary=path.resolve(process.argv[2]);
assert.ok(existsSync(binary));
const proc=spawn(binary,['--remote-debugging-address=127.0.0.1','--remote-debugging-port=9386','--disable-gpu'],{stdio:'inherit'});
let socket;
async function until(label,fn) {
 const deadline=Date.now()+75000;
 let reason='';
 while(Date.now()<deadline) {
  if(proc.exitCode!==null)throw Error('App exited with code '+proc.exitCode);
  try{const result=await fn();if(result)return result}catch(e){reason=e.message;}
  await wait(500);
 }
 throw Error(label+' timed out '+reason);
}
try{
 const target=await until('Local registration',async()=>{
  const targets=await(await fetch('http://127.0.0.1:9386/json/list')).json();
  return targets.find(item=>item.url===origin+'/auth/register');
 });
 const health=await(await fetch(origin+'/__local/health')).json();
 assert.equal(health.identityProvider,'local');
 assert.equal(health.community,false);
 const user=await(await fetch(origin+'/__local/auth/status')).json();
 assert.equal(user.registered,false);
 socket=new WebSocket(target.webSocketDebuggerUrl);
 await once(socket,'open');
 let id=0;
 function evaluate(expression){
  const current=++id;
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Renderer timeout')),10000);
   function receive({data}){
    const packet=JSON.parse(data);
    if(packet.id!==current)return;
    clearTimeout(timer);socket.removeEventListener('message',receive);
    if(packet.error||packet.result?.exceptionDetails)return reject(Error('Renderer error'));
    resolve(packet.result?.result?.value);
   }
   socket.addEventListener('message',receive);
   socket.send(JSON.stringify({id:current,method:'Runtime.evaluate',params:{expression,returnByValue:true,awaitPromise:true}}));
  });
 }
 const titlebar=await until('Desktop title bar',async()=>{
   const targets=await(await fetch('http://127.0.0.1:9386/json/list')).json();
   return targets.find(item=>item.url.startsWith('file:')&&item.url.endsWith('/electron/chrome.html'));
 });
 const pageSocket=socket;
 socket=new WebSocket(titlebar.webSocketDebuggerUrl);await once(socket,'open');
 try{
   const version=await until('Desktop version',()=>evaluate("!document.querySelector('.update-button') && !document.querySelector('[data-installed]')?.closest('button,a,[role=button]') && document.querySelector('[data-installed]')?.textContent"));
   const source=JSON.parse((await import('node:fs')).readFileSync(new URL('../package.json',import.meta.url)));
   assert.equal(version,'v'+source.version);
   console.log('Desktop version label',version);
 }finally{socket.close();socket=pageSocket;}
 await until('Registration form',()=>evaluate("Boolean(document.querySelector('#auth-form')?.elements.confirm)"));
 console.log('Visible account form in packaged app',health.version,process.platform,process.arch);
 assert.equal(await evaluate(`(()=>{
  const form=document.querySelector('#auth-form');
  const el=form.elements;
  el.username.value='release-smoke';
  el.name.value='Release test';
  el.password.value=el.confirm.value='${randomUUID()}';
  form.requestSubmit();
  return true;
 })()`),true);
 await until('Workspace',()=>evaluate(`location.pathname==='/trade'&&['Journal','Analytics','Markets','Open Positions'].every(label=>document.body.innerText.includes(label))`));
 assert.equal(await evaluate("Boolean(document.querySelector('.schizo-risk-launch')) && !document.body.innerText.includes('Schizo Chat')"),true);
 await until('Workspace update menu',()=>evaluate(`document.querySelectorAll('.schizo-update-control').length===1 &&
   document.querySelector('.schizo-update-control[aria-haspopup="menu"]').offsetWidth>0 &&
   !document.querySelector('.schizo-download-control') && !window.__schizoDownloads`));
 const layout=await until('Responsive workspace grid',()=>evaluate(`(()=>{
  const grid=document.querySelector('.react-grid-layout');
  if(!grid?.offsetWidth)return false;
  const panels=[...grid.querySelectorAll(':scope > .react-grid-item')];
  if(panels.length<2)return false;
  const columns=new Set(panels.map(panel=>Math.round(panel.getBoundingClientRect().x))).size;
  if(grid.offsetWidth>=1000 && columns<2)return false;
  return {width:grid.offsetWidth,columns,panels:panels.length};
 })()`));
 console.log('Packaged grid',layout);
 console.log('Workspace, Markets, Open Positions, Risk, Journal and Analytics present. No orders sent.');
}finally{
 socket?.close();
 if(proc.exitCode===null)proc.kill();
}
