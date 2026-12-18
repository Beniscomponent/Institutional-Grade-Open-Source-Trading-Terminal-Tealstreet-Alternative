const {app,BrowserWindow,WebContentsView,Menu,ipcMain,shell,dialog}=require('electron');
const {HEIGHT,DEFAULT_PALETTE,attachWindowChrome}=require('./window-chrome.cjs');
const path=require('node:path');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const {attachDesktopUpdates}=require('./desktop-updates.cjs');
const {attachPerformanceCapture}=require('./performance-capture.cjs');
const root=path.resolve(__dirname,'..');
const port=4364;
const origin='http://127.0.0.1:'+port;
const userData=path.join(app.getPath('appData'),'SchizoTerminal-Local-Fork');
fs.mkdirSync(userData,{recursive:true});app.setPath('userData',userData);
app.setName('Schizo Terminal Local');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
if(!app.requestSingleInstanceLock()){app.quit();process.exit(0);}
let serverChild=null,mainWindow=null;
app.on('second-instance',()=>{if(mainWindow&&!mainWindow.isDestroyed()){if(mainWindow.isMinimized())mainWindow.restore();mainWindow.show();mainWindow.focus();}});
function startServer(){
 return new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,[path.join(root,'server.mjs')],{
   cwd:root,windowsHide:true,stdio:['ignore','ignore','inherit','ipc'],
   env:{...process.env,ELECTRON_RUN_AS_NODE:'1',SCHIZO_TERMINAL_LOCAL_PORT:String(port),SCHIZO_TERMINAL_LOCAL_DATA:path.join(userData,'vault')}
  });
  serverChild=child;
  const timer=setTimeout(()=>{child.kill();reject(Error('The local backend did not start in time.'));},20000);
  child.once('error',error=>{clearTimeout(timer);reject(error);});
  child.once('exit',code=>{
   clearTimeout(timer);
   if(serverChild===child)serverChild=null;
   reject(Error('The local backend exited ('+code+'). Check whether port '+port+' is available.'));
  });
  child.on('message',message=>{
   if(message?.type!=='local-edition-ready')return;
   clearTimeout(timer);
   resolve();
  });
 });
}
app.whenReady().then(async()=>{
 await startServer();
 const window=new BrowserWindow({title:'Schizo Terminal Local',icon:path.join(root,'public/static/schizo',process.platform==='win32'?'icon.ico':'icon.png'),width:1500,height:950,backgroundColor:DEFAULT_PALETTE.background,titleBarStyle:'hidden',...(process.platform!=='darwin'?{titleBarOverlay:{color:DEFAULT_PALETTE.background,symbolColor:DEFAULT_PALETTE.foreground,height:HEIGHT}}:{}),webPreferences:{preload:path.join(__dirname,'chrome-preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true,backgroundThrottling:false}});
 mainWindow=window;
 const chrome=attachWindowChrome({window,WebContentsView,Menu,ipcMain,origin});
 attachDesktopUpdates({app,window,origin,terminal:chrome.terminal,Menu,ipcMain,dialog,shell});
 attachPerformanceCapture({contents:chrome.terminal,ipcMain,root});
 chrome.terminal.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return {action:'deny'};});
 chrome.terminal.on('will-navigate',(event,url)=>{if(!url.startsWith(origin+'/')){event.preventDefault();if(/^https:\/\//.test(url))shell.openExternal(url);}});
 await chrome.load();
 await chrome.terminal.loadURL(origin+'/trade');
 window.show();
 window.focus();
 chrome.terminal.focus();
}).catch(error=>{console.error(error.message);dialog.showErrorBox('Schizo Terminal Local could not start',error.message);app.quit();});
app.on('window-all-closed',()=>app.quit());
app.on('before-quit',()=>{if(serverChild)serverChild.kill();});
