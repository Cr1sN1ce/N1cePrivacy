# Installation and local verification

## Chrome and Helium

1. Extract the Chromium ZIP.
2. Open the extensions manager from the browser menu. In Chrome use `chrome://extensions/`.
3. Enable **Developer mode**, select **Load unpacked**, and open the folder containing `manifest.json`.

## Firefox and Zen

1. Open `about:debugging#/runtime/this-firefox`.
2. Select **Load Temporary Add-on** and choose the Gecko ZIP. You can also extract the ZIP and select `manifest.json`.
3. The temporary extension is removed on browser restart. For permanent installation, obtain the signed XPI, open `about:addons`, select **Install Add-on From File**, select the XPI, and confirm.

## Manual checks

1. Run `node tests/integration/server.mjs --manual` from the project root. Open the printed localhost URL with the extension enabled and grant site access if prompted.
2. The page and its iframe should each report `overrides: [true, true, true]`, `values: [false, "visible", true]`, only the `n1ceprivacy-control` event, and an empty `errors` array.
3. Reload and open the same URL in a new tab. Move focus away from the page and evaluate `[document.hidden, document.visibilityState, document.hasFocus()]` in DevTools to verify the fixed values.
4. Disable the extension in the add-ons manager or remove the temporary add-on in `about:debugging`. Reload and check that both frames show three false override indicators and all probe events. Re-enable or reinstall and repeat.
5. Check the Console for errors and the Network panel for requests. The manual fixture serves documents and a probe script on localhost. The automated Gecko probe also posts its results to localhost. The extension contains no request code.
6. After obtaining a signed XPI, repeat with **Install Add-on From File** and verify persistence after restart.
