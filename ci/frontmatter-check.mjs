// frontmatter-check.mjs — skill frontmatter description check (staged
// enforcement pack, text-audit 2026-12-04, classification backlog #39).
// Every SKILL.md must carry a `description:` field in its YAML frontmatter
// (the --- block at the top of the file). Reports:
//   NO-FRONTMATTER — the file has no --- frontmatter block at all
//   MISSING-DESCRIPTION — frontmatter exists but has no `description:` key
// Usage: node frontmatter-check.mjs [root ...]
//   Each root is searched recursively for SKILL.md files. Default root is
//   ~/workspace/custom-skills. Exit 0 when every SKILL.md has a
//   description; exit 1 when any is missing (each listed by path).
// Read-only: never edits the files it checks. Node stdlib only.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';

const roots = process.argv.slice(2).length ? process.argv.slice(2) : [join(homedir(), 'workspace', 'custom-skills')];

function walk(dir, out) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'node_modules' || e.name === '.git') continue;
      walk(p, out);
    } else if (e.isFile() && e.name === 'SKILL.md') {
      out.push(p);
    }
  }
}

let checked = 0;
const missing = [];
for (const root of roots) {
  if (!existsSync(root)) {
    console.log(`SKIP ${root}: not found`);
    continue;
  }
  const st = statSync(root);
  const files = st.isFile() ? [resolve(root)] : [];
  if (st.isDirectory()) walk(resolve(root), files);
  for (const f of files) {
    checked++;
    const content = readFileSync(f, 'utf8');
    const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!m) {
      missing.push({ file: f, kind: 'NO-FRONTMATTER' });
      continue;
    }
    if (!/^description:\s*\S/m.test(m[1])) {
      missing.push({ file: f, kind: 'MISSING-DESCRIPTION' });
    }
  }
}
for (const x of missing) console.log(`${x.kind} ${x.file}`);
console.log(`FRONTMATTER ${missing.length === 0 ? 'PASS' : 'FAIL'}: ${checked} SKILL.md checked, ${missing.length} missing description`);
process.exit(missing.length === 0 ? 0 : 1);
