#!/usr/bin/env node
/**
 * Remove i18n-extractor junk (code identifiers) from en + all locale JSON files.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const localesDir = join(root, 'public', 'locales');

const ARTIFACT =
  /=>|\.filter\(|\.map\(|\.reduce\(|\.join\(|className|formData\.|mockStudio\.|selectedClass\.|checkedInClass\.|^row\.|^[a-z]+\.[a-zA-Z]+$|^[a-z]+[A-Z][a-zA-Z]*$/;

function prune(node) {
  if (typeof node === 'string') return node;
  if (!node || typeof node !== 'object') return node;
  if (Array.isArray(node)) return node.map(prune);
  const out = {};
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'string' && ARTIFACT.test(value)) continue;
    out[key] = prune(value);
  }
  return out;
}

const locales = readdirSync(localesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

let removed = 0;
for (const locale of locales) {
  const dir = join(localesDir, locale);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const path = join(dir, file);
    const before = JSON.parse(readFileSync(path, 'utf8'));
    const after = prune(before);
    const beforeStr = JSON.stringify(before);
    const afterStr = JSON.stringify(after);
    if (beforeStr !== afterStr) {
      const n =
        (beforeStr.match(/:/g)?.length ?? 0) - (afterStr.match(/:/g)?.length ?? 0);
      removed += Math.max(1, Math.floor(n / 2));
      writeFileSync(path, `${JSON.stringify(after, null, 2)}\n`, 'utf8');
      console.log(`Pruned ${locale}/${file}`);
    }
  }
}
console.log(`Done (~${removed} keys removed).`);