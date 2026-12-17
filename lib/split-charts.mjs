import path from 'node:path';
const once=(source,before,after)=>{if(source.split(before).length!==2)throw Error('Split chart fingerprint changed: '+before.slice(0,90));return source.replace(before,after);};

// Freeze every visible pane before the shared ticker changes. Only the selected
// pane follows the header picker; saved symbols in hidden panes are retained.
export function useSplitChartSelection(React,stored,setStored,symbol,count,savedIndex=0,setIndex){
 const state=React.useRef(null),[,render]=React.useState(0);
 if(!state.current)state.current={index:Number.isInteger(savedIndex)?Math.max(0,Math.min(savedIndex,count-1)):0,external:undefined,symbols:[...(stored||[])]};
 const current=state.current;current.index=Math.min(current.index,count-1);
 const next=[...(stored||[])];
 for(let index=0;index<count;index++)next[index]=next[index]||current.symbols[index]||symbol;
 if(count===1||symbol!==current.external)next[current.index]=symbol;
 current.external=symbol;current.symbols=next;
 const visibleKey=JSON.stringify(next.slice(0,count));
 React.useEffect(()=>{if(next.slice(0,count).every((value,index)=>stored?.[index]===value))return;setStored(previous=>{const result=[...(previous||[])];for(let index=0;index<count;index++)result[index]=next[index];return result.length===(previous||[]).length&&result.every((value,index)=>value===previous[index])?previous:result;});},[setStored,count,visibleKey,stored]);
 const select=index=>{if(Number.isInteger(index)&&index>=0&&index<count&&current.index!==index){current.index=index;setIndex?.(index);render(value=>value+1);}};
 return {symbols:next.slice(0,count),index:current.index,select,isActive:index=>state.current.index===index};
}

export function selectChartMarket(symbol,account,{select,save,getActiveAccount,resolve,setActive,followAccount=false,setAccount,available=true}){
 if(typeof symbol!=='string'||!symbol)return;
 if(!available)return;
 select();save(symbol);
 if(followAccount){setAccount(account);setActive(symbol,account);return;}
 const target=getActiveAccount(),resolved=account===target?symbol:resolve(symbol,account,target);
 if(resolved)setActive(resolved,target);
}

export function splitChartPane(jsx,jsxs,className,chart,{split,index,symbol,active,activate,account='',accounts=[],changeAccount}){
 if(!split)return jsx('div',{className,children:chart});
 const connections=accounts.filter(a=>a.active&&!a.deletedAt),available=!account||connections.some(a=>a.name===account);
 return jsxs('div',{className:className+' schizo-chart-pane','data-chart-pane-index':index,'data-chart-pane-active':String(active),'data-chart-pane-account':account,role:'group','aria-label':'Chart '+(index+1)+' · '+symbol+' · '+account,children:[jsxs('div',{className:'schizo-chart-pane-heading',children:[jsx('button',{type:'button',className:'schizo-chart-pane-target','aria-label':'Use '+symbol+' from chart '+(index+1)+' for orders','aria-pressed':active,disabled:!available,onClick:()=>activate(symbol),children:jsxs('span',{children:[jsx('strong',{children:symbol}),jsx('span',{className:'schizo-chart-pane-status',children:available?(active?'Trading selected':'Use for orders'):'Connection unavailable'})]})}),jsx('select',{'aria-label':'Connection for chart '+(index+1),title:account,value:account,onChange:e=>changeAccount?.(e.target.value),children:[...(!connections.some(a=>a.name===account)?[jsx('option',{value:account,disabled:true,children:account||'Choose connection'},'missing')]:[]),...connections.map(a=>jsx('option',{value:a.name,children:a.name+' · '+(a.exchange==='bybitdemo'?'Bybit Demo':a.exchange==='bybit'?'Bybit':a.exchange)},a.name))]})]}),jsx('div',{className:'schizo-chart-pane-body',children:chart})]});
}

export function patchSplitCharts(source,filename){
 if(path.basename(filename)!=='3mudz806o3ejp.js')return source;
 source=once(source,'[h]=(0,p.useTabStateField)(e,"multiChartSymbols"),[d]','[h,schizoSetSymbols]=(0,p.useTabStateField)(e,"multiChartSymbols"),[d]');
 source=once(source,'[d]=(0,p.useTabStateField)(e,"activeSymbol",!0),c=l||"1"','d=(0,schizoJotai.useAtomValue)(schizoState.activeSymbolAtom),schizoDefaultAccount=(0,schizoJotai.useAtomValue)(schizoState.activeAccountAtom),[schizoStoredAccounts,schizoSetAccounts]=(0,p.useTabStateField)(e,"multiChartAccounts"),[schizoPaneIndex,schizoSetPaneIndex]=(0,p.useTabStateField)(e,"multiChartActiveIndex"),c=l||"1"');
 source=once(source,'g=(0,a.useMemo)(()=>{let e=[];for(let t=0;t<u.chartCount;t++)e.push(h?.[t]||d);return e},[u.chartCount,h,d])','schizoPanes=('+useSplitChartSelection.toString()+')(a,h,schizoSetSymbols,d,u.chartCount,schizoPaneIndex,schizoSetPaneIndex),schizoAccountPanes=('+useSplitChartSelection.toString()+')(a,schizoStoredAccounts,schizoSetAccounts,schizoDefaultAccount,u.chartCount,schizoPaneIndex),g=schizoPanes.symbols');
 source=once(source,'chartIndex:r,symbol:i,width:m,height:f,engine:n,linked:s','chartIndex:r,symbol:i,width:m,height:f,engine:n,linked:s,splitLayout:u.chartCount>1,paneActive:schizoPanes.index===r,paneAccount:schizoAccountPanes.symbols[r],onPaneAccountChange:(index,account)=>schizoSetAccounts(previous=>{const next=[...(previous||[])];next[index]=account;return next;}),onPaneSelect:index=>{schizoPanes.select(index);schizoAccountPanes.select(index);},isPaneActive:schizoPanes.isActive');
 source=once(source,'height:s,engine:g="tradingview",linked:m=!1})=>','height:s,engine:g="tradingview",linked:m=!1,splitLayout:schizoSplit=!1,paneActive:schizoActive=!0,paneAccount:schizoAccount,onPaneAccountChange:schizoChangeAccount,onPaneSelect:schizoSelect,isPaneActive:schizoIsActive})=>');
 source=once(source,'[b]=(0,p.useTabStateField)(e,"activeAccount",!0),[v,w]','[schizoTabAccount]=(0,p.useTabStateField)(e,"activeAccount",!0),b=schizoAccount||schizoTabAccount,[schizoConnections]=(0,schizoAccounts.default)(),[v,w]');
 source=once(source,'U(e)},[i,U,T])','!schizoSplit&&(!schizoIsActive||schizoIsActive(i))&&U(e)},[i,U,T,schizoIsActive,schizoSplit])');
 source=once(source,'let W=(0,ai.useMutableCallback)(()=>{','let schizoActivate=(0,ai.useMutableCallback)(symbol=>{if(!schizoSplit)return;('+selectChartMarket.toString()+')(symbol,b,{select:()=>schizoSelect?.(i),save:V,getActiveAccount:()=>(0,gStore.getDefaultStore)().get(u.activeAccountAtom),resolve:al.resolveSymbolForAccount,setActive:aa.setActiveSymbolSafe,followAccount:true,setAccount:account=>(0,gStore.getDefaultStore)().set(u.activeAccountAtom,account),available:schizoConnections.some(account=>account.name===b&&account.active&&!account.deletedAt)});}),schizoChooseAccount=(0,ai.useMutableCallback)(account=>{if(!schizoConnections.some(value=>value.name===account&&value.active&&!value.deletedAt))return;const symbol=(0,al.resolveSymbolForAccount)(r,b,account);if(!symbol)return;schizoChangeAccount?.(i,account);schizoSelect?.(i);V(symbol);(0,gStore.getDefaultStore)().set(u.activeAccountAtom,account);(0,aa.setActiveSymbolSafe)(symbol,account);}),W=(0,ai.useMutableCallback)(()=>{');
 // `g` is the SubChart engine argument. Use a local alias for the existing store
 // import so selecting a pane cannot accidentally call a method on that string.
 source=once(source,'var yc=e.i(292534);','var yc=e.i(292534),gStore=e.i(75538),schizoAccounts=e.i(113968),schizoJotai=e.i(444307),schizoState=e.i(913677);');
 const forward='setActiveSymbol:V,onPriceClick:W,syncActiveSymbolOnClick:!0';
 if(source.split(forward).length!==3)throw Error('Split chart engine forwarding changed');
 source=source.replaceAll(forward,forward+',onPaneActivate:schizoActivate');
 const session='syncActiveSymbolOnClick:e.syncActiveSymbolOnClick';
 if(source.split(session).length!==3)throw Error('Chart session forwarding changed');
 source=source.replaceAll(session,session+',onPaneActivate:e.onPaneActivate');
 // All chart clicks arrive through the session event, including clicks inside
 // the chart iframe. Activate the pane before its local symbol callback runs.
 source=once(source,'k=(0,ai.useMutableCallback)(()=>!!e.syncActiveSymbolOnClick),','schizoActivatePane=(0,ai.useMutableCallback)(e.onPaneActivate||o6.default),k=(0,ai.useMutableCallback)(()=>!!e.syncActiveSymbolOnClick),');
 source=once(source,'let i=T();i&&(e=>{','let i=T();try{const symbol=ag(t.activeChart().symbol());schizoActivatePane(symbol);if(i&&((i.symbol&&i.symbol!==symbol)||(i.account&&i.account!==s)))i=void 0;}catch{}i&&(e=>{');
 // Wrap only the two SubChart roots, retaining each engine and its native props.
 const start=source.indexOf('let yu=(0,a.memo)'),end=source.indexOf('yu.displayName="SubChart"',start);
 if(start<0||end<start)throw Error('SubChart boundaries changed');
 let component=source.slice(start,end);
 const root='(0,o.jsx)("div",{className:yc.default.subChart,children:';
 if(component.split(root).length!==3)throw Error('Split chart roots changed');
 // Both roots end at the engine call; balance brackets with a tiny lexical scan.
 let offset=0;
 while(true){const at=component.indexOf(root,offset);if(at<0)break;const childStart=at+root.length;let depth=0,quote='',escaped=false,childEnd=-1;for(let i=childStart;i<component.length;i++){const c=component[i];if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='('||c==='['||c==='{')depth++;else if(c===')'||c===']'||c==='}'){if(depth===0){childEnd=i;break;}depth--;}}if(childEnd<0||component.slice(childEnd,childEnd+2)!=='})')throw Error('SubChart root end changed');const replacement='('+splitChartPane.toString()+')(o.jsx,o.jsxs,yc.default.subChart,'+component.slice(childStart,childEnd)+',{split:schizoSplit,index:i,symbol:r,active:schizoActive,activate:schizoActivate,account:b,accounts:schizoConnections,changeAccount:schizoChooseAccount})';component=component.slice(0,at)+replacement+component.slice(childEnd+2);offset=at+replacement.length;}
 return source.slice(0,start)+component+source.slice(end);
}
