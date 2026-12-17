import path from 'node:path';
import {parse} from '@babel/parser';
import {bybitSpotCoverage} from './bybit-spot.mjs';

const walk=(node,visit)=>{if(!node||typeof node!=='object')return;visit(node);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(child=>walk(child,visit));else if(value?.type)walk(value,visit);}};
const edit=(source,changes)=>{for(const change of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,change.start)+change.text+source.slice(change.end);return source;};
const replace=(source,from,to)=>{if(source.split(from).length!==2)throw Error('Bybit connection fingerprint changed: '+from.slice(0,70));return source.replace(from,to);};
const isBybit='["bybit","bybitdemo","bybitinverse","bybitspot","binance","binancespot","binancepm"].includes';
export const bybitDemoNotice='Use a Bybit Demo API key with read and trading access. Withdrawals are not required.';

export function connectionGuide(exchange){
 const provider=String(exchange??'').replace(/(?:inverse|spot|demo|pm|eu)+$/g,'');
 return 'https://schizo.pro/docs/'+({bybit:'bybit',binance:'binance',okx:'okx'}[provider]??'connecting-exchanges');
}

export function bybitHeading(React,icon,editing,exchange='bybit'){
 const h=React.createElement,provider=exchange.startsWith('binance')?'Binance':'Bybit';
 return h('header',{className:'schizo-connect-heading'},h('span',{className:'schizo-connect-mark'},icon),h('div',null,h('p',{className:'schizo-connect-eyebrow'},'YOUR EXCHANGE. YOUR WORKSPACE.'),h('h2',null,editing?'Your '+provider+' connection':'Connect to '+provider),h('p',null,'Bring your account into Schizo Terminal.')));
}

export function connectionSection(React,number,title,content,note){
 const h=React.createElement;
 return h('section',{className:'schizo-connect-section','data-connect-section':number},h('div',{className:'schizo-connect-section-heading'},h('span',null,number),h('h3',null,title)),note?h('p',{className:'schizo-connect-section-note'},note):null,content);
}

export function bybitMarketOptions(options){
 return options.filter(o=>!['bybitinverse','bybitspot','binancepm'].includes(o.value)).map(o=>o.value==='bybit'?{...o,title:'Futures + optional Spot',description:'Linear, inverse and fully funded Spot with one API key.'}:o.value==='binance'?{...o,title:'Futures',description:'Standard Futures or Portfolio Margin · detected automatically.'}:o.value==='binancepm'?{...o,title:'Portfolio Margin',description:'Use a Binance Portfolio Margin account.'}:o.value==='binancespot'?{...o,title:'Spot',description:'Trade using your Spot balances.'}:o);
}
export function bybitMarketChoices(React,content,exchange,editing){
 const h=React.createElement,children=content.props.children;
 const combined=['bybit','bybitdemo'].includes(exchange),binance=String(exchange).startsWith('binance');
 if(!children.some((child,index)=>child&&(!combined||index!==1))&&!binance)return null;
 if(binance){const coverage={binance:['Automatic account detection','We verify Standard Futures or Portfolio Margin from your key when you connect. Your Binance account mode stays unchanged.'],binancepm:['Automatic account detection','Your saved account uses Portfolio Margin. We verify the current mode again when you save. Your Binance account mode stays unchanged.'],binancespot:['Spot','Use a Spot-enabled API key for this connection.']}[exchange]??['Binance','Use the matching account API key.'];return h('section',{className:'schizo-connect-section schizo-connect-markets schizo-binance-markets'},h('div',{className:'schizo-connect-section-heading'},h('span',null,'01'),h('h3',null,editing?'Connection coverage':'Choose your account')),children[0]?h('div',{className:'schizo-connect-choice-group'},h('p',null,'Environment'),children[0],h('small',{className:'schizo-binance-environment-note'},'Demo / Testnet uses separate keys and virtual funds. Portfolio Margin is available on Mainnet.')):null,children[1]?h('div',{className:'schizo-connect-choice-group'},h('p',null,'Trading markets'),children[1]):null,h('div',{className:'schizo-connect-coverage'},h('strong',null,coverage[0]),h('p',null,coverage[1])));}
 return h('section',{className:'schizo-connect-section schizo-connect-markets'},h('div',{className:'schizo-connect-section-heading'},h('span',null,'01'),h('h3',null,editing?'Connection coverage':'Choose your account')),...children.map((child,index)=>child&&(!combined||index!==1)?h('div',{key:index,className:'schizo-connect-choice-group'},h('p',null,index===0?'Environment':'Trading markets'),child):null),binance?h('div',{className:'schizo-connect-coverage'},h('strong',null,'USDⓈ-M Futures'),h('p',null,'USDT + USDC perpetuals. Use the matching connection for Spot or Portfolio Margin.')):null);
}


export function bybitGuide(React,href,exchange='bybit'){
 const h=React.createElement,provider=exchange.startsWith('binance')?'Binance':'Bybit';
 return h('a',{className:'schizo-connect-guide',href,target:'_blank',rel:'noopener noreferrer'},h('span',{className:'schizo-connect-guide-icon','aria-hidden':true},h('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.5},h('path',{d:'M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4zm16 0h-4a3 3 0 0 0-3 3v14a4 4 0 0 1 4-2h3z'}))),h('span',null,h('strong',null,'Need help connecting?'),h('span',null,'Follow the '+provider+' connection guide')),h('span',{'aria-hidden':true},'↗'));
}

// Keep connection identity and credentials in one independent column. Grid rows
// shared with the account choices otherwise leave a large gap after Name.
export function connectionFormColumns(React,children,enabled=true){
 if(!enabled)return children;
 const flatten=value=>Array.isArray(value)?value.flatMap(flatten):value?.type===React.Fragment?flatten(value.props.children):value==null||typeof value==='boolean'||typeof value==='string'&&!value.trim()?[]:[value];
 const rows=flatten(children),name=rows.find(row=>row?.props?.['data-connect-section']==='02'),credentials=rows.find(row=>row?.props?.['data-connect-section']==='03');
 if(!name||!credentials)return children;
 const fields=flatten(credentials.props.children),hasClass=(row,cls)=>String(row?.props?.className??'').split(' ').includes(cls),notes=fields.filter(row=>hasClass(row,'schizo-connect-section-note'));
 let accountRows=rows.filter(row=>row!==name&&row!==credentials);
 const network=accountRows.find(row=>hasClass(row,'schizo-binance-network')),markets=accountRows.find(row=>hasClass(row,'schizo-binance-markets'));
 if(network&&markets){const choices=flatten(markets.props.children);accountRows=accountRows.filter(row=>row!==network).map(row=>row===markets?React.cloneElement(row,{},choices[0],network,...choices.slice(1)):row);}
 const inputs=React.cloneElement(credentials,{},...fields.filter(row=>!hasClass(row,'schizo-connect-section-heading')&&!hasClass(row,'schizo-connect-section-note'))),h=React.createElement;
 return h('div',{className:'schizo-connect-columns'},
  h('div',{className:'schizo-connect-account-column'},...accountRows),
  h('section',{className:'schizo-connect-details-column','aria-label':'Connection details'},
   h('div',{className:'schizo-connect-section-heading'},h('h3',null,'Connection details')),...notes,name,inputs));
}

function setupForm(source){
 const changes=[],ast=parse(source);let names=0,keys=0,region=0,qr=0,network=0;
 walk(ast,node=>{
  if(node.type==='LogicalExpression'&&source.slice(node.start,node.end).startsWith('eP&&')&&source.slice(node.start,node.end).includes('trade.qr-code-sync-account')){qr++;changes.push({start:node.start,end:node.end,text:'null'});}
  if(node.type==='LogicalExpression'&&source.slice(node.start,node.end).startsWith('ej&&')&&source.slice(node.start,node.end).includes('bybit-brazil-ws-note')){region++;changes.push({start:node.start,end:node.end,text:'null'});}
  if(node.type!=='CallExpression'||node.arguments[1]?.type!=='ObjectExpression')return;
  const props=node.arguments[1].properties,prop=name=>props.find(p=>p.key?.name===name)?.value,text=source.slice(node.start,node.end);
  if(source.slice(node.arguments[0].start,node.arguments[0].end)==='_.Form.Item'&&prop('name')?.value==='testnet'){
   network++;changes.push({start:node.start,end:node.end,text:text.replace('className:eI.default.formItemNoMargin,','className:eI.default.formItemNoMargin+(String(ep).startsWith("binance")?" schizo-binance-network":""),label:String(ep).startsWith("binance")?"Environment":void 0,extra:String(ep).startsWith("binance")?"Use separate Demo / Testnet keys. Portfolio Margin is Mainnet only.":void 0,')});
  }
  if(source.slice(node.arguments[0].start,node.arguments[0].end)==='_.Form.Item'&&source.slice(prop('className')?.start,prop('className')?.end)==='eI.default.formItemNoMargin'&&source.slice(prop('label')?.start,prop('label')?.end)==='W("trade.account-name")'){
   names++;changes.push({start:node.start,end:node.end,text:'('+isBybit+'(ep)?('+connectionSection.toString()+')(r,"02","Name your connection",'+text+'):('+text+'))'});
  }
  if(source.slice(node.arguments[0].start,node.arguments[0].end)==='ec'&&source.slice(prop('selectedExchangeName')?.start,prop('selectedExchangeName')?.end)==='ep'&&!prop('secondary')){
   keys++;changes.push({start:node.start,end:node.end,text:'('+isBybit+'(ep)?('+connectionSection.toString()+')(r,"03","Add your API credentials",'+text+',ep==="bybitdemo"?'+JSON.stringify(bybitDemoNotice)+':"Use a system-generated key with read and trading access. Withdrawals are not required."):('+text+'))'});
  }
 });
 if(names!==1||keys!==1||region!==1||qr!==1||network!==1)throw Error('Bybit form fingerprint changed: '+JSON.stringify({names,keys,region,qr,network}));
 source=edit(source,changes);
 const spotField='(0,t.jsx)(_.Form.Item,{name:"enableSpotMarkets",className:eI.default.formItemNoMargin,children:(0,t.jsx)(eM,';
 // Ant Form owns checked/onChange, including an explicit false when disabled.
 if(source.includes(spotField)){
  const ast=parse(source),edits=[];
  walk(ast,node=>{if(node.type!=='CallExpression'||source.slice(node.arguments[0]?.start,node.arguments[0]?.end)!=='_.Form.Item')return;const props=node.arguments[1];if(props?.type!=='ObjectExpression'||!props.properties.some(p=>p.key?.name==='name'&&p.value.value==='enableSpotMarkets'))return;
   const original=source.slice(node.start,node.end);edits.push({start:node.start,end:node.end,text:'(["bybit","bybitdemo"].includes(ep)?(0,t.jsx)(_.Form.Item,{name:"enableSpotMarkets",valuePropName:"checked",className:eI.default.formItemNoMargin+" schizo-spot-coverage-field",children:(0,t.jsx)(props=>('+bybitSpotCoverage.toString()+')(r,props),{})}):'+original+')'});});
  if(edits.length!==1)throw Error('Spot coverage field fingerprint changed');source=edit(source,edits);
 }else throw Error('Spot coverage field fingerprint changed');
 source=replace(source,'className:eI.default.container,','className:eI.default.container+('+isBybit+'(ep)?" schizo-bybit-form":"")+(String(ep).startsWith("binance")?" schizo-binance-form":""),');
 source=replace(source,':W("trade.done")',':'+isBybit+'(ep)?u?"Save connection":"Connect account":W("trade.done")');
 source=replace(source,'className:eI.default.submitSection,children:[','className:eI.default.submitSection,children:['+isBybit+'(ep)&&(0,t.jsx)("span",{className:"schizo-connect-storage",children:"Encrypted on this device"}),');
 const columns=[];
 walk(parse(source),node=>{
  if(node.type!=='ObjectExpression'||!node.properties.some(prop=>prop.key?.name==='className'&&source.slice(prop.value.start,prop.value.end).includes('eI.default.formBody')))return;
  const children=node.properties.find(prop=>prop.key?.name==='children')?.value;
  if(children?.type!=='ArrayExpression')throw Error('Connection column children changed');
  columns.push({start:children.start,end:children.end,text:'('+connectionFormColumns.toString()+')(r,'+source.slice(children.start,children.end)+','+isBybit+'(ep))'});
 });
 if(columns.length!==1)throw Error('Connection form body changed');
 return edit(source,columns);
}

function setupStep(source){
 const changes=[],ast=parse(source);let header=0,markets=0,guide=0;
 walk(ast,node=>{
  if(node.type==='CallExpression'&&node.arguments[1]?.type==='ObjectExpression'){
   const cls=node.arguments[1].properties.find(p=>p.key?.name==='className')?.value;
   if(cls&&source.slice(cls.start,cls.end)==='eF.default.titleRow'){
    const icon=node.arguments[1].properties.find(p=>p.key?.name==='children').value.elements[1];header++;
    changes.push({start:node.start,end:node.end,text:'('+isBybit+'(n)?('+bybitHeading.toString()+')(r,'+source.slice(icon.start,icon.end)+',S,n):('+source.slice(node.start,node.end)+'))'});
   }
  }
  if(node.type!=='ObjectProperty')return;
  if(node.key?.name==='variantSelector'){markets++;let selector=source.slice(node.value.start,node.value.end);selector=replace(selector,'options:E.map(e=>({value:e.exchange,title:e.label,description:e.descriptionKey?d(e.descriptionKey):void 0}))','options:('+bybitMarketOptions.toString()+')(E.map(e=>({value:e.exchange,title:e.label,description:e.descriptionKey?d(e.descriptionKey):void 0})))');changes.push({start:node.value.start,end:node.value.end,text:'('+isBybit+'(n)?('+bybitMarketChoices.toString()+')(r,'+selector+',n,S):('+source.slice(node.value.start,node.value.end)+'))'});}
  if(node.key?.name==='footerNote'){guide++;changes.push({start:node.value.start,end:node.value.end,text:'('+isBybit+'(n)?('+bybitGuide.toString()+')(r,B,n):('+source.slice(node.value.start,node.value.end)+'))'});}
 });
 if(header!==1||markets!==1||guide!==1)throw Error('Bybit setup page fingerprint changed');
 source=edit(source,changes);
 // The archived field is no longer registered with Form. Retain existing saved routing on edits.
 source=replace(source,'...t,...e,active:!0','...t,...e,bybitSiteId:e.bybitSiteId??t.bybitSiteId,active:!0');
 return replace(source,'className:eF.default.container,','className:eF.default.container+('+isBybit+'(n)?" schizo-bybit-setup":"")+(String(n).startsWith("binance")?" schizo-binance-setup":""),');
}

export function patchBybitConnectionDesign(source,filename){
 if(path.basename(filename)!=='1h4j5r5nc5nxu.js')return source;
 const colorPicker='I.ColorPicker,{';if(source.split(colorPicker).length!==3)throw Error('Account color picker fingerprint changed');
 source=source.replaceAll(colorPicker,'I.ColorPicker,{dropdownAlign:"right",');
 const ast=parse(source),changes=[];let form=0,step=0,notice=0,guide=0;
 walk(ast,node=>{
  if(node.type!=='VariableDeclarator'||!node.init)return;
  const text=source.slice(node.init.start,node.init.end);let replacement;
  if(node.id.name==='eP'&&text.includes('eI.default.formWrapper')){form++;replacement=setupForm(text);}
  if(node.id.name==='eO'&&text.includes('trade.not-sure-how-to-connect')){step++;replacement=setupStep(text);}
  if(node.id.name==='ef'&&text.includes('testId:"exchange-setup-note"')){notice++;replacement=replace(text,'n=e?ep[e]??ep[(0,p.getVariantPrimary)(e)]:void 0','n='+isBybit+'(e)?void 0:e?ep[e]??ep[(0,p.getVariantPrimary)(e)]:void 0');}
  if(node.id.name==='ej'&&text==='e=>`https://schizo.pro/help`'){guide++;replacement=connectionGuide.toString();}
  if(replacement)changes.push({start:node.init.start,end:node.init.end,text:replacement});
 });
 if(form!==1||step!==1||notice!==1||guide!==1)throw Error('Bybit connection page fingerprint changed: '+JSON.stringify({form,step,notice,guide}));
 return edit(source,changes);
}

export function retireAccountQrSync(source,filename){
 const file=path.basename(filename);if(!['1h4j5r5nc5nxu.js','2hhy3sord-w6p.js','1ya7r8965fplx.js'].includes(file))return source;
 const changes=[],ast=parse(source);let count=0;
 walk(ast,node=>{
  const text=source.slice(node.start,node.end);
  if(file==='1h4j5r5nc5nxu.js'){
   if(node.type==='VariableDeclarator'&&node.id?.name==='tb'&&text.includes('trade.qr-code-import-account')){count++;changes.push({start:node.init.start,end:node.init.end,text:'()=>null'});}
   if(node.type==='CallExpression'&&text==='(0,t.jsx)("div",{className:tx.default.qrCodeWrapper,children:(0,t.jsx)(tb,{onFinish:d})})'){count++;changes.push({start:node.start,end:node.end,text:'null'});}
  }
  if(file==='2hhy3sord-w6p.js'){
   if(node.type==='VariableDeclarator'&&['x','v'].includes(node.id?.name)&&node.init?.type==='ArrowFunctionExpression'&&text.includes('trade.qr-code-')){count++;changes.push({start:node.init.start,end:node.init.end,text:'()=>null'});}
   if(node.type==='CallExpression'&&node.arguments[0]?.value==='button'&&text.includes('trade.qr-code-sync-account')){count++;changes.push({start:node.start,end:node.end,text:'null'});}
   if(node.type==='CallExpression'&&text==='(0,a.jsx)(v,{account:z,onClose:()=>U(void 0)})'){count++;changes.push({start:node.start,end:node.end,text:'null'});}
  }
  if(file==='1ya7r8965fplx.js'&&node.type==='ArrayExpression'&&node.elements[0]?.value==='AccountQrCode'){
   const component=node.elements[2];count++;changes.push({start:component.start,end:component.end,text:'()=>null'});
  }
 });
 const expected={'1h4j5r5nc5nxu.js':2,'2hhy3sord-w6p.js':4,'1ya7r8965fplx.js':1}[file];
 if(count!==expected)throw Error('Account QR archive fingerprint changed: '+file+' '+count+'/'+expected);
 return edit(source,changes);
}
