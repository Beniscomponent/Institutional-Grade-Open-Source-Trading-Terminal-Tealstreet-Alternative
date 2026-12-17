import path from 'node:path';import {parse} from '@babel/parser';
export function settingsSubsection(React,key,title,search,children){
 const h=React.createElement,descriptions={general:'Set up how your terminal looks and behaves.',profile:'Manage layouts and arrange your trading workspace.',hotkeys:'Choose keyboard shortcuts that fit your workflow.',performance:'Balance rendering quality and resource usage.',exchange:'Configure exchange-specific trading preferences.',chart:'Control chart appearance, interaction and order overlays.',placeOrder:'Set up order entry, sizing and execution controls.',positionTable:'Choose how positions, values and results are displayed.',screener:'Choose the markets and information shown in your market lists.',newsTrading:'Control the trading tools available alongside your news feed.'};
 return h('div',{className:'schizo-settings-subsection','data-settings-section':key},descriptions[key]&&!search?.trim()?h('header',{className:'schizo-settings-section-heading'},h('h2',null,title),h('p',null,descriptions[key])):null,h('div',{className:'schizo-settings-section-controls'},children));
}
export function patchSettingsAppearance(source,filename){
 if(path.basename(filename)!=='009mucajhbd8f.js')return source;const ast=parse(source),edits=[];
 const walk=n=>{if(!n||typeof n!=='object')return;if(n.type==='CallExpression'&&n.arguments[1]?.type==='ObjectExpression'){
  const props=n.arguments[1].properties;if(props.some(p=>p.key?.name==='className'&&source.slice(p.value.start,p.value.end)==='Z.default.tabPanelBody')){const child=props.find(p=>p.key?.name==='children')?.value;if(!child)throw Error('Settings controls body changed');edits.push({start:child.start,end:child.end,text:'('+settingsSubsection.toString()+')(a,s.key,e(s.label),j,'+source.slice(child.start,child.end)+')'});}
 }for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);};walk(ast);if(edits.length!==1)throw Error('Shared settings appearance fingerprint changed');for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);return source;
}
