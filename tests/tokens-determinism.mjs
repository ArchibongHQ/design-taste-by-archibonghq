// tokens-determinism.mjs — regression test for the tokens.mjs accent
// inference (landed 4 Dec 2026 from the prompt-audit enforcement pack,
// failure mode 4). Lives in the skill tree; TOKENS points at the skill's
// own scripts/tokens.mjs. RUNS defaults to the ablation run dirs (kept as
// fixtures in ~/workspace/scratch/text-audit-2026-12-04/ablation/runs);
// pass a different runs-root as argv[2] to re-point it.
// Asserts the tokens checker returns a measured verdict — PASS or FAIL,
// NEVER CANNOT-CHECK — for a single-file artifact when given the
// post-step extracted.css. Runs against:
//   1. a synthetic single-file fixture (tests/tokens-single.css: literal
//      hex, no --accent declaration — the shape the brief produces), and
//   2. all 18 ablation runs' real extracted.css, plus the 3 pilot runs
//      (whose <style> blocks are extracted to a temp file exactly the way
//      poststep.mjs does it, since the pilots have no post-step output).
// Usage: node tests/tokens-determinism.mjs [runs-root]
//   runs-root defaults to ../ablation/runs relative to this file's dir.
// Exit 0 when every case returns PASS/FAIL; exit 1 otherwise.
// Node stdlib only. Read-only toward the run dirs (pilot extraction
// writes only to the OS temp dir).
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdtempSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TOKENS = join(HERE, '..', 'scripts', 'tokens.mjs');
const RUNS = resolve(process.argv[2] || join(HERE, '..', '..', '..', 'scratch', 'text-audit-2026-12-04', 'ablation', 'runs'));

let failures = 0;
function check(name, cssPath) {
  const run = spawnSync(process.execPath, [TOKENS, '--json', cssPath], { encoding: 'utf8', timeout: 60000 });
  let parsed = null;
  try { parsed = JSON.parse(run.stdout || ''); } catch { parsed = null; }
  if (!parsed || typeof parsed.result !== 'string') {
    console.log(`FAIL ${name}: checker produced no usable --json output (exit ${run.status})`);
    failures++;
    return;
  }
  const cc = parsed.findings.filter((f) => f.level === 'CANNOT-CHECK');
  if (parsed.result === 'CANNOT-CHECK' || cc.length > 0) {
    console.log(`FAIL ${name}: result=${parsed.result} with ${cc.length} CANNOT-CHECK finding(s): ${cc.map((f) => f.rule + ' ' + f.detail).join(' | ').slice(0, 200)}`);
    failures++;
    return;
  }
  console.log(`ok   ${name}: ${parsed.result}`);
}

// 1. Synthetic single-file fixture.
check('fixture/tokens-single.css', join(HERE, 'tokens-single.css'));

// 2. All ablation runs.
const dirs = readdirSync(RUNS).filter((d) => /^[Tt][12]-[ABC]-r[123]$/.test(d) || /^[Tt]1-[ABC]$/.test(d)).sort();
const tmp = mkdtempSync(join(tmpdir(), 'tokens-det-'));
for (const d of dirs) {
  const css = join(RUNS, d, 'extracted.css');
  if (existsSync(css)) {
    check(d + '/extracted.css', css);
  } else {
    // Pilot run: no post-step output on disk — extract <style> blocks
    // exactly as poststep.mjs does (concatenate, no other transform).
    const html = readFileSync(join(RUNS, d, 'index.html'), 'utf8');
    const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
    const tmpCss = join(tmp, d + '.css');
    writeFileSync(tmpCss, styles);
    check(d + '/index.html (style extracted like poststep)', tmpCss);
  }
}

if (failures > 0) {
  console.log(`\n${failures} case(s) returned CANNOT-CHECK or no verdict — regression FAILED`);
  process.exit(1);
}
console.log(`\nall ${dirs.length + 1} case(s) returned a measured verdict (PASS/FAIL, never CANNOT-CHECK)`);
