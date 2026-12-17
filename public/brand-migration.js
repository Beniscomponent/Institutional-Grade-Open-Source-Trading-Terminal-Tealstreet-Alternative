/* Read compatibility for existing encrypted preferences. Credential values are never rewritten. */
(()=>{
 if(globalThis.__schizoTerminalStoredData)return;
 const legacy=atob('dGVhbHN0cmVldA=='),pattern=new RegExp(legacy,'gi'),contains=new RegExp(legacy,'i'),parse=JSON.parse;
 const rename=key=>key.replace(pattern,match=>match===match.toUpperCase()?'SCHIZO_TERMINAL':match[0]===match[0].toUpperCase()?'SchizoTerminal':'schizoterminal');
 const previous=key=>key.replace(/SCHIZO_TERMINAL|SchizoTerminal|schizoterminal/g,match=>match==='SCHIZO_TERMINAL'?legacy.toUpperCase():match==='SchizoTerminal'?legacy[0].toUpperCase()+legacy.slice(1):legacy);
 function keys(value){
  if(!value||typeof value!=='object')return value;
  for(const key of Object.keys(value)){
   const next=rename(key);keys(value[key]);
   if(next!==key){if(!Object.hasOwn(value,next))Object.defineProperty(value,next,{value:value[key],writable:true,enumerable:true,configurable:true});delete value[key];}
  }
  return value;
 }
 JSON.parse=function(text,reviver){const value=parse(text,reviver);return typeof text==='string'&&contains.test(text)?keys(value):value;};
 function json(value){if(typeof value!=='string'||!contains.test(value))return value;try{return JSON.stringify(keys(parse(value)));}catch{return value;}}
 function workspace(state){
  keys(state);
  for(const key of Object.keys(state.browserStorage??{}))state.browserStorage[key]=json(state.browserStorage[key]);
  for(const chart of state.collections?.['/api/tv/charts']??[])if(chart&&typeof chart.content==='string')chart.content=json(chart.content);
  return state;
 }
 globalThis.__schizoTerminalStoredData={rename,previous,keys,json,workspace};
})();
