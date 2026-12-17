import {fingerprint} from './journal-bybit.mjs';
export function bybitEnvironment(account){const exchange=String(account.exchange).toLowerCase();return account.environment??(account.demo||exchange.includes('demo')?'demo':account.testnet||exchange.includes('testnet')?'testnet':'mainnet');}
export async function discoverBybitConnections(accounts){
 const found=new Map();for(const account of Array.isArray(accounts)?accounts:[]){
  if(!String(account?.exchange??'').toLowerCase().startsWith('bybit')||account.active===false||typeof account.apiKey!=='string'||typeof account.apiSecret!=='string'||!account.apiKey||!account.apiSecret)continue;
  const environment=bybitEnvironment(account);if(!['mainnet','testnet','demo'].includes(environment))continue;
  const id=await fingerprint('bybit|'+environment+'|'+account.apiKey);found.set(id,{id,name:String(account.name??'Bybit account').slice(0,60),environment,source:'saved',readOnly:false,pinned:!!account.pinned});
 }return [...found.values()].sort((a,b)=>Number(b.pinned)-Number(a.pinned));
}
export function automaticSyncDue({visible,hidden,busy,enabled,lastSync,now=Date.now()}){return visible&&!hidden&&!busy&&enabled&&now-(lastSync??0)>=300000;}
export function journalExchange(account){return String(account?.exchange??'bybit').toLowerCase()==='binance'?'binance':'bybit';}
export function journalEnvironment(account){return journalExchange(account)==='binance'?(account.environment??(account.testnet?'testnet':'mainnet')):bybitEnvironment(account);}
export function journalSupported(account){return String(account?.exchange??'').toLowerCase()==='binance'||/^bybit(?:demo|inverse)?$/.test(String(account?.exchange??'').toLowerCase());}
export async function discoverJournalConnections(accounts){
 const found=await discoverBybitConnections((accounts??[]).filter(a=>String(a?.exchange).toLowerCase()!=='bybitspot'));
 for(const a of Array.isArray(accounts)?accounts:[]){if(String(a?.exchange).toLowerCase()!=='binance'||a.active===false||!a.apiKey||!a.apiSecret)continue;const environment=a.testnet?'testnet':'mainnet';found.push({id:await fingerprint('binance|'+environment+'|'+a.apiKey),name:String(a.name??'Binance account').slice(0,60),exchange:'binance',environment,source:'saved',readOnly:false,pinned:!!a.pinned});}
 return found.sort((a,b)=>Number(b.pinned)-Number(a.pinned));
}
