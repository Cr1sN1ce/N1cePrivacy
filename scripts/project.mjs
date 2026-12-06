import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const editions = ['chromium', 'gecko'];
export const assets = ['inject.js'];

export function readJSON(path) {
  return JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
}

export const { version } = readJSON(root + 'package.json');

export function manifestFor(edition) {
  return { ...readJSON(root + 'manifests/' + edition + '.json'), version };
}

export function archiveName(edition) {
  const label = edition === 'chromium' ? 'Chromium' : 'Gecko';
  return `N1cePrivacy-${label}-v${version}.zip`;
}
