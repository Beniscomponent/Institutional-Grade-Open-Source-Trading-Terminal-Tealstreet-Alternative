// Binance USD-M fills carry realized P&L and hedge lanes rather than Bybit closedSize.
// Keep the native fills so later syncs can reconstruct cycles across import windows.
const MAX=50000,number=v=>v!==null&&v!==''&&v!==undefined&&Number.isFinite(Number(v));
const text=(v,max=240)=>typeof v==='string'&&v.length>0&&v.length<max;
const currencies=new Set(['USDT','USDC']);
export function normalizeBinanceFill(raw,currency,feeValue){
 if(!currencies.has(currency)||raw.marginAsset&&!currencies.has(raw.marginAsset))throw Error('This Journal connection imports USD-M trades only.');
 if(!['BUY','SELL'].includes(raw.side)||!['BOTH','LONG','SHORT'].includes(raw.positionSide)||!/^\d+$/.test(String(raw.id??''))||!/^\d+$/.test(String(raw.orderId??''))||!raw.symbol)throw Error('Incomplete Binance execution identity.');
 for(const key of ['qty','price','time','realizedPnl','commission'])if(!number(raw[key]))throw Error('Incomplete Binance execution values.');
 const qty=Number(raw.qty),price=Number(raw.price),time=Number(raw.time);if(qty<=0||price<=0||time<=0)throw Error('Invalid Binance execution values.');
 const commission=Number(raw.commission),asset=String(raw.commissionAsset??'');
 const fee=commission===0?0:asset===currency?commission:Number.isFinite(feeValue)?feeValue:null;
 return {id:'binance:linear:'+raw.symbol+':'+raw.id,execId:String(raw.id),orderId:String(raw.orderId),symbol:String(raw.symbol),category:'linear',side:raw.side==='BUY'?'Buy':'Sell',lane:raw.positionSide,qty,price,time,realizedPnl:Number(raw.realizedPnl),fee,feeAsset:asset,feeNative:commission,currency,feeEstimated:commission!==0&&asset!==currency&&fee!==null,sequence:String(raw.id),closedQty:null,leavesQty:null};
}
export function mergeBinanceFunding(...sets){
 const rows=[...new Map(sets.flat().map(row=>[row.id,row])).values()].sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
 if(rows.length>10000)throw Error('Funding history exceeds the device limit. Use a shorter range.');return rows;
}
export function cleanBinanceExecutionData(value){
 if(!value?.complete||!Array.isArray(value.fills)||value.fills.length>MAX||!Array.isArray(value.positions)||value.positions.length>2000||!['start','end','at'].every(k=>Number.isFinite(value[k]))||value.end<value.start)throw Error('Incomplete Binance execution snapshot.');
 const fills=value.fills.map(f=>{
  if(!f||f.category!=='linear'||!['Buy','Sell'].includes(f.side)||!['BOTH','LONG','SHORT'].includes(f.lane)||!currencies.has(f.currency)||!['id','execId','orderId','symbol','sequence'].every(k=>text(f[k]))||!/^\d+$/.test(f.execId)||!/^\d+$/.test(f.orderId)||!['qty','price','time'].every(k=>Number.isFinite(f[k])&&f[k]>0)||!Number.isFinite(f.realizedPnl)||!Number.isFinite(f.feeNative)||f.fee!==null&&!Number.isFinite(f.fee)||typeof f.feeAsset!=='string'||f.feeAsset.length>20)throw Error('Invalid Binance execution record.');
  return Object.fromEntries(['id','execId','orderId','symbol','category','side','lane','qty','price','time','realizedPnl','fee','feeAsset','feeNative','currency','feeEstimated','sequence','closedQty','leavesQty'].map(k=>[k,f[k]]));
 });
 const positions=value.positions.map(p=>{
  if(!p||p.category!=='linear'||!text(p.symbol,120)||!['BOTH','LONG','SHORT'].includes(p.lane)||!Number.isFinite(p.signedQty)||!Number.isFinite(p.updatedAt)||p.updatedAt<0)throw Error('Invalid Binance position snapshot.');
  return {category:'linear',symbol:p.symbol,lane:p.lane,signedQty:p.signedQty,updatedAt:p.updatedAt};
 });
 const ranges=(value.ranges??[{start:value.start,end:value.end}]).map(r=>{if(!Number.isFinite(r.start)||!Number.isFinite(r.end)||r.end<r.start)throw Error('Invalid Binance history coverage.');return {start:r.start,end:r.end};});
 if(ranges.length>100)throw Error('Too many history coverage intervals.');
 const funding=mergeBinanceFunding(value.funding??[]).map(r=>{if(!text(r.id)||typeof r.symbol!=='string'||r.symbol.length>120||!currencies.has(r.asset)||!Number.isFinite(r.amount)||!Number.isFinite(r.time)||r.time<=0)throw Error('Invalid Binance funding record.');return {id:r.id,symbol:r.symbol,asset:r.asset,amount:r.amount,time:r.time};});
 return {exchange:'binance',fills,positions,funding,ranges,adjustments:[],start:value.start,end:value.end,at:value.at,complete:true};
}
export function binancePositionLifecycles(_records,data){
 if(!data?.complete)return {completed:[],open:[],incomplete:[],unassigned:0,available:false,rawRecords:[]};
 const groups=new Map(),completed=[],open=[],incomplete=[],rawRecords=[],fills=[...data.fills].sort((a,b)=>a.time-b.time||(BigInt(a.execId)<BigInt(b.execId)?-1:BigInt(a.execId)>BigInt(b.execId)?1:0));
 for(const f of fills){const key=f.symbol+':'+f.lane;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(f);}
 let incompleteCloses=0;
 for(const [key,events]of groups){
  const [symbol,lane]=key.split(':'),snapshot=data.positions.filter(p=>p.symbol===symbol&&p.lane===lane),ending=snapshot.reduce((s,p)=>s+p.signedQty,0);
  const direction=f=>lane==='SHORT'?(f.side==='Sell'?1:-1):(f.side==='Buy'?1:-1);
  let quantity=ending-events.reduce((s,f)=>s+direction(f)*f.qty,0),cost=0,feePool=0,feeKnown=Math.abs(quantity)<1e-9;
  const unsafe=snapshot.some(p=>p.updatedAt>data.end)||lane!=='BOTH'&&quantity<-1e-8;
  let cycle=Math.abs(quantity)>1e-9?makeCycle(quantity>0?(lane==='SHORT'?'Short':'Long'):'Short',null,true):null;
  function makeCycle(side,fill,unknown=false){return {side,symbol,currency:fill?.currency??events[0].currency,openedAt:fill?.time??null,events:[],gross:0,fees:0,estimated:false,unknown:unknown||unsafe,unpriced:false,entryValue:0,exitValue:0,entryQty:0,exitQty:0,sourceIds:[]};}
  function finish(last){
   const entries=cycle.events.filter(e=>e.action==='entry'),exits=cycle.events.filter(e=>e.action==='exit'),first=entries[0]??cycle.events[0];if(!first)return null;
   const coverage=(data.ranges??[{start:data.start,end:data.end}]).some(r=>r.start<=cycle.openedAt&&r.end>=last.time);
   const result={id:'position:binance:linear:'+symbol+':'+cycle.side+':'+first.id,exchange:'binance',category:'linear',symbol,side:cycle.side,currency:cycle.currency,orderId:[...new Set(exits.map(e=>e.orderId))].join(' · '),sourceIds:cycle.sourceIds,openedAt:cycle.openedAt,closedAt:last.time,entry:cycle.entryQty?cycle.entryValue/cycle.entryQty:last.price,exit:cycle.exitQty?cycle.exitValue/cycle.exitQty:last.price,qty:cycle.entryQty||cycle.exitQty,net:cycle.gross-cycle.fees,fees:cycle.unpriced?null:cycle.fees,entryValue:cycle.entryValue,exitValue:cycle.exitValue,leverage:null,kind:'Complete position',executions:cycle.events,feeEstimated:cycle.estimated,incomplete:cycle.unknown||cycle.unpriced||!entries.length||!coverage,status:'closed'};
   return result;
  }
  for(const f of events){
   const delta=direction(f)*f.qty,opposite=quantity*delta<0,closing=opposite?Math.min(Math.abs(quantity),f.qty):0,opening=f.qty-closing,oldSize=Math.abs(quantity),oldSign=Math.sign(quantity);
   if(!cycle)cycle=makeCycle(lane==='SHORT'?'Short':delta>0?'Long':'Short',f);
   if(closing>1e-10){
    const fee=f.fee===null?null:f.fee*closing/f.qty,entryFee=feeKnown?feePool*closing/oldSize:null,entry=oldSize&&cost?cost/oldSize:(cycle.side==='Long'?f.price-f.realizedPnl/closing:f.price+f.realizedPnl/closing);
    const event={id:f.execId,orderId:f.orderId,action:'exit',qty:closing,price:f.price,time:f.time,side:f.side};cycle.events.push(event);cycle.gross+=f.realizedPnl;cycle.exitQty+=closing;cycle.exitValue+=closing*f.price;cycle.estimated||=f.feeEstimated;cycle.unpriced||=fee===null;
    if(fee!==null)cycle.fees+=fee;
    if(!cycle.unknown&&entryFee!==null&&fee!==null&&entry>0){
     const id='binance:linear:'+symbol+':'+f.execId;rawRecords.push({id,exchange:'binance',category:'linear',symbol,currency:f.currency,orderId:f.orderId,side:cycle.side,closedAt:f.time,entry,exit:f.price,qty:closing,net:f.realizedPnl-entryFee-fee,fees:entryFee+fee,entryValue:entry*closing,exitValue:f.price*closing,leverage:null,kind:'Trade'});cycle.sourceIds.push(id);
    }else incompleteCloses++;
    if(feeKnown)feePool-=entryFee;cost*=Math.max(0,1-closing/oldSize);quantity-=oldSign*closing;
    if(Math.abs(quantity)<1e-9){quantity=0;const result=finish(f);if(result)(result.incomplete?incomplete:completed).push(result);cycle=null;cost=0;feePool=0;feeKnown=true;}
   }else if(Math.abs(f.realizedPnl)>1e-8){cycle.unknown=true;}
   if(opening>1e-10){
    if(!cycle)cycle=makeCycle(lane==='SHORT'?'Short':delta>0?'Long':'Short',f);
    const fee=f.fee===null?null:f.fee*opening/f.qty;cycle.events.push({id:f.execId,orderId:f.orderId,action:'entry',qty:opening,price:f.price,time:f.time,side:f.side});cycle.entryQty+=opening;cycle.entryValue+=opening*f.price;cycle.estimated||=f.feeEstimated;cycle.unpriced||=fee===null;
    if(fee!==null){cycle.fees+=fee;feePool+=fee;}else feeKnown=false;
    cost+=opening*f.price;quantity+=Math.sign(delta)*opening;
    if(lane!=='BOTH'&&quantity<-1e-9)cycle.unknown=true;
   }
  }
  if(cycle?.events.length){const result=finish(events.at(-1));if(result)open.push({...result,remainingQty:Math.abs(quantity),status:'open'});}
 }
 const assigned=new Set(completed.flatMap(c=>c.sourceIds));
 return {completed:completed.sort((a,b)=>a.closedAt-b.closedAt),open,incomplete,unassigned:incompleteCloses+rawRecords.filter(r=>!assigned.has(r.id)).length,available:true,rawRecords};
}
