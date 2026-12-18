import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {createHash,generateKeyPairSync} from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import release from '../electron/update-release.cjs';
import {updater,runAfterClose,attachDesktopUpdates} from '../electron/desktop-updates.cjs';
import {signUpdate} from '../scripts/sign-desktop-update.mjs';
import {enabledExchanges,prioritizeIntegratedExchanges} from '../lib/workspace-followups.mjs';
import {exchangeTile} from '../lib/account-panels.mjs';
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
const bytes=Buffer.from('inert test bytes');
const sha=createHash('sha256').update(bytes).digest('hex');
const sums=release.files.map(file=>sha+'  '+file).join('\n');
const signed=signUpdate('0.7.0',sums,privateKey,publicKey);
const target=release.files[0],offer=release.parseRelease(signed,target,publicKey);
const temp=async t=>{const dir=await fs.mkdtemp(path.join(os.tmpdir(),'schizo-updater-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));return dir};
test('only the local workspace can open the native update menu and settings survive closing',async t=>{
  const dir=await temp(t),app={isPackaged:true,getPath:()=>dir},window=new EventEmitter(),ipcMain=new EventEmitter();
  const url=new URL('../electron/chrome.html',import.meta.url).href;
  const chrome={mainFrame:{url},isDestroyed:()=>false,getURL:()=>url,send:()=>{}};
  window.webContents=chrome;window.getContentSize=()=>[1200,780];
  const trusted={sender:chrome,senderFrame:chrome.mainFrame};
  const other={sender:chrome,senderFrame:{url}};
  const origin='http://127.0.0.1:4364',terminal={mainFrame:{url:origin+'/trade?symbol=BTCUSDT'},getZoomFactor:()=>0.8};
  const workspace={sender:terminal,senderFrame:terminal.mainFrame};
  let initial,items,position;
  ipcMain.handle=(_,fn)=>{initial=fn};ipcMain.removeHandler=()=>{initial=null};
  const Menu={buildFromTemplate:template=>({popup:opts=>{items=template;position=[opts.x,opts.y]}})};
  attachDesktopUpdates({app,window,origin,terminal,Menu,ipcMain,dialog:{},shell:{}});
  t.after(()=>window.emit('closed'));
  assert.throws(()=>initial(other),/Untrusted/);
  assert.equal(initial(trusted).status,'idle');
  const open=(event,x=1320,y=50)=>ipcMain.emit('schizo-chrome:update-menu',event,x,y);
  assert.equal(initial(workspace).status,'idle');
  open(other);open(trusted);open(workspace,NaN);open(workspace,1300,Infinity);
  open({sender:terminal,senderFrame:{url:terminal.mainFrame.url}});
  terminal.mainFrame.url='https://example.com/trade';open(workspace);
  terminal.mainFrame.url=origin+'/auth/register';open(workspace);
  assert.equal(items,undefined);
  terminal.mainFrame.url=origin+'/trade?symbol=ETHUSDT';open(workspace);
  assert.deepEqual(position,[811,83]);
  assert.ok(!items.some(i=>/GitHub|Download app/.test(i.label)));
  assert.ok(items[0].label.endsWith('v'+initial(trusted).version));
  const check=items.find(i=>i.label==='Check automatically');
  assert.equal(check.checked,true);
  assert.equal(items.find(i=>i.label==='Download updates automatically').checked,false);
  check.click({checked:false});
  assert.equal(JSON.parse(await fs.readFile(path.join(dir,'updates','settings.json'),'utf8')).automatic,false);
  window.emit('closed');assert.equal(initial,null);assert.equal(ipcMain.listenerCount('schizo-chrome:update-menu'),0);
});
test('local connector catalogue keeps disabled entries searchable and separates the four enabled exchanges',()=>{
  const keys=['kraken','what','lighter','hyperliquid','bybit','binance','backpack','mode'];
  const items=prioritizeIntegratedExchanges(keys.map(key=>({key})),enabledExchanges);
  assert.deepEqual(items.slice(0,4).map(i=>i.key),['bybit','binance','hyperliquid','lighter']);
  assert.equal(items.length,keys.length);
  const React={createElement:(tag,props,...children)=>({tag,props,children})};
  const preview=exchangeTile(React,{name:'Kraken',connectable:false});
  assert.equal(preview.props['data-exchange-tested'],'false');
  assert.match(JSON.stringify(preview),/In development/);
  assert.doesNotMatch(JSON.stringify(preview),/Connect account/);
});
test('stable updates only, correct architecture and distribution',()=>{
  assert.equal(release.isNewer('0.10.0','0.9.18'),true);
  assert.equal(release.isNewer('0.6.4','0.6.5'),false);
  assert.equal(release.isNewer('0.6.5','0.6.5'),false);
  for(const v of ['0.6.7-beta','1.0.0/../../x','v1.0.0','01.0.1'])assert.throws(()=>release.isNewer(v,'0.6.5'));
  assert.deepEqual([['win32','x64'],['darwin','arm64'],['darwin','x64'],['linux','x64'],['linux','x64',true]].map(a=>release.packageFor(...a)),release.files);
  assert.equal(release.packageFor('linux','arm64'),null);
});
test('signing requires exactly the five checksums and the embedded verification key',()=>{
  assert.throws(()=>signUpdate('0.7.0',sums,privateKey));
  assert.throws(()=>signUpdate('0.7.0',sums.split('\n')[0],privateKey,publicKey));
  assert.throws(()=>release.parseRelease(signed.replace('0.7.0','0.8.0'),target,publicKey));
  assert.throws(()=>release.parseRelease(signed,'../untrusted.exe',publicKey));
  assert.throws(()=>release.parseRelease(signed,target));
});
test('redirects are restricted and an oversized manifest fails closed',async()=>{
  for(const location of ['https://example.org/x','http://github.com/x','https://github.com.example/x']){
    let requests=0;
    await assert.rejects(release.latest(target,async()=>{requests++;return Response.redirect(location)},publicKey));
    assert.equal(requests,1);
  }
  await assert.rejects(release.latest(target,async()=>new Response(' '.repeat(17000)),publicKey));
  assert.deepEqual(await release.latest(target,async()=>new Response(signed),publicKey),offer);
});
test('a corrupt download is discarded and the staged installer is rechecked before installation',async t=>{
  const dir=await temp(t),signal=new AbortController().signal;
  await assert.rejects(release.download(offer,dir,()=>{},signal,async()=>new Response('wrong')));
  assert.deepEqual(await fs.readdir(dir),[]);
  let checks=0,downloads=0,installs=0;
  const api={...release,latest:async()=>{checks++;return offer},download:(...args)=>release.download(...args,async url=>{
    downloads++;assert.equal(url.href,release.releases+'/download/v0.7.0/'+target);
    return new Response(bytes,{headers:{'content-length':String(bytes.length)}});
  })};
  const u=updater({version:'0.6.5',target,folder:dir,notify:()=>{},api});
  await Promise.all([u.check(true),u.check(true)]);
  assert.equal(u.state().status,'ready');
  assert.equal(checks,1);assert.equal(downloads,1);assert.equal(installs,0);
  await u.install(async()=>false,()=>installs++);
  assert.equal(installs,0);assert.equal(u.state().status,'ready');
  await fs.writeFile(path.join(dir,target),'tamper');
  await u.install(async()=>true,()=>installs++);
  assert.equal(installs,0);assert.equal(u.state().status,'download-error');
  await u.fetchInstaller();
  await u.install(async()=>true,()=>installs++);
  assert.equal(installs,1);assert.equal(downloads,2);
});
test('network failures, old versions and disabled targets cannot invoke an installer',async()=>{
  for(const [targetName,latest,status] of [[null,async()=>offer,'idle'],[target,async()=>{throw Error('offline')},'check-error'],[target,async()=>({...offer,version:'0.6.3'}),'current']]){
    const u=updater({version:'0.6.5',target:targetName,notify:()=>{},api:{latest}});
    await u.check(true);assert.equal(u.state().status,status);assert.equal(u.state().available,null);
  }
});
test('the scheduled check stays in the background and only offers the update',async()=>{
  const changes=[];
  const u=updater({version:'0.6.5',target,notify:s=>changes.push(s),api:{latest:async()=>offer}});
  await u.check(false,true);
  assert.deepEqual(changes.map(s=>s.status),['checking','available']);
  assert.ok(changes.every(s=>s.background));
  assert.equal(u.state().available,offer.version);
});
test('cancelling window close disarms the installer, normal shutdown starts it once',()=>{
  for(const veto of [true,false]){
    const app=new EventEmitter(),terminal=new EventEmitter();let calls=0;
    runAfterClose({app,window:{close(){if(veto)terminal.emit('will-prevent-unload')}},terminal,launch:()=>calls++,cancel:()=>{}});
    assert.equal(calls,0);
    app.emit('quit');app.emit('quit');assert.equal(calls,veto?0:1);
  }
});
