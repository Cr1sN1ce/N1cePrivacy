import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { archiveName, root } from './project.mjs';
import { writeChecksums } from './checksums.mjs';
import './package.mjs';

if (!process.env.AMO_JWT_ISSUER || !process.env.AMO_JWT_SECRET) {
  throw new Error('Set AMO_JWT_ISSUER and AMO_JWT_SECRET before signing.');
}

const directory = mkdtempSync(join(tmpdir(), 'n1ceprivacy-sign-'));
try {
  const result = spawnSync(process.execPath, [
    root + 'node_modules/web-ext/bin/web-ext.js', 'sign',
    '--channel', 'unlisted', '--source-dir', root + 'dist/gecko', '--artifacts-dir', directory,
  ], {
    stdio: 'inherit',
    env: {
      ...process.env,
      WEB_EXT_API_KEY: process.env.AMO_JWT_ISSUER,
      WEB_EXT_API_SECRET: process.env.AMO_JWT_SECRET,
    },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Mozilla signing failed.');
  const packages = readdirSync(directory).filter(name => name.endsWith('.xpi'));
  if (packages.length !== 1) throw new Error('Expected one signed XPI.');
  copyFileSync(join(directory, packages[0]), root + 'release/' + archiveName('gecko').replace(/\.zip$/, '.xpi'));
  writeChecksums();
} finally {
  rmSync(directory, { recursive: true, force: true });
}
