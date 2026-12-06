import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { root, version } from './project.mjs';

const report = JSON.parse(execFileSync(process.execPath, [
  root + 'node_modules/web-ext/bin/web-ext.js', 'lint', '--source-dir', root + 'dist/gecko',
  '--self-hosted', '--output', 'json', '--no-config-discovery',
], { encoding: 'utf8', env: { ...process.env, NO_UPDATE_NOTIFIER: '1' } }));

assert.equal(report.metadata.version, version);
assert.equal(report.summary.errors, 0);
assert.equal(report.summary.notices, 0);
for (const warning of report.warnings) {
  // web-ext also applies the desktop minimum to Android. This project targets desktop only.
  assert.equal(warning.code, 'KEY_FIREFOX_ANDROID_UNSUPPORTED_BY_MIN_VERSION');
  assert.equal(warning.file, 'manifest.json');
  assert.match(warning.description, /gecko\.data_collection_permissions/);
  console.log('Out-of-scope Android warning: ' + warning.description);
}
console.log('Gecko desktop manifest passed Mozilla web-ext lint.');
