import {parse} from '@babel/parser';

const walk=(node,visit)=>{if(!node||typeof node!=='object')return;visit(node);for(const value of Object.values(node))if(Array.isArray(value))value.forEach(child=>walk(child,visit));else if(value?.type)walk(value,visit);};

// Preserve the saved preferences and the actual media/order consumers. Retire
// only the settings for providers and hosted features absent from this build.
export function patchNewsSettings(source){
 let component,quick;
 walk(parse(source),node=>{
  if(node.type==='VariableDeclarator'&&node.id.name==='F'&&source.slice(node.start,node.end).includes('categoryLabel:"News API Keys"'))component=node.init.arguments[0];
  if(node.type==='CallExpression'&&node.arguments[1]?.type==='ObjectExpression'&&node.arguments[1].properties.some(p=>p.key?.name==='categoryLabel'&&p.value.value==='Quick Buttons'))quick=node;
 });
 if(!component||!quick)throw Error('News settings fingerprint changed');
 const keep=new Set(['k','F','D','E','$','H','U','Y','J','Z','et','es','ea','er','eo','ex']);
 const declarations=component.body.body[0].declarations.filter(d=>keep.has(d.id.name??d.id.elements?.[0]?.name)||d.id.properties?.some(p=>p.value.name==='eu'));
 if(declarations.length!==17)throw Error('News settings bindings changed');
 const controls=source.slice(quick.start,quick.end);
 const body='{let '+declarations.map(d=>source.slice(d.start,d.end)).join(',')+';return (0,t.jsxs)("div",{className:"schizo-news-settings",children:[(0,t.jsx)("h2",{children:"News feed & trading"}),!u&&(0,t.jsx)("p",{className:"schizo-settings-intro",children:"Read Tree News headlines and configure the trade buttons shown beside supported tickers. Public feeds may include provider delays."}),!u&&(0,t.jsx)(_.default,{categoryLabel:"News source",search:e,settings:[{label:"Tree News",options:{skipTranslate:!0,details:"Public headlines. No API key is required."},children:(0,t.jsx)(R,{checked:k,onChange:T})}]}),(0,t.jsx)(_.default,{categoryLabel:c,search:e,settings:ex.filter(item=>item.label),dense:u}),!u&&(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("h3",{children:"Quick trade buttons"}),'+controls+']})]});}';
 return source.slice(0,component.body.start)+body+source.slice(component.body.end);
}
