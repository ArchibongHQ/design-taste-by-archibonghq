// contrast.mjs - Gate 1: WCAG AA contrast on text/background pairs.
// Node stdlib only. Read-only: never writes to the files it checks.
// STAGED COPY (text-audit 2026-12-04 enforcement pack): extends the live
// checker to resolve the effective (inherited/parent) background from the
// page DOM before reporting C-NOPAIRS - see the "DOM walk" section below.
// Original live file: ~/workspace/custom-skills/design-taste/scripts/contrast.mjs
// Parser limits (hand-rolled CSS subset): understands flat rule blocks
// (`selector { prop: value; ... }`), /* */ comments, @media/@supports/
// @keyframes (recursed), and <style> blocks in HTML. It does NOT understand
// CSS nesting (&), @container, @layer, SCSS/Less syntax, or @import with
// braces in strings; anything it cannot parse is reported CANNOT-CHECK,
// never passed silently. Only hex (#RGB, #RRGGBB) and rgb() colours are
// parsed; hsl()/named/var() colours are ignored for pairing.
import { readFileSync, existsSync } from 'node:fs';

const CHECKER = 'contrast';
// v3.0.0: no hardcoded house accent colour. A house colour is one
// project choice, not a default. The accent comes from --accent tokens
// in the CSS under check; absence is measured from colours in use.
const BODY_MIN = 4.5;
const LARGE_MIN = 3.0;
const PX_PER_REM = 16; // rem/em are converted at the root size

const findings = [];
const seen = new Set();
function add(level, rule, location, detail) {
  // One finding per line: dedupe identical findings and collapse
  // whitespace (a multi-line selector or value must not split a line).
  const d = String(detail).replace(/\s+/g, ' ').trim();
  const loc = String(location).replace(/\s+/g, ' ').trim();
  const key = level + '|' + rule + '|' + loc + '|' + d;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ level, rule, location: loc, detail: d, hard: level === 'FAIL' });
}

// ---------- colour helpers ----------
function parseColor(raw) {
  const v = raw.trim();
  let m = v.match(/^#([0-9a-fA-F]{3})$/);
  if (m) {
    const h = m[1];
    return { r: parseInt(h[0] + h[0], 16), g: parseInt(h[1] + h[1], 16), b: parseInt(h[2] + h[2], 16), text: v };
  }
  m = v.match(/^#([0-9a-fA-F]{6})$/);
  if (m) {
    const h = m[1];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), text: v };
  }
  m = v.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/);
  if (m) {
    const rgb = [+m[1], +m[2], +m[3]];
    if (rgb.some((n) => n < 0 || n > 255)) {
      return { invalid: true, text: v };
    }
    return { r: rgb[0], g: rgb[1], b: rgb[2], text: v };
  }
  return null;
}
function isAlphaColor(v) {
  return /^(rgba|hsla|color-mix)\s*\(/i.test(v.trim());
}
function luminance(c) {
  const f = (x) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}
function ratio(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}
function hexKey(c) {
  const p = (n) => n.toString(16).padStart(2, '0');
  return ('#' + p(c.r) + p(c.g) + p(c.b)).toLowerCase();
}

// ---------- CSS parsing ----------
// Returns { rules: [{selector, decls: Map}], exotic: [construct...], accentValues: Set(hex) }
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}
// Split a rule body into declarations on top-level ';' (a ';' inside a
// string value is not a separator).
function splitDecls(body) {
  const out = [];
  let str = null;
  let cur = '';
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (str) {
      cur += ch;
      if (ch === '\\' && i + 1 < body.length) cur += body[++i];
      else if (ch === str) str = null;
    } else if (ch === '"' || ch === "'") { str = ch; cur += ch; }
    else if (ch === ';') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
function parseCss(css, location) {
  const out = { rules: [], exotic: [], accentValues: new Set() };
  css = stripComments(css);
  // stripComments leaves an unterminated /* in place (no closing */ to
  // match): per CSS it runs to EOF, so truncate there and flag it.
  const unterminatedAt = css.indexOf('/*');
  if (unterminatedAt !== -1) {
    out.exotic.push('unterminated comment');
    css = css.slice(0, unterminatedAt);
  }
  // Drop @import / @charset statements (they end in ; and carry no rules).
  css = css.replace(/@[a-z-]+\s[^;{]*;/gi, '');
  let i = 0;
  const n = css.length;
  while (i < n) {
    while (i < n && /\s/.test(css[i])) i++;
    if (i >= n) break;
    const brace = css.indexOf('{', i);
    if (brace === -1) break;
    const prelude = css.slice(i, brace).trim();
    // Find matching close brace, ignoring braces inside strings
    // (e.g. content: "{" must not corrupt rule boundaries).
    let depth = 0;
    let j = brace;
    let str = null;
    for (; j < n; j++) {
      const ch = css[j];
      if (str) {
        if (ch === '\\') j++;
        else if (ch === str) str = null;
      } else if (ch === '"' || ch === "'") str = ch;
      else if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) break;
      }
    }
    if (j >= n) {
      out.exotic.push('unbalanced braces');
      break;
    }
    const body = css.slice(brace + 1, j);
    i = j + 1;
    if (!prelude) continue;
    if (prelude.startsWith('@')) {
      const at = prelude.split(/\s+/)[0].toLowerCase();
      if (at === '@media' || at === '@supports') {
        const inner = parseCss(body, location);
        out.rules.push(...inner.rules);
        out.exotic.push(...inner.exotic);
        for (const v of inner.accentValues) out.accentValues.add(v);
      } else if (/^@(-webkit-|-moz-)?keyframes$/.test(at)) {
        // Keyframe frames (from / 50% / to) are not rendered-page rules:
        // never contrast-checked as text pairs.
        continue;
      } else if (at === '@container' || at === '@layer') {
        out.exotic.push(prelude);
      }
      // Other at-rules (@font-face, @page, ...) are skipped: their
      // declarations are not rendered-page rules.
      continue;
    }
    if (prelude.includes('&')) {
      out.exotic.push('CSS nesting (&)');
      continue;
    }
    // A `{` inside a string value (e.g. content: "{") is not a nested
    // rule: test the body with strings blanked out.
    const bodyNoStrings = body.replace(/"([^"\\]|\\.)*"|'([^'\\]|\\.)*'/g, (m) => ' '.repeat(m.length));
    if (bodyNoStrings.includes('{')) {
      out.exotic.push('nested rule inside ' + prelude);
      continue;
    }
    const decls = new Map();
    for (const part of splitDecls(body)) {
      const colon = part.indexOf(':');
      if (colon === -1) continue;
      const prop = part.slice(0, colon).trim().toLowerCase();
      const val = part.slice(colon + 1).trim();
      if (prop && val) decls.set(prop, val);
    }
    for (const [prop, val] of decls) {
      if (/^--accent(-.*)?$/.test(prop)) {
        const c = parseColor(val);
        if (c) out.accentValues.add(hexKey(c));
      }
    }
    out.rules.push({ selector: prelude, decls });
  }
  return out;
}
function extractCssText(content, file) {
  if (/\.html?$/i.test(file)) {
    const blocks = [];
    const re = /<style[^>]*>([\s\S]*?)<\/style>/gi;
    let m;
    while ((m = re.exec(content)) !== null) blocks.push(m[1]);
    return blocks.join('\n');
  }
  return content;
}

// ---------- DOM walk: effective (inherited/parent) background ----------
// When the input is HTML, build a minimal element tree (tag, id, classes,
// parent) and a small selector matcher (type, .class, #id, *, descendant
// and child combinators, comma groups). Pseudo-classes, attribute
// selectors and other complex selectors are NOT matched - a rule using
// them falls back to the old body-background behaviour, never to a guess.
// For a lone-colour rule, the effective background is the nearest
// ancestor (including the element itself) whose matching rules declare a
// parseable background-color. Two cascade guards keep this honest:
//  (1) the rule under test must be the WINNING `color` declaration for
//      the element (specificity, then document order) - otherwise the
//      text's real colour comes from another rule, checked on its own
//      turn, and pairing this rule's colour with that element's
//      background would be a false FAIL (e.g. generic `a` vs `.hero-cta`);
//  (2) the background taken from an ancestor is likewise the winning
//      `background-color`/`background` declaration for that ancestor.
// Specificity is the standard (id, class, type) count; `!important` is
// NOT modelled (a rule with !important is treated by its specificity -
// documented approximation). This replaces the old C-NOPAIRS for any
// text whose backdrop is painted by a parent (e.g. a card), which the
// old checker paired against the body background or could not pair at all.
function parseHtmlTree(html) {
  const elements = [];
  const stack = [];
  const re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>|([^<]+)/g;
  const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  let m;
  let skipDepth = 0; // inside <head>, <script> or <style>: no rendered elements
  while ((m = re.exec(html)) !== null) {
    if (m[3] !== undefined) continue; // text node
    if (m[0].startsWith('<!--')) continue;
    const tag = (m[1] || '').toLowerCase();
    if (!tag) continue;
    const closing = m[0][1] === '/';
    const attrs = m[2] || '';
    if (!closing && (tag === 'head' || tag === 'script' || tag === 'style')) { skipDepth++; continue; }
    if (closing && (tag === 'head' || tag === 'script' || tag === 'style')) { skipDepth = Math.max(0, skipDepth - 1); continue; }
    if (skipDepth > 0) continue;
    if (closing) {
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].tag === tag) { stack.length = k; break; }
      }
      continue;
    }
    const idMatch = attrs.match(/(?:^|[^\w-])id\s*=\s*"([^"]*)"|(?:^|[^\w-])id\s*=\s*'([^']*)'/);
    const classMatch = attrs.match(/(?:^|[^\w-])class\s*=\s*"([^"]*)"|(?:^|[^\w-])class\s*=\s*'([^']*)'/);
    const el = {
      tag,
      id: idMatch ? (idMatch[1] || idMatch[2] || '') : '',
      classes: new Set((classMatch ? (classMatch[1] || classMatch[2] || '') : '').split(/\s+/).filter(Boolean)),
      parent: stack.length ? stack[stack.length - 1] : null,
    };
    elements.push(el);
    if (!VOID.has(tag) && !/\/\s*$/.test(attrs)) stack.push(el);
  }
  return elements;
}
function matchSimple(el, simple) {
  if (!simple || simple === '*') return true;
  if (/[:\[]/.test(simple)) return false; // pseudo-class / attribute: not matched
  const tagM = simple.match(/^([a-zA-Z][a-zA-Z0-9]*|\*)/);
  let rest = simple;
  if (tagM) {
    if (tagM[1] !== '*' && tagM[1].toLowerCase() !== el.tag) return false;
    rest = simple.slice(tagM[1].length);
  }
  for (const part of rest.split(/(?=[.#])/)) {
    if (!part) continue;
    if (part[0] === '.') {
      if (!el.classes.has(part.slice(1))) return false;
    } else if (part[0] === '#') {
      if (el.id !== part.slice(1)) return false;
    } else {
      return false;
    }
  }
  return true;
}
// Tokenize a selector group into [{combinator, simple}] left-to-right;
// combinator is ' ' (descendant) or '>' (child) for every token after the first.
function tokenizeSelector(group) {
  const tokens = [];
  const re = /([>])|([^\s>]+)/g;
  let m;
  let pending = ' ';
  while ((m = re.exec(group)) !== null) {
    if (m[1]) { pending = '>'; continue; }
    tokens.push({ combinator: tokens.length === 0 ? null : pending, simple: m[2] });
    pending = ' ';
  }
  return tokens;
}
function matchSelector(el, selector) {
  for (const group of selector.split(',')) {
    const tokens = tokenizeSelector(group.trim());
    if (tokens.length === 0) continue;
    let cur = el;
    let ok = true;
    for (let i = tokens.length - 1; i >= 0; i--) {
      if (!cur || !matchSimple(cur, tokens[i].simple)) { ok = false; break; }
      if (i === 0) break;
      if (tokens[i].combinator === '>') {
        cur = cur.parent;
      } else {
        // Descendant: walk up to the nearest ancestor matching the next token.
        let anc = cur.parent;
        while (anc && !matchSimple(anc, tokens[i - 1].simple)) anc = anc.parent;
        if (!anc) { ok = false; break; }
        cur = anc;
        // i-- below lands on tokens[i-1], which cur already matches; the
        // loop's matchSimple check on it is a harmless re-check.
      }
    }
    if (ok) return true;
  }
  return false;
}
// First flat colour token in a background shorthand value (hex or rgb()).
// Gradients and url() values are NOT flat backgrounds: return null.
function firstFlatColor(value) {
  if (!value) return null;
  if (/url\(/i.test(value) || /gradient\(/i.test(value)) return null;
  const m = value.match(/#[0-9a-fA-F]{3}\b|#[0-9a-fA-F]{6}\b|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)/);
  if (!m) return null;
  const c = parseColor(m[0]);
  return c && !c.invalid ? c : null;
}
// Specificity of one selector group: (ids, classes, types) as a single
// comparable number (ids*100 + classes*10 + types). Pseudo-classes and
// attribute selectors are not matched by this checker, so they never
// contribute here.
function specificityOf(group) {
  const ids = (group.match(/#/g) || []).length;
  const classes = (group.match(/\./g) || []).length;
  const types = (group.match(/(^|[\s>])([a-zA-Z][a-zA-Z0-9]*)/g) || []).length;
  return ids * 100 + classes * 10 + types;
}
// The winning declaration of `prop` for one element: the matching rule
// with the highest (specificity, document order). Returns
// {value, ruleIndex} or null. `prop` may be an array of props (first
// found per rule wins within that rule, in the given order).
function winningDecl(el, rules, props) {
  const want = Array.isArray(props) ? props : [props];
  let best = null;
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    let value = null;
    for (const p of want) {
      if (r.decls.has(p)) { value = r.decls.get(p); break; }
    }
    if (value === null || value === undefined) continue;
    // Match against any comma group; specificity is the matching group's.
    let spec = -1;
    for (const group of r.selector.split(',')) {
      if (matchSelector(el, group.trim())) spec = Math.max(spec, specificityOf(group.trim()));
    }
    if (spec < 0) continue;
    if (!best || spec > best.spec || (spec === best.spec && i > best.ruleIndex)) {
      best = { value, ruleIndex: i, spec };
    }
  }
  return best;
}
// Effective background for elements matching `selector` where `ruleIndex`
// is the winning `color` declaration. Returns a Map keyed by background
// hex text -> colour, or null when no element matches the selector at all.
function effectiveBackgrounds(selector, ruleIndex, elements, rules) {
  const matched = elements.filter((el) => matchSelector(el, selector));
  if (matched.length === 0) return null;
  const out = new Map();
  for (const el of matched) {
    // Guard (1): this rule must actually colour this element's text.
    const fgWin = winningDecl(el, rules, 'color');
    if (!fgWin || fgWin.ruleIndex !== ruleIndex) continue;
    let node = el;
    let bg = null;
    while (node && !bg) {
      // Guard (2): the winning background declaration for this ancestor.
      const bgWin = winningDecl(node, rules, ['background-color', 'background']);
      if (bgWin) {
        const c = bgWin.value === rules[bgWin.ruleIndex].decls.get('background-color')
          ? parseColor(bgWin.value)
          : firstFlatColor(bgWin.value);
        if (c && !c.invalid) bg = c;
      }
      node = node.parent;
    }
    if (bg) out.set(hexKey(bg), bg);
  }
  return out;
}

// ---------- pair checking ----------
function fontSizePx(decls) {
  // px as written; rem/em converted at the 16px root size. % needs the
  // parent context and is not converted (treated as unknown size).
  const v = decls.get('font-size');
  if (!v) return null;
  const m = v.match(/^([\d.]+)(px|rem|em)$/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2] === 'px' ? n : n * PX_PER_REM;
}
function fontWeightNum(decls) {
  const v = decls.get('font-weight');
  if (!v) return 400;
  if (/^bold$/i.test(v.trim())) return 700;
  const n = parseInt(v, 10);
  return Number.isNaN(n) ? 400 : n;
}
function isLarge(decls) {
  const size = fontSizePx(decls);
  if (size === null) return false;
  if (size >= 24) return true;
  return size >= 18.66 && fontWeightNum(decls) >= 600;
}
function checkPair(file, selector, fg, bg, large, accent) {
  const r = ratio(fg, bg);
  const rs = r.toFixed(2);
  const loc = file + ':' + selector;
  if (accent) {
    if (r < BODY_MIN) {
      add('FAIL', 'C-ACCENT', loc, `${fg.text} on ${bg.text} = ${rs}:1 (needs 4.50:1)`);
    } else {
      add('PASS', 'C-ACCENT', loc, `${fg.text} on ${bg.text} = ${rs}:1`);
    }
    return;
  }
  if (large) {
    if (r < LARGE_MIN) {
      add('FAIL', 'C-RATIO-LARGE', loc, `${fg.text} on ${bg.text} = ${rs}:1 (needs 3.00:1)`);
    } else {
      add('PASS', 'C-RATIO-LARGE', loc, `${fg.text} on ${bg.text} = ${rs}:1`);
    }
    return;
  }
  if (r < BODY_MIN) {
    add('FAIL', 'C-RATIO', loc, `${fg.text} on ${bg.text} = ${rs}:1 (needs 4.50:1)`);
  } else {
    add('PASS', 'C-RATIO', loc, `${fg.text} on ${bg.text} = ${rs}:1`);
  }
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const inputs = args.filter((a) => a !== '--json');
  const files = [];
  for (const f of inputs) {
    if (existsSync(f)) files.push(f);
    else add('CANNOT-CHECK', 'C-NOPAIRS', f, 'input file not found');
  }
  if (files.length === 0) {
    add('CANNOT-CHECK', 'C-NOPAIRS', '-', 'no input files found');
    return finish(json);
  }
  let pairCount = 0;
  for (const file of files) {
    let content;
    try {
      content = readFileSync(file, 'utf8');
    } catch {
      add('CANNOT-CHECK', 'C-NOPAIRS', file, 'input file is unreadable');
      continue;
    }
    const css = extractCssText(content, file);
    const parsed = parseCss(css, file);
    // HTML inputs only: build the element tree once for effective-bg lookup.
    const elements = /\.html?$/i.test(file) ? parseHtmlTree(content) : null;
    for (const c of parsed.exotic) {
      add('CANNOT-CHECK', 'C-NOPAIRS', file, `exotic CSS (${c}) cannot be parsed by the stdlib parser`);
    }
    // Custom-property pairs: --<role>-text with --<role>-bg / --<role>-surface in :root.
    const rootRules = parsed.rules.filter((r) => r.selector === ':root');
    const custom = new Map(); // name -> parsed colour
    for (const r of rootRules) {
      for (const [prop, val] of r.decls) {
        if (prop.startsWith('--')) {
          const c = parseColor(val);
          if (c && !c.invalid) custom.set(prop, c);
        }
      }
    }
    for (const [prop, fg] of custom) {
      const m = prop.match(/^--(.+)-text$/);
      if (!m) continue;
      const role = m[1];
      const bg = custom.get(`--${role}-bg`) || custom.get(`--${role}-surface`);
      if (!bg) continue;
      pairCount++;
      checkPair(file, ':root', fg, bg, false, role.includes('accent'));
    }
    // Body background for lone colours.
    let bodyBg = null;
    for (let ri = 0; ri < parsed.rules.length; ri++) {
      const r = parsed.rules[ri];
      if (r.selector === 'body' && r.decls.get('background-color')) {
        const c = parseColor(r.decls.get('background-color'));
        if (c && !c.invalid) bodyBg = c;
      }
    }
    const accentSet = new Set(parsed.accentValues);
    for (let ri = 0; ri < parsed.rules.length; ri++) {
      const r = parsed.rules[ri];
      if (r.selector === ':root') continue;
      const decls = r.decls;
      const loc = file + ':' + r.selector;
      const colorRaw = decls.get('color');
      if (!colorRaw) continue;
      // Alpha colours and text over images are never guessed.
      if (isAlphaColor(colorRaw)) {
        add('CANNOT-CHECK', 'C-ALPHA', loc, `alpha colour ${colorRaw} cannot be composited without the backdrop`);
        continue;
      }
      const opacity = decls.get('opacity');
      if (opacity !== undefined && parseFloat(opacity) < 1) {
        add('CANNOT-CHECK', 'C-ALPHA', loc, `opacity ${opacity} on text cannot be composited without the backdrop`);
        continue;
      }
      const bgImage = decls.get('background-image');
      const bgRaw = decls.get('background-color') || decls.get('background');
      if ((bgImage && bgImage !== 'none') || (bgRaw && /url\(/i.test(bgRaw))) {
        add('CANNOT-CHECK', 'C-IMAGE', loc, 'text over a background image');
        continue;
      }
      const fg = parseColor(colorRaw);
      if (!fg) continue; // hsl()/named/var() colours are not parsed
      if (fg.invalid) {
        add('CANNOT-CHECK', 'C-NOPAIRS', loc, `invalid colour ${colorRaw} (rgb channels must be 0-255)`);
        continue;
      }
      let bg = null;
      if (bgRaw) {
        bg = parseColor(bgRaw);
        if (bg && bg.invalid) {
          add('CANNOT-CHECK', 'C-NOPAIRS', loc, `invalid colour ${bgRaw} (rgb channels must be 0-255)`);
          continue;
        }
      }
      if (!bg && elements) {
        // Resolve the effective background from the page first: the
        // nearest ancestor (self first) that paints a background. This
        // takes precedence over the body background - text on a card
        // sits on the card, not the body. Each distinct effective
        // background gets its own measured pair; a lone colour is only
        // C-NOPAIRS when no ancestor paints one anywhere.
        const eff = effectiveBackgrounds(r.selector, ri, elements, parsed.rules);
        if (eff && eff.size > 0) {
          for (const ebg of eff.values()) {
            pairCount++;
            checkPair(file, r.selector, fg, ebg, isLarge(decls), accentSet.has(hexKey(ebg)));
          }
          continue;
        }
        // eff null (selector matches nothing here) or empty (no ancestor
        // paints a background): fall through to the body-background
        // fallback below, then C-NOPAIRS.
      }
      if (!bg && bodyBg) {
        bg = bodyBg; // lone colour pairs with the body background
      }
      if (!bg) {
        add('CANNOT-CHECK', 'C-NOPAIRS', loc, `lone colour ${colorRaw} with no background declared (no ancestor background found in the page)`);
        continue;
      }
      pairCount++;
      checkPair(file, r.selector, fg, bg, isLarge(decls), accentSet.has(hexKey(bg)));
    }
  }
  if (pairCount === 0 && !findings.some((f) => f.level === 'FAIL' || f.level === 'CANNOT-CHECK')) {
    add('CANNOT-CHECK', 'C-NOPAIRS', files[0], 'no text/background pairs found');
  }
  finish(json);
}

function finish(json) {
  let result = 'PASS';
  if (findings.some((f) => f.level === 'FAIL')) result = 'FAIL';
  else if (findings.some((f) => f.level === 'CANNOT-CHECK')) result = 'CANNOT-CHECK';
  if (json) {
    console.log(JSON.stringify({ checker: CHECKER, result, findings }, null, 2));
  } else {
    console.log('CHECK ' + CHECKER);
    for (const f of findings) {
      console.log(`${f.level} ${f.rule} ${f.location} ${f.detail}`);
    }
    console.log('RESULT: ' + result);
  }
  process.exit(result === 'PASS' ? 0 : result === 'FAIL' ? 1 : 2);
}

main();
