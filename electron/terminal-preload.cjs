const {ipcRenderer} = require('electron');
// Observe only public theme colors. Nothing is exposed in the terminal's main world.
window.addEventListener('DOMContentLoaded',() => {
  const probe = document.createElement('span');
  probe.hidden = true;
  probe.setAttribute('aria-hidden','true');
  document.documentElement.append(probe);
  let previous = '', pending = false;
  function resolve(properties,fallback) {
    for (const name of properties) {
      const value = getComputedStyle(document.body || document.documentElement).getPropertyValue(name).trim();
      if (!value) continue;
      probe.style.color = '';
      probe.style.color = value;
      const match = getComputedStyle(probe).color.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/);
      if (match && (!match[4] || Number(match[4]) === 1)) return '#'+match.slice(1,4).map(n => Number(n).toString(16).padStart(2,'0')).join('');
    }
    return fallback;
  }
  function update() {
    pending = false;
    const palette = {
      background:resolve(['--card-background'],'#11181c'),
      foreground:resolve(['--foreground','--text-primary'],'#e1e9eb'),
      muted:resolve(['--card-text2','--text-secondary'],'#90a0a8'),
      border:resolve(['--card-border','--border-color'],'#29353a'),
      accent:resolve(['--link','--primary1'],'#35cdb4')
    };
    const signature = JSON.stringify(palette);
    if (signature !== previous) { previous = signature; ipcRenderer.send('schizo-chrome:theme',palette); }
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(update); } }
  const observer = new MutationObserver(schedule);
  for (const target of [document.documentElement,document.body].filter(Boolean)) observer.observe(target,{attributes:true,attributeFilter:['class','style','data-theme']});
  observer.observe(document.head,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['href','media','disabled']});
  document.addEventListener('load',schedule,true);
  window.addEventListener('focus',schedule);
  update();
});

// Enabled only by a local one-shot request consumed by the main process.
let performanceCaptureStarted=false;
ipcRenderer.on('schizo-performance:capture',(_event,options)=>{
  if(performanceCaptureStarted)return;performanceCaptureStarted=true;
  const start=performance.now(),entries=[],observers=[],supported=typeof PerformanceObserver==='function'?PerformanceObserver.supportedEntryTypes.filter(type=>['long-animation-frame','longtask'].includes(type)):[];
  const heap=()=>Number(performance.memory?.usedJSHeapSize||0)/1048576,heapStartMB=heap();let finished=false,timer;
  const finish=()=>{if(finished)return;finished=true;clearTimeout(timer);for(const observer of observers)observer.disconnect();window.removeEventListener('pagehide',finish);try{ipcRenderer.send('schizo-performance:report',{seconds:(performance.now()-start)/1000,heapStartMB,heapEndMB:heap(),supported,entries});}catch{}};
  for(const type of supported)try{
    const observer=new PerformanceObserver(list=>{for(const entry of list.getEntries()){if(entries.length>=300)break;entries.push({type,startTime:entry.startTime,duration:entry.duration,blockingDuration:entry.blockingDuration,focused:document.hasFocus(),scripts:Array.from(entry.scripts||[]).slice(0,12).map(script=>({duration:script.duration,executionStart:script.executionStart,forcedStyleAndLayoutDuration:script.forcedStyleAndLayoutDuration,sourceURL:script.sourceURL,sourceFunctionName:script.sourceFunctionName,sourceCharPosition:script.sourceCharPosition,windowAttribution:script.windowAttribution,invokerType:script.invokerType}))});}});
    observer.observe({type,buffered:false});observers.push(observer);
  }catch{}
  window.addEventListener('pagehide',finish,{once:true});timer=setTimeout(finish,Math.max(10,Math.min(60,Number(options?.seconds)||45))*1000);
});
