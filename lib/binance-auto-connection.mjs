import path from 'node:path';
const once=(s,from,to)=>{if(s.split(from).length!==2)throw Error('Binance automatic setup fingerprint changed: '+from.slice(0,80));return s.replace(from,to);};

export function binanceSetupFeedback(React,state,retry){
 if(!state)return null;const h=React.createElement,error=state.phase==='error';
 return h('section',{className:'schizo-binance-feedback'+(error?' has-error':''),role:error?'alert':'status','aria-live':'polite'},
  h('strong',null,error?state.title:state.phase==='verified'?state.label+' detected':'Checking '+state.label+'…'),
  h('p',null,error?state.message:state.phase==='verified'?'Account type and wallet read access verified.':'Verifying account type and read access. Your Binance account mode stays unchanged.'),
  error?h('div',{className:'schizo-binance-feedback-actions'},h('button',{type:'button',onClick:retry},'Retry'),h('a',{href:'https://www.binance.com/en/my/settings/api-management',target:'_blank',rel:'noopener noreferrer'},'Open Binance API settings ↗')):null,
  error&&state.detail?h('details',null,h('summary',null,'Details'),h('pre',null,state.detail)):null);
}
export function binanceChoicesFeedback(React,choices,feedback){
 if(!feedback||!choices?.props)return choices;
 const children=[].concat(choices.props.children??[]).map(child=>child?.props?.className==='schizo-connect-coverage'?feedback:child);
 return React.cloneElement(choices,{},...children);
}

export function patchBinanceAutoConnection(source,filename){
 if(path.basename(filename)!=='1h4j5r5nc5nxu.js')return source;
 source=once(source,'function({exchange:e,form:t,onFinish:n,mode:a="normal",isEditing:o=!1}){','function({exchange:e,form:t,onFinish:n,mode:a="normal",isEditing:o=!1,onBinanceState:schizoReport}){const schizoAlive=(0,r.useRef)(true),schizoProbe=(0,r.useRef)(null),schizoGeneration=(0,r.useRef)(0);(0,r.useEffect)(()=>{schizoAlive.current=true;return()=>{schizoAlive.current=false;schizoProbe.current?.dispose();};},[]);');
 source=once(source,'let l=await (0,Q.createExchangeFromAccount)(i),c=','let schizoInner,l=["binance","binancepm"].includes(i.exchange)?{async validateAccount(){const module=await import("/binance-connection.mjs");if(!schizoAlive.current||schizoRun!==schizoGeneration.current)throw Error("Connection setup was closed.");schizoInner=module.createBinanceAutoValidator(i,config=>(0,Q.createExchangeFromAccount)(config),{onState:state=>{if(schizoAlive.current&&schizoRun===schizoGeneration.current)schizoReport?.(state);}});return schizoInner.validateAccount();},dispose(){schizoInner?.dispose();}}:await (0,Q.createExchangeFromAccount)(i),c=');
 source=once(source,'let C=(0,r.useCallback)(async e=>{','let C=(0,r.useCallback)(async e=>{const schizoRun=++schizoGeneration.current;');
 source=once(source,'return{selectedExchangeName:s,','(0,r.useEffect)(()=>()=>{++schizoGeneration.current;schizoProbe.current?.dispose();schizoProbe.current=null;if(schizoAlive.current){u(false);schizoReport?.(null);}},[s,d,(0,K.useWatch)("apiKey",t),(0,K.useWatch)("apiSecret",t)]);return{selectedExchangeName:s,');
 source=once(source,'d=null;u(!0);try{let e=await l.validateAccount();','d=null;schizoProbe.current=l;u(!0);try{let e=await l.validateAccount();');
 source=once(source,'catch(e){d=e?.toString()}finally{','catch(e){d=e?.toString();if(["binance","binancepm"].includes(i.exchange)&&schizoAlive.current&&schizoRun===schizoGeneration.current)schizoReport?.({phase:"error",title:"Binance setup could not finish",message:"Check your connection and retry.",detail:String(e?.message||e)});}finally{');
 source=once(source,'finally{u(!1),l.dispose()}if(d){','finally{if(schizoAlive.current&&schizoRun===schizoGeneration.current)u(!1);l.dispose();if(schizoProbe.current===l)schizoProbe.current=null;}if(!schizoAlive.current||schizoRun!==schizoGeneration.current)return;if(d&&["binance","binancepm"].includes(i.exchange)){t.setFields([{name:"apiKey",errors:[]},{name:"apiSecret",errors:[]}]);throw Error(String(d));}if(d){');
 source=once(source,'n&&n(i)},[s,t,n,g,h,o,x,v,w])','n&&n(i)},[s,t,n,g,h,o,x,v,w,schizoReport])');
 source=once(source,'mode:y="normal"})=>{let{t:W}','mode:y="normal"})=>{const [schizoBinanceStatus,schizoSetBinanceStatus]=(0,r.useState)(null);let{t:W}');
 source=once(source,'isEditing:u}),eB=','isEditing:u,onBinanceState:schizoSetBinanceStatus}),eB=');
 source=once(source,'Z(null),et(null),ea(null),el(null),ed(','schizoSetBinanceStatus(null),Z(null),et(null),ea(null),el(null),ed(');
 source=once(source,',s,eB&&!u',',(String(ep).startsWith("binance")?('+binanceChoicesFeedback.toString()+')(r,s,('+binanceSetupFeedback.toString()+')(r,schizoBinanceStatus,()=>f.submit())):s),eB&&!u');
 return source;
}
