# N1cePrivacy

N1cePrivacy 1.1.0 is a lightweight desktop browser extension by **Cr1sN1ce** for studying page visibility and focus on authorized test pages. It runs at document start and uses one JavaScript source for both browser editions.

[GitHub Releases](https://github.com/Cr1sN1ce/N1cePrivacy/releases)

| Edition | Verified in real browsers | Other targets |
| --- | --- | --- |
| Chromium | Helium | Chrome, Chromium, Edge, Brave, Opera, Opera GX, Vivaldi, Ungoogled Chromium |
| Gecko | Firefox, Zen | LibreWolf, Waterfox, Floorp, Firefox Developer Edition, Firefox Nightly |

See [Compatibility](docs/COMPATIBILITY.md) for versions and test coverage.

## Installation

- **Chromium** — Extract the Chromium ZIP, open the extensions manager, turn on **Developer mode**, select **Load unpacked**, and choose the folder containing `manifest.json`.
- **Gecko, temporary** — Open `about:debugging`, select **This Firefox**, select **Load Temporary Add-on**, and choose the Gecko ZIP or the extracted `manifest.json`. The add-on is removed on browser restart.
- **Gecko, permanent** — When a signed XPI is available, open `about:addons`, select **Install Add-on From File** from the gear menu, choose the XPI, and confirm. Signing for v1.1.0 is pending.

[Installation and manual verification](docs/INSTALLATION.md)

## Build from source

Install Node.js 22 or newer and run the following commands.

```sh
npm ci
npm run validate
npm run lint
npm test
npm run build
npm run lint:gecko
npm run package
```

The browser-ready folders are in `dist/`. The ZIPs and checksums are in `release/`. See [Development](docs/DEVELOPMENT.md) for browser testing and signing.

## Privacy & Security

The existing `<all_urls>` content-script match gives the extension broad access to browser-permitted pages and frames so it can run at document start. Use it on pages you have permission to test and limit site access where your browser provides that control. The page execution world is required to change the DOM API seen by page scripts. Those scripts can also see or change the resulting behavior.

The extension declares no additional API permissions. It uses no storage, network connections, remote code, analytics, or telemetry and has no mechanism for collecting passwords, personal information, page content, or browsing history. The browser controls access to protected pages and may require users to grant site access.

## Known limitations

The extension overrides `document.hidden`, `document.visibilityState`, and `document.hasFocus()`, and stops selected focus and lifecycle events. This can interfere with autosave, background media handling, focus-based form validation, or page cleanup on navigation. Disable the extension and reload affected pages to restore normal behavior. Browser throttling and other visibility signals remain available to pages. Android, iOS, and Safari are outside the scope of this release.
