import path from 'node:path';
import {parse} from '@babel/parser';
import {chartVenueLabel} from './developer-features.mjs';

// The chart frame has a separate Storage prototype. Pass its preferences through
// the signed-in parent's storage adapter instead of the frame's unscoped store.
export function patchTradingViewPreferences(source,filename){
 if(path.basename(filename)!=='3mudz806o3ejp.js')return source;
 const marker='widgetOptions:{debug:!1,theme:r||"dark"';
 if(source.split(marker).length!==2)throw Error('Captured TradingView preference options fingerprint changed');
 const venue='exchange:this._exchangeName.toLocaleUpperCase()';
 if(source.split(venue).length!==2)throw Error('Captured chart venue label fingerprint changed');
 return source.replace(marker,'widgetOptions:{debug:!1,settings_adapter:globalThis.__schizoTerminalLocalChartSettingsAdapter(),theme:r||"dark"').replace(venue,'exchange:('+chartVenueLabel.toString()+')(this._exchangeName,globalThis.__schizoTerminalDeveloperFeatures)');
}

// Selection already updates market state. Native history integrates with Next's
// search-param hook without fetching captured RSC data or remounting the app.
export function patchSymbolNavigation(source,filename){
 if(path.basename(filename)!=='1h4j5r5nc5nxu.js')return source;
 const start=source.indexOf('e.s(["SymbolRouterWorker",0,()=>{'),end=source.indexOf('}],832821)',start);
 if(start<0||end<0)throw Error('Captured symbol router fingerprint changed');
 let worker=source.slice(start,end);
 for(const [before,after]of [
  ['if(c(m)&&(d||!h)&&e){','if(c(m)&&(d||!h)&&e&&h!==e){'],
  ['f.push(r,{scroll:!1})','window.history.pushState(null,"",r)'],
  ['f.replace(r,{scroll:!1})','window.history.replaceState(null,"",r)']
 ]){
  if(worker.split(before).length!==2)throw Error('Captured symbol navigation fingerprint changed');
  worker=worker.replace(before,after);
 }
 return source.slice(0,start)+worker+source.slice(end);
}

// The captured chart uses four synchronous browser prompts. Electron does not
// implement prompt(). Convert only those known UI handlers to await our dialog.
// Adapt only the known recovered handlers.
export function patchChartDialogs(source,filename){
 if(path.basename(filename)!=='3mudz806o3ejp.js')return source;
 const ast=parse(source,{sourceType:'unambiguous'}),functions=new Set(),edits=[];
 const functionTypes=new Set(['FunctionExpression','FunctionDeclaration','ArrowFunctionExpression','ClassMethod','ObjectMethod']);
 function visit(node,owner){
  if(!node||typeof node!=='object')return;
  if(functionTypes.has(node.type))owner=node;
  if(node.type==='CallExpression'&&node.callee.type==='Identifier'&&node.callee.name==='prompt'){
   if(!owner||owner.generator)throw Error('Unexpected chart prompt handler');
   if(owner.type==='ClassMethod'&&!['_handleSaveLayout','_handleSaveCurrentLayout'].includes(owner.key.name))throw Error('Unexpected chart prompt method');
   functions.add(owner);edits.push({start:node.callee.start,end:node.callee.end,text:'await globalThis.__schizoTerminalLocalPrompt'});
  }
  for(const [key,value]of Object.entries(node)){if(['loc','start','end','extra','comments','tokens'].includes(key))continue;if(Array.isArray(value))for(const child of value)visit(child,owner);else if(value&&typeof value==='object'&&value.type)visit(value,owner);}
 }
 visit(ast,null);
 if(edits.length!==4)throw Error('Captured chart prompt fingerprint changed');
 for(const fn of functions)if(!fn.async)edits.push({start:fn.start,end:fn.start,text:'async '});
 for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 return source;
}

// Correct the captured TradingView datafeed's inclusive history boundary.
// Its indicator backfills require strictly older bars, separate from live ticks.
export function patchTradingViewHistory(source,filename){
 if(path.basename(filename)!=='3mudz806o3ejp.js')return source;
 const start='async getBars(e,t,i,r,n){let s=Date.now();';
 if(source.split(start).length!==2)throw Error('Captured TradingView datafeed fingerprint changed');
 return source.replace(start,'async getBars(e,t,i,r,n){const localHistoryCallback=r;r=(bars,metadata)=>{const normalized=globalThis.__schizoTerminalLocalHistoryBars(bars,i.to);setTimeout(()=>localHistoryCallback(normalized,metadata),0);};let s=Date.now();');
}

// A realtime candle can populate the cache before its history boundary exists.
// Treat this as an uncached history request instead of dereferencing null.
export function patchTradingViewCache(source,filename){
 if(path.basename(filename)!=='library.668013b6b41ce2feaa5c.js')return source;
 const condition='if (0 === this._cache.bars.length || (void 0 !== e.to && t <= (0, n.ensureNotNull)(this._leftDate)))';
 if(source.split(condition).length!==2)throw Error('Captured TradingView history-cache fingerprint changed');
 return source.replace(condition,'if (null === this._leftDate || 0 === this._cache.bars.length || (void 0 !== e.to && t <= (0, n.ensureNotNull)(this._leftDate)))');
}

function chartExportPalette(theme){
 const light=String(theme).toLowerCase()==='light';
 const fallback={surface:light?'#f4f7f7':'#151c20',border:light?'#c9d5d7':'#304047',ink:light?'#172529':'#d9e7e8',accent:light?'#087e70':'#55d4c0'};
 try{
  const style=parent.getComputedStyle(parent.document.querySelector('.AppHeader')??parent.document.documentElement);
  const color=(token,base)=>{
   const value=style.getPropertyValue(token).trim();
   return value&&CSS.supports('color',value)?value:base;
  };
  return {surface:color('--st-surface',fallback.surface),border:color('--st-border',fallback.border),ink:color('--st-ink',fallback.ink),accent:color('--st-accent',fallback.accent)};
 }catch{return fallback;}
}
export function patchTradingViewExport(source,filename){
 if(path.basename(filename)!=='library.668013b6b41ce2feaa5c.js')return source;
 const start=source.indexOf('class jg {'),end=source.indexOf('var Gg =',start);
 if(start<0||end<0)throw Error('TradingView chart export renderer changed');
 let renderer=source.slice(start,end);
 const replace=(from,to)=>{if(renderer.split(from).length!==2)throw Error('TradingView chart export changed: '+from);renderer=renderer.replace(from,to);};
 replace('constructor(e, t) {','constructor(e, t) { const palette=('+chartExportPalette.toString()+')(e.theme); this._schizoExportPalette=palette;');
 replace("backgroundColor: L.themes[e.theme].getThemedColor('color-bg-primary'),",'backgroundColor: palette.surface,');
 replace("borderColor: L.themes[e.theme].getThemedColor('color-border'),",'borderColor: palette.border,');
 replace('Math.round(60 * e)','Math.round(38 * e)');
 replace('d.drawImage(t.image, Math.round(10 * e), c + Math.round(l / 2 - t.height / 2), t.width, t.height);',`
            const pad=Math.round(10*e),canBrand=t.width+Math.round(145*e)<=h.width;
            const logoX=canBrand?h.width-t.width-pad:pad;
            d.drawImage(t.image,logoX,c+Math.round((l-t.height)/2),t.width,t.height);
            if(canBrand){
              const {accent,ink}=this._schizoExportPalette;
              d.fillStyle=accent;d.fillRect(pad,c+Math.round((l-6*e)/2),Math.round(6*e),Math.round(6*e));
              d.fillStyle=ink;d.font='600 '+Math.round(11*e)+'px system-ui';d.textBaseline='middle';
              d.fillText('Schizo Terminal',pad+Math.round(13*e),c+Math.round(l/2));
            }`);
 replace('i.strokeRect(0, 0, t.width, t.height)','i.strokeRect(.5, .5, t.width-1, t.height-1)');
 return source.slice(0,start)+renderer+source.slice(end);
}

export function patchPreviewChartMode(source,filename){
 if(path.basename(filename)!=='35my3-k1wmmyk.js')return source;
 const before='return o||!e||!a}])},361245';if(source.split(before).length!==2)throw Error('Chart preview mode fingerprint changed');return source.replace(before,'return o||!e}])},361245');
}
