// Compose locally. The user reviews and sends through their own email client.
export function supportReportDraft(report){
 const safe=value=>String(value??'').replace(/\r/g,''),subject='Schizo issue: '+safe(report.summary).replace(/\n/g,' ').slice(0,160);
 const body=[report.description,'Expected behavior:',report.expectedBehavior,'Steps to reproduce:',report.stepsToReproduce,'Frequency: '+report.frequency,'Follow-up welcome: '+(report.contactConsent?'yes':'no'),'Reference: '+report.reportId,'Page: '+report.page,'Attachments, if selected, are included in the downloadable email report.'].map(safe).join('\n\n');
 const encode=value=>btoa(Array.from(new TextEncoder().encode(value),byte=>String.fromCharCode(byte)).join(''));
 const boundary='schizo-report-'+String(report.reportId).replace(/[^a-z0-9-]/gi,''),wrap=value=>value.match(/.{1,76}/g)?.join('\r\n')??'';
 const headers=['To: support@schizo.pro','Subject: =?UTF-8?B?'+encode(subject)+'?=','X-Unsent: 1','MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+boundary+'"'];
 const parts=['--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',wrap(encode(body))];
 for(const attachment of report.attachments??[]){if(!/^[a-zA-Z0-9+/=\r\n]+$/.test(attachment.base64)||!['image/png','image/jpeg','image/webp','application/zip'].includes(attachment.type))continue;const name=String(attachment.name).replace(/[^a-z0-9_.-]/gi,'_');parts.push('--'+boundary,'Content-Type: '+attachment.type,'Content-Disposition: attachment; filename="'+name+'"','Content-Transfer-Encoding: base64','',wrap(attachment.base64.replace(/\s/g,'')));}
 parts.push('--'+boundary+'--','');
 return {mailto:'mailto:support@schizo.pro?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body.length>1300?body.slice(0,1100)+'\n\nPlease attach the downloaded email report for the complete description and attachments.':body),eml:headers.join('\r\n')+'\r\n\r\n'+parts.join('\r\n')};
}
