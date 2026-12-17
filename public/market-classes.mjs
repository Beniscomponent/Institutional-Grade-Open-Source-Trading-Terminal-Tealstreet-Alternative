// Some venue catalogues don't expose an asset-class field. Classify known
// instruments by venue and exact ticker. Unknown instruments stay unlabelled.
const catalogues = {
  xyz: {
    Stock: 'AAPL AAOI AMD AMAT AMZN ASML BABA BMNR COIN CRCL CRWD CRWV CVX CXMT GEV GIGADEV GLW GOOGL HOOD HYUNDAI ICE INTC IREN JIO LRCX META MRNA MRVL MSFT MSTR MU NET NFLX NVDA ORCL PLTR QCOM RDDT RELIANCE RIVN SAMSUNG SHAZ SHEIN SKHY SKHYNIX SNDK TSM TSLA TWST UMC UNITREE USAR WDC',
    ETF: 'EWJ EWY EWT KORU KSTR LYTE MAGS NCLD SNXX SOXL TLT URNM XBI',
    Index: 'SP500 XYZ100 NIFTY JP225 KR200 VIX',
    Commodity: 'BRENTOIL CL COPPER DIESEL GOLD NATGAS PALLADIUM PLATINUM SILVER WTIOIL',
    FX: 'EUR GBP JPY EURUSD GBPUSD USDJPY',
  },
  lighter: {
    Stock: 'AAOI AAPL AMD AMZN ARM ASELS ASML AVGO BABA BB BE BMNR COIN CRCL CRWV CXMT DELL GEV GME GOOGL HOOD HYUNDAIUSD IBM INTC IREN KIOXIA LITE META MRNA MRVL MSFT MSTR MU NBIS NOW NVDA ORCL PLTR QCOM RKLB SAMSUNGUSD SHEIN SKHY SKHYNIXUSD SMIC SNDK SPCX STABLECOINX STRC TENCENT TSM TSLA TTWO UNITREE WDC XIAOMI',
    ETF: 'EWY IWM KORU QQQ SOXL SPY',
    Index: 'US100 US500 TUR30',
    Commodity: 'BRENTOIL NATGAS WTI XAG XAU XCU XPD XPT',
    FX: 'AUDUSD EURUSD GBPUSD NZDUSD USDCAD USDCHF USDJPY USDKRW',
    Crypto: '0G 1000BONK 1000FLOKI 1000NOT 1000PEPE 1000SHIB 2Z AAVE ADA AERO APEX APT ARB ARC ASTER AVAX AVNT AXS AZTEC BCH BERA BIO BNB BTC CRO CRV DASH DOGE DOT DRV DYDX EIGEN ENA ETH ETHFI FARTCOIN FF FIL FOLKS GMX GRAM GRASS HBAR HYPE ICP JTO JUP KAITO LDO LINEA LINK LIT LTC MEGA MET MNT MON MORPHO NEAR NMR ONDO OP PAXG PENDLE PENGU POL PRL PUMP PYTH QNT RAY RIVER ROBO S SEI SKR SKY SOL SPX STABLE STBL STRK SUI SYRUP TAO TIA TRUMP TRX UNI USELESS VARIATIONAL VIRTUAL VVV WEN WIF WLD WLFI XLM XMR XPL XRP ZEC ZK ZORA ZRO',
  },
  binance: {
    ETF: 'ARKK BITO EWJ EWT EWY EWW EWZ GDX IWM KORU KSTR LYTE MAGS NCLD QQQ QQQM SDOW SMH SNXX SOXL SOXX SPY SQQQ TBT TLT TQQQ TZA UVXY XBI XLE XLF XLK XLV',
  },
};
export const labels = Object.fromEntries(Object.entries(catalogues).map(([venue, groups]) => [venue,
  Object.fromEntries(Object.entries(groups).flatMap(([label, symbols]) => symbols.split(' ').map(symbol => [symbol, label]))),
]));

export function marketAssetClass(market, venue, known = labels) {
  if (!market) return '';
  const exchange = String(venue ?? '').toLowerCase();
  const info = market.info ?? {};
  const base = String(market.base ?? '').toUpperCase();
  const lookup = (catalogue, symbol) => Object.hasOwn(catalogue, symbol) ? catalogue[symbol] : '';
  if (exchange.startsWith('bybit')) {
    const types = {'': 'Crypto', crypto: 'Crypto', innovation: 'Crypto', stock: 'Stock', xstocks: 'Stock', etf: 'ETF', commodity: 'Commodity', forex: 'FX', index: 'Index'};
    if (typeof info.symbolType === 'string') return lookup(types, info.symbolType.trim().toLowerCase());
    if (market.isInverse) return 'Crypto';
    return '';
  }
  if (exchange.startsWith('binance')) {
    const type = String(info.underlyingType ?? '').toUpperCase();
    if (type === 'EQUITY') return lookup(known.binance, base) || 'Stock';
    const types = {COIN: 'Crypto', ETF: 'ETF', COMMODITY: 'Commodity', INDEX: 'Index', FOREX: 'FX', FX: 'FX'};
    return lookup(types, type);
  }
  if (exchange.startsWith('hyperliquid')) {
    const dex = String(info.hip3Dex || String(market.id ?? '').split(':', 1)[0] || '').toLowerCase();
    if (dex === 'xyz') return lookup(known.xyz, base);
    if (!info.hip3Dex && !String(market.id ?? '').includes(':') && !market.isSpot && exchange === 'hyperliquid') return 'Crypto';
    return '';
  }
  if (exchange.startsWith('lighter') && !market.isSpot) return lookup(known.lighter, base);
  return '';
}
