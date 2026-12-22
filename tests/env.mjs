// Shared by every script here: screenshots go to tests/out, which git ignores.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
export const ROOT = fileURLToPath(new URL('../', import.meta.url)), PAGE = new URL('../dist/index.html', import.meta.url).href;
const out = fileURLToPath(new URL('./out/', import.meta.url));
for (const d of ['', 'md', 'ph', 'cmp']) fs.mkdirSync(out + d, { recursive: true });
process.chdir(out);
