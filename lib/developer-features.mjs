import {createHash} from 'node:crypto';

// Cosmetic development features require an explicitly configured, verified identity.
// The private configuration is never copied into a release or sent to the browser.
export function developerFeatures(configuration,identity){
 const owner=configuration?.owner;
 const matched=typeof owner?.issuer==='string'&&owner.issuer.length>0&&typeof owner?.subject==='string'&&owner.subject.length>0&&identity?.issuer===owner.issuer&&identity?.subject===owner.subject;
 const bybitAlias=!!matched&&configuration.bybitDemoChartLabel===true;
 return {bybitDemoChartLabel:bybitAlias,bybitDemoPnlLabel:bybitAlias,bybitDemoMarketLabel:bybitAlias,unfinishedExchangePreview:!!matched||ownsExchangePreview(identity)};
}

export function chartVenueLabel(exchange,features){
 return exchange==='bybitdemo'&&features?.bybitDemoChartLabel===true?'BYBIT':String(exchange??'').toLocaleUpperCase();
}

// Existing authenticated profile fingerprint; contains no email, subject or key.
// This grants only a disabled catalogue preview, never access to an integration.
const exchangePreviewOwner='a07c1f9d76f4679bfce2ee66cbe3766af5ec3658abfacb880e859fc3820d60ed';
export function ownsExchangePreview(identity){
 if(typeof identity?.issuer!=='string'||!identity.issuer||typeof identity?.subject!=='string'||!identity.subject)return false;
 return createHash('sha256').update(identity.issuer+'\0'+identity.subject).digest('hex')===exchangePreviewOwner;
}
