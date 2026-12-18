# Contributing to Schizo Terminal Local

[README](README.md) · [Roadmap](README.md#roadmap) · [Issues](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/issues) · [Release process](docs/RELEASING.md)

## Report a bug

Use [a public issue](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/issues/new) for ordinary bugs. For exposed credentials, unauthorized actions or ways to bypass protections, follow [SECURITY.md](SECURITY.md) instead.

Include the following details when you report a bug.

- The app version beside **Window**, or the commit if running from source.
- Your OS, CPU architecture and installer type.
- Reproduction steps, expected result and actual result.
- For exchange bugs, the venue, product, environment and whether public data still loads.
- For display bugs, window size and zoom. Screenshots from a disposable profile are helpful.

Remove secrets, account aliases, addresses, balances, order IDs, signed links and private logs. Avoid recording a real account to reproduce a bug.

## Run a development copy

Fork the repository, clone your fork and use Node.js 22. From the root run

```sh
npm ci
npm run setup
npm test
```

Use `npm run server` for a separate development server on loopback. It uses `data/` by default. Create a throwaway profile in a fresh browser profile. For an isolated server, use a different port and a new data folder. This example uses PowerShell.

```powershell
$env:SCHIZO_TERMINAL_LOCAL_PORT = '46364'
$env:SCHIZO_TERMINAL_LOCAL_DATA = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
npm run server
```

Open [the isolated development server](http://127.0.0.1:46364/trade) in a fresh browser profile. These overrides apply to the standalone server. **The Electron entry point sets its own port and desktop profile.** For work on the desktop shell or updater, use a separate OS user or a disposable machine. Running `npm start` from another clone can still open the same desktop profile as an installed build.

## Find the relevant code

| Area | Starting point |
| --- | --- |
| Desktop process, window and updates | [electron/main.cjs](electron/main.cjs), [desktop-updates.cjs](electron/desktop-updates.cjs), [update-release.cjs](electron/update-release.cjs) |
| Loopback service and profile | [server.mjs](server.mjs), [auth.mjs](lib/auth.mjs), [store.mjs](lib/store.mjs) |
| Connector selection and gateway | [workspace-followups.mjs](lib/workspace-followups.mjs), [account-panels.mjs](lib/account-panels.mjs), [gateway.mjs](lib/gateway.mjs) |
| Order checks | [risk-policy.mjs](public/risk-policy.mjs), [risk-engine.mjs](public/risk-engine.mjs) |
| Journal history | [journal-providers.mjs](public/journal-providers.mjs), [journal-connections.mjs](public/journal-connections.mjs) |

### Work on a greyed-out exchange

1. Pick one venue and one product. Describe the supported account modes, order types and gaps in an issue.
2. Verify public instrument metadata, prices, order book snapshots and reconnect behavior. Check price increments and quantity units against the venue.
3. Use synthetic fixtures for authentication, balance and order state. If a sandbox exists, validate it with dedicated test credentials. Do not put credentials or recorded account payloads in a pull request.
4. Cover order rejection, cancellations, partially filled orders, reduce-only exits, position caps and stale feeds. Test both direct tickets and worker submissions. A successful public feed check alone cannot establish trading support.
5. Keep unfinished connectors disabled. A picker change alone cannot add trading support. Document what you verified and what still needs testing.

## Submit a change

Run `npm test` and add a regression test for the behavior you changed. For public feeds, `npm run check:public` makes read-only network requests in a temporary profile. State any unavailable environments in the pull request.

Keep each pull request focused. Include the problem, behavior change and checks performed. Inspect the diff for profile data, credentials, captures, generated installers and unrelated changes. Keep the original [license](LICENSE) and [third-party notices](THIRD-PARTY.md) with their respective components.
