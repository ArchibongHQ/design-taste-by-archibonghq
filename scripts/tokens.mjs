// tokens.mjs - Tokens: the unified design spec in
// references/21-unified-design-spec.md where CSS states a measurable
// value: one spacing scale, one radius ladder with nested floor, type
// floor, explicit target dimensions, accent, families, body sizes.
// Node stdlib only. Read-only: never writes to the files it checks.
// The accent rule infers the accent from the chromatic colours actually
// used for text/backgrounds when no --accent custom property is
// declared (see the T-ACCENT block in main), so a single-file artifact
// with literal hex colours gets a measured PASS/FAIL instead of
// CANNOT-CHECK.
// Target rule limit: only an explicit height, min-height, width or
// min-width on a clearly interactive selector is measured here. A
// dimension CSS does not state is not proven by this checker; rendered
// hit area is measured by the mobile checker from the DOM dump. The
// compact and dense exception conditions in reference 21 section 5
// cannot be proven from CSS alone, so a declared dense dashboard
// (--dense or a dense-dashboard comment) turns a dense-sized target
// into a WARN naming the unproven conditions, never a silent pass.
// Provisional values from reference 21 section 11 are never hard rules
// here. Every hard value below is an official-page value or a house
// decision named in the spec.
// Parser limits (hand-rolled CSS subset): understands flat rule blocks
// (`selector { prop: value; ... }`), /* */ comments, @media/@supports
// (recursed); @keyframes bodies are skipped (frames are not page rules).
// It does NOT understand CSS nesting (&), @container, @layer, SCSS/Less
// syntax, or multi-value shorthands for the radius-nesting rule (those
// rules are skipped for that rule only).
// Anything it cannot parse is reported CANNOT-CHECK, never passed silently.
// Lengths in px and rem are checked (1rem = 16px at the default root
// size, per reference 21). Other units (em, %, viewport units) depend
// on context this checker cannot see, so they are not measured here.
import { readFileSync, existsSync } from 'node:fs';

const CHECKER = 'tokens';
// One spacing scale, reference 21 section 1. Multiples of 8 are the
// layout rhythm inside this scale, not a second scale.
const SPACING = [0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96];
// One radius ladder, reference 21 section 7. Full radius is 999px.
const RADII = [0, 2, 4, 6, 8, 12, 16, 20, 999];
const GENERIC_FAMILIES = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui',
  'ui-sans-serif', 'ui-serif', 'ui-monospace', 'emoji', 'math', 'fangsong',
  'inherit', 'initial', 'unset',
]);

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
  findings.push({ level, rule, location: loc, detail: d });
}

// ---------- CSS parsing (same subset as the other checkers) ----------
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
function parseCss(css) {
  const out = { rules: [], exotic: [] };
  css = stripComments(css);
  // stripComments leaves an unterminated /* in place (no closing */ to
  // match): per CSS it runs to EOF, so truncate there and flag it.
  const unterminatedAt = css.indexOf('/*');
  if (unterminatedAt !== -1) {
    out.exotic.push('unterminated comment');
    css = css.slice(0, unterminatedAt);
  }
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
        const inner = parseCss(body);
        out.rules.push(...inner.rules);
        out.exotic.push(...inner.exotic);
      } else if (/^@(-webkit-|-moz-)?keyframes$/.test(at)) {
        // Keyframe frames (from / 50% / to) are not page rules: their
        // declarations are not spacing/radius/type checked.
        continue;
      } else if (at === '@container' || at === '@layer') {
        out.exotic.push(prelude);
      }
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
    out.rules.push({ selector: prelude, decls });
  }
  return out;
}
function pxValues(value) {
  // Numeric px lengths in a shorthand value, in order.
  const out = [];
  for (const m of value.matchAll(/(-?[\d.]+)px/g)) out.push(parseFloat(m[1]));
  return out;
}
// Numeric px/rem lengths in a value, converted to px, in order. The
// raw text travels with each value so a finding can quote what shipped.
function lengthValues(value) {
  const out = [];
  for (const m of value.matchAll(/(-?[\d.]+)(px|rem)\b/gi)) {
    const n = parseFloat(m[1]);
    out.push({ raw: m[0], px: m[2].toLowerCase() === 'rem' ? n * 16 : n });
  }
  return out;
}
// One whole-value px/rem length, or null when the value is anything
// else (a shorthand, a percentage, a function, a keyword).
function singleLength(value) {
  const m = value.trim().match(/^(-?[\d.]+)(px|rem)$/i);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2].toLowerCase() === 'rem' ? n * 16 : n;
}
function fmtPx(n) {
  return (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100)) + 'px';
}
function singlePx(value) {
  const vals = pxValues(value);
  if (vals.length !== 1) return null;
  if (/^[\d.]+px$/.test(value.trim())) return vals[0];
  return null;
}
// Parse a #RGB / #RRGGBB / rgb() colour token into {r, g, b} (or null).
function parseRgbToken(token) {
  if (!token) return null;
  let m = token.match(/^#([0-9a-fA-F]{3})$/);
  if (m) {
    const h = m[1];
    return { r: parseInt(h[0] + h[0], 16), g: parseInt(h[1] + h[1], 16), b: parseInt(h[2] + h[2], 16) };
  }
  m = token.match(/^#([0-9a-fA-F]{6})$/);
  if (m) {
    const h = m[1];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  m = token.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/);
  if (m) {
    const rgb = [+m[1], +m[2], +m[3]];
    if (rgb.some((n) => n < 0 || n > 255)) return null;
    return { r: rgb[0], g: rgb[1], b: rgb[2] };
  }
  return null;
}
// Chromatic = saturated enough to read as an accent rather than a neutral:
// channel spread >= 40 (navy #0B1120 spreads 21, greys spread < 25).
function isChromatic(c) {
  return Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) >= 40;
}
// Hue in degrees (0-360) for grouping accent tints: two ambers 15° apart
// are one accent family, not two accents.
function hueOf(c) {
  const max = Math.max(c.r, c.g, c.b);
  const min = Math.min(c.r, c.g, c.b);
  if (max === min) return 0;
  const d = max - min;
  let h;
  if (max === c.r) h = ((c.g - c.b) / d) % 6;
  else if (max === c.g) h = (c.b - c.r) / d + 2;
  else h = (c.r - c.g) / d + 4;
  h *= 60;
  return h < 0 ? h + 360 : h;
}
function hueDistance(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}
// The skill's own named semantic colours (references/tokens.md): positive
// #4CC38A dark / #16A34A light, negative #E5484D dark / #DC2626 light,
// house good #22C55E, anomaly #F87171, link #7AB8F5. These are a semantic
// palette, not accents, so they are excluded from the accent inference.
// Anything else chromatic counts toward the one-accent rule.
const SEMANTIC_HEX = new Set(['#4cc38a', '#16a34a', '#e5484d', '#dc2626', '#22c55e', '#f87171', '#7ab8f5']);
// First flat colour token in a value (hex or rgb()); gradients and url()
// values are not flat colours.
function firstColourToken(value) {
  if (!value) return null;
  if (/url\(/i.test(value) || /gradient\(/i.test(value)) return null;
  const m = value.match(/#[0-9a-fA-F]{3}\b|#[0-9a-fA-F]{6}\b|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)/);
  return m ? m[0] : null;
}

// First comma-separated token, ignoring commas inside parentheses
// (a var() fallback may itself contain a comma).
function firstTopLevel(value) {
  let depth = 0;
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === ',' && depth === 0) return value.slice(0, i).trim();
  }
  return value.trim();
}

// ---------- checks ----------
function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  // v2.0.0 (audit §12.5): a 4th body size is allowed only for a dense
  // dashboard the brief requests, declared with --dense. Without it the
  // checker fails any 4th size, as before.
  let dense = args.includes('--dense');
  const inputs = args.filter((a) => a !== '--json' && a !== '--dense');
  const files = [];
  for (const f of inputs) {
    if (existsSync(f)) files.push(f);
    else add('CANNOT-CHECK', 'T-ACCENT', f, 'input file not found');
  }
  if (files.length === 0) {
    add('CANNOT-CHECK', 'T-ACCENT', '-', 'no input files found');
    return finish(json);
  }

  const SPACING_PROPS = new Set([
    'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  ]);
  const GAP_PROPS = new Set(['gap', 'row-gap', 'column-gap']);

  let spacingChecked = false;
  let spacingOk = true;
  let radiusBandChecked = false;
  let radiusBandOk = true;
  let nestChecked = false;
  let nestOk = true;
  let typeFloorChecked = false;
  let typeFloorOk = true;
  let targetChecked = false;
  let targetOk = true;
  const accentValues = new Map(); // normalised value -> display value
  const usedChromatic = new Map(); // hex key -> display value, from color/background use
  const families = new Map(); // lower-case name -> display name
  const bodySizes = new Set();
  let accentUnresolved = false;

  // Pass 1: parse every file. :root custom properties are collected
  // across all inputs so var() references can be resolved.
  const parsedFiles = [];
  for (const file of files) {
    let content;
    try {
      content = readFileSync(file, 'utf8');
    } catch {
      add('CANNOT-CHECK', 'T-ACCENT', file, 'input file is unreadable');
      continue;
    }
    // v2.0.0: a `/* dense-dashboard */` comment in the CSS is the same
    // declaration as --dense (the test runner resolves argv entries
    // against the case dir, so a flag cannot travel that way).
    if (/\/\*[\s\S]*?dense-dashboard[\s\S]*?\*\//.test(content)) dense = true;
    const parsed = parseCss(content);
    parsedFiles.push({ file, parsed });
    for (const c of parsed.exotic) {
      add('CANNOT-CHECK', 'T-EXOTIC', file, `exotic CSS (${c}) cannot be parsed by the stdlib parser`);
    }
  }
  const rootVars = new Map();
  for (const { parsed } of parsedFiles) {
    for (const r of parsed.rules) {
      if (r.selector !== ':root') continue;
      for (const [prop, val] of r.decls) {
        if (prop.startsWith('--') && !rootVars.has(prop)) rootVars.set(prop, val.trim());
      }
    }
  }
  // Resolve a var() reference against :root (same input set), falling
  // back to the declared fallback value. Returns null for a non-var()
  // value, undefined when the variable cannot be resolved (chained
  // var() values are also unresolvable).
  function resolveVar(value) {
    const m = value.trim().match(/^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/);
    if (!m) return null;
    if (rootVars.has(m[1])) {
      const resolved = rootVars.get(m[1]);
      return resolved.toLowerCase().startsWith('var(') ? undefined : resolved;
    }
    if (m[2]) return m[2].trim();
    return undefined;
  }

  // Pass 2: the token checks.
  for (const { file, parsed } of parsedFiles) {
    for (const r of parsed.rules) {
      const loc = file + ':' + r.selector;
      for (const [prop, val] of r.decls) {
        // Accent declarations: --accent or --accent-*.
        if (/^--accent(-.*)?$/.test(prop)) {
          let v = val.trim();
          if (v.toLowerCase().startsWith('var(')) {
            const resolved = resolveVar(v);
            if (resolved === null) {
              // A var() inside a shorthand is not a whole value: the stated
              // lengths beside it are still checked below.
            } else if (resolved === undefined) {
              accentUnresolved = true;
              continue;
            }
            v = resolved;
          }
          const key = v.toLowerCase();
          if (!accentValues.has(key)) accentValues.set(key, v);
        }
        // Accent inference source: chromatic colours actually used for
        // text or backgrounds. A var() value is resolved against :root
        // first; an unresolvable var() contributes nothing (it is not
        // guessed). Only the first flat colour token of a shorthand is
        // taken; gradients and images are skipped.
        if (prop === 'color' || prop === 'background-color' || prop === 'background') {
          let v = val.trim();
          if (v.toLowerCase().startsWith('var(')) {
            const resolved = resolveVar(v);
            if (typeof resolved !== 'string') continue;
            v = resolved;
          }
          const token = firstColourToken(v);
          const c = parseRgbToken(token);
          if (c && isChromatic(c)) {
            const p = (n) => n.toString(16).padStart(2, '0');
            const key = ('#' + p(c.r) + p(c.g) + p(c.b)).toLowerCase();
            if (!usedChromatic.has(key)) usedChromatic.set(key, { token, rgb: c });
          }
        }
        // Spacing: margin, padding and gap values must sit on the one
        // spacing scale (reference 21 section 1). 0 and auto are always
        // allowed. Every px/rem length in the value is checked,
        // including inside calc() / clamp() / min() / max(); a function
        // call must not let an off-scale length evade the check.
        // Negative space uses the same ladder, at most minus 32px.
        // A var() value resolves against :root; an unresolvable var()
        // is CANNOT-CHECK, never a silent pass.
        if (SPACING_PROPS.has(prop) || GAP_PROPS.has(prop)) {
          let v = val.trim();
          if (v.toLowerCase().startsWith('var(')) {
            const resolved = resolveVar(v);
            if (resolved === null) {
              // A var() inside a shorthand is not a whole value: the stated
              // lengths beside it are still checked below.
            } else if (resolved === undefined) {
              spacingChecked = true;
              spacingOk = false;
              add('CANNOT-CHECK', 'T-SPACING', loc, `${prop}: ${v} cannot be resolved, so the spacing scale is not proven for this value`);
              v = '';
            } else v = resolved;
          }
          for (const { raw, px } of lengthValues(v)) {
            spacingChecked = true;
            const num = Math.abs(px);
            const allowed = SPACING.includes(num) && (px >= 0 || num <= 32);
            if (!allowed) {
              spacingOk = false;
              add('FAIL', 'T-SPACING', loc, `${prop}: ${raw} (${fmtPx(px)}) is off the one spacing scale (0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96px; negative at most minus 32px)`);
            }
          }
        }
        // Spec token definitions carry their value in the name, so the
        // name and the number can never drift apart (reference 21).
        const spaceToken = prop.match(/^--dt-space-(\d+)$/);
        if (spaceToken) {
          spacingChecked = true;
          const named = parseInt(spaceToken[1], 10);
          const stated = singleLength(val);
          if (!SPACING.includes(named) || (stated !== named && !(named === 0 && val.trim() === '0'))) {
            spacingOk = false;
            add('FAIL', 'T-SPACING', loc, `${prop}: ${val.trim()} does not state the ${named}px step its name carries on the one spacing scale`);
          }
        }
        const radiusToken = prop.match(/^--dt-radius-(\d+|full)$/);
        if (radiusToken) {
          radiusBandChecked = true;
          const named = radiusToken[1] === 'full' ? 999 : parseInt(radiusToken[1], 10);
          const stated = singleLength(val);
          if (!RADII.includes(named) || (stated !== named && !(named === 0 && val.trim() === '0'))) {
            radiusBandOk = false;
            add('FAIL', 'T-RADIUS-BAND', loc, `${prop}: ${val.trim()} does not state the ${named}px step its name carries on the one radius ladder`);
          }
        }
        // Radius ladder: every border-radius px/rem value must be a
        // ladder step (reference 21 section 7). A percentage radius is
        // context sized and is not measured here.
        if (prop === 'border-radius' || /^border-(top|bottom)-(left|right)-radius$/.test(prop)) {
          let v = val.trim();
          if (v.toLowerCase().startsWith('var(')) {
            const resolved = resolveVar(v);
            if (resolved === null) {
              // A var() inside a shorthand is not a whole value: the stated
              // lengths beside it are still checked below.
            } else if (resolved === undefined) {
              radiusBandChecked = true;
              radiusBandOk = false;
              add('CANNOT-CHECK', 'T-RADIUS-BAND', loc, `${prop}: ${v} cannot be resolved, so the radius ladder is not proven for this value`);
              v = '';
            } else v = resolved;
          }
          for (const { raw, px } of lengthValues(v)) {
            radiusBandChecked = true;
            if (!RADII.includes(px)) {
              radiusBandOk = false;
              add('FAIL', 'T-RADIUS-BAND', loc, `border-radius: ${raw} (${fmtPx(px)}) is off the one radius ladder (0, 2, 4, 6, 8, 12, 16, 20, 999px)`);
            }
          }
        }
        // Target floor: an explicit dimension on a clearly interactive
        // selector (reference 21 section 5). 48px preferred, 44px
        // standard floor, nothing interactive below 24px. A value from
        // 24px to 43px fails unless a dense dashboard is declared, and
        // even then the exception conditions are unproven from CSS, so
        // it reports WARN, never a pass. A dense control height is
        // 32px, so a declared dense height below 32px still fails.
        const TARGET_PROPS = new Set(['height', 'min-height', 'width', 'min-width']);
        if (TARGET_PROPS.has(prop)) {
          const selParts = r.selector.toLowerCase().split(',');
          const interactive = selParts.some((part) => {
            const tokens = part.split(/[^a-z0-9_-]+/).filter(Boolean);
            const element = /(^|[\s>+~])(button|a|input|select|textarea|summary)(?=[\s>+~:.#[\]]|$)/.test(part.trim());
            return element
              || tokens.some((t) => t === 'btn' || t.startsWith('btn-') || t.startsWith('btn_')
                || t === 'button' || t.startsWith('button-') || t.startsWith('button_')
                || t === 'cta' || t.startsWith('cta-') || t.startsWith('cta_'))
              || /\[role\s*=\s*["']?button["']?\]/.test(part);
          });
          if (interactive) {
            let v = val.trim();
            if (v.toLowerCase().startsWith('var(')) {
              const resolved = resolveVar(v);
              if (resolved === undefined) {
                targetChecked = true;
                targetOk = false;
                add('CANNOT-CHECK', 'T-TARGET', loc, `${prop}: ${v} cannot be resolved, so the target floor is not proven for this control`);
                v = '';
              } else v = resolved;
            }
            const stated = v ? singleLength(v) : null;
            if (stated !== null) {
              targetChecked = true;
              const isHeight = prop === 'height' || prop === 'min-height';
              if (stated < 24) {
                targetOk = false;
                add('FAIL', 'T-TARGET', loc, `${prop}: ${fmtPx(stated)} is below the absolute 24px floor, nothing interactive is smaller than 24 by 24px`);
              } else if (stated < 44) {
                if (dense && (!isHeight || stated >= 32)) {
                  add('WARN', 'T-TARGET', loc, `${prop}: ${fmtPx(stated)} sits in the dense exception band; the exception conditions in reference 21 section 5 (fine pointer, opted-in density, 8px clear, never primary, destructive, confirmation, navigation or submit) are not proven from CSS alone`);
                } else {
                  targetOk = false;
                  add('FAIL', 'T-TARGET', loc, `${prop}: ${fmtPx(stated)} is below the 44px standard floor (48px preferred); the compact and dense exceptions in reference 21 section 5 need their conditions declared and recorded, or a written waiver`);
                }
              }
            }
          }
        }
        // Font families: first named family of each stack counts. A
        // var() first token contributes no family unless the variable
        // resolves in :root (a literal 'var(--font-body)' would be a
        // phantom family that falsely fails).
        if (prop === 'font-family') {
          let first = firstTopLevel(val).replace(/^["']|["']$/g, '');
          if (first.toLowerCase().startsWith('var(')) {
            const resolved = resolveVar(first);
            first = typeof resolved === 'string' ? firstTopLevel(resolved).replace(/^["']|["']$/g, '') : '';
          }
          if (first && !GENERIC_FAMILIES.has(first.toLowerCase())) {
            const key = first.toLowerCase();
            if (!families.has(key)) families.set(key, first);
          }
        }
        // Body sizes: distinct font-size values in the 12-15px band.
        // Type floor (reference 21 section 2): no text below 11px,
        // essential text never below 12px, 11px carries non-essential
        // metadata only, and form input text is at least 16px so phones
        // do not zoom on focus. A clamp() or other function value is
        // not a single stated size and is not measured here.
        if (prop === 'font-size') {
          let v = val.trim();
          if (v.toLowerCase().startsWith('var(')) {
            const resolved = resolveVar(v);
            v = typeof resolved === 'string' ? resolved.trim() : '';
          }
          const num = v ? singleLength(v) : null;
          if (num !== null) {
            if (num >= 12 && num <= 15) bodySizes.add(num);
            typeFloorChecked = true;
            const isFormField = r.selector.toLowerCase().split(',').some((part) =>
              /(^|[\s>+~])(input|select|textarea)(?=[\s>+~:.#[\]]|$)/.test(part.trim()));
            if (num < 11) {
              typeFloorOk = false;
              add('FAIL', 'T-TYPE-FLOOR', loc, `font-size: ${fmtPx(num)} is below the 11px floor, no text on any surface is smaller than 11px`);
            } else if (num < 12) {
              add('WARN', 'T-TYPE-FLOOR', loc, `font-size: ${fmtPx(num)} is allowed for non-essential metadata only, never instructions, errors, labels or body copy; essential text is never smaller than 12px`);
            }
            if (isFormField && num < 16) {
              typeFloorOk = false;
              add('FAIL', 'T-TYPE-FLOOR', loc, `font-size: ${fmtPx(num)} on a form field is below 16px, form input text is at least 16px so phones do not zoom on focus`);
            }
          }
        }
      }
      // Radius nesting: single radius R + single padding P. The inner
      // radius is R - P with a floor of 2px (reference 21 section 7,
      // replacing the older floor of 4px for the smallest nested
      // elements). Where padding meets or exceeds the outer radius
      // the inner element takes 4px; that inner element is a different
      // rule, so this checker cannot see it and claims only the
      // measured statement in its PASS line. Multi-value shorthands
      // are skipped for this rule (not guessed).
      const radius = r.decls.has('border-radius') ? singleLength(r.decls.get('border-radius')) : null;
      const padding = r.decls.has('padding') ? singleLength(r.decls.get('padding')) : null;
      if (radius !== null && padding !== null) {
        nestChecked = true;
        const inner = radius - padding;
        if (inner > 0 && inner < 2) {
          nestOk = false;
          add('FAIL', 'T-RADIUS-NEST', loc, `outer ${fmtPx(radius)} minus padding ${fmtPx(padding)} = ${fmtPx(inner)}, below the nested radius floor of 2px`);
        }
      }
    }
  }

  const firstFile = files[0];
  if (spacingChecked && spacingOk) add('PASS', 'T-SPACING', firstFile, 'all stated spacing values on the one spacing scale');
  if (radiusBandChecked && radiusBandOk) add('PASS', 'T-RADIUS-BAND', firstFile, 'all stated radii on the one radius ladder');
  if (nestChecked && nestOk) add('PASS', 'T-RADIUS-NEST', firstFile, 'no positive inner radius below the floor of 2px where radius and padding are both stated');
  if (typeFloorChecked && typeFloorOk) add('PASS', 'T-TYPE-FLOOR', firstFile, 'all stated font sizes at or above the type floor');
  if (targetChecked && targetOk) add('PASS', 'T-TARGET', firstFile, 'all stated interactive dimensions at or above the target floor, or in the declared dense band with conditions unproven');
  if (accentValues.size === 0) {
    // No --accent declaration: infer the accent from the chromatic
    // colours actually used. A brief-compliant page uses literal hex and
    // no --accent var, so the old "no accent declaration found"
    // CANNOT-CHECK fired on exactly the pages the brief produces. The
    // inference is deterministic: same CSS, same verdict. Rules:
    //  - the skill's named semantic colours (good/anomaly/link,
    //    positive/negative) are excluded - they are a semantic palette,
    //    not accents (references/tokens.md);
    //  - remaining chromatic colours group into hue families (within
    //    15° = one accent family, so amber tints are one accent);
    //  - 0 families -> FAIL (no accent at all: the house accent is
    //    mandatory - exactly one accent; a deliberate monochrome page
    //    waives T-ACCENT in writing, it does not pass it);
    //    1 family -> PASS (one accent, inferred from usage);
    //    2+ -> FAIL (more than one accent colour).
    // Open review point (see enforcement/README.md): the 0-family PASS
    // treats "no accent at all" as satisfying "exactly one accent". If
    // the house accent is mandatory, that branch should be FAIL instead.
    const accentCandidates = [...usedChromatic.entries()].filter(([hex]) => !SEMANTIC_HEX.has(hex));
    const families = []; // [{hue, members: [hex]}]
    for (const [hex, { rgb }] of accentCandidates) {
      const h = hueOf(rgb);
      let fam = families.find((f) => hueDistance(f.hue, h) <= 15);
      if (!fam) {
        fam = { hue: h, members: [] };
        families.push(fam);
      }
      fam.members.push(hex);
    }
    if (families.length === 0) {
      add('FAIL', 'T-ACCENT', firstFile, 'no accent colour used (monochrome palette) - exactly one accent');
    } else if (families.length === 1) {
      add('PASS', 'T-ACCENT', firstFile, `one accent (inferred from usage: ${families[0].members.join(', ')})`);
    } else {
      add('FAIL', 'T-ACCENT', firstFile, `${families.length} distinct accent colours (${families.map((f) => f.members.join('/')).join(', ')}) - exactly one accent`);
    }
  } else if (accentValues.size > 1) {
    add('FAIL', 'T-ACCENT', firstFile, `${accentValues.size} distinct accent values (${[...accentValues.values()].join(', ')}) - exactly one accent`);
  } else {
    add('PASS', 'T-ACCENT', firstFile, `one accent (${[...accentValues.values()][0]})`);
  }
  if (families.size > 2) {
    add('FAIL', 'T-FAMILIES', firstFile, `${families.size} font families (${[...families.values()].join(', ')}) - max 2`);
  } else if (families.size > 0) {
    add('PASS', 'T-FAMILIES', firstFile, `${families.size} font ${families.size === 1 ? 'family' : 'families'} (${[...families.values()].join(', ')})`);
  }
  if (bodySizes.size > 3 && !(dense && bodySizes.size === 4)) {
    add('FAIL', 'T-BODY-SIZES', firstFile, `${bodySizes.size} body sizes (${[...bodySizes].sort((a, b) => a - b).map((n) => n + 'px').join(', ')}) - max 3 (4th size needs --dense: a dense dashboard the brief requests)`);
  } else if (bodySizes.size === 4 && dense) {
    add('PASS', 'T-BODY-SIZES', firstFile, `${bodySizes.size} body sizes (${[...bodySizes].sort((a, b) => a - b).map((n) => n + 'px').join(', ')}) - 4th size allowed with --dense`);
  } else if (bodySizes.size > 0) {
    add('PASS', 'T-BODY-SIZES', firstFile, `${bodySizes.size} body sizes (${[...bodySizes].sort((a, b) => a - b).map((n) => n + 'px').join(', ')})`);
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
