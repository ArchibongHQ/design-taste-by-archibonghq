// tests/run.mjs — fixture test runner for the scripts build.
// Discovers checkers DYNAMICALLY: for every directory under
// tests/fixtures/ that has a matching scripts/<name>.mjs, run that
// checker against each case directory's input file(s) and assert the
// case's expected.json (exit code + every `contains` substring in
// stdout). No checker list is hard-coded. The examples/ gate-run
// expectation belongs to gate.mjs: it runs the gate on the whole
// examples/ directory. A run with any SKIPPED case FAILS (a missing
// checker must never report green). expected.json may also carry:
//   argv: [..]       — use these argv entries (resolved against the case
//                      dir) instead of the case-dir file list.
//   not_contains: [] — fail if any listed substring appears in stdout.
//   json: true       — after the text run, also run with --json and assert
//                      the JSON shape (parseable, checker/verdict and
//                      result match the exit code, findings is an array).
// Binary fixtures: screenshot PNGs are stored as base64 text (*.png.b64)
// so the tree stays UTF-8-only, and symlinks as a links.json manifest
// ({"name": "target"}) — the snapshot-push route rejects binary contents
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
  // <checker>/<outcome>/<case>/ — outcome in pass|fail|cannot.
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

function resultForExit(status) {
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

function materialize(dir) {
  // Restores every stored binary/symlink fixture under the case dir.
  // Returns { files: [...], links: [...] } — exactly what this call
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
    // — the materialized files are the inputs, not their storage form).
    // Exception: the examples gate-run takes the case directory itself as
    // the gate target. Gate cases otherwise take their files as argv
    // (target dir, then the waivers file) — the gate detects the .json arg.
    // An explicit `argv` in expected.json overrides all of the above; its
    // entries are resolved against the case dir (absolute entries pass through).
    const isExamplesGate = label === 'examples/gate-run';
    const isGateScript = /(^|\/)gate\.mjs$/.test(script) || /(^|\/)check\.mjs$/.test(script);
    let inputs;
    if (Array.isArray(expected.argv)) {
      inputs = expected.argv.map((a) => (a.startsWith('/') ? a : join(dir, a)));
    } else if (isExamplesGate) {
      inputs = [dir];
    } else {
      inputs = readdirSync(dir)
        .filter((f) => f !== 'expected.json' && !f.endsWith('.md') && !f.endsWith('.png.b64') && f !== 'links.json')
        .sort()
        .map((f) => join(dir, f));
    }
    const run = spawnSync(process.execPath, [script, ...inputs], { encoding: 'utf8', cwd: ROOT });
    const stdout = run.stdout || '';
    const problems = [];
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
      const m = stdout.match(/^RESULT: (PASS|FAIL|CANNOT-CHECK)$/m);
      if (!m) problems.push('no RESULT: line');
      else if (m[1] !== resultForExit(run.status)) problems.push(`RESULT: ${m[1]} != exit ${run.status}`);
    }
    // Optional --json second run: same fixture, JSON shape asserted.
    if (expected.json) {
      const jrun = spawnSync(process.execPath, [script, ...inputs, '--json'], { encoding: 'utf8', cwd: ROOT });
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
          else if (run.status === 0 && parsed.verdict !== 'PASS' && parsed.verdict !== 'DONE') {
            problems.push(`--json verdict ${parsed.verdict} != exit 0`);
          } else if (run.status === 1 && parsed.verdict !== 'OPEN') {
            problems.push(`--json verdict ${parsed.verdict} != exit 1`);
          }
          if (!Array.isArray(parsed.checkers)) problems.push('--json missing checkers array');
          if (!Array.isArray(parsed.waivers)) problems.push('--json missing waivers array');
        } else {
          const name = basename(script, '.mjs');
          if (parsed.checker !== name) problems.push(`--json checker ${parsed.checker} != ${name}`);
          if (parsed.result !== resultForExit(run.status)) {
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
    console.log(`FAIL skipped cases present (${skipped}) — a missing checker must not report green`);
    process.exit(1);
  }
  if (leftovers.length > 0) process.exit(1);
  process.exit(state.failed === 0 ? 0 : 1);
}

main();
