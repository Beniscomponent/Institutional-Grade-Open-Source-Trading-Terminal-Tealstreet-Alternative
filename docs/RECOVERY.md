# Profiles, backups and troubleshooting

[Back to the README](../README.md) · [Connection guide](CONNECTIONS.md) · [Risk controls](RISK.md)

## Pick the right backup

| Goal | What to save |
| --- | --- |
| Recover the desktop app on the same computer | A protected copy of the **entire closed desktop profile** |
| Keep trades and review notes | A separate **Journal data backup** for the relevant connection |
| Open a workspace on a different computer | Keep the old computer intact. Prepare a new profile and reconnect accounts before relying on it. |

The desktop profile contains sensitive data, including session information. Never attach it to a GitHub issue. A Journal backup contains financial history in readable JSON. Protect it even though the export excludes API secrets.

## Back up a desktop profile

1. Check orders and positions on the exchange. Closing the app pauses local monitoring and execution. Choose a time when it is safe to stop those tasks.
2. Quit Schizo Terminal Local completely. Wait for its process to exit.
3. Copy the folder below to a dated location on encrypted storage. Keep older working copies until you have verified the new one.
4. Confirm that the copy contains the original folder structure, including both `vault/state.enc` and `vault/machine-key`. The full profile also preserves desktop preferences and browser storage.

| Platform | Desktop profile folder |
| --- | --- |
| Windows | `%APPDATA%\SchizoTerminal-Local-Fork` |
| macOS | `~/Library/Application Support/SchizoTerminal-Local-Fork` |
| Linux | `$XDG_CONFIG_HOME/SchizoTerminal-Local-Fork` or `~/.config/SchizoTerminal-Local-Fork` |

The standalone development server (`npm run server`) uses the repository’s `data/` directory by default. Its browser storage is separate from the desktop profile.

### Restore on the original computer

Quit the app. Keep a separate copy of the current folder, then rename that folder before copying a known-good backup into its original location. Check that the path ends in `SchizoTerminal-Local-Fork/vault/state.enc`, without an extra nested profile folder. Keep each encrypted file with its matching key.

Open the app with the original OS user and check your profile, layouts, accounts, Risk settings and Journal. A backup can restore stale state. Compare outstanding orders and positions directly with the exchange before resuming. If the restore fails, quit the app and put the original folder back unchanged.

### Move to another computer

Windows binds the vault key to the current user through [Windows data protection](https://learn.microsoft.com/en-us/windows/win32/api/dpapi/nf-dpapi-cryptprotectdata). Copying the files to a new PC or a different Windows account may leave them unreadable. On macOS and Linux the key file is stored next to the encrypted data. Anyone with both files may be able to read the vault.

Keep access to the original machine. Export Journal data before moving. Install the app on the new computer, create a local profile, reconnect accounts and check the settings. Recreate any settings or layouts that did not transfer. Avoid running two copies of the same automated strategy. Verify the new setup before retiring the old one.

### Export and restore Journal data

Open **Journal → Connections → Sync, privacy & data** and choose **Back up journal data**. Leave sample mode first. Store the JSON file securely. The restore dialog accepts files up to 12 MB.

For **Restore data backup**, select the matching connection first. The Journal merges records for the matching connection and keeps existing reviews. The connection identifier depends on the exchange key. A replacement key can prevent a match. Keep the export for reference if a match is unavailable. Never reactivate a compromised key just to import history.

### Forgotten password or decryption error

There is no hosted password reset. Check the username, keyboard layout, password manager and original OS user. A new local login does not unlock another profile. A backup preserves the credentials in effect at the time and still requires access to that profile.

If the app reports **Cannot decrypt local state**, stop and preserve the current folder. Check the original OS account and the matching key and state files. Deleting the key or reinstalling the application will not recover the encrypted data. If you can no longer trust the old installation, revoke its exchange credentials from a trusted device.

## Troubleshooting

| Symptom | First checks |
| --- | --- |
| Installation warning | Check your OS and architecture. Compare the complete checksum with the same release. Windows builds are unsigned and Mac builds lack Apple notarization. Stop if you cannot verify the source. |
| Port 4364 is busy | Check whether the desktop app or a development server is already running. Use one at a time. Keep the server on loopback. |
| Blank chart or stale prices | Check the venue, market and timeframe. Test a liquid public symbol on the same exchange and check the venue’s service status. If the account view is stale, check positions directly at the exchange. |
| Network error or HTTP 403 | Identify the endpoint and whether public data also fails. Check service availability, account eligibility and the local connection. For signed requests, check the key’s environment, permissions, IP restrictions and system clock. A generic network message alone cannot identify the cause. |
| Order status unknown | Check the exchange’s orders, fills and positions before retrying. A timeout can occur after acceptance. |
| Top 50 or Top 100 is empty | Open Risk and check the ranking timestamp. New crypto entries pause if the rankings are unavailable or stale. See [market filters](RISK.md#market-filters-and-focus). |
| No trades in the Journal | Exit sample mode. Check the selected connection, history permissions, date range and filters. Bybit and Binance USD-M are the available history providers. |
| No update button | Check the version beside **Window**. Widen the window to reveal the toolbar. On v0.6.4 or earlier, install the latest package manually once. Source checkouts update through Git. |
| Update verification failed | Keep the current installation. Check connectivity and the release status. Retry later. Never install a file that failed verification. |

Still stuck? Follow the [bug report checklist](../CONTRIBUTING.md#report-a-bug). Use the [private security channel](../SECURITY.md) for sensitive findings.
