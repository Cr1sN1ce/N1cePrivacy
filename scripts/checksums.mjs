import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { archiveName, editions, root } from './project.mjs';

export function writeChecksums() {
  const directory = root + 'release/';
  const names = new Set([...editions.map(archiveName), archiveName('gecko').replace(/\.zip$/, '.xpi')]);
  const lines = readdirSync(directory).filter(name => names.has(name)).sort().map(name => {
    const hash = createHash('sha256').update(readFileSync(directory + name)).digest('hex');
    return hash + '  ' + name;
  });
  writeFileSync(directory + 'SHA256SUMS.txt', lines.join('\n') + '\n');
}
