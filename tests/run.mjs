// tests/run.mjs - fixture test runner for the scripts build.
// Discovers checkers DYNAMICALLY: for every directory under
// tests/fixtures/ that has a matching scripts/<name>.mjs, run that
// checker against each case directory's input file(s) and assert the
// case's expected.json (exit code + every `contains` substring in
// stdout). No checker list is hard-coded. The examples/ gate-run
// expectation belongs to gate.mjs: it runs the gate on the whole
// examples/ directory. A run with any SKIPPED case FAILS (a missing
// checker must never report green). expected.json may also carry:
//   argv: [..]       - use these argv entries (resolved against the case
//                      dir) instead of the case-dir file list.
//   not_contains: [] - fail if any listed substring appears in stdout.
//   json: true       - after the text run, also run with --json and assert
//                      the JSON shape (parseable, checker/verdict and
//                      result match the exit code, findings is an array).
// Generated fixtures: a case may carry generate.json, a declarative
// recipe ({file, kind, bytes}) for a heavy asset the perf checker must
// weigh. The tree ships the recipe, not hundreds of kilobytes of
// repeated filler; materialize() writes the asset deterministically
// before the case and dematerialize() removes it after. Kinds are an
// allowlist (css, binary, html-pad), bytes are capped, and the target
// must stay inside the case directory.
// Binary fixtures: screenshot PNGs are stored as base64 text (*.png.b64)
// so the tree stays UTF-8-only, and symlinks as a links.json manifest
// ({"name": "target"}) - the snapshot-push route rejects binary contents
// and symlinks. Before a case runs, materialize() restores every .png.b64
// under the case directory to its .png and creates every links.json
// symlink; dematerialize() removes exactly what was created, in a
// finally, so the tree is clean after the run. A .png or symlink that
// already existed before the run is never overwritten or removed, and
// a post-run sweep fails the run if any materialized file is left over.
// Node stdlib only. Usage: node tests/run.mjs (cwd = skill tree).
import { readdirSync, existsSync, readFileSync, writeFileSync, symlinkSync, unlinkSync, lstatSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES = join(ROOT, 'tests', 'fixtures');
const SCRIPTS = join(ROOT, 'scripts');

function caseDirs(checkerDir) {
  // <checker>/<outcome>/<case>/ - outcome in pass|fail|cannot.
  const out = [];
  for (const outcome of readdirSync(checkerDir, { withFileTypes: true })) {
    if (!outcome.isDirectory()) continue;
    const outcomeDir = join(checkerDir, outcome.name);
    for (const c of readdirSync(outcomeDir, { withFileTypes: true })) {
      if (!c.isDirectory()) continue;
      out.push({ name: `${outcome.name}/${c.name}`, dir: join(outcomeDir, c.name) });
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

function resultForExit(status, stdout = '') {
  // v3.0.0: NOT-APPLICABLE is a measured result with exit 0 (the surface
  // the checker measures is absent by design). It is not a pass.
  if (status === 0 && /^RESULT: NOT-APPLICABLE$/m.test(stdout)) return 'NOT-APPLICABLE';
  return status === 0 ? 'PASS' : status === 1 ? 'FAIL' : 'CANNOT-CHECK';
}

function collectCaseFiles(dir, out) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) collectCaseFiles(p, out);
    else if (e.isFile() || e.isSymbolicLink()) out.push(p);
  }
  return out;
}

const GENERATE_KINDS = new Set(['css', 'binary', 'html-pad']);
function generatedContent(kind, bytes) {
  if (kind === 'binary') {
    // Deterministic pseudo-random bytes (seeded LCG); size is the point.
    const buf = Buffer.alloc(bytes);
    let seed = 123456789;
    for (let i = 0; i < bytes; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; buf[i] = seed & 0xff; }
    return buf;
  }
  if (kind === 'css') {
    let out = '';
    for (let i = 0; out.length < bytes; i++) {
      out += `.fixture-rule-${i} { margin: ${i % 97}px; padding: ${(i * 7) % 53}px; color: #${(0x102030 + i * 37 % 0xcfcfcf).toString(16).padStart(6, '0')}; }\n`;
    }
    return Buffer.from(out.slice(0, bytes), 'utf8');
  }
  // html-pad: a real page padded with varied comment lines to exact size.
  const head = '<!doctype html><html lang="en"><head><title>Boundary</title></head><body><p>Boundary</p><!--';
  const tail = '--></body></html>\n';
  let pad = '';
  for (let i = 0; head.length + pad.length + tail.length < bytes; i++) {
    pad += ` boundary note ${i} keeps this page at the measured weight limit;`;
  }
  return Buffer.from((head + pad).slice(0, bytes - tail.length) + tail, 'utf8');
}

function materialize(dir) {
  // Restores every stored binary/symlink fixture under the case dir.
  // Returns { files: [...], links: [...] } - exactly what this call
  // created, so dematerialize() removes nothing it did not create.
  // Throws on an invalid .b64 or links.json; the caller fails the case.
  const created = { files: [], links: [] };
  for (const p of collectCaseFiles(dir, [])) {
    if (p.endsWith('.png.b64')) {
      const target = p.slice(0, -4); // strip '.b64'
      if (existsSync(target)) continue; // pre-existing: leave alone
      const raw = readFileSync(p, 'utf8').replace(/\s+/g, '');
      if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(raw)) {
        throw new Error(`invalid base64 in ${p}`);
      }
      writeFileSync(target, Buffer.from(raw, 'base64'));
      created.files.push(target);
    } else if (basename(p) === 'generate.json') {
      let recipe;
      try { recipe = JSON.parse(readFileSync(p, 'utf8')); } catch { throw new Error(`generate.json unreadable: ${p}`); }
      const entries = Array.isArray(recipe) ? recipe : [recipe];
      for (const e of entries) {
        if (!e || typeof e.file !== 'string' || !GENERATE_KINDS.has(e.kind)
          || !Number.isInteger(e.bytes) || e.bytes < 1 || e.bytes > 2000000
          || e.file.startsWith('/') || e.file.split('/').includes('..')) {
          throw new Error(`generate.json bad entry in ${p}`);
        }
        const target = join(dirname(p), e.file);
        if (existsSync(target)) continue; // pre-existing: leave alone
        writeFileSync(target, generatedContent(e.kind, e.bytes));
        created.files.push(target);
      }
    } else if (basename(p) === 'links.json') {
      let links;
      try {
        links = JSON.parse(readFileSync(p, 'utf8'));
      } catch {
        throw new Error(`links.json unreadable: ${p}`);
      }
      if (!links || typeof links !== 'object' || Array.isArray(links)) {
        throw new Error(`links.json is not an object: ${p}`);
      }
      const base = dirname(p);
      for (const [name, target] of Object.entries(links)) {
        if (typeof target !== 'string' || !target || target.startsWith('/') || target.split('/').includes('..')) {
          throw new Error(`links.json bad target for ${name}: ${p}`);
        }
        const linkPath = join(base, name);
        try {
          lstatSync(linkPath);
          continue; // pre-existing: leave alone
        } catch { /* absent: create it */ }
        if (!existsSync(join(base, target))) {
          throw new Error(`links.json target missing: ${target} (${p})`);
        }
        symlinkSync(target, linkPath);
        created.links.push(linkPath);
      }
    }
  }
  return created;
}

function dematerialize(created) {
  const errors = [];
  for (const p of [...created.files, ...created.links]) {
    try {
      unlinkSync(p);
    } catch (e) {
      errors.push(`${p}: ${e.message}`);
    }
  }
  return errors;
}

function verifyCleanFixtures() {
  // After the run the tree must hold no materialized file: any *.png or
  // symlink under tests/fixtures/ is a leftover of an interrupted run
  // (or a hand-placed file breaking the text-only convention).
  const leftovers = [];
  for (const p of collectCaseFiles(FIXTURES, [])) {
    let isLink = false;
    try {
      isLink = lstatSync(p).isSymbolicLink();
    } catch { /* gone between listing and check */ }
    if (p.endsWith('.png') || isLink) leftovers.push(p);
    if (basename(p) === 'generate.json') {
      try {
        const recipe = JSON.parse(readFileSync(p, 'utf8'));
        for (const e of Array.isArray(recipe) ? recipe : [recipe]) {
          const target = join(dirname(p), e.file);
          if (existsSync(target)) leftovers.push(target);
        }
      } catch { leftovers.push(p + ' (unreadable recipe)'); }
    }
  }
  return leftovers;
}

function runCase(label, script, dir, state) {
  // Runs one checker (or the gate) on one case directory and asserts its
  // expected.json. Returns nothing; updates state {passed, failed, failures}.
  const expectedPath = join(dir, 'expected.json');
  let expected;
  try {
    expected = JSON.parse(readFileSync(expectedPath, 'utf8'));
  } catch {
    console.log(`FAIL ${label} (expected.json unreadable)`);
    state.failed++;
    state.failures.push(label);
    return;
  }
  let created;
  try {
    created = materialize(dir);
  } catch (e) {
    console.log(`FAIL ${label} (materialize failed: ${e.message})`);
    state.failed++;
    state.failures.push(label);
    return;
  }
  let passed = false;
  try {
    // Inputs: every file in the case dir except expected.json, .md notes,
    // and the stored-fixture manifests themselves (*.png.b64, links.json
    // - the materialized files are the inputs, not their storage form).
    // Exception: the examples gate-run takes the case directory itself as
    // the gate target. Gate cases otherwise take their files as argv
    // (target dir, then the waivers file) - the gate detects the .json arg.
    // An explicit `argv` in expected.json overrides all of the above; its
    // entries are resolved against the case dir (absolute entries pass through).
    const isExamplesGate = label === 'examples/gate-run';
    const isGateScript = /(^|\/)gate\.mjs$/.test(script) || /(^|\/)check\.mjs$/.test(script);
    let inputs;
    if (Array.isArray(expected.argv)) {
      inputs = expected.argv.map((a, i) => (a.startsWith('/') || a.startsWith('--') || (i > 0 && ['--loop-budget', '--prior-motion-count', '--budget-kib', '--job-dir', '--facts', '--allowlist', '--waivers'].includes(expected.argv[i - 1])) ? a : join(dir, a)));
    } else if (isExamplesGate) {
      inputs = [dir];
    } else {
      inputs = readdirSync(dir)
        .filter((f) => f !== 'expected.json' && !f.endsWith('.md') && !f.endsWith('.png.b64') && f !== 'links.json' && f !== 'generate.json')
        .sort()
        .map((f) => join(dir, f));
    }
    // Spawn only a checker script inside scripts/ with a plain name.
    if (!script.startsWith(SCRIPTS + '/') || !/^[a-z][a-z0-9-]*\.mjs$/.test(basename(script))) {
      throw new Error(`refused checker script path: ${script}`);
    }
    const run = spawnSync(process.execPath, [script, ...inputs], { encoding: 'utf8', cwd: ROOT, timeout: 600000, maxBuffer: 16 * 1024 * 1024 });
    const stdout = (run.stdout || '') + (run.stderr || '');
    const problems = [];
    if (run.error) problems.push(`runner error ${run.error.code || run.error.message}`);
    if (run.status !== expected.exit) {
      problems.push(`exit ${run.status} != ${expected.exit}`);
    }
    for (const sub of expected.contains || []) {
      if (!stdout.includes(sub)) problems.push(`missing "${sub}"`);
    }
    for (const sub of expected.not_contains || []) {
      if (stdout.includes(sub)) problems.push(`unexpected "${sub}"`);
    }
    // The RESULT: line must agree with the exit code (checkers only; the
    // gate prints GATE: verdict instead). A checker that prints the right
    // substring and then crashes must not pass.
    if (!isGateScript) {
      const m = stdout.match(/^RESULT: (PASS|FAIL|CANNOT-CHECK|NOT-APPLICABLE)$/m);
      if (!m) problems.push('no RESULT: line');
      else if (m[1] !== resultForExit(run.status, stdout)) problems.push(`RESULT: ${m[1]} != exit ${run.status}`);
    }
    // Optional --json second run: same fixture, JSON shape asserted.
    if (expected.json) {
      const jrun = spawnSync(process.execPath, [script, ...inputs, '--json'], { encoding: 'utf8', cwd: ROOT, timeout: 600000, maxBuffer: 16 * 1024 * 1024 });
      const jout = jrun.stdout || '';
      let parsed = null;
      try {
        parsed = JSON.parse(jout);
      } catch {
        problems.push('--json output is not valid JSON');
      }
      if (parsed) {
        if (isGateScript) {
          if (typeof parsed.verdict !== 'string') problems.push('--json missing verdict');
          else if (run.status === 0 && !['CLEAN', 'OPEN-WITH-FINDINGS', 'WAIVED'].includes(parsed.verdict)) {
            problems.push(`--json verdict ${parsed.verdict} != exit 0`);
          } else if (run.status === 1 && !['HARD-LINE-OPEN', 'OPEN-WITH-FINDINGS'].includes(parsed.verdict)) {
            problems.push(`--json verdict ${parsed.verdict} != exit 1`);
          }
          if (!Array.isArray(parsed.checkers)) problems.push('--json missing checkers array');
          if (!Array.isArray(parsed.waivers)) problems.push('--json missing waivers array');
        } else {
          const name = basename(script, '.mjs');
          if (parsed.checker !== name) problems.push(`--json checker ${parsed.checker} != ${name}`);
          if (parsed.result !== resultForExit(run.status, stdout)) {
            problems.push(`--json result ${parsed.result} != exit ${run.status}`);
          }
          if (!Array.isArray(parsed.findings)) problems.push('--json missing findings array');
        }
      }
    }
    if (problems.length === 0) {
      console.log(`PASS ${label}`);
      state.passed++;
      passed = true;
    } else {
      console.log(`FAIL ${label} (${problems.join('; ')})`);
      state.failed++;
      state.failures.push(label);
    }
  } finally {
    const cleanupErrors = dematerialize(created);
    if (cleanupErrors.length) {
      console.log(`FAIL ${label} (cleanup failed: ${cleanupErrors.join('; ')})`);
      if (passed) {
        state.passed--;
        state.failed++;
        state.failures.push(label);
      }
    }
  }
}

function main() {
  const state = { passed: 0, failed: 0, failures: [] };
  let skipped = 0;

  // Unit test: Chrome resolution order (issue #13). Counted like a case.
  const unit = spawnSync(process.execPath, [join(ROOT, 'tests', 'chrome-resolution.mjs')], { encoding: 'utf8' });
  if (unit.status === 0) { console.log('PASS chrome-resolution/unit'); state.passed++; }
  else { console.log('FAIL chrome-resolution/unit'); state.failed++; state.failures.push('chrome-resolution/unit'); }

  // Unit test: tokens.json agrees with reference 21. Counted like a case.
  const agreement = spawnSync(process.execPath, [join(ROOT, 'tests', 'tokens-agreement.mjs')], { encoding: 'utf8' });
  if (agreement.status === 0) { console.log('PASS tokens-agreement/unit'); state.passed++; }
  else { console.log('FAIL tokens-agreement/unit'); state.failed++; state.failures.push('tokens-agreement/unit'); }

  const checkerNames = readdirSync(FIXTURES, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

  for (const checker of checkerNames) {
    const checkerDir = join(FIXTURES, checker);
    if (checker === 'examples') {
      // Gate-run expectation: the gate runs on the whole examples/ dir.
      const script = join(SCRIPTS, 'gate.mjs');
      if (!existsSync(script)) {
        console.log('SKIP examples/gate-run (no script yet)');
        skipped++;
        continue;
      }
      runCase('examples/gate-run', script, checkerDir, state);
      continue;
    }
    if (checker === 'ci') {
      // v3.0.0: ci-checks.sh self-flag fixtures. Each case holds a tree/
      // directory scanned by bash ci/ci-checks.sh; expected.json asserts
      // exit code and substrings, same as checker cases.
      for (const c of caseDirs(checkerDir)) {
        const label = `ci/${c.name}`;
        let expected;
        try { expected = JSON.parse(readFileSync(join(c.dir, 'expected.json'), 'utf8')); }
        catch { console.log(`FAIL ${label} (expected.json unreadable)`); state.failed++; state.failures.push(label); continue; }
        const run = spawnSync('bash', [join(ROOT, 'ci', 'ci-checks.sh'), join(c.dir, 'tree')], { encoding: 'utf8', cwd: ROOT, timeout: 120000, maxBuffer: 16 * 1024 * 1024 });
        const stdout = (run.stdout || '') + (run.stderr || '');
        const problems = [];
        if (run.status !== expected.exit) problems.push(`exit ${run.status} != ${expected.exit}`);
        for (const sub of expected.contains || []) if (!stdout.includes(sub)) problems.push(`missing "${sub}"`);
        for (const sub of expected.not_contains || []) if (stdout.includes(sub)) problems.push(`unexpected "${sub}"`);
        if (problems.length === 0) { console.log(`PASS ${label}`); state.passed++; }
        else { console.log(`FAIL ${label} (${problems.join('; ')})`); state.failed++; state.failures.push(label); }
      }
      continue;
    }
    const script = join(SCRIPTS, checker + '.mjs');
    for (const c of caseDirs(checkerDir)) {
      const label = `${checker}/${c.name}`;
      if (!existsSync(script)) {
        console.log(`SKIP ${label} (no script yet)`);
        skipped++;
        continue;
      }
      runCase(label, script, c.dir, state);
    }
  }

  const total = state.passed + state.failed;
  console.log(`${state.passed}/${total} passed${skipped ? ` (${skipped} skipped)` : ''}`);
  if (state.failures.length) console.log('Failures: ' + state.failures.join(', '));
  const leftovers = verifyCleanFixtures();
  if (leftovers.length) {
    console.log(`FAIL leftover materialized files in the tree (${leftovers.length}):`);
    for (const p of leftovers) console.log(`  ${p}`);
  }
  // A skipped case is lost coverage, never a green run.
  if (skipped > 0) {
    console.log(`FAIL skipped cases present (${skipped}) - a missing checker must not report green`);
    process.exit(1);
  }
  if (leftovers.length > 0) process.exit(1);
  process.exit(state.failed === 0 ? 0 : 1);
}

main();
