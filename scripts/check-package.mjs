// Run the same account and workspace checks using the packaged Electron executable.
import {spawnSync} from 'node:child_process';
import {accessSync, existsSync, readFileSync, readdirSync} from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const product='Schizo Terminal Local';
const folder=path.resolve(process.argv[2]);
let executable,resources;
switch(process.platform){
 case 'darwin':
  executable=path.join(folder,'Contents','MacOS',product);
  resources=path.join(folder,'Contents','Resources');
  break;
 case 'win32':
  executable=path.join(folder,product+'.exe');
  resources=path.join(folder,'resources');
  break;
 case 'linux':
  executable=path.join(folder,'schizo-terminal-local');
  resources=path.join(folder,'resources');
  break;
 default: throw Error('Unsupported desktop platform');
}
const root=path.join(resources,'app');
accessSync(executable);
const pkg=JSON.parse(readFileSync(path.join(root,'package.json')));
const source=JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));
assert.equal(pkg.version,source.version);
assert.equal(pkg.main,'electron/main.cjs');
for(const file of [pkg.main,'server.mjs','assets/auth.html','assets/trade.html','public/static/charting_library/sameorigin.html','public/market-classes.mjs','LICENSE','THIRD-PARTY.md'])accessSync(path.join(root,file));
// Check the links shipped with the package. The published 0.6.4 builds link to root-level notices.
const notices=readFileSync(path.join(root,'THIRD-PARTY.md'),'utf8');
for(const name of ['MONACO-LICENSE.txt','MONACO-NOTICES.txt']){
 const file=pkg.version==='0.6.4' && notices.includes(']('+name+')') ? name : 'licenses/'+name;
 assert.ok(notices.includes(']('+file+')'),'Missing link to '+file);
 const original=readFileSync(new URL('../licenses/'+name,import.meta.url));
 assert.ok(readFileSync(path.join(root,file)).equals(original),'Changed license text in '+file);
}
for(const file of ['.env','developer.config.json','node_modules/electron-builder','public/community-chat.mjs','release-check.cjs','data','machine-key','state.enc'])assert.equal(existsSync(path.join(root,file)),false,file);
assert.ok(!readdirSync(root).some(file=>file.endsWith('.log')));
const script=fileURLToPath(new URL('./check-local-edition.mjs',import.meta.url));
const result=spawnSync(executable,[script],{cwd:root,windowsHide:true,encoding:'utf8',timeout:90000,
 env:{...process.env,ELECTRON_RUN_AS_NODE:'1',SCHIZO_TEST_RUNTIME:root}});
console.log(result.stdout);
if(result.stderr)console.error(result.stderr);
if(result.error)throw result.error;
assert.equal(result.status,0);
assert.match(result.stdout,/encrypted persistence passed/);
console.log('Packaged app passed on',process.platform,process.arch,pkg.version);
