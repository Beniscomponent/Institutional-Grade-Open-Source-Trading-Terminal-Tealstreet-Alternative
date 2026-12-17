# Institutional-Grade Open-Source Trading Terminal — Tealstreet Alternative

**Schizo Terminal Local** brings charts, order flow, execution, risk controls and trade review together in a desktop workspace. Create a local profile and run the app on your own computer. No Auth0 account, rented server or hosted Schizo login is required.

[Website](https://schizo.pro/) · [Try the browser demo](https://schizo.pro/demo) · [Documentation](https://schizo.pro/docs) · [License](LICENSE)

## Download Schizo Terminal Local

Pick the build for your computer. Each download includes the desktop app and local server. You can skip Node.js, a source checkout and VPS setup.

| System | Download | Install |
| --- | --- | --- |
| Windows · x64 | [Windows installer (.exe)](https://github.com/Beniscomponent/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Windows-x64.exe) | Run the installer, then open Schizo Terminal Local from Start. |
| macOS · Apple silicon | [Mac disk image (.dmg)](https://github.com/Beniscomponent/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-macOS-arm64.dmg) | Open the disk image and drag the app to Applications. |
| macOS · Intel | [Mac disk image (.dmg)](https://github.com/Beniscomponent/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-macOS-x64.dmg) | Open the disk image and drag the app to Applications. |
| Debian or Ubuntu · x64 | [Debian package (.deb)](https://github.com/Beniscomponent/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Linux-x64.deb) | Open the package with your software installer. |
| Linux · x64 | [Portable AppImage](https://github.com/Beniscomponent/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/Schizo-Terminal-Local-Linux-x64.AppImage) | Mark the file as executable in Properties, then launch it. |

[All releases](https://github.com/Beniscomponent/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases) · [SHA-256 checksums](https://github.com/Beniscomponent/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest/download/SHA256SUMS.txt)

**Signing status** — The Windows installer is unsigned. The Mac builds use ad hoc signatures and have no Apple notarization. Your system may warn you or block the app. The SHA-256 file can help you check that your download matches the release. It does not establish publisher identity.

<details>
<summary>Verify a download</summary>

Run the appropriate command in the download folder, replacing the file name with the one you downloaded. Compare the output with the matching entry in `SHA256SUMS.txt` from the same release.

- Windows PowerShell — `Get-FileHash .\Schizo-Terminal-Local-Windows-x64.exe -Algorithm SHA256`
- macOS — `shasum -a 256 Schizo-Terminal-Local-macOS-arm64.dmg`
- Linux — `sha256sum Schizo-Terminal-Local-Linux-x64.deb`

</details>

## First launch

1. Create a local username and a password of at least 12 characters. You can explore public markets without adding exchange keys.
2. For simulated orders, open the [browser demo](https://schizo.pro/demo). **The desktop app can place real orders** when you connect a trading account.
3. To connect an exchange, go to **Account → API Keys → Add Account**. Keep your credentials private. Check the selected account and risk limits before placing an order.

The app runs a local server on `127.0.0.1:4364` while it is open. Close any other running copy before launching it. Prices, news and exchange connections need internet access.

## What runs locally

| Area | Behavior |
| --- | --- |
| Workspace | Arrange charts, a market list, order books, trades, liquidations and news. Settings and layouts stay on this computer. |
| Exchange connections | Add your own keys under **Account → API Keys**. Live prices, news and exchange requests require internet access. The desktop gateway runs locally. |
| Risk | Choose Top 50 or Top 100 crypto by market cap, hide legacy markets independently and set a maximum number of open derivatives positions per account. These controls start off. |
| Journal and Analytics | Review records stored on this device. Importing exchange history requires a configured account. |

Risk controls apply to new entries made through this installation. They do not cancel existing orders or govern other clients. Use reduce-only orders or the position close action to exit a restricted market. Ranking filters use [CoinGecko](https://docs.coingecko.com/reference/coins-markets) and match exchange base symbols. Assets with the same ticker may be ambiguous. If no usable ranking is available, new crypto entries pause while the filter is enabled.

## Profiles and updates

Install an update over the previous version with the app closed. Keep a backup before updating. The desktop profile is separate from the installation.

| Platform | Profile folder |
| --- | --- |
| Windows | `%APPDATA%\SchizoTerminal-Local-Fork` |
| macOS | `~/Library/Application Support/SchizoTerminal-Local-Fork` |
| Linux | `$XDG_CONFIG_HOME/SchizoTerminal-Local-Fork` or `~/.config/SchizoTerminal-Local-Fork` |

Windows protects the store key with the current Windows user's credentials. On macOS and Linux the store key is a local file. Protect access to the whole profile folder. Never post vault files, credentials or private logs in issues.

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

## License

Original Schizo Terminal code is licensed under [GNU AGPL version 3](LICENSE). See [Third-party notices](THIRD-PARTY.md) for separately licensed components, including the bundled charting software.

Tealstreet is mentioned for comparison. This is an independent project. Product and exchange names belong to their respective owners.
