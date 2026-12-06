const signals = ['visibilitychange', 'webkitvisibilitychange', 'blur', 'focusout', 'pagehide', 'freeze'];
const observed = [];
const errors = [];
window.addEventListener('error', event => errors.push(event.message));
window.addEventListener('unhandledrejection', event => errors.push(String(event.reason)));

for (const signal of [...signals, 'n1ceprivacy-control']) {
  document.addEventListener(signal, () => observed.push(signal), { once: true });
  document.dispatchEvent(new Event(signal, { bubbles: true }));
}

const result = {
  overrides: ['hidden', 'visibilityState', 'hasFocus'].map(key => Object.hasOwn(document, key)),
  values: [document.hidden, document.visibilityState, document.hasFocus()],
  observed,
  errors,
};
const parameters = new URLSearchParams(location.search);
const framed = parameters.has('frame');
if (sessionStorage.getItem('n1ceprivacy-reloaded-' + parameters.get('tab'))) {
  parameters.set('reloaded', '1');
}
if (!framed) {
  const iframe = document.createElement('iframe');
  iframe.title = 'Local iframe probe';
  const frameParameters = new URLSearchParams(parameters);
  frameParameters.set('frame', '1');
  iframe.src = '/?' + frameParameters;
  document.body.append(iframe);
}
document.querySelector('#result').textContent = JSON.stringify(result, null, 2);
if (parameters.has('run')) {
  const expectedActive = parameters.get('run') === 'active';
  if (result.overrides[0] !== expectedActive) {
    // web-ext installs after startup. Retry with a fresh document once it is ready.
    if (!framed) setTimeout(() => location.reload(), 500);
  } else {
    const reported = fetch('/result?' + parameters, {
      method: 'POST',
      body: JSON.stringify(result),
    });
    if (framed) {
      reported.then(() => parent.postMessage('frame-reported', location.origin));
    } else if (!parameters.has('reloaded')) {
      window.addEventListener('message', async event => {
        if (event.origin !== location.origin || event.data !== 'frame-reported') return;
        await reported;
        const reloadKey = 'n1ceprivacy-reloaded-' + parameters.get('tab');
        if (!sessionStorage.getItem(reloadKey)) {
          sessionStorage.setItem(reloadKey, '1');
          location.reload();
        }
      });
    }
  }
}
