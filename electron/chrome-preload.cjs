const {contextBridge,ipcRenderer} = require('electron');
// No generic IPC, file access or executable commands are exposed to this page.
contextBridge.exposeInMainWorld('desktopChrome',Object.freeze({
  initialize:() => ipcRenderer.invoke('schizo-chrome:init'),
  updateInfo:() => ipcRenderer.invoke('schizo-chrome:update-info'),
  openUpdateMenu:x => ipcRenderer.send('schizo-chrome:update-menu',x),
  onUpdate:callback => ipcRenderer.on('schizo-chrome:update-state',(_event,state) => callback(state)),
  openMenu:(key,x) => ipcRenderer.send('schizo-chrome:open-menu',{key,x}),
  onState:callback => ipcRenderer.on('schizo-chrome:state',(_event,state) => callback(state)),
  onMenuState:callback => ipcRenderer.on('schizo-chrome:menu-state',(_event,key) => callback(key)),
  onActivate:callback => ipcRenderer.on('schizo-chrome:activate',(_event,key) => callback(key))
}));
