#!/usr/bin/env node
// mobile.mjs — Gate 3 (mobile check, input-driven).
// Input: one DOM dump JSON file (see specs/DOM-DUMP-FORMAT.md). The checker
// never drives a browser; capture is agent-side. Required captures: 320
// and 390. Tap targets ≥ 44px tall and ≥ 8px apart; no overflow past
// 320px; one column at 390px. Buttons narrower than 326px at 390 are a
// WARN only (the checker cannot tell primary from secondary).
// Node stdlib only. Read-only: never writes to the files it checks.
import { readFileSync, existsSync } from 'node:fs';

const CHECKER = 'mobile';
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

// ---- geometry helpers ----
const INTERACTIVE_ROLES = new Set(['button', 'link', 'textbox', 'checkbox', 'radio', 'switch', 'tab', 'menuitem']);
const INTERACTIVE_TAGS = new Set(['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA']);
function isInteractive(el) {
  return INTERACTIVE_ROLES.has(String(el.role || '').toLowerCase())
    || INTERACTIVE_TAGS.has(String(el.tag || '').toUpperCase());
}
function edgeGap(a, b) {
  const dx = Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.width, b.x + b.width));
  const dy = Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.height, b.y + b.height));
  return Math.sqrt(dx * dx + dy * dy);
}
function fmt(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

// ---- per-capture checks (width is 320 or 390) ----
function checkCapture(cap, width, file) {
  const loc = file + ':' + width;
  // A capture without a valid elements array, or with non-finite
  // geometry, cannot be checked — it must not pass vacuously.
  if (!cap || !Array.isArray(cap.elements)) {
    add('CANNOT-CHECK', 'MO-NODUMP', loc, 'capture at ' + width + ' has no elements array');
    return;
  }
  for (const el of cap.elements) {
    const nums = [el.x, el.y, el.width, el.height];
    if (nums.some((n) => typeof n !== 'number' || !Number.isFinite(n))) {
      add('CANNOT-CHECK', 'MO-NODUMP', loc, 'capture at ' + width + ' has non-finite geometry on ' + (el.selector || 'an element'));
      return;
    }
  }
  if (cap.scrollWidth !== undefined && (typeof cap.scrollWidth !== 'number' || !Number.isFinite(cap.scrollWidth))) {
    add('CANNOT-CHECK', 'MO-NODUMP', loc, 'capture at ' + width + ' has non-finite scrollWidth');
    return;
  }
  const els = cap.elements;
  const interactive = els.filter(isInteractive);

  // Tap height: every interactive element ≥ 44px tall.
  for (const el of interactive) {
    if (typeof el.height === 'number' && el.height < 44) {
      add('FAIL', 'MO-TAP-HEIGHT', loc, el.selector + ' is ' + fmt(el.height) + 'px tall — tap targets ≥ 44px');
    }
  }
  // Tap gap: each pair of interactive elements ≥ 8px apart (edge to edge).
  for (let i = 0; i < interactive.length; i++) {
    for (let j = i + 1; j < interactive.length; j++) {
      const d = edgeGap(interactive[i], interactive[j]);
      if (d < 8) {
        add('FAIL', 'MO-TAP-GAP', loc, interactive[i].selector + ' is ' + fmt(d) + 'px from ' + interactive[j].selector + ' — tap targets ≥ 8px apart');
      }
    }
  }

  if (width === 320) {
    // Overflow: scrollWidth must not exceed the viewport; no element may
    // extend past 320px (one finding per element, capped at 10).
    if (typeof cap.scrollWidth === 'number' && cap.scrollWidth > 320) {
      add('FAIL', 'MO-OVERFLOW-320', loc, 'scrollWidth ' + cap.scrollWidth + ' > 320');
    }
    const past = els.filter(el => typeof el.x === 'number' && typeof el.width === 'number' && el.x + el.width > 320);
    for (const el of past.slice(0, 10)) {
      add('FAIL', 'MO-OVERFLOW-320', loc, el.selector + ' extends to ' + fmt(el.x + el.width) + 'px at 320');
    }
    if (past.length > 10) {
      add('FAIL', 'MO-OVERFLOW-320', loc, (past.length - 10) + ' more element(s) extend past 320px at 320');
    }
  }

  if (width === 390) {
    // One column: no two siblings laid out side by side (y-ranges overlap
    // by ≥ 50% of the smaller height and x-ranges do not overlap).
    const byParent = new Map();
    for (const el of els) {
      if (el.parent == null) continue;
      if (!byParent.has(el.parent)) byParent.set(el.parent, []);
      byParent.get(el.parent).push(el);
    }
    for (const sibs of byParent.values()) {
      for (let i = 0; i < sibs.length; i++) {
        for (let j = i + 1; j < sibs.length; j++) {
          const a = sibs[i], b = sibs[j];
          const xOverlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
          const yOverlap = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
          if (xOverlap <= 0 && yOverlap >= 0.5 * Math.min(a.height, b.height)) {
            add('FAIL', 'MO-COLUMN-390', loc, a.selector + ' and ' + b.selector + ' side by side at 390 — one column');
          }
        }
      }
    }
    // Button width: WARN only — a narrow button may be a secondary action.
    for (const el of els) {
      if (String(el.role || '').toLowerCase() === 'button' && typeof el.width === 'number' && el.width < 326) {
        add('WARN', 'MO-BUTTON-WIDTH', loc, el.selector + ' is ' + fmt(el.width) + 'px wide at 390 — confirm it is not a primary action');
      }
    }
  }
}

// ---- main ----
function checkDump(dump, file) {
  // Every capture at each required width is checked (not just the first):
  // a failing second capture must not hide behind a passing first one.
  // Findings are prefixed with the dump file, so a failing dump is
  // identifiable when several are supplied.
  const caps320 = [];
  const caps390 = [];
  for (const cap of dump.captures) {
    const w = cap && cap.viewport && cap.viewport.width;
    if (w === 320) caps320.push(cap);
    else if (w === 390) caps390.push(cap);
    // Extra viewports are ignored; only 320 and 390 are checked.
  }
  if (caps320.length === 0) add('CANNOT-CHECK', 'MO-NOVIEWPORT', file, 'no 320 capture in the dump');
  if (caps390.length === 0) add('CANNOT-CHECK', 'MO-NOVIEWPORT', file, 'no 390 capture in the dump');
  for (const cap of caps320) checkCapture(cap, 320, file);
  for (const cap of caps390) checkCapture(cap, 390, file);
}
function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const inputs = args.filter(a => a !== '--json');
  // Non-JSON inputs are not direct inputs: skip them silently. Every
  // supplied dump is checked (never just the first); a dump that cannot
  // be read is CANNOT-CHECK, never skipped. If no readable dump remains,
  // MO-NODUMP fires (never a pass).
  let checkedAny = false;
  for (const input of inputs) {
    if (!input.toLowerCase().endsWith('.json')) continue;
    if (!existsSync(input)) {
      add('CANNOT-CHECK', 'MO-NODUMP', input, 'DOM dump file not found');
      continue;
    }
    let parsed;
    try {
      parsed = JSON.parse(readFileSync(input, 'utf8'));
    } catch (e) {
      add('CANNOT-CHECK', 'MO-NODUMP', input, 'DOM dump file is not valid JSON: ' + e.message);
      continue;
    }
    if (!parsed || !Array.isArray(parsed.captures)) {
      add('CANNOT-CHECK', 'MO-NODUMP', input, 'DOM dump file has no captures array');
      continue;
    }
    checkedAny = true;
    checkDump(parsed, input);
  }
  if (!checkedAny && !findings.length) {
    add('CANNOT-CHECK', 'MO-NODUMP', inputs[0] || '-', 'DOM dump file missing or not valid JSON');
  }
  emit(json);
}
main();
