# Institutional-Grade Open-Source Trading Terminal — Tealstreet Alternative

**Schizo Terminal Local** brings charts, order flow, execution, risk controls and trade review together in a desktop workspace. Create a local profile and run the app on your own computer. No Auth0 account, rented server or hosted Schizo login is required.

[Website](https://schizo.pro/) · [Try the browser demo](https://schizo.pro/demo) · [Documentation](https://schizo.pro/docs) · [License](LICENSE)

## Start on Windows

1. Install [Node.js 22](https://nodejs.org/) with npm.
2. Clone this repository or download and extract the ZIP. Double-click **Start-Schizo-Local.cmd**. The first launch installs the locked dependencies and Electron.
3. Create a local username and a password of at least 12 characters. The app starts with an empty profile. Explore public market data before connecting an account.

To start from a terminal, run these commands in the project directory.

```sh
npm ci
npm run setup
npm start
```

The desktop app starts its own backend at `127.0.0.1:4364` and stops it on exit. Keep the listener on loopback. To work on the backend alone, run `npm run server` and visit [the local workspace](http://127.0.0.1:4364/trade). This development command uses its own `data/` directory.

## What runs locally

| Area | Behavior |
| --- | --- |
| Workspace | Arrange charts, a market list, order books, trades, liquidations and news. Settings and layouts stay on this computer. |
| Exchange connections | Add your own keys under **Account → API Keys**. Live prices, news and exchange requests require internet access. The desktop gateway runs locally. |
| Risk | Choose Top 50 or Top 100 crypto by market cap, hide legacy markets independently and set a maximum number of open derivatives positions per account. These controls start off. |
| Journal and Analytics | Review records stored on this device. Importing exchange history requires a configured account. |

The **[browser demo](https://schizo.pro/demo)** simulates orders. The desktop app can send **real orders** after you add an exchange account. Use separate test credentials when supported. Never include secrets, logs containing personal data or vault files in issues.

Risk controls apply to new entries made through this installation. They do not cancel existing orders or govern other clients. Use reduce-only orders or the position close action to exit a restricted market. Ranking filters use [CoinGecko](https://docs.coingecko.com/reference/coins-markets) and match exchange base symbols. Assets with the same ticker may be ambiguous. If no usable ranking is available, new crypto entries pause while the filter is enabled.

## Data and development

On Windows the desktop profile lives in `%APPDATA%\SchizoTerminal-Local-Fork`. Back up your profile before switching machines. The encrypted store uses a machine key protected by Windows user credentials. On other platforms the store key is a local file. This release was tested on Windows.

```sh
npm test
```

Tests use fixtures and a temporary loopback account. They check market restrictions, position limits, local sign-in, workspace routes, removal of community chat and persistence after a backend restart. They send no orders. The optional `npm run check:public` command checks public market feeds over the internet.

## License

Original Schizo Terminal code is licensed under [GNU AGPL version 3](LICENSE). See [Third-party notices](THIRD-PARTY.md) for separately licensed components, including the bundled charting software.

Tealstreet is mentioned for comparison. This is an independent project. Product and exchange names belong to their respective owners.

---

## An open letter to Tealstreet

Dear Tealstreet,

Imagine a trader wants a button moved six pixels to the left.

A request of this magnitude deserves a dedicated Discord thread, a community poll and at least one person saying “Love the feedback, we’ll pass it on to the team.” Then it goes on the roadmap for Q4. Specifying a year would be reckless.

We’ve taken a shortcut. **We gave traders the source code.**

Now some absolute menace can download the terminal, move the button, run it on their own machine and be back at the chart before we’ve finished typing “Could you send a screenshot?”

It gets worse. If they do a better job than we did, they can share their version. If we get too full of ourselves, they can fork the project and carry on without us. We’ve spent months building a trading terminal and somehow managed to give our users the option to fire us.

That’s the deal. The terminal belongs to the people who use it. The code is here, the license is here, and the **Fork** button is just up there.

If you’d like a demonstration, Tealstreet, we’ve booked the conference room from 2:00 to 2:01.

That includes questions.

*Schizo Terminal*
