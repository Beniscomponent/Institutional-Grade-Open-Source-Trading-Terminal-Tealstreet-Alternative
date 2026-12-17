import path from 'node:path';import {parse} from '@babel/parser';
// Keep the native TP/SL callbacks and order validation. Only chart geometry and
// label presentation change; touch and mouse use the same bracket paths.
export function patchMobileChartDesign(source,filename){
 if(path.basename(filename)!=='3mudz806o3ejp.js')return source;
 const edits=[],walk=n=>{if(!n||typeof n!=='object')return;
  if(n.type==='ClassMethod'){
   let text=source.slice(n.start,n.end),changed=false;
   const replace=(from,to)=>{if(text.split(from).length!==2)throw Error('Mobile chart fingerprint changed: '+n.key.name);text=text.replace(from,to);changed=true;};
   if(n.key.name==='resolveTradingLineChartLabelLayout')replace('?24:16','?(this.options.width<600?34:24):16');
   if(n.key.name==='renderTradingLine'){
    replace('d=u_(h),','d=Math.max(u_(h),this.options.width<600?28:0),');
    replace('p=u?24:16,','p=u?(this.options.width<600?34:24):16,');
    replace('fontSize:10,fontFamily:l,fontStyle:"bold"','fontSize:this.options.width<600?11:10,fontFamily:l,fontStyle:"bold"');
   }
   if(n.key.name==='_applyPositionLineProperties'){
    replace('e.setPnl(i),e.setPnlShort(y)','e.setPnl((globalThis.innerWidth<=600?"P&L ":"")+i),e.setPnlShort((globalThis.innerWidth<=600?"P&L ":"")+y)');
   }
   if(n.key.name==='renderMainCanvas')replace('r=e.lineColor,t.length&&r?','r=e.lineColor,this.options.width<600&&t.length>2&&(t=[t.at(-1),t[1]]),t.length&&r?');
   if(changed)edits.push({start:n.start,end:n.end,text});
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);
 };walk(parse(source));if(edits.length!==4)throw Error('Mobile chart methods changed');for(const e of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,e.start)+e.text+source.slice(e.end);return source;
}
