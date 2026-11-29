#!/usr/bin/env node
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'src/components/DemoPanel.tsx');
let src = fs.readFileSync(file, 'utf8');
if (!src.includes('useTranslation')) {
  src = src.replace(
    'import { useState } from "react";',
    'import { useMemo, useState } from "react";\nimport { useTranslation } from "react-i18next";',
  );
}
const start = src.indexOf('// Contextual descriptions for each page');
const end = src.indexOf('export function DemoPanel()');
if (start < 0 || end < 0) throw new Error('markers not found');
const helpers = `type DemoPageCopy = { title: string; description: string; techNote: string };

function pathToDemoPageKey(pathname: string): string {
  if (pathname === "/") return "root";
  return pathname.replace(/^\\//, "").replace(/\\//g, "_");
}

function resolveDemoPageKey(currentPath: string, pages: Record<string, unknown>): string {
  const direct = pathToDemoPageKey(currentPath);
  if (pages[direct]) return direct;
  const candidates = Object.keys(pages)
    .filter((k) => k !== "root")
    .map((key) => ({ key, path: "/" + key.replace(/_/g, "/") }))
    .sort((a, b) => b.path.length - a.path.length);
  for (const { key, path } of candidates) {
    if (currentPath.startsWith(path)) return key;
  }
  if (currentPath === "/") return "root";
  return "fallback";
}

`;
src = src.slice(0, start) + helpers + src.slice(end);

const oldInner = `function DemoPanelInner() {
  const { activePersona, personas, switchPersona, panelOpen, setPanelOpen } = useDemo();
  const location = useLocation();
  const navigate = useNavigate();
  const [showTechNotes, setShowTechNotes] = useState(false);

  // Find the best matching page context
  const currentPath = location.pathname;
  const pageContext = PAGE_CONTEXT[currentPath] ??
    Object.entries(PAGE_CONTEXT)
      .filter(([path]) => path !== "/")
      .sort((a, b) => b[0].length - a[0].length) // longest match first
      .find(([path]) => currentPath.startsWith(path))?.[1] ??
    { title: "Page", description: "Explore this section of the platform.", techNote: "Check the source code for implementation details." };`;

const newInner = `function DemoPanelInner() {
  const { t } = useTranslation("common");
  const { activePersona, personas, switchPersona, panelOpen, setPanelOpen } = useDemo();
  const location = useLocation();
  const navigate = useNavigate();
  const [showTechNotes, setShowTechNotes] = useState(false);

  const demoPages = useMemo(
    () => t("demo.pages", { returnObjects: true }) as Record<string, DemoPageCopy>,
    [t],
  );

  const currentPath = location.pathname;
  const pageKey = resolveDemoPageKey(currentPath, demoPages);
  const pageContext: DemoPageCopy =
    pageKey === "fallback"
      ? (t("demo.fallback", { returnObjects: true }) as DemoPageCopy)
      : {
          title: t(\`demo.pages.\${pageKey}.title\`),
          description: t(\`demo.pages.\${pageKey}.description\`),
          techNote: t(\`demo.pages.\${pageKey}.techNote\`),
        };`;

if (!src.includes(oldInner)) throw new Error('DemoPanelInner block not found');
src = src.replace(oldInner, newInner);

const reps = [
  ['title="Open demo panel"', 'title={t("demo.panel.openTitle")}'],
  ['>DEMO\n          </span>', '>{t("demo.panel.labelVertical")}\n          </span>'],
  ['<p className="text-sm font-bold">Tandava Demo</p>', '<p className="text-sm font-bold">{t("demo.panel.brandTitle")}</p>'],
  ['>Interactive Preview<', '>{t("demo.panel.interactiveBadge")}<'],
  ['>Viewing as\n          </p>', '>{t("demo.panel.viewingAs")}\n          </p>'],
  ['>Active<', '>{t("demo.panel.active")}<'],
  [">What you're seeing\n            </p>", '>{t("demo.panel.whatYoureSeeing")}\n            </p>'],
  ['? "Students see the public-facing experience"\n                      : `${activePersona.label}s can access this page`', '? t("demo.panel.studentAccessNote")\n                      : t("demo.panel.roleAccessNote", { role: activePersona.label })'],
  ['{showTechNotes ? "Hide" : "Show"} technical details', '{showTechNotes ? t("demo.panel.hideTech") : t("demo.panel.showTech")}'],
  ['{activePersona.label} can access', '{t("demo.panel.roleCanAccess", { role: activePersona.label })}'],
  ['>Your own studio\n            </p>', '>{t("demo.panel.yourStudio")}\n            </p>'],
  [
    'This is sample data. Set up your studio and we host it: add classes and prices, connect Stripe, publish your booking page.',
    '{t("demo.panel.yourStudioBody")}',
  ],
  ['>Set up your studio<', '>{t("demo.panel.setUpStudio")}<'],
  ['Want to self-host?', '{t("demo.panel.selfHostPrompt")}'],
  ['>Open source<', '>{t("demo.panel.openSource")}<'],
  ['Restart {activePersona.label} Tour', '{t("demo.panel.restartTour", { role: activePersona.label })}'],
  ['>View on GitHub<', '>{t("demo.panel.viewGithub")}<'],
  ['>Documentation<', '>{t("demo.panel.documentation")}<'],
  ['AGPL-3.0 Licensed. Your studio, your data, your freedom.', '{t("demo.panel.footer")}'],
];
for (const [a, b] of reps) {
  if (!src.includes(a)) console.warn('missing', JSON.stringify(a.slice(0, 50)));
  else src = src.replace(a, b);
}
fs.writeFileSync(file, src);
console.log('DemoPanel patched');