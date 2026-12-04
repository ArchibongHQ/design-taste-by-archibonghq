#!/usr/bin/env node
// consistency.mjs — One system.
// Inputs: one CSS file. Groups declarations into variants per element class
// (one button pair, one card style, one radius scale, one link look) and
// reports each distinct variant found, with counts. State rules
// (:hover/:focus/:active/:disabled) fold into their base selector's variant;
// a button pair is a maximum of 2, not a quota. A file with no
// button/card/link selectors at all is a PASS with zero variants, not a
// cannot-check. Radius values are reported only, never re-failed here.
// Parser limits: the hand-rolled CSS parser below understands flat rule
// sets plus @media and @keyframes. Nested rules (a `{` inside a rule body,
// or `&` in a selector) cannot be attributed to a selector, so they are
// reported CANNOT-CHECK (K-EXOTIC) instead of guessed. Unknown at-rules
// (@supports, @layer, @container, ...) are skipped as opaque blocks: their
// contents are neither checked nor reported. Only shorthand `border` /
// `background` values are read for the variant tuples; longhand
// border-width/style/color or background-* splits are not merged into them.
// Node stdlib only.
import { readFileSync, existsSync } from 'node:fs';

const CHECKER = 'consistency';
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

// ---- CSS parser (hand-rolled; same limits as documented above) ----
function parseCss(text, lineBase = 1) {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  const starts = [0];
  for (let i = 0; i < clean.length; i++) if (clean[i] === '\n') starts.push(i + 1);
  const L = off => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= off) lo = mid; else hi = mid - 1; } return lo + lineBase; };
  const n = clean.length;
  const rules = [], keyframes = new Map(), exotic = [];
  let i = 0;
  const ws = c => c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '\f';
  const skipWs = () => { while (i < n && ws(clean[i])) i++; };
  function readPrelude() {
    const start = i; let depth = 0, str = null;
    while (i < n) {
      const c = clean[i];
      if (str) { if (c === str) str = null; }
      else if (c === '"' || c === "'") str = c;
      else if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (depth === 0 && (c === '{' || c === ';' || c === '}')) return { prelude: clean.slice(start, i).trim(), term: c, start };
      i++;
    }
    return { prelude: clean.slice(start).trim(), term: '', start };
  }
  function skipBalanced() { // opening '{' already consumed
    let depth = 1, str = null;
    while (i < n) {
      const c = clean[i];
      if (str) { if (c === str) str = null; }
      else if (c === '"' || c === "'") str = c;
      else if (c === '{') depth++;
      else if (c === '}') { if (--depth === 0) { i++; return true; } }
      i++;
    }
    return false;
  }
  function parseDecls(ruleLine) {
    const decls = [];
    for (;;) {
      skipWs();
      if (i >= n) { exotic.push({ line: ruleLine, construct: 'unbalanced braces' }); break; }
      if (clean[i] === '}') { i++; break; }
      if (clean[i] === '{') { exotic.push({ line: L(i), construct: 'nested rule' }); i++; skipBalanced(); continue; }
      const dStart = i; let depth = 0, str = null, term = '';
      while (i < n) {
        const c = clean[i];
        if (str) { if (c === str) str = null; }
        else if (c === '"' || c === "'") str = c;
        else if (c === '(') depth++;
        else if (c === ')') depth--;
        else if (depth === 0 && (c === ';' || c === '}' || c === '{')) { term = c; break; }
        i++;
      }
      const raw = clean.slice(dStart, i).trim();
      const ci = raw.indexOf(':');
      if (ci > 0) decls.push({ prop: raw.slice(0, ci).trim().toLowerCase(), value: raw.slice(ci + 1).trim(), line: L(dStart) });
      if (term === ';') { i++; continue; }
      if (term === '}') { i++; break; }
      if (term === '{') { exotic.push({ line: L(i), construct: 'nested rule' }); i++; skipBalanced(); continue; }
      break;
    }
    return decls;
  }
  function parseKeyframes(name, kfLine) {
    const frames = [];
    for (;;) {
      skipWs();
      if (i >= n) { exotic.push({ line: kfLine, construct: 'unbalanced braces' }); break; }
      if (clean[i] === '}') { i++; break; }
      const fr = readPrelude();
      if (fr.term !== '{') { if (fr.term === ';') { i++; continue; } break; }
      i++;
      frames.push({ selector: fr.prelude, decls: parseDecls(L(fr.start)), line: L(fr.start) });
    }
    keyframes.set(name, frames);
  }
  function parseSeq(media) {
    for (;;) {
      skipWs();
      if (i >= n) return;
      if (clean[i] === '}') { i++; return; }
      const pr = readPrelude();
      if (pr.term === ';') { i++; continue; }
      if (pr.term === '}') { i++; return; }
      if (pr.term !== '{') return;
      const ruleLine = L(pr.start), prelude = pr.prelude;
      i++;
      if (prelude.startsWith('@media')) { parseSeq(prelude.slice(6).trim()); continue; }
      const km = prelude.match(/^@(?:-webkit-|-moz-)?keyframes\s+(\S+)/);
      if (km) { parseKeyframes(km[1], ruleLine); continue; }
      if (prelude.startsWith('@')) { skipBalanced(); continue; }
      if (prelude.includes('&')) { exotic.push({ line: ruleLine, construct: 'nested rule with "&"' }); skipBalanced(); continue; }
      rules.push({ selector: prelude, decls: parseDecls(ruleLine), line: ruleLine, media: media || null });
    }
  }
  parseSeq(null);
  return { rules, keyframes, exotic };
}

// ---- Variant grouping ----
function splitTopLevel(value) {
  const out = []; let depth = 0, str = null, cur = '';
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (str) { cur += c; if (c === str) str = null; }
    else if (c === '"' || c === "'") { str = c; cur += c; }
    else if (c === '(') { depth++; cur += c; }
    else if (c === ')') { depth--; cur += c; }
    else if (c === ',' && depth === 0) { out.push(cur.trim()); cur = ''; }
    else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
const STATE_PSEUDOS = /:(hover|focus|focus-visible|focus-within|active|disabled|enabled|visited|link)\b/g;
function baseSelector(sel) {
  return sel.replace(STATE_PSEUDOS, '').replace(/\s+/g, ' ').trim();
}
function norm(value) {
  return value == null ? 'unset' : String(value).replace(/\s+/g, ' ').trim().toLowerCase();
}
// Collect variant data for one file. Bases and radius counts are
// returned so the caller can merge them across ALL inputs and report
// once: the variant budgets are per system, not per file.
function collectConsistency(parsed, file) {
  const empty = { bases: new Map(), radiusCounts: new Map() };
  for (const ex of parsed.exotic) add('CANNOT-CHECK', 'K-EXOTIC', file + ':' + ex.line, 'exotic CSS (' + ex.construct + ') cannot be parsed');
  if (parsed.exotic.length) return empty; // unparseable input: nothing else can be checked reliably
  // Per base selector: merged declarations. State rules fold into their
  // base; the base value wins for EVERY tuple property (a hover colour
  // change does not split a variant) — a state value only fills in when
  // the base sets nothing.
  const bases = new Map(); // base -> {baseDecls, stateDecls, rules, kinds}
  const radiusCounts = new Map();
  for (const rule of parsed.rules) {
    for (const d of rule.decls) {
      if (d.prop === 'border-radius') {
        const v = norm(d.value);
        radiusCounts.set(v, (radiusCounts.get(v) || 0) + 1);
      }
    }
    for (const part of splitTopLevel(rule.selector)) {
      const sel = part.trim();
      if (!sel) continue;
      const lower = sel.toLowerCase();
      // Whole-token matching on the selector's tokens (class names,
      // element names): 'btn' and 'card' allow hyphen/underscore
      // suffixed variants (.btn-primary, .card-wide), but 'primary' and
      // 'secondary' must be bare tokens — .primary-text is not a button
      // and .cardinal is not a card.
      const tokens = lower.split(/[^a-z0-9_-]+/).filter(Boolean);
      const kinds = new Set();
      if (tokens.some((t) => t === 'button' || t === 'btn' || t.startsWith('btn-') || t.startsWith('btn_') || t === 'primary' || t === 'secondary') || /input\[type=(["']?)(submit|button)\1\]/.test(lower)) kinds.add('button');
      if (tokens.some((t) => t === 'card' || t.startsWith('card-') || t.startsWith('card_'))) kinds.add('card');
      if (lower === 'a' || /^a:/.test(lower) || /\.link\b/.test(lower) || /\.link[-_]/.test(lower) || /(^|[\s>+~])a($|[\s>+~:.#\[])/.test(lower)) kinds.add('link');
      if (!kinds.size) continue;
      const isState = /:(hover|focus|focus-visible|focus-within|active|disabled|enabled|visited|link)\b/.test(sel);
      const base = baseSelector(sel);
      if (!bases.has(base)) bases.set(base, { baseDecls: new Map(), stateDecls: new Map(), rules: 0, kinds: new Set() });
      const rec = bases.get(base);
      rec.rules++;
      for (const k of kinds) rec.kinds.add(k);
      const target = isState ? rec.stateDecls : rec.baseDecls;
      for (const d of rule.decls) target.set(d.prop, d.value);
    }
  }
  return { bases, radiusCounts };
}
function reportConsistency(bases, radiusCounts, file) {
  function variantsFor(kind, props, labels) {
    const groups = new Map(); // tuple key -> {display, rules}
    for (const [base, rec] of bases) {
      if (!rec.kinds.has(kind)) continue;
      const vals = props.map(p => {
        if (p === 'background') {
          const v = rec.baseDecls.get('background-color') ?? rec.baseDecls.get('background') ?? rec.stateDecls.get('background-color') ?? rec.stateDecls.get('background');
          return norm(v);
        }
        if (kind === 'link' && p === 'color') {
          return norm(rec.baseDecls.get('color') ?? rec.stateDecls.get('color'));
        }
        // Base wins for every tuple property; a state value only fills
        // in when the base sets nothing.
        return norm(rec.baseDecls.get(p) ?? rec.stateDecls.get(p));
      });
      const key = vals.join('|');
      const display = labels.map((l, i) => l + ' ' + vals[i]).join(', ');
      if (!groups.has(key)) groups.set(key, { display, rules: 0, bases: 0 });
      const g = groups.get(key);
      g.rules += rec.rules;
      g.bases++;
    }
    return [...groups.values()];
  }
  function report(kind, ruleId, variants, limit, plural, limitText) {
    const n = variants.length;
    if (n > limit) {
      add('FAIL', ruleId, file, n + ' ' + plural + ' — ' + limitText);
      variants.forEach((v, i) => add('FAIL', ruleId, file, 'variant ' + (i + 1) + ': (' + v.display + ') (' + v.rules + ' rules)'));
    } else {
      add('PASS', ruleId, file, n + ' ' + plural + ' — ' + limitText);
      variants.forEach((v, i) => add('PASS', ruleId, file, 'variant ' + (i + 1) + ': (' + v.display + ') (' + v.rules + ' rules)'));
    }
  }
  const buttonVariants = variantsFor('button', ['background', 'color', 'border', 'border-radius', 'padding', 'font-size'], ['bg', 'color', 'border', 'radius', 'padding', 'font-size']);
  report('button', 'K-BUTTON', buttonVariants, 2, 'button variants', 'one pair (max 2)');
  const cardVariants = variantsFor('card', ['background', 'border', 'border-radius', 'padding', 'box-shadow'], ['bg', 'border', 'radius', 'padding', 'shadow']);
  report('card', 'K-CARD', cardVariants, 1, 'card variants', 'one card style');
  const linkVariants = variantsFor('link', ['color', 'text-decoration', 'font-weight'], ['color', 'decoration', 'weight']);
  report('link', 'K-LINK', linkVariants, 1, 'link variants', 'one link look');
  for (const [value, count] of [...radiusCounts.entries()].sort()) {
    add('PASS', 'K-RADIUS', file, 'radius ' + value + ': ' + count + ' use(s)');
  }
}

// ---- main ----
function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const inputs = args.filter(a => a !== '--json');
  if (inputs.length === 0) {
    add('CANNOT-CHECK', 'K-NOINPUT', '-', 'no input files given');
    emit(json);
    return;
  }
  let any = false;
  let firstChecked = null;
  // Bases and radius counts are merged across ALL inputs and reported
  // once: the variant budgets are per system, not per file.
  const aggBases = new Map();
  const aggRadius = new Map();
  for (const input of inputs) {
    const ext = input.toLowerCase().split('.').pop();
    if (!existsSync(input)) { add('CANNOT-CHECK', 'K-UNREADABLE', input, 'input file not found'); continue; }
    if (ext !== 'css') { add('CANNOT-CHECK', 'K-UNREADABLE', input, 'unsupported input type (expected .css)'); continue; }
    let content;
    try {
      content = readFileSync(input, 'utf8');
    } catch (e) {
      add('CANNOT-CHECK', 'K-UNREADABLE', input, 'input file is unreadable: ' + e.message);
      continue;
    }
    const { bases, radiusCounts } = collectConsistency(parseCss(content), input);
    for (const [base, rec] of bases) {
      if (!aggBases.has(base)) { aggBases.set(base, rec); continue; }
      const agg = aggBases.get(base);
      agg.rules += rec.rules;
      for (const k of rec.kinds) agg.kinds.add(k);
      // Later files override earlier ones for the same property (the
      // cascade follows the input order).
      for (const [p, v] of rec.baseDecls) agg.baseDecls.set(p, v);
      for (const [p, v] of rec.stateDecls) agg.stateDecls.set(p, v);
    }
    for (const [v, c] of radiusCounts) aggRadius.set(v, (aggRadius.get(v) || 0) + c);
    if (!firstChecked) firstChecked = input;
    any = true;
  }
  if (any) reportConsistency(aggBases, aggRadius, firstChecked);
  if (!any && !findings.length) add('CANNOT-CHECK', 'K-NOINPUT', '-', 'no matching input files');
  emit(json);
}
main();
