# Third-party components

The AGPL-3.0-only grant in this repository applies to Schizo's original code. It does not change the licenses of third-party software, artwork, fonts or trademarks.

- TradingView Advanced Charts is bundled under a separate permission for this distribution. Its proprietary files in `public/static/charting_library` and the associated widget loader remain subject to TradingView's terms. This repository does not grant a separate right to redistribute them. [TradingView documentation](https://www.tradingview.com/charting-library-docs/latest/quick-start/)
- TradingView Lightweight Charts 5.2.0 includes its [license](public/vendor/lightweight-charts/LICENSE) and [source reference](public/vendor/lightweight-charts/README.md).
- Monaco Editor 0.52.2 includes the [MIT license](licenses/MONACO-LICENSE.txt) and [dependency notices](licenses/MONACO-NOTICES.txt).
- The Lighter signing bundle includes [source and build information](public/vendor/lighter/provenance.json), [Lighter terms](public/vendor/lighter/LICENSE-lighter) and the [Go license](public/vendor/lighter/LICENSE-go).
- The terminal uses prebuilt browser chunks under `public/_next`. They include dependency code and retain their embedded notices. The local server applies the integration code in `lib/` when serving these assets.
- Node and Electron dependencies are pinned in `package-lock.json` and installed with their own licenses.
