#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const localesDir = join(root, 'public', 'locales');
const overridesPath = join(dirname(fileURLToPath(import.meta.url)), 'hu-overrides.json');

const SHARED = new Set([
  'google', 'apple', 'paypal', 'venmo', 'zelle', 'cash app', 'stripe', 'supabase', 'sentry',
  'tandava', 'sms', 'utm', 'workshop', 'min', 'email', 'e-mail', 'home', 'dashboard',
  'community', 'powered by', 'blog', 'github', 'admin', 'csv', 'json', 'facebook', 'yelp',
  'twilio', 'youtube', 'messagebird', 'google business', 'quickbooks iif', 'excel (xlsx)',
  'supabase url', 'sentry dsn', 'auth token', 'sg.xxxxxx', 'sku', 'roi', 'vendor', 'qty',
  'import', 'export', 'on', 'off', 'skip', 'attribution', 'wellness', 'apparel',
  'marketplace', 'facebook pixel id', 'resend', 'tonelcon', '16.1k', 's161k',
]);

function looksUntranslated(en, loc) {
  if (en !== loc) return false;
  const v = String(loc).trim().toLowerCase();
  if (!v || SHARED.has(v)) return false;
  if (!/[a-z]/i.test(v.replace(/\{\{[^}]*\}\}/g, ''))) return false;
  return true;
}

const overrides = existsSync(overridesPath)
  ? JSON.parse(readFileSync(overridesPath, 'utf8'))
  : {};

function deepApply(en, hu) {
  if (typeof en === 'string' && typeof hu === 'string') {
    if (looksUntranslated(en, hu) && overrides[en]) return overrides[en];
    return hu;
  }
  if (en && typeof en === 'object' && hu && typeof hu === 'object') {
    const out = { ...hu };
    for (const key of Object.keys(en)) {
      if (key in hu) out[key] = deepApply(en[key], hu[key]);
    }
    return out;
  }
  return hu;
}

const enDir = join(localesDir, 'en');
const huDir = join(localesDir, 'hu');
let applied = 0;

for (const f of readdirSync(enDir).filter((x) => x.endsWith('.json'))) {
  const en = JSON.parse(readFileSync(join(enDir, f), 'utf8'));
  const huPath = join(huDir, f);
  const before = readFileSync(huPath, 'utf8');
  const hu = deepApply(en, JSON.parse(before));
  const after = JSON.stringify(hu, null, 2) + '\n';
  if (after !== before) {
    writeFileSync(huPath, after, 'utf8');
    applied++;
    console.log(`Updated ${f}`);
  }
}
console.log(`Done (${Object.keys(overrides).length} overrides, ${applied} files).`);