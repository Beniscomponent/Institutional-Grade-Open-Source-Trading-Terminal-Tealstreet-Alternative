const TTL=1800000,DAY=86400000;
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const clean=s=>String(s).replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
const major=/Consumer Price Index|Producer Price Index|Employment Situation|Job Openings and Labor Turnover Survey|Employment Cost Index|Productivity and Costs|Gross Domestic Product|Personal Income and Outlays|International Trade in Goods and Services/i;
export function easternTime(year,month,day,hour,minute){
 const target=Date.UTC(year,month-1,day,hour,minute),formatter=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});let result=target;
 for(let i=0;i<3;i++){const p=Object.fromEntries(formatter.formatToParts(result).map(p=>[p.type,p.value])),seen=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute);result+=target-seen;}return new Date(result).toISOString();
}
const event=(agency,title,startsAt,sourceUrl)=>({id:agency+':'+startsAt+':'+title.replace(/[^a-z0-9]/gi,'').slice(0,100),title,country:'US',agency,category:/Price|Cost|Income and Outlays/i.test(title)?'Inflation':/Employment|Labor|Productivity/.test(title)?'Employment':'Growth',importance:/Consumer Price Index|Employment Situation|Gross Domestic Product|Personal Income and Outlays/.test(title)?3:2,startsAt,datePrecision:'time',status:'scheduled',sourceUrl,calendarOnly:true});
export function parseBlsCalendar(html,url){
 const rows=[];
 for(const match of String(html).matchAll(/<tr\b[^>]*class="release-list-[^"]*"[^>]*>([\s\S]*?)<\/tr>/gi)){
  const values=[...match[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>clean(m[1]));if(values.length!==3||!major.test(values[2]))continue;
  const date=values[0].match(/([A-Za-z]+) (\d{1,2}), (\d{4})/),time=values[1].match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);if(!date||!time)continue;
  const month=months.indexOf(date[1])+1;if(!month)continue;const hour=Number(time[1])%12+(time[3].toUpperCase()==='PM'?12:0);
  rows.push(event('BLS',values[2],easternTime(+date[3],month,+date[2],hour,+time[2]),url));
 }if(!rows.length)throw Error('BLS calendar format is unavailable');return rows;
}
export function parseBeaCalendar(text,url){
 const unfolded=String(text).replace(/\r?\n[ \t]/g,''),rows=[];
 for(const match of unfolded.matchAll(/BEGIN:VEVENT\r?\n([\s\S]*?)END:VEVENT/g)){
  const summary=match[1].match(/^SUMMARY:(.*)$/m)?.[1]?.trim().replace(/\\n/g,' ').replace(/\\([,;\\])/g,'$1'),date=match[1].match(/^DTSTART[^:]*:(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z\r?$/m);
  if(!summary||!date||!major.test(summary))continue;const startsAt=new Date(Date.UTC(+date[1],+date[2]-1,+date[3],+date[4],+date[5],+date[6])).toISOString();rows.push(event('BEA',clean(summary),startsAt,url));
 }if(!rows.length)throw Error('BEA calendar format is unavailable');return rows;
}
export const FOREX_FACTORY_CALENDAR='https://nfs.faireconomy.media/ff_calendar_thisweek.json';
export function parseForexFactoryCalendar(text,url='https://www.forexfactory.com/calendar'){
 const data=JSON.parse(text);if(!Array.isArray(data)||data.length>2000)throw Error('Invalid weekly calendar');
 return data.flatMap(row=>{if(!row||typeof row.title!=='string'||!row.title.trim()||typeof row.country!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(row.date??'')||!Number.isFinite(Date.parse(row.date)))return[];const startsAt=new Date(row.date).toISOString(),title=clean(row.title).slice(0,240),holiday=row.impact==='Holiday';return[{id:'ff:'+row.country+':'+startsAt+':'+title,title,country:row.country.slice(0,6),agency:'Forex Factory',category:holiday?'Holiday':'Economic release',importance:({High:3,Medium:2,Low:1,Holiday:0})[row.impact]??1,startsAt,datePrecision:holiday?'date':'time',status:'scheduled',sourceUrl:url,calendarOnly:true,forecast:typeof row.forecast==='string'?row.forecast.slice(0,80):undefined,previous:typeof row.previous==='string'?row.previous.slice(0,80):undefined}];});
}
export function marketEventPassed(event,now){
 const time=Date.parse(event.startsAt);if(!Number.isFinite(time))return false;if(event.datePrecision==='time')return time<now;
 const key=value=>{const d=new Date(value);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();};return key(time)<key(now);
}
export function marketEventVisible(event,now){
 const time=Date.parse(event.startsAt);if(!Number.isFinite(time))return false;
 const midnight=new Date(now);midnight.setHours(0,0,0,0);
 return time>=midnight.getTime();
}
const metrics={
 'cpi m/m':['cpi','monthly'],'cpi y/y':['cpi','yearly'],'core cpi m/m':['cpi','core'],'core cpi y/y':['cpi','coreYearly'],
 'non-farm employment change':['empsit','payroll'],'unemployment rate':['empsit','unemployment'],'average hourly earnings m/m':['empsit','earnings']
};
function releaseMetric(event){
 if(event.agency==='BLS'&&/^Consumer Price Index\b/i.test(event.title))return ['cpi','monthly'];
 if(event.agency==='BLS'&&/^Employment Situation\b/i.test(event.title))return ['empsit','payroll'];
 return event.country==='USD'&&Object.hasOwn(metrics,event.title.toLowerCase())?metrics[event.title.toLowerCase()]:null;
}
function comparableReleaseValue(value,expectedUnit){
 if(typeof value!=='string')return NaN;
 const match=value.trim().replace(/^−/,'-').match(/^([+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*([%KMBT]?)$/i);
 if(!match||(match[2]==='%')!==(expectedUnit==='%'))return NaN;
 const exponent=({K:3,M:6,B:9,T:12})[match[2].toUpperCase()]??0;
 return Number(match[1].replaceAll(',','')+'e'+exponent);
}

export function marketEventForecastOutcome(field,actual,forecast){
 // Use each supported print's Forex Factory direction. A lower jobless rate is a beat.
 if(!['monthly','yearly','core','coreYearly','payroll','unemployment','earnings'].includes(field))return;
 const unit=field==='payroll'?'count':'%';
 const reported=comparableReleaseValue(actual,unit),expected=comparableReleaseValue(forecast,unit);
 if(!Number.isFinite(reported)||!Number.isFinite(expected))return;
 if(reported===expected)return 'inline';
 return (reported>expected)!==(field==='unemployment')?'beat':'miss';
}
export function parseBlsActual(html,kind){
 const text=clean(String(html).replace(/&#8722;|&minus;/g,'-'));
 const stamp=text.match(/embargoed until.{0,130}?(\d{1,2}):(\d{2})\s*([ap])\.m\.\s*\(ET\)\s*\w+,\s*(\w+)\s+(\d{1,2}),\s*(\d{4})/i);
 const month=months.indexOf(stamp?.[4])+1;if(!month)return null;
 const startsAt=easternTime(+stamp[6],month,+stamp[5],(+stamp[1]%12)+(stamp[3].toLowerCase()==='p'?12:0),+stamp[2]);
 const pct=(regex)=>{const hit=text.match(regex);return hit?(hit[0].includes('unchanged')?'0.0':(/decreased|fell|edged down|declined/.test(hit[0])?'-':'')+hit[1])+'%':undefined;};
 if(kind==='cpi')return {startsAt,values:{
  monthly:pct(/Consumer Price Index for All Urban Consumers \(CPI-U\) (?:increased|rose|decreased|fell) (\d+\.\d+) percent on a seasonally adjusted basis|Consumer Price Index for All Urban Consumers \(CPI-U\) was unchanged on a seasonally adjusted basis/i),
  yearly:pct(/Over the last 12 months, the all items index (?:increased|rose|decreased|fell) (\d+\.\d+) percent/i),
  core:pct(/The index for all items less food and energy (?:increased|rose|decreased|fell) (\d+\.\d+) percent in [A-Z][a-z]+|The index for all items less food and energy was unchanged in [A-Z][a-z]+/i),
  coreYearly:pct(/(?:The )?all items less food and energy index (?:increased|rose|decreased|fell) (\d+\.\d+) percent over the (?:year|last 12 months)/i)
 }};
 const payroll=text.match(/nonfarm payroll employment \(([+-]?[\d,]+)\)|total nonfarm payroll employment (?:increased|rose|decreased|fell) by ([\d,]+)|total nonfarm payroll employment changed little in \w+ \(([+-]?[\d,]+)\)/i);
 const raw=payroll?.slice(1).find(Boolean),signed=raw&&(/decreased|fell/i.test(payroll[0])?'-':'')+raw;
 const unemployment=text.match(/unemployment rate\s*(?:\(|,? at |(?:edged up|edged down|increased|decreased|was unchanged)\s+(?:to|at)\s+)(\d+\.\d+) percent/i)?.[1];
 return {startsAt,values:{payroll:signed?Number(signed.replaceAll(',',''))/1000+'K':undefined,unemployment:unemployment?unemployment+'%':undefined,earnings:pct(/average hourly earnings for all employees on private nonfarm payrolls (?:edged up|edged down|rose|fell|increased|decreased) by [^.;]{1,30}, or (\d+\.\d+) percent/i)}};
}
export function createMarketEventsService({fetchImpl=fetch,now=Date.now}={}){
 let cache=null,pending=null,retryAt=0;
 const actuals=new Map();
 function currentRelease(kind){
  const prior=actuals.get(kind);if(prior&&now()<prior.next)return prior.request;
  const url='https://www.bls.gov/news.release/'+kind+'.nr0.htm';
  const request=(async()=>{try{
   const response=await fetchImpl(url,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(4500)});
   const html=response.ok?await response.text():'';
   const parsed=html.length<2000000?parseBlsActual(html,kind):null;
   if(parsed)return {...parsed,url};
  }catch{}return prior?await prior.request:null;})();
  actuals.set(kind,{next:now()+45000,request});return request;
 }
 async function refresh(){
  const year=new Date(now()).getUTCFullYear(),urls=[['ff',FOREX_FACTORY_CALENDAR],['bls','https://www.bls.gov/schedule/'+year+'/'],['bea','https://www.bea.gov/news/schedule/ics/online-calendar-subscription.ics'],...(new Date(now()).getUTCMonth()>=9?[['bls','https://www.bls.gov/schedule/'+(year+1)+'/']]:[])];
  const results=await Promise.allSettled(urls.map(async([type,url])=>{const response=await fetchImpl(url,{redirect:'error',credentials:'omit',headers:{Accept:type==='ff'?'application/json':type==='bls'?'text/html':'text/calendar'},signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Calendar source unavailable');const text=await response.text();if(text.length>2000000)throw Error('Calendar response exceeds limit');return (type==='ff'?parseForexFactoryCalendar:type==='bls'?parseBlsCalendar:parseBeaCalendar)(text,type==='ff'?'https://www.forexfactory.com/calendar':url);}));
  const ff=results[0].status==='fulfilled'?results[0].value:[],weekStart=ff.length?Math.min(...ff.map(e=>Date.parse(e.startsAt))):-Infinity,weekEnd=ff.length?Math.max(...ff.map(e=>Date.parse(e.startsAt))):Infinity;
  const events=[...new Map(results.filter(r=>r.status==='fulfilled').flatMap(r=>r.value).filter(e=>!ff.length||e.agency==='Forex Factory'||Date.parse(e.startsAt)<weekStart||Date.parse(e.startsAt)>weekEnd).map(row=>[row.id,row])).values()].sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt));
  if(!events.length)throw Error('Official release calendars are temporarily unavailable');
  cache={events,generatedAt:new Date(now()).toISOString(),at:now(),partial:results.some(r=>r.status==='rejected'),hasForexFactory:ff.length>0};retryAt=now()+TTL;
 }
 return {async snapshot(limit=200){let stale=false;if(!cache||now()>=retryAt){if(!pending)pending=refresh().finally(()=>pending=null);try{await pending;}catch(error){retryAt=now()+60000;if(!cache)throw error;stale=true;}}
   stale=stale||now()-cache.at>=TTL;
   const time=now(),rows=cache.events.filter(e=>Date.parse(e.startsAt)>=time-2*DAY&&Date.parse(e.startsAt)<=time+180*DAY).slice(0,limit);
   const events=await Promise.all(rows.map(async event=>{
    const metric=releaseMetric(event);if(!metric)return event;
    const [kind,field]=metric,scheduled=Date.parse(event.startsAt);
    const result=scheduled<=time&&scheduled>=time-2*DAY?await currentRelease(kind):null;
    const actual=result?.startsAt===event.startsAt?result.values[field]:undefined;
    if(!actual)return {...event,actualSource:'BLS'};
    const actualOutcome=marketEventForecastOutcome(field,actual,event.forecast);
    return {...event,actualSource:'BLS',actual,actualOutcome,sourceUrl:result.url,status:'released'};
   }));
   return {providerConfigured:true,provider:cache.hasForexFactory?'Forex Factory · BLS / BEA schedules':'Official BLS / BEA calendars',calendarOnly:true,generatedAt:cache.generatedAt,events,stale,partial:cache.partial,...stale?{error:'Calendar refresh unavailable; showing the last verified schedule.'}:{}};},
  async handle(req,res,url,json){if(url.pathname!=='/api/market-events')return false;if(req.method!=='GET'){json(res,{error:'Method not allowed'},405);return true;}const limit=Number(url.searchParams.get('limit')??200);if(!Number.isInteger(limit)||limit<1||limit>200){json(res,{error:'Calendar limit must be between 1 and 200'},400);return true;}try{json(res,await this.snapshot(limit));}catch{json(res,{error:'Official release calendars are temporarily unavailable. Retry shortly.'},503);}return true;}
 };
}
