import './workspace-scroll.mjs';
// Standalone modules share the terminal header, theme and public feed engine.
let panel,current='trade',headerObserver,journal,analyticsWorkspace,tradeScrollTop=0,visit=0;
const locationView=()=>new URL(location.href).searchParams.get('view');
const importView={
 journal:()=>import('./journal.mjs'),
 analytics:()=>import('./analytics-workspace.mjs')
};
const views=new Map();
function loadView(view){
 if(!views.has(view))views.set(view,importView[view]().catch(error=>{views.delete(view);throw error;}));
 return views.get(view);
}
const bookmarked=locationView();
if(Object.hasOwn(importView,bookmarked))void loadView(bookmarked).catch(()=>{});
function alignPanel(){const header=document.querySelector('.AppHeader');if(header&&panel)panel.style.top=Math.max(0,header.getBoundingClientRect().bottom)+'px';}
function updateNavigation(){for(const button of document.querySelectorAll('.schizo-main-nav [data-testid]')){const selected=button.dataset.testid==='workspace-'+current;if(selected)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');}}
export async function openWorkspace(view,{updateUrl=true,focus=true}={}){
 if(!['trade','journal','analytics'].includes(view))view='trade';
 const previous=current,selected=++visit;
 if(previous==='trade'&&view!=='trade'){
  tradeScrollTop=window.scrollY;
  if(tradeScrollTop)window.scrollTo({top:0,behavior:'instant'});
 }
 if(current==='journal'&&view!=='journal')journal?.hide();
 if(current==='analytics'&&view!=='analytics'){analyticsWorkspace?.destroy();analyticsWorkspace=null;}
 current=view;
 if(updateUrl){const url=new URL(location.href);if(view==='trade')url.searchParams.delete('view');else url.searchParams.set('view',view);history.pushState(history.state,'',url.pathname+url.search+url.hash);}
 if(view==='trade'){delete document.body.dataset.schizoWorkspaceView;if(panel){panel.hidden=true;panel.removeAttribute('aria-busy');}updateNavigation();if(focus)document.querySelector('[data-testid="workspace-trade"]')?.focus({preventScroll:true});if(previous!=='trade'&&tradeScrollTop)window.scrollTo({top:tradeScrollTop,behavior:'instant'});return;}
 if(!panel){panel=document.createElement('main');panel.id='schizo-workspace-page';panel.className='schizo-workspace-page';panel.setAttribute('aria-labelledby','schizo-workspace-title');document.body.append(panel);headerObserver=new ResizeObserver(alignPanel);const header=document.querySelector('.AppHeader');if(header)headerObserver.observe(header);}
 const title=view==='journal'?'Trading Journal':'Analytics';
 document.body.dataset.schizoWorkspaceView=view;panel.hidden=false;alignPanel();updateNavigation();
 panel.setAttribute('aria-busy','true');
 panel.innerHTML='<section class="schizo-workspace-state"><h1 id="schizo-workspace-title">'+title+'</h1><p role="status">Loading…</p></section>';
 try{
  const module=await loadView(view);
  // A slow import must never mount a page after the user has moved away.
  if(selected!==visit)return;
  panel.removeAttribute('aria-busy');
  if(view==='journal'){journal=module.mountJournal(panel);return;}
  analyticsWorkspace?.destroy();
  panel.innerHTML='<div data-analytics-workspace></div>';
  analyticsWorkspace=module.mountAnalyticsWorkspace(panel.querySelector('[data-analytics-workspace]'));
  if(focus)requestAnimationFrame(()=>{if(selected===visit)panel.querySelector('h1')?.focus({preventScroll:true});});
 }catch{
  if(selected!==visit)return;
  panel.removeAttribute('aria-busy');
  panel.innerHTML='<section class="schizo-workspace-state"><h1 id="schizo-workspace-title">'+title+'</h1><p role="alert">This page could not load.</p><button type="button">Reload page</button></section>';
  panel.querySelector('button').onclick=()=>location.reload();
 }
}
window.addEventListener('schizo-workspace-view',event=>openWorkspace(event.detail));
window.addEventListener('popstate',()=>openWorkspace(locationView()??'trade',{updateUrl:false,focus:false}));
window.addEventListener('resize',alignPanel,{passive:true});
// Wait for the original header to mount before restoring a bookmarked tab.
const observer=new MutationObserver(()=>{if(!document.querySelector('.schizo-main-nav'))return;observer.disconnect();openWorkspace(locationView()??'trade',{updateUrl:false,focus:false});});
observer.observe(document.body,{childList:true,subtree:true});
if(document.querySelector('.schizo-main-nav')){observer.disconnect();openWorkspace(locationView()??'trade',{updateUrl:false,focus:false});}
