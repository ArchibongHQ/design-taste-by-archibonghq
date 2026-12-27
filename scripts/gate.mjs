// gate.mjs - Orchestrator: runs the 16 checkers over a target directory,
// applies waivers, prints one verdict. Node stdlib only. Read-only:
// never writes to the target directory or the files it checks.
// Checkers are spawned with --json and their JSON findings parsed (never
// regex-parsed from text); a checker that produces no usable JSON is
// CANNOT-CHECK, never FAIL. The target walk excludes vendored dirs,
// follows symlinks with a cycle guard, and caps collected files.
import { readdirSync, readFileSync, existsSync, statSync, realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECKERS = ['contrast', 'tokens', 'copy-lint', 'slop', 'motion', 'scroll', 'perf', 'mobile', 'visual', 'consistency', 'rows', 'inner-overflow', 'persuade', 'a11y', 'meta', 'image-first']; // v3.0.0: 16 checkers, mapped to the seven quality headings in references/16-gates-and-waivers.md. Checkers measure and report; no checker reads a mode label.
// v2.0.0 (audit §12.8 - the old "coordinator post-step" was undefined):
// the extracted.css step is defined in SKILL.md §Scripts: before the
// gate, collect the page's CSS into extracted.css (stylesheets in load
// order, inline <style> blocks after). Tokens scores extracted.css when
// it exists, otherwise all *.css in the target - never index.html (it
// parses its input as CSS; fed HTML it produces parser noise).
// Per-checker extra arguments, from the gate's own --facts / --allowlist
// flags (brief-specific data, never hardcoded): persuade gets --facts,
// copy-lint gets --allowlist. Absent flags mean the checker runs without
// that input (persuade: FAQ coverage is vacuous, claims have no brief
// exemption; copy-lint: no proper-noun exemption).
// Hard-line rules: always reported at full strength. Delivery with one
// open needs a written waiver plus disclosure. A checker may also mark
// a finding hard: true directly; either signal counts.
const HARD_RULE = /^(C-RATIO|C-RATIO-LARGE|A-|R-ROW-COVERED|O-DOC-OVERFLOW|O-INNER-CLIP|MO-TAP|P-CLAIM|M-PLACEHOLDER|M-TITLE|M-LANG|C-PLACEHOLDER|C-INVENTED|C-DASH|IF-CROP|M-LOOP-LAYOUT|T-TARGET|T-TYPE-FLOOR)/; // T-TARGET and T-TYPE-FLOOR are the reference 21 target and type floors, hard lines like the mobile tap rule. T-SPACING and the radius rules stay taste findings with the waiver path.
const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'vendor', 'coverage']);
const MAX_FILES = 5000;
const SPAWN_TIMEOUT_MS = 60000; // browser checkers start Chrome per width; 30s flaked under load
// Explicit checker allowlist: name to literal script file. The gate
// spawns only these files, never a path built from caller input.
const CHECKER_SCRIPTS = {
  contrast: 'contrast.mjs', tokens: 'tokens.mjs', 'copy-lint': 'copy-lint.mjs',
  slop: 'slop.mjs', motion: 'motion.mjs', scroll: 'scroll.mjs', perf: 'perf.mjs',
  mobile: 'mobile.mjs', visual: 'visual.mjs', consistency: 'consistency.mjs',
  rows: 'rows.mjs', 'inner-overflow': 'inner-overflow.mjs', persuade: 'persuade.mjs',
  a11y: 'a11y.mjs', meta: 'meta.mjs', 'image-first': 'image-first.mjs',
};
const SPAWN_MAX_BUFFER = 8 * 1024 * 1024;

// ---------- target scan (one recursive pass, sorted for determinism) ----------
// Collects files + screenshot dirs, skipping vendored dirs, following
// symlinks (with a visited-realpath cycle guard), capping collected files.
// Returns {css, html, txt, dom, shotDirs, problems}.
function collectInputs(target) {
  const files = [];
  const shotDirs = [];
  const problems = [];
  const seen = new Set();
  try {
    seen.add(realpathSync(resolve(target)));
  } catch {
    // Target unreadable: the walk below collects nothing.
  }
  let capReported = false;
  (function walkDir(dir) {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const e of entries) {
      const p = join(dir, e.name);
      let st;
      try {
        st = statSync(p); // follows symlinks
      } catch {
        continue; // unreadable or broken symlink: nothing to check
      }
      if (st.isDirectory()) {
        if (IGNORED_DIRS.has(e.name)) continue;
        let real = p;
        try {
          real = realpathSync(p);
        } catch {
          // Keep p; the cycle check below just won't match.
        }
        if (seen.has(real)) {
          problems.push('symlink cycle at ' + p);
          continue;
        }
        seen.add(real);
        if (e.name === 'screenshots') {
          shotDirs.push(p);
          continue; // do not recurse into screenshot dirs
        }
        walkDir(p);
      } else if (st.isFile()) {
        if (files.length >= MAX_FILES) {
          if (!capReported) {
            problems.push('file cap reached (' + MAX_FILES + ') - rest of target not collected');
            capReported = true;
          }
          continue;
        }
        files.push(p);
      }
      // Anything else (sockets, fifos, ...) is skipped silently.
    }
  })(target);
  const css = [];
  const html = [];
  const txt = [];
  const dom = [];
  for (const f of files) {
    const lower = f.toLowerCase();
    const base = basename(f).toLowerCase();
    if (lower.endsWith('.css')) css.push(f);
    else if (lower.endsWith('.html') || lower.endsWith('.htm')) html.push(f);
    else if (lower.endsWith('.txt')) txt.push(f);
    if (base === 'dom.json') dom.push(f);
  }
  return { css, html, txt, dom, shotDirs, problems };
}

function inputsFor(checker, got, target, jobDir) {
  switch (checker) {
    case 'contrast': return [...got.css, ...got.html];
    case 'tokens': {
      // extracted.css wins when present (see header note); otherwise
      // every stylesheet in the target.
      const ex = got.css.filter((f) => basename(f).toLowerCase() === 'extracted.css');
      return ex.length ? ex : got.css;
    }
    case 'copy-lint': return [...got.html, ...got.txt];
    case 'slop': return [...got.css, ...got.html];
    case 'motion': return [...got.css, ...got.html];
    case 'scroll': return [...got.css, ...got.html];
    case 'a11y': return got.html;
    case 'meta': return got.html;
    case 'perf': return got.html;
    case 'mobile': return got.dom;
    case 'visual': return got.shotDirs;
    case 'consistency': return got.css;
    case 'rows': return got.html;
    case 'inner-overflow': return got.html;
    case 'persuade': return got.html;
    case 'image-first': return jobDir ? [jobDir] : target ? [target] : []; // v2.1.1 (F7): the job directory is where job.json + analysis.json + section images live - it may be the target itself, a subdirectory of it, or a sibling passed via --job-dir. Never silently the target root when the records live elsewhere.
    default: return [];
  }
}

function extraArgs(checker, opts) {
  if (checker === 'persuade' && opts.facts) return ['--facts', opts.facts];
  if (checker === 'copy-lint' && opts.allowlist) return ['--allowlist', opts.allowlist];
  if ((checker === 'tokens' || checker === 'a11y') && opts.dense) return ['--dense'];
  if (checker === 'slop' && opts.jobDir) return ['--job-dir', opts.jobDir];
  // Job-record budgets: perfBudgetKiB and loopBudget in job.json.
  if (checker === 'perf' && opts.job && Number.isFinite(opts.job.perfBudgetKiB)) return ['--budget-kib', String(opts.job.perfBudgetKiB)];
  if (checker === 'motion' && opts.job) {
    // Motion-rich default: loopBudget binds only where the job record
    // sets one. priorMotionCount gates stripped motion in a redesign.
    // ownerCalmDecision records the owner explicit calm say.
    const a = [];
    if (Number.isFinite(opts.job.loopBudget)) a.push('--loop-budget', String(opts.job.loopBudget));
    if (Number.isFinite(opts.job.priorMotionCount)) a.push('--prior-motion-count', String(opts.job.priorMotionCount));
    if (opts.job.ownerCalmDecision === true) a.push('--owner-calm');
    return a;
  }
  return [];
}

// ---------- job-dir resolution (v2.1.1, F7) ----------
// Returns {dir} or {error}. Explicit --job-dir wins; otherwise the
// target root itself, then exactly one immediate subdirectory holding
// job.json. A sibling job dir must be passed explicitly - the gate
// never guesses a sibling. Any failure is loud (G-JOBDIR CANNOT-CHECK
// blocks the verdict) so a job can never silently get zero image-first
// coverage because of a subdirectory/sibling layout.
function resolveJobDir(target, explicit) {
  if (explicit) {
    let st;
    try {
      st = statSync(explicit);
    } catch {
      return { error: '--job-dir ' + explicit + ' does not exist' };
    }
    if (!st.isDirectory()) return { error: '--job-dir ' + explicit + ' is not a directory' };
    if (!existsSync(join(resolve(explicit), 'job.json'))) return { error: '--job-dir ' + explicit + ' has no job.json - the image-first records live elsewhere' };
    return { dir: resolve(explicit) };
  }
  if (existsSync(join(resolve(target), 'job.json'))) return { dir: resolve(target) };
  const candidates = [];
  let entries;
  try {
    entries = readdirSync(target, { withFileTypes: true });
  } catch {
    return { dir: null };
  }
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const e of entries) {
    if (!e.isDirectory() && !e.isSymbolicLink()) continue;
    if (IGNORED_DIRS.has(e.name)) continue;
    if (existsSync(join(target, e.name, 'job.json'))) candidates.push(join(target, e.name));
  }
  if (candidates.length === 1) return { dir: resolve(candidates[0]) };
  if (candidates.length > 1) return { error: 'more than one subdirectory holds job.json (' + candidates.join(', ') + ') - pass one explicitly with --job-dir' };
  return { dir: null };
}

// ---------- run one checker, parse its --json output ----------
function describeSpawnError(err) {
  if (!err) return null;
  if (err.code === 'ETIMEDOUT') return 'checker timed out after ' + SPAWN_TIMEOUT_MS / 1000 + 's';
  if (/maxBuffer/i.test(err.message || '')) return 'checker output exceeded ' + SPAWN_MAX_BUFFER / 1024 / 1024 + ' MB';
  return 'checker could not be run: ' + err.message;
}

function runChecker(name, inputs, opts = {}) {
  const scriptFile = CHECKER_SCRIPTS[name];
  if (!scriptFile) {
    return { checker: name, result: 'CANNOT-CHECK', findings: [{ level: 'CANNOT-CHECK', rule: 'G-RUNNER', location: '-', detail: 'checker not in the allowlist: ' + name }] };
  }
  const script = join(HERE, scriptFile);
  if (!existsSync(script)) {
    return {
      checker: name,
      result: 'CANNOT-CHECK',
      findings: [{ level: 'CANNOT-CHECK', rule: 'G-RUNNER', location: '-', detail: 'checker script not found: ' + script }],
    };
  }
  const run = spawnSync(process.execPath, [script, '--json', ...extraArgs(name, opts), ...inputs], {
    encoding: 'utf8',
    timeout: SPAWN_TIMEOUT_MS,
    maxBuffer: SPAWN_MAX_BUFFER,
  });
  if (run.error) {
    return {
      checker: name,
      result: 'CANNOT-CHECK',
      findings: [{ level: 'CANNOT-CHECK', rule: 'G-RUNNER', location: '-', detail: describeSpawnError(run.error) }],
    };
  }
  let parsed = null;
  try {
    parsed = JSON.parse(run.stdout || '');
  } catch {
    parsed = null;
  }
  if (!parsed || typeof parsed !== 'object' || parsed.checker !== name || !Array.isArray(parsed.findings)) {
    // No usable JSON: a crash is CANNOT-CHECK, never FAIL, regardless of
    // the exit status.
    return {
      checker: name,
      result: 'CANNOT-CHECK',
      findings: [{ level: 'CANNOT-CHECK', rule: 'G-RUNNER', location: '-', detail: 'checker produced no usable --json output (exit ' + run.status + ')' }],
    };
  }
  const result = ['PASS', 'FAIL', 'CANNOT-CHECK', 'NOT-APPLICABLE'].includes(parsed.result) ? parsed.result : 'CANNOT-CHECK';
  const findings = parsed.findings.map((f) => ({
    level: f.level,
    rule: f.rule,
    location: f.location,
    detail: f.detail || '',
    hard: f.hard === true || HARD_RULE.test(f.rule || ''),
  }));
  if (findings.length === 0 && result !== 'PASS') {
    findings.push({ level: 'CANNOT-CHECK', rule: 'G-RUNNER', location: '-', detail: 'checker exited ' + run.status + ' with no findings' });
  }
  return { checker: name, result, findings };
}

// ---------- waivers ----------
function loadWaivers(path) {
  // Returns {waivers: [...], invalidLines: [...], fileError: string|null}.
  const out = { waivers: [], invalidLines: [], fileError: null };
  if (!path) return out;
  let raw;
  try {
    raw = readFileSync(path, 'utf8');
  } catch (e) {
    out.fileError = 'waivers file unreadable: ' + e.message;
    return out;
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    out.fileError = 'waivers file is not valid JSON: ' + e.message;
    return out;
  }
  const list = Array.isArray(data) ? data : data.waivers;
  if (!Array.isArray(list)) {
    out.fileError = 'waivers file has no waivers array';
    return out;
  }
  for (const w of list) {
    const rule = typeof w.rule === 'string' ? w.rule.trim() : '';
    const reason = typeof w.reason === 'string' ? w.reason.trim() : '';
    const location = typeof w.location === 'string' ? w.location : null;
    const checker = typeof w.checker === 'string' ? w.checker.trim() : '';
    const decider = typeof w.decider === 'string' ? w.decider.trim() : '';
    const date = typeof w.date === 'string' ? w.date.trim() : '';
    const closes = typeof w.closes === 'string' ? w.closes.trim() : '';
    const extra = { checker, decider, date, closes };
    if (!rule) {
      out.invalidLines.push('INVALID-WAIVER - missing rule');
      out.waivers.push({ rule: '', location, reason, ...extra, applied: false, invalid: true });
    } else if (!reason) {
      out.invalidLines.push('INVALID-WAIVER ' + rule + ' missing reason');
      out.waivers.push({ rule, location, reason, ...extra, applied: false, invalid: true });
    } else if (!decider || !date) {
      out.invalidLines.push('INVALID-WAIVER ' + rule + ' missing decider or date (a waiver names who decided and when)');
      out.waivers.push({ rule, location, reason, ...extra, applied: false, invalid: true });
    } else if (location !== null && location.trim() === '') {
      // An empty location is neither omitted nor a real location - most
      // plausibly a typo; it must not silently waive every finding.
      out.invalidLines.push('INVALID-WAIVER ' + rule + ' empty location');
      out.waivers.push({ rule, location, reason, ...extra, applied: false, invalid: true });
    } else {
      out.waivers.push({ rule, location, reason, ...extra, applied: false, invalid: false });
    }
  }
  return out;
}

// ---------- argument parsing ----------
// node scripts/gate.mjs <target-dir> [--waivers <file>] [--json]
//   [--facts <facts.json>] [--allowlist <allowlist.json>] [--dense]
//   [--job-dir <dir>]
// Positional extras are tolerated: the first existing directory is the
// target, a second existing directory is the job dir (v2.1.1 - the
// fixture harness resolves flag values against the case dir, so the
// positional form is the honest one for fixtures), a positional .json
// file is the waivers file, anything else is skipped silently
// (non-matching input files are never an error).
function parseArgs(argv) {
  let target = null;
  let jobDir = null;
  let waivers = null;
  let json = false;
  let facts = null;
  let allowlist = null;
  let dense = false;
  const unknownFlags = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') json = true;
    else if (a === '--waivers') waivers = argv[++i] || null;
    else if (a.startsWith('--waivers=')) waivers = a.slice('--waivers='.length);
    else if (a === '--facts') facts = argv[++i] || null;
    else if (a.startsWith('--facts=')) facts = a.slice('--facts='.length);
    else if (a === '--allowlist') allowlist = argv[++i] || null;
    else if (a.startsWith('--allowlist=')) allowlist = a.slice('--allowlist='.length);
    else if (a === '--job-dir') jobDir = argv[++i] || null;
    else if (a.startsWith('--job-dir=')) jobDir = a.slice('--job-dir='.length);
    else if (a === '--dense') dense = true;
    else if (a.startsWith('--')) unknownFlags.push(a); // unknown flags are usage errors, never silently ignored
    else if (!target && existsSync(a) && statSync(a).isDirectory()) target = a;
    else if (!jobDir && existsSync(a) && statSync(a).isDirectory()) jobDir = a;
    else if (!waivers && a.toLowerCase().endsWith('.json') && existsSync(a)) waivers = a;
    // any other positional is skipped silently
  }
  return { target, jobDir, waivers, json, facts, allowlist, dense, unknownFlags };
}

// ---------- main ----------
function main() {
  const { target, jobDir: explicitJobDir, waivers, json, facts, allowlist, dense, unknownFlags } = parseArgs(process.argv.slice(2));
  if (unknownFlags.length) {
    process.stderr.write('unknown flag: ' + unknownFlags.join(', ') + '\nusage: node scripts/gate.mjs <target-dir> [--waivers <file>] [--json] [--facts <facts.json>] [--allowlist <allowlist.json>] [--dense] [--job-dir <dir>]\n');
    process.exit(2);
  }
  if (!target) {
    process.stderr.write('usage: node scripts/gate.mjs <target-dir> [--waivers <file>] [--json] [--facts <facts.json>] [--allowlist <allowlist.json>] [--dense] [--job-dir <dir>]\n');
    process.exit(2);
  }
  const resolved = resolveJobDir(target, explicitJobDir);
  const jobDir = resolved.dir || null;
  const got = collectInputs(resolve(target));
  let job = null;
  if (jobDir) {
    try { job = JSON.parse(readFileSync(join(jobDir, 'job.json'), 'utf8')); } catch { job = null; }
  }
  const results = CHECKERS.map((name) => runChecker(name, inputsFor(name, got, resolve(target), jobDir), { facts, allowlist, dense, jobDir, job }));

  const loaded = loadWaivers(waivers);
  // v3.0.0 verdict contract. Checkers measure and report. Findings,
  // hard lines and written waivers are reported in the open and the
  // owner decides delivery. The gate never decides alone.
  // - CLEAN: no open findings.
  // - OPEN-WITH-FINDINGS: taste findings, warnings or cannot-checks open.
  // - HARD-LINE-OPEN: an uncovered hard-line FAIL.
  // - WAIVED: every open finding covered by a written waiver, listed.
  // Exit 0 for CLEAN, OPEN-WITH-FINDINGS and WAIVED. Exit 1 only for
  // HARD-LINE-OPEN or a runner failure (G-RUNNER). Exit 2 for usage.
  // CANNOT-CHECK is never a pass and never blocks alone; it is reported
  // as not proven. NOT-APPLICABLE, ALLOWED and WARN findings are
  // printed in the open. WARN is advisory and does not change the
  // verdict; taste FAIL findings and cannot-checks make it
  // OPEN-WITH-FINDINGS.
  const open = []; // {checker, finding}
  for (const r of results) {
    for (const f of r.findings) {
      f.waived = false;
      if (f.level === 'FAIL' || f.level === 'CANNOT-CHECK') open.push({ checker: r.checker, finding: f });
    }
  }
  for (const p of got.problems) {
    open.push({
      checker: 'gate',
      finding: { level: 'CANNOT-CHECK', rule: 'G-WALK', location: target, detail: p + ' (not proven: fix the walk problem and re-run)', hard: false, waived: false },
    });
  }
  // An unresolvable job directory is CANNOT-CHECK with the path named,
  // never a silent pass and never a stop on its own.
  if (resolved.error) {
    open.push({
      checker: 'gate',
      finding: { level: 'CANNOT-CHECK', rule: 'G-JOBDIR', location: target, detail: resolved.error + ' (not proven: pass a job directory holding job.json, or record that the job is not image-first)', hard: false, waived: false },
    });
  }
  for (const w of loaded.waivers) {
    if (w.invalid) continue;
    const covered = open.filter(
      (o) =>
        !o.finding.waived &&
        o.finding.rule === w.rule &&
        (!w.checker || o.checker === w.checker) &&
        (w.location === null || o.finding.location.includes(w.location)),
    );
    if (covered.length > 0) {
      w.applied = true;
      w.coveredLocation = covered[0].finding.location;
      for (const o of covered) o.finding.waived = true;
    }
  }
  const uncovered = open.filter((o) => !o.finding.waived);
  const hardOpen = uncovered.some((o) => o.finding.level === 'FAIL' && o.finding.hard);
  const runnerFailed = uncovered.some((o) => o.finding.rule === 'G-RUNNER');
  let verdict = 'CLEAN';
  if (hardOpen) verdict = 'HARD-LINE-OPEN';
  else if (uncovered.length > 0) verdict = 'OPEN-WITH-FINDINGS';
  else if (loaded.waivers.some((w) => w.applied)) verdict = 'WAIVED';

  if (json) {
    console.log(
      JSON.stringify(
        {
          verdict,
          checkers: results.map((r) => ({ checker: r.checker, result: r.result, findings: r.findings })),
          waivers: loaded.waivers.map((w) => ({ checker: w.checker, rule: w.rule, location: w.location, reason: w.reason, decider: w.decider, date: w.date, closes: w.closes, applied: w.applied })),
          waiversError: loaded.fileError,
          invalidWaivers: loaded.invalidLines,
          walkProblems: got.problems,
        },
        null,
        2,
      ),
    );
  } else {
    console.log('GATE: ' + verdict);
    for (const r of results) {
      console.log(`CHECKER ${r.checker} ${r.result} ${r.findings.length}`);
    }
    if (loaded.fileError) console.log('INVALID-WAIVERS ' + loaded.fileError);
    for (const w of loaded.waivers) {
      if (w.invalid) continue;
      if (w.applied) {
        console.log(`WAIVED ${w.rule} ${w.location !== null ? w.location : w.coveredLocation} decided by ${w.decider} on ${w.date}: ${w.reason}${w.closes ? ' Closes when: ' + w.closes : ''}`);
      } else {
        console.log('UNUSED-WAIVER ' + w.rule);
      }
    }
    for (const line of loaded.invalidLines) console.log(line);
    // Every open finding, plus ALLOWED and NOT-APPLICABLE records, in
    // the open. Nobody claims a clean gate from an open verdict.
    for (const r of results) {
      for (const f of r.findings) {
        if (f.level === 'ALLOWED' || f.level === 'NOT-APPLICABLE' || f.level === 'WARN') {
          console.log(`${f.level} ${f.rule} ${f.location}${f.detail ? ' ' + f.detail : ''}`);
        }
      }
    }
    for (const o of uncovered) {
      const f = o.finding;
      console.log(`${f.level} ${f.rule} ${f.location}${f.detail ? ' ' + f.detail : ''}${f.hard && f.level === 'FAIL' ? ' [hard line]' : ''}`);
    }
  }
  process.exit(verdict === 'HARD-LINE-OPEN' || runnerFailed ? 1 : 0);
}

main();
