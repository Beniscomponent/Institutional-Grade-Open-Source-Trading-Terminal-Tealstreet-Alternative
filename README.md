![Schizo Terminal Local](docs/github/banner.svg)

# Institutional-Grade Open-Source Trading Terminal — Tealstreet Alternative

[![Latest version](https://img.shields.io/github/v/release/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative?style=flat&labelColor=17252e&label=release&color=37d5b3)](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest) [![Release asset downloads](https://img.shields.io/github/downloads/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/total?style=flat&labelColor=17252e&label=asset%20downloads&color=86c9ff)](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases) [![AGPL-3.0 license](https://img.shields.io/badge/license-AGPL--3.0-ae9bf4?style=flat&labelColor=17252e)](LICENSE) [![Desktop builds](https://img.shields.io/github/actions/workflow/status/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/desktop.yml?branch=main&style=flat&labelColor=17252e&label=build)](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/actions/workflows/desktop.yml) [![Installer launch tests](https://img.shields.io/github/actions/workflow/status/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/verify-downloads.yml?branch=main&style=flat&labelColor=17252e&label=launch%20tests)](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/actions/workflows/verify-downloads.yml)

**Schizo Terminal Local** puts charts, order flow, execution and trade review in one desktop workspace. Connect Bybit, Binance, Hyperliquid or Lighter. Your profile lives on your computer. You can start without a Schizo login, Auth0 or a VPS.

[Download](#download-schizo-terminal-local) · [Try the demo](https://schizo.pro/demo) · [Screenshots](#screenshots) · [Exchanges](#exchange-integrations) · [Risk](#risk-controls) · [Backups](docs/RECOVERY.md) · [Troubleshooting](docs/RECOVERY.md#troubleshooting) · [Contribute](CONTRIBUTING.md)

## Download Schizo Terminal Local

<p align="center">
  <a href="https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Windows-x64.exe"><img src="docs/github/windows.svg" width="158" height="54" alt="Download Windows x64 · EXE"></a>
  <a href="https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-macOS-arm64.dmg"><img src="docs/github/apple.svg" width="158" height="54" alt="Download macOS Apple silicon · DMG"></a>
  <a href="https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-macOS-x64.dmg"><img src="docs/github/intel.svg" width="158" height="54" alt="Download macOS Intel · DMG"></a>
  <a href="https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Linux-x64.deb"><img src="docs/github/debian.svg" width="158" height="54" alt="Download Linux x64 · DEB"></a>
  <a href="https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Linux-x64.AppImage"><img src="docs/github/appimage.svg" width="158" height="54" alt="Download Linux x64 · AppImage"></a>
</p>

Each button downloads an installer or portable app from the latest GitHub release. The local server is included. [All releases](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases) · [SHA-256 checksums](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/SHA256SUMS.txt) · [First-launch tests](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/actions/workflows/verify-downloads.yml)

**Before installing** — The Windows installer is unsigned. Mac builds are ad hoc signed and have no Apple notarization. Your system may warn you or block the app. A matching checksum verifies the file against the release. It cannot establish publisher identity.

<details>
<summary><strong>Choose your build, verify the download and install</strong></summary>

| System | Build | Installation |
| --- | --- | --- |
| Windows x64 | [EXE](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Windows-x64.exe) | Run the installer. Open Schizo Terminal Local from Start. |
| Mac with an Apple chip | [Apple silicon DMG](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-macOS-arm64.dmg) | Open the disk image and drag the app to Applications. |
| Mac with an Intel processor | [Intel DMG](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-macOS-x64.dmg) | Open the disk image and drag the app to Applications. |
| Debian or Ubuntu x64 | [DEB](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Linux-x64.deb) | Open the package with your software installer. |
| Linux x64 | [AppImage](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Linux-x64.AppImage) | Mark the file executable in Properties, then launch it. |

Find the file in your downloads folder. Run the matching command there, substituting your exact filename. Compare the entire hash to the entry in `SHA256SUMS.txt` from **the same release**. If the values differ, discard the download.

- **Windows PowerShell** — `Get-FileHash .\Schizo-Terminal-Local-Windows-x64.exe -Algorithm SHA256`
- **macOS** — `shasum -a 256 Schizo-Terminal-Local-macOS-arm64.dmg`
- **Linux** — `sha256sum Schizo-Terminal-Local-Linux-x64.deb`

</details>

## First launch

1. Create a local profile with a password of at least 12 characters. Save it in your password manager. There is no email reset.
2. Explore public markets without keys. For simulated orders, use the [browser demo](https://schizo.pro/demo). For a guided review, open **Journal → Explore the journal** before connecting a supported account.
3. To connect an exchange, read the [API key guide](docs/CONNECTIONS.md), then open **API Keys → Add Account**. For trade history alone, use **Journal → Connections** with a dedicated read-only key.

> [!WARNING]
> **A connected desktop account can place real orders.** Daily protection can automatically cancel orders and submit market closes. Quitting stops local monitoring and scheduled actions. Orders already accepted by an exchange can still fill, and positions can remain open.

## Screenshots

Select any image to open it at full resolution.

[![NVDAUSDT workspace with a four-hour chart, market depth, order entry, ticker trades and liquidations](docs/screenshots/workspace.png)](docs/screenshots/workspace.png)

**Trading workspace** · The workspace and order flow screenshots show the standard desktop edition. Schizo Terminal Local leaves out the chat bar and online presence.

| Markets and order flow | Risk controls |
| --- | --- |
| [![Markets, margin, open orders, liquidations, news and an S&P 500 chart](docs/screenshots/markets-and-order-flow.png)](docs/screenshots/markets-and-order-flow.png) | [![Risk panel with maximum open positions, Top 50 and Top 100 crypto filters and a switch for traditional markets](docs/screenshots/risk-controls.png)](docs/screenshots/risk-controls.png) |
| Follow trades and liquidations alongside your watchlist and margin. | Set a position limit per account and choose which markets to trade. |

**Trading Journal** · The built-in sample workspace shows 126 fictional trades. All figures below are illustrative.

[![Trading Journal sample showing net P&L, win rate, profit factor, fees and cumulative closed P&L](docs/screenshots/trading-journal.png)](docs/screenshots/trading-journal.png)

## Exchange integrations

| Exchange | Derivatives | Spot | Journal history import |
| --- | --- | --- | --- |
| **Bybit** | Linear and inverse | Optional, fully funded | Linear and inverse closes |
| **Binance** | USDⓈ-M Futures, with Standard or Portfolio Margin detection | Separate Spot connection | USDⓈ-M Futures |
| **Hyperliquid** | Perpetuals | Optional | Unavailable |
| **Lighter** | Perpetuals | Unavailable | Unavailable |

The table describes the connectors in this edition. Available instruments and actions depend on your exchange, region, account mode and key permissions. Grey entries marked **In development** cannot take credentials or place orders through the picker.

[Connection instructions, IP restrictions and key permissions](docs/CONNECTIONS.md)

## What runs locally

The app starts a server on `127.0.0.1:4364` and stops it on exit. Your desktop profile is separate from your schizo.pro login. Schizo Chat and online presence are omitted.

- **Offline** — Sign in locally, rearrange panels and review imported history. A chart that needs fresh candles may be empty.
- **Online without keys** — Browse instruments and public feeds. Charts, news, market rankings and update checks contact their respective providers.
- **With an exchange connection** — Read balances, positions and orders according to your permissions. The local gateway sends requests over this computer’s network. The exchange accepts or rejects each order and reports fills.

### Workspace and market data

| Tool | What you can do |
| --- | --- |
| Workspace | Arrange, resize and group modules into tabs. Save layouts, switch themes and configure hotkeys. The desktop starts at 80% zoom. Panels stack in very narrow windows. |
| Charts | Switch timeframes, add indicators and drawings, and compare instruments in separate panels. |
| Markets | Search, sort and pin symbols. **Hide Spot** in Markets leaves the ticker selector unchanged. Risk filters apply to both. |
| Order flow | Compare the order book and depth chart with Trades and Liquidations. Filter the tape by size. Check feed status before interpreting a quiet panel. |
| Positions and margin | Watch exposure, balances and P&L alongside open orders, fills and position controls. |
| News and calendar | Filter headlines and follow scheduled releases alongside the chart. |
| Journal and Analytics | Inspect entry and exit fills, add review notes and compare P&L, fees, win rate and profit factor over a date range. |

### Accounts, orders and balances

The **Place Order** panel has seven modes. Availability varies by market, connection and account type.

| Mode | Use |
| --- | --- |
| Limit | Specify the price and size. A resting order can remain open. |
| Market | Request an immediate trade against available liquidity. The fill price can differ from the displayed price. |
| Quick | Use a preset price offset or chase control where supported. |
| TWAP | Split an order into smaller submissions over time. |
| Scaled | Distribute orders across a price range. |
| TP/SL | Configure take-profit and stop-loss instructions for a position. |
| Conditional | Specify a trigger for an order. Check its trigger source and execution type. |

If you lose the connection during submission, check the exchange’s open orders, fills and positions before trying again. A missing confirmation does not tell you whether the order reached the exchange.

## Risk controls

Open **Risk** in the trading toolbar. The controls below start off. They apply to orders through this installation. Orders submitted from another device, another app or the exchange itself remain outside these controls.

| Control | Scope and behavior |
| --- | --- |
| Maximum open positions | Per derivatives account. A pending entry can reserve a slot. Hedge legs can count separately. Spot balances do not count. |
| Top 50 or Top 100 crypto | Choose one market-cap cutoff across accounts. Excluded markets disappear from Markets and the ticker selector, and new entries are blocked. |
| Hide legacy markets | Independently hide and block new entries in stocks, ETFs, indices, commodities and FX contracts. |
| Market focus | Choose BTC, ETH or both, or block specific coin symbols. |
| Daily protection | Set a loss limit for one account. A breach blocks entries, attempts to cancel orders and submits reduce-only market closes for derivatives. **This can happen immediately when armed.** |
| Trading break | Pause new terminal entries across accounts for the selected period. |
| Commit to this plan | Lock eligible settings for a period. Correcting a committed plan requires a separate review and waiting period. |

With a one-position limit, an existing BTC position can still grow. A new ETH position needs a free slot. Market filters leave existing orders and positions in place. You can still cancel an order or submit a reduce-only exit.

[How daily protection calculates loss, when it can fail and how to review a committed plan](docs/RISK.md)

## Profiles and updates

The installed version appears beside **Window**. Select **Updates** (the arrow beside your profile) to check for a release. The arrow glows and shows a dot when an update is available. Packaged builds check GitHub after launch and every 12 hours. You can disable checks or opt into automatic downloads. The updater verifies a signed release manifest and the installer hash. Installation waits for your confirmation.

- **Windows and AppImage** — Choose **Install and restart** after downloading.
- **macOS and Debian** — Open the verified package from the app, then finish in the system installer.
- **v0.6.4 and earlier** — Install the [latest package](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest) manually once. Source checkouts update through Git.

[Back up your profile](docs/RECOVERY.md) before updating or moving computers. The Windows vault key is tied to your Windows user. A Journal export contains readable trade history and notes.

## Run from source

Install [Node.js 22](https://nodejs.org/) and Git, then run these commands in a terminal.

```sh
git clone https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative.git schizo-terminal-local
cd schizo-terminal-local
npm ci
npm run setup
npm start
```

On Windows you can also use **Start-Schizo-Local.cmd**. For backend work, `npm run server` serves [the loopback workspace](http://127.0.0.1:4364/trade) with a separate `data/` directory. Close the desktop app first so the port is free.

- `npm test` checks temporary profiles, saved settings, risk limits and workspace routes.
- `npm run check:public` uses a temporary profile and public market data. It sends no orders.
- [Contributor guide](CONTRIBUTING.md) · [Build and release instructions](docs/RELEASING.md) · [Security policy](SECURITY.md)

## Roadmap

These are areas for contributions. Timing and inclusion depend on testing and review.

- **Exchange coverage** — Validate greyed-out connectors in a sandbox, including reconnection, cancellation and position exits.
- **Journal imports** — Add history readers for more venues, with checks for duplicate fills, partial closes and fees.
- **Desktop distribution** — Improve installer signing and verification on Windows and macOS.

[Report a bug or propose a feature](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/issues) · [Report a vulnerability privately](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/security/advisories/new) · [Website](https://schizo.pro/) · [Product documentation](https://schizo.pro/docs)

## License

Original Schizo Terminal code is licensed under [GNU AGPL version 3](LICENSE). See [Third-party notices](THIRD-PARTY.md) for separately licensed components, including the bundled charting software.

Tealstreet is mentioned for comparison. This is an independent project. Product and exchange names belong to their respective owners.
