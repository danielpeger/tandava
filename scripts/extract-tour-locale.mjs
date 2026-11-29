#!/usr/bin/env node
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(join(root, 'src/components/tour/GuidedTour.tsx'), 'utf8');

const tourNames = [
  ['OWNER_TOUR', 'owner'],
  ['TEACHER_TOUR', 'teacher'],
  ['FRONTDESK_TOUR', 'front_desk'],
  ['MEMBER_TOUR', 'student'],
];

const configs = {};
for (const [constName, role] of tourNames) {
  const start = src.indexOf(`export const ${constName}: TourConfig =`);
  if (start < 0) throw new Error(`Missing ${constName}`);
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
  const objSrc = src.slice(braceStart, end + 1);
  const m = [null, objSrc];
  const tour = Function(`"use strict"; return (${m[1]});`)();
  configs[role] = tour;
}

const commonPath = join(root, 'public/locales/en/common.json');
const common = JSON.parse(fs.readFileSync(commonPath, 'utf8'));
common.tour = common.tour ?? {};
common.tour.configs = configs;
common.tour.chrome = {
  sampleDataNote: 'Sample data · Payments and messages are simulated.',
  previous: 'Previous',
  next: 'Next',
  finishTour: 'Finish Tour',
  closeAria: 'Close guided tour',
  openPageCta: 'Open this page to explore this feature.',
  launcherIntro:
    "Take a quick guided tour to see what's available in this view. We'll highlight key features and show you where everything is.",
  stops: '{{count}} stops',
  skipTour: 'Skip tour',
  startTour: 'Start tour',
};
fs.writeFileSync(commonPath, `${JSON.stringify(common, null, 2)}\n`, 'utf8');
console.log('Wrote tour.configs for', Object.keys(configs).join(', '));