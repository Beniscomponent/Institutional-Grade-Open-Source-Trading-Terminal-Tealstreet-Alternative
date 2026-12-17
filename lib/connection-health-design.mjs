import path from 'node:path';
import {parse} from '@babel/parser';

export function connectionHealthPanel(h,data){
 const {account,status,color,latency,measured,server,tunnel,region,publicSocket,privateSocket,topics,errors,warnings,thresholds,formatAge,formatDuration,formatTopic,notice,reason,relay,relayAuth,token}=data;
 const valid=value=>typeof value==='number'&&Number.isFinite(value)&&value>=0;
 const metric=(label,value)=>h('div',{className:'schizo-health-metric'},h('span',null,label),h('strong',null,valid(value)?Math.round(value).toLocaleString():'—',valid(value)?h('small',null,'ms'):null));
 const socket=(label,state)=>h('div',{className:'schizo-health-socket'},h('span',null,label),h('strong',{style:{color:state?.color}},h('i',{'aria-hidden':true}),state?.label??'Waiting'));
 return h('article',{className:'schizo-connection-health','aria-label':'Connection health'},h('header',null,h('div',null,h('p',null,'CONNECTION HEALTH'),h('h3',null,account)),h('span',{className:'schizo-health-state',style:{color}},h('i',{'aria-hidden':true}),status)),
  h('div',{className:'schizo-health-latency'},h('span',null,measured?'WebSocket latency':'Latest message'),h('strong',null,valid(latency)?measured?Math.round(latency).toLocaleString():formatDuration(latency):'—',measured&&valid(latency)?h('small',null,'ms'):null)),
  server||tunnel!==undefined?h('div',{className:'schizo-health-route'},server?metric('Server latency',server.latencyMs):null,tunnel!==undefined?metric('Relay latency'+(region?' · '+region:''),tunnel):null):null,
  h('div',{className:'schizo-health-sockets'},socket('Public stream',publicSocket),socket('Private stream',privateSocket)),
  notice?h('p',{className:'schizo-health-notice'},notice):null,reason?h('p',{className:'schizo-health-notice'},reason):null,
  h('div',{className:'schizo-health-feeds'},h('div',{className:'schizo-health-feed-heading'},h('span',null,'Data feeds'),h('span',null,'Last received'),h('span',null,'Warn after')),Object.keys(topics).length?Object.keys(topics).map(topic=>h('div',{key:topic,className:'schizo-health-feed','data-feed-state':errors.includes(topic)?'error':warnings.includes(topic)?'warning':'ok'},h('span',null,h('i',{'aria-hidden':true}),formatTopic(topic)),h('span',null,valid(topics[topic].lastMessageTimestamp)&&topics[topic].lastMessageTimestamp>0?formatAge(topics[topic].lastMessageTimestamp):'—'),h('span',null,valid(thresholds[topic])&&thresholds[topic]>0?formatDuration(thresholds[topic]):'—'))):h('p',{className:'schizo-health-empty'},'Waiting for feed diagnostics.')),
  relay?h('details',{className:'schizo-health-auth'},h('summary',null,'Relay authentication'),h('div',null,h('span',null,'WebSocket'),h('strong',null,relayAuth)),h('div',null,h('span',null,'Access token'),h('strong',null,token?'Available':'Unavailable'))):null);
}

export function patchConnectionHealth(source,filename){
 if(path.basename(filename)!=='09fi8b47cjm_-.js')return source;
 const ast=parse(source),changes=[];let content=0,trigger=0;
 const walk=node=>{if(!node||typeof node!=='object')return;
  if(node.type==='VariableDeclarator'&&node.init?.type==='ArrowFunctionExpression'&&node.id.name==='x'&&source.slice(node.init.start,node.init.end).includes('connection-status-public-ws')){
   content++;const returned=node.init.body.body.find(n=>n.type==='ReturnStatement').argument;
   changes.push({start:returned.start,end:returned.end,text:'('+connectionHealthPanel.toString()+')((type,props,...children)=>(0,t.jsxs)(type,{...props,children}),{account:schizoAccount,status:schizoStatus,color:schizoColor,latency:schizoMeasured||a>0?a:void 0,measured:schizoMeasured,server:_,tunnel:C,region:N?"Tokyo":"Singapore",publicSocket:F,privateSocket:E,topics:j,errors:k,warnings:A,thresholds:y,formatAge:value=>g(Date.now()-value,1),formatDuration:g,formatTopic:h.formatTopicPretty,notice:z?T("trade.connection-status-bybitdemo-chaser-warning","Bybit Demo private WS is degraded. Chaser needs live private order updates and may be unstable from this location."):null,reason:S?.privateDegradedReason,relay:M,relayAuth:O===i.HOWWebSocketAuthState.Good?"OK":O===i.HOWWebSocketAuthState.Bad?"Failed":"Pending",token:D})'});
   const param=node.init.params[0];changes.push({start:param.start+1,end:param.start+1,text:'accountName:schizoAccount,connectionStatus:schizoStatus,connectionColor:schizoColor,latencyMeasured:schizoMeasured,'});
  }
  if(node.type==='VariableDeclarator'&&node.init&&node.id.name==='y'&&source.slice(node.init.start,node.init.end).includes('ConnectionStatusIndicator:statusData')){
   trigger++;let text=source.slice(node.init.start,node.init.end);
   const replace=(from,to)=>{if(text.split(from).length!==2)throw Error('Connection health trigger fingerprint changed');text=text.replace(from,to);};
   replace('exchangeName:r.name,color:S,','exchangeName:r.name,latencyMeasured:Number.isFinite(r.store?.latency)&&r.store.latency>0,color:S,');
   replace('exchangeName:o.exchangeName,userLatency:o.userLatency,','accountName:e,connectionStatus:o.connecting?"Connecting":o.color===d.CONNECTED_COLOR?"Healthy":o.color===d.MAYBE_DISCONNECTED_COLOR?"Delayed":"Needs attention",connectionColor:o.color,latencyMeasured:o.latencyMeasured,exchangeName:o.exchangeName,userLatency:o.userLatency,');
   replace('width:"max-content",minWidth:300,maxHeight:"70vh",overflowY:"auto"','width:"min(340px, calc(100vw - 24px))",minWidth:0,maxHeight:"70vh",overflowY:"auto",padding:0,background:"var(--st-surface, #111518)",borderRadius:12');
   changes.push({start:node.init.start,end:node.init.end,text});
  }
  for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(walk);else if(value?.type)walk(value);}
 };walk(ast);
 if(content!==1||trigger!==1)throw Error('Connection health fingerprint changed');
 for(const change of changes.sort((a,b)=>b.start-a.start))source=source.slice(0,change.start)+change.text+source.slice(change.end);
 return source;
}
