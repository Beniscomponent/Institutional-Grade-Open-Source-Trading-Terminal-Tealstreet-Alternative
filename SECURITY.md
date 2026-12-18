# Security policy

## Report a vulnerability privately

Use [GitHub’s private reporting form](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/security/advisories/new) for Schizo Terminal Local. You can also use the repository’s **Security → Report a vulnerability** action. See [GitHub’s reporting guide](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately) for how the private conversation works.

Report issues such as exposed credentials, access to another local profile, unexpected order submission, failures of order restrictions or installer verification problems privately. Keep sensitive details out of public issues, discussions and pull requests.

Include the affected version or commit, operating system, installation method, expected behavior, observed impact and the smallest reproduction you can provide with synthetic data. If relevant, identify the exchange, account mode and whether the issue occurred in a demo or live environment. Never reproduce a problem by risking live funds.

**Do not send** API credentials, wallet private keys, seed phrases, passwords, cookies, authorization headers, raw network captures, signed URLs, vault files or backup exports. Replace identifying account information, balances and order IDs in examples. Use a disposable profile for screenshots and logs.

## If credentials or orders may be affected

1. On a trusted device, check open orders, positions, fills and API key activity directly at the exchange.
2. Revoke affected API keys or delegated wallet access at the venue. Deleting a local connection does not revoke its exchange permissions.
3. Keep a record of relevant times and sanitized errors. Avoid clearing the affected profile while investigating.
4. Contact the exchange for account incidents. Report the software issue privately through the link above.

## Versions and updates

Include the version shown beside **Window** or the source revision. Check [the latest stable release](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/releases/latest) for fixes. If you encounter an older version, report which version you used. There is no published support schedule for older branches.

The packaged updater verifies a signed manifest and package hash. The Windows installer is unsigned, and the macOS builds are ad hoc signed without notarization. Check the [installation guide](README.md#download-schizo-terminal-local) before first use.

For ordinary feature requests and non-sensitive UI bugs, use the [public issue tracker](https://github.com/GreenComponentovich/Institutional-Grade-Open-Source-Trading-Terminal-Tealstreet-Alternative/issues).
