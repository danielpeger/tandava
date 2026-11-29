#!/usr/bin/env node
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(join(root, 'src/components/studioCalc/InfoTip.tsx'), 'utf8');
const start = src.indexOf('export const GLOSSARY = {');
if (start < 0) throw new Error('GLOSSARY not found');
const braceStart = src.indexOf('{', start);
let depth = 0;
let end = braceStart;
for (; end < src.length; end++) {
  const ch = src[end];
  if (ch === '{') depth++;
  else if (ch === '}') {
    depth--;
    if (depth === 0) break;
  }
}
const GLOSSARY = Function(`"use strict"; return (${src.slice(braceStart, end + 1)});`)();

const commonPath = join(root, 'public/locales/en/common.json');
const common = JSON.parse(fs.readFileSync(commonPath, 'utf8'));
common.tools = common.tools ?? {};
common.tools.studioCalc = common.tools.studioCalc ?? {};
common.tools.studioCalc.glossary = GLOSSARY;
common.tools.studioCalc.infoTipAria = 'What does {{label}} mean?';
fs.writeFileSync(commonPath, `${JSON.stringify(common, null, 2)}\n`, 'utf8');
console.log('Wrote studioCalc.glossary', Object.keys(GLOSSARY).length, 'keys');