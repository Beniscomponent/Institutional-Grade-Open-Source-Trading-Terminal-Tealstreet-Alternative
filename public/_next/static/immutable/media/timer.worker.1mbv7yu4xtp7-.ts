/**
 * Timer Worker
 *
 * Provides unthrottled timer ticks for the main thread.
 * Unlike setTimeout on the main thread, Web Worker timers are NOT throttled
 * when the browser tab is in the background or alt-tabbed.
 *
 * This is useful for:
 * - Updating document.title with live prices (visible even when alt-tabbed)
 * - Any time-sensitive updates that should continue in background tabs
 */

export type TimerWorkerMessageToWorker =
  | { type: 'start'; intervalMs: number }
  | { type: 'stop' }
  | { type: 'set-interval'; intervalMs: number };

export type TimerWorkerMessageFromWorker = { type: 'tick'; timestamp: number };

let timerId: ReturnType<typeof setTimeout> | null = null;
let currentInterval = 1000;

const tick = () => {
  const message: TimerWorkerMessageFromWorker = {
    type: 'tick',
    timestamp: Date.now(),
  };
  postMessage(message);

  // Schedule next tick
  timerId = setTimeout(tick, currentInterval);
};

const start = (intervalMs: number) => {
  stop();
  currentInterval = intervalMs;
  tick();
};

const stop = () => {
  if (timerId !== null) {
    clearTimeout(timerId);
    timerId = null;
  }
};

self.addEventListener('message', (event: MessageEvent<TimerWorkerMessageToWorker>) => {
  const message = event.data;
  if (!message) return;

  switch (message.type) {
    case 'start':
      start(message.intervalMs);
      break;
    case 'stop':
      stop();
      break;
    case 'set-interval':
      currentInterval = message.intervalMs;
      break;
    default:
      break;
  }
});

// Export empty object for module compatibility
const _workerExport = {};
export default _workerExport;
