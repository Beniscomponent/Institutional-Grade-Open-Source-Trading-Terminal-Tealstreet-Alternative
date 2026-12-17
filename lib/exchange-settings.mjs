import path from 'node:path';
import {parse} from '@babel/parser';

export function exchangeSettingPresentation(setting,key,exchange,prefix=''){
 if(!String(exchange).startsWith('bybit'))return setting;
 const copy={smoothOrderbook:['Animate orderbook changes','Smooth transitions when orderbook levels change.'],blockOrderIfInsufficientMargin:['Check available margin before sending','Uses the terminal’s current balance estimate to catch oversized entries. Bybit makes the final acceptance decision.'],chartInstantOrders:['Preview pending orders on chart','Shows submitted changes immediately while waiting for exchange confirmation. It does not speed up execution.']}[key];
 return copy?{...setting,label:prefix+copy[0],options:{...setting.options,skipTranslate:true,details:copy[1]}}:setting;
}

export function patchExchangeSettings(source,filename){
 if(path.basename(filename)!=='2ubtj8-30p2um.js')return source;
 const ast=parse(source),edits=[];let mapping=0;
 const walk=n=>{if(!n||typeof n!=='object')return;
  if(n.type==='ArrowFunctionExpression'&&n.params[0]?.name==='a'&&source.slice(n.start,n.end).startsWith('a=>{let[n,l]=a,o=O(n,i);')){
   const result=n.body.body.find(n=>n.type==='ReturnStatement').argument;mapping++;edits.push({start:result.start,end:result.end,text:'('+exchangeSettingPresentation.toString()+')('+source.slice(result.start,result.end)+',n,i,e?(r.exchangePrettyNames[i]||i)+": ":"")'});
  }
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);
 };walk(ast);if(mapping!==1)throw Error('Exchange settings mapping changed');
 for(const e of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,e.start)+e.text+source.slice(e.end);
 const filter='Object.entries(l).filter',render='return(0,t.jsx)(u.default,{settings:o,search:e})';
 if(source.split(filter).length!==2||source.split(render).length!==2)throw Error('Exchange settings presentation changed');
 return source.replace(filter,'Object.entries(l).filter(([key])=>key!=="fasterPositionUpdates").filter').replace(render,'return(0,t.jsxs)("div",{className:"schizo-exchange-settings",children:[String(i).startsWith("bybit")&&(0,t.jsx)("p",{className:"schizo-settings-intro",children:"Optional display and local order checks. Exchange rules and fully funded Spot checks always apply."}),(0,t.jsx)(u.default,{settings:o,search:e})]})');
}
