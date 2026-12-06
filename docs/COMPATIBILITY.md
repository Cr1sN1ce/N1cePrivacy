# Compatibility

| Browser | Version tested | Status |
| --- | --- | --- |
| Firefox | 161.0.1 | PASS, temporary add-on through web-ext |
| Zen | 1.25.1b | PASS, temporary add-on through web-ext |
| Helium | 158.0.8127.107 (engine) | PASS, unpacked through Playwright |
| Google Chrome | — | NOT TESTED |
| Chromium | — | NOT TESTED |
| Edge | — | NOT TESTED |
| Brave | — | NOT TESTED |
| Opera | — | NOT TESTED |
| Opera GX | — | NOT TESTED |
| Vivaldi | — | NOT TESTED |
| Ungoogled Chromium | — | NOT TESTED |
| LibreWolf | — | NOT TESTED |
| Waterfox | — | NOT TESTED |
| Floorp | — | NOT TESTED |
| Firefox Developer Edition | — | NOT TESTED |
| Firefox Nightly | — | NOT TESTED |

The headless smoke tests ran in real Windows browsers. They cover local documents, ordinary HTTP frames, reloads, additional tabs, selected synthetic lifecycle and focus events, and a baseline without the add-on. Interactive UI checks, signed XPI installation, and operation at the declared minimum version are NOT TESTED.

Firefox 128 is the technical lower bound for main-world manifest injection. The Gecko manifest sets a provisional desktop minimum of 140.0 for the built-in data declaration. Browser protections govern injection on restricted sites and special documents such as empty frames.

[Content script manifest reference](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/content_scripts) · [Mozilla data consent reference](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/)
