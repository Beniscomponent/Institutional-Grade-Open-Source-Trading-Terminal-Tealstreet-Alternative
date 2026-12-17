import path from 'node:path';
import {parse} from '@babel/parser';
export const PNL_BACKGROUNDS=[
 {id:'graphite',label:'Graphite',url:'/static/schizo/pnl/graphite.svg'},
 {id:'aurora',label:'Aurora',url:'/static/schizo/pnl/aurora.svg'},
 {id:'contour',label:'Contour',url:'/static/schizo/pnl/contour.svg'},
 {id:'orbit',label:'Orbit',url:'/static/schizo/pnl/orbit.svg'},
 {id:'horizon',label:'Horizon',url:'/static/schizo/pnl/horizon.svg'}
];
// Serialized into the recovered React module. Keep the renderer self-contained.
export function renderSchizoPnlCard(React,p,ref,showAmount){
 const h=React.createElement,root=React.useRef(null);React.useImperativeHandle(ref,()=>root.current);
 const percent=Number.parseFloat(p.isRoe?p.roePnl:p.roiPnl),value=showAmount?Number(p.unrealizedPnl):percent,valid=Number.isFinite(value),positive=valid&&value>=0,color=p.accentColor||(positive?'#49cfb7':'#ed6585'),priceColor=p.priceColor||'#edf5f4';
 const formatted=valid?(value>0?'+':'')+new Intl.NumberFormat('en',{minimumFractionDigits:showAmount?2:0,maximumFractionDigits:2}).format(Object.is(value,-0)?0:value)+(showAmount?'':'%'):'—';
 const candidate=typeof p.customBackground==='string'&&p.customBackground?p.customBackground:p.randomBackground;
 const background=typeof candidate==='string'&&(/^(?:\/static\/schizo\/pnl\/|data:image\/|blob:)/.test(candidate))?candidate:'/static/schizo/pnl/graphite.svg';
 const side=String(p.side??'').toLowerCase(),long=side==='long'||side==='buy',sideText=long?'LONG':'SHORT',leverage=Number(p.leverage),symbol=String(p.symbol??'—'),venue=String(p.exchange??'').toUpperCase(),exchange=venue==='BYBITDEMO'&&globalThis.__schizoTerminalDeveloperFeatures?.bybitDemoPnlLabel===true?'BYBIT':venue;
 const div=(style,...children)=>h('div',{style},...children),label=text=>h('span',{style:{color:'#8caba9',fontSize:11,fontWeight:550,letterSpacing:'1.5px'}},text);
 return h('div',{ref:root,className:'schizo-pnl-card','data-testid':'schizo-pnl-card','data-screenshotcss':'{"transition":"none","animation":"none"}',style:{position:'relative',width:1066,height:600,overflow:'hidden',boxSizing:'border-box',fontFamily:'Inter, Arial, sans-serif',color:'#edf5f4',backgroundColor:'#091214',backgroundImage:'url('+JSON.stringify(background)+')',backgroundSize:'cover',backgroundPosition:'center',isolation:'isolate'}},
  div({position:'absolute',inset:0,background:'linear-gradient(90deg,rgba(6,15,17,.46),rgba(6,15,17,.08))'}),
  div({position:'absolute',left:52,right:52,top:34,display:'flex',justifyContent:'space-between',alignItems:'center'},
   div({display:'flex',alignItems:'center',gap:12},h('img',{src:'/static/schizo/logo.svg',alt:'Schizo Terminal',width:43,height:43,style:{display:'block'}}),div({display:'flex',flexDirection:'column',gap:3},h('strong',{style:{fontSize:22,fontWeight:650,letterSpacing:'-.7px',lineHeight:1.1}},'Schizo'),h('span',{style:{fontSize:8,fontWeight:550,letterSpacing:4,color:'#9ab4b0'}},'TERMINAL'))),
   div({textAlign:'right'},h('span',{style:{fontSize:10,letterSpacing:'.55px',color:'#a1b8b4'}},'schizo.pro'),div({fontSize:9,color:'#648580',letterSpacing:2,marginTop:6},'POSITION SNAPSHOT'))),
  div({position:'absolute',left:52,right:52,top:104,height:1,background:'linear-gradient(90deg,#3b625c66,#3b625c11)'}),
  div({position:'absolute',left:56,top:139},div({display:'flex',alignItems:'center',gap:15},h('strong',{style:{fontSize:symbol.length>15?31:39,fontWeight:580,letterSpacing:'-1.1px'}},symbol),h('span',{style:{fontSize:11,letterSpacing:'.8px',padding:'6px 12px',border:'1px solid '+(long?'#3c817766':'#99496066'),borderRadius:6,color:long?'#65d9c1':'#f291aa',background:long?'#163d3538':'#52273838'}},sideText)),div({display:'flex',gap:13,alignItems:'center',marginTop:8,color:'#94aba8',fontSize:11},Number.isFinite(leverage)?h('span',null,new Intl.NumberFormat('en',{maximumFractionDigits:2}).format(leverage)+'× leverage'):null,typeof p.isCross==='boolean'?h('span',null,'·  '+(p.isCross?'Cross margin':'Isolated margin')):null)),
  div({position:'absolute',left:56,top:252},label(showAmount?(p.open?'UNREALIZED P&L · USD':'REALIZED P&L · USD'):p.isRoe?'RETURN ON EQUITY':'RETURN ON INVESTMENT'),h('div',{style:{fontSize:formatted.length>10?76:108,fontWeight:570,letterSpacing:'-5px',lineHeight:1.16,color,marginTop:8}},formatted)),
  div({position:'absolute',left:56,right:56,bottom:92,display:'grid',gridTemplateColumns:'1fr 1fr',gap:18},...[[p.entryPrice,'AVERAGE ENTRY'],[p.exitPrice,p.open?'CURRENT PRICE':'EXIT PRICE']].map(([v,l])=>div({padding:'18px 22px',border:'1px solid #36504d66',borderRadius:10,background:'#0a191caa',display:'flex',justifyContent:'space-between',alignItems:'center',gap:12},label(l),h('strong',{style:{fontSize:25,fontWeight:550,color:priceColor,letterSpacing:'-.5px'}},String(v??'—'))))),
  div({position:'absolute',left:56,right:56,bottom:33,display:'flex',justifyContent:'space-between',alignItems:'center'},div({display:'flex',alignItems:'center',gap:9,color:'#91aaa6',fontSize:10,letterSpacing:1.1},h('span',{style:{display:'inline-block',width:5,height:5,borderRadius:'50%',background:p.open?'#49cfb7':'#8aaba5'}}),p.open?'OPEN POSITION':'CLOSED POSITION'),div({color:'#d4e3df',fontSize:16,fontWeight:600,letterSpacing:1.8},exchange))
 );
}
// Decode and fit locally before storing. A camera photo must not exhaust the
// preferences store, and no uploaded image is sent to the terminal server.
export async function preparePnlBackground(file,env=globalThis){
 if(!file||!(/^(image\/(png|jpeg|webp))$/i.test(file.type)||(!file.type&&/\.(png|jpe?g|webp)$/i.test(file.name))))throw Error('Choose a PNG, JPEG or WebP image.');
 if(file.size>20*1024*1024)throw Error('Choose an image smaller than 20 MB.');
 const data=await new Promise((resolve,reject)=>{const reader=new env.FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not read this image. Please try another file.'));reader.onabort=()=>reject(Error('Image selection was cancelled.'));reader.readAsDataURL(file);});
 const image=await new Promise((resolve,reject)=>{const image=new env.Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('This image could not be opened. Try a PNG, JPEG or WebP file.'));image.src=data;});
 if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>80000000)throw Error('Choose an image with fewer than 80 megapixels.');
 // Retain the full photo so quarter-turn rotation can reveal its portrait edges.
 const fit=Math.min(1,2132/Math.max(image.naturalWidth,image.naturalHeight));
 const canvas=env.document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*fit));canvas.height=Math.max(1,Math.round(image.naturalHeight*fit));
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Image processing is unavailable. Please try again.');
 ctx.fillStyle='#091214';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingQuality='high';
 const scale=Math.max(canvas.width/image.naturalWidth,canvas.height/image.naturalHeight),width=image.naturalWidth*scale,height=image.naturalHeight*scale;
 ctx.drawImage(image,(canvas.width-width)/2,(canvas.height-height)/2,width,height);
 for(const quality of [.9,.8,.7,.6,.5,.4]){const result=canvas.toDataURL('image/jpeg',quality);if(result.startsWith('data:image/jpeg;')&&result.length<=1200000)return result;}
 throw Error('This image is too detailed to save. Please try a smaller image.');
}
export async function rotatePnlBackground(source,direction,env=globalThis){
 if(![1,-1].includes(direction)||typeof source!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(source)||source.length>1200000)throw Error('Choose a custom image before rotating.');
 const image=await new Promise((resolve,reject)=>{const image=new env.Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Could not rotate this image. Please choose it again.'));image.src=source;});
 if(!(image.naturalWidth>0&&image.naturalHeight>0)||image.naturalWidth*image.naturalHeight>80000000)throw Error('Could not rotate this image.');
 const canvas=env.document.createElement('canvas');canvas.width=image.naturalHeight;canvas.height=image.naturalWidth;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Image processing is unavailable.');
 ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(direction*Math.PI/2);ctx.drawImage(image,-image.naturalWidth/2,-image.naturalHeight/2);
 for(const quality of [.95,.9,.8,.7,.6,.5,.4]){const result=canvas.toDataURL('image/jpeg',quality);if(result.startsWith('data:image/jpeg;')&&result.length<=1200000)return result;}
 throw Error('Could not save the rotated image. Please try a smaller image.');
}
export function pnlBackgroundPreference(value,env=globalThis){
 const key='schizo:pnl-card:background:v1';
 const valid=v=>typeof v==='string'&&v.length<=1200000&&/^(?:data:image\/jpeg;base64,[A-Za-z0-9+/=]+$|\/static\/schizo\/pnl\/(?:graphite|aurora|contour|orbit|horizon)\.svg$)/.test(v);
 if(value===undefined){const saved=env.localStorage.getItem(key);return valid(saved)?saved:null;}
 if(!valid(value))throw Error('This background cannot be saved. Please choose another image.');
 // The terminal's Storage interface is backed by its encrypted device vault.
 env.localStorage.setItem(key,value);
}
export function renderPnlToolbar(React,p){
 const h=React.createElement,fileRef=React.useRef(null),alive=React.useRef(true),[upload,setUpload]=React.useState({loading:false,error:''}),index=Math.max(0,p.backgrounds.findIndex(b=>b.url===p.background)),busy=p.isRendering||upload.loading;
 React.useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const chooseBackground=path=>{try{p.onBackground(path);setUpload({loading:false,error:''});}catch{setUpload({loading:false,error:'Could not save the background on this device. Please try again.'});}};
 const onFile=async event=>{const file=event.target.files?.[0];event.target.value='';if(!file)return;setUpload({loading:true,error:''});try{const data=await p.prepareImage(file);if(!alive.current)return;p.onCustomBackground(data);setUpload({loading:false,error:''});}catch(error){if(alive.current)setUpload({loading:false,error:error?.name==='QuotaExceededError'?'Device storage is full. Free some space and try again.':error.message||'Could not load this image. Please try again.'});}};
 const rotate=async direction=>{if(busy)return;setUpload({loading:true,error:''});try{const data=await p.rotateImage(p.custom,direction);if(!alive.current)return;p.onCustomBackground(data);setUpload({loading:false,error:''});}catch(error){if(alive.current)setUpload({loading:false,error:error.message||'Could not rotate this image.'});}};
 const svg=name=>h('svg',{width:15,height:15,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:{download:'M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4',copy:'M9 4h11v13H9zM5 8H3v13h13v-2',rotate:'M20 7v5h-5M4 17v-5h5M6 7a7 7 0 0 1 12-1l2 3M4 15l2 3a7 7 0 0 0 12-1',upload:'M12 16V4m-4 4 4-4 4 4M4 17v4h16v-4',close:'m6 6 12 12M6 18 18 6'}[name]}));
 const button=(text,fn,icon,primary=false)=>h('button',{type:'button',className:'schizo-pnl-action'+(primary?' is-primary':''),onClick:fn,disabled:busy},svg(icon),text);
 return h('div',{className:'schizo-pnl-toolbar'},h('div',{className:'schizo-pnl-toolbar-top'},h('div',null,h('strong',null,'Schizo Terminal'),h('small',null,'Create a card worth sharing.')),h('button',{type:'button',onClick:p.onClose,className:'schizo-pnl-close','aria-label':'Close P&L card'},svg('close'))),
  h('div',{className:'schizo-pnl-backgrounds',role:'group','aria-label':'Card background'},...p.backgrounds.map(b=>h('button',{key:b.id,type:'button',className:'schizo-pnl-background'+(!p.custom&&b.id===p.backgrounds[index].id?' is-selected':''),'aria-pressed':!p.custom&&b.id===p.backgrounds[index].id,onClick:()=>chooseBackground(b.url),disabled:busy},h('span',{style:{backgroundImage:'url('+JSON.stringify(b.url)+')'}}),h('b',null,b.label))),h('button',{type:'button',onClick:()=>chooseBackground(p.backgrounds[(index+1)%p.backgrounds.length].url),className:'schizo-pnl-cycle','aria-label':'Next background',title:'Rotate through the five backgrounds',disabled:busy},svg('rotate'))),
  h('div',{className:'schizo-pnl-toolbar-bottom'},h('label',null,'Display',h('select',{'aria-label':'P&L display',value:p.showAmount?'amount':p.isRoe?'roe':'roi',onChange:e=>p.onMode(e.target.value),disabled:busy},h('option',{value:'roe'},'ROE · %'),h('option',{value:'roi',disabled:!p.hasRoi},'ROI · %'),h('option',{value:'amount'},'P&L · USD'))),h('input',{ref:fileRef,type:'file',accept:'image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp',onChange:onFile,disabled:busy,'aria-label':'Custom card background',style:{display:'none'}}),button(upload.loading?'Loading image…':p.custom?'Change image':'Custom image',()=>fileRef.current?.click(),'upload'),h('span',{className:'schizo-pnl-toolbar-spacer'}),button('Copy image',p.onCopy,'copy'),button(p.isRendering?'Preparing…':'Download PNG',p.onDownload,'download',true)),
  p.custom?h('div',{className:'schizo-pnl-image-rotation',role:'group','aria-label':'Rotate custom image'},h('span',null,'Image orientation'),button('↶ 90°',()=>rotate(-1),'rotate'),button('↷ 90°',()=>rotate(1),'rotate')):null,
  h('div',{className:'schizo-pnl-upload-status',role:upload.error?'alert':'status','aria-live':'polite'},upload.error|| (upload.loading?'Preparing your image on this device…':p.custom?'Custom background · saved on this device':'PNG, JPEG or WebP · up to 20 MB · stays on this device'))
 );
}
function walk(node,visit){if(!node||typeof node!=='object')return;visit(node);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(v=>walk(v,visit));else if(value?.type)walk(value,visit);}}
const prop=(node,key)=>node?.properties?.find(v=>(v.key?.name??v.key?.value)===key);
function edit(source,changes){for(const c of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,c.start)+c.text+source.slice(c.end);return source;}
export function patchPnlCards(source,filename){
 const name=path.basename(filename);if(!['0kwbgpm015e-u.js','1vdyi27_yyzdr.js'].includes(name))return source;
 const ast=parse(source),changes=[];
 if(name==='0kwbgpm015e-u.js'){
  walk(ast,node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='y'&&node.init?.type==='CallExpression'&&node.init.callee?.property?.name==='forwardRef')changes.push({start:node.init.start,end:node.init.end,text:'l.default.forwardRef((p,ref)=>('+renderSchizoPnlCard.toString()+')(l.default,p,ref,(0,a.useAtomValue)(s.showPnLOnCardsAtom)))'});});
  if(changes.length!==1)throw Error('Schizo P&L renderer fingerprint changed.');
 }else{
  let registries=0,footers=0,controls=0,galleries=0,toolbars=0,restores=0;
  walk(ast,node=>{
   // Keep the component identity at module scope. Defining it inside footer
   // replaces the input on every position/ticker update, losing open pickers.
   if(node.type==='ArrowFunctionExpression'&&node.body?.type==='BlockStatement'&&node.body.body[0]&&node.body.body.some(s=>s.type==='VariableDeclaration'&&s.declarations.some(d=>d.id?.name==='eA'&&d.init?.type==='CallExpression'&&d.init.callee?.property?.name==='memo'))){toolbars++;changes.push({start:node.body.body[0].start,end:node.body.body[0].start,text:preparePnlBackground.toString()+'\n'+rotatePnlBackground.toString()+'\n'+pnlBackgroundPreference.toString()+'\nfunction SchizoPnlToolbar(p){return ('+renderPnlToolbar.toString()+')(o.default,p);}\n'});}
   // Restore in the controller that owns the background atoms. A child footer
   // effect races the controller's initial empty-background effect on remount.
   if(node.type==='CallExpression'&&node.arguments[0]?.type==='ArrowFunctionExpression'&&node.arguments[1]?.type==='ArrayExpression'&&source.slice(node.arguments[1].start,node.arguments[1].end)==='[et,el,es,Y?.value,d?.side]'){
    restores++;changes.push({start:node.arguments[0].start,end:node.arguments[0].end,text:'()=>{let saved=et?.[Y?.value];if(!saved)try{saved=pnlBackgroundPreference();}catch{}if(typeof saved==="string"&&saved.startsWith("/static/schizo/pnl/")){es(saved);el("");}else if(typeof saved==="string"&&saved.startsWith("data:image/jpeg;base64,")){es("");el(saved);}else{es("");el("");}}'});
   }
   if(node.type==='VariableDeclarator'&&node.id?.name==='x'&&node.init?.type==='ArrayExpression'&&node.init.elements.some(v=>prop(v,'value')?.value?.value==='SchizoTerminalPnlCardModalBody')){registries++;changes.push({start:node.init.start,end:node.init.end,text:JSON.stringify([{value:'SchizoTerminalPnlCardModalBody',label:'Schizo Terminal',backgrounds:PNL_BACKGROUNDS.map(b=>b.url)}])});}
   if(node.type==='ObjectProperty'&&(node.key?.name??node.key?.value)==='footer'&&source.slice(node.value.start,node.value.end).includes('reset-defaults-button')){footers++;changes.push({start:node.value.start,end:node.value.end,text:'(0,a.jsx)(SchizoPnlToolbar,{backgrounds:'+JSON.stringify(PNL_BACKGROUNDS)+',background:en,custom:er,isRendering:!!ei,onBackground:path=>{pnlBackgroundPreference(path);es(path);el("");ed({...et,[Y.value]:path});},onDownload:eX,onCopy:e4,prepareImage:preparePnlBackground,rotateImage:rotatePnlBackground,onCustomBackground:data=>{pnlBackgroundPreference(data);ed({...et,[Y.value]:data});es("");el(data);},onClose:eY,showAmount:eC,isRoe:ef,hasRoi:!!w?.roiPnl,onMode:mode=>{eT(mode==="amount");if(mode!=="amount")eL(mode==="roe");}})'});}
   if(node.type==='LogicalExpression'&&node.operator==='&&'&&node.right?.type==='CallExpression'){const object=node.right.arguments[1];const cls=prop(object,'className')?.value;if(cls&&source.slice(cls.start,cls.end).includes('switchControls')){controls++;changes.push({start:node.start,end:node.end,text:'null'});}}
   if(node.type==='CallExpression'&&prop(node.arguments[1],'title')?.value?.value==='Card Designs'){galleries++;changes.push({start:node.start,end:node.end,text:'null'});}
  });
  if(registries!==1||footers!==1||controls!==2||galleries!==1||toolbars!==1||restores!==1)throw Error('P&L controls fingerprint changed: '+JSON.stringify({registries,footers,controls,galleries,toolbars,restores}));
  source=edit(source,changes);const tenant='A="disrupt"===B?x.filter(e=>"SchizoTerminalPnlCardModalBody"!==e.value):x',scale='(eO-(M?100:200))/ar',jpeg='(0,T.domToJpeg)';if(source.split(tenant).length!==2||source.split(scale).length!==2||source.split(jpeg).length!==2)throw Error('P&L template selection, scaling or export changed');
  const png='((node,options)=>T.domToBlob(node,{...options,type:"image/png"}).then(blob=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error("Image export failed"));reader.readAsDataURL(blob);})))';
  return source.replace(tenant,'A=x').replace(scale,'(eO-(M?320:250)-(er?44:0))/ar').replace(jpeg,png);
 }
 return edit(source,changes);
}
