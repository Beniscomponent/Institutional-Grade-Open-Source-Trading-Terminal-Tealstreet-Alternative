import { INITIAL_LOADED_NEWS_LIMIT } from '@schizoterminal/utils/src/config/newsTradingConfig';
import { createMessageHandler } from '@schizoterminal/worker-base/src/createMessageHandler';
import { ArkhamIntelligenceItem } from './ArkhamIntelligenceItem';

const ctx: Worker & { location: { origin: string } } = self as any;

const POLL_INTERVAL_MS = 60_000;

let data: ArkhamIntelligenceItem[] = [];

// Correctness backstop only — the API query already orders by created_at desc.
export const sortMessages = (data: ArkhamIntelligenceItem[]) => {
  return data
    .slice()
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, INITIAL_LOADED_NEWS_LIMIT);
};

const fetchData = async () => {
  try {
    const response = await fetch(`${ctx.location.origin}/api/arkham`, {
      cache: 'no-store',
      credentials: 'same-origin',
    });
    if (!response.ok) return;

    const responseData: unknown = await response.json();
    if (!Array.isArray(responseData)) return;

    data = sortMessages(responseData as ArkhamIntelligenceItem[]);
    ctx.postMessage({ op: 'update', data });
  } catch {
    // A transient API/network failure must not clear the last good feed.
  }
};

const poll = () => {
  setTimeout(async () => {
    await fetchData();
    poll();
  }, POLL_INTERVAL_MS);
};

let initialized = false;

createMessageHandler({
  init: () => {
    // Guard against a duplicate `init` doubling the poll loop.
    if (initialized) return;
    initialized = true;

    (async function () {
      await fetchData();
      poll();
    })();
  },
});

export default null;
