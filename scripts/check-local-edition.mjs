import assert from 'node:assert/strict';
import {fork, spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {access, mkdtemp, readFile, rm} from 'node:fs/promises';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const runtime = process.env.SCHIZO_TEST_RUNTIME || fileURLToPath(new URL('../', import.meta.url));
const serverPath = path.join(runtime, 'server.mjs');
await access(serverPath).catch(() => {
  throw new Error('Run npm ci before this check. See README.md.');
});

const loopback = '127.0.0.1';
const listener = createServer().listen(0, loopback);
await once(listener, 'listening');
const {port} = listener.address();
await new Promise((resolve, reject) => listener.close(error => error ? reject(error) : resolve()));

const temporaryRoot = path.resolve(tmpdir());
const directory = await mkdtemp(path.join(temporaryRoot, 'schizo-local-smoke-'));
const origin = `http://${loopback}:${port}`;
let server;
let session;

async function start() {
  server = fork(serverPath, [], {
    cwd: runtime,
    env: {
      ...process.env,
      SCHIZO_TERMINAL_LOCAL_PORT: String(port),
      SCHIZO_TERMINAL_LOCAL_DATA: directory,
      SCHIZO_TERMINAL_AUTH0_CONFIG: path.join(directory, 'missing-auth0.json'),
    },
    windowsHide: true,
  });
  let timeout;
  try {
    await new Promise((resolve, reject) => {
      timeout = setTimeout(() => reject(new Error('Local backend did not start in time')), 20_000);
      server.once('error', reject);
      server.once('exit', code => reject(new Error(`Local backend exited with code ${code}`)));
      server.once('message', resolve);
    }).then(message => assert.equal(message?.type, 'local-edition-ready'));
  } finally {
    clearTimeout(timeout);
  }
}

async function stop() {
  if (!server?.pid || server.exitCode !== null || server.signalCode !== null) return;
  const exited = once(server, 'exit');
  server.kill();
  await exited;
}

async function request(route, {data, headers, status = 200} = {}) {
  const response = await fetch(origin + route, {
    method: data === undefined ? 'GET' : 'POST',
    body: data === undefined ? undefined : JSON.stringify(data),
    headers: {
      ...(data === undefined ? {} : {'Content-Type': 'application/json', Origin: origin}),
      ...(session ? {Cookie: session} : {}),
      ...headers,
    },
    redirect: 'manual',
    signal: AbortSignal.timeout(15_000),
  });
  assert.equal(response.status, status, `${route} returned ${response.status}`);
  return response;
}

try {
  await start();
  const health = await (await request('/__local/health')).json();
  assert.equal(health.edition, 'local-fork');
  assert.equal(health.identityProvider, 'local');
  assert.equal(health.community, false);
  assert.equal((await request('/trade', {status: 302})).headers.get('location'), '/auth/login');
  await request('/__local/accounts', {status: 401});
  await request('/__local/auth0/begin', {status: 404});
  await request('/community/presence', {status: 404});
  await request('/community/chat', {status: 404});
  await request('/community-chat.mjs', {status: 404});
  await request('/community-presence.mjs', {status: 404});

  const account = {username: 'local-smoke', name: 'Local Smoke', password: randomUUID()};
  const registration = await request('/auth/register', {data: account});
  assert.match(registration.headers.get('set-cookie'), /^schizo_local_edition_\d+=/);
  session = registration.headers.get('set-cookie').split(';')[0];
  const profile = await (await request('/auth/profile')).json();
  assert.equal(profile.localUsername, account.username);
  assert.equal(profile.authProvider, 'local');
  const fakeExchangeAccount = {
    name: 'Dry-run account', exchange: 'bybit', apiKey: '', apiSecret: '', active: false,
  };
  await request('/__local/accounts', {data: [fakeExchangeAccount]});
  await request('/api/settings', {data: {profileMarker: account.password}});
  await request('/api/settings', {
    data: {profileMarker: 'blocked'}, headers: {Origin: 'https://example.com'}, status: 403,
  });
  const workspace = await (await request('/trade')).text();
  assert.match(workspace, /src="\/local-bootstrap\.js"/);
  assert.doesNotMatch(workspace, /src="\/community-presence\.mjs"/);
  await request('/__local/network-config.js');
  await request('/api/journal');
  await request('/api/equity-curve');
  const chunk = async name => (await request('/_next/static/immutable/chunks/'+name)).text();
  const shell = await chunk('1giv5g_07kp1s.js');
  assert.doesNotMatch(shell, /r_\.ChatLiveWorker|\.A\(107899\)/);
  const picker = await chunk('1h4j5r5nc5nxu.js');
  assert.ok(picker.includes('data-exchange-unavailable') && picker.includes('In development'));
  assert.ok(!picker.includes('unfinishedExchangePreview'));
  const catalog = await chunk('09fi8b47cjm_-.js');
  assert.match(catalog, /chat:true,bots:/);
  assert.doesNotMatch(catalog, /\.A\(449051\)/);
  const layout = await chunk('339i44f20o250.js');
  assert.match(layout, /"aiOrders","chat"\]\)/);
  const settings = await chunk('3a1gfsfm22gr9.js');
  assert.doesNotMatch(settings, /key:"chat"/);
  const encryptedState = await readFile(path.join(directory, 'state.enc'));
  assert.equal(encryptedState.includes(Buffer.from(account.password)), false);

  await stop();
  await start();
  const setting = await (await request('/api/settings')).json();
  assert.equal(setting.settings.profileMarker, account.password);
  assert.deepEqual(await (await request('/__local/accounts')).json(), [fakeExchangeAccount]);
  console.log('Local registration, workspace routes, origin checks and encrypted persistence passed.');
  if (process.argv.includes('--public-markets')) {
    const markets = spawn(process.execPath, [path.join(runtime, 'scripts/check-public-markets.mjs')], {
      stdio: 'inherit',
      windowsHide: true,
      env: {...process.env, SCHIZO_TERMINAL_LOCAL_PORT: String(port), SCHIZO_TERMINAL_LOCAL_COOKIE: session},
    });
    const [code] = await once(markets, 'exit');
    if (code !== 0) process.exitCode = 1;
  }
} finally {
  await stop();
  assert.equal(path.dirname(directory), temporaryRoot);
  assert.match(path.basename(directory), /^schizo-local-smoke-/);
  await rm(directory, {recursive: true, force: true});
}
