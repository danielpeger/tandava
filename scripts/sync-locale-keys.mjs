#!/usr/bin/env node
/**
 * Copy missing keys from public/locales/en into every other locale directory.
 * Existing translated values are left unchanged; only missing keys are filled
 * from English so `npm run check:locales` keeps 100% key coverage.
 *
 * Usage: node scripts/sync-locale-keys.mjs [--dry-run]
 */

import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const localesDir = join(root, 'public', 'locales');
const dryRun = process.argv.includes('--dry-run');

function deepMergeMissing(target, source) {
  let changed = false;
  for (const [key, value] of Object.entries(source)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if (!target[key] || typeof target[key] !== 'object') {
        target[key] = {};
        changed = true;
      }
      if (deepMergeMissing(target[key], value)) changed = true;
    } else if (!(key in target)) {
      target[key] = value;
      changed = true;
    }
  }
  return changed;
}

const enDir = join(localesDir, 'en');
const namespaces = readdirSync(enDir).filter((f) => f.endsWith('.json'));

const enData = {};
for (const ns of namespaces) {
  enData[ns] = JSON.parse(readFileSync(join(enDir, ns), 'utf8'));
}

const locales = readdirSync(localesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== 'en')
  .map((d) => d.name)
  .sort();

let filesUpdated = 0;

for (const locale of locales) {
  const dir = join(localesDir, locale);
  for (const ns of namespaces) {
    const path = join(dir, ns);
    const en = enData[ns];
    let localeJson = {};
    if (existsSync(path)) {
      localeJson = JSON.parse(readFileSync(path, 'utf8'));
    }
    const before = JSON.stringify(localeJson);
    const changed = deepMergeMissing(localeJson, en);
    const after = JSON.stringify(localeJson);
    if (changed && before !== after) {
      filesUpdated += 1;
      if (!dryRun) {
        writeFileSync(path, `${JSON.stringify(localeJson, null, 2)}\n`, 'utf8');
      }
      console.log(`${dryRun ? '[dry-run] ' : ''}Updated ${locale}/${ns}`);
    } else if (!existsSync(path)) {
      filesUpdated += 1;
      if (!dryRun) {
        writeFileSync(path, `${JSON.stringify(en, null, 2)}\n`, 'utf8');
      }
      console.log(`${dryRun ? '[dry-run] ' : ''}Created ${locale}/${ns} from en`);
    }
  }
}

console.log(`\n${dryRun ? 'Would update' : 'Updated'} ${filesUpdated} file(s).`);