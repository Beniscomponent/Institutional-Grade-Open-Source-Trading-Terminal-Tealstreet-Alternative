import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const {HEIGHT,DEFAULT_PALETTE,normalizePalette,trustedFrame,terminalBounds,attachWindowChrome} = require('../electron/window-chrome.cjs');

function fixture() {
  class Contents extends EventEmitter {
    mainFrame = {url:''}; messages = []; destroyed = false;
    send(channel,value) { this.messages.push({channel,value}); }
    isDestroyed() { return this.destroyed; }
    focus() { this.focused = true; }
    close(options) { this.destroyed = true; this.closeOptions = options; this.emit('destroyed'); }
    setWindowOpenHandler(handler) { this.openHandler = handler; }
  }
  class View {
    constructor(options) { this.options = options; this.webContents = new Contents(); }
    setBounds(bounds) { this.bounds = bounds; }
  }
  const window = new EventEmitter();
  Object.assign(window,{
    webContents:new Contents(),size:[1500,950],views:[],
    contentView:{addChildView:view => window.views.push(view)},
    getContentSize:() => window.size,isFocused:() => true,isDestroyed:() => Boolean(window.destroyed),
    close:() => window.closeCalled = true,
    setAutoHideMenuBar:value => window.autoHide = value,
    setMenuBarVisibility:value => window.menuVisible = value,
    setBackgroundColor:value => window.background = value,
    setTitleBarOverlay:value => window.overlay = value,
    setTitle:value => window.title = value,
    loadFile:async file => window.webContents.mainFrame.url = new URL('file:///'+file.replaceAll('\\','/')).href
  });
  const ipcMain = new EventEmitter();
  ipcMain.handlers = new Map();
  ipcMain.handle = (channel,handler) => ipcMain.handlers.set(channel,handler);
  ipcMain.removeHandler = channel => ipcMain.handlers.delete(channel);
  const Menu = {
    buildFromTemplate:template => ({template,getMenuItemById:key => template.find(item => item.id === key)}),
    setApplicationMenu(menu) {
      this.menu = menu;
      for (const item of menu.template) {
        const items = item.submenu;
        item.submenu = {items,popup:options => item.popup = options,closePopup:() => { item.popup?.callback(); }};
      }
    }
  };
  const attached = attachWindowChrome({window,WebContentsView:View,Menu,ipcMain,origin:'http://127.0.0.1:4310',platform:'win32'});
  attached.terminal.mainFrame.url = 'http://127.0.0.1:4310/trade';
  return {window,ipcMain,Menu,...attached,event:contents => ({sender:contents,senderFrame:contents.mainFrame})};
}

test('theme IPC accepts only resolved opaque colors and the owning terminal main frame',() => {
  assert.deepEqual(normalizePalette(DEFAULT_PALETTE),DEFAULT_PALETTE);
  for (const color of ['red','transparent','#fff','#00000000','rgb(0,0,0)','url(file:///private)','var(--secret)']) assert.equal(normalizePalette({...DEFAULT_PALETTE,background:color}),null);
  const f = fixture(),valid = f.event(f.terminal);
  assert.equal(trustedFrame(valid,f.terminal,'http://127.0.0.1:4310'),true);
  assert.equal(trustedFrame({...valid,senderFrame:{url:valid.senderFrame.url}},f.terminal,'http://127.0.0.1:4310'),false);
  const light = {...DEFAULT_PALETTE,background:'#fafafa',foreground:'#101820'};
  f.ipcMain.emit('schizo-chrome:theme',f.event(f.window.webContents),light);
  assert.equal(f.window.overlay,undefined);
  f.terminal.mainFrame.url = 'https://untrusted.example/trade';
  f.ipcMain.emit('schizo-chrome:theme',valid,light);
  assert.equal(f.window.overlay,undefined);
  f.terminal.mainFrame.url = 'http://127.0.0.1:4310/trade';
  f.ipcMain.emit('schizo-chrome:theme',valid,light);
  assert.deepEqual(f.window.overlay,{color:'#fafafa',symbolColor:'#101820',height:HEIGHT});
  assert.equal(f.window.background,'#fafafa');
});

test('a disabled title bar overlay still allows theme updates and unrelated errors surface',() => {
  const f = fixture();
  let calls = 0;
  f.window.setTitleBarOverlay = () => { calls++; throw new TypeError('Titlebar overlay is not enabled'); };
  for (const background of ['#aabbcc','#abcdef']) {
    f.ipcMain.emit('schizo-chrome:theme',f.event(f.terminal),{...DEFAULT_PALETTE,background});
    assert.equal(f.window.background,background);
    assert.equal(f.window.webContents.messages.at(-1).value.palette.background,background);
  }
  assert.equal(calls,1);
  const other = fixture();
  other.window.setTitleBarOverlay = () => { throw new Error('Unexpected native error'); };
  assert.throws(() => other.ipcMain.emit('schizo-chrome:theme',other.event(other.terminal),
    {...DEFAULT_PALETTE,background:'#aabbcc'}),/Unexpected native error/);
});

test('title bar reserves its own viewport and preserves live taskbar titles',() => {
  const f = fixture();
  assert.deepEqual(f.view.bounds,{x:0,y:38,width:1500,height:912});
  f.window.size = [640,480]; f.window.emit('resize');
  assert.deepEqual(f.view.bounds,{x:0,y:38,width:640,height:442});
  assert.deepEqual(terminalBounds(0,20),{x:0,y:38,width:0,height:0});
  f.terminal.emit('page-title-updated',{},'▲ 82025.6 (BTCUSDT) Bybit - Schizo Terminal');
  assert.equal(f.window.title,'▲ 82025.6 (BTCUSDT) Bybit - Schizo Terminal');
  assert.equal(f.window.menuVisible,false);
  assert.equal(f.view.options.webPreferences.zoomFactor,0.8);
  assert.equal(f.view.options.webPreferences.nodeIntegration,false);
  assert.equal(f.view.options.webPreferences.contextIsolation,true);
  assert.equal(f.view.options.webPreferences.sandbox,true);
});
