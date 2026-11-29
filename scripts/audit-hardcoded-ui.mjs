#!/usr/bin/env node
/**
 * Flags likely hardcoded English UI strings in production Live manage pages
 * (paths that ship for real studios). JSON locale files can be 100% translated
 * while these strings still render in English.
 *
 * Usage: node scripts/audit-hardcoded-ui.mjs
 * Exit 1 when any suspect line is found (for CI / prebuild hooks).
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TARGETS = [
  join(root, "src", "pages", "manage"),
  join(root, "src", "components", "manage"),
];

const LIVE_PAGE = /Live[A-Z]\w*\.tsx$/;
const SKIP_LINE = /t\s*\(|useTranslation|^\s*\/\/|^\s*\*|import |console\.|data-testid|className=|aria-hidden|test\(|describe\(|expect\(|type |interface |\/\//;
const SUSPECT =
  />\s*([A-Z][a-z]+(?:\s+[a-z]+){0,12})\s*</g;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (p.endsWith(".tsx") && (LIVE_PAGE.test(name) || dir.includes("components/manage"))) out.push(p);
  }
  return out;
}

const findings = [];
for (const base of TARGETS) {
  for (const file of walk(base)) {
    const rel = file.slice(root.length + 1);
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, i) => {
      if (SKIP_LINE.test(line)) return;
      if (/label="[A-Z]/.test(line) || /DialogTitle>|DialogDescription>|placeholder="[A-Za-z]/.test(line)) {
        if (!line.includes("t(") && /[A-Za-z]{4,}/.test(line)) {
          findings.push({ rel, line: i + 1, text: line.trim().slice(0, 120) });
          return;
        }
      }
      let m;
      SUSPECT.lastIndex = 0;
      while ((m = SUSPECT.exec(line)) !== null) {
        if (!line.includes("t(")) findings.push({ rel, line: i + 1, text: line.trim().slice(0, 120) });
      }
    });
  }
}

if (findings.length === 0) {
  console.log("No likely hardcoded UI strings in Live manage surfaces.");
  process.exit(0);
}

console.log(`Found ${findings.length} likely hardcoded UI line(s):`);
for (const f of findings) console.log(`  ${f.rel}:${f.line}  ${f.text}`);
process.exit(1);