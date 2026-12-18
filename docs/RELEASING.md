# Build and publish desktop updates

[README](../README.md) · [Contributing](../CONTRIBUTING.md) · [Security](../SECURITY.md)

This guide is for maintainers. To update an installed copy, use the [in-app updater](../README.md#profiles-and-updates).

## Build locally

Use Node.js 22 in a clean checkout and run `npm ci`, `npm run setup` and `npm test`. On the matching OS, use the appropriate packaging command.

| Target | Command |
| --- | --- |
| Windows x64 | `npm run dist -- --win --x64` |
| Linux x64 | `npm run dist -- --linux --x64` |
| Apple silicon | `npm run dist -- --mac --arm64` |
| Intel Mac | `npm run dist -- --mac --x64` |

On macOS, first prepare the icon as the [desktop workflow](../.github/workflows/desktop.yml) does.

```sh
mkdir -p build
sips -z 1024 1024 public/static/schizo/icon.png --out build/icon.png
```

Check [electron-builder.yml](../electron-builder.yml) for included files, package names and platform settings. Local packaging writes to `dist/` and does not publish.

## Prepare a draft

1. Choose a new stable three-part version. Keep `package.json` and `package-lock.json` aligned. Confirm the intended commit is on the release branch.
2. Run **Actions → Desktop installers → Run workflow** on `main`. Review the Windows, Linux and both Mac jobs and their application checks.
3. Confirm the draft targets the reviewed commit and has exactly the five expected installers and `SHA256SUMS.txt`. Download the draft files into an empty verification directory.
4. Independently calculate the SHA-256 hash of each installer. Compare each filename and digest with both the draft checksums and the corresponding build output. Stop on a mismatch, missing platform or unexpected extra package.

## Sign the update manifest

The updater verifies an Ed25519 signature with the public key in [update-release.cjs](../electron/update-release.cjs). On the signing machine, run the [signing helper](../scripts/sign-desktop-update.mjs) from the matching checkout. Supply the release private key in PEM format through standard input using your protected key store. Keep the private key outside the repository, build artifacts, command history and logs.

```sh
node scripts/sign-desktop-update.mjs /path/to/verified/SHA256SUMS.txt
```

The command expects key material on standard input. It writes `schizo-update.json` beside the checksum file and verifies the signature against the embedded public key. It refuses to overwrite an existing manifest. Attach the new manifest to the same draft. Never upload the private key.

The manifest authenticates updates to clients that already trust the bundled key. It does not provide Windows publisher signing or Apple notarization.

## Publish and verify

Publish the verified draft as the latest stable release. Confirm all five packages, the checksum file and the signed manifest are publicly accessible. Then run **Actions → Verify public downloads** from the corresponding source revision on `main`.

The [verification workflow](../.github/workflows/verify-downloads.yml) fetches the public packages, compares the manifest and hashes, and opens a temporary workspace on each target. It does not test live order execution. Separately test upgrade behavior with isolated profiles, including deferring the restart and reopening saved layouts.

## Maintaining a fork

Before distributing your own builds, set your own release URL and Ed25519 verification key in [update-release.cjs](../electron/update-release.cjs). Review the application ID, desktop profile path, loopback port, artifact names, workflow URLs and README links. Use a separate signing key. Test that your client accepts your manifest and rejects signatures from another release channel.
