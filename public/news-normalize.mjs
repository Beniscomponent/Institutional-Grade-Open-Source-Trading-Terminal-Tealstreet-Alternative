export const newsLimit=200;
const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
const url=value=>{try{const u=new URL(text(value,2048));return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}};

export function treeRecord(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
 const id=text(String(raw._id??raw.id??''),150),title=text(raw.title??raw.body,8000),value=Number(raw.time),time=value<1e11?value*1000:value;
 if(!id||!title||!Number.isSafeInteger(time)||time<1e12)return null;
 const suggestions=Array.isArray(raw.suggestions)?raw.suggestions.slice(0,30).map(s=>({coin:text(s?.coin,24).toUpperCase(),found:Array.isArray(s?.found)?s.found.filter(v=>typeof v==='string').slice(0,10).map(v=>v.slice(0,80)):[]})):[];
 return {_id:id,title,body:text(raw.body,8000),time,source:text(raw.source,120)||'News',url:url(raw.url??raw.link)||'https://news.treeofalpha.com/',icon:url(raw.icon),image:url(raw.image),video:url(raw.video),suggestions,info:{isReply:raw.info?.isReply===true,isRetweet:raw.info?.isRetweet===true,isQuote:raw.info?.isQuote===true}};
}

export function normalizeTreeItem(raw){
 const record=treeRecord(raw);if(!record)return null;
 const match=record.title.match(/^(.{1,120}?)\s*\(@([A-Za-z0-9_]{1,30})\):\s*/);
 const handle=match?.[2]??((record.url.match(/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,30})\/status\//)??[])[1])??'';
 const headline=match?record.title.slice(match[0].length):record.title;
 const content=[headline,record.body&&record.body!==headline&&record.body!==record.title?record.body:''].filter(Boolean).join('\n').slice(0,12000);
 return {id:'tree:'+record._id,ts:record.time,custom:false,tags:{provider:'tree',source:handle||record.source.toLowerCase()==='twitter'?'twitter':record.source.toLowerCase()==='telegram'?'telegram':'other',kind:record.info.isRetweet?'retweet':record.info.isQuote?'quote':record.info.isReply?'reply':'post',author:{handle,name:(match?.[1]||record.source)+' · Tree News',avatar:record.icon||'/static/news/tree.svg'},text:content,url:record.url,images:record.image&&!record.video&&!record.image.includes('amplify_video_thumb')?[record.image]:[],videos:record.video?[record.video]:[],symbols:[...new Set(record.suggestions.map(s=>s.coin).filter(coin=>/^[A-Z0-9]{1,24}$/.test(coin)))],impact:{level:'unscored',confidence:0}}};
}

export function mergeTreeRecords(previous,incoming){
 const records=new Map();
 for(const raw of [...previous,...incoming]){const record=treeRecord(raw);if(record)records.set(record._id,record);}
 return [...records.values()].sort((a,b)=>b.time-a.time).slice(0,newsLimit);
}
