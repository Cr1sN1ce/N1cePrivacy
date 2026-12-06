import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { unzipSync } from 'fflate';
import { archiveName, editions, manifestFor, root } from '../../scripts/project.mjs';

test('both ZIPs are reproducible and contain only valid release files at their root', () => {
  const build = () => execFileSync(process.execPath, ['scripts/package.mjs'], { cwd: root });
  const archive = edition => readFileSync(root + 'release/' + archiveName(edition));
  build();
  const initial = editions.map(archive);
  build();
  const sums = readFileSync(root + 'release/SHA256SUMS.txt', 'utf8');
  for (const [index, edition] of editions.entries()) {
    const bytes = archive(edition);
    assert.deepEqual(bytes, initial[index]);
    assert.ok(bytes.length < 50_000);
    const files = unzipSync(bytes);
    assert.deepEqual(Object.keys(files).sort(), ['inject.js', 'manifest.json']);
    const json = Buffer.from(files['manifest.json']).toString('utf8');
    assert.deepEqual(JSON.parse(json), manifestFor(edition));
    assert.deepEqual(Buffer.from(files['inject.js']), readFileSync(root + 'src/inject.js'));
    assert.ok(sums.includes(createHash('sha256').update(bytes).digest('hex') + '  ' + archiveName(edition)));
  }
});
