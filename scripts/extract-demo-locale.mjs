#!/usr/bin/env node
/** One-off helper: merge demo.pages from DemoPanel.tsx into en/common.json */
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(join(root, 'src/components/DemoPanel.tsx'), 'utf8');
const m = src.match(/const PAGE_CONTEXT[^=]+=\s*(\{[\s\S]*?\n\});\n\nexport function DemoPanel/);
if (!m) throw new Error('PAGE_CONTEXT not found');
const PAGE_CONTEXT = Function(`"use strict"; return (${m[1]});`)();
const pages = {};
for (const [path, v] of Object.entries(PAGE_CONTEXT)) {
  const key = path === '/' ? 'root' : path.replace(/^\//, '').replace(/\//g, '_');
  pages[key] = v;
}

const commonPath = join(root, 'public/locales/en/common.json');
const common = JSON.parse(fs.readFileSync(commonPath, 'utf8'));
common.demo = common.demo ?? {};
common.demo.pages = pages;
common.demo.fallback = {
  title: 'Page',
  description: 'Explore this section of the platform.',
  techNote: 'Check the source code for implementation details.',
};
fs.writeFileSync(commonPath, `${JSON.stringify(common, null, 2)}\n`, 'utf8');
console.log(`Wrote demo.pages (${Object.keys(pages).length} entries) to en/common.json`);