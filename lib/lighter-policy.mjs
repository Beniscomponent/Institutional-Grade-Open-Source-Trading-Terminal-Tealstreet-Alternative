const signedTypes=new Set([8,14,15,20,28]);
export function assertLighterTransport(url,method,raw){
 if(!/(^|\.)(?:lighter\.xyz|zklighter\.elliot\.ai)$/.test(url.hostname))return;
 const verb=method.toUpperCase();if(['GET','HEAD','OPTIONS'].includes(verb))return;
 if(verb==='WS'){let packet;try{packet=JSON.parse(raw);}catch{if(['ping','pong'].includes(raw))return;throw Error('Invalid Lighter stream packet');}if(!['subscribe','unsubscribe','ping','pong'].includes(packet?.type))throw Error('Lighter orders use verified HTTP signing.');return;}
 if(verb!=='POST'||!['/api/v1/sendTx','/api/v1/sendTxBatch'].includes(url.pathname))throw Error('Unsupported Lighter write path');
 const params=new URLSearchParams(raw),batch=url.pathname.endsWith('Batch'),allowed=batch?['tx_types','tx_infos']:['tx_type','tx_info'];if([...params.keys()].some(key=>!allowed.includes(key))||allowed.some(key=>params.getAll(key).length!==1))throw Error('Invalid Lighter transaction envelope');
 let types,infos;try{types=batch?JSON.parse(params.get('tx_types')):[Number(params.get('tx_type'))];infos=batch?JSON.parse(params.get('tx_infos')):[params.get('tx_info')];}catch{throw Error('Invalid Lighter transaction envelope');}
 if(!Array.isArray(types)||!Array.isArray(infos)||!types.length||types.length!==infos.length||types.length>50)throw Error('Invalid Lighter transaction batch');
 const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isInteger(v)&&v>=min&&v<=max,base64=(v,size)=>{try{return typeof v==='string'&&/^[A-Za-z\d+/]+={0,2}$/.test(v)&&atob(v).length===size&&btoa(atob(v))===v;}catch{return false;}};
 for(let i=0;i<types.length;i++){
  const type=Number(types[i]);if(!signedTypes.has(type))throw Error('Unsupported Lighter signed transaction type');let tx;try{tx=JSON.parse(infos[i]);}catch{throw Error('Invalid Lighter signed payload');}
  if(!tx||!integer(tx.AccountIndex)||!integer(tx.ApiKeyIndex,0,254)||!integer(tx.Nonce)||!integer(tx.ExpiredAt,1)||!base64(tx.Sig,80))throw Error('Incomplete Lighter signed payload');
  if(tx.L2TxAttributes!=null&&Object.keys(tx.L2TxAttributes).length)throw Error('Lighter integrator attribution is disabled');
  const common=['AccountIndex','ApiKeyIndex','Nonce','ExpiredAt','Sig','L2TxAttributes'];let specific;
  const order=o=>{if(!o||!integer(o.MarketIndex,0,0xffff)||!integer(o.ClientOrderIndex,0,2**48-1)||!integer(o.BaseAmount,o.ReduceOnly===1?0:1,Number.MAX_VALUE)||!integer(o.Price,1,0xffffffff)||![0,1].includes(o.IsAsk)||!integer(o.Type,0,5)||!integer(o.TimeInForce,0,2)||![0,1].includes(o.ReduceOnly)||!integer(o.TriggerPrice,0,0xffffffff)||!integer(o.OrderExpiry))throw Error('Invalid Lighter order payload');return['MarketIndex','ClientOrderIndex','BaseAmount','Price','IsAsk','Type','TimeInForce','ReduceOnly','TriggerPrice','OrderExpiry'];};
  if(type===14)specific=order(tx);
  if(type===15){if(!integer(tx.MarketIndex,0,0xffff)||!integer(tx.Index,0,Number.MAX_VALUE))throw Error('Invalid Lighter cancellation');specific=['MarketIndex','Index'];}
  if(type===20){if(!integer(tx.MarketIndex,0,0xffff)||!integer(tx.InitialMarginFraction,1,10000)||![0,1].includes(tx.MarginMode))throw Error('Invalid Lighter leverage payload');specific=['MarketIndex','InitialMarginFraction','MarginMode'];}
  if(type===8){if(!base64(tx.PubKey,40)||!/^0x[a-f\d]{130}$/i.test(tx.L1Sig))throw Error('Invalid Lighter API wallet registration');specific=['PubKey','L1Sig'];}
  if(type===28){if(!integer(tx.GroupingType,1,3)||!Array.isArray(tx.Orders)||!tx.Orders.length||tx.Orders.length>3)throw Error('Invalid Lighter grouped orders');for(const o of tx.Orders){const fields=order(o);if(Object.keys(o).some(k=>!fields.includes(k)))throw Error('Unsupported Lighter grouped order field');}specific=['GroupingType','Orders'];}
  if(Object.keys(tx).some(key=>![...common,...specific].includes(key)))throw Error('Unsupported Lighter signed field');
 }
}

export const browserLighterPolicySource=()=>`(()=>{const signedTypes=new Set(${JSON.stringify([...signedTypes])});return ${assertLighterTransport.toString()};})()`;
