import {patchNewsSettings} from './news-settings.mjs';
import path from 'node:path';
import {retireTerminalFeatures} from './retired-terminal-features.mjs';
import {patchNewsExecution} from './news-execution-design.mjs';
import {parse} from '@babel/parser';

export function newsMediaUrl(value){
 try{let u=new URL(value);if(u.hostname==='twproxy.twproxy.workers.dev')u=new URL(u.searchParams.get('url'));return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}
}
export function newsImage(React,url,collapse){
 const h=React.createElement,[failed,setFailed]=React.useState(false),[enlarged,setEnlarged]=React.useState(false);
 React.useEffect(()=>setFailed(false),[url]);
 if(failed)return h('div',{className:'schizo-news-media-fallback'},h('span',null,'Image could not load'),h('a',{href:url,target:'_blank',rel:'noopener noreferrer',onClick:e=>e.stopPropagation()},'Open original media ↗'));
 return h('div',{className:'schizo-news-image'+(collapse&&!enlarged?' is-collapsed':''),'data-testid':'news-feed-image'},h('a',{href:url,target:'_blank',rel:'noopener noreferrer',onClick:e=>{e.stopPropagation();if(collapse){e.preventDefault();setEnlarged(v=>!v);}},'aria-label':collapse?'Expand or collapse news image':'Open news image'},h('img',{src:url,alt:'News attachment',loading:'lazy',decoding:'async',referrerPolicy:'no-referrer',onError:()=>setFailed(true)})));
}

export function enableTreeNews(settings){
 if(!settings||typeof settings!=='object'||settings.schizoTreeNewsDefaultApplied)return settings;
 return {...settings,schizoTreeNewsDefaultApplied:true,exchanges:{...settings.exchanges,disableNewsFeeds:false},newsTrading:{...settings.newsTrading,treeFeedEnabled:true,tealNewsFeedEnabled:false}};
}

export function patchTreeNews(source,filename){
 const replace=(before,after)=>{if(source.split(before).length!==2)throw Error('News source fingerprint changed: '+path.basename(filename));source=source.replace(before,after);};
 if(path.basename(filename)==='0vkb9lnqm1e6j.js')replace('e.s(["allNewsFeedsAtom",0,u,','const schizoNewsStatus=(0,t.atom)({provider:"Tree News",connection:"idle",historyAvailable:false});e.s(["schizoNewsStatusAtom",0,schizoNewsStatus,"allNewsFeedsAtom",0,u,');
 if(path.basename(filename)==='1h4j5r5nc5nxu.js'){
  replace('if(C.default.env.NEXT_PUBLIC_DISABLE_TREE_NEWS)return;','');
  replace('let t=e.r(948643)(Worker)','let t=new Worker("/local-news-worker.mjs",{type:"module"})');
  replace('"update"===t.op&&(0,r.getDefaultStore)().set(w.treeNewsAtom,t.data||[])','"update"===t.op?((0,r.getDefaultStore)().set(w.treeNewsAtom,t.raw||[]),(0,r.getDefaultStore)().set(w.mainNewsFeedAtom,e=>(0,k.mergeNormalizedNewsItems)(e.filter(e=>e.tags?.provider!=="tree"),t.data||[]))):"status"===t.op&&(0,r.getDefaultStore)().set(w.schizoNewsStatusAtom,t.data)');
  replace('m&&(0,y.jsx)(T,{},"persistent-tealnews-news-feed-worker")','null');
  for(const archived of ['d&&(0,y.jsx)(A,{phoenixNewsApiKey:c},"persistent-phoenix-news-feed-worker")','f&&b(l)&&(0,y.jsx)(S,{risitasNewsKey:l},"persistent-risitas-news-feed-worker")','g&&(0,y.jsx)(x,{},"persistent-arkham-news-feed-worker")'])replace(archived,'null');
  const start=source.indexOf('let P=(0,t.memo)'),end=source.indexOf('P.displayName="TreeNewsFeedWorkerComponent"');
  if(start<0||end<start)throw Error('Tree component fingerprint changed');
  const segment=source.slice(start,end),cleanup='t.terminate(),a.current=null';if(segment.split(cleanup).length!==2)throw Error('Tree cleanup fingerprint changed');
  source=source.slice(0,start)+segment.replace(cleanup,cleanup+',(0,r.getDefaultStore)().set(w.treeNewsAtom,[]),(0,r.getDefaultStore)().set(w.mainNewsFeedAtom,e=>e.filter(e=>e.tags?.provider!=="tree")),(0,r.getDefaultStore)().set(w.schizoNewsStatusAtom,{connection:"idle",historyAvailable:false})')+source.slice(end);
 }
 if(path.basename(filename)==='3tmun3y5qepa_.js'){
  const before='function at(e){return!e||e.startsWith(t9)||!(e=>{for(let t of ae)if(e.includes(`//${t}/`))return!0;return!1})(e)?e:`${t9}${encodeURIComponent(e)}`}';
  replace(before,'function at(value){return ('+newsMediaUrl.toString()+')(value)}');
  const ast=parse(source);let image;const walk=n=>{if(!n||typeof n!=='object')return;if(n.type==='VariableDeclarator'&&n.id?.name==='tH')image=n.init;for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);}};walk(ast);if(!image)throw Error('News image fingerprint changed');
  source=source.slice(0,image.start)+'(0,a.memo)(props=>('+newsImage.toString()+')(a,at(props.url),(0,o.useAtomValue)(p.enableCollapseImagesAtom)))'+source.slice(image.end);
  replace('tZ=({url:e})=>{let s=', 'tZ=({url:e})=>{const [schizoMediaFailed,schizoSetMediaFailed]=(0,a.useState)(false);(0,a.useEffect)(()=>schizoSetMediaFailed(false),[e]);let s=');
  replace('return l?(0,t.jsx)("div",{className:tQ.default.linkContainer','return l||schizoMediaFailed?(0,t.jsx)("div",{className:tQ.default.linkContainer');
  replace('ref:s,autoPlay:!0,controls:!0,preload:', 'ref:s,onError:()=>schizoSetMediaFailed(true),autoPlay:!0,controls:!0,preload:');
  replace('preload:"metadata",muted:!0,playsInline:!0,className:tQ.default.videoPreview','onError:()=>schizoSetMediaFailed(true),preload:"metadata",muted:!0,playsInline:!0,className:tQ.default.videoPreview');
  const component='const SchizoNewsStatus=()=>{const state=(0,o.useAtomValue)(m.schizoNewsStatusAtom);if(state.connection==="live")return null;return(0,t.jsxs)("div",{className:"schizo-news-status",role:"status","data-connection":state.connection,title:"Tree News public feeds may include provider delays. An optional Tree key is saved only on this device.",children:[(0,t.jsx)("span",{className:"schizo-news-status__dot"}),state.connection==="idle"?"Tree News is off · enable it in News settings":state.historyAvailable?"Tree News · recent headlines · reconnecting":state.connection==="connecting"?"Connecting to Tree News…":state.connection==="signedout"?"Sign in to load news":"Tree News unavailable · retrying automatically"]})};';
  replace('ax.displayName="NewsFeedHeader";',component+'ax.displayName="NewsFeedHeader";');
  replace('}),(0,t.jsx)(td,{}),(0,t.jsxs)("div",{className:a_.default.topPanel','}),(0,t.jsx)(td,{}),(0,t.jsx)(SchizoNewsStatus,{}),(0,t.jsxs)("div",{className:a_.default.topPanel');
  source=patchNewsExecution(retireTerminalFeatures(source,filename));
 }
 if(path.basename(filename)==='0iwmu7o28k16k.js'){
  replace('{label:"Schizo Terminal Feed",options:{skipTranslate:!0,details:"trade.tealnews-feed-description"},children:(0,t.jsx)(R,{checked:g,onChange:()=>f(!g)})},','');
  replace('details:"trade.tree-news-description"','details:"Public Tree News feed; provider delays may apply. No API key is required. An optional Tree key stays on this device."');
  source=source.replaceAll('value:d,autoComplete:"off",onChange:', 'value:d,type:"password",autoComplete:"off",onChange:');
  source=patchNewsSettings(source);
 }
 return source;
}
