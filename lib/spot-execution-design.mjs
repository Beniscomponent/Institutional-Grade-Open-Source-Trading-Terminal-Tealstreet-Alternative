import path from 'node:path';
import {parse} from '@babel/parser';
const walk=(n,visit)=>{if(!n||typeof n!=='object')return;visit(n);for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(x=>walk(x,visit));else if(v?.type)walk(v,visit);}};

// TradingView supplies the actual right-click price here. A shared crosshair or
// a ticker fallback is not a valid source for an order's explicit limit price.
export function createChartOrderMenus(getWidget,getController,normalizeSymbol,actionId){
 let plusClick;
 const valid=price=>typeof price==='number'&&Number.isFinite(price)&&price>0;
 const actions=(symbol,price,controller=getController())=>valid(price)?(controller?.getContextMenuActions({symbol,value:price})??[]):[];
 return {
  attach(widget){widget.onChartReady(()=>{
   widget.onContextMenu((_time,price)=>actions(normalizeSymbol(widget.activeChart().symbol()),price).filter(item=>item.enabled!==false));
   widget.subscribe('onPlusClick',event=>{
    plusClick=valid(event.price)?{symbol:normalizeSymbol(event.symbol??widget.activeChart().symbol()),price:event.price,controller:getController(),at:Date.now()}:undefined;
   });
  });},
  async itemsProcessor(items,factory,params){
   if(params.menuName!=='CrosshairMenuView')return items;
   const click=plusClick;plusClick=undefined;
   const widget=getWidget();
   if(!click||!widget||Date.now()-click.at>5000||click.controller!==getController()||click.symbol!==normalizeSymbol(widget.activeChart().symbol()))return items;
   const custom=actions(click.symbol,click.price,click.controller).map(item=>item.text==='-'?factory.createSeparator():factory.createAction({actionId,label:item.text,onExecute:item.click,disabled:item.enabled===false}));
   return custom.length?[...custom,...(items.length?[factory.createSeparator()]:[]),...items]:items;
  }
 };
}

export function spotSizeSlider(React,{exchange,symbol,price,size,setSize,side:fixedSide,marketOrder=false}){
 const h=React.createElement,[chosen,setChosen]=React.useState('buy'),[,refresh]=React.useState(0),range=React.useRef(null),wheel=React.useRef(null),side=fixedSide??chosen;
 const market=exchange?.store?.marketsBySymbol?.[symbol],quote=exchange?.store?.userData?.bybitSpotAvailability?.[symbol],fresh=quote&&Date.now()-quote.at<30000;
 const step=Number(market?.precision?.amount),cost=Number(quote?.buy?.cost),owned=Number(quote?.sell?.amount),p=Number(price);
 const limit=marketOrder?market?.spotLimits?.maxMarket:market?.spotLimits?.maxLimit;
 const raw=fresh?(side==='sell'?owned:p>0?cost/p/(marketOrder?1.0121:1.0021):0):0;
 const maximum=step>0&&Number.isFinite(raw)?Math.max(0,Math.floor((Math.min(raw,Number(limit)||Infinity)+step*1e-8)/step)*step):0;
 const percent=maximum>0?Math.max(0,Number(size)||0)/maximum*100:0,disabled=!(maximum>0);
 const apply=value=>{const bounded=Math.max(0,Math.min(100,value));setSize(Math.floor((maximum*bounded/100+step*1e-8)/step)*step);};
 wheel.current=event=>{if(disabled)return;event.preventDefault();event.stopPropagation();if(event.deltaY)apply(percent+(event.deltaY<0?1:-1)*(event.shiftKey?5:1));};
 React.useEffect(()=>{const timer=setInterval(()=>refresh(v=>v+1),1000);return()=>clearInterval(timer);},[]);
 React.useEffect(()=>{const element=range.current,listener=e=>wheel.current?.(e);element?.addEventListener('wheel',listener,{passive:false});return()=>element?.removeEventListener('wheel',listener);},[]);
 return h('section',{className:'schizo-spot-sizer','aria-label':'Spot allocation'},
  h('div',{className:'schizo-spot-sizer-heading'},fixedSide?h('span',null,side==='buy'?'Buy allocation':'Sell allocation'):h('div',{className:'schizo-spot-sizer-sides'},...['buy','sell'].map(value=>h('button',{key:value,type:'button','aria-pressed':side===value,onClick:()=>setChosen(value)},'Size for '+(value==='buy'?'Buy':'Sell')))),h('strong',null,Math.round(percent)+'%')),
  h('input',{ref:range,type:'range',min:0,max:100,step:1,value:Math.min(100,percent),disabled,'aria-label':(side==='buy'?'Buy':'Sell')+' balance allocation',onChange:e=>apply(Number(e.target.value))}),
  h('small',{role:'status'},!fresh?'Checking available Spot balance…':disabled?'No available '+(side==='buy'?market?.quote:market?.base)+' balance':percent>100?'Size exceeds available '+(side==='buy'?market.quote:market.base)+' balance':(side==='buy'?'Uses available '+market.quote:'Uses owned '+market.base)+' · No borrowing'));
}

export function patchSpotExecutionDesign(source,filename){
 const name=path.basename(filename),once=(a,b)=>{if(source.split(a).length!==2)throw Error('Spot execution UI fingerprint changed: '+name+' '+a.slice(0,65));source=source.replace(a,b);};
 if(name==='3mudz806o3ejp.js'){
  const changes=[];let root,processor=0,context=0;
  walk(parse(source),n=>{
   const text=source.slice(n.start,n.end);
   if(n.type==='ArrowFunctionExpression'&&n.body.type==='BlockStatement'&&text.includes('l=new eq.widget(a);return i.current=l')&&text.includes('items_processor')&&(!root||n.end-n.start<root.end-root.start))root=n;
   if(n.type==='ObjectProperty'&&n.key?.name==='items_processor'&&text.includes('crossHairAtom')&&text.includes('getContextMenuActions')){processor++;changes.push({start:n.value.start,end:n.value.end,text:'schizoChartMenus.itemsProcessor'});}
   if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&n.callee.property?.name==='onContextMenu'&&text.includes('getContextMenuActions')){context++;changes.push({start:n.start,end:n.end,text:'void 0'});}
  });
  if(!root||processor!==1||context!==1)throw Error('Chart order menu price source changed');
  changes.push({start:root.body.start+1,end:root.body.start+1,text:'const schizoChartMenus=('+createChartOrderMenus.toString()+')(()=>i.current,()=>n.current,ag,eq.ActionId.ChartCustomActionId);'});
  for(const change of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,change.start)+change.text+source.slice(change.end);
  once('l=new eq.widget(a);return i.current=l','l=new eq.widget(a);schizoChartMenus.attach(l);return i.current=l');
  const menus=[];walk(parse(source),n=>{if(n.type==='ClassMethod'&&n.key?.name==='getContextMenuActions')menus.push(n);});
  if(menus.length!==1)throw Error('Chart order action controller changed');
  const menu=menus[0],result=menu.body.body.at(-1)?.argument,tail=result?.type==='SequenceExpression'?result.expressions.at(-1):null;
  if(tail?.type!=='Identifier'||tail.name!=='Y'||!source.slice(menu.start,menu.end).includes('o=(0,N.getCachedOrFindMarket)(e.symbol,this._exchangeName,s.markets)'))throw Error('Chart Spot action result changed');
  source=source.slice(0,tail.start)+'(o.isSpot?Y.slice(0,1):Y)'+source.slice(tail.end);
 }
 if(name==='02yy15781u2_s.js'){
  const changes=[];walk(parse(source),n=>{if(n.type!=='CallExpression'||source.slice(n.arguments[0]?.start,n.arguments[0]?.end)!=='P.ReduceSlider')return;const obj=n.arguments[1];if(obj?.type!=='ObjectExpression')return;const prop=k=>obj.properties.find(p=>p.key?.name===k)?.value,txt=k=>{const v=prop(k);return v?source.slice(v.start,v.end):'';},size=txt('size');if(!/^(G\.(?:buy|sell)LimitSize|x\.(?:buy|sell)MarketSize)$/.test(size))return;
   const limit=size.startsWith('G.'),market=limit?'H':'R',exchange=limit?'K':'N',shared=['tP','tr'].includes(txt('sizeToReduce')),side=size.includes('buy')?'buy':'sell',price=limit?(side==='buy'?'eC':'e_'):'Q?.last||0';
   const original=source.slice(n.start,n.end);changes.push({start:n.start,end:n.end,text:'('+market+'?.isSpot&&n.endsWith(".SPOT")?(0,i.jsx)(schizoSpotSizer,{exchange:'+exchange+',symbol:n,price:'+price+',size:'+size+',setSize:'+txt('setSize')+',marketOrder:'+!limit+',side:'+(shared?'void 0':JSON.stringify(side))+'}):'+original+')'});
  });
  if(changes.length!==6)throw Error('Spot allocation slider fingerprint changed: '+changes.length);
  for(const c of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,c.start)+c.text+source.slice(c.end);
  once('var eu=e.i(121967);let ep=','var eu=e.i(121967);let schizoSpotSizer=props=>('+spotSizeSlider.toString()+')(r,props),ep=');
 }
 if(name==='0nc6sq6y1nyhe.js')once('if(!a||a.isReadOnly||a.isExpiring&&y)return e','if(!a||a.isSpot&&a.spotEnabled===false||a.isReadOnly||a.isExpiring&&y)return e');
 return source;
}
