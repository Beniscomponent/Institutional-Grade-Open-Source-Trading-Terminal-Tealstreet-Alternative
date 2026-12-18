import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {patchWorkspaceFollowups} from '../lib/workspace-followups.mjs';

test('workspace placement and splitting follow the measured grid at desktop and narrow widths',async()=>{
 const {workspaceGridCheck}=await import('../lib/workspace-followups.mjs');
 for(const filename of ['09fi8b47cjm_-.js','0nc6sq6y1nyhe.js']){
  const source=patchWorkspaceFollowups(await fs.readFile(new URL('../public/_next/static/immutable/chunks/'+filename,import.meta.url),'utf8'),filename);
  if(filename.startsWith('09fi'))assert.ok(source.includes('breakpoints:{lg:999,md:0},cols:{lg:36,md:20}'));
  assert.equal(source.split(workspaceGridCheck()+'?').length-1,3);
 }
 for(const offsetWidth of [740,990,999,1000,1024,1280,1490,1600,1850]){
  const globals={document:{querySelector:()=>({offsetWidth})},window:{innerWidth:offsetWidth+24}};
  assert.equal(vm.runInNewContext(workspaceGridCheck(),globals),offsetWidth>=1000);
 }
});
