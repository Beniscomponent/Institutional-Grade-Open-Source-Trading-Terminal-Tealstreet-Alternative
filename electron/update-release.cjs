'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {Readable,Transform} = require('node:stream');
const {pipeline} = require('node:stream/promises');

const releases = 'https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases';
const publicKey = crypto.createPublicKey({
  format:'der',type:'spki',key:Buffer.from('MCowBQYDK2VwAyEAvMPVjjQb28JNGoQlZkkZ8fvHpLSgF1ILFZveNumQ0eU=','base64')
});
const targets = ['Windows-x64.exe','macOS-arm64.dmg','macOS-x64.dmg','Linux-x64.deb','Linux-x64.AppImage'];
const files = targets.map(target=>'Schizo-Terminal-Local-'+target);
const maxSize = 512 * 1024 * 1024;
function packageFor(platform,arch,appImage) {
  if (platform==='win32' && arch==='x64') return files[0];
  if (platform==='darwin' && ['x64','arm64'].includes(arch)) return files[arch==='arm64'?1:2];
  if (platform==='linux' && arch==='x64') return files[appImage?4:3];
  return null;
}
function versionParts(value) {
  if (typeof value!=='string'||!/^(?:0|[1-9]\d{0,7})(?:\.(?:0|[1-9]\d{0,7})){2}$/.test(value)) throw Error('Invalid version');
  return value.split('.').map(Number);
}
function isNewer(version,current) {
  const a=versionParts(version),b=versionParts(current);
  for(let i=0;i<3;i++) if(a[i]!==b[i]) return a[i]>b[i];
  return false;
}
// Treat the update host as untrusted. No URL or command line comes from release metadata.
function parseRelease(envelope,target,key=publicKey) {
  const {payload,signature}=JSON.parse(envelope);
  if(typeof payload!=='string'||typeof signature!=='string'||!crypto.verify(null,Buffer.from(payload),key,Buffer.from(signature,'base64'))) throw Error('Invalid update signature');
  const release=JSON.parse(payload);
  versionParts(release.version);
  if(release.product!=='pro.schizo.terminal.local'||release.schema!==1||!files.includes(target)) throw Error('Incompatible update');
  const sha256=release.files?.[target];
  if(typeof sha256!=='string'||!/^([a-f0-9]{64})$/.test(sha256)) throw Error('Missing installer digest');
  return {version:release.version,file:target,sha256};
}
async function request(url,signal,get=fetch) {
  for(let redirects=0;redirects<=5;redirects++){
    const parsed=new URL(url);
    if(parsed.protocol!=='https:'||parsed.port||parsed.username||parsed.password||
       !['github.com','release-assets.githubusercontent.com','objects.githubusercontent.com'].includes(parsed.hostname)) throw Error('Unexpected update host');
    const response=await get(parsed,{signal,redirect:'manual',cache:'no-store',credentials:'omit'});
    if(response.status===200 && response.body) return response;
    await response.body?.cancel();
    const location=response.headers.get('location');
    if(![301,302,303,307,308].includes(response.status)||!location) throw Error('Update unavailable');
    url=new URL(location,parsed);
  }
  throw Error('Too many redirects');
}
async function latest(target,get=fetch,key=publicKey) {
  const response=await request(releases+'/latest/download/schizo-update.json',AbortSignal.timeout(20000),get);
  const chunks=[];let size=0;
  for await (const chunk of response.body) {
    if((size+=chunk.length)>16384) throw Error('Oversized manifest');
    chunks.push(chunk);
  }
  return parseRelease(Buffer.concat(chunks).toString('utf8'),target,key);
}
function validateTarget(release) {
  versionParts(release.version);
  if(!files.includes(release.file)) throw Error('Unknown installer');
}
async function verifyFile(file,release) {
  validateTarget(release);
  const stat=await fs.promises.lstat(file);
  if (!stat.isFile()||stat.size>maxSize||stat.size===0) throw Error('Invalid installer');
  const hash=crypto.createHash('sha256');
  for await (const data of fs.createReadStream(file)) hash.update(data);
  if(hash.digest('hex')!==release.sha256) throw Error('Installer checksum mismatch');
}
async function download(release,folder,onProgress,signal,get=fetch) {
  validateTarget(release);
  const url=releases+'/download/v'+release.version+'/'+release.file;
  const response=await request(url,AbortSignal.any([signal,AbortSignal.timeout(15*60*1000)]),get);
  const total=Number(response.headers.get('content-length'))||0;
  if(total>maxSize){await response.body.cancel();throw Error('Installer too large');}
  const file=path.join(folder,release.file);
  const hash=crypto.createHash('sha256');let size=0,percent=0;
  const guard=new Transform({transform(chunk,encoding,done){
    size+=chunk.length;
    if(size>maxSize)return done(Error('Installer too large'));
    hash.update(chunk);
    const next=total?Math.min(99,Math.floor(size/total*100)):0;
    if(next>percent){percent=next;onProgress(percent);}
    done(null,chunk);
  }});
  const handle=await fs.promises.open(file,'wx',0o600);
  try{
    await pipeline(Readable.fromWeb(response.body),guard,handle.createWriteStream(),{signal});
    if(!size||(total&&size!==total)||hash.digest('hex')!==release.sha256) throw Error('Installer checksum mismatch');
    return file;
  }catch(error){
    await handle.close().catch(()=>{});
    await fs.promises.unlink(file).catch(()=>{});
    throw error;
  }
}
module.exports={releases,files,publicKey,packageFor,isNewer,parseRelease,latest,download,verifyFile};
