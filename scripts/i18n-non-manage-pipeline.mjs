#!/usr/bin/env node
/**
 * Add useTranslation + extract UI literals for non-manage pages.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = path.join(root, 'src/pages');

function listPageFiles() {
  const out = [];
  function walk(dir, rel = '') {
    for (const name of fs.readdirSync(dir)) {
      const fp = path.join(dir, name);
      const relPath = rel ? `${rel}/${name}` : name;
      if (fs.statSync(fp).isDirectory()) {
        if (name === 'manage' || name === 'admin') continue;
        walk(fp, relPath);
      } else if (name.endsWith('.tsx')) {
        out.push(relPath);
      }
    }
  }
  walk(pagesDir);
  return out.sort();
}

function resolveLocale(rel) {
  if (rel.startsWith('auth/')) {
    const base = rel.replace(/^auth\//, '').replace(/\.tsx$/, '');
    const id = base.charAt(0).toLowerCase() + base.slice(1);
    if (id === 'resetConfirm') return { ns: 'auth', segments: ['resetConfirm'] };
    return { ns: 'auth', segments: ['pages', id] };
  }
  if (rel === 'Schedule.tsx' || rel === 'MySchedule.tsx') {
    const id = rel === 'Schedule.tsx' ? 'browse' : 'my';
    return { ns: 'schedule', segments: ['pages', id] };
  }
  if (rel === 'ExpressBooking.tsx' || rel === 'SaveDetails.tsx' || rel === 'Kiosk.tsx') {
    const id = rel.replace(/\.tsx$/, '').charAt(0).toLowerCase() + rel.replace(/\.tsx$/, '').slice(1);
    return { ns: 'booking', segments: ['pages', id] };
  }
  const parts = rel.replace(/\.tsx$/, '').split('/');
  if (parts.length === 1) {
    const id = parts[0].charAt(0).toLowerCase() + parts[0].slice(1);
    return { ns: 'common', segments: ['pages', id] };
  }
  const file = parts.pop();
  const fileId = file.charAt(0).toLowerCase() + file.slice(1);
  const group = parts[0];
  return { ns: 'common', segments: ['pages', group, fileId] };
}

function toKey(str, used) {
  let k = str
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8)
    .map((w, i) =>
      i === 0
        ? w.toLowerCase().replace(/[^a-z0-9]/gi, '')
        : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase().replace(/[^a-z0-9]/gi, ''),
    )
    .join('');
  if (!k) k = 'text';
  if (/^\d/.test(k)) k = `s${k}`;
  let candidate = k.slice(0, 48);
  let n = 2;
  while (used.has(candidate)) candidate = `${k.slice(0, 40)}${n++}`;
  used.add(candidate);
  return candidate;
}

function shouldSkip(s) {
  if (!s || s.length < 2) return true;
  if (s.length > 200) return true;
  if (/[{}$`]/.test(s)) return true;
  if (/^https?:\/\//.test(s)) return true;
  if (/^\/[\w]/.test(s)) return true;
  if (/^VITE_/.test(s)) return true;
  if (/^\d+(\.\d+)?%?$/.test(s)) return true;
  if (/^\$[\d,]+$/.test(s)) return true;
  if (/^[A-Z][a-z]+ [A-Z]/.test(s) && s.includes('Flow')) return false;
  return false;
}

function extract(content) {
  const found = new Set();
  for (const m of content.matchAll(/\b(title|placeholder|aria-label)="([^"]+)"/g)) found.add(m[2]);
  for (const m of content.matchAll(/\b(title|description): "([^"]+)"/g)) found.add(m[2]);
  for (const m of content.matchAll(/<SEOHead[^>]*title="([^"]+)"/g)) found.add(m[1]);
  for (const m of content.matchAll(
    /<(?:h1|h2|h3|p|span|option|CardTitle|CardDescription|Label|Button|TabsTrigger|SelectItem|DialogTitle|AlertTitle|AlertDescription)[^>]*>\s*\{?["']?([^<{}$"'][\s\S]{0,150}?)\}?["']?\s*<\//g,
  )) {
    const t = m[1].trim().replace(/^["']|["']$/g, '');
    if (t && !t.includes('\n') && !t.startsWith('t(')) found.add(t);
  }
  for (const m of content.matchAll(
    /<(?:h1|h2|h3|p|span|option|CardTitle|CardDescription|Label|Button|TabsTrigger|SelectItem|DialogTitle)[^>]*>\s*([^<{}$][^<]{0,150}?)\s*<\//g,
  )) {
    const t = m[1].trim();
    if (t && !t.includes('\n') && !t.includes('&&')) found.add(t);
  }
  return [...found].filter((s) => !shouldSkip(s));
}

function escRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function flatten(obj, prefix = '') {
  return Object.entries(obj).reduce((acc, [key, value]) => {
    const p = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(acc, flatten(value, p));
    } else if (typeof value === 'string' && value) {
      acc[p] = value;
    }
    return acc;
  }, {});
}

function getNested(obj, segments) {
  let cur = obj;
  for (const s of segments) {
    if (!cur[s]) cur[s] = {};
    cur = cur[s];
  }
  return cur;
}

function apply(content, pairs) {
  let out = content;
  for (const [key, value] of pairs) {
    if (value.includes('{{')) continue;
    const re = escRe(value);
    out = out.replace(new RegExp(`title="${re}"`, 'g'), `title={t("${key}")}`);
    out = out.replace(new RegExp(`placeholder="${re}"`, 'g'), `placeholder={t("${key}")}`);
    out = out.replace(new RegExp(`aria-label="${re}"`, 'g'), `aria-label={t("${key}")}`);
    out = out.replace(new RegExp(`title: "${re}"`, 'g'), `title: t("${key}")`);
    out = out.replace(new RegExp(`description: "${re}"`, 'g'), `description: t("${key}")`);
    out = out.replace(new RegExp(`<SEOHead([^>]*) title="${re}"`, 'g'), `<SEOHead$1 title={t("${key}")}`);
    if (!value.includes('"') && !value.includes("'")) {
      out = out.replace(new RegExp(`>\\s*${re}\\s*<`, 'g'), `>{t("${key}")}<`);
    }
  }
  return out;
}

function wireHooks(content, ns) {
  if (!content.includes('useTranslation')) {
    const imports = [...content.matchAll(/\nimport .+;\n/g)];
    if (imports.length) {
      const last = imports[imports.length - 1][0];
      const idx = content.indexOf(last) + last.length;
      content = content.slice(0, idx) + `import { useTranslation } from "react-i18next";\n` + content.slice(idx);
    } else {
      content = `import { useTranslation } from "react-i18next";\n` + content;
    }
  }

  const hook = `const { t } = useTranslation("${ns}");`;
  const inject = (bodyOpen) => `${bodyOpen}\n  ${hook}\n`;

  content = content.replace(
    /^(\s*)(export default )?function ([A-Z][\w]*)\(([^)]*)\) \{\n(?!\s*const \{ t \} = useTranslation)/gm,
    (_, indent, exp, name, params) => `${indent}${exp ?? ''}function ${name}(${params}) {\n${indent}  ${hook}\n`,
  );

  content = content.replace(
    /^(\s*)(export )?const ([A-Z][\w]*) = \(([^)]*)\) => \{\n(?!\s*const \{ t \} = useTranslation)/gm,
    (_, indent, exp, name, params) =>
      `${indent}${exp ?? ''}const ${name} = (${params}) => {\n${indent}  ${hook}\n`,
  );

  return content;
}

const localeCache = {};
function loadLocale(ns) {
  if (!localeCache[ns]) {
    const fp = path.join(root, 'public/locales/en', `${ns}.json`);
    localeCache[ns] = JSON.parse(fs.readFileSync(fp, 'utf8'));
  }
  return localeCache[ns];
}

function saveLocales() {
  for (const [ns, data] of Object.entries(localeCache)) {
    const fp = path.join(root, 'public/locales/en', `${ns}.json`);
    fs.writeFileSync(fp, JSON.stringify(data, null, 2) + '\n');
  }
}

if (!localeCache.common) loadLocale('common');
if (!localeCache.booking) loadLocale('booking');
if (!localeCache.schedule) loadLocale('schedule');
if (!localeCache.auth) loadLocale('auth');

const sharedActions = {
  save: 'Save',
  cancel: 'Cancel',
  loading: 'Loading...',
  tryAgain: 'Try again',
  close: 'Close',
  back: 'Back',
  search: 'Search',
};
const common = loadLocale('common');
if (!common.pageShared) common.pageShared = sharedActions;

let fileCount = 0;
for (const rel of listPageFiles()) {
  const fp = path.join(pagesDir, rel);
  let content = fs.readFileSync(fp, 'utf8');
  if (content.includes('useTranslation')) continue;

  const { ns, segments } = resolveLocale(rel);
  const locale = loadLocale(ns);
  const bucket = getNested(locale, segments);

  content = wireHooks(content, ns);

  const used = new Set(Object.keys(bucket));
  for (const str of extract(content)) {
    const flat = flatten(locale);
    const existing = Object.entries(flat).find(([, v]) => v === str);
    if (existing) continue;
    if (Object.values(sharedActions).includes(str)) continue;
    bucket[toKey(str, used)] = str;
  }

  const pairs = Object.entries(flatten(locale)).sort((a, b) => b[1].length - a[1].length);
  content = apply(content, pairs);
  fs.writeFileSync(fp, content);
  fileCount++;
  console.log('wired:', rel, `(${ns})`);
}

saveLocales();
console.log('done:', fileCount, 'files');