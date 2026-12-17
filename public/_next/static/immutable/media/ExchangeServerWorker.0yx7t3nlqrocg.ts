/**
 * ExchangeServerWorker — Dedicated WebWorker that owns a single shared
 * WebSocket connection to the exchange server. Multiple accounts are
 * multiplexed over the same WS via MessageChannel ports.
 *
 * ONE channel carries every account. The main thread hands each account a
 * facade with a `portId`, stamped onto every message it sends as `__portId`;
 * replies are addressed `{to: portId, payload}`. A message without `__portId`
 * is session-wide (`sync-time`, `__perf`, `__verbose`). This replaced a
 * transferred MessagePort per account, which a WebView cannot be given.
 *
 * Messages from ports (per-account):
 *   op: 'init'     -> register account, send { t: 'init', d: InitPayload } over WS
 *   op: 'dispose'  -> remove account, send { t: 'dispose', d: { accountName } } over WS
 *   op: 'sign-res' -> forward signing response: { t: 'sign-res', d: response }
 *   op: '__worker_ping__' -> answer main-thread worker heartbeat
 *   other ops      -> forward as { t: 'msg', d: { op, data, instanceId } }
 *
 * Messages from server (via ws.onmessage):
 *   t: 'sign-req' -> sign here, or hand to the facade for ws auth
 *   t: 'pong'     -> update last pong time, reconcile ALL accounts
 *   anything else -> forwarded verbatim as { frame: '<raw string>' }
 *
 * This host does NOT read data frames. Every inbound frame gets two string
 * checks — `sign-req` and `pong`, the only two it must act on — and anything
 * else is forwarded to the client as the ORIGINAL STRING via `{frame}`. The
 * client parses it once, reconstructs deltas with `hostedFrameClient` and
 * updates the store, which is where the store's only consumer already lives.
 *
 * So what stays here is: the socket, ping/pong and lifecycle, facade
 * registration, and remote signing (`signingHost`). That is a shape a WebView
 * can host, which a data pipeline is not — its bridge carries only strings.
 */

import '@schizoterminal/safe-cex/src/transport/registerSchizoTerminalTransport';
import { ReconnectingWebSocket } from '@schizoterminal/reconnecting-websocket/src/ReconnectingWebsocket';
import { setWsDiagnosticsEnabled } from '@schizoterminal/safe-cex/src/utils/wsDiagnostics';
import {
  adoptConnectingAuthMode,
  clearPrivateAuthUpgradeIfIdle,
  dropQueuedMessagesForAccount,
  enablePrivateSessionMode,
  flushPrivateSendQueue,
  initPayloadRequiresPrivateSession,
  isQueuedForPrivateSession,
  noteConnectingAuthMode,
  noteSocketClosed,
  pingAccountNames,
  queuePrivateWsMessage,
  requestPrivateAuthUpgrade,
  shouldQueueForPrivateSession,
} from './hostedAuthMode';
import { UNAUTHENTICATED_PUBLIC_BYBIT_ACCOUNT, UNAUTHENTICATED_PUBLIC_DISALLOWED_FIELDS } from './publicBybitAccount';
import {
  forgetSigningAccount,
  isSignRequestFrame,
  noteSignRequestReceived,
  registerSigningAccount,
  setSyncedClock,
  signRequest,
  takeSignRequestReceivedAt,
  warmSigningExchange,
} from './signingHost';

const ctx = self as any;

/** Pong is the one frame besides `sign-req` the host has to read: it carries the
 *  server's account list, which drives re-init reconciliation. Every frame the
 *  container emits is built `{t, d}` with `t` first, so a prefix test is exact. */
const PONG_FRAME_PREFIX = '{"t":"pong"';

/** Sent once on open by a server that parks sessions: carries this socket's resume id. */
const SESSION_FRAME_PREFIX = '{"t":"session"';

/**
 * The resume id of the socket that is (or was last) open. Presented on the next
 * connect, it hands this client back the accounts the server parked when the
 * link dropped, instead of rebuilding each one with ~9 signs over a thin link.
 * The server also checks the token's user, so the id alone takes nothing.
 */
let resumeId: string | null = null;

export function withResumeParams(url: string, previousResumeId: string | null): string {
  const resumable = appendQueryParam(url, 'resumable', '1');
  return previousResumeId ? appendQueryParam(resumable, 'resume', previousResumeId) : resumable;
}

/**
 * The echo control. The container sends this on the same 2s tick as its ping
 * probe, and the only thing that makes it a control is that it is answered from
 * THIS handler, synchronously, exactly where a `sign-req` is answered — no
 * await, no port hop, no work in between.
 *
 * The ping it rides beside is a protocol frame the browser's network stack
 * answers without entering JS, so the pair measures what a data frame costs to
 * deliver here and reply to, which is the one span neither the ping nor the
 * browser-side `sign-req` stamps cover.
 */
const ECHO_FRAME_PREFIX = '{"t":"echo"';

const PING_INTERVAL_MS = 5_000;
// Any inbound frame counts as life and the server echoes every 2s, so this much
// total silence is a dead socket, not TCP retransmit backoff on a bad link,
// which a 15s budget mistook for one. Kept under the server's 30s idle timeout.
const PONG_TIMEOUT_MS = 25_000;
const WATCHDOG_RECONNECT_JITTER_MS = 2_000;
// Browser suspension can pause worker timers long enough that the first
// foreground tick looks stale. Give the existing socket one fresh ping window
// before treating silence as a dead connection. Not tied to PONG_TIMEOUT_MS: a
// timer gap just under that would otherwise skip the grace and reconnect at once.
const HEARTBEAT_TIMER_STALL_MS = PING_INTERVAL_MS * 2;
// Spans one 10s connection attempt plus the first retry, so status does not
// flicker between "connecting" and "disconnected" during an outage. Also the
// auth-token retry window (`scheduleAuthRetry`).
const RECONNECT_GRACE_MS = 15_000;
/** How long a socket with no accounts left is kept before it is closed. An
 *  account switch disposes and re-registers, so closing on the spot would make
 *  every switch pay a reconnect. */
const IDLE_WS_CLOSE_GRACE_MS = 30_000;
const AUTH_TOKEN_RETRY_WINDOW_MS = 10_000;
const AUTH_TOKEN_RETRY_DELAY_MS = 250;
/**
 * The embedded path waits far less than the fetch path, and that is a hard
 * constraint rather than a tuning choice.
 *
 * `requestPrivateAuthUpgrade` reconnects, and `ReconnectingWebSocket.reconnect()`
 * clears its connect lock and starts a second `_connect()` WITHOUT cancelling
 * the URL promise already in flight. Both `.then`s assign `this._ws`
 * unconditionally — neither re-checks the lock — so the slower one wins and the
 * socket the faster one opened is orphaned with its listeners attached.
 * `connectionTimeout` does not help: it is armed only after the URL resolves, so
 * nothing bounds the provider but this. Two seconds keeps the window in which a
 * second connect can start short enough not to matter.
 */
const INJECTED_PROXY_TOKEN_WINDOW_MS = 2_000;
// Use process.env directly — webpack DefinePlugin replaces it at compile time.
// Do NOT access via globalThis.process.env — webpack won't substitute that.
function normalizeExchangeWsUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.replace(/\/+$/, '');
  const { pathname } = new URL(trimmed);
  if (pathname && pathname !== '/') return trimmed;
  return `${trimmed}/ws`;
}

const WS_URL_DEFAULT =
  normalizeExchangeWsUrl(process.env.NEXT_PUBLIC_EXCHANGE_SERVER_URL) || 'wss://connect.schizoterminal.invalid/account';
const PROXY_KEY_URL = '/api/proxykey';

// --- Module-level config ---
const wsUrl: string = WS_URL_DEFAULT;
let lastReportedState = '';
let currentPerfLevel = 1;
// Stamped into every init payload so the server's grafana-* drop gate
// starts in the right state. Flipped by `__verbose` messages from main
// thread; new accounts inherit the latest value at init time.
let currentVerbose = false;

// --- Per-account state ---
interface AccountEntry {
  exchangeName: string;
  /** Which client-side facade owns this account. Replaces holding a
   *  MessagePort: routing is now one channel plus an id, so the same wire works
   *  under a WebView, which cannot be handed a port at all. */
  portId: number;
  initPayload: Record<string, unknown> | null;
}

interface PublicBybitFallbackEntry {
  exchangeName: string;
  initPayload: Record<string, unknown> | null;
}

const accounts = new Map<string, AccountEntry>();

/** Send one message back to a single client-side facade. Everything the host
 *  sends is addressed, because one channel now carries every account. */
function post(portId: number, payload: unknown): void {
  ctx.postMessage({ to: portId, payload });
}

// Server-side public-data subscriptions live on the per-connection AccountSession,
// so a reconnect (or a re-init after pong reconciliation) drops every one of them.
// The client is the only place that still knows what was subscribed, so keep the
// whole outbound envelope — instanceId comes from the port payload, not module scope.
type ActiveTopic = { count: number; op: string; data: unknown; instanceId?: string; accountName: string };
const activeTopics = new Map<string, ActiveTopic>();

/**
 * Non-secret fields allowlist for init payload.
 * These are the only fields sent to the server.
 */
const INIT_FIELDS = [
  'key',
  'passphrase',
  'testnet',
  'applicationId',
  'apiKeyIndex',
  'paradexAddress',
  'subkeyAddress',
  'subaccount',
  'orderlyExchangeId',
  'grvtTradingAccountId',
  'schizoterminalProxy',
  'schizoterminalTunnel',
  'schizoterminalWsRoute',
  'proxyRegion',
  'publicOnly',
  // Which builder wallet and rate this account routes through. An OBJECT
  // rather than a scalar, which the payload carries fine — it is JSON — but
  // this list is an ALLOWLIST, so a field missing from it is dropped in
  // silence and the hosted exchange falls back to the 1bp default. For a user
  // assigned another tier that is a builder they have not approved, so the
  // server attaches none and the fee is simply lost.
  'hyperliquidBuilder',
] as const;

// --- Connection via ReconnectingWebSocket ---

let ws: ReconnectingWebSocket | null = null;
let pingTimer: ReturnType<typeof setTimeout> | null = null;
// Bumped by every start/stop, so a tick that outlives its socket cannot reschedule.
let pingGeneration = 0;
let reconnectStateTimeout: ReturnType<typeof setTimeout> | null = null;
let idleCloseTimeout: ReturnType<typeof setTimeout> | null = null;
let authRetryTimeout: ReturnType<typeof setTimeout> | null = null;
let lastInboundTime = 0;
let lastHeartbeatTickTime = 0;
let suspendedLivenessGraceUntil = 0;
let hasEverConnected = false;

// Link instability, reported to the server on each ping and summed into its
// signing-health metrics. Deliberate closes do not count: the idle close, the
// auth-upgrade reconnect and the server's token-refresh close (4001).
const linkCounts = { closes: 0, connectFailures: 0, silenceReconnects: 0 };
let linkSeq = 0;
let sentLink: ({ seq: number; sentAt: number } & typeof linkCounts) | null = null;
const TOKEN_REFRESH_CLOSE_CODE = 4001;
let openedSinceLastClose = false;
let deliberateReconnect = false;
const deliberatelyClosedSockets = new WeakSet<object>();

function clearIdleCloseTimeout(): void {
  if (idleCloseTimeout) {
    clearTimeout(idleCloseTimeout);
    idleCloseTimeout = null;
  }
}

/**
 * Closes a socket nobody is using any more.
 *
 * Reporting 'disconnected' without closing left the socket open until the page
 * went away, so a session that disposed its last account kept a live
 * connection - and the server kept a client - for no reason.
 */
function scheduleIdleWsClose(): void {
  clearIdleCloseTimeout();
  if (!ws) return;

  idleCloseTimeout = setTimeout(() => {
    idleCloseTimeout = null;
    if (accounts.size > 0 || !ws) return;

    deliberatelyClosedSockets.add(ws);
    openedSinceLastClose = false;
    ws.close(1000, 'no accounts registered');
    ws = null;
    // Its close event arrives after `ws` moves on and is ignored, so record it here.
    noteSocketClosed();
    sentLink = null;
    stopPing();
    clearReconnectStateTimeout();
    reportState('disconnected');
  }, IDLE_WS_CLOSE_GRACE_MS);
}

function clearReconnectStateTimeout(): void {
  if (reconnectStateTimeout) {
    clearTimeout(reconnectStateTimeout);
    reconnectStateTimeout = null;
  }
}

function enterReconnectGracePeriod(): void {
  reportState('connecting');
  clearReconnectStateTimeout();
  reconnectStateTimeout = setTimeout(() => {
    reconnectStateTimeout = null;
    if (lastReportedState === 'connecting') {
      reportState('disconnected');
    }
  }, RECONNECT_GRACE_MS);
}

export function appendQueryParam(url: string, key: string, value: string): string {
  const parsed = new URL(url);
  parsed.searchParams.set(key, value);
  return parsed.toString();
}

function notifyAuthFailure(reason: string): void {
  for (const [, entry] of accounts) {
    post(entry.portId, { op: 'connection-state', data: { state: 'disconnected', reason } });
  }
}

function scheduleAuthRetry(): void {
  if (authRetryTimeout || accounts.size === 0) return;
  authRetryTimeout = setTimeout(() => {
    authRetryTimeout = null;
    if (accounts.size === 0) return;
    ws?.reconnect(4001, 'exchange-server auth retry');
  }, RECONNECT_GRACE_MS);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * A proxy token supplied by the embedder instead of fetched.
 *
 * `/api/proxykey` authenticates the CALLER, and inside a React Native WebView
 * there is nobody to authenticate: that origin has auth disabled and the phone
 * holds the Auth0 credential in native storage, not in the WebView. So the RN
 * side obtains the token and pushes it in. Nothing on web sends this, so web
 * keeps fetching exactly as before.
 *
 * **The token is consumed, one per connect, and then re-requested.** That is the
 * whole design, not an optimisation: these tokens expire, and a latched copy
 * would be handed to every reconnect forever — `getWsUrlForConnect` would keep
 * succeeding with a dead credential, the upgrade would keep being rejected, and
 * the socket would never recover. Asking each time keeps expiry and refresh on
 * the RN side, which already owns that logic, and makes a stale token
 * impossible here rather than merely unlikely.
 */
let injectedProxyToken: string | null = null;
/** Latched by the first injection: this host is embedded, so it must never fall
 *  back to fetching a credential it cannot have. */
let proxyTokenIsSupplied = false;

function requestProxyTokenFromEmbedder(): void {
  ctx.postMessage({ hostNeedsProxyToken: true });
}

async function fetchProxyToken(): Promise<string | null> {
  if (proxyTokenIsSupplied) {
    const token = injectedProxyToken;
    injectedProxyToken = null;
    // Returning null lets `fetchProxyTokenWithStartupRetry` re-poll, and its
    // existing 10s window is what covers the round trip to the phone.
    if (!token) requestProxyTokenFromEmbedder();
    return token;
  }
  try {
    const response = await fetch(PROXY_KEY_URL, {
      credentials: 'include',
      cache: 'no-store',
    });
    if (!response.ok) return null;

    const body = (await response.json()) as { token?: unknown };
    return typeof body.token === 'string' && body.token ? body.token : null;
  } catch {
    return null;
  }
}

/** Caps the embedded path's wait; the fetch path keeps its own window. */
function proxyTokenWindowFor(requestedMs = AUTH_TOKEN_RETRY_WINDOW_MS): number {
  return proxyTokenIsSupplied ? Math.min(requestedMs, INJECTED_PROXY_TOKEN_WINDOW_MS) : requestedMs;
}

async function fetchProxyTokenWithStartupRetry(
  retryWindowMs = AUTH_TOKEN_RETRY_WINDOW_MS,
  retryDelayMs = AUTH_TOKEN_RETRY_DELAY_MS,
): Promise<string | null> {
  const deadline = Date.now() + retryWindowMs;

  for (;;) {
    const token = await fetchProxyToken();
    if (token || Date.now() >= deadline) {
      return token;
    }

    await sleep(retryDelayMs);
  }
}

function isUnauthenticatedPublicBybitInitPayload(payload: Record<string, unknown> | null): boolean {
  if (!payload) return false;
  if (payload.accountName !== UNAUTHENTICATED_PUBLIC_BYBIT_ACCOUNT) return false;
  if (payload.exchangeName !== 'bybit') return false;
  if (payload.publicOnly !== true) return false;
  for (const field of UNAUTHENTICATED_PUBLIC_DISALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(payload, field)) return false;
  }
  return true;
}

export function shouldUseUnauthenticatedPublicBybitFallback(
  entries: Iterable<PublicBybitFallbackEntry> = accounts.values(),
): boolean {
  const accountEntries = Array.from(entries);
  return (
    accountEntries.length === 1 &&
    accountEntries.every(
      (entry) => entry.exchangeName === 'bybit' && isUnauthenticatedPublicBybitInitPayload(entry.initPayload),
    )
  );
}

export async function getWsUrlForConnect(
  options: { authRetryWindowMs?: number; authRetryDelayMs?: number } = {},
): Promise<string> {
  // The signed-out public-Bybit session has a legitimate bare-socket outcome to
  // fall to, so when EMBEDDED it takes one attempt and goes — otherwise a cold
  // start stalls for the whole window every launch while the phone answers "no
  // token yet", before the first candle.
  //
  // Scoped to the embedded path deliberately. On web the retry loop is what
  // carries a transient `/api/proxykey` failure: skipping it would drop that
  // session onto a bare socket, and a keyed account inited there later has no
  // machine to rescue it, since web never enables one.
  const canFallBackToPublic = shouldUseUnauthenticatedPublicBybitFallback();
  const retryWindowMs =
    canFallBackToPublic && proxyTokenIsSupplied ? 0 : proxyTokenWindowFor(options.authRetryWindowMs);
  const token = await fetchProxyTokenWithStartupRetry(retryWindowMs, options.authRetryDelayMs);
  if (!token) {
    if (canFallBackToPublic) {
      // A socket with no token: the server registers only the one public
      // account on it, so a private `init` sent here would be attached to
      // nothing.
      noteConnectingAuthMode('public');
      return wsUrl;
    }

    const reason = 'Unable to authenticate exchange-server session. Please re-authenticate and retry.';
    console.warn('[ExchangeServerWorker] Unable to fetch proxy token');
    // Cleared rather than left reading `'private'` from the last attempt: a
    // stale mode makes `requestPrivateAuthUpgrade` latch a pending upgrade
    // without reconnecting, and the queue never drains.
    noteConnectingAuthMode('none');
    notifyAuthFailure(reason);
    scheduleAuthRetry();
    throw new Error(reason);
  }

  noteConnectingAuthMode('private');
  return withResumeParams(appendQueryParam(wsUrl, 'proxyToken', token), resumeId);
}

function connectWs(): void {
  // A new account arriving inside the grace window keeps the socket it would
  // otherwise have closed.
  clearIdleCloseTimeout();
  if (ws) return;

  ws = new ReconnectingWebSocket(getWsUrlForConnect, undefined, {
    // Per socket, so clients dropped by the same edge blip do not retry in lockstep.
    minReconnectionDelay: 1000 + Math.random() * 2000,
    maxReconnectionDelay: 10000,
    reconnectionDelayGrowFactor: 1.3,
    // A TLS handshake over a lossy, high-RTT link can exceed 5s; each timeout
    // restarts it from zero.
    connectionTimeout: 10000,
    maxRetries: Infinity,
  });

  const socket = ws;
  ws.onopen = () => {
    console.log('[ExchangeServerWorker] Connected to', wsUrl);
    openedSinceLastClose = true;
    if (authRetryTimeout) {
      clearTimeout(authRetryTimeout);
      authRetryTimeout = null;
    }
    clearReconnectStateTimeout();
    // The delta baselines live on the client now, and the server resets its own
    // on a new session. Sent unconditionally rather than inferred from
    // `connection-state`, which early-returns when the state has not changed and
    // whose `disconnected` report is debounced — a fast reconnect reports
    // nothing, and the client would patch a new session's deltas onto a dead
    // baseline. Posted before `reInitAllAccounts`, and message order to the
    // client is preserved, so no frame from the new session can overtake it.
    ctx.postMessage({ hostReset: true });
    // The embedder's boot gate waits on this: it owns the token, so it has to
    // know the socket it authenticated actually came up. Web has no reader and
    // `dispatchHostMessage` drops an envelope it does not recognise.
    ctx.postMessage({ hostSocketConnected: true });
    const { satisfiedUpgrade } = adoptConnectingAuthMode();
    startPing();
    reportState('connected');
    // Send current performance level on every connect/reconnect
    sendWs({ t: 'perf', d: { level: currentPerfLevel } });
    // Only re-init on actual reconnects. On first connect, case 'init' handles it.
    // An upgrade reconnect is the second case: it dropped every server-side
    // session, and the accounts it dropped were registered before this open.
    if (hasEverConnected || satisfiedUpgrade) {
      reInitAllAccounts();
    }
    // After the re-init, never before — `reInitAllAccounts` re-sends the init
    // that the held messages are addressed to.
    flushPrivateSendQueue(sendRawWs);
    hasEverConnected = true;
  };

  ws.onclose = (event?: { code?: number }) => {
    console.log('[ExchangeServerWorker] Connection closed');
    // An idle-closed socket can report after its replacement exists; letting it
    // through stopped the live socket's ping and watchdog.
    if (socket !== ws) return;
    if (!deliberatelyClosedSockets.has(socket)) {
      const deliberate = deliberateReconnect || event?.code === TOKEN_REFRESH_CLOSE_CODE;
      if (!deliberate) {
        if (openedSinceLastClose) linkCounts.closes += 1;
        else linkCounts.connectFailures += 1;
      }
      openedSinceLastClose = false;
    }
    noteSocketClosed();
    stopPing();
    // Its pong will never come; the counts are still held and go in the next report.
    sentLink = null;
    if (accounts.size > 0) {
      enterReconnectGracePeriod();
    } else {
      clearReconnectStateTimeout();
      reportState('disconnected');
    }
  };

  ws.onerror = () => {
    // ReconnectingWebSocket handles reconnect — nothing to do here
  };

  ws.onmessage = (e: any) => {
    // Any inbound frame proves the socket is alive, so liveness is tracked on
    // traffic rather than on the pong message alone. Deriving it from pong only
    // tore down healthy connections: in hosted mode every store update arrives
    // on this socket, and the watchdog was observed firing with readyState
    // OPEN and every exchange topic one second fresh. Each teardown then
    // stranded in-flight remote signing (5s budget), so the exchange could not
    // finish starting, its topics went stale, and the stale-topic health check
    // requested another reload into the same broken state.
    //
    // Data staleness is already covered by getMessageTopicErrorTopics; this
    // watchdog only needs to catch a socket that has gone completely silent.
    lastInboundTime = Date.now();

    // Two string checks, then forward. The host does NOT parse data frames: the
    // client materialises the object either way, and what crosses is now the
    // small delta rather than a full reconstructed store. It also makes this
    // module hostable by a WebView, whose bridge can only carry strings.
    const raw = e.data;
    // Answered before anything else and before the forward, because the number
    // this measures is "how long does a data frame take to get here and back" —
    // any work done first would be counted as network time.
    if (typeof raw === 'string' && raw.startsWith(ECHO_FRAME_PREFIX)) {
      try {
        const echo = JSON.parse(raw) as { d?: { id?: number } };
        sendWs({ t: 'echo-res', d: { id: echo.d?.id } });
      } catch {
        // A measurement must never take the socket down.
      }
      return;
    }
    if (typeof raw === 'string' && raw.startsWith(SESSION_FRAME_PREFIX)) {
      try {
        const session = JSON.parse(raw) as { d?: { resumeId?: unknown } };
        if (typeof session.d?.resumeId === 'string') resumeId = session.d.resumeId;
      } catch {
        // Without an id the next reconnect simply rebuilds, as before.
      }
      return;
    }
    if (typeof raw === 'string' && !isSignRequestFrame(raw) && !raw.startsWith(PONG_FRAME_PREFIX)) {
      ctx.postMessage({ frame: raw });
      return;
    }

    handleServerMessage(e);
  };
}

function startPing(): void {
  stopPing();
  lastInboundTime = Date.now();
  lastHeartbeatTickTime = lastInboundTime;
  suspendedLivenessGraceUntil = 0;
  const generation = pingGeneration;
  const tick = () => {
    if (generation !== pingGeneration) return;
    const now = Date.now();
    const heartbeatDriftMs = now - lastHeartbeatTickTime;
    lastHeartbeatTickTime = now;

    // Once per silence: a CPU-starved worker whose ticks always run late would
    // otherwise renew the grace forever and never reconnect.
    if (heartbeatDriftMs > HEARTBEAT_TIMER_STALL_MS && suspendedLivenessGraceUntil <= lastInboundTime) {
      suspendedLivenessGraceUntil = now + PONG_TIMEOUT_MS;
      sendPing();
    } else if (now - lastInboundTime > PONG_TIMEOUT_MS && now > suspendedLivenessGraceUntil) {
      console.warn('[ExchangeServerWorker] No inbound traffic — forcing reconnect');
      linkCounts.silenceReconnects += 1;
      enterReconnectGracePeriod();
      // `reconnect` resets the library's backoff to zero, so a fleet-wide silence
      // would reconnect every client in lockstep without this spread. The next
      // `onopen` starts a fresh ping; rescheduling here would leave a stray timer.
      // The library keeps one object across reconnects, so the generation is what
      // says no close or open happened meanwhile; a second `_connect` orphans a socket.
      const silentSocket = ws;
      setTimeout(() => {
        if (ws === silentSocket && generation === pingGeneration) ws?.reconnect();
      }, Math.random() * WATCHDOG_RECONNECT_JITTER_MS);
      return;
    } else {
      // A private account the server never registered would be reported missing
      // and re-inited pointlessly, every ping, for as long as the socket is public.
      sendPing();
    }
    if (generation === pingGeneration) pingTimer = setTimeout(tick, PING_INTERVAL_MS);
  };
  pingTimer = setTimeout(tick, PING_INTERVAL_MS);
}

/**
 * One report outstanding at a time: on a link whose round trip exceeds the ping
 * interval, re-sending unanswered counts made the server record them repeatedly.
 * They are subtracted only when the pong says the server recorded them — it drops
 * them until a private account is live — and a dead socket's report is re-sent.
 */
function sendPing(): void {
  if (!ws) return;
  // A pong can be lost on a socket that stays up (a server dropping sends under
  // backpressure); an answer that late is never coming, so report afresh.
  if (sentLink && Date.now() - sentLink.sentAt > PONG_TIMEOUT_MS) sentLink = null;
  let link: ({ seq: number } & typeof linkCounts) | undefined;
  if (!sentLink) {
    linkSeq += 1;
    link = { seq: linkSeq, ...linkCounts };
    sentLink = { ...link, sentAt: Date.now() };
  }
  ws.send(
    JSON.stringify({
      t: 'ping',
      d: { accounts: pingAccountNames(Array.from(accounts.keys())), ...(link && { link }) },
    }),
  );
}

function settleLinkReport(seq: unknown, accepted: unknown): void {
  if (!sentLink || seq !== sentLink.seq) return;
  if (accepted === true) {
    linkCounts.closes = Math.max(0, linkCounts.closes - sentLink.closes);
    linkCounts.connectFailures = Math.max(0, linkCounts.connectFailures - sentLink.connectFailures);
    linkCounts.silenceReconnects = Math.max(0, linkCounts.silenceReconnects - sentLink.silenceReconnects);
  }
  sentLink = null;
}

/** The library fires `onclose` synchronously inside `reconnect()` for a live socket. */
function reconnectDeliberately(): void {
  deliberateReconnect = true;
  try {
    ws?.reconnect();
  } finally {
    deliberateReconnect = false;
  }
}

function recoverAfterRuntimeReturn(): void {
  if (!accounts.size) return;
  if (!ws) {
    connectWs();
    return;
  }
  // CLOSED can mean the library is already awaiting backoff or a fresh auth URL.
  // reconnect() clears its connection lock and would start a second retry chain.
  if (ws.readyState !== ws.OPEN) return;
  if (Date.now() - lastInboundTime <= PONG_TIMEOUT_MS) {
    sendPing();
    return;
  }
  reconnectDeliberately();
}

function stopPing(): void {
  pingGeneration += 1;
  if (pingTimer) {
    clearTimeout(pingTimer);
    pingTimer = null;
  }
}

// --- Module-level helpers ---

/** Returns whether a socket existed to hand the message to. Not a delivery
 * receipt — ReconnectingWebSocket enqueues while not OPEN — but enough to stop
 * callers recording a request that had nowhere to go at all. */
function sendWs(msg: unknown): boolean {
  // Inert on web: `shouldQueueForPrivateSession` returns false until a host
  // enables the machine, and only the embedded path does.
  if (shouldQueueForPrivateSession(msg)) {
    // Dropped rather than held, for the two messages the upgrade REGENERATES.
    // An `init` is re-sent by `reInitAllAccounts` on the upgraded open, so a
    // queued copy arrives second and the server's handleInit tears down the
    // session it has just built, taking the replayed topics with it. A
    // `sendSnapshot` is re-requested by the client after `{hostReset}` clears
    // its baselines, and holding one only burns the client's retry-suppression
    // window on a request that cannot land.
    if (isRegeneratedAfterUpgrade(msg)) {
      if (ws) requestPrivateAuthUpgrade('private account on a public socket', reconnectDeliberately);
      return false;
    }
    queuePrivateWsMessage(msg);
    if (ws) requestPrivateAuthUpgrade('private account on a public socket', reconnectDeliberately);
    return false;
  }

  return sendRawWs(msg);
}

/** Past the auth gate. The flush uses this: its messages have already been
 *  judged, and re-entering the gate would only risk re-queueing them. */
function sendRawWs(msg: unknown): boolean {
  const json = JSON.stringify(msg);
  if (ws) {
    ws.send(json);
    return true;
  }
  return false;
}

/** Whether the upgrade's own reconnect will produce this message again. */
function isRegeneratedAfterUpgrade(msg: unknown): boolean {
  const outbound = msg as { t?: unknown; d?: { op?: unknown } } | null;
  return outbound?.t === 'init' || outbound?.d?.op === 'sendSnapshot';
}

function isTopicOp(op: string): boolean {
  return (
    op === 'subscribeOHLCV' || op === 'unsubscribeOHLCV' || op === 'subscribeOrderBook' || op === 'unsubscribeOrderBook'
  );
}

function topicKeyFor(accountName: string, op: string, data: unknown): string {
  return `${accountName}:${op.replace('unsubscribe', 'subscribe')}:${JSON.stringify(data ?? {})}`;
}

function isTopicQueued(topicKey: string): boolean {
  return isQueuedForPrivateSession((queued) => {
    const d = (queued as { d?: Record<string, unknown> })?.d;
    const op = typeof d?.op === 'string' ? d.op : undefined;
    const acct = typeof d?.accountName === 'string' ? d.accountName : undefined;
    if (!op || !acct || !isTopicOp(op) || op.startsWith('unsubscribe')) return false;
    // Exact op: a queued unsubscribe must not suppress replay of its subscribe.
    return topicKeyFor(acct, op, d?.data) === topicKey;
  });
}

/** Whether any registered account needs a session the server can attach to. */
function hasPrivateAccounts(): boolean {
  for (const entry of accounts.values()) {
    if (initPayloadRequiresPrivateSession(entry.initPayload)) return true;
  }
  return false;
}

/**
 * Re-send this account's public-data subscriptions. The server keeps them on the
 * per-connection AccountSession and builds a fresh, empty publicDataUnsubs for
 * every new session, so without this an orderbook or candle feed stays dead
 * after a reconnect. Safe to call twice: processSubscription() drops the
 * previous handler for the same sub key before re-adding, and buffers until the
 * shared exchange reports ready.
 */
function replayTopicsForAccount(accountName: string): void {
  let replayed = 0;
  for (const [topicKey, topic] of activeTopics) {
    if (topic.accountName !== accountName) continue;
    // Replaying a topic the private queue already holds just pushes a duplicate
    // toward the cap's silent drop.
    if (isTopicQueued(topicKey)) continue;
    sendWs({ t: 'msg', d: { op: topic.op, data: topic.data, instanceId: topic.instanceId, accountName } });
    replayed += 1;
  }
  if (replayed > 0) {
    console.log(`[ExchangeServerWorker] Replayed ${replayed} subscription(s) for ${accountName}`);
  }
}

// The server drops an account when its signer keeps failing; re-initing it at
// once just rebuilds the same failing session (about nine signs over the same
// link), so repeat re-inits back off. The backoff only resets once the account
// has stayed up longer than a fatal streak takes, or on reconnect.
// Never under INIT_IN_FLIGHT_MS, which would mask the step.
const REINIT_BACKOFF_STEPS_MS = [0, 10_000, 20_000, 40_000, 60_000];
const REINIT_BACKOFF_RESET_AFTER_PRESENT_MS = 120_000;
// A pong answering a ping sent before the init went out reports the account
// missing; re-sending would tear down the session the init is building.
const INIT_IN_FLIGHT_MS = 10_000;
const initSentAt = new Map<string, number>();
const reinitState = new Map<string, { attempts: number; lastAttemptAt: number; presentSince?: number }>();

function sendInit(accountName: string, payload: Record<string, unknown>): boolean {
  const sent = sendWs({ t: 'init', d: payload });
  if (sent) initSentAt.set(accountName, performance.now());
  return sent;
}

function forgetInitState(accountName: string): void {
  initSentAt.delete(accountName);
  reinitState.delete(accountName);
}

function reconcileMissingAccounts(serverAccounts: Set<string>): void {
  // Monotonic: a backward wall-clock step would otherwise hold a dropped account for its size.
  const now = performance.now();
  for (const [acctName, entry] of accounts) {
    const state = reinitState.get(acctName);
    if (serverAccounts.has(acctName)) {
      if (state) {
        state.presentSince ??= now;
        if (now - state.presentSince >= REINIT_BACKOFF_RESET_AFTER_PRESENT_MS) reinitState.delete(acctName);
      }
      continue;
    }
    if (state) state.presentSince = undefined;
    if (!entry.initPayload) continue;
    if (now - (initSentAt.get(acctName) ?? -Infinity) < INIT_IN_FLIGHT_MS) continue;
    const attempts = state?.attempts ?? 0;
    const wait = REINIT_BACKOFF_STEPS_MS[Math.min(attempts, REINIT_BACKOFF_STEPS_MS.length - 1)];
    if (state && now - state.lastAttemptAt < wait) continue;
    console.warn(`[ExchangeServerWorker] Server missing account ${acctName}, re-sending init`);
    // The server dropped the session (signer failure, re-init), chases with it.
    post(entry.portId, { op: 'session-lost' });
    // A deferred init (public socket awaiting its upgrade) is not an attempt.
    if (sendInit(acctName, entry.initPayload))
      reinitState.set(acctName, { attempts: attempts + 1, lastAttemptAt: now });
    // handleInit disposes the old session and builds a fresh
    // publicDataUnsubs, so this loses subscriptions like a reconnect.
    replayTopicsForAccount(acctName);
  }
}

function reInitAllAccounts(): void {
  reinitState.clear();
  for (const [accountName, entry] of accounts) {
    if (entry.initPayload) {
      sendInit(accountName, entry.initPayload);
      replayTopicsForAccount(accountName);
    }
  }
}

/**
 * Broadcast connection state to ALL registered ports.
 */
function reportState(state: 'connected' | 'disconnected' | 'connecting'): void {
  if (state === lastReportedState) return;
  lastReportedState = state;
  for (const [, entry] of accounts) {
    post(entry.portId, { op: 'connection-state', data: { state } });
  }
}

/**
 * Handle an incoming server message, routing it to the right account's port.
 */
function handleServerMessage(event: MessageEvent): void {
  let parsed: { t: string; d?: unknown };
  try {
    parsed = JSON.parse(event.data);
  } catch {
    return;
  }

  switch (parsed.t) {
    case 'sign-req': {
      // Sign requests include accountName on the RemoteSignerRequest
      const reqData = parsed.d as Record<string, unknown> | undefined;
      const signAccountName = reqData?.accountName as string | undefined;
      // Stamped here because this is the first instant the browser has the
      // request. The server measured 819ms round trips against an 11ms ping on
      // the same socket, so the time is inside this process, not on the wire —
      // and only a browser-side clock can say where.
      const signReqId = reqData?.id as string | undefined;
      noteSignRequestReceived(signReqId);
      const dispatchedAt = Date.now();

      // Built here rather than inside the gate below, deliberately: a WS-auth
      // `sign-req` arriving first warms the exchange the next HTTP request needs.
      const canSignHere = signAccountName ? warmSigningExchange(signAccountName) : false;
      // `'http'` ONLY, matching how the main-thread path dispatches
      // (`request.type === 'http' ? signHttpRequest : signWsAuth`). Treating a
      // missing type as http would send a WS-auth request into
      // `signHttpRequest`, which dereferences `request.config!` and has no
      // config to read. WS auth stays on the port path: it happens once per
      // connection, so it is not where the latency was.
      if (canSignHere && signAccountName && reqData && reqData.type === 'http') {
        void signRequest(signAccountName, reqData)
          .then(({ response, timing }) => {
            sendWs({ t: 'sign-res', d: response as never, ts: timing });
          })
          .catch((err: unknown) => {
            // No fallback to the main thread. It would only ever cover
            // "worker healthy enough to forward, but signing threw" — and this
            // worker owns the WebSocket the request arrived on, so a worker
            // sick enough to matter has no sign-req to route anywhere. Routing
            // around it would just hide a real bug behind the latency this
            // change exists to remove.
            //
            // Failing is already handled: the container's WebSocketRemoteSigner
            // counts an errored sign-res and escalates to onFatalFailure after
            // MAX_CONSECUTIVE_FAILURES. Same shape the main-thread path sends.
            const resId = (reqData as { id?: string }).id;
            sendWs({
              t: 'sign-res',
              d: { id: resId, error: err instanceof Error ? err.message : 'Signing failed' } as never,
            });
          });
        break;
      }

      if (signAccountName) {
        const entry = accounts.get(signAccountName);
        if (entry) {
          post(entry.portId, { op: 'signing_request', data: reqData, dispatchedAt });
        }
      } else {
        // No accountName on sign request — broadcast to all (fallback)
        for (const [, entry] of accounts) {
          post(entry.portId, { op: 'signing_request', data: reqData, dispatchedAt });
        }
      }
      break;
    }

    case 'pong': {
      lastInboundTime = Date.now();
      // Reverse reconciliation: check if server is missing any accounts we have
      const pongData = parsed.d as { accounts?: string[]; linkSeq?: number; linkAccepted?: boolean } | undefined;
      settleLinkReport(pongData?.linkSeq, pongData?.linkAccepted);
      if (pongData?.accounts) reconcileMissingAccounts(new Set(pongData.accounts));
      break;
    }
  }
}

/**
 * Build the init payload from exchange options.
 * Only includes non-secret fields from the allowlist.
 */
export function buildInitPayload(
  acctName: string,
  exchName: string,
  options: Record<string, unknown>,
): Record<string, unknown> {
  // The server knows a key-less bybit account by the shared public name, and
  // will only accept it on a token-less socket if the payload carries NONE of
  // the disallowed fields — presence alone disqualifies, so a resolved
  // `schizoterminalProxy` or even `key: ''` is enough to be refused, and a
  // signed-out session then gets no data at all rather than an error it can act
  // on. Stripping here rather than at the caller keeps the name and the fields
  // that name implies in one place.
  // Detected, never renamed. The caller decides whether an account carries the
  // shared public identity, because the client keys its facade and its delta
  // baseline by the same name — a rename here that the client did not make would
  // put a name on the wire nothing matches, and every frame would be parsed and
  // then dropped.
  const isPublicBybit = acctName === UNAUTHENTICATED_PUBLIC_BYBIT_ACCOUNT;
  const payload: Record<string, unknown> = {
    accountName: acctName,
    exchangeName: exchName,
  };

  for (const field of INIT_FIELDS) {
    if (isPublicBybit && (UNAUTHENTICATED_PUBLIC_DISALLOWED_FIELDS as readonly string[]).includes(field)) {
      continue;
    }
    if (options[field] !== undefined) {
      payload[field] = options[field];
    }
  }

  // Accounts with no API key are public-only — tell the server so it uses
  // the shared public exchange instead of creating a private one
  if (!payload.key) {
    payload.publicOnly = true;
  }

  // Stamp verbose so new accounts inherit the current session-wide state
  // (and so init+verbose-on arrive together for Cypress runs).
  if (currentVerbose) {
    payload.verbose = true;
  }

  return payload;
}

/**
 * Handle one message from a client-side facade, identified by `portId`.
 *
 * `portId` rather than the account name: the heartbeat ping fires before `init`
 * and after `dispose`, so a reply that needed a registered account would
 * starve it and the client would declare the host unresponsive.
 */
function handlePortMessage(portId: number, payload: any): void {
  if (!payload || typeof payload !== 'object') return;

  const { op, data, instanceId } = payload;

  switch (op) {
    case '__worker_ping__':
      post(portId, {
        op: '__worker_pong__',
        instanceId,
        data: { ts: Date.now() },
      });
      break;

    case 'init': {
      const acctName = data?.accountName || '';
      const exchName = data?.exchangeName || '';

      // Register account
      accounts.set(acctName, {
        exchangeName: exchName,
        portId,
        initPayload: null,
      });
      // Re-registering an account without a dispose would otherwise strand the
      // previous session's topics, replaying subIds nobody is listening to.
      // Anything held for that session goes with them: it names an instanceId
      // the facade has replaced.
      dropQueuedMessagesForAccount(acctName);
      for (const topicKey of Array.from(activeTopics.keys())) {
        if (topicKey.startsWith(`${acctName}:`)) {
          activeTopics.delete(topicKey);
        }
      }

      // Cache init before connecting: the async WS URL provider may need to
      // know whether this is the signed-out public Bybit exception.
      const accountOptions = (data?.options || {}) as Record<string, unknown>;
      // Drop any exchange built from the PREVIOUS options, unconditionally.
      // `init` runs again on an account edit, and a cached instance would
      // keep signing with the rotated-away key indefinitely — silently, since
      // a stale signature is rejected venue-side rather than here. Gating
      // this on the NEW options having credentials would strand both the old
      // exchange and the old secret whenever an account drops its keys.
      registerSigningAccount(acctName, exchName, accountOptions);
      const initPayload = buildInitPayload(acctName, exchName, accountOptions);
      const entry = accounts.get(acctName)!;
      entry.initPayload = initPayload;

      // Connect if not already connected (first account triggers connection)
      connectWs();

      // Send init to server. A fresh registration (or an edit) starts a new backoff.
      reinitState.delete(acctName);
      sendInit(acctName, initPayload);

      // If already connected, send current state to this facade immediately
      if (lastReportedState) {
        post(portId, { op: 'connection-state', data: { state: lastReportedState } });
      }
      break;
    }

    case 'dispose': {
      // Find which account this facade belongs to
      const acctName = findAccountForPortId(portId);
      if (acctName) {
        // Unroutable on a public socket — the account was never registered
        // there — but no explicit gate is needed: this runs BEFORE the delete
        // below, so `sendWs` still resolves the account, withholds it, and the
        // drop that follows takes it back out of the queue.
        sendWs({ t: 'dispose', d: { accountName: acctName } });
        dropQueuedMessagesForAccount(acctName);
        accounts.delete(acctName);
        forgetInitState(acctName);
        // These hold the account's SECRET and a live exchange. The hosted
        // "worker" handed to the controller is a facade over a shared host, so
        // its `terminate()` does not kill this one — nothing else would ever
        // drop them.
        forgetSigningAccount(acctName);
        for (const topicKey of Array.from(activeTopics.keys())) {
          if (topicKey.startsWith(`${acctName}:`)) {
            activeTopics.delete(topicKey);
          }
        }
        // Reconnecting to upgrade for an account that has gone is pure churn.
        clearPrivateAuthUpgradeIfIdle(hasPrivateAccounts());
        if (accounts.size === 0) {
          if (authRetryTimeout) {
            clearTimeout(authRetryTimeout);
            authRetryTimeout = null;
          }
          scheduleIdleWsClose();
        }
      }
      break;
    }

    case 'sign-res': {
      // Forward signing response back to server, with the browser-side split
      // as a SIDECAR. It must not go inside `d` — that payload is handed
      // straight to safe-cex and used to sign.
      const resId = (data as { id?: string } | undefined)?.id;
      const receivedAt = takeSignRequestReceivedAt(resId);
      const msg = (payload ?? {}) as { portReceivedAt?: number; signedAt?: number };
      const ts =
        receivedAt === undefined
          ? undefined
          : {
              workerMs: Date.now() - receivedAt,
              portMs: msg.portReceivedAt === undefined ? undefined : msg.portReceivedAt - receivedAt,
              signMs:
                msg.signedAt === undefined || msg.portReceivedAt === undefined
                  ? undefined
                  : msg.signedAt - msg.portReceivedAt,
            };
      sendWs({ t: 'sign-res', d: data, ...(ts ? { ts } : {}) });
      break;
    }

    case 'perf':
      // Forward performance level to server (not per-account, applies to whole session)
      sendWs({ t: 'perf', d: data });
      break;

    // Ops forwarded to the server, routed by accountName
    case 'subscribeOHLCV':
    case 'unsubscribeOHLCV':
    case 'subscribeOrderBook':
    case 'unsubscribeOrderBook':
    case 'sendSnapshot':
    case 'updatePositions':
    case 'callMethod':
    // CLI commands: the server registers the same cli-core executor the
    // browser worker does, but never received them until this was forwarded.
    case 'exec':
    case 'chaser:start':
    case 'chaser:terminate':
    case 'twap:start':
    case 'twap:resume':
    case 'twap:cleanup':
    case 'twap:pause':
    case 'twap:stop':
    case 'twap:state': {
      const acct = findAccountForPortId(portId);
      if (!acct) {
        // Every one of these ops is routed server-side by accountName, so
        // sending one without an account is a frame the server silently cannot
        // place. `sendSnapshot` is the one that matters: it is how a missing
        // delta baseline heals, and a dropped request means the account's data
        // stops updating with nothing logged anywhere.
        console.warn(`[ExchangeServerWorker] Dropping ${op} from a facade that owns no account`);
        break;
      }
      if (isTopicOp(op)) {
        // An unroutable topic can never be replayed, and its key would never
        // match the `${acctName}:` dispose sweep — so don't record it at all.
        const topicKey = topicKeyFor(acct, op, data);
        const nextCount = op.startsWith('unsubscribe')
          ? Math.max((activeTopics.get(topicKey)?.count || 0) - 1, 0)
          : (activeTopics.get(topicKey)?.count || 0) + 1;
        if (nextCount === 0) {
          activeTopics.delete(topicKey);
        } else if (op.startsWith('unsubscribe')) {
          // Only the count changes. Overwriting op here would store the
          // unsubscribe envelope and make a later replay tear the topic down.
          activeTopics.set(topicKey, { ...activeTopics.get(topicKey)!, count: nextCount });
        } else {
          activeTopics.set(topicKey, {
            count: nextCount,
            op,
            data: data && typeof data === 'object' ? { ...data } : data,
            instanceId,
            accountName: acct,
          });
        }
      }
      sendWs({ t: 'msg', d: { op, data, instanceId, accountName: acct } });
      break;
    }

    // Everything else is intentionally dropped
  }
}

/**
 * Find which account a facade belongs to.
 */
function findAccountForPortId(portId: number): string | undefined {
  for (const [acctName, entry] of accounts) {
    if (entry.portId === portId) {
      return acctName;
    }
  }
  return undefined;
}

// One channel for every account. A message carrying `__portId` belongs to a
// client-side facade; everything else is session-wide.
ctx.onmessage = (event: MessageEvent) => {
  const payload = event.data;
  if (!payload || typeof payload !== 'object') return;

  if (payload.op === '__resume' && typeof payload.__portId !== 'number') {
    recoverAfterRuntimeReturn();
    return;
  }

  if (typeof payload.__portId === 'number') {
    handlePortMessage(payload.__portId, payload);
    return;
  }

  // Same `sync-time` contract `store.webworker.ts` already implements. This
  // worker signs, and `virtualClock.syncClientServerTimeInner` bails on
  // `typeof window === 'undefined'` — true in a dedicated worker — so its
  // offset would stay 0 and every HMAC timestamp would carry however wrong the
  // user's clock is. The main thread pushes its already-synced value in.
  // Session-wide, and deliberately not gated on arriving before the first init:
  // `fetchProxyTokenWithStartupRetry` already re-polls for 10s, so its existing
  // window covers the race between the host connecting and the token arriving.
  if (payload.op === '__proxy_token') {
    const token = payload.d?.token;
    // Latched on the MESSAGE, not on a usable value: an embedder that answers
    // "I have no token right now" must not send this host back to fetching a
    // cookie it does not have.
    // First injection latches TWO things. Being embedded is also the only
    // situation in which a token-less socket can precede a keyed account: the
    // credential lives on the phone, the WebView boots before it arrives, and
    // the signed-out public account connects in the meantime. A browser reaches
    // neither branch, so the auth-mode machine stays inert there.
    if (!proxyTokenIsSupplied) {
      enablePrivateSessionMode({
        lookupInitPayload: (name) => accounts.get(name)?.initPayload ?? null,
        // Held and dropped messages are invisible otherwise, and this is the only
        // host that can produce them. Posted as well as logged: this host runs
        // in a Worker inside a WebView when the machine is on, so `console`
        // reaches nobody who can act on it.
        trace: (event, data) => {
          console.warn(`[ExchangeServerWorker] ${event}`, data ?? {});
          ctx.postMessage({ hostTrace: { event, data } });
        },
      });
    }
    proxyTokenIsSupplied = true;
    injectedProxyToken = typeof token === 'string' && token ? token : null;
    return;
  }

  if (payload.op === 'sync-time') {
    const timeMs = payload.data?.timeMs;
    if (typeof timeMs === 'number' && Number.isFinite(timeMs)) {
      setSyncedClock(timeMs);
    }
    return;
  }

  if (payload.op === '__perf') {
    // Session-wide performance level update (not per-account)
    currentPerfLevel = payload.d?.level ?? 1;
    sendWs({ t: 'perf', d: payload.d });
  } else if (payload.op === '__verbose') {
    // Session-wide verbose toggle — flips the grafana-* drop gate on the
    // server side. New accounts also pick this up via buildInitPayload.
    // Re-stamp every cached initPayload too so reconnects (which re-send
    // the cached payload) carry the latest state into the fresh server
    // session — otherwise verbose would silently flip back to its
    // first-init value across reconnects.
    const enabled = payload.d?.enabled === true;
    currentVerbose = enabled;
    setWsDiagnosticsEnabled(enabled);
    for (const [, entry] of accounts) {
      if (!entry.initPayload) continue;
      if (enabled) entry.initPayload.verbose = true;
      else delete entry.initPayload.verbose;
    }
    sendWs({ t: 'verbose', d: { enabled } });
  }
};
