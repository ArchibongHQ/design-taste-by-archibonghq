// gate.mjs — Orchestrator: runs the 16 checkers over a target directory,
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
const CHECKERS = ['contrast', 'tokens', 'copy-lint', 'slop', 'motion', 'scroll', 'perf', 'mobile', 'visual', 'consistency', 'rows', 'inner-overflow', 'persuade', 'a11y', 'meta', 'image-first']; // v2.1.0: 16 checkers, mapped to the seven gates in SKILL.md §8
// v2.0.0 (audit §12.8 — the old "coordinator post-step" was undefined):
// the extracted.css step is defined in SKILL.md §Scripts: before the
// gate, collect the page's CSS into extracted.css (stylesheets in load
// order, inline <style> blocks after). Tokens scores extracted.css when
// it exists, otherwise all *.css in the target — never index.html (it
// parses its input as CSS; fed HTML it produces parser noise).
// Per-checker extra arguments, from the gate's own --facts / --allowlist
// flags (brief-specific data, never hardcoded): persuade gets --facts,
// copy-lint gets --allowlist. Absent flags mean the checker runs without
// that input (persuade: FAQ coverage is vacuous, claims have no brief
// exemption; copy-lint: no proper-noun exemption).
const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'vendor', 'coverage']);
const MAX_FILES = 5000;
const SPAWN_TIMEOUT_MS = 30000;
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
            problems.push('file cap reached (' + MAX_FILES + ') — rest of target not collected');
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
    case 'motion': return got.css;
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
    case 'image-first': return jobDir ? [jobDir] : target ? [target] : []; // v2.1.1 (F7): the job directory is where job.json + analysis.json + section images live — it may be the target itself, a subdirectory of it, or a sibling passed via --job-dir. Never silently the target root when the records live elsewhere.
    default: return [];
  }
}

function extraArgs(checker, opts) {
  if (checker === 'persuade' && opts.facts) return ['--facts', opts.facts];
  if (checker === 'copy-lint' && opts.allowlist) return ['--allowlist', opts.allowlist];
  if (checker === 'tokens' && opts.dense) return ['--dense'];
  if (checker === 'slop' && opts.jobDir) return ['--job-dir', opts.jobDir];
  return [];
}

// ---------- job-dir resolution (v2.1.1, F7) ----------
// Returns {dir} or {error}. Explicit --job-dir wins; otherwise the
// target root itself, then exactly one immediate subdirectory holding
// job.json. A sibling job dir must be passed explicitly — the gate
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
    if (!existsSync(join(resolve(explicit), 'job.json'))) return { error: '--job-dir ' + explicit + ' has no job.json — the image-first records live elsewhere' };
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
  if (candidates.length > 1) return { error: 'more than one subdirectory holds job.json (' + candidates.join(', ') + ') — pass one explicitly with --job-dir' };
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
  const script = join(HERE, name + '.mjs');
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
  const result = ['PASS', 'FAIL', 'CANNOT-CHECK'].includes(parsed.result) ? parsed.result : 'CANNOT-CHECK';
  const findings = parsed.findings.map((f) => ({
    level: f.level,
    rule: f.rule,
    location: f.location,
    detail: f.detail || '',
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
    if (!rule) {
      out.invalidLines.push('INVALID-WAIVER - missing rule');
      out.waivers.push({ rule: '', location, reason, applied: false, invalid: true });
    } else if (!reason) {
      out.invalidLines.push('INVALID-WAIVER ' + rule + ' missing reason');
      out.waivers.push({ rule, location, reason, applied: false, invalid: true });
    } else if (location !== null && location.trim() === '') {
      // An empty location is neither omitted nor a real location — most
      // plausibly a typo; it must not silently waive every finding.
      out.invalidLines.push('INVALID-WAIVER ' + rule + ' empty location');
      out.waivers.push({ rule, location, reason, applied: false, invalid: true });
    } else {
      out.waivers.push({ rule, location, reason, applied: false, invalid: false });
    }
  }
  return out;
}

// ---------- argument parsing ----------
// node scripts/gate.mjs <target-dir> [--waivers <file>] [--json]
//   [--facts <facts.json>] [--allowlist <allowlist.json>] [--dense]
//   [--job-dir <dir>]
// Positional extras are tolerated: the first existing directory is the
// target, a second existing directory is the job dir (v2.1.1 — the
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
    else if (a.startsWith('--')) continue; // unknown flag: ignore
    else if (!target && existsSync(a) && statSync(a).isDirectory()) target = a;
    else if (!jobDir && existsSync(a) && statSync(a).isDirectory()) jobDir = a;
    else if (!waivers && a.toLowerCase().endsWith('.json') && existsSync(a)) waivers = a;
    // any other positional is skipped silently
  }
  return { target, jobDir, waivers, json, facts, allowlist, dense };
}

// ---------- main ----------
function main() {
  const { target, jobDir: explicitJobDir, waivers, json, facts, allowlist, dense } = parseArgs(process.argv.slice(2));
  if (!target) {
    process.stderr.write('usage: node scripts/gate.mjs <target-dir> [--waivers <file>] [--json] [--facts <facts.json>] [--allowlist <allowlist.json>] [--dense] [--job-dir <dir>]\n');
    process.exit(2);
  }
  const resolved = resolveJobDir(target, explicitJobDir);
  const jobDir = resolved.dir || null;
  const got = collectInputs(resolve(target));
  const results = CHECKERS.map((name) => runChecker(name, inputsFor(name, got, resolve(target), jobDir), { facts, allowlist, dense, jobDir }));

  const loaded = loadWaivers(waivers);
  // Apply valid waivers to uncovered FAIL / CANNOT-CHECK findings.
  // P-NOT-PERSUADE is "not applicable to this page", not an open item:
  // the persuade checker reports it as CANNOT-CHECK so scoring excludes
  // it from applicable checkers, but it must never block the verdict
  // on Operate-mode pages (enforcement pack, landed 4 Dec 2026).
  // IF-EMPTY is the same shape for the image-first checker: a target
  // with no reference images and no supplied-image note is simply not
  // an image-first job, so it must never block the verdict either.
  // IF-SUPPLIED is the same shape again: a job whose images were
  // supplied by the user and are not stored here cannot have
  // per-section coverage checked, so it must never block the verdict
  // either — the analysis record is still judged, and a missing or
  // incomplete record still blocks via IF-ANALYSIS.
  const open = []; // {checker, finding}
  for (const r of results) {
    for (const f of r.findings) {
      f.waived = false;
      if ((f.level === 'FAIL' || f.level === 'CANNOT-CHECK') && f.rule !== 'P-NOT-PERSUADE' && f.rule !== 'IF-EMPTY' && f.rule !== 'IF-SUPPLIED') open.push({ checker: r.checker, finding: f });
    }
  }
  // Walk problems mean part of the target was not checked: the gate cannot
  // PASS honestly. They enter the open list as a synthetic finding.
  for (const p of got.problems) {
    open.push({
      checker: 'gate',
      finding: { level: 'CANNOT-CHECK', rule: 'G-WALK', location: target, detail: p, waived: false },
    });
  }
  // v2.1.1 (F7): a job dir that could not be resolved is the same shape
  // — the gate must never silently run with zero image-first coverage.
  if (resolved.error) {
    open.push({
      checker: 'gate',
      finding: { level: 'CANNOT-CHECK', rule: 'G-JOBDIR', location: target, detail: resolved.error, waived: false },
    });
  }
  for (const w of loaded.waivers) {
    if (w.invalid) continue;
    const covered = open.filter(
      (o) =>
        !o.finding.waived &&
        o.finding.rule === w.rule &&
        (w.location === null || o.finding.location.includes(w.location)),
    );
    if (covered.length > 0) {
      w.applied = true;
      w.coveredLocation = covered[0].finding.location;
      for (const o of covered) o.finding.waived = true;
    }
  }
  const uncovered = open.filter((o) => !o.finding.waived);
  let verdict = 'PASS';
  if (uncovered.length > 0) verdict = 'OPEN';
  else if (loaded.waivers.some((w) => w.applied)) verdict = 'DONE';

  if (json) {
    console.log(
      JSON.stringify(
        {
          verdict,
          checkers: results.map((r) => ({ checker: r.checker, result: r.result, findings: r.findings })),
          waivers: loaded.waivers.map((w) => ({ rule: w.rule, location: w.location, reason: w.reason, applied: w.applied })),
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
        console.log(`WAIVED ${w.rule} ${w.location !== null ? w.location : w.coveredLocation} ${w.reason}`);
      } else {
        console.log('UNUSED-WAIVER ' + w.rule);
      }
    }
    for (const line of loaded.invalidLines) console.log(line);
    for (const o of uncovered) {
      const f = o.finding;
      console.log(`${f.level} ${f.rule} ${f.location}${f.detail ? ' ' + f.detail : ''}`);
    }
  }
  process.exit(verdict === 'OPEN' ? 1 : 0);
}

main();
