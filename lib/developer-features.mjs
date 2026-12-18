// Cosmetic development features require an explicitly configured, verified identity.
// The private configuration is never copied into a release or sent to the browser.
export function developerFeatures(configuration,identity){
 const owner=configuration?.owner;
 const matched=typeof owner?.issuer==='string'&&owner.issuer.length>0&&typeof owner?.subject==='string'&&owner.subject.length>0&&identity?.issuer===owner.issuer&&identity?.subject===owner.subject;
 const bybitAlias=!!matched&&configuration.bybitDemoChartLabel===true;
 return {bybitDemoChartLabel:bybitAlias,bybitDemoPnlLabel:bybitAlias,bybitDemoMarketLabel:bybitAlias};
}

export function chartVenueLabel(exchange,features){
 return exchange==='bybitdemo'&&features?.bybitDemoChartLabel===true?'BYBIT':String(exchange??'').toLocaleUpperCase();
}
