import path from 'node:path';
import {parse} from '@babel/parser';

// Used by native execution feedback and the order-free sound preview.
export function playTerminalAudio(audio,enabled,volume,multiplier=1){
 const percent=Number(volume),scale=Number(multiplier);
 if(enabled!==true||!Number.isFinite(percent)||!Number.isFinite(scale)||percent<=0||scale<=0)return Promise.resolve(false);
 audio.volume=Math.min(100,percent)/100*Math.min(1,scale);
 try{return Promise.resolve(audio.play()).then(()=>true,()=>false);}catch{return Promise.resolve(false);}
}

export function renderSoundPreview(React,jsx,jsxs,{enabled,volume},play){
 const [message,setMessage]=React.useState(''),[busy,setBusy]=React.useState(false),clip=React.useRef(null),generation=React.useRef(0);
 React.useEffect(()=>{setMessage('');if(!enabled){generation.current++;setBusy(false);}if(clip.current){clip.current.volume=enabled?Math.max(0,Math.min(100,Number(volume)||0))/200:0;if(!enabled)clip.current.pause();}},[enabled,volume]);
 React.useEffect(()=>()=>{generation.current++;clip.current?.pause();},[]);
 const test=async()=>{if(!enabled||busy)return;const id=++generation.current;setBusy(true);setMessage('');try{clip.current?.pause();clip.current=new Audio('/static/sounds/execution-bybit.wav');const played=await play(clip.current,enabled,volume,.5);if(id===generation.current)setMessage(played?'Test sound played.':'Sound could not play. Check your browser and device audio output.');}catch{if(id===generation.current)setMessage('Audio is unavailable on this device.');}finally{if(id===generation.current)setBusy(false);}};
 return jsxs('div',{className:'schizo-sound-preview',children:[jsxs('div',{children:[jsx('span',{children:enabled?Math.max(0,Math.min(100,Number(volume)||0))+'% volume':'Muted'}),jsx('button',{type:'button',disabled:!enabled||busy,onClick:test,children:busy?'Playing…':'Test sound'})]}),jsx('small',{role:'status',children:message||'Preview execution feedback without placing an order.'})]});
}

const walk=(node,visit)=>{if(!node||typeof node!=='object')return;visit(node);for(const value of Object.values(node))if(Array.isArray(value))value.forEach(child=>walk(child,visit));else if(value?.type)walk(value,visit);};
export function patchTerminalAudio(source,filename){
 const name=path.basename(filename);
 if(name==='339i44f20o250.js'){
  const before='sound:{enabled:!0,volume:100}';if(source.split(before).length!==2)throw Error('Default sound preference changed');
  return source.replace(before,'sound:{enabled:!1,volume:100}');
 }
 if(name==='3by7t4d44i9-s.js'){
  let player;walk(parse(source),node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='l'&&node.init?.type==='ArrowFunctionExpression'&&source.slice(node.init.start,node.init.end).includes('i.soundVolumeAtom'))player=node.init;});
  if(!player)throw Error('Execution audio player changed');
  const text='(audio,multiplier=1)=>('+playTerminalAudio.toString()+')(audio,(0,t.getDefaultStore)().get(i.soundEnabledAtom),(0,t.getDefaultStore)().get(i.soundVolumeAtom),multiplier)';
  source=source.slice(0,player.start)+text+source.slice(player.end);
  const previous='new Audio("/static/sounds/beep3.wav")';if(source.split(previous).length!==2)throw Error('Execution sound asset changed');
  return source.replace(previous,'new Audio("/static/sounds/execution-bybit.wav")');
 }
 if(name==='09fi8b47cjm_-.js'){
  const toggle='className:ej.default.soundToggleButton';if(source.split(toggle).length!==2)throw Error('Master sound switch changed');
  source=source.replace(toggle,toggle+',role:"switch","aria-label":"Terminal sounds","aria-checked":e');
  let slider;walk(parse(source),node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='eA'&&node.init?.type==='ArrowFunctionExpression'&&source.slice(node.init.start,node.init.end).includes('x.soundVolumeAtom'))slider=node.init;});
  if(!slider)throw Error('Execution volume slider changed');
  const range='({soundOn:e})=>{const [a,l]=(0,v.useAtom)(x.soundVolumeAtom);return(0,t.jsx)("div",{className:ej.default.volumeSliderContainer,children:(0,t.jsx)("input",{type:"range",min:1,max:100,step:1,value:a,disabled:!e,"aria-label":"Execution volume",className:"schizo-execution-volume-slider",onChange:event=>l(Number(event.currentTarget.value)),style:{"--sound-fill":(a-1)/99*100+"%"}})});}';
  source=source.slice(0,slider.start)+range+source.slice(slider.end);
  let content;walk(parse(source),node=>{if(node.type==='VariableDeclarator'&&node.id?.name==='eT'&&node.init?.type==='ArrowFunctionExpression'&&source.slice(node.init.start,node.init.end).includes('eA,{soundOn:'))content=node.init;});
  if(!content)throw Error('Header volume popover changed');
  let children;walk(content,node=>{if(node.type==='ObjectProperty'&&node.key?.name==='children'&&node.value?.type==='ArrayExpression')children=node.value;});
  if(!children)throw Error('Volume popover controls changed');
  const body=source.slice(content.body.start,children.end-1)+',('+renderSoundPreview.toString()+')(stAudioReact,t.jsx,t.jsxs,{enabled:e,volume:stVolume},('+playTerminalAudio.toString()+'))'+source.slice(children.end-1,content.body.end);
  const text='((stAudioReact)=>({soundOn:e,setSoundOn:a})=>{const [stVolume]=(0,v.useAtom)(x.soundVolumeAtom);return '+body+';})(a)';
  const changed=source.slice(0,content.start)+text+source.slice(content.end),popover='className:ej.default.popoverContainer,children:[';
  if(changed.split(popover).length!==2)throw Error('Volume layout fingerprint changed');
  return changed.replace(popover,'className:ej.default.popoverContainer+" schizo-volume-popover",children:[');
 }
 return source;
}
