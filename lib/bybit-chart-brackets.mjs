import path from 'node:path';import {parse} from '@babel/parser';

export function bybitInverseBracketSize(position,store,market,trigger,percent=100,full=false){
 const step=Number(market?.precision?.amount),fraction=Number(percent)/100;
 if(!(step>0)||!Number.isFinite(step)||!(fraction>0&&fraction<=1))throw Error('Choose a TP/SL percentage between 0 and 100.');
 const valid=value=>{const n=Number(value);return value!==null&&value!==undefined&&value!==''&&Number.isFinite(n)&&n>=0&&Math.abs(n/step-Math.round(n/step))<1e-7?n:null;};
 const positions=(store.positions??[]).filter(p=>p.symbol===position.symbol&&p.side===position.side&&Number(p.contracts)>0);
 if(positions.length>1)throw Error('Cannot verify a unique inverse position for chart TP/SL.');
 const current=positions[0]??position,native=[current.extra?.contractsNative,current.info?.size,current.notional,position.extra?.contractsNative,position.info?.size].map(valid).find(n=>n!==null&&n>0);
 if(!(native>0))throw Error('Waiting for the verified USD contract quantity. Refresh the account before placing TP/SL.');
 let amount=native;
 if(!full){const side=position.side==='long'?'buy':'sell';for(const order of store.orders??[]){if(order.symbol!==position.symbol||order.side!==side||order.type!=='limit'||order.status!=='open'||order.reduceOnly||!(position.side==='long'?order.price>=trigger:order.price<=trigger))continue;const raw=Number(order.info?.qty)-Number(order.info?.cumExecQty),remaining=[Number.isFinite(raw)?raw:null,order.extra?.remainingNative].map(valid).find(n=>n!==null);if(remaining===undefined)throw Error('Waiting for the native USD quantity of a pending inverse entry order.');amount+=remaining;}}
 const result=Number((Math.floor(amount*fraction/step+1e-9)*step).toPrecision(15));
 if(!(result>0))throw Error('This TP/SL percentage is smaller than one inverse contract ('+step+' USD).');return result;
}

export function patchBybitChartBrackets(source,filename){
 if(path.basename(filename)!=='3mudz806o3ejp.js')return source;let method;
 const walk=n=>{if(!n||typeof n!=='object')return;if(n.type==='ClassMethod'&&n.key?.name==='_placeBracketOrder')method=n;for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v?.type)walk(v);};walk(parse(source));if(!method)throw Error('Chart bracket placement changed');
 let text=source.slice(method.start,method.end);const header='let n;',infinity='if(a)n=0;else{',guard='if(n<=0&&!a)';for(const anchor of [header,infinity,guard])if(text.split(anchor).length!==2)throw Error('Bybit chart bracket fingerprint changed');
 text=text.replace(header,'let n;const stBracketStore=this._getStore(),stBracketMarket=stBracketStore.marketsBySymbol?.[e.symbol]??e.market,stBybitInverse=["bybit","bybitinverse","bybitdemo"].includes(this._exchangeName)&&stBracketMarket?.isInverse===true;').replace(infinity,'if(a&&!stBybitInverse)n=0;else{').replace(guard,'if(stBybitInverse)n=('+bybitInverseBracketSize.toString()+')(e,stBracketStore,stBracketMarket,t,r??100,a&&(r==null||r===100));'+guard);
 return source.slice(0,method.start)+text+source.slice(method.end);
}
