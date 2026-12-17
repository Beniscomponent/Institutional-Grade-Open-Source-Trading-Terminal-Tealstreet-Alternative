import {treeRecord,newsLimit} from '../public/news-normalize.mjs';

// One fixed public provider, no incoming cookies/keys or arbitrary proxy URL.
export function createNewsService({fetchImpl=fetch,now=Date.now}={}){
 let cached=[],fetchedAt=0,pending;
 async function refresh(){
  const response=await fetchImpl('https://news.treeofalpha.com/api/news?limit='+newsLimit,{credentials:'omit',redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error('News provider unavailable');
  const chunks=[];let size=0;
  for await(const chunk of response.body){size+=chunk.byteLength;if(size>4*1024*1024)throw Error('News response exceeded limit');chunks.push(Buffer.from(chunk));}
  const value=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!Array.isArray(value))throw Error('Invalid news response');
  const unique=new Map();for(const raw of value.slice(0,1000)){const record=treeRecord(raw);if(record)unique.set(record._id,record);}
  cached=[...unique.values()].sort((a,b)=>b.time-a.time).slice(0,newsLimit);fetchedAt=now();
 }
 return {
  async handle(req,res,url,json){
   if(url.pathname!=='/__news/history')return false;
   if(req.method!=='GET'){json(res,{error:'Method not allowed'},405);return true;}
   const value=url.searchParams.get('limit')??'100',limit=Number(value);
   if(!/^\d{1,3}$/.test(value)||!Number.isInteger(limit)||limit<1||limit>newsLimit){json(res,{error:'News limit must be between 1 and '+newsLimit},400);return true;}
   let stale=false;
   if(!fetchedAt||now()-fetchedAt>=30000){
    if(!pending)pending=refresh().finally(()=>pending=null);
    try{await pending;}catch{if(!fetchedAt){json(res,{error:'Tree News is temporarily unavailable. The feed will reconnect automatically.'},503);return true;}stale=true;}
   }
   json(res,{provider:'Tree News',mode:'public',fetchedAt,stale,items:cached.slice(0,limit)});return true;
  }
 };
}
