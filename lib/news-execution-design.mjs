import {parse} from '@babel/parser';

export function renderNewsOrderButton(React,props){
 const h=React.createElement,flight=React.useRef(false),[state,setState]=React.useState({pending:false,error:''});
 const click=async event=>{
  event.preventDefault();event.stopPropagation();if(flight.current||props.disabled)return;
  flight.current=true;setState({pending:true,error:''});
  try{await props.onClick(event);setState({pending:false,error:''});}
  catch(error){setState({pending:false,error:error instanceof Error?error.message:String(error??'Order failed. Please retry.')});}
  finally{flight.current=false;}
 };
 return h('span',{className:'schizo-news-order-control'},h('button',{...props,type:'button',onClick:click,disabled:props.disabled||state.pending,'aria-busy':state.pending},state.pending?'Sending…':props.children),state.error?h('span',{className:'schizo-news-order-error',role:'alert',title:state.error},state.error):null);
}
export function newsQuoteSize(size,market,last,convert){
 const quote=Number(size),price=Number(last),contract=market.isInverse?Number(market.contractSize??1):1;
 if(!Number.isFinite(quote)||quote<=0||!Number.isFinite(price)||price<=0||!Number.isFinite(contract)||contract<=0)throw Error('Wait for a valid market price and choose a positive order size.');
 const amount=market.isInverse?quote/contract:convert(market,quote/price);
 if(!Number.isFinite(amount)||amount<=0)throw Error('This order size is below the market precision.');
 return amount;
}
export function patchNewsExecution(source){
 const ast=parse(source);let component,declarator,convert;
 const walk=n=>{if(!n||typeof n!=='object')return;if(n.type==='VariableDeclarator'&&n.id.name==='ex'&&source.slice(n.start,n.end).includes('NewsTradingMarket:ticker')){component=n.init;declarator=n;}
  if(n.type==='VariableDeclarator'&&n.id.name==='B'&&source.slice(n.start,n.end).includes('baseToNativeContracts')&&n.end-n.start<500)convert=n.init;
  for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);}};walk(ast);
 if(!component||!convert)throw Error('News execution component changed');
 let text=source.slice(component.start,component.end);
 const replace=(from,to,count=1)=>{if(text.split(from).length!==count+1)throw Error('News execution fingerprint changed: '+from);text=text.replaceAll(from,to);};
 replace('(0,X.chaseOrder)(','await (0,X.chaseOrder)(',2);replace('(0,ee.createTWAPOrder)(','await (0,ee.createTWAPOrder)(',2);
 replace('randomnessPercentage:1,reduceOnly:!0','randomnessPercentage:1,reduceOnly:!1',2);
 replace('className:em.default.container,','className:em.default.container+" schizo-news-execution",');
 replace('className:em.default.buttonRowContainer,','className:em.default.buttonRowContainer+" schizo-news-orders",');
 replace('(0,t.jsx)(V.default,{className:(0,I.default)("order-button news-button num"','(0,t.jsx)(SchizoNewsOrderButton,{className:(0,I.default)("order-button news-button num"',2);
 for(const [side,callback]of [['buy','A'],['sell','S']]){
  replace('onClick:'+callback+'.bind(void 0,e.size),children:ep(e.size,n?"":"$")','"data-news-side":"'+side+'","aria-label":"'+(side==='buy'?'Buy':'Sell')+' "+ep(e.size,"$")+" of "+d,onClick:'+callback+'.bind(void 0,e.size),children:["'+(side==='buy'?'Buy ':'Sell ')+'",ep(e.size,"$")]');
 }
 const edits=[[component,text],[convert,'(size,market,last)=>('+newsQuoteSize.toString()+')(size,market,last,R.baseToNativeContracts)'],[{start:declarator.start,end:declarator.start},'SchizoNewsOrderButton=props=>('+renderNewsOrderButton.toString()+')(a.default,props),']];
 for(const [node,value]of edits.sort((a,b)=>b[0].start-a[0].start))source=source.slice(0,node.start)+value+source.slice(node.end);return source;
}
