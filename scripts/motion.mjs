#!/usr/bin/env node
// motion.mjs - motion-rich default gate and guardrails (owner global
// rule 16 Dec 2026 04:07 WAT). Missing or stripped motion fails;
// loops are counted, never minimised by default.
// Inputs: one CSS file. Reports motion-rule violations; never fixes.
// Parser limits: the hand-rolled CSS parser below understands flat rule
// sets plus @media and @keyframes. Nested rules (a `{` inside a rule body,
// or `&` in a selector) cannot be attributed to a selector, so they are
// reported CANNOT-CHECK (M-EXOTIC) instead of guessed. Unknown at-rules
// (@supports, @layer, @container, ...) are skipped as opaque blocks: their
// contents are neither checked nor reported. Duration classification is by
// selector/class name only, per the spec; M-ENTRANCE is the documented
// heuristic (distinct animation-name values matching
// /fade|enter|rise|slide-in|appear/i, at most one). v2.0.0 resolves the
// colour contradiction (audit §12.4) in favour of the curve table:
// colour transitions (color/background-color/border-color/outline-color/
// fill/stroke) are ALLOWED for hover/colour changes with `ease`.
// M-REVEAL: reveal animations over 300ms, or with translateY over 24px,
// fail. M-ORIGIN (WARN): a popover/menu/dropdown/tooltip that animates
// transform without a transform-origin. Springs: CSS overshoot beziers
// stay banned (S-SPRING in slop.mjs); configured JS springs for
// gestures/drag are out of this checker's scope, not banned by it.
// Node stdlib only.
import { readFileSync, existsSync } from 'node:fs';

const CHECKER = 'motion';
const findings = [];
const seen = new Set();
function add(level, rule, location, detail) {
  const d = String(detail).replace(/\s+/g, ' ').trim();
  const key = level + '|' + rule + '|' + location + '|' + d;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ level, rule, location, detail: d, hard: level === 'FAIL' && (rule === 'M-MOTION-RICH' || rule === 'M-MOTION-STRIPPED' || rule === 'M-PAUSE' || rule === 'M-GATED' || (rule === 'M-LOOP-LAYOUT' && /no proven reduced-motion or pause/.test(d))) });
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
      if (prelude.startsWith('@media')) { parseSeq(media ? media + ' and ' + prelude.slice(6).trim() : prelude.slice(6).trim()); continue; }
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

// ---- Value helpers ----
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
function splitTokens(value) {
  const out = []; let depth = 0, str = null, cur = '';
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (str) { cur += c; if (c === str) str = null; }
    else if (c === '"' || c === "'") { str = c; cur += c; }
    else if (c === '(') { depth++; cur += c; }
    else if (c === ')') { depth--; cur += c; }
    else if (/\s/.test(c) && depth === 0) { if (cur) { out.push(cur); cur = ''; } }
    else cur += c;
  }
  if (cur) out.push(cur);
  return out;
}
function parseTime(tok) {
  const m = String(tok).trim().match(/^(-?[\d.]+)(ms|s)$/);
  if (!m) return null;
  return m[2] === 's' ? parseFloat(m[1]) * 1000 : parseFloat(m[1]);
}
function isTime(tok) { return parseTime(tok) !== null; }
const TIMING_KEYWORDS = new Set(['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear', 'step-start', 'step-end']);
function isTiming(tok) { return TIMING_KEYWORDS.has(tok) || /^(cubic-bezier|steps|frames)\(/.test(tok); }
const ANIM_KEYWORDS = new Set(['infinite', 'normal', 'reverse', 'alternate', 'alternate-reverse', 'none', 'forwards', 'backwards', 'both', 'running', 'paused']);
const ALLOWED_BEZIERS = [[0.22, 1, 0.36, 1], [0.23, 1, 0.32, 1], [0.77, 0, 0.175, 1], [0.32, 0.72, 0, 1], [0.2, 0.8, 0.2, 1], [0.6, 0, 0.8, 0.6]]; // enter, enter strong, move, drawer, legacy UI curve, and the exit-only accelerate curve from reference 21 section 8. This checker measures the curve value only; it cannot tell an entrance from an exit, so using the exit curve on an entrance is a review finding, not a checker pass claim.
function bezierParams(tok) {
  const m = tok.match(/^cubic-bezier\(\s*([^)]*)\)$/);
  if (!m) return null;
  const parts = m[1].split(',').map(s => parseFloat(s.trim()));
  return parts.length === 4 && parts.every(v => Number.isFinite(v)) ? parts : null;
}
function isAllowedBezier(tok) {
  const p = bezierParams(tok);
  if (!p) return false;
  return ALLOWED_BEZIERS.some(a => a.every((v, k) => Math.abs(v - p[k]) < 0.001));
}
function declMap(rule) {
  const map = new Map();
  for (const d of rule.decls) { if (!map.has(d.prop)) map.set(d.prop, []); map.get(d.prop).push(d); }
  return map;
}
// Parse one transition shorthand item: {property, duration, delay, timing}.
function parseTransitionItem(item) {
  const out = { property: null, duration: null, delay: null, timing: null };
  for (const tok of splitTokens(item)) {
    if (isTime(tok)) { if (out.duration === null) out.duration = parseTime(tok); else if (out.delay === null) out.delay = parseTime(tok); }
    else if (isTiming(tok)) out.timing = tok;
    else if (out.property === null) out.property = tok;
  }
  if (!out.property) out.property = 'all';
  return out;
}
// Parse one animation shorthand item: {name, duration, delay, timing, infinite}.
function parseAnimationItem(item) {
  const out = { name: null, duration: null, delay: null, timing: null, infinite: false };
  for (const tok of splitTokens(item)) {
    if (isTime(tok)) { if (out.duration === null) out.duration = parseTime(tok); else if (out.delay === null) out.delay = parseTime(tok); }
    else if (isTiming(tok)) out.timing = tok;
    else if (tok === 'infinite') out.infinite = true;
    else if (!ANIM_KEYWORDS.has(tok) && out.name === null) out.name = tok;
  }
  return out;
}
const ALLOWED_PROPS = new Set(['transform', 'opacity', 'clip-path', 'color', 'background-color', 'border-color', 'outline-color', 'fill', 'stroke']); // v2.0.0: colour props allowed for hover/colour (audit §12.4)
const COLOR_PROPS = new Set(['color', 'background-color', 'border-color', 'outline-color', 'fill', 'stroke']);
function keyframeProps(keyframes, name) {
  const frames = keyframes.get(name);
  if (!frames) return null;
  const props = new Set();
  for (const f of frames) for (const d of f.decls) props.add(d.prop);
  return props;
}

// ---- Motion checks ----
function checkMotion(parsed, file) {
  for (const ex of parsed.exotic) add('CANNOT-CHECK', 'M-EXOTIC', file + ':' + ex.line, 'exotic CSS (' + ex.construct + ') cannot be parsed');
  if (parsed.exotic.length) return { hasMotion: false, hasReduced: false, reducedRemoves: false, reducedKeeps: false, entranceNames: new Map(), loops: [], keyframeCount: 0, hasPause: false, motionCount: 0 }; // unparseable input: nothing else can be checked reliably
  const entranceNames = new Map(); // name -> file:line of first reference
  let hasMotion = false, hasReduced = false, reducedRemoves = false, reducedKeeps = false, motionCount = 0;
  const loops = []; // {name, line, props}
  let hasPause = false;
  for (const rule of parsed.rules) {
    const loc = file + ':' + rule.line;
    const map = declMap(rule);
    const sel = rule.selector;
    const selLower = sel.toLowerCase();
    const isAccordion = selLower.includes('accordion');
    const isHoverRule = /:hover/.test(sel);
    const inHoverGate = rule.media && /hover\s*:\s*hover/.test(rule.media) && /pointer\s*:\s*fine/.test(rule.media);
    const inReduced = rule.media && /prefers-reduced-motion\s*:\s*reduce/.test(rule.media);
    if (inReduced) {
      hasReduced = true;
      // The reduced block must remove movement EVERYWHERE in it: a
      // single `transition: none` does not cancel a 200ms duration
      // elsewhere in the same block (partial zero is not removal).
      for (const d of rule.decls) {
        if (d.prop === 'transition' || d.prop === 'animation') {
          if (splitTopLevel(d.value).every((it) => splitTokens(it)[0] === 'none')) reducedRemoves = true;
          else reducedKeeps = true;
        } else if (d.prop === 'transition-duration' || d.prop === 'animation-duration') {
          const vals = splitTopLevel(d.value).map((v) => {
            const t = v.trim();
            if (/^-?0(\.0+)?$/.test(t)) return 0; // unitless 0 is 0s
            return parseTime(t);
          });
          // v2.0.0: durations of 0.01ms count as removal - the reduced-motion
          // snippet in references/motion.md zeroes durations to 0.01ms
          // (gentler, not zero) rather than killing transitions outright.
          if (vals.length && vals.every((ms) => ms <= 1)) reducedRemoves = true;
          else reducedKeeps = true;
        } else if (d.prop === 'transition-property' || d.prop === 'animation-name') {
          if (splitTopLevel(d.value).every((v) => v.trim() === 'none')) reducedRemoves = true;
          else reducedKeeps = true;
        }
      }
    }
    // Collect transition / animation items with their source declaration.
    const transitions = [];
    for (const d of map.get('transition') || []) for (const item of splitTopLevel(d.value)) {
      if (splitTokens(item)[0] === 'none') continue; // `transition: none` animates nothing
      transitions.push({ ...parseTransitionItem(item), line: d.line, kind: 'transition' });
    }
    for (const d of map.get('transition-property') || []) for (const p of splitTopLevel(d.value)) {
      if (p.trim() === 'none') continue;
      transitions.push({ property: p, duration: null, delay: null, timing: null, line: d.line, kind: 'transition-property' });
    }
    const animations = [];
    for (const d of map.get('animation') || []) for (const item of splitTopLevel(d.value)) {
      if (splitTokens(item)[0] === 'none') continue; // `animation: none` animates nothing
      animations.push({ ...parseAnimationItem(item), line: d.line, kind: 'animation' });
    }
    for (const d of map.get('animation-name') || []) for (const n of splitTopLevel(d.value)) if (n !== 'none') animations.push({ name: n, duration: null, delay: null, timing: null, infinite: false, line: d.line, kind: 'animation-name' });
    if (transitions.length || animations.length) hasMotion = true;
    if (!inReduced) motionCount += transitions.length + animations.length;
    for (const d of rule.decls) {
      if (d.prop === 'animation-play-state' && /paused/.test(d.value)) hasPause = true;
    }
    // Content never gated: copy held at opacity 0 or visibility hidden
    // with no animation in the same rule waits on script or scroll.
    if (!inReduced && animations.length === 0 && /reveal|hero|headline|content|^h[1-6]\b/.test(selLower)) {
      for (const d of rule.decls) {
        if ((d.prop === 'opacity' && /^0(\.0+)?$/.test(d.value.trim())) || (d.prop === 'visibility' && d.value.trim() === 'hidden')) {
          add('FAIL', 'M-GATED', file + ':' + d.line, 'content selector "' + sel + '" held at ' + d.prop + ': ' + d.value.trim() + ' with no animation; content is never gated on motion, readable with motion paused, offscreen or unsupported');
        }
      }
    }
    for (const a of animations) {
      const iterInf = a.infinite || (map.get('animation-iteration-count') || []).some(x => /\binfinite\b/.test(x.value));
      if (iterInf) loops.push({ name: a.name, line: a.line, props: a.name ? keyframeProps(parsed.keyframes, a.name) : null });
    }
    for (const a of animations) {
      if (a.name && /fade|enter|rise|slide-in|appear/i.test(a.name) && !entranceNames.has(a.name)) entranceNames.set(a.name, file + ':' + a.line);
    }
    // M-TRANSALL + M-PROP (transitions).
    for (const t of transitions) {
      if (t.property === 'all') add('FAIL', 'M-TRANSALL', file + ':' + t.line, 'transition: all - name the properties');
      if (t.property === 'all') {
        add('FAIL', 'M-PROP', file + ':' + t.line, 'animates all - transform/opacity only (+ clip-path, accordion height)');
      } else if (!ALLOWED_PROPS.has(t.property)) {
        if (t.property === 'height' && isAccordion) {
          add('PASS', 'M-PROP', file + ':' + t.line, 'accordion height exception - height allowed on "' + sel + '"');
        } else {
          add('FAIL', 'M-PROP', file + ':' + t.line, 'animates ' + t.property + ' - transform/opacity/colour only (+ clip-path, accordion height)');
        }
      }
    }
    // M-PROP (animations via keyframes).
    for (const a of animations) {
      if (!a.name) continue;
      const props = keyframeProps(parsed.keyframes, a.name);
      if (!props) continue;
      for (const p of props) {
        if (!ALLOWED_PROPS.has(p)) add('FAIL', 'M-PROP', file + ':' + a.line, 'animation "' + a.name + '" animates ' + p + ' - transform/opacity/colour only (+ clip-path, accordion height)');
      }
    }
    // M-CURVE / M-EASEIN.
    function checkTiming(timing, line, ctx) {
      if (!timing) return;
      if (timing === 'ease-in') { add('FAIL', 'M-EASEIN', file + ':' + line, 'ease-in on UI'); return; }
      if (timing === 'ease-out' || timing === 'ease-in-out') return;
      if (timing === 'ease') {
        const colourOnly = ctx && ctx.property && COLOR_PROPS.has(ctx.property);
        if (!isHoverRule && !colourOnly) add('FAIL', 'M-CURVE', file + ':' + line, 'timing ease is hover/colour only');
        return;
      }
      if (timing === 'linear') {
        const loopOk = ctx && ctx.infinite && /loop/.test(selLower);
        const opacityOnly = ctx && (ctx.property === 'opacity' || (ctx.keyframeProps && ctx.keyframeProps.size === 1 && ctx.keyframeProps.has('opacity')));
        if (!loopOk && !opacityOnly) add('FAIL', 'M-CURVE', file + ':' + line, 'timing linear is infinite card loops and opacity-only transitions only');
        return;
      }
      if (/^cubic-bezier\(/.test(timing)) {
        if (!isAllowedBezier(timing)) add('FAIL', 'M-CURVE', file + ':' + line, 'timing ' + timing + ' is not in the tables');
        return;
      }
      add('FAIL', 'M-CURVE', file + ':' + line, 'timing ' + timing + ' is not in the tables');
    }
    for (const t of transitions) checkTiming(t.timing, t.line, { property: t.property });
    for (const d of map.get('transition-timing-function') || []) for (const v of splitTopLevel(d.value)) {
      const prop = (map.get('transition-property') || [])[0] ? splitTopLevel((map.get('transition-property') || [])[0].value)[0] : null;
      checkTiming(v.trim(), d.line, { property: prop });
    }
    for (const a of animations) {
      const props = a.name ? keyframeProps(parsed.keyframes, a.name) : null;
      checkTiming(a.timing, a.line, { infinite: a.infinite, keyframeProps: props });
    }
    for (const d of map.get('animation-timing-function') || []) for (const v of splitTopLevel(d.value)) checkTiming(v.trim(), d.line, {});
    // M-DURATION / M-FLASH.
    function classify() {
      // Whole-token matching on the selector's tokens (class names,
      // element names, ids): 'press' must not catch .press-release or
      // .compress, and 'value' must not catch .value-flash.
      const tokens = selLower.split(/[^a-z0-9_-]+/).filter(Boolean);
      // v2.0.0: a hyphenated token also matches on its last segment
      // ('card-loop' is a loop), but 'press' must still not catch
      // '.press-release' - only the LAST segment counts.
      const has = (...words) => words.some((w) => tokens.some((tok) => tok === w || tok.endsWith('-' + w)));
      if (has('flash', 'value')) return 'flash';
      if (has('loop')) return 'loop';
      if (has('menu', 'popover')) return 'menu';
      if (has('dropdown', 'select')) return 'dropdown';
      if (has('modal', 'drawer', 'sheet', 'toast')) return 'sheet';
      if (has('button', 'btn', 'toggle', 'press')) return 'button';
      return 'unclassified';
    }
    const cls = classify();
    function checkDuration(ms, line, infinite) {
      if (ms == null) return;
      if (cls === 'flash') {
        if (ms !== 150) add('FAIL', 'M-FLASH', file + ':' + line, 'value-change flash ' + ms + 'ms - must be 150ms');
        return;
      }
      if (cls === 'loop' && infinite) {
        if (ms < 2500 || ms > 4000) add('FAIL', 'M-DURATION', file + ':' + line, 'card loop ' + ms + 'ms outside 2.5-4s');
        return;
      }
      const ranges = { menu: [125, 220], dropdown: [150, 250], sheet: [200, 500], button: [100, 180] };
      if (ranges[cls]) {
        const [lo, hi] = ranges[cls];
        if (ms < lo || ms > hi) add('FAIL', 'M-DURATION', file + ':' + line, cls + ' ' + ms + 'ms outside ' + lo + '-' + hi + 'ms');
      } else if (ms > 300) {
        add('FAIL', 'M-DURATION', file + ':' + line, 'unclassified ' + ms + 'ms - UI stays under 300ms');
      }
    }
    for (const t of transitions) checkDuration(t.duration, t.line, false);
    for (const a of animations) checkDuration(a.duration, a.line, a.infinite);
    for (const d of map.get('transition-duration') || []) for (const v of splitTopLevel(d.value)) checkDuration(parseTime(v.trim()), d.line, false);
    for (const d of map.get('animation-duration') || []) for (const v of splitTopLevel(d.value)) {
      const inf = (map.get('animation-iteration-count') || []).some(x => /\binfinite\b/.test(x.value));
      checkDuration(parseTime(v.trim()), d.line, inf);
    }
    // M-STAGGER.
    const isNthChild = /:nth-child\(/.test(sel);
    function checkDelay(ms, line) {
      if (ms == null) return;
      if (ms > 480) add('FAIL', 'M-STAGGER', file + ':' + line, 'stagger delay ' + ms + 'ms above 480ms (max 6 items)');
      else if (isNthChild && ms !== 0 && (ms < 30 || ms > 80)) add('FAIL', 'M-STAGGER', file + ':' + line, 'stagger step ' + ms + 'ms outside 30-80ms');
    }
    for (const t of transitions) checkDelay(t.delay, t.line);
    for (const a of animations) checkDelay(a.delay, a.line);
    for (const d of map.get('transition-delay') || []) for (const v of splitTopLevel(d.value)) checkDelay(parseTime(v.trim()), d.line);
    for (const d of map.get('animation-delay') || []) for (const v of splitTopLevel(d.value)) checkDelay(parseTime(v.trim()), d.line);
    // M-REVEAL (v2.0.0, research §8.3 rule 14): reveal animations are
    // at most 300ms, opacity + translateY(<=24px) only. A reveal over
    // 300ms leaves content faded in screenshots.
    if (/reveal/i.test(selLower)) {
      for (const a of animations) {
        if (a.duration != null && a.duration > 300) add('FAIL', 'M-REVEAL', file + ':' + a.line, 'reveal "' + (a.name || '') + '" ' + a.duration + 'ms - reveals stay at or under 300ms');
      }
      for (const tt of transitions) {
        if (tt.duration != null && tt.duration > 300) add('FAIL', 'M-REVEAL', file + ':' + tt.line, 'reveal transition ' + tt.duration + 'ms - reveals stay at or under 300ms');
      }
    }
    // M-ORIGIN (v2.0.0, audit §7a gap - WARN only): popovers, menus,
    // dropdowns and tooltips that animate transform must scale from
    // their trigger (transform-origin), not centre.
    if (/popover|menu|dropdown|tooltip|select/.test(selLower)) {
      const animatesTransform = transitions.some(x => x.property === 'transform') || animations.length > 0;
      if (animatesTransform && !map.has('transform-origin')) add('WARN', 'M-ORIGIN', loc, 'popover/menu animates transform with no transform-origin - scale from the trigger');
    }
    // M-HOVERGATE.
    if (isHoverRule && !inHoverGate) {
      const carriesMotion = map.has('transition') || map.has('animation') || map.has('transition-property') || map.has('animation-name');
      if (carriesMotion) add('FAIL', 'M-HOVERGATE', file + ':' + rule.line, ':hover animation outside @media (hover: hover) and (pointer: fine)');
    }
  }
  // M-SCALE0: scale(0) anywhere, and entrances starting below scale(0.9).
  const scaleZero = /scale\(\s*0(?:\.0+)?\s*[,)]|scale[XY]\(\s*0(?:\.0+)?\s*\)/;
  const scaleVal = /scale\(\s*([\d.]+)/;
  for (const [name, frames] of parsed.keyframes) {
    for (const f of frames) {
      // M-REVEAL (v2.0.0): a reveal keyframe that starts below the
      // element by more than 24px is a reveal that travels too far.
      if (/reveal/i.test(name)) {
        for (const d of f.decls) {
          if (d.prop !== 'transform') continue;
          const ty = d.value.match(/translateY\(\s*(-?[\d.]+)px\s*\)/);
          if (ty && Math.abs(parseFloat(ty[1])) > 24) add('FAIL', 'M-REVEAL', file + ':' + d.line, 'reveal "' + name + '" starts translateY(' + ty[1] + 'px) - at most 24px');
        }
      }
      const isStart = /^(from|0%)\b/i.test(f.selector.trim());
      for (const d of f.decls) {
        if (d.prop !== 'transform') continue;
        if (scaleZero.test(d.value)) add('FAIL', 'M-SCALE0', file + ':' + d.line, 'animates from scale(0) in "@keyframes ' + name + '"');
        const sv = d.value.match(scaleVal);
        if (isStart && sv && parseFloat(sv[1]) < 0.9) add('FAIL', 'M-SCALE0', file + ':' + d.line, 'entrance starts below scale(0.9) in "@keyframes ' + name + '"');
      }
    }
  }
  for (const rule of parsed.rules) {
    const map = declMap(rule);
    for (const d of map.get('transform') || []) {
      if (scaleZero.test(d.value)) add('FAIL', 'M-SCALE0', file + ':' + d.line, 'transform scale(0) in "' + rule.selector + '"');
    }
  }
  // M-ENTRANCE / M-REDUCED are page-level rules, decided by the caller
  // across all inputs - not here, per file.
  return { hasMotion, hasReduced, reducedRemoves, reducedKeeps, entranceNames, loops, keyframeCount: parsed.keyframes.size, hasPause, motionCount };
}

// ---- main ----
function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  // Motion-rich default, owner global rule 16 Dec 2026 04:07 WAT:
  // designs default motion-rich in every posture. This checker gates
  // missing motion, stripped motion against a recorded prior count,
  // and missing guardrails. It does not minimise loops by default:
  // a loop budget binds only where the job record sets one.
  // --owner-calm records the owner explicit say for that project.
  let loopBudget = null;
  const bi = args.indexOf('--loop-budget');
  if (bi !== -1 && Number.isFinite(parseFloat(args[bi + 1]))) loopBudget = parseFloat(args[bi + 1]);
  let priorMotionCount = null;
  const pi = args.indexOf('--prior-motion-count');
  if (pi !== -1 && Number.isFinite(parseFloat(args[pi + 1]))) priorMotionCount = parseFloat(args[pi + 1]);
  const ownerCalm = args.includes('--owner-calm');
  const flagValueIdx = new Set([bi === -1 ? -1 : bi + 1, pi === -1 ? -1 : pi + 1]);
  const inputs = args.filter((a, i) => a !== '--json' && a !== '--loop-budget' && a !== '--prior-motion-count' && a !== '--owner-calm' && !flagValueIdx.has(i));
  if (inputs.length === 0) {
    add('CANNOT-CHECK', 'M-NOINPUT', '-', 'no input files given');
    emit(json);
    return;
  }
  let any = false;
  let firstChecked = null;
  // M-REDUCED / M-ENTRANCE are page-level rules: hoisted across ALL
  // inputs - a motion-less file must not fail M-REDUCED when another
  // file carries the reduced-motion block, and entrances are counted
  // across files, not per file.
  const agg = { hasMotion: false, hasReduced: false, reducedRemoves: false, reducedKeeps: false, entranceNames: new Map(), loops: [], keyframeCount: 0, hasPause: false, motionCount: 0, hasPauseControl: false, hasOffscreen: false, exotic: false };
  for (const input of inputs) {
    const ext = input.toLowerCase().split('.').pop();
    if (!existsSync(input)) { add('CANNOT-CHECK', 'M-UNREADABLE', input, 'input file not found'); continue; }
    if (ext !== 'css' && ext !== 'html' && ext !== 'htm') { add('CANNOT-CHECK', 'M-UNREADABLE', input, 'unsupported input type (expected .css or .html)'); continue; }
    let content;
    try {
      content = readFileSync(input, 'utf8');
    } catch (e) {
      add('CANNOT-CHECK', 'M-UNREADABLE', input, 'input file is unreadable: ' + e.message);
      continue;
    }
    // HTML inputs contribute their style blocks plus pause-control and
    // offscreen-pause signals, so guardrails built in markup or script
    // are proven instead of false-flagged.
    let cssText = content;
    if (ext === 'html' || ext === 'htm') {
      cssText = [...content.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
      if (/aria-label\s*=\s*["'][^"']*(pause|play)[^"']*["']|data-motion-pause|pause-motion|motion-pause/i.test(content)) agg.hasPauseControl = true;
      if (/IntersectionObserver/.test(content)) agg.hasOffscreen = true;
      if (/animation-play-state\s*:\s*paused/.test(content)) agg.hasPause = true;
    }
    const state = checkMotion(parseCss(cssText), input);
    agg.hasMotion = agg.hasMotion || state.hasMotion;
    agg.hasReduced = agg.hasReduced || state.hasReduced;
    agg.reducedRemoves = agg.reducedRemoves || state.reducedRemoves;
    agg.reducedKeeps = agg.reducedKeeps || state.reducedKeeps;
    for (const [name, loc] of state.entranceNames) if (!agg.entranceNames.has(name)) agg.entranceNames.set(name, loc);
    for (const l of state.loops || []) agg.loops.push({ ...l, file: input });
    agg.keyframeCount += state.keyframeCount || 0;
    agg.hasPause = agg.hasPause || state.hasPause;
    agg.motionCount += state.motionCount || 0;
    if (findings.some((f) => f.rule === 'M-EXOTIC')) agg.exotic = true;
    if (!firstChecked) firstChecked = input;
    any = true;
  }
  if (any) {
    if (agg.entranceNames.size > 0) {
      add('PASS', 'M-ENTRANCE', firstChecked, agg.entranceNames.size + ' entrance animation' + (agg.entranceNames.size === 1 ? '' : 's') + ' counted; motion-rich default, entrances are not minimised');
    }
    // Motion-rich gate: missing or stripped motion fails unless the
    // owner explicit calm say for this project is recorded.
    if (!agg.hasMotion && agg.exotic) {
      add('CANNOT-CHECK', 'M-MOTION-RICH', firstChecked, 'motion presence not proven from unparseable CSS; motion-rich default cannot be judged here');
    } else if (!agg.hasMotion) {
      if (ownerCalm) add('ALLOWED', 'M-MOTION-RICH', firstChecked, 'no motion found, allowed by the recorded owner explicit calm decision for this project');
      else add('FAIL', 'M-MOTION-RICH', firstChecked, 'no animation or transition found; designs default motion-rich in every posture, restore and enhance motion or record the owner explicit calm say for this project');
    } else {
      add('PASS', 'M-MOTION-RICH', firstChecked, agg.motionCount + ' motion declaration' + (agg.motionCount === 1 ? '' : 's') + ' counted; motion-rich default present');
      add('WARN', 'M-MOBILE-PROOF', firstChecked, 'mobile motion proof not proven by static check: prove on a phone-sized viewport and a real device where the surface ships to phones, or state not proven');
    }
    if (priorMotionCount !== null && !agg.exotic && agg.motionCount < priorMotionCount) {
      if (ownerCalm) add('ALLOWED', 'M-MOTION-STRIPPED', firstChecked, 'motion count ' + agg.motionCount + ' below the prior inventory of ' + priorMotionCount + ', allowed by the recorded owner explicit calm decision for this project');
      else add('FAIL', 'M-MOTION-STRIPPED', firstChecked, 'motion count ' + agg.motionCount + ' below the prior inventory of ' + priorMotionCount + '; never strip or calm animations without the owner explicit say for this project, restore and enhance prior motion');
    }
    // M-REDUCED fails only when the target has motion: a motion-less
    // target needs no reduced-motion block.
    // v3.0.0 motion_audit contract: counts per file, loop budget as
    // WARN against the recorded job budget, layout-property animation
    // in loops, offscreen-pause and reduced-motion presence reported
    // as proven or not proven. Measure motion, never route by label.
    if (agg.loops.length > 0) {
      add('PASS', 'M-LOOPS', firstChecked, agg.keyframeCount + ' keyframes, ' + agg.loops.length + ' infinite loop' + (agg.loops.length === 1 ? '' : 's') + ' counted');
      if (loopBudget !== null && agg.loops.length > loopBudget) {
        add('WARN', 'M-LOOP-BUDGET', firstChecked, agg.loops.length + ' infinite loops over the explicit job-record loop budget of ' + loopBudget + ' per viewport');
      }
      const LAYOUT_PROPS = new Set(['left', 'top', 'right', 'bottom', 'width', 'height', 'margin', 'padding', 'max-height', 'min-height']);
      for (const l of agg.loops) {
        if (!l.props) continue;
        for (const prop of l.props) {
          if (LAYOUT_PROPS.has(prop)) {
            const hardLine = !agg.hasReduced || !agg.hasPause;
            add('FAIL', 'M-LOOP-LAYOUT', l.file + ':' + l.line, 'infinite loop "' + (l.name || '') + '" animates layout property ' + prop + (hardLine ? ' with no proven reduced-motion or pause duty met' : ''));
          }
        }
      }
      if (!agg.hasPause && !agg.hasPauseControl && !agg.hasOffscreen) {
        add('FAIL', 'M-PAUSE', firstChecked, 'moving content with no pause signal proven; guardrails require a pause control default playing and offscreen pause, content never gated');
      } else {
        add('PASS', 'M-PAUSE', firstChecked, 'pause signal present for moving content; pause control default playing and offscreen pause still proved on mobile in the report');
      }
    }
    if (agg.hasMotion) {
      if (!agg.hasReduced) add('FAIL', 'M-REDUCED', firstChecked, 'no prefers-reduced-motion block, reduced-motion presence not proven');
      else if (!agg.reducedRemoves || agg.reducedKeeps) add('FAIL', 'M-REDUCED', firstChecked, 'prefers-reduced-motion block does not remove movement');
    }
  }
  if (!any && !findings.length) add('CANNOT-CHECK', 'M-NOINPUT', '-', 'no matching input files');
  emit(json);
}
main();
