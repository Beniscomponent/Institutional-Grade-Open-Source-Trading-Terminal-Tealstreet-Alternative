const path = require('node:path');
const {pathToFileURL} = require('node:url');

const HEIGHT = 38;
const DEFAULT_PALETTE = Object.freeze({background:'#11181c',foreground:'#e1e9eb',muted:'#90a0a8',border:'#29353a',accent:'#35cdb4'});
const MENU_KEYS = ['file','edit','view','window'];
// Only opaque, resolved CSS colors cross the renderer boundary.
function normalizePalette(value) {
  if (!value || typeof value !== 'object') return null;
  const result = {};
  for (const key of Object.keys(DEFAULT_PALETTE)) {
    const color = value[key];
    if (typeof color !== 'string' || !/^#[\da-f]{6}$/i.test(color)) return null;
    result[key] = color.toLowerCase();
  }
  return result;
}
function trustedFrame(event, contents, expectedURL, exact = false) {
  if (event.sender !== contents || event.senderFrame !== contents.mainFrame) return false;
  try { return exact ? event.senderFrame.url === expectedURL : new URL(event.senderFrame.url).origin === expectedURL; }
  catch { return false; }
}
function terminalBounds(width, height) {
  return {x:0,y:HEIGHT,width:Math.max(0,width),height:Math.max(0,height-HEIGHT)};
}

function attachWindowChrome({window, WebContentsView, Menu, ipcMain, origin, platform = process.platform}) {
  const chrome = window.webContents;
  const chromeFile = path.join(__dirname,'chrome.html');
  const chromeURL = pathToFileURL(chromeFile).href;
  const view = new WebContentsView({webPreferences:{
    // Scale the terminal viewport, including charts and pointer coordinates.
    // Keep the native title bar and menus at the system scale.
    zoomFactor:0.8,
    preload:path.join(__dirname,'terminal-preload.cjs'),
    nodeIntegration:false, contextIsolation:true, sandbox:true, backgroundThrottling:false
  }});
  const terminal = view.webContents;
  window.contentView.addChildView(view);
  let palette = DEFAULT_PALETTE, activeMenu = null, closingTerminal = false;
  const send = (channel, value) => { if (!chrome.isDestroyed()) chrome.send(channel, value); };
  const state = () => ({palette,focused:window.isFocused(),platform});
  const resize = () => {
    const [width,height] = window.getContentSize();
    view.setBounds(terminalBounds(width,height));
  };
  const applicationMenu = Menu.buildFromTemplate([
    {id:'file',label:'File',submenu:[{role:'close'},{type:'separator'},{role:'quit'}]},
    {id:'edit',label:'Edit',submenu:[{role:'undo'},{role:'redo'},{type:'separator'},{role:'cut'},{role:'copy'},{role:'paste'},{role:'pasteAndMatchStyle'},{role:'delete'},{type:'separator'},{role:'selectAll'}]},
    {id:'view',label:'View',submenu:[{role:'reload'},{role:'forceReload'},{role:'toggleDevTools'},{type:'separator'},{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'},{type:'separator'},{role:'togglefullscreen'}]},
    {id:'window',label:'Window',submenu:[{role:'minimize'},{role:'zoom'},{role:'close'}]}
  ]);
  Menu.setApplicationMenu(applicationMenu);
  if (platform !== 'darwin') {
    window.setAutoHideMenuBar(false);
    window.setMenuBarVisibility(false);
  }
  function showMenu(key, x) {
    if (!MENU_KEYS.includes(key) || typeof x !== 'number' || !Number.isFinite(x)) return;
    const menu = applicationMenu.getMenuItemById(key).submenu;
    if (activeMenu) activeMenu.closePopup(window);
    activeMenu = menu;
    // Native menu roles and accelerators must act on the terminal, not the title bar.
    terminal.focus();
    send('schizo-chrome:menu-state',key);
    menu.popup({window,x:Math.round(Math.max(0,Math.min(x,window.getContentSize()[0]-40))),y:HEIGHT,
      callback:() => {
        if (activeMenu !== menu) return;
        activeMenu = null;
        send('schizo-chrome:menu-state',null);
      }
    });
  }
  const init = event => {
    if (!trustedFrame(event,chrome,chromeURL,true)) throw Error('Untrusted desktop chrome');
    return state();
  };
  const open = (event, request) => {
    if (trustedFrame(event,chrome,chromeURL,true)) showMenu(request?.key,request?.x);
  };
  let canStyleOverlay = platform !== 'darwin' && typeof window.setTitleBarOverlay === 'function';
  const theme = (event, value) => {
    if (!trustedFrame(event,terminal,origin)) return;
    const next = normalizePalette(value);
    if (!next || JSON.stringify(next) === JSON.stringify(palette)) return;
    palette = next;
    window.setBackgroundColor(palette.background);
    if (canStyleOverlay) {
      try {
        window.setTitleBarOverlay({color:palette.background,symbolColor:palette.foreground,height:HEIGHT});
      } catch (error) {
        // Electron exposes this method even on windows created without an overlay.
        if (error?.message !== 'Titlebar overlay is not enabled') throw error;
        canStyleOverlay = false;
      }
    }
    send('schizo-chrome:state',state());
  };
  const focus = () => send('schizo-chrome:state',state());
  const titleChanged = (_event, value) => {
    const title = String(value || 'Schizo Terminal').slice(0,240);
    window.setTitle(title);
  };
  const keyboard = (event, input) => {
    if (input.type !== 'keyDown' || input.control || input.meta) return;
    const key = String(input.key).toLowerCase();
    const menu = input.alt && {f:'file',e:'edit',v:'view',w:'window'}[key];
    if (menu || (key === 'f10' && !input.alt && !input.shift)) {
      event.preventDefault();
      send('schizo-chrome:activate',menu || 'file');
    }
  };
  ipcMain.handle('schizo-chrome:init',init);
  ipcMain.on('schizo-chrome:open-menu',open);
  ipcMain.on('schizo-chrome:theme',theme);
  terminal.on('page-title-updated',titleChanged);
  terminal.on('before-input-event',keyboard);
  chrome.on('before-input-event',keyboard);
  window.on('resize',resize);
  window.on('focus',focus);
  window.on('blur',focus);
  // Keep the terminal's unload/persistence behavior before closing its host window.
  window.on('close',event => {
    if (terminal.isDestroyed()) return;
    event.preventDefault();
    if (!closingTerminal) { closingTerminal = true; terminal.close({waitForBeforeUnload:true}); }
  });
  terminal.on('will-prevent-unload',() => { closingTerminal = false; });
  terminal.once('destroyed',() => { if (!window.isDestroyed()) window.close(); });
  // The local chrome has no navigation or network privileges.
  chrome.setWindowOpenHandler(() => ({action:'deny'}));
  chrome.on('will-navigate',(event,url) => { if (url !== chromeURL) event.preventDefault(); });
  window.on('closed',() => {
    ipcMain.removeHandler('schizo-chrome:init');
    ipcMain.removeListener('schizo-chrome:open-menu',open);
    ipcMain.removeListener('schizo-chrome:theme',theme);
    if (!terminal.isDestroyed()) terminal.close({waitForBeforeUnload:false});
  });
  resize();
  return {terminal,view,load:() => window.loadFile(chromeFile)};
}

module.exports = {HEIGHT,DEFAULT_PALETTE,normalizePalette,trustedFrame,terminalBounds,attachWindowChrome};
