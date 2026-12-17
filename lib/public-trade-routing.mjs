// Extended is added for public Trades analysis only. Keep its private API outside
// the terminal gateway until a separately reviewed trading adapter exists.
export function assertPublicTradeTarget(url,protocol,method){
 if(url.hostname!=='extended.exchange'&&!url.hostname.endsWith('.extended.exchange'))return;
 const metadata=protocol==='https:'&&url.pathname==='/api/v1/info/markets'&&(!method||method==='GET');
 const stream=protocol==='wss:'&&/^\/stream\.extended\.exchange\/v1\/(?:publicTrades|orderbooks(?:\/rfq)?)\/[A-Z0-9_-]+$/.test(url.pathname);
 if(url.hostname!=='api.starknet.extended.exchange'||!metadata&&!stream)throw Error('Only Extended public trade data is enabled');
}
export function publicTradeHeaders(url,headers={}){
 if(url.hostname!=='api.starknet.extended.exchange')return headers;
 if(Object.keys(headers??{}).some(key=>key.toLowerCase()==='user-agent'))return headers;
 return {...headers,'User-Agent':'SchizoTerminal/1.0'};
}
