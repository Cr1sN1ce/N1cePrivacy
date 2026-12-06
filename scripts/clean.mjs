import { rmSync } from 'node:fs';
import { root } from './project.mjs';

rmSync(root + 'dist', { recursive: true, force: true });
