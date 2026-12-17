import path from 'node:path';
export function registerAnalyticsRenderer(React,Grid,geometry,useTicker,render,unmount){
 globalThis.__schizoAnalyticsRenderer={React,Grid,geometry,useTicker,render,unmount};
 globalThis.dispatchEvent(new CustomEvent('schizo-analytics-ready'));
}
export function patchAnalyticsWorkspace(source,filename){
 if(path.basename(filename)!=='1h4j5r5nc5nxu.js')return source;
 const anchor='let eJ=(0,v.WidthProvider)(v.Responsive),eX=';
 if(source.split(anchor).length!==2)throw Error('Analytics native grid bridge changed');
 return source.replace(anchor,'let eJ=(0,v.WidthProvider)(v.Responsive);('+registerAnalyticsRenderer.toString()+')(r,v.Responsive,eH,()=>(0,a.useAtomValue)(A.activeSymbolAtom),(node,host)=>e.i(16889).render(node,host),host=>e.i(16889).unmount(host));let eX=');
}
