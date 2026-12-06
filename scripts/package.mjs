import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { zipSync } from 'fflate';
import { archiveName, assets, editions, root } from './project.mjs';
import { writeChecksums } from './checksums.mjs';
import './build.mjs';

mkdirSync(root + 'release', { recursive: true });
for (const edition of editions) {
  const files = Object.fromEntries(['manifest.json', ...assets].map(file => [
    file,
    readFileSync(root + 'dist/' + edition + '/' + file),
  ]));
  const zip = zipSync(files, { level: 9, mtime: new Date(2020, 0, 1) });
  writeFileSync(root + 'release/' + archiveName(edition), zip);
}
writeChecksums();
