export const MARKET_EDGE_SORTS=Object.freeze([['net','Net P&L'],['average','Average / close'],['winRate','Win rate'],['count','Trading activity'],['market','Market name']]);
export function normalizeMarketEdgeSort(value){
 const key=MARKET_EDGE_SORTS.some(([key])=>key===value?.key)?value.key:'net';
 return {key,direction:['asc','desc'].includes(value?.direction)?value.direction:key==='market'?'asc':'desc'};
}
export function sortMarketEdgeGroups(groups,sorting){
 const {key,direction}=normalizeMarketEdgeSort(sorting),sign=direction==='asc'?1:-1,name=(a,b)=>String(a.key).localeCompare(String(b.key),'en',{numeric:true,sensitivity:'base'}),metric=g=>key==='average'?g.net/g.count:key==='winRate'?g.wins/g.count:key==='count'?g.count:g.net;
 return [...groups].sort((a,b)=>(key==='market'?name(a,b):metric(a)-metric(b))*sign||b.count-a.count||name(a,b));
}
