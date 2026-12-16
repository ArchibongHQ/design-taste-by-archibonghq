#!/usr/bin/env node
// a11y.mjs - Accessibility basics checker (cross-gate), v2.0.0.
// Ported from TasteSkill's consistency basics (a11y-name, img-alt,
// field-label, heading-order, tabindex, skip-link, focus-ring,
// menu-toggle) and fixing-accessibility's 9 categories, in the
// statically checkable subset. Inputs: HTML files.
//   A-IMG-ALT      every <img> has an alt attribute (empty alt = decorative, OK)
//   A-BUTTON-NAME  every <button> has visible text or an aria-label
//   A-INPUT-LABEL  every non-hidden <input> has an associated <label>,
//                  aria-label, or aria-labelledby
//   A-HEADING-ORDER heading levels never skip (h1 -> h3 fails)
//   A-LANG         <html> carries a lang attribute
//   A-TABINDEX     no tabindex above 0
//   A-LINK-TEXT    no "click here" / "learn more" link text
//   A-SKIP         (WARN) no skip link to the main content
//   A-H1-COUNT     (WARN) more than one <h1>
// Focus/dialog behaviour (focus trap, Escape closes, initial focus,
// visible focus ring) and announcements (aria-live) are NOT statically
// checkable from markup alone - they are judge-only and belong in the
// human visual + keyboard pass, not here.
// Exit: 0 PASS, 1 FAIL, 2 CANNOT-CHECK. Node stdlib only. Read-only.
import { readFileSync, existsSync } from 'node:fs';

const CHECKER = 'a11y';
const findings = [];
const seen = new Set();
function add(level, rule, location, detail) {
  const d = String(detail).replace(/\s+/g, ' ').trim();
  const key = level + '|' + rule + '|' + location + '|' + d;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ level, rule, location, detail: d, hard: level === 'FAIL' });
}
function computeResult() {
  if (findings.some((f) => f.level === 'FAIL')) return 'FAIL';
  if (findings.some((f) => f.level === 'CANNOT-CHECK')) return 'CANNOT-CHECK';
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

function parseAttrs(s) {
  const attrs = {};
  const re = /([\w:.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let a;
  while ((a = re.exec(s || ''))) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
  return attrs;
}
// Minimal tag walk: returns elements with tag, attrs, line, and the
// text directly between the open tag and its close tag (for buttons/links).
function scanHtml(html) {
  const els = [];
  const starts = [0];
  for (let i = 0; i < html.length; i++) if (html[i] === '\n') starts.push(i + 1);
  const L = (off) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= off) lo = mid; else hi = mid - 1; } return lo + 1; };
  const re = /<!--[\s\S]*?-->|<\/?([A-Za-z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
  const stack = [];
  let m;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<!--')) continue;
    const closing = m[0][1] === '/';
    const tag = (m[1] || '').toLowerCase();
    if (closing) {
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].tag === tag) {
          const el = stack[k];
          el.text = html.slice(el.contentStart, m.index).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
          stack.length = k;
          break;
        }
      }
      continue;
    }
    const el = { tag, attrs: parseAttrs(m[2] || ''), line: L(m.index), text: '', contentStart: re.lastIndex };
    els.push(el);
    if (!/^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(tag) && !/\/\s*$/.test(m[2] || '')) stack.push(el);
  }
  return els;
}

function checkA11y(html, file) {
  const els = scanHtml(html);
  const loc = (el) => file + ':' + el.line;
  const labelFors = new Set(els.filter((e) => e.tag === 'label' && e.attrs.for).map((e) => e.attrs.for));
  const ids = new Set(els.filter((e) => e.attrs.id).map((e) => e.attrs.id));
  let h1Count = 0;
  let prevLevel = 0;
  let hasSkip = false;
  for (const el of els) {
    const a = el.attrs;
    if (el.tag === 'a' && /^#(main|content|primary)$/i.test(a.href || '')) hasSkip = true;
    if (el.tag === 'html' && !a.lang) add('FAIL', 'A-LANG', loc(el), '<html> has no lang attribute');
    if (el.tag === 'img' && !('alt' in a)) add('FAIL', 'A-IMG-ALT', loc(el), '<img> with no alt attribute (empty alt is fine for decorative images)');
    if (el.tag === 'button') {
      const named = (el.text || '').length > 0 || a['aria-label'] || a['aria-labelledby'];
      if (!named) add('FAIL', 'A-BUTTON-NAME', loc(el), '<button> with no visible text and no aria-label');
    }
    if (el.tag === 'input') {
      const type = (a.type || 'text').toLowerCase();
      if (type !== 'hidden' && type !== 'submit' && type !== 'button' && type !== 'image') {
        const labelled = a['aria-label'] || a['aria-labelledby'] || (a.id && labelFors.has(a.id));
        if (!labelled) add('FAIL', 'A-INPUT-LABEL', loc(el), '<input> with no associated <label>, aria-label, or aria-labelledby');
      }
    }
    if (/^h[1-6]$/.test(el.tag)) {
      const level = parseInt(el.tag[1], 10);
      if (level === 1) h1Count++;
      if (prevLevel > 0 && level > prevLevel + 1) add('FAIL', 'A-HEADING-ORDER', loc(el), 'heading jumps from h' + prevLevel + ' to h' + level + ' - levels never skip');
      prevLevel = level;
    }
    if (el.tag === 'a') {
      const text = (el.text || '').trim().toLowerCase();
      if (/^(click here|learn more|read more|more)$/.test(text)) add('FAIL', 'A-LINK-TEXT', loc(el), 'link text "' + el.text + '" names nothing - links name their destination');
    }
    if ('tabindex' in a) {
      const v = parseInt(a.tabindex, 10);
      if (Number.isFinite(v) && v > 0) add('FAIL', 'A-TABINDEX', loc(el), 'tabindex="' + a.tabindex + '" - no tabindex above 0; use the natural order');
    }
  }
  if (!hasSkip) add('WARN', 'A-SKIP', file, 'no skip link to #main / #content, keyboard users start at the top of every page');
  // v3.0.0 additions: focus-visible static signal, duplicated marquee
  // track hidden from assistive tech, pause control where moving
  // content is declared.
  const hasInteractive = els.some((e) => ['a', 'button', 'input', 'select', 'textarea'].includes(e.tag));
  if (hasInteractive && !/:focus(-visible)?\b/.test(html)) {
    add('WARN', 'A-FOCUS-VISIBLE', file, 'no :focus or :focus-visible style signal found, visible focus not proven from markup alone');
  }
  const marqueeTracks = els.filter((e) => /marquee|ticker/.test((e.attrs.class || '') + ' ' + (e.attrs.id || '')));
  const moving = marqueeTracks.length > 0;
  if (moving) {
    const dupVisible = marqueeTracks.filter((e) => /track/.test(e.attrs.class || '') && e.attrs['aria-hidden'] !== 'true');
    if (dupVisible.length > 1) {
      add('FAIL', 'A-MARQUEE-DUP', file, dupVisible.length + ' marquee tracks visible to assistive tech, the duplicated track must be aria-hidden');
    }
    const hasPause = els.some((e) => e.tag === 'button' && /pause/i.test((e.text || '') + ' ' + (e.attrs['aria-label'] || '')));
    if (!hasPause) {
      add('FAIL', 'A-PAUSE', file, 'moving content declared with no pause control, moving content needs a pause mechanism');
    }
  }
  if (h1Count > 1) add('FAIL', 'A-H1-COUNT', file, h1Count + ' <h1> elements, one page, one h1'); // v3.0.0: WARN to FAIL, disclosure and waiver are the only way past
  if (!findings.some((f) => f.level === 'FAIL')) {
    // A clean pass line only when nothing failed on this file.
    add('PASS', 'A-BASICS', file, 'accessible names, labels, heading order, lang, tabindex checked');
  }
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const inputs = args.filter((a) => a !== '--json');
  if (inputs.length === 0) {
    add('CANNOT-CHECK', 'A-NOINPUT', '-', 'no input files given');
    emit(json);
    return;
  }
  let any = false;
  for (const input of inputs) {
    const ext = input.toLowerCase().split('.').pop();
    if (!existsSync(input)) { add('CANNOT-CHECK', 'A-UNREADABLE', input, 'input file not found'); continue; }
    if (ext !== 'html' && ext !== 'htm') continue;
    let content;
    try { content = readFileSync(input, 'utf8'); } catch (e) {
      add('CANNOT-CHECK', 'A-UNREADABLE', input, 'input file is unreadable: ' + e.message);
      continue;
    }
    checkA11y(content, input);
    any = true;
  }
  if (!any && !findings.length) add('CANNOT-CHECK', 'A-NOINPUT', '-', 'no matching input files');
  emit(json);
}
main();
