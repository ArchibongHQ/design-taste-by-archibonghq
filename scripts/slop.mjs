#!/usr/bin/env node
// slop.mjs - anti-pattern checker (reconciled findings).
// Inputs: one or more HTML / CSS files. Reports patterns; never fixes.
// Slop allowance, mode-neutral: the eyebrow (S-KICKER), uppercase
// tracked label (S-UPPERCASE) and decorative numbering (S-NUMBERING)
// devices are ALLOWED in any posture when the job record names the
// devices, a source (reference images, supplied design, recorded
// direction or owner order) and what information they carry, as
// `slopAllowance` in analysis.json or the job log. An allowed finding
// is reported as ALLOWED, never deleted. No mode label is read.
// Autoplay and auto-advancing carousels are allowed with a pause
// control, default playing; without one they fail.
// Parser limits: the hand-rolled CSS parser below understands flat rule
// sets plus @media and @keyframes. Nested rules (a `{` inside a rule body,
// or `&` in a selector) cannot be attributed to a selector, so they are
// reported CANNOT-CHECK (S-EXOTIC) instead of guessed. Unknown at-rules
// (@supports, @layer, @container, ...) are skipped as opaque blocks: their
// contents are neither checked nor reported. The hand-rolled HTML scanner
// understands well-formed tag soup with quoted or bare attribute values;
// script/style contents are kept as raw text.
// Node stdlib only.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const CHECKER = 'slop';
const findings = [];
const seen = new Set();
// v2.1.1 allowance: rule -> device name, set by loadAllowance() when
// the job records grant it. An allowed FAIL is reported ALLOWED, never
// dropped, with the allowance reason in the detail.
const ALLOWED_DEVICE_RULES = { eyebrow: 'S-KICKER', 'uppercase-label': 'S-UPPERCASE', numbering: 'S-NUMBERING' };
const allowedRules = new Map();
let allowanceNote = '';
let allowanceSource = 'reference images';
function add(level, rule, location, detail) {
  const d0 = String(detail).replace(/\s+/g, ' ').trim();
  let lv = level, d = d0;
  if (level === 'FAIL' && allowedRules.has(rule)) {
    lv = 'ALLOWED';
    d = d0 + ' - allowed: ' + allowedRules.get(rule) + ' from ' + allowanceSource + ' (job record slopAllowance: ' + allowanceNote + ')';
  }
  const key = lv + '|' + rule + '|' + location + '|' + d;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ level: lv, rule, location, detail: d });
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

// ---- CSS parser (hand-rolled) ----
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

// ---- Colour helpers ----
const NAMED_COLORS = { black: [0, 0, 0], silver: [192, 192, 192], gray: [128, 128, 128], grey: [128, 128, 128], white: [255, 255, 255], maroon: [128, 0, 0], red: [255, 0, 0], purple: [128, 0, 128], fuchsia: [255, 0, 255], green: [0, 128, 0], lime: [0, 255, 0], olive: [128, 128, 0], yellow: [255, 255, 0], navy: [0, 0, 128], blue: [0, 0, 255], teal: [0, 128, 128], aqua: [0, 255, 255], orange: [255, 165, 0] };
function parseColor(token) {
  const t = token.trim().toLowerCase();
  if (t === 'transparent' || t === 'currentcolor') return null;
  let m = t.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) { let h = m[1]; if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  m = t.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,[^)]*)?\)$/);
  if (m) return [+m[1], +m[2], +m[3]];
  m = t.match(/^hsla?\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%(?:\s*,[^)]*)?\)$/);
  if (m) return hslToRgb(+m[1], +m[2], +m[3]);
  if (NAMED_COLORS[t]) return NAMED_COLORS[t];
  return undefined;
}
function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m2 = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  return [Math.round((r + m2) * 255), Math.round((g + m2) * 255), Math.round((b + m2) * 255)];
}
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}
function colorTokens(value) {
  const out = [];
  const re = /#[0-9a-fA-F]{3,6}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|\b[a-z]+\b/g;
  let m;
  while ((m = re.exec(value))) { const c = parseColor(m[0]); if (c) out.push(c); }
  return out;
}
function hueSpread(colors) {
  const hues = [];
  for (const rgb of colors) { const [h, s] = rgbToHsl(rgb[0], rgb[1], rgb[2]); if (s > 5) hues.push(h); }
  if (hues.length < 2) return 0;
  hues.sort((a, b) => a - b);
  let maxGap = 0;
  for (let k = 0; k < hues.length; k++) {
    const gap = k === hues.length - 1 ? hues[0] + 360 - hues[k] : hues[k + 1] - hues[k];
    if (gap > maxGap) maxGap = gap;
  }
  return 360 - maxGap;
}

// ---- HTML scanner (hand-rolled) ----
// Offset of the closing </tag> at or after `from`, skipping string
// literals: a </script> inside a JS string (or a </style> inside a CSS
// string) must not end the block early.
function findBlockEnd(html, from, tag) {
  let i = from;
  let str = null;
  while (i < html.length) {
    const ch = html[i];
    if (str) {
      if (ch === '\\') i += 2;
      else { if (ch === str) str = null; i++; }
    } else if (ch === '"' || ch === "'" || ch === '`') { str = ch; i++; }
    else if (ch === '<' && html.slice(i, i + 2 + tag.length).toLowerCase() === `</${tag}`) {
      let j = i + 2 + tag.length;
      while (j < html.length && /\s/.test(html[j])) j++;
      if (html[j] === '>') return { start: i, after: j + 1 };
      i++;
    } else i++;
  }
  return null;
}
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
function scanHtml(html) {
  const starts = [0];
  for (let i = 0; i < html.length; i++) if (html[i] === '\n') starts.push(i + 1);
  const L = off => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= off) lo = mid; else hi = mid - 1; } return lo + 1; };
  const elements = [], texts = [], stack = [];
  const tagRe = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([A-Za-z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/gi;
  let last = 0, m;
  function parseAttrs(s) {
    const attrs = {};
    const re = /([\w:.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let a;
    while ((a = re.exec(s))) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
    return attrs;
  }
  while ((m = tagRe.exec(html))) {
    const text = html.slice(last, m.index);
    if (text.trim()) texts.push({ text, line: L(last), parent: stack[stack.length - 1] || null });
    last = tagRe.lastIndex;
    if (m[0].startsWith('<!--') || m[0].toLowerCase().startsWith('<!doctype')) continue;
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    if (closing) {
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].tag === tag) { stack.length = k; break; }
      }
      continue;
    }
    const el = { tag, attrs: parseAttrs(m[3] || ''), line: L(m.index), parent: stack[stack.length - 1] || null, children: [], rawText: '', rawLine: 0 };
    if (el.parent) el.parent.children.push(el);
    elements.push(el);
    if (tag === 'script' || tag === 'style') {
      const end = findBlockEnd(html, tagRe.lastIndex, tag);
      if (end) {
        el.rawText = html.slice(tagRe.lastIndex, end.start);
        el.rawLine = L(tagRe.lastIndex);
        tagRe.lastIndex = end.after;
        last = tagRe.lastIndex;
      }
      continue;
    }
    if (!VOID_TAGS.has(tag) && m[4] !== '/') stack.push(el);
  }
  const tail = html.slice(last);
  if (tail.trim()) texts.push({ text: tail, line: L(last), parent: stack[stack.length - 1] || null });
  return { elements, texts };
}
function isVisibleText(t) {
  let p = t.parent;
  while (p) {
    if (p.tag === 'script' || p.tag === 'style' || p.tag === 'head' || p.tag === 'title' || p.tag === 'noscript' || p.tag === 'template') return false;
    p = p.parent;
  }
  return true;
}
function elementText(el, scanned) {
  let out = '';
  // Banned words are copy-lint owned; slop does not duplicate them.
  for (const t of scanned.texts) {
    let p = t.parent;
    while (p) { if (p === el) { out += t.text + ' '; break; } p = p.parent; }
  }
  return out.replace(/\s+/g, ' ').trim();
}
function ancestors(el) {
  const out = [];
  let p = el.parent;
  while (p) { out.push(p); p = p.parent; }
  return out;
}

// ---- Shared helpers ----
const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/u;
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
function declMap(rule) {
  const map = new Map();
  for (const d of rule.decls) { if (!map.has(d.prop)) map.set(d.prop, []); map.get(d.prop).push(d); }
  return map;
}
function firstVal(map, prop) { const a = map.get(prop); return a ? a[0].value : null; }
// The LAST declaration of a property wins in the cascade: earlier
// declarations of the same property are dead code and must not be
// flagged (a gradient overridden by a flat colour is not a gradient).
function lastDecl(map, prop) { const a = map.get(prop); return a ? a[a.length - 1] : null; }
function lastVal(map, prop) { const d = lastDecl(map, prop); return d ? d.value : null; }
function parseEm(value) {
  if (value == null) return null;
  const m = String(value).trim().match(/^(-?[\d.]+)(em|px|rem|%)?$/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  if (m[2] === 'px') return n / 16;
  if (m[2] === '%') return n / 100;
  return n;
}
function parsePx(value) {
  if (value == null) return null;
  const m = String(value).trim().match(/^(-?[\d.]+)(px|em|rem)?$/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  if (m[2] === 'em' || m[2] === 'rem') return n * 16;
  return n;
}
function bezierOvershoot(value) {
  const bad = [];
  const re = /cubic-bezier\(\s*([^)]*)\)/g;
  let m;
  while ((m = re.exec(value))) {
    const parts = m[1].split(',').map(s => parseFloat(s.trim()));
    if (parts.length === 4 && parts.every(v => Number.isFinite(v))) {
      if (parts[1] < 0 || parts[1] > 1 || parts[3] < 0 || parts[3] > 1) bad.push(m[0]);
    }
  }
  return bad;
}
function animationNames(rule) {
  const map = declMap(rule);
  const names = [];
  for (const v of (map.get('animation') || []).map(d => d.value)) {
    for (const item of splitTopLevel(v)) {
      const toks = item.split(/\s+/).filter(Boolean);
      if (toks.length === 1 && toks[0] === 'none') continue;
      const name = toks.find(t => !/^\d/.test(t) && !/^(ease|linear|infinite|normal|reverse|alternate|forwards|backwards|both|running|paused)/.test(t) && !t.includes('('));
      if (name) names.push(name);
    }
  }
  for (const d of map.get('animation-name') || []) for (const n of splitTopLevel(d.value)) if (n !== 'none') names.push(n);
  return names;
}
function animationAnimatesOpacity(rule, keyframes) {
  const map = declMap(rule);
  for (const v of (map.get('transition') || []).map(d => d.value)) {
    for (const item of splitTopLevel(v)) {
      const prop = item.split(/\s+/)[0];
      if (prop === 'opacity' || prop === 'all') return true;
    }
  }
  for (const v of (map.get('transition-property') || []).map(d => d.value)) {
    for (const p of splitTopLevel(v)) if (p === 'opacity' || p === 'all') return true;
  }
  for (const name of animationNames(rule)) {
    if (/fade|opacity/i.test(name)) return true;
    const frames = keyframes.get(name);
    if (frames && frames.some(f => f.decls.some(d => d.prop === 'opacity'))) return true;
  }
  return false;
}

// ---- CSS checks ----
function checkCss(parsed, file) {
  for (const ex of parsed.exotic) add('CANNOT-CHECK', 'S-EXOTIC', file + ':' + ex.line, 'exotic CSS (' + ex.construct + ') cannot be parsed');
  if (parsed.exotic.length) return; // unparseable input: nothing else can be checked reliably
  const sectionRules = [];
  for (const rule of parsed.rules) {
    const loc = file + ':' + rule.line;
    const map = declMap(rule);
    const sel = rule.selector;
    for (const prop of ['background', 'background-image']) {
      const d = lastDecl(map, prop);
      if (d && /[a-z-]*gradient\s*\(/i.test(d.value)) {
        if (hueSpread(colorTokens(d.value)) > 15) add('FAIL', 'S-GRADIENT', file + ':' + d.line, 'hue gradient "' + d.value + '" - no hue gradients');
      }
    }
    for (const prop of ['box-shadow', 'text-shadow']) {
      for (const d of map.get(prop) || []) {
        for (const rgb of colorTokens(d.value)) {
          const [, s] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
          if (s > 30) { add('FAIL', 'S-GLOW', file + ':' + d.line, 'coloured shadow "' + d.value + '" - saturation ' + Math.round(s) + '%'); break; }
        }
      }
    }
    const clip = lastVal(map, 'background-clip') || lastVal(map, '-webkit-background-clip');
    const bg = lastVal(map, 'background') || lastVal(map, 'background-image');
    if (clip === 'text' && bg && /[a-z-]*gradient\s*\(/i.test(bg)) add('FAIL', 'S-GRADTEXT', loc, 'gradient text - background-clip: text over a gradient');
    const bgVal = lastVal(map, 'background') || lastVal(map, 'background-image') || '';
    const radius = lastVal(map, 'border-radius') || '';
    const filter = lastVal(map, 'filter') || '';
    if (/radial-gradient\s*\(/i.test(bgVal) && /50%/.test(radius) && /blur\s*\(/i.test(filter)) add('FAIL', 'S-BLOB', loc, 'radial gradient + 50% radius + blur - decorative blob/orb');
    if ((firstVal(map, 'text-transform') || '').toLowerCase() === 'uppercase') {
      const ls = parseEm(firstVal(map, 'letter-spacing'));
      const fs = parsePx(firstVal(map, 'font-size'));
      if (ls != null && (ls >= 0.2 || (ls >= 0.05 && fs != null && fs > 12))) add('FAIL', 'S-UPPERCASE', loc, 'uppercase tracked label (letter-spacing ' + firstVal(map, 'letter-spacing') + (fs != null ? ', font-size ' + fs + 'px' : '') + ')');
    }
    for (const d of map.get('transition') || []) {
      for (const item of splitTopLevel(d.value)) if (item.split(/\s+/)[0] === 'all') add('FAIL', 'S-TRANSALL', file + ':' + d.line, 'transition: all - name the properties');
    }
    for (const d of map.get('transition-property') || []) {
      for (const p of splitTopLevel(d.value)) if (p === 'all') add('FAIL', 'S-TRANSALL', file + ':' + d.line, 'transition-property: all - name the properties');
    }
    for (const d of rule.decls) {
      for (const b of bezierOvershoot(d.value)) add('FAIL', 'S-SPRING', file + ':' + d.line, 'bouncy spring ' + b + ' - control-point y outside 0-1');
    }
    const isCard = /card/i.test(sel);
    if (/:hover/.test(sel) && isCard) {
      const tr = lastVal(map, 'transform') || '';
      if (/scale\s*\(/i.test(tr)) add('FAIL', 'S-HOVERSCALE', loc, 'hover:scale on a card "' + sel + '"');
      if (/rotateX\s*\(|rotateY\s*\(/i.test(tr) || map.has('perspective')) add('FAIL', 'S-TILT', loc, 'tilting card "' + sel + '"');
    }
    const snap = firstVal(map, 'scroll-snap-type');
    if (snap) {
      if (/\bmandatory\b/.test(snap)) add('FAIL', 'S-SCROLLJACK', loc, 'scroll-snap-type: mandatory - scroll-jacking');
      else if (/\bproximity\b/.test(snap)) add('WARN', 'S-SCROLLJACK', loc, 'scroll-snap-type: proximity - confirm it does not hijack scrolling');
    }
    for (const prop of ['background-attachment', 'background']) {
      const v = lastVal(map, prop);
      if (v && /\bfixed\b/.test(v)) { add('FAIL', 'S-PARALLAX', loc, prop + ' fixed - parallax on text'); break; }
    }
    const parts = splitTopLevel(sel);
    const sectionParts = parts.filter(p => /(^|[\s>+~])section([.#:\[]|$)/.test(p.trim()));
    if (sectionParts.length) sectionRules.push({ rule, generic: sectionParts.some(p => p.trim() === 'section'), count: sectionParts.length });
    for (const part of parts) {
      const compounds = part.split(/[\s>+~]+/).filter(Boolean);
      if (compounds.filter(c => /card/i.test(c)).length >= 2) add('FAIL', 'S-NESTEDCARD', loc, 'nested card selector "' + sel + '"');
    }
  }
  const fading = sectionRules.filter(s => animationAnimatesOpacity(s.rule, parsed.keyframes));
  for (const s of fading) {
    if (s.generic || fading.length >= 2) add('FAIL', 'S-FADEALL', file + ':' + s.rule.line, 'fade-in on section "' + s.rule.selector + '" - fade-in on every section');
  }
}

// ---- HTML checks ----
const CLAIM_PATTERNS = [
  { re: /\bbest\b/i, label: 'best' }, { re: /\bfastest\b/i, label: 'fastest' },
  { re: /\beasiest\b/i, label: 'easiest' }, { re: /most powerful/i, label: 'most powerful' },
  { re: /#1/, label: '#1' }, { re: /no\.\s*1/i, label: 'No. 1' },
  { re: /first-ever/i, label: 'first-ever' }, { re: /world-leading/i, label: 'world-leading' },
  { re: /world['\u2019]s first/i, label: "world's first" }, { re: /industry-leading/i, label: 'industry-leading' },
  { re: /\bguaranteed\b/i, label: 'guaranteed' },
];
const GREETING_RE = /^(hello|hi|hey|welcome|good morning|good afternoon|good evening)\b/i;
function snippet(text, max = 60) {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1) + '…' : t;
}
function checkHtml(html, file) {
  const scanned = scanHtml(html);
  const sections = scanned.elements.filter(e => e.tag === 'section');
  const firstSection = sections[0] || null;
  function isHeroRegion(el) {
    if (el.tag === 'header') return true;
    const cls = (el.attrs.class || '') + ' ' + (el.attrs.id || '');
    return /hero|header/i.test(cls);
  }
  function inHero(el) {
    if (isHeroRegion(el) || el === firstSection) return true;
    return ancestors(el).some(a => isHeroRegion(a) || a === firstSection);
  }
  function isCardEl(el) { return /card/i.test((el.attrs.class || '') + ' ' + (el.attrs.id || '')); }
  const hasPauseControl = /aria-label\s*=\s*["'][^"']*(pause|play)[^"']*["']|data-motion-pause|pause-motion|motion-pause/i.test(html);
  for (const el of scanned.elements) {
    const loc = file + ':' + el.line;
    const cls = el.attrs.class || '', id = el.attrs.id || '';
    if (/blob|orb/i.test(cls + ' ' + id)) add('FAIL', 'S-BLOB', loc, 'blob/orb element <' + el.tag + ' class="' + cls + '">');
    // Whole class-token matching only: 'tagline' or 'chips' must not
    // count as a badge/chip/tag class.
    if (cls.split(/\s+/).some((t) => /^(badge|chip|tag)$/i.test(t))) {
      const text = elementText(el, scanned);
      if (/new/i.test(text) && EMOJI_RE.test(text)) add('FAIL', 'S-BADGE', loc, '"New ✨"-style badge "' + snippet(text) + '"');
    }
    if (/carousel|slider/i.test(cls) && ('data-autoplay' in el.attrs || 'data-interval' in el.attrs) && !hasPauseControl) add('FAIL', 'S-CAROUSEL', loc, 'auto-advancing carousel with no pause control <' + el.tag + ' class="' + cls + '"> - motion plays by default with a working pause, default playing');
    // v2.0.0 (audit §5/§8 - Impeccable craft floor + Gemini): no
    // kicker/eyebrow line above a heading, no caption under an image.
    if (el.tag === 'figcaption') add('FAIL', 'S-CAPTION', loc, 'caption under an image <figcaption> - credits go in one footer line');
    if (/eyebrow|kicker/i.test(cls + ' ' + id)) add('FAIL', 'S-KICKER', loc, 'kicker/eyebrow line <' + el.tag + ' class="' + cls + '"> - sections start directly with the heading');
    if ((el.tag === 'video' || el.tag === 'audio') && ('autoplay' in el.attrs)) {
      if (hasPauseControl) add('PASS', 'S-AUTOPLAY', loc, 'autoplay <' + el.tag + '> with a pause control, default playing');
      else add('FAIL', 'S-AUTOPLAY', loc, 'autoplay <' + el.tag + '> with no pause control - motion plays by default with a working pause, default playing');
    }
    // v2.0.0: a canvas carrying data-frames is a scrub image sequence
    // (SKILL.md §7b), not a WebGL hero - it is exempt from S-WEBGL.
    if ((el.tag === 'canvas' && !('data-frames' in el.attrs)) || (el.tag === 'script' && /three|babylon/i.test(el.attrs.src || ''))) {
      if (inHero(el)) add('FAIL', 'S-WEBGL', loc, 'WebGL/3D hero <' + el.tag + '> - no WebGL/3D heroes on non-tech pages');
      else add('WARN', 'S-WEBGL', loc, 'WebGL/3D outside the hero - confirm the guardrails: pause default playing, offscreen pause, content never gated, mobile proof');
    }
    if (el.tag === 'script' && /tilt/i.test(el.attrs.src || '')) add('FAIL', 'S-TILT', loc, 'tilt library script "' + el.attrs.src + '"');
    if ((/tab/i.test(cls) || el.attrs.role === 'tablist') && ('data-autoplay' in el.attrs || 'data-interval' in el.attrs) && !hasPauseControl) add('FAIL', 'S-CAROUSEL', loc, 'auto-advancing tabs with no pause control <' + el.tag + ' class="' + cls + '">');
    if (/review|testimonial/i.test(cls)) {
      const text = elementText(el, scanned);
      const hasStars = /[\u2605\u2606]/.test(text);
      const hasAttribution = el.tag === 'cite' || scanned.elements.some(o => (o.tag === 'cite' || /author/i.test(o.attrs.class || '')) && ancestors(o).includes(el));
      if (hasStars && !hasAttribution) add('WARN', 'S-REVIEW', loc, 'review block with stars and no attribution - confirm it is a real review');
    }
    if (isCardEl(el) && ancestors(el).some(a => isCardEl(a))) add('FAIL', 'S-NESTEDCARD', loc, 'card nested inside a card');
    for (const attr of ['aria-label', 'alt', 'title']) {
      const v = el.attrs[attr];
      if (v && EMOJI_RE.test(v)) add('FAIL', 'S-EMOJI', loc, 'emoji in ' + attr + ' "' + snippet(v) + '"');
    }
    if ((el.tag === 'h1' || el.tag === 'h2') && GREETING_RE.test(elementText(el, scanned))) add('FAIL', 'C-GREETING', loc, 'greeting headline "' + snippet(elementText(el, scanned)) + '"');
    if (el.tag === 'style' && el.rawText.trim()) checkCss(parseCss(el.rawText, el.rawLine), file);
  }
  // Button walls: runs of 4+ adjacent button / link-button siblings.
  const byParent = new Map();
  for (const el of scanned.elements) {
    const p = el.parent;
    if (!p) continue;
    if (!byParent.has(p)) byParent.set(p, []);
    byParent.get(p).push(el);
  }
  for (const [parent, kids] of byParent) {
    let run = 0;
    const flush = () => {
      if (run >= 4) add('FAIL', 'S-BUTTONWALL', file + ':' + parent.line, run + ' adjacent buttons in <' + parent.tag + '> - button wall');
      run = 0;
    };
    for (const k of kids) {
      const isBtn = k.tag === 'button' || (k.tag === 'a' && /btn|button/i.test(k.attrs.class || '')) || (k.tag === 'input' && /button|submit/i.test(k.attrs.type || ''));
      if (isBtn) run++; else flush();
    }
    flush();
  }
  for (const t of scanned.texts) {
    if (!isVisibleText(t)) continue;
    const loc = file + ':' + t.line;
    const text = t.text.replace(/\s+/g, ' ').trim();
    if (!text) continue;
    if (EMOJI_RE.test(text)) add('FAIL', 'S-EMOJI', loc, 'emoji in visible text "' + snippet(text) + '"');
    for (const c of CLAIM_PATTERNS) {
      if (c.re.test(text)) add('FAIL', 'S-CLAIM', loc, 'absolute claim "' + c.label + '" in "' + snippet(text) + '"');
    }
    if (/\bLIVE\b/.test(text)) add('FAIL', 'S-FAKECUE', loc, 'fake LIVE cue "' + snippet(text) + '"');
    if (/scroll\s+down/i.test(text) || /^\s*scroll\s*$/i.test(text)) add('FAIL', 'S-FAKECUE', loc, 'fake scroll cue "' + snippet(text) + '"');
    if (/^0[1-9]\b/.test(text)) add('FAIL', 'S-NUMBERING', loc, 'decorative numbering "' + snippet(text) + '"');
    const ph = text.match(/\[[^\]\n]{1,60}\]/) || text.match(/123,456/) || text.match(/\bLorem\b/) || text.match(/\bXXX\b/) || text.match(/\bTODO\b/);
    if (ph) add('FAIL', 'S-PLACEHOLDER', loc, 'placeholder data "' + ph[0] + '" in "' + snippet(text) + '"');
  }
}

// ---- slop allowance (v2.1.1) ----
function readAllowanceJson(path) {
  let raw;
  try {
    raw = readFileSync(path, 'utf8');
  } catch (e) {
    return { status: e && e.code === 'ENOENT' ? 'missing' : 'unreadable', error: e.message };
  }
  try {
    return { status: 'ok', value: JSON.parse(raw) };
  } catch (e) {
    return { status: 'unreadable', error: path + ' is not valid JSON: ' + e.message };
  }
}
function loadAllowance(jobDir) {
  // Fail-closed: any problem with the records is CANNOT-CHECK S-JOBDIR
  // (blocks the gate), never a silent grant or a silent denial.
  const job = readAllowanceJson(join(jobDir, 'job.json'));
  if (job.status === 'missing') { add('CANNOT-CHECK', 'S-JOBDIR', jobDir, 'no job.json in the job directory - the allowance needs a job record'); return; }
  if (job.status !== 'ok') { add('CANNOT-CHECK', 'S-JOBDIR', jobDir, 'job.json unreadable: ' + job.error); return; }
  // v3.0.0: the allowance record may live in analysis.json or in the
  // job log (job.json). A job-log record needs no image-first sections.
  const jobAllowance = job.value && typeof job.value === 'object' && !Array.isArray(job.value) ? job.value.slopAllowance : undefined;
  let analysisAllowance;
  if (jobAllowance === undefined) {
    if (!job.value || typeof job.value !== 'object' || Array.isArray(job.value) || !Array.isArray(job.value.sections) || !job.value.sections.some(s => typeof s === 'string' && s.trim())) {
      add('CANNOT-CHECK', 'S-JOBDIR', jobDir, 'job.json lists no sections and no slopAllowance - not a verifiable job record'); return;
    }
    const analysis = readAllowanceJson(join(jobDir, 'analysis.json'));
    if (analysis.status === 'missing') { add('CANNOT-CHECK', 'S-JOBDIR', jobDir, 'no analysis.json in the job directory - the allowance needs an analysis record or a job-log record'); return; }
    if (analysis.status !== 'ok') { add('CANNOT-CHECK', 'S-JOBDIR', jobDir, 'analysis.json unreadable: ' + analysis.error); return; }
    if (!analysis.value || typeof analysis.value !== 'object' || Array.isArray(analysis.value) || !analysis.value.sections || typeof analysis.value.sections !== 'object' || Array.isArray(analysis.value.sections) || Object.keys(analysis.value.sections).length === 0) {
      add('CANNOT-CHECK', 'S-JOBDIR', jobDir, 'analysis.json has no per-section record - not a verifiable image-first job'); return;
    }
    analysisAllowance = analysis.value.slopAllowance;
  }
  const allowance = analysisAllowance || jobAllowance;
  if (allowance === undefined) return; // no allowance recorded: ordinary behaviour, no finding
  if (!allowance || typeof allowance !== 'object' || Array.isArray(allowance)) {
    add('CANNOT-CHECK', 'S-JOBDIR', jobDir, 'slopAllowance malformed: expected an object {devices, source, note}'); return;
  }
  if (!Array.isArray(allowance.devices) || allowance.devices.length === 0 || allowance.devices.some(d => typeof d !== 'string' || !ALLOWED_DEVICE_RULES[d])) {
    add('CANNOT-CHECK', 'S-JOBDIR', jobDir, 'slopAllowance malformed: devices must be a non-empty array drawn from eyebrow, uppercase-label, numbering'); return;
  }
  const SOURCES = ['reference images', 'supplied design', 'recorded direction', 'owner order'];
  if (!SOURCES.includes(allowance.source)) {
    add('CANNOT-CHECK', 'S-JOBDIR', jobDir, 'slopAllowance malformed: source must be one of ' + SOURCES.join(', ')); return;
  }
  allowanceSource = allowance.source;
  if (typeof allowance.note !== 'string' || !allowance.note.trim()) {
    add('CANNOT-CHECK', 'S-JOBDIR', jobDir, 'slopAllowance malformed: note must be a non-empty string saying what information the devices carry'); return;
  }
  // v3.0.0: mode-neutral. No mode label is read. The record names
  // the devices, the source, and what information each device carries.
  for (const d of allowance.devices) allowedRules.set(ALLOWED_DEVICE_RULES[d], d);
  allowanceNote = allowance.note.trim();
}

// ---- main ----
function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  let jobDir = null;
  const inputs = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--json') continue;
    else if (a === '--job-dir') jobDir = args[++i] || null;
    else if (a.startsWith('--job-dir=')) jobDir = a.slice('--job-dir='.length);
    else if (a.startsWith('--')) { add('CANNOT-CHECK', 'S-JOBDIR', '-', 'unknown flag: ' + a + ' - usage: slop.mjs [--json] [--job-dir <dir>] <files...>'); }
    else {
      let isDir = false;
      try { isDir = statSync(a).isDirectory(); } catch { isDir = false; }
      if (isDir) {
        if (jobDir !== null) add('CANNOT-CHECK', 'S-JOBDIR', '-', 'more than one job directory given - usage: slop.mjs [--json] [--job-dir <dir>] <files...>');
        else jobDir = a;
      } else inputs.push(a);
    }
  }
  if (jobDir !== null) loadAllowance(jobDir);
  if (inputs.length === 0) {
    add('CANNOT-CHECK', 'S-NOINPUT', '-', 'no input files given');
    emit(json);
    return;
  }
  let any = false;
  for (const input of inputs) {
    const ext = input.toLowerCase().split('.').pop();
    // Check the extension BEFORE reading: a directory (or any other
    // non-matching file) must never be read.
    if (ext !== 'css' && ext !== 'html' && ext !== 'htm') { add('CANNOT-CHECK', 'S-UNREADABLE', input, 'unsupported input type (expected .html or .css)'); continue; }
    if (!existsSync(input)) { add('CANNOT-CHECK', 'S-UNREADABLE', input, 'input file not found'); continue; }
    let content;
    try {
      content = readFileSync(input, 'utf8');
    } catch (e) {
      add('CANNOT-CHECK', 'S-UNREADABLE', input, 'input file is unreadable: ' + e.message);
      continue;
    }
    if (ext === 'css') { checkCss(parseCss(content), input); any = true; }
    else { checkHtml(content, input); any = true; }
  }
  if (!any && !findings.length) add('CANNOT-CHECK', 'S-NOINPUT', '-', 'no matching input files');
  emit(json);
}
main();
