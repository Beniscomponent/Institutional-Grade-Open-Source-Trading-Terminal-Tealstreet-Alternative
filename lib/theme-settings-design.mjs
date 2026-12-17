import path from 'node:path';
import {parse} from '@babel/parser';
import {walk} from './terminal-refresh.mjs';

export function renderOrderFormColumns(jsx,jsxs,value,onChange){
 const options=[['auto','Auto','Adapts to the panel width.'],['single','Single column','Shared inputs with both action buttons.'],['double','Two columns','Separate buy and sell inputs.']];
 return jsxs('div',{className:'schizo-column-options',role:'radiogroup','aria-label':'Order form columns',children:options.map(([mode,label,description],index)=>jsxs('button',{type:'button',role:'radio','aria-checked':value===mode,tabIndex:value===mode?0:-1,'data-column-mode':mode,onClick:()=>onChange(mode),onKeyDown:event=>{if(!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?2:(index+(['ArrowRight','ArrowDown'].includes(event.key)?1:2))%3;onChange(options[next][0]);event.currentTarget.parentElement.querySelector('[data-column-mode="'+options[next][0]+'"]').focus();},children:[jsxs('span',{className:'schizo-column-preview is-'+mode,'aria-hidden':true,children:[jsx('span',{className:'schizo-column-input'}),jsx('span',{className:'schizo-column-input'}),jsx('span',{className:'schizo-column-buy'}),jsx('span',{className:'schizo-column-sell'})]}),jsxs('span',{className:'schizo-column-copy',children:[jsx('strong',{children:label}),jsx('small',{children:description})]}),jsx('span',{className:'schizo-column-check','aria-hidden':true,children:value===mode?'✓':''})]},mode))});
}

export function themeFieldPresentation(group,label){
 const basic={
  'Primary 1':['Buy & positive','Primary color for buy actions and positive values.'],
  'Primary 2':['Sell & negative','Primary color for sell actions and negative values.'],
  'Secondary 1':['Accent','Highlights and supporting interface accents.'],
  'Secondary 2':['Supporting accent','A second accent for interface elements.'],
  'Tertiary':['Muted elements','Subtle icons and secondary interface elements.'],
  'Text 1':['Positive text','Text used for positive values.'],
  'Text 2':['Negative text','Text used for negative values.'],
  'Foreground':['Main text','The primary foreground color.'],
  'Background':['App background','The base background of the terminal.'],
  'Gray':['Surface','Neutral surfaces and controls.'],
  'Button':['Primary button','The main action color.']
 };
 const match=group==='basic'?basic[label]:null;
 return {label:match?.[0]??label,description:match?.[1]??'',original:label};
}

// Uses the native theme editor, storage callbacks, color pickers and CSS import
// confirmation. This component does not copy or mutate any saved theme data.
export function renderThemeSettings(React,ui,model,present){
 const h=React.createElement,editor=model.editor;
 const [library,setLibrary]=React.useState('presets'),[expanded,setExpanded]=React.useState(false),[group,setGroup]=React.useState('basic'),[query,setQuery]=React.useState('');
 const id=React.useId(),external=String(model.search??'').trim().toLowerCase(),filter=(external||query).trim().toLowerCase();
 const current=String(editor.safeCurrentTheme.name?.value||'Custom theme'),all=model.options.filter(o=>!o.disabled&&o.theme);
 const duplicate=all.some(o=>[o.value,o.label].some(v=>String(v).toLowerCase()===model.name.trim().toLowerCase()));
 const button=(text,onClick,props={})=>h('button',{type:'button',onClick,...props},text);
 const section=(title,note,children,extra={})=>h('section',{className:'schizo-theme-section',...extra},h('div',{className:'schizo-theme-section-heading'},h('div',null,h('h3',null,title),note?h('p',null,note):null)),children);
 const tabs=[['presets','Presets'],['saved','Saved themes'+(model.saved.length?' · '+model.saved.length:'')],['type','Typography']];
 const groupNames={basic:'Interface',layout:'Workspace',card:'Panels',favorites:'Favorites',table:'Tables',previewLines:'Order previews',tradingView:'Chart',customCss:'Custom CSS'};
 const groups=model.groups.map(g=>({...g,label:groupNames[g.key]||g.label}));
 const groupText={basic:'Core colors for actions, text and surfaces.',layout:'Workspace surfaces, borders and spacing colors.',card:'Module headers, panels and text.',favorites:'The appearance of your favorite markets.',table:'Rows, headers and highlights in your tables.',previewLines:'Order and position previews on the chart.',tradingView:'Chart colors and chart theme options.',customCss:'Add your own styles. CSS is saved with this theme.'};
 let presets=model.presets.filter(o=>!o.disabled&&o.theme);
 if(!expanded&&presets.length>6){const selected=presets.find(o=>o.value===editor.currentThemeKey);presets=presets.slice(0,6);if(selected&&!presets.includes(selected))presets=[...presets.slice(0,5),selected];}
 if(external)presets=all.filter(o=>o.label.toLowerCase().includes(external));
 const libraryBody=external?h(React.Fragment,null,h(ui.Settings,{settings:model.baseSettings,search:model.search}),presets.length?h(ui.Grid,{options:presets,currentThemeKey:editor.currentThemeKey,onSelect:editor.selectNewTheme}):null):library==='type'?h(ui.Settings,{settings:model.baseSettings}):library==='saved'?
  model.saved.length?h(ui.Grid,{options:model.saved,currentThemeKey:editor.currentThemeKey,onSelect:editor.selectNewTheme,onRename:editor.renameTheme,onDelete:editor.deleteTheme}):h('div',{className:'schizo-theme-empty'},h('strong',null,'Your themes, in one place'),h('p',null,'Fine-tune a palette, then save a copy below.')):
  h(React.Fragment,null,h(ui.Grid,{options:presets,currentThemeKey:editor.currentThemeKey,onSelect:editor.selectNewTheme}),!external&&model.presets.length>6?button(expanded?'Show fewer presets':'View all '+model.presets.length+' presets',()=>setExpanded(!expanded),{className:'schizo-theme-show-all','aria-expanded':expanded}):null);
 const field=(entry,key)=>{
  const color=entry.children?.props?.color,copy=present(key,entry.label),isColor=typeof color==='string';
  return h('div',{className:'schizo-theme-field'+(isColor?' is-color':' is-setting'),key:entry.label},h('div',{className:'schizo-theme-field-copy'},h('span',null,copy.label),copy.description?h('small',null,copy.description):entry.options?.details?h('small',null,entry.options.details):null),h('div',{className:'schizo-theme-field-value'},isColor?h('code',{'aria-hidden':true},color.toUpperCase()):null,entry.children));
 };
 const colorGroups=(external||filter?groups:groups.filter(g=>g.key===group)).map(g=>({...g,entries:g.entries.filter(entry=>{const p=present(g.key,entry.label);return !filter||(g.label+' '+entry.label+' '+p.label+' '+p.description).toLowerCase().includes(filter);})})).filter(g=>g.entries.length);
 const colors=editor.showAdvanced?h('div',{className:'schizo-theme-advanced'},h('p',null,'Advanced editor is enabled. You can switch it off in Typography.'),h(ui.Advanced,{currentTheme:editor.safeCurrentTheme,setCurrentTheme:editor.adjustCurrentTheme})):
  (group==='customCss'&&!filter||external&&'custom css'.includes(external))?h(ui.Css,{variant:'tabbed',localCss:editor.localCss,setLocalCss:editor.setLocalCss,safeCurrentTheme:editor.safeCurrentTheme,backgroundColor:editor.backgroundColor,foregroundColor:editor.foregroundColor,borderColor:editor.borderColor,applyCustomCss:editor.applyCustomCss,debouncedSetCss:editor.debouncedSetCss,adjustCurrentTheme:editor.adjustCurrentTheme}):
  colorGroups.length?h('div',null,...colorGroups.map(g=>h('div',{key:g.key,className:'schizo-theme-color-group'},filter?h('h4',null,g.label):null,h('div',{className:'schizo-theme-fields'},...g.entries.map(e=>field(e,g.key)))))):h('div',{className:'schizo-theme-empty',role:'status'},'No colors match “'+filter+'”.');
 const palette=editor.safeCurrentTheme,base=palette.baseColors??{},preview={background:palette.layout?.background||base.background||'#111518',surface:palette.card?.background||base.gray||'#1b2227',border:palette.table?.border||'#2a343a',accent:base.primary1||'#32c6a0',accentAlt:base.primary2||'#ed5c7b',input:palette.input?.background||base.gray||'#1b2227'};
 const searchable=['Theme appearance presets saved typography font CSS',...all.map(o=>o.label),...model.baseSettings.map(s=>editor.t(s.label)+' '+s.label),...groups.flatMap(g=>[g.label,...g.entries.map(e=>{const p=present(g.key,e.label);return e.label+' '+p.label+' '+p.description;})])].join(' ');
 return h(ui.Section,{search:model.search,searchLabel:searchable},h('div',{className:'schizo-theme-settings','data-testid':'theme-settings'},
  h('header',{className:'schizo-theme-header'},h('div',null,h('span',{className:'schizo-theme-eyebrow'},'YOUR WORKSPACE'),h('h2',null,'Theme & appearance'),h('p',null,'Choose a palette. Make the details your own.')),h('span',{className:'schizo-theme-live'},h('i',{'aria-hidden':true}),'Live changes')),
  !external?h('div',{className:'schizo-theme-current'},h('div',null,h('span',{className:'schizo-theme-caption'},'CURRENT THEME'),h('strong',null,current),h('p',null,'Color changes apply immediately.'),editor.canResetTheme?button('Reset theme changes',editor.resetCurrentTheme,{className:'schizo-theme-reset'}):null),h('div',{className:'schizo-theme-current-preview','aria-hidden':true},ui.preview(preview))):null,
  section('Theme library','Start with a preset or return to a saved palette.',h(React.Fragment,null,!external?h('div',{className:'schizo-theme-tabs',role:'tablist','aria-label':'Theme library'},...tabs.map(([key,label])=>button(label,()=>setLibrary(key),{key,id:id+'-library-'+key,role:'tab','aria-selected':library===key,'aria-controls':id+'-library-panel',className:library===key?'is-active':''}))):null,h('div',{id:id+'-library-panel',role:external?undefined:'tabpanel','aria-labelledby':external?undefined:id+'-library-'+library},libraryBody))),
  section('Color palette','Fine-tune the colors used across your terminal.',h(React.Fragment,null,!external?h('div',{className:'schizo-theme-palette-tools'},h('label',{className:'schizo-theme-search'},h('span',{'aria-hidden':true},'⌕'),h('input',{type:'search',value:query,placeholder:'Find a color…','aria-label':'Find a theme color',onChange:e=>setQuery(e.target.value)})),h('span',{className:'schizo-theme-autosave'},'Saved as you edit')):null,!external?h('div',{className:'schizo-theme-tabs schizo-theme-color-tabs',role:'tablist','aria-label':'Color groups'},...[...groups,{key:'customCss',label:'Custom CSS'}].map(g=>button(g.label,()=>{setGroup(g.key);setQuery('');},{key:g.key,id:id+'-color-'+g.key,role:'tab','aria-selected':group===g.key,'aria-controls':id+'-color-panel',className:group===g.key?'is-active':''}))):null,!filter?h('p',{className:'schizo-theme-group-note'},groupText[group]):null,h('div',{id:id+'-color-panel',role:external?undefined:'tabpanel','aria-labelledby':external?undefined:id+'-color-'+group},colors))),
  !external?section('Save a copy','Keep this palette as a separate theme.',h(React.Fragment,null,h('div',{className:'schizo-theme-save-row'},h('input',{type:'text',value:model.name,placeholder:'Name your theme','aria-label':'New theme name','aria-describedby':duplicate?id+'-name-error':undefined,'aria-invalid':duplicate||undefined,onChange:e=>model.setName(e.target.value),onKeyDown:e=>{if(e.key==='Enter'){e.preventDefault();if(model.name.trim()&&!duplicate)model.save();}}}),button('Save theme',model.save,{disabled:!model.name.trim()||duplicate,className:'schizo-theme-save'})),duplicate?h('p',{id:id+'-name-error',className:'schizo-theme-name-error',role:'status'},'That name is already in your library. Choose a new name for this copy.'):null,h('div',{className:'schizo-theme-transfer'},h('span',null,'Move a theme between workspaces'),h('div',null,button('Import theme',editor.handleImport),button('Export theme',editor.handleExport))),h('input',{ref:editor.fileInputRef,type:'file',accept:'.json',style:{display:'none'},onChange:editor.handleFileChange}),h(ui.Modal,{title:'Import theme with custom CSS?',open:editor.confirmModalOpen,onOk:()=>{editor.pendingImportAction?.();editor.setConfirmModalOpen(false);editor.setPendingImportAction(null);},onCancel:()=>{editor.setConfirmModalOpen(false);editor.setPendingImportAction(null);},okText:'Import theme',cancelText:'Cancel',children:editor.t('trade.theme-css-warning')}))):null
 ));
}

export function patchThemeSettingsDesign(source,filename,preview){
 const file=path.basename(filename);
 if(file==='3hf-nomzs23fe.js'){
  let target;walk(parse(source),n=>{if(n.type==='CallExpression'&&n.arguments[0]?.value==='div'&&n.arguments[1]?.type==='ObjectExpression'&&n.arguments[1].properties.some(p=>p.key?.name==='className'&&source.slice(p.value.start,p.value.end).includes('V.default.columnModeGrid')))target=n;});
  if(!target)throw Error('Order form column selector fingerprint changed');return source.slice(0,target.start)+'('+renderOrderFormColumns.toString()+')(p.jsx,p.jsxs,x,f)'+source.slice(target.end);
 }
 if(file==='3zu-cmca70voo.js'){
  let flatten;walk(parse(source),n=>{if(n.type==='CallExpression'&&n.callee.property?.name==='s'&&n.arguments[0]?.type==='ArrayExpression'){const items=n.arguments[0].elements,i=items.findIndex(v=>v?.value==='flattenLegacyTheme');if(i>=0)flatten=items[i+2];}});
  if(!flatten||flatten.type!=='ArrowFunctionExpression')throw Error('Legacy theme resolver fingerprint changed');
  let text=source.slice(flatten.start,flatten.end);if(!text.includes('name:l.name'))throw Error('Legacy theme name fingerprint changed');
  text=text.replace('=>{','=>{e=e==="Meowmeow"?"Kitty":e;').replace('name:l.name','name:e==="Kitty"?{...l.name,value:"Meowmeow"}:l.name');
  return source.slice(0,flatten.start)+text+source.slice(flatten.end);
 }
 if(file==='08x14gq-5rvj8.js'){
  let returned;walk(parse(source),n=>{if(n.type==='VariableDeclarator'&&n.id.name==='A'&&n.init&&source.slice(n.init.start,n.init.end).includes('Save Custom Theme')){const fn=n.init.arguments[0];returned=fn.body.body.findLast(s=>s.type==='ReturnStatement');}});
  if(!returned)throw Error('Theme settings layout fingerprint changed');
  return source.slice(0,returned.start)+'return ('+renderThemeSettings.toString()+')(a,{Grid:g,Settings:o.default,Advanced:j,Css:k.CustomCssEditor,Section:u.SettingsSection,Modal:S.Modal,preview:p=>('+preview.toString()+')(p,t.jsx,t.jsxs)},{editor:p,presets:ei,saved:eo,options:en,groups:ec,baseSettings:ed,name:Z,setName:ee,save:eu,search:e},'+themeFieldPresentation.toString()+');'+source.slice(returned.end);
 }
 if(file==='19gmnqdkxp0ai.js'){
  const edits=[];walk(parse(source),n=>{
   if(n.type==='VariableDeclarator'&&n.id.name==='L'&&n.init&&source.slice(n.init.start,n.init.end).includes('HexAlphaColorPicker')){
    const before=source.slice(n.init.start,n.init.end),text=before.replace('({color:e,onChange:a})','({color:e,onChange:a,label:s="Color"})').replace('(0,t.jsx)(M.HexColorInput,{color:e,onChange:o,','(0,t.jsx)(M.HexColorInput,{color:e,onChange:o,"aria-label":"Hex color for "+s,').replace('children:(0,t.jsx)("div",{style:{width:18,height:18,','children:(0,t.jsx)("button",{type:"button","aria-label":"Edit "+s,title:e,className:"schizo-theme-color-trigger",style:{width:28,height:28,');
    if(text===before||!text.includes('"aria-label":"Edit "+s'))throw Error('Theme color trigger fingerprint changed');edits.push({start:n.init.start,end:n.init.end,text});
   }
  });if(edits.length!==1)throw Error('Theme color picker fingerprint changed');for(const edit of edits)source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
  const marker='children:(0,t.jsx)(L,{color:w(a[e],"#000000"),onChange:h(r,e)})';if(source.split(marker).length!==2)throw Error('Theme color label fingerprint changed');
  return source.replace(marker,'children:(0,t.jsx)(L,{label:l,color:w(a[e],"#000000"),onChange:h(r,e)})');
 }
 return source;
}
