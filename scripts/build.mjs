import { copyFileSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { assets, editions, manifestFor, root } from './project.mjs';
import './validate.mjs';

const selected = process.argv.slice(2);
if (selected.length > 1 || selected.some(edition => !editions.includes(edition))) {
  throw new Error('Expected chromium or gecko');
}

for (const edition of selected.length ? selected : editions) {
  const target = root + 'dist/' + edition + '/';
  mkdirSync(target, { recursive: true });
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (!entry.isFile()) throw new Error('Unexpected build directory entry: ' + entry.name);
    if (!['manifest.json', ...assets].includes(entry.name)) unlinkSync(target + entry.name);
  }
  for (const file of assets) copyFileSync(root + 'src/' + file, target + file);
  writeFileSync(target + 'manifest.json', JSON.stringify(manifestFor(edition), null, 2) + '\n');
}
