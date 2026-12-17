import path from 'node:path';
import {parse} from '@babel/parser';

export function renderQuickActionLabel(label,offset,jsx,jsxs){
 const boundary=label.lastIndexOf(offset<0?' - ':' + '),base=offset&&boundary>=0?label.slice(0,boundary):label;
 return jsxs('span',{className:'schizo-quick-action__content',children:[
  jsx('span',{className:'schizo-quick-action__label',children:base}),
  jsx('span',{className:'schizo-quick-action__offset','aria-hidden':true,children:offset?(offset<0?'−':'+')+' '+Math.abs(offset):'At quote'})
 ]});
}

export function renderQuickChaseLabel(label,jsx,jsxs){
 return jsxs('span',{className:'schizo-quick-chase__content',children:[
  jsx('svg',{viewBox:'0 0 18 18',width:15,height:15,fill:'none',stroke:'currentColor',strokeWidth:1.5,'aria-hidden':true,children:jsx('path',{d:'M14.5 6.5a6 6 0 1 0 .3 4M14.5 2.5v4h-4',strokeLinecap:'round',strokeLinejoin:'round'})}),
  jsx('span',{children:label})
 ]});
}

export function renderQuickColumnHeading(index,single,bySide,translate,jsx){
 const label=single||bySide?translate(index?'trade.sell':'trade.buy'):index?'Take':'Offer';
 return jsx('div',{className:'schizo-quick-column__heading',children:label});
}

function replaceOnce(source,before,after,label){
 if(source.split(before).length!==2)throw Error('Quick-order '+label+' fingerprint changed');
 return source.replace(before,after);
}

// Decorate the recovered render tree. Order callbacks, sizes, offsets, guards,
// tooltips and user-selected layout modes remain the original implementation.
export function patchQuickOrderDesign(source,filename){
 const name=path.basename(filename);
 if(name==='3yjzz4_umc3d2.js'){
  const before='className:`order-button ${k.default.orderButton}`,style:{color:$,background:w,border:"2px solid #ffffff33"},children:T';
  return replaceOnce(source,before,'className:`order-button ${k.default.orderButton} schizo-quick-action`,"data-quick-side":e.side===o.OrderSide.Buy?"buy":"sell","data-quick-kind":e.type,"data-quick-offset":F,"aria-label":T,style:{"--st-action-color":w,"--st-action-contrast":$},children:('+renderQuickActionLabel.toString()+')(T,F,r.jsx,r.jsxs)','action presentation');
 }
 if(name!=='02yy15781u2_s.js')return source;
 const ast=parse(source,{sourceType:'unambiguous'});let component;
 const walk=(node,visit)=>{if(!node||typeof node!=='object')return;visit(node);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(child=>walk(child,visit));else if(value?.type)walk(value,visit);}};
 walk(ast,node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='e1'&&source.slice(node.start,node.end).includes('ClassicQuickOrder:storeData'))component=node;});
 if(!component)throw Error('Quick-order component fingerprint changed');
 const edits=[];let columns=0,containers=0;
 walk(component,node=>{
  if(node.type!=='ObjectExpression')return;
  const property=key=>node.properties.find(item=>item.type==='ObjectProperty'&&(item.key.name??item.key.value)===key);
  const className=property('className');if(!className)return;
  const value=source.slice(className.value.start,className.value.end),children=property('children')?.value;
  if(value==='eZ.default.container'||value==='`${eZ.default.container} ${eZ.default.singleColumn}`'){
   containers++;edits.push({start:className.value.start,end:className.value.end,text:'('+value+')+" schizo-quick-ticket","data-quick-layout":T?"shared":k?"side":"type"'});
  }
  if(value==='eZ.default.column'&&children?.type==='ArrayExpression'&&source.slice(children.start,children.end).includes('eV.QuickOrderButton')){
   const index=columns++%2,side=index?'sell':'buy';
   edits.push({start:className.value.start,end:className.value.end,text:value+'+" schizo-quick-column","data-quick-direction":T||k?"'+side+'":"mixed",role:"group","aria-label":(T||k?p("trade.'+side+'"):'+(index?'"Take"':'"Offer"')+')+" quick orders"'});
   edits.push({start:children.start+1,end:children.start+1,text:'('+renderQuickColumnHeading.toString()+')('+index+',T,k,p,i.jsx),'});
  }
 });
 if(columns!==6||containers!==3)throw Error('Quick-order layout fingerprint changed');
 for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
 const chase='className:`order-button ${e.side===d.OrderSide.Buy?eE.default.buy:eE.default.sell}`,style:{height:"calc(var(--spacing-base) + var(--spacing-xl))",border:"2px solid #ffffff33"},children:t';
 source=replaceOnce(source,chase,'className:`order-button ${e.side===d.OrderSide.Buy?eE.default.buy:eE.default.sell} schizo-quick-chase`,"data-quick-side":e.side===d.OrderSide.Buy?"buy":"sell","aria-label":t,style:{"--st-action-color":e.side===d.OrderSide.Buy?"var(--buy-color)":"var(--sell-color)","--st-action-contrast":e.side===d.OrderSide.Buy?"var(--buy-color-contrast)":"var(--sell-color-contrast)"},children:('+renderQuickChaseLabel.toString()+')(t,i.jsx,i.jsxs)','chaser presentation');
 source=replaceOnce(source,'className:eZ.default.tpslSection,children:','className:eZ.default.tpslSection+" schizo-quick-risk",children:','exit controls');
 source=replaceOnce(source,'className:eZ.default.tpslDisclosure,dividerHeader:!0','className:eZ.default.tpslDisclosure,dividerHeader:!1','exit disclosure style');
 source=replaceOnce(source,'label:p("trade.tp-sl","TP / SL"),storageKey:eY','label:(0,i.jsxs)("span",{className:"schizo-quick-risk__label",children:[(0,i.jsx)("span",{children:p("trade.tp-sl","TP / SL")}),(0,i.jsx)("span",{className:"schizo-quick-risk__hint",children:"Take profit / Stop loss"})]}),storageKey:eY','exit label');
 const size='children:[(0,t.jsx)("span",{style:{color:m?"var(--buy-color)":"var(--sell-color)"},children:c(`trade.${s}`)})," ",n," ",e.base," ",(0,t.jsxs)("span",{className:M.default.quoteDisplay,';
 source=replaceOnce(source,size,'children:[(0,t.jsx)("span",{className:"schizo-order-detail__side",style:{color:m?"var(--buy-color)":"var(--sell-color)"},children:c(`trade.${s}`)})," ",(0,t.jsxs)("span",{className:"schizo-order-detail__size",children:[n," ",e.base]})," ",(0,t.jsxs)("span",{className:M.default.quoteDisplay,','size summary');
 source=replaceOnce(source,'title:c("trade.imr"),children:[c("trade.margin"),": ",a," ",(0,j.getMarginCurrency)(e)]','title:c("trade.imr"),children:[(0,t.jsxs)("span",{className:"schizo-order-detail__margin",children:[(0,t.jsx)("span",{children:c("trade.margin")}),(0,t.jsxs)("span",{children:[a," ",(0,j.getMarginCurrency)(e)]})]})]','margin summary');
 return source;
}
