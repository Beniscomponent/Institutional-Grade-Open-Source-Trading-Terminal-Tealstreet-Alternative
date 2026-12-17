import path from 'node:path';

const excludedAssets = /^(?:assets\/community\.html|public\/community-[\w-]+\.(?:mjs|css)|lib\/community-(?:credentials|proxy)\.mjs|tests\/(?:chat-notifications|community-credentials|community-proxy)\.test\.mjs|archive\/chat-notifications-2026-10-27\/[\w.-]+)$/;

export const isLocalChatAsset = relative => excludedAssets.test(relative);

const edits = {
  '1giv5g_07kp1s.js': [
    [',(0,n.jsx)(r_.ChatLiveWorker,{})', ''],
    [',!u&&(0,n.jsx)(r.Suspense,{fallback:null,children:(0,n.jsx)(i2,{})})', ''],
    [',i2=(0,o.default)(()=>e.A(107899),{loadableGenerated:{modules:[679654]},ssr:!1})', ''],
  ],
  '09fi8b47cjm_-.js': [
    ['chat:r,bots:', 'chat:true,bots:'],
    ['af=t4("ChatModule",()=>e.A(449051).then(e=>t1(e.ChatModule)))', 'af=()=>null'],
  ],
  '339i44f20o250.js': [
    ['new Set(["economicEvents","orderbookClassic","depthChartClassic","tpsChart","aiOrders"])',
      'new Set(["economicEvents","orderbookClassic","depthChartClassic","tpsChart","aiOrders","chat"])'],
  ],
};

export function removeLocalChat(source, filename) {
  for (const [anchor, replacement] of edits[path.basename(filename)] ?? []) {
    if (source.split(anchor).length !== 2) throw new Error('Local chat removal anchor changed in ' + filename);
    source = source.replace(anchor, replacement);
  }
  return source;
}
