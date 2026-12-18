// Run on the maintainer machine after all package jobs pass. Only publish the returned JSON.
import {createPrivateKey,sign} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import release from '../electron/update-release.cjs';

export function signUpdate(version,sums,key,publicKey=release.publicKey){
  const files={};
  for(const line of sums.trim().split(/\r?\n/)){
    const match=/^([0-9a-f]{64})  (.+)$/.exec(line);
    if(!match||!release.files.includes(match[2])||Object.hasOwn(files,match[2]))throw Error('Unexpected checksum entry');
    files[match[2]]=match[1];
  }
  const payload=JSON.stringify({schema:1,product:'pro.schizo.terminal.local',version,files});
  const envelope=JSON.stringify({payload,signature:sign(null,Buffer.from(payload),key).toString('base64')});
  for(const file of release.files) release.parseRelease(envelope,file,publicKey);
  return envelope+'\n';
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {version}=JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));
  const key=createPrivateKey(readFileSync(0));
  const signed=signUpdate(version,readFileSync(process.argv[2],'utf8'),key);
  writeFileSync(path.join(path.dirname(process.argv[2]),'schizo-update.json'),signed,{flag:'wx'});
}
