# Institutional-Grade Open-Source Trading Terminal — Tealstreet Alternative

**Schizo Terminal Local** brings charts, order flow, execution, risk controls and trade review together in a desktop workspace. Create a local profile and run the app on your own computer. No Auth0 account, rented server or hosted Schizo login is required.

[Website](https://schizo.pro/) · [Try the browser demo](https://schizo.pro/demo) · [Screenshots](#screenshots) · [Documentation](https://schizo.pro/docs) · [License](LICENSE)

## Download Schizo Terminal Local

Pick the build for your computer. Each download includes the desktop app and local server. You can skip Node.js, a source checkout and VPS setup.

The desktop workspace opens at 80% zoom. Resize the window to give the chart more room. In very narrow windows the panels stack, then return to the desktop layout when you widen the window.

| System | Download | Install |
| --- | --- | --- |
| Windows · x64 | [Windows installer (.exe)](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Windows-x64.exe) | Run the installer, then open Schizo Terminal Local from Start. |
| macOS · Apple silicon | [Mac disk image (.dmg)](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-macOS-arm64.dmg) | Open the disk image and drag the app to Applications. |
| macOS · Intel | [Mac disk image (.dmg)](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-macOS-x64.dmg) | Open the disk image and drag the app to Applications. |
| Debian or Ubuntu · x64 | [Debian package (.deb)](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Linux-x64.deb) | Open the package with your software installer. |
| Linux · x64 | [Portable AppImage](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Linux-x64.AppImage) | Mark the file as executable in Properties, then launch it. |

[View first-launch tests](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/actions/workflows/verify-downloads.yml) · [All releases](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases) · [SHA-256 checksums](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/SHA256SUMS.txt)

**Signing status** — The Windows installer is unsigned. The Mac builds use ad hoc signatures and have no Apple notarization. Your system may warn you or block the app. The SHA-256 file can help you check that your download matches the release. It does not establish publisher identity.

<details>
<summary>Verify a download</summary>

Run the appropriate command in the download folder, replacing the file name with the one you downloaded. Compare the output with the matching entry in `SHA256SUMS.txt` from the same release.

- Windows PowerShell — `Get-FileHash .\Schizo-Terminal-Local-Windows-x64.exe -Algorithm SHA256`
- macOS — `shasum -a 256 Schizo-Terminal-Local-macOS-arm64.dmg`
- Linux — `sha256sum Schizo-Terminal-Local-Linux-x64.deb`

</details>

## Screenshots

Select any image to open it at full resolution.

[![NVDAUSDT workspace with a four-hour chart, market depth, order entry, ticker trades and liquidations](docs/screenshots/workspace.png)](docs/screenshots/workspace.png)

**Trading workspace** · The standard desktop layout shows depth above the chart and trade execution on the right. The local edition omits Schizo Chat and online presence.

| Markets and order flow | Risk controls |
| --- | --- |
| [![Markets, margin, open orders, liquidations, news and an S&P 500 chart](docs/screenshots/markets-and-order-flow.png)](docs/screenshots/markets-and-order-flow.png) | [![Risk panel with maximum open positions, Top 50 and Top 100 crypto filters and a switch for traditional markets](docs/screenshots/risk-controls.png)](docs/screenshots/risk-controls.png) |
| Follow fills and liquidations alongside your watchlist and margin. | Set a position limit per account and choose which markets to trade. |

**Trading Journal** · The built-in sample workspace shows 126 fictional trades. All figures below are illustrative.

[![Trading Journal sample showing net P&L, win rate, profit factor, fees and cumulative closed P&L](docs/screenshots/trading-journal.png)](docs/screenshots/trading-journal.png)

## First launch

1. Create a local username and a password of at least 12 characters. You can explore public markets without adding exchange keys.
2. For simulated orders, open the [browser demo](https://schizo.pro/demo). **The desktop app can place real orders** when you connect a trading account.
3. To connect an exchange, go to **Account → API Keys → Add Account**. Keep your credentials private. Check the selected account and risk limits before placing an order.

If the app reports that port `4364` is in use, check whether another copy of Schizo Terminal Local is already running.

## What runs locally

The desktop app starts a small server on `127.0.0.1:4364`. This address points back to your own computer. The app starts and stops the server for you. Your desktop profile is separate from your schizo.pro login. The local edition leaves out Schizo Chat and online presence.

- **Offline** — You can sign in to your local profile, rearrange panels and review trades you already imported. A chart may be empty until it can fetch its candles.
- **Online without exchange keys** — Open BTCUSDT, put the order book beside the chart and filter the Trades feed by size. You can follow public market activity without sharing account credentials.
- **Online with an exchange account** — Connect an account to see its balances, open positions and orders. What you can do depends on the permissions you gave the key. An account with trading permission can place real orders.

### Workspace and market data

| Module | On your computer | When a connection is needed |
| --- | --- | --- |
| Charts and layouts | Arrange panels, switch timeframes, draw on charts and save layouts. | The selected exchange supplies candle history and new prices. |
| Markets and ticker selector | Search, sort, filter and pin symbols. Hide Spot in Markets without changing the ticker selector. | The exchange supplies available instruments, prices, funding and volume. |
| Order book, Trades and Liquidations | Display depth, group price levels and filter incoming trades by size. | The display needs a live feed. A quiet or disconnected panel does not guarantee that no trades occurred. |
| News and calendar | Filter headlines and review events beside the chart. | External providers supply fresh headlines, event times and results. |
| Journal and Analytics | Review saved closes, compare entry and exit fills, write notes and inspect performance by date. | Importing new account history requires an exchange connection. Some review charts also need historical prices. |

### Accounts, orders and balances

Use a local profile for your saved workspace and connections. Exchange connections, settings, imported journal records and equity samples are saved on this computer. The local server stores account data in an encrypted file. See [Profiles and updates](#profiles-and-updates) for the folder and key storage on each operating system.

When you submit an order, the terminal checks the active account and its risk rules. The local gateway routes requests to the selected exchange using this computer’s network connection. The exchange decides whether to accept the order and reports fills, positions and balances. Order types and account modes vary by exchange.

**Closing the app does not close your positions.** Suppose you place a limit order and quit after the exchange confirms it. The exchange can still fill that order. If a strategy on your computer was scheduled to send a second order later, quitting stops that local step. If you lose the connection before you see a confirmation, check the exchange’s open orders, fills and positions before submitting again.

### Risk controls

The following controls start off. They apply to entries submitted through this installation. They cannot enforce a limit on orders placed through a different app or directly on an exchange.

| Setting | What changes |
| --- | --- |
| **Top 50 or Top 100 crypto** | Choose one global market-cap range across connected accounts. Markets outside it disappear from the market list and selector, and the terminal blocks new entries in them. Multiple contracts for the same coin can appear. |
| **Hide legacy markets** | Independently hide stock, ETF, index, commodity and foreign-exchange contracts and block new entries in those markets. |
| **Maximum open positions** | Set a limit per derivatives account. A pending entry for a new position reserves a slot. Spot balances do not count. In hedge mode, long and short legs can occupy separate slots. |

For example, with a limit of **one** and an open BTC position, you can reduce or close BTC. A new ETH entry is blocked until the slot is free. Adding to an existing position can still increase its size. The count limit does not cap the amount at risk.

Turning a filter on leaves existing positions and orders in place. You can still use **Close**, submit a reduce-only exit or cancel a pending order. These actions require a working exchange connection.

With a ranking filter enabled, the local server requests public market-cap data from [CoinGecko](https://docs.coingecko.com/reference/coins-markets) about every 15 minutes. The request contains no account details. Matching uses base symbols, so identical tickers can be ambiguous. If the list is missing or at least six hours old, the terminal pauses new crypto entries until it has a usable ranking or you switch the filter off.

## Profiles and updates

Your version appears beside **Window**. Select **Updates** (the arrow beside your profile) to check for a new version or install it. A small dot and a soft glow appear on the arrow when an update is available. The packaged app checks GitHub after startup and every 12 hours. You can turn checks off or opt into automatic downloads from the same menu. Downloads are verified against a signed release manifest. Installation always waits for your confirmation.

- **Windows and AppImage** users can choose **Install and restart** after downloading.
- **macOS and Debian** users can open the verified package from the app and finish in the system installer.
- **Version 0.6.4 or earlier** needs a [one-time manual update](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest). Close the app before replacing it. Source checkouts are updated through Git.

Back up your profile before updating. The profile is separate from the installation. Closing the app pauses local monitoring and strategies. Orders and positions remain at the exchange.

| Platform | Profile folder |
| --- | --- |
| Windows | `%APPDATA%\SchizoTerminal-Local-Fork` |
| macOS | `~/Library/Application Support/SchizoTerminal-Local-Fork` |
| Linux | `$XDG_CONFIG_HOME/SchizoTerminal-Local-Fork` or `~/.config/SchizoTerminal-Local-Fork` |

The desktop app saves encrypted account data in `vault/state.enc` inside the profile folder. It needs `vault/machine-key` to read that data. Windows protects the key for the current Windows user. On macOS and Linux the key is a file stored alongside the encrypted data. Protect the entire profile folder and any backups. Copying `state.enc` alone is insufficient for recovery. Never post vault files, credentials or private logs in issues.

## Exchange integrations

In **API Keys → Add Account**, the four available connectors appear first. Grey entries marked **In development** show the remaining primary adapters in the local catalogue. They cannot accept credentials or place trades through this picker.

Contributors can start with the adapter metadata in the bundled terminal, the transport rules in [gateway.mjs](lib/gateway.mjs) and the [picker allowlist](lib/workspace-followups.mjs). Test public feeds, authentication, order validation, cancellation and position exits in a sandbox before enabling a connector. Changing the picker alone does not implement an exchange.

## Run from source

Install [Node.js 22](https://nodejs.org/), clone the repository, then run the following commands in the project folder. On Windows you can also use **Start-Schizo-Local.cmd**.

```sh
npm ci
npm run setup
npm start
```

For backend development, `npm run server` serves [the local workspace](http://127.0.0.1:4364/trade) with its own `data/` directory. Keep it bound to loopback.

- `npm test` checks temporary profiles, saved settings, risk limits and workspace routes.
- `npm run check:public` checks public market feeds in a temporary profile without sending orders.
- [Desktop builds](.github/workflows/desktop.yml) produce the installers and checksums. [Release verification](.github/workflows/verify-downloads.yml) downloads the published packages and checks first launch.

### Publishing desktop updates

The desktop workflow produces a draft and `SHA256SUMS.txt`. Verify the checksums against the five built installers. On the release signing machine, pass the Ed25519 private key as PEM on standard input to `node scripts/sign-desktop-update.mjs path/to/SHA256SUMS.txt`. Attach the generated `schizo-update.json` to that same draft before publishing. Keep the signing key outside the repository and app. Fork maintainers should use their own release URL and verification key in [update-release.cjs](electron/update-release.cjs).

## License

Original Schizo Terminal code is licensed under [GNU AGPL version 3](LICENSE). See [Third-party notices](THIRD-PARTY.md) for separately licensed components, including the bundled charting software.

Tealstreet is mentioned for comparison. This is an independent project. Product and exchange names belong to their respective owners.
