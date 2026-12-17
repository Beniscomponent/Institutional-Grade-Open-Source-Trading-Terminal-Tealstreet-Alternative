import path from 'node:path';
import {parse} from '@babel/parser';

export function publishTerminalSound(React,enabled,volume){
 React.useEffect(()=>{const value={enabled:enabled===true,volume:Math.min(100,Math.max(0,Number(volume)||0))};globalThis.__schizoTerminalSoundPreferences=value;globalThis.dispatchEvent(new CustomEvent('schizo-sound-preferences',{detail:value}));},[enabled,volume]);
}

export function renderTradesModule(React,{symbol,tabId}){
 const ref=React.useRef(null);
 React.useEffect(()=>{let destroyed=false,module;import('/trades-module.mjs').then(({mountTrades})=>{if(!destroyed&&ref.current)module=mountTrades(ref.current,{symbol,storageKey:'terminal-trades:'+tabId});}).catch(()=>{if(!destroyed&&ref.current)ref.current.textContent='Trades could not load. Reopen this module to try again.';});return()=>{destroyed=true;module?.destroy();};},[symbol,tabId]);
 return React.createElement('div',{ref,style:{height:'100%',width:'100%',minHeight:180},'data-schizo-trades':true});
}
export function patchTradesModule(source,filename){
 const name=path.basename(filename);if(!['409bm7oc0n4q8.js','1wk9wpt0in3n7.js','09fi8b47cjm_-.js'].includes(name))return source;
 if(name==='09fi8b47cjm_-.js'){
  const ast=parse(source);let target;
  const find=n=>{if(!n||typeof n!=='object')return;if(n.type==='VariableDeclarator'&&n.id?.name==='eN'&&n.init?.type==='CallExpression'&&source.slice(n.init.start,n.init.end).includes('x.soundEnabledAtom'))target=n.init;for(const value of Object.values(n))if(Array.isArray(value))value.forEach(find);else if(value?.type)find(value);};find(ast);
  const fn=target?.arguments[0],ret=fn?.body?.body?.find(n=>n.type==='ReturnStatement');if(!ret)throw Error('Terminal sound controls fingerprint changed');
  const text=source.slice(fn.start,ret.start)+'('+publishTerminalSound.toString()+')(stSoundReact,e,(0,v.useAtom)(x.soundVolumeAtom)[0]);'+source.slice(ret.start,fn.end);
  return source.slice(0,fn.start)+'((stSoundReact)=>('+text+'))(a)'+source.slice(fn.end);
 }
 const ast=parse(source),edits=[];
 const walk=n=>{if(!n||typeof n!=='object')return;if(n.type==='VariableDeclarator'&&n.init){const text=source.slice(n.init.start,n.init.end);if(text.includes('title:"Aggr"')||text.includes('title:"Aggr for Ticker"')){
  const independent=name==='409bm7oc0n4q8.js';edits.push({start:n.init.start,end:n.init.end,text:independent?'(0,r.memo)(({tabId:e})=>('+renderTradesModule.toString()+')(r,{symbol:"BTC",tabId:e||"trades"}))':'(0,r.memo)(({tabId:e})=>{let s=(0,o.useAtomValue)(l.activeSymbolAtom);return ('+renderTradesModule.toString()+')(r,{symbol:(0,i.toCanonicalSymbol)(s||"BTC"),tabId:e||"ticker-trades"});})'});
 }}for(const value of Object.values(n))if(Array.isArray(value))value.forEach(walk);else if(value?.type)walk(value);};walk(ast);
 if(edits.length!==1)throw Error('Trades module entry fingerprint changed: '+name+' / '+edits.length);
 const edit=edits[0];return source.slice(0,edit.start)+edit.text+source.slice(edit.end);
}
