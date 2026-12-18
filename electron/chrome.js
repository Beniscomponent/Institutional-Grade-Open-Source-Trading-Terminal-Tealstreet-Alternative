'use strict';
const bridge = window.desktopChrome;
const buttons = [...document.querySelectorAll('[data-menu]')];
function update(state) {
  for (const [key,value] of Object.entries(state.palette)) document.documentElement.style.setProperty('--chrome-'+key,value);
  document.body.dataset.focused = String(state.focused);
  document.body.dataset.platform = state.platform;
}
function activate(button) {
  if (!bridge || !button) return;
  for (const item of buttons) item.tabIndex = item === button ? 0 : -1;
  bridge.openMenu(button.dataset.menu,button.getBoundingClientRect().x);
}
for (const button of buttons) {
  button.addEventListener('click',() => activate(button));
  button.addEventListener('keydown',event => {
    const index = buttons.indexOf(button);
    const next = event.key === 'ArrowRight' ? (index+1)%buttons.length : event.key === 'ArrowLeft' ? (index+buttons.length-1)%buttons.length : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length-1 : null;
    if (next !== null) {
      event.preventDefault();
      for (const item of buttons) item.tabIndex = item === buttons[next] ? 0 : -1;
      buttons[next].focus();
    } else if (event.key === 'ArrowDown') { event.preventDefault(); activate(button); }
  });
}
if (bridge) {
  const versionButton = document.querySelector('.version-button');
  const installed = versionButton.querySelector('[data-installed]');
  const message = versionButton.querySelector('[data-update-text]');
  let timer;
  function showVersion({version,status,available,progress}) {
    clearTimeout(timer);
    installed.textContent='v'+version;
    const labels={checking:'Checking…',current:'Up to date',available:'Update',downloading:progress?progress+'%':'Downloading…',ready:'Install update',installing:'Installing…','download-error':'Retry','check-error':'Check failed'};
    message.textContent=labels[status]||'';
    versionButton.dataset.actionable=String(['ready','available','download-error'].includes(status));
    versionButton.title='Schizo Terminal Local v'+version+(available?' · v'+available+' available':' · Check for updates');
    versionButton.setAttribute('aria-label',versionButton.title);
    versionButton.hidden=false;
    if(status==='current'||status==='check-error')timer=setTimeout(()=>{message.textContent='';},4000);
  }
  versionButton.addEventListener('click',()=>bridge.openUpdateMenu(versionButton.getBoundingClientRect().left));
  bridge.onUpdate(showVersion);
  bridge.updateInfo().then(showVersion);
  bridge.onState(update);
  bridge.onMenuState(key => { for (const button of buttons) button.setAttribute('aria-expanded',String(button.dataset.menu === key)); });
  bridge.onActivate(key => activate(buttons.find(button => button.dataset.menu === key)));
  bridge.initialize().then(update);
}
