import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';

export async function openStore(directory){
 await fs.mkdir(directory,{recursive:true,mode:0o700});
 const keyPath=path.join(directory,'machine-key');
 const protect=(bytes,decrypt=false)=>{
  if(process.platform!=='win32')return bytes;
  const op=decrypt?'Unprotect':'Protect';
  const script=`Add-Type -AssemblyName System.Security; $v=[Convert]::FromBase64String([Console]::In.ReadToEnd()); $r=[System.Security.Cryptography.ProtectedData]::${op}($v,$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.Write([Convert]::ToBase64String($r))`;
  const result=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],{input:bytes.toString('base64'),encoding:'utf8',windowsHide:true});
  if(result.status!==0)throw new Error('Windows user-bound storage protection failed');
  return Buffer.from(result.stdout.trim(),'base64');
 };
 let key;
 try{key=protect(await fs.readFile(keyPath),true);}catch(error){if(error.code!=='ENOENT')throw error;key=crypto.randomBytes(32);await fs.writeFile(keyPath,protect(key),{mode:0o600,flag:'wx'});}
 if(key.length!==32)throw new Error('Invalid local storage key');
 const file=path.join(directory,'state.enc');
 let value={user:{sub:'local|'+crypto.randomUUID(),name:'Local User',nickname:'Local',email:'local@localhost'},settings:{},collections:{},aliases:{},aliasRevision:0,vault:{metadata:{revision:0,schemaVersion:null,kdfSalt:null,verifier:null},data:null,corrupt:false}};
 try{const data=await fs.readFile(file);const cipher=crypto.createDecipheriv('aes-256-gcm',key,data.subarray(0,12));cipher.setAuthTag(data.subarray(12,28));value=JSON.parse(Buffer.concat([cipher.update(data.subarray(28)),cipher.final()]).toString('utf8'));}catch(error){if(error.code!=='ENOENT')throw new Error('Cannot decrypt local state; original encrypted file was preserved');}
 let queue=Promise.resolve();
 const save=()=>{queue=queue.catch(()=>{}).then(async()=>{const iv=crypto.randomBytes(12);const cipher=crypto.createCipheriv('aes-256-gcm',key,iv);const payload=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);await fs.writeFile(file+'.tmp',Buffer.concat([iv,cipher.getAuthTag(),payload]),{mode:0o600});await fs.rename(file+'.tmp',file);});return queue;};
 await save();
 return {get data(){return value;},save,key};
}
