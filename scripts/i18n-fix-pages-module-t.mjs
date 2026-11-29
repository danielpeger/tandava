#!/usr/bin/env node
/** Revert t() in module-level preamble; keep t() inside nested components that already use useTranslation. */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = path.join(root, 'src/pages');

const locales = {};
for (const ns of ['common', 'booking', 'schedule', 'auth']) {
  locales[ns] = JSON.parse(
    fs.readFileSync(path.join(root, 'public/locales/en', `${ns}.json`), 'utf8'),
  );
}

function lookup(key) {
  for (const data of Object.values(locales)) {
    const parts = key.split('.');
    let cur = data;
    for (const p of parts) {
      if (!cur || typeof cur !== 'object') break;
      cur = cur[p];
    }
    if (typeof cur === 'string') return cur;
  }
  return null;
}

function walk(dir, rel = '') {
  const files = [];
  for (const name of fs.readdirSync(dir)) {
    const fp = path.join(dir, name);
    const relPath = rel ? `${rel}/${name}` : name;
    if (fs.statSync(fp).isDirectory()) {
      if (name === 'manage') continue;
      files.push(...walk(fp, relPath));
    } else if (name.endsWith('.tsx')) files.push({ fp, relPath });
  }
  return files;
}

function revertT(segment) {
  return segment.replace(/t\(\s*["']([^"']+)["']\s*\)/g, (m, key) => {
    const val = lookup(key);
    if (!val) return m;
    return JSON.stringify(val);
  });
}

function splitNestedFunctions(preamble) {
  const parts = [];
  const re = /^function (\w+)\([^)]*\) \{/gm;
  let last = 0;
  let m;
  while ((m = re.exec(preamble))) {
    if (m.index > last) parts.push({ type: 'plain', text: preamble.slice(last, m.index) });
    const name = m[1];
    let depth = 1;
    let i = re.lastIndex;
    while (i < preamble.length && depth > 0) {
      if (preamble[i] === '{') depth++;
      else if (preamble[i] === '}') depth--;
      i++;
    }
    const body = preamble.slice(m.index, i);
    parts.push({
      type: body.includes('useTranslation') ? 'hooked' : 'plain',
      text: body,
    });
    last = i;
    re.lastIndex = i;
  }
  if (last < preamble.length) parts.push({ type: 'plain', text: preamble.slice(last) });
  return parts;
}

function mainComponentIndex(content) {
  const m1 = content.search(/^export default function /m);
  const m2 = content.search(/^const [A-Z][\w]* = \(\) => \{/m);
  const m3 = content.search(/^function [A-Z][\w]*\(\) \{/m);
  const candidates = [m1, m2, m3].filter((i) => i >= 0);
  return candidates.length ? Math.min(...candidates) : -1;
}

function processFile(fp) {
  let content = fs.readFileSync(fp, 'utf8');
  const idx = mainComponentIndex(content);
  if (idx < 0) return false;
  const preamble = content.slice(0, idx);
  const rest = content.slice(idx);
  const parts = splitNestedFunctions(preamble);
  const newPreamble = parts
    .map((p) => (p.type === 'plain' ? revertT(p.text) : p.text))
    .join('');
  const next = newPreamble + rest;
  if (next !== content) {
    fs.writeFileSync(fp, next);
    return true;
  }
  return false;
}

function addHookToFunction(content, fnPattern, ns) {
  if (!content.includes(fnPattern)) return content;
  const re = new RegExp(`(${fnPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\{)\\n(?!\\s*const \\{ t \\} = useTranslation)`);
  if (!re.test(content)) return content;
  if (!content.includes('useTranslation')) {
    const imports = [...content.matchAll(/\nimport .+;\n/g)];
    if (imports.length) {
      const last = imports[imports.length - 1][0];
      const i = content.indexOf(last) + last.length;
      content = content.slice(0, i) + `import { useTranslation } from "react-i18next";\n` + content.slice(i);
    }
  }
  return content.replace(re, `$1\n  const { t } = useTranslation("${ns}");\n`);
}

const helperFunctions = [
  { file: 'directory/StudioDirectory.tsx', fn: 'function Facet({', ns: 'common' },
  { file: 'directory/DirectoryNotice.tsx', fn: 'export function DirectoryNotice({', ns: 'common' },
  { file: 'legal/LegalPage.tsx', fn: 'export function LegalDocView({', ns: 'common' },
  { file: 'ExpressBooking.tsx', fn: 'function SaveAccountCard({', ns: 'booking' },
];

let n = 0;
for (const { fp } of walk(pagesDir)) {
  if (processFile(fp)) {
    n++;
    console.log('reverted preamble:', path.relative(pagesDir, fp));
  }
}

for (const h of helperFunctions) {
  const fp = path.join(pagesDir, h.file);
  let c = fs.readFileSync(fp, 'utf8');
  const next = addHookToFunction(c, h.fn, h.ns);
  if (next !== c) {
    fs.writeFileSync(fp, next);
    console.log('hooked:', h.file);
  }
}

// Nested helpers after main export: revert t() in functions without useTranslation
for (const { fp } of walk(pagesDir)) {
  let content = fs.readFileSync(fp, 'utf8');
  const idx = mainComponentIndex(content);
  if (idx <= 0) continue;
  const tail = content.slice(idx);
  const fnRe = /^function ([A-Z]\w+)\([^)]*\) \{/gm;
  let m;
  let out = tail;
  let changed = false;
  while ((m = fnRe.exec(tail))) {
    if (m.index === 0) continue; // main component
    let depth = 1;
    let i = m.index + m[0].length;
    while (i < tail.length && depth > 0) {
      if (tail[i] === '{') depth++;
      else if (tail[i] === '}') depth--;
      i++;
    }
    const block = tail.slice(m.index, i);
    if (block.includes('useTranslation')) continue;
    const fixed = revertT(block);
    if (fixed !== block) {
      out = out.replace(block, fixed);
      changed = true;
    }
    fnRe.lastIndex = i;
  }
  if (changed) {
    fs.writeFileSync(fp, content.slice(0, idx) + out);
    console.log('reverted tail helpers:', path.relative(pagesDir, fp));
  }
}

console.log('done', n);