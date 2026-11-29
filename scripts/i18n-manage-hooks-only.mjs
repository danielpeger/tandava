#!/usr/bin/env node
/** Add useTranslation import + hook to capitalized function components (preserves params). */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const manageDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src/pages/manage');

function wire(content) {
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

  content = content.replace(
    /^(\s*)(export default )?function ([A-Z][\w]*)\(([^)]*)\) \{\n(?!\s*const \{ t \} = useTranslation)/gm,
    '$1$2function $3($4) {\n$1  const { t } = useTranslation("manage");\n',
  );

  return content;
}

for (const file of fs.readdirSync(manageDir).filter((f) => f.endsWith('.tsx'))) {
  const fp = path.join(manageDir, file);
  let c = fs.readFileSync(fp, 'utf8');
  if (c.includes('const { t } = useTranslation')) continue;
  const next = wire(c);
  if (next !== c) {
    fs.writeFileSync(fp, next);
    console.log('hooks:', file);
  }
}