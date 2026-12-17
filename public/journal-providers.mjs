import {bybitReader} from './journal-bybit.mjs';
import {binanceReader} from './journal-binance.mjs';
import {journalExchange} from './journal-connections.mjs';
export const journalProviderName=connection=>journalExchange(connection)==='binance'?'Binance':'Bybit';
export const journalReader=(connection,options)=>journalExchange(connection)==='binance'?binanceReader(connection,options):bybitReader(connection,options);
