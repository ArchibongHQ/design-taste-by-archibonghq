#!/usr/bin/env node
// visual.mjs - Gate 6 harness (screenshots exist, right sizes; the looking
// stays human).
// Input: one screenshot directory, or the screenshot files themselves.
// Screenshots must exist at 1440 / 1024 / 768 / 390 (any prefix with a
// width suffix, e.g. home-1440.png). Pixel width is parsed from the PNG
// IHDR chunk with stdlib only - no image library. Heights are reported,
// never judged. A non-PNG file where a screenshot is expected is a
// CANNOT-CHECK. The actual looking stays human: each present,
// correctly-sized shot gets a V-REVIEW checklist line for the reviewer.
// Node stdlib only. Read-only: never writes to the files it checks.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';

const CHECKER = 'visual';
const WIDTHS = [1440, 1024, 768, 390, 320]; // v3.0.0: 320 is a hard-line width and needs a screenshot
const findings = [];
const seen = new Set();
function add(level, rule, location, detail) {
  const d = String(detail).replace(/\s+/g, ' ').trim();
  const key = level + '|' + rule + '|' + location + '|' + d;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ level, rule, location, detail: d });
}
function computeResult() {
  if (findings.some(f => f.level === 'FAIL')) return 'FAIL';
  if (findings.some(f => f.level === 'CANNOT-CHECK')) return 'CANNOT-CHECK';
  return 'PASS';
}
function emit(json) {
  const result = computeResult();
  if (json) {
    process.stdout.write(JSON.stringify({ checker: CHECKER, result, findings }, null, 2) + '\n');
  } else {
    const lines = ['CHECK ' + CHECKER];
    for (const f of findings) lines.push(f.level + ' ' + f.rule + ' ' + f.location + ' ' + f.detail);
    lines.push('RESULT: ' + result);
    process.stdout.write(lines.join('\n') + '\n');
  }
  process.exit(result === 'FAIL' ? 1 : result === 'CANNOT-CHECK' ? 2 : 0);
}

// ---- PNG size (signature + IHDR, stdlib only) ----
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
function readPngSize(buf) {
  if (!buf || buf.length < 24) return null;
  if (!buf.subarray(0, 8).equals(PNG_SIG)) return null;
  if (buf.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

// ---- collect screenshots: a directory input is scanned; file inputs are
// taken as the screenshot set. Non-matching files are skipped silently.
// Every matching file per width is kept (not just the first): a wrong-size
// second shot must not hide behind a correct first one.
function collectShots(inputs) {
  const shots = new Map(); // width -> [file paths]
  let base = '-';
  function consider(file) {
    const m = basename(file).match(/-(\d+)\.png$/i);
    if (!m) return;
    const w = Number(m[1]);
    if (!WIDTHS.includes(w)) return;
    if (!shots.has(w)) shots.set(w, []);
    shots.get(w).push(file);
  }
  for (const input of inputs) {
    let st;
    try {
      st = statSync(input);
    } catch {
      st = null;
    }
    if (!st) {
      add('CANNOT-CHECK', 'V-MISSING', input, 'screenshot input not found or unreadable');
      continue;
    }
    if (st.isDirectory()) {
      base = input;
      let names;
      try {
        names = readdirSync(input).sort();
      } catch (e) {
        add('CANNOT-CHECK', 'V-FORMAT', input, 'screenshot directory is unreadable: ' + e.message);
        continue;
      }
      for (const f of names) consider(join(input, f));
    } else {
      if (base === '-') base = dirname(input);
      consider(input);
    }
  }
  return { shots, base };
}

// ---- main ----
function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const inputs = args.filter(a => a !== '--json');
  const { shots, base } = collectShots(inputs);
  for (const w of WIDTHS) {
    const files = shots.get(w) || [];
    if (files.length === 0) {
      add('CANNOT-CHECK', 'V-MISSING', base, 'no screenshot for width ' + w);
      continue;
    }
    for (const file of files) {
      let size = null;
      try {
        size = readPngSize(readFileSync(file));
      } catch {
        size = null;
      }
      if (!size) {
        add('CANNOT-CHECK', 'V-FORMAT', file, file + ' is not a valid PNG');
        continue;
      }
      if (size.width !== w) {
        add('FAIL', 'V-WIDTH', file, file + ' is ' + size.width + 'px wide - expected ' + w + 'px');
        continue;
      }
      add('PASS', 'V-DIM', file, size.width + 'x' + size.height);
      add('PASS', 'V-REVIEW', String(w), 'look at ' + file + ': one system, equal edges, no placeholder, no caption under images');
    }
  }
  emit(json);
}
main();
