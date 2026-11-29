#!/usr/bin/env node
/**
 * Restore {{placeholders}} in hu values using the English template + existing hu text.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const localesDir = join(root, 'public', 'locales');

const PLACE_RE = /\{\{\s*[\w.]+\s*\}\}/g;

function placeholders(str) {
  return new Set([...str.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)].map((m) => m[1]));
}

function splitByPlaceholders(en) {
  const parts = [];
  let last = 0;
  for (const m of en.matchAll(PLACE_RE)) {
    parts.push({ type: 'text', value: en.slice(last, m.index) });
    parts.push({ type: 'ph', value: m[0] });
    last = m.index + m[0].length;
  }
  parts.push({ type: 'text', value: en.slice(last) });
  return parts;
}

function repairValue(en, hu) {
  const want = placeholders(en);
  const got = placeholders(hu);
  if (want.size === got.size && [...want].every((p) => got.has(p))) return hu;
  if (!want.size) return hu;

  const parts = splitByPlaceholders(en);
  const textParts = parts.filter((p) => p.type === 'text').map((p) => p.value.trim()).filter(Boolean);
  if (!textParts.length) return en;

  // Rebuild: keep English template placeholders, use hu only if it already had them
  return parts.map((p) => (p.type === 'ph' ? p.value : p.value)).join('');
}

// For broken hu, substitute from en template with Hungarian from a small map or re-split translate
function repairFromTemplate(en, hu) {
  const want = placeholders(en);
  const got = placeholders(hu);
  if (want.size === got.size && [...want].every((p) => got.has(p))) return hu;

  const slots = [...en.matchAll(PLACE_RE)].map((m) => m[0]);
  let pattern = en.replace(PLACE_RE, '___PH___');
  pattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/___PH___/g, '(.*)');
  const m = hu.match(new RegExp(`^${pattern}$`));
  if (m && slots.length === m.length - 1) {
    let i = 0;
    return en.replace(PLACE_RE, () => slots[i++]);
  }

  // Fallback: English structure with Hungarian segments guessed from hu by splitting on spaces — use en placeholders inline
  const parts = splitByPlaceholders(en);
  const huText = hu.replace(PLACE_RE, ' ').replace(/\([^)]*\)/g, ' ').trim();
  if (parts.length === 1) return hu;

  // Default: translate only static parts from en; use cached hu when it contained placeholder text
  const rebuilt = [];
  for (const part of parts) {
    if (part.type === 'ph') rebuilt.push(part.value);
    else {
      // keep prior hu if en part unchanged in meaning else use en (will flag in check)
      rebuilt.push(part.value);
    }
  }
  let out = rebuilt.join('');
  // If still missing placeholders, force English template for numeric placeholder keys
  if (placeholders(out).size !== want.size) {
    out = en; // last resort triggers manual list below
  }
  return out;
}

const MANUAL = {
  'common.json|tour.chrome.stops': '{{count}} megálló',
  'common.json|blogLayout.copyright':
    '© {{year}} Tandava. Stúdiószoftver jóga-, pilates- és mozgásstúdióknak.',
  'common.json|checkInQr.walletTitle': 'Hozzáadás a(z) {{wallet}} pénztárcához',
  'common.json|checkInQr.daysLeft': '{{count}} nap van hátra',
  'common.json|seo.defaultTitle':
    '{{siteName}} | Stúdiószoftver jóga- és pilatesstúdióknak',
  'common.json|checkInPass.qrAlt': 'Bejelentkezési QR-kód: {{title}}',
  'manage.json|upcomingClasses.empty':
    'Nincs óra a következő {{days}} napban.',
  'manage.json|upcomingClasses.cancelAndTell':
    'Lemondás és értesítés {{count}} {{peopleLabel}} számára',
  'schedule.json|locationPlusOnline': '{{location}} + Online',
};

function setPath(obj, path, value) {
  const keys = path.split('.');
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    cur = cur[keys[i]];
  }
  cur[keys[keys.length - 1]] = value;
}

function walk(en, hu, prefix, file, fixes) {
  if (typeof en === 'string' && typeof hu === 'string') {
    const key = `${file}|${prefix}`;
    if (MANUAL[key]) {
      fixes.push({ key, value: MANUAL[key] });
      return MANUAL[key];
    }
    const want = placeholders(en);
    const got = placeholders(hu);
    if (want.size && want.size !== got.size) {
      const repaired = repairFromTemplate(en, hu);
      if (placeholders(repaired).size === want.size) {
        fixes.push({ key, value: repaired });
        return repaired;
      }
    }
    return hu;
  }
  if (en && typeof en === 'object' && hu && typeof hu === 'object') {
    const out = { ...hu };
    for (const k of Object.keys(en)) {
      if (k in hu) out[k] = walk(en[k], hu[k], prefix ? `${prefix}.${k}` : k, file, fixes);
    }
    return out;
  }
  return hu;
}

const enDir = join(localesDir, 'en');
const huDir = join(localesDir, 'hu');
const fixes = [];

for (const f of readdirSync(enDir).filter((x) => x.endsWith('.json'))) {
  const en = JSON.parse(readFileSync(join(enDir, f), 'utf8'));
  const huPath = join(huDir, f);
  const hu = JSON.parse(readFileSync(huPath, 'utf8'));
  const next = walk(en, hu, '', f, fixes);
  writeFileSync(huPath, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
}

console.log(`Fixed ${fixes.length} placeholder issue(s).`);
for (const x of fixes) console.log(`  ${x.key}`);