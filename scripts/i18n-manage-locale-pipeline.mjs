#!/usr/bin/env node
/**
 * Extract UI literals from manage pages into manage.json (pages.<id>.*),
 * then apply t() replacements safely. Does not modify function signatures.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const manageDir = path.join(root, 'src/pages/manage');
const localePath = path.join(root, 'public/locales/en/manage.json');

function pageId(filename) {
  const base = filename.replace(/\.tsx$/, '');
  if (base === 'Dashboard') return 'demoDashboard';
  if (base.startsWith('Live')) return base.charAt(0).toLowerCase() + base.slice(1);
  if (base.startsWith('Manage')) return base.charAt(0).toLowerCase() + base.slice(1);
  return base.charAt(0).toLowerCase() + base.slice(1);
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
  return false;
}

function extract(content) {
  const found = new Set();
  for (const m of content.matchAll(/\b(title|placeholder|aria-label)="([^"]+)"/g)) found.add(m[2]);
  for (const m of content.matchAll(/\b(title|description): "([^"]+)"/g)) found.add(m[2]);
  for (const m of content.matchAll(/<SEOHead title="([^"]+)"/g)) found.add(m[1]);
  for (const m of content.matchAll(
    /<(?:h1|h2|h3|p|span|option|CardTitle|CardDescription|Label|Button|TabsTrigger|SelectItem)[^>]*>\s*([^<{}$][^<]{0,150}?)\s*<\//g,
  )) {
    const t = m[1].trim();
    if (t && !t.includes('\n')) found.add(t);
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
    out = out.replace(new RegExp(`<SEOHead title="${re}"`, 'g'), `<SEOHead title={t("${key}")}`);
    out = out.replace(new RegExp(`>\\s*${re}\\s*<`, 'g'), `>{t("${key}")}<`);
  }
  return out;
}

const manage = JSON.parse(fs.readFileSync(localePath, 'utf8'));
if (!manage.shared) {
  manage.shared = {
    checkDetails: 'Check the details',
    notSaved: 'Not saved',
    saved: 'Saved',
    off: 'Off',
    save: 'Save',
    cancel: 'Cancel',
    export: 'Export',
    edit: 'Edit',
    delete: 'Delete',
    add: 'Add',
    close: 'Close',
    loading: 'Loading...',
    tryAgain: 'Try again',
    connectSupabase: 'Connect Supabase to edit studio details.',
    configured: 'Configured',
    notSet: 'Not Set',
  };
}
if (!manage.pages) manage.pages = {};

for (const file of fs.readdirSync(manageDir).filter((f) => f.endsWith('.tsx'))) {
  const id = pageId(file);
  const fp = path.join(manageDir, file);
  let content = fs.readFileSync(fp, 'utf8');
  if (!content.includes('useTranslation')) continue;

  const used = new Set(Object.keys(manage.pages[id] ?? {}));
  for (const str of extract(content)) {
    const flat = flatten(manage);
    const existing = Object.entries(flat).find(([, v]) => v === str);
    if (existing) continue;
    if (!manage.pages[id]) manage.pages[id] = {};
    manage.pages[id][toKey(str, used)] = str;
  }

  const pairs = Object.entries(flatten(manage)).sort((a, b) => b[1].length - a[1].length);
  const next = apply(content, pairs);
  fs.writeFileSync(fp, next);
}

fs.writeFileSync(localePath, JSON.stringify(manage, null, 2) + '\n');
console.log('pipeline complete, pages locales:', Object.keys(manage.pages).length);