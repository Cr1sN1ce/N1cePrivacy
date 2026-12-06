import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { assets, editions, manifestFor, readJSON, root, version } from './project.mjs';

export function validate() {
  assert.match(version, /^\d+\.\d+\.\d+$/);
  const lock = readJSON(root + 'package-lock.json');
  assert.equal(lock.version, version);
  assert.equal(lock.packages[''].version, version);
  const commonKeys = ['content_scripts', 'description', 'manifest_version', 'name', 'version'];
  for (const edition of editions) {
    const template = readJSON(root + 'manifests/' + edition + '.json');
    assert.ok(!Object.hasOwn(template, 'version'), 'Use package.json for the release version');
    const manifest = manifestFor(edition);
    const keys = edition === 'gecko' ? [...commonKeys, 'browser_specific_settings'] : commonKeys;
    assert.deepEqual(Object.keys(manifest).sort(), [...keys].sort());
    assert.equal(manifest.manifest_version, 3);
    assert.equal(manifest.version, version);
    assert.deepEqual(manifest.content_scripts, [{
      matches: ['<all_urls>'], js: assets, run_at: 'document_start', world: 'MAIN', all_frames: true,
    }]);
    for (const file of manifest.content_scripts.flatMap(script => script.js)) {
      assert.ok(statSync(root + 'src/' + file).isFile());
    }
  }
  const { gecko } = manifestFor('gecko').browser_specific_settings;
  assert.equal(gecko.id, 'n1ceprivacy@cr1sn1ce');
  assert.equal(gecko.strict_min_version, '140.0');
  assert.deepEqual(gecko.data_collection_permissions, { required: ['none'] });
}

validate();
