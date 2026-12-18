'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const {trustedFrame,HEIGHT}=require('./window-chrome.cjs');
const release=require('./update-release.cjs');

function updater({version,target,folder,notify,api=release}){
  let status='idle',offer=null,progress=0,file=null,controller,disposed=false,background=false;
  const state=()=>({version,status,available:offer?.version||null,progress,background});
  function set(next,value=0){status=next;progress=value;if(!disposed)notify(state());}
  const busy=()=>['checking','downloading','confirming','installing'].includes(status);
  async function check(autoDownload=false,quiet=false){
    if(disposed||!target||busy()||status==='ready') return;
    background=quiet;
    set('checking');
    try{
      const latest=await api.latest(target);
      if(disposed)return;
      if(!release.isNewer(latest.version,version)){
        offer=null;set('current');return;
      }
      offer=latest;
      set('available');
      if(autoDownload)await fetchInstaller();
    }catch{set('check-error');}
  }
  async function fetchInstaller(){
    if(disposed||!offer||busy()||status==='ready')return;
    background=false;
    set('downloading');
    controller=new AbortController();
    const signal=controller.signal;
    try{
      await fs.promises.mkdir(folder,{recursive:true,mode:0o700});
      const cached=path.join(folder,offer.file);
      if(fs.existsSync(cached)){
        try{await api.verifyFile(cached,offer);file=cached;}
        catch{await fs.promises.unlink(cached);}
      }
      if(!file&&!signal.aborted)file=await api.download(offer,folder,n=>set('downloading',n),signal);
      set(file?'ready':'available');
    }catch{set(signal.aborted?'available':'download-error');}
    finally{controller=null;}
  }
  async function install(confirm,launch){
    if(disposed||status!=='ready'||!file)return;
    set('confirming');
    try{
      if(!await confirm(offer.version)){set('ready');return;}
      if(disposed)return;
      set('installing');
      await api.verifyFile(file,offer);
      if(!disposed)await launch(file,offer);
    }catch{file=null;set('download-error');}
  }
  return {state,check,fetchInstaller,install,cancel:()=>controller?.abort(),
    resume:()=>{if(!disposed&&status==='installing')set('ready');},
    dispose:()=>{disposed=true;controller?.abort();}};
}

function runAfterClose({app,window,terminal,launch,cancel}){
  // An unsaved-work veto must never leave a pending installer for a later exit.
  const disarm=()=>{app.removeListener('quit',launch);cancel();};
  terminal.once('will-prevent-unload',disarm);
  app.once('quit',launch);
  try{window.close();}catch(error){disarm();throw error;}
}

function attachDesktopUpdates({app,window,origin,terminal,Menu,ipcMain,dialog,shell}){
  const {version}=require('../package.json');
  const appImage=process.platform==='linux'?process.env.APPIMAGE:null;
  const target=app.isPackaged?release.packageFor(process.platform,process.arch,appImage):null;
  const chrome=window.webContents;
  const url=pathToFileURL(path.join(__dirname,'chrome.html')).href;
  const folder=path.join(app.getPath('userData'),'updates');
  const preferences=path.join(folder,'settings.json');
  let automatic=true,autoDownload=false,closed=false;
  try{
    const settings=JSON.parse(fs.readFileSync(preferences,'utf8'));
    automatic=settings.automatic!==false;autoDownload=settings.autoDownload===true;
  }catch{}
  function saveSettings(){
    try{
      fs.mkdirSync(folder,{recursive:true,mode:0o700});
      fs.writeFileSync(preferences,JSON.stringify({automatic,autoDownload}),{mode:0o600});
    }catch{dialog.showErrorBox('Update settings','Could not save this preference. It applies until you close the app.');}
  }
  const workspace=event=>trustedFrame(event,terminal,origin)&&new URL(event.senderFrame.url).pathname==='/trade';
  const manager=updater({version,target,folder,notify:state=>{
    if(!closed&&!terminal.isDestroyed()&&terminal.getURL().startsWith(origin+'/trade'))
      terminal.send('schizo-chrome:update-state',state);
  }});
  const check=()=>{if(target&&automatic&&!closed)void manager.check(autoDownload,true);};
  const first=setTimeout(check,45000),periodic=setInterval(check,12*60*60*1000);
  const isWindows=process.platform==='win32';
  const restart=isWindows||!!appImage;
  const confirm=async next=>{
    const choice=await dialog.showMessageBox(window,{type:'question',title:'Schizo Terminal Local',
      message:'Install version '+next+'?',buttons:['Later',restart?'Install and restart':'Close and open installer'],
      defaultId:0,cancelId:0,detail:'The terminal will close. Local strategies and monitoring will pause. Open positions and orders stay on the exchange. Your profile stays on this device.'});
    return choice.response===1;
  };
  async function launch(file,offer){
    if(!restart){
      // The OS handles permissions and installation for DMG and Debian packages.
      const error=await shell.openPath(file);
      if(error)throw Error('Could not open the system installer');
      manager.resume();window.close();return;
    }
    let temporary;
    if(appImage){
      const stat=await fs.promises.lstat(appImage);
      if(!stat.isFile()||!path.isAbsolute(appImage)||stat.uid!==process.getuid())throw Error('Cannot update AppImage');
      temporary=appImage+'.schizo-'+process.pid;
      await fs.promises.copyFile(file,temporary,fs.constants.COPYFILE_EXCL);
      try{
        await release.verifyFile(temporary,offer);
        await fs.promises.chmod(temporary,0o755);
      }catch(error){await fs.promises.unlink(temporary).catch(()=>{});throw error;}
    }
    runAfterClose({app,window,terminal,cancel:()=>{
      if(temporary)fs.promises.unlink(temporary).catch(()=>{});
      manager.resume();
    },launch:()=>{
      if(temporary){
        try{fs.renameSync(temporary,appImage);}
        catch{dialog.showErrorBox('Update failed','Could not replace the AppImage. Your previous version is still available.');return;}
      }
      const args=isWindows?['/S','--updated','--force-run','--currentuser']:[];
      const child=spawn(isWindows?file:appImage,args,{detached:true,stdio:'ignore',windowsHide:true,cwd:folder});
      child.on('error',()=>dialog.showErrorBox('Update failed','Download the latest build from the Schizo Terminal Local releases page.'));
      child.unref();
    }});
  }
  function openMenu(event,right,bottom){
    if(!workspace(event)||!Number.isFinite(right)||!Number.isFinite(bottom))return;
    const {status,available,progress}=manager.state();
    const items=[{label:'Schizo Terminal Local   v'+version,enabled:false},{type:'separator'}];
    if(!target)items.push({label:'Updates require a supported desktop installation',enabled:false});
    else if(status==='downloading')items.push({label:'Downloading v'+available+'   '+progress+'%',enabled:false},{label:'Cancel download',click:manager.cancel});
    else if(status==='ready')items.push({label:'Install v'+available+(restart?' and restart':'…'),click:()=>manager.install(confirm,launch)});
    else if(status==='available'||status==='download-error'){
      if(status==='download-error')items.push({label:'Update failed. Try downloading again.',enabled:false});
      items.push({label:'Download v'+available,click:()=>manager.fetchInstaller()},{label:'Check again',click:()=>manager.check()});
    }else if(['checking','confirming','installing'].includes(status))items.push({label:status==='checking'?'Checking for updates…':'Preparing update…',enabled:false});
    else{
      if(status==='current')items.push({label:'You’re up to date',enabled:false});
      if(status==='check-error')items.push({label:'Could not verify the latest release',enabled:false});
      items.push({label:'Check for updates',click:()=>manager.check()});
    }
    if(target)items.push({type:'separator'},
      {label:'Check automatically',type:'checkbox',checked:automatic,click:item=>{automatic=item.checked;saveSettings();if(automatic)check();}},
      {label:'Download updates automatically',type:'checkbox',enabled:automatic,checked:autoDownload,click:item=>{autoDownload=item.checked;saveSettings();if(autoDownload)check();}});
    // Bounds from the scaled terminal are CSS pixels. The native menu uses window coordinates.
    const [width,height]=window.getContentSize(),zoom=terminal.getZoomFactor();
    const x=Math.max(0,Math.min(Math.round(right*zoom)-245,width-260));
    const y=Math.max(HEIGHT,Math.min(HEIGHT+Math.round(bottom*zoom)+5,height-1));
    Menu.buildFromTemplate(items).popup({window,x,y});
  }
  const initial=event=>{
    if(!trustedFrame(event,chrome,url,true)&&!workspace(event))throw Error('Untrusted update request');
    return manager.state();
  };
  ipcMain.handle('schizo-chrome:update-info',initial);
  ipcMain.on('schizo-chrome:update-menu',openMenu);
  window.once('closed',()=>{
    closed=true;clearTimeout(first);clearInterval(periodic);manager.dispose();
    ipcMain.removeHandler('schizo-chrome:update-info');
    ipcMain.removeListener('schizo-chrome:update-menu',openMenu);
  });
}

module.exports={updater,attachDesktopUpdates,runAfterClose};
