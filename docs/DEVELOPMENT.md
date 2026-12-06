# Development

Use Node.js 22 or newer and npm on Windows PowerShell or Linux. Use `npm.cmd` if PowerShell blocks script wrappers.

```sh
npm ci
npm run clean
npm run validate
npm run lint
npm run build
npm run build:chromium
npm run build:gecko
npm run lint:gecko
npm run test
npm run package
```

Set the version in `package.json` and update the lockfile when releasing. The manifest templates are versionless. Both builds share `src/inject.js`. Clean clears the unpacked build directories. Packaging puts the extension files at the ZIP root and uses fixed timestamps for repeatable bytes. Mozilla desktop lint records a mobile warning because Android introduced the data declaration later than desktop.

## Browser smoke tests

Run a build first, then pass the executable of a locally installed desktop browser.

```sh
npm run test:browser -- gecko "/path/to/firefox"
npm run test:browser -- chromium "/path/to/chrome"
```

The Gecko probe installs through Mozilla web-ext. The Chromium probe uses Playwright. Both use temporary profiles and a loopback fixture. For interactive checks see [Installation](INSTALLATION.md).

## Signing Gecko

1. Obtain [AMO API credentials](https://addons.mozilla.org/developers/addon/api/key/) from the account that owns `n1ceprivacy@cr1sn1ce`, or confirm the ID is available for the initial submission.
2. Set `AMO_JWT_ISSUER` and `AMO_JWT_SECRET` through the local environment or the GitHub repository secrets.
3. Run `npm run sign:gecko`. It builds and submits the Gecko package using `web-ext sign --channel unlisted`, saves the returned XPI under `release/`, and updates SHA-256 checksums. Wait for Mozilla approval if review is required.
4. Install the signed XPI in Firefox and Zen, verify restart persistence, and review the draft release before publishing.

v1.1.0 signing is **PENDING**. AMO credentials were unavailable during release preparation. [Mozilla signing and distribution](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/)

## CI and releases

Pushes and pull requests trigger validation on Linux and Windows. Version tags trigger package generation, conditional Gecko signing, and a draft GitHub Release with built artifacts.
