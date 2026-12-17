export function saveEquitySamples(previous=[],incoming=[],now=Date.now()){
 if(!Array.isArray(incoming)||incoming.length>200)throw Error('Invalid equity samples.');
 const map=new Map(previous.filter(v=>v.time>=now-366*86400000).map(v=>[v.id+':'+v.time,v]));
 for(const value of incoming){if(!value||!/^[a-f0-9]{64}$/.test(value.id)||typeof value.account!=='string'||!value.account.trim()||value.account.length>80||!Number.isFinite(value.time)||Math.abs(value.time-now)>300000||!Number.isFinite(value.value)||Math.abs(value.value)>1e15)throw Error('Invalid equity sample.');const row={id:value.id,account:value.account,time:Math.floor(value.time/300000)*300000,value:value.value};map.set(row.id+':'+row.time,row);}
 return [...map.values()].sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id)).slice(-220000);
}
