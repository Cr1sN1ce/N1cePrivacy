import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { root } from '../../scripts/project.mjs';
import { serveFixture } from './server.mjs';

const [edition, binary] = process.argv.slice(2);
if (!['chromium', 'gecko'].includes(edition) || !binary) {
  throw new Error('Usage: npm run test:browser -- <chromium|gecko> <browser-executable>');
}
const expectedSignals = ['visibilitychange', 'webkitvisibilitychange', 'blur', 'focusout', 'pagehide', 'freeze'];
const fixture = await serveFixture();

function check(result, active) {
  assert.deepEqual(result.overrides, [active, active, active]);
  if (active) assert.deepEqual(result.values, [false, 'visible', true]);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.observed, [...(active ? [] : expectedSignals), 'n1ceprivacy-control']);
}

async function chromiumProbe() {
  const extension = process.env.CHROMIUM_EXTENSION_DIR || root + 'dist/chromium';
  const profile = await mkdtemp(join(tmpdir(), 'n1ceprivacy-chromium-'));
  const launch = active => chromium.launchPersistentContext(profile, {
    executablePath: binary,
    args: active ? ['--disable-extensions-except=' + extension, '--load-extension=' + extension] : ['--disable-extensions'],
  });

  try {
    for (const active of [true, false]) {
      const context = await launch(active);
      const errors = [];
      const unexpectedRequests = [];
      await context.route('**/*', route => {
        if (new URL(route.request().url()).origin === fixture.url) return route.continue();
        unexpectedRequests.push(route.request().url());
        return route.abort();
      });
      try {
        const page = await context.newPage();
        page.on('pageerror', error => errors.push(error.message));
        const probe = async target => {
          for (const locator of [target.locator('#result'), target.frameLocator('iframe').locator('#result')]) {
            await locator.waitFor();
            check(JSON.parse(await locator.textContent()), active);
          }
        };
        await page.goto(fixture.url);
        await probe(page);
        await page.reload();
        await probe(page);
        const newTab = await context.newPage();
        newTab.on('pageerror', error => errors.push(error.message));
        await newTab.goto(fixture.url);
        await probe(newTab);
        assert.deepEqual(errors, []);
        assert.deepEqual(unexpectedRequests, []);
      } finally {
        await context.close();
      }
    }
  } finally {
    await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 });
  }
}

async function geckoProbe() {
  const profile = await mkdtemp(join(tmpdir(), 'n1ceprivacy-gecko-'));
  try {
    for (const active of [true, false]) {
      const run = active ? 'active' : 'baseline';
      const url = fixture.url + '/?run=' + run;
      const command = active ? process.execPath : binary;
      const args = active ? [
        root + 'node_modules/web-ext/bin/web-ext.js', 'run', '--source-dir', root + 'dist/gecko',
        '--firefox', binary, '--no-input', '--no-reload', '--no-config-discovery',
        '--pref=browser.startup.page=0',
        '--start-url', url + '&tab=1', url + '&tab=2', '--args=-headless',
      ] : ['-headless', '-no-remote', '-profile', profile, '-url', url + '&tab=1', '-new-tab', url + '&tab=2'];
      const child = spawn(command, args, { env: { ...process.env, NO_UPDATE_NOTIFIER: '1' } });
      let log = '';
      let processError;
      child.on('error', error => { processError = error; });
      child.stdout.on('data', data => { log += data; });
      child.stderr.on('data', data => { log += data; });
      try {
        const deadline = Date.now() + 30_000;
        const matched = new Map();
        while (matched.size < 8 && Date.now() < deadline && child.exitCode === null && !processError) {
          for (const { params, value } of fixture.results) {
            if (params.get('run') !== run || value.overrides[0] !== active) continue;
            check(value, active);
            matched.set([params.get('tab'), params.has('frame'), params.has('reloaded')].join('/'), value);
          }
          if (matched.size < 8) await delay(100);
        }
        if (processError) throw processError;
        console.log(log.trim());
        assert.equal(matched.size, 8, 'Expected top document and iframe on two tabs, before and after reload.');
      } finally {
        if (process.platform === 'win32' && child.pid && child.exitCode === null) {
          const stop = spawn('taskkill.exe', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
          await new Promise(resolve => { stop.once('close', resolve); stop.once('error', resolve); });
        } else {
          child.kill();
        }
      }
    }
  } finally {
    await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 });
  }
}

try {
  await (edition === 'gecko' ? geckoProbe() : chromiumProbe());
  assert.ok(fixture.requests.every(request => [
    'GET /', 'GET /probe.js', 'GET /favicon.ico', 'POST /result',
  ].includes(request)));
  console.log('PASS ' + binary + ' (startup, reload, new tab, iframe, baseline)');
} finally {
  fixture.server.closeAllConnections();
  fixture.server.close();
}
