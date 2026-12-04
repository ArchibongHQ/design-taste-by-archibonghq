// tokens.mjs — Tokens: spacing grid, radius bands/nesting, accent, type.
// Node stdlib only. Read-only: never writes to the files it checks.
// Parser limits (hand-rolled CSS subset): understands flat rule blocks
// (`selector { prop: value; ... }`), /* */ comments, @media/@supports
// (recursed); @keyframes bodies are skipped (frames are not page rules).
// It does NOT understand CSS nesting (&), @container, @layer, SCSS/Less
// syntax, or multi-value shorthands for the radius-nesting rule (those
// rules are skipped for that rule only).
// Anything it cannot parse is reported CANNOT-CHECK, never passed silently.
// Non-px lengths (em, rem, %) are not checked against the px grid.
import { readFileSync, existsSync } from 'node:fs';

const CHECKER = 'tokens';
const SPACING = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128];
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
function singlePx(value) {
  const vals = pxValues(value);
  if (vals.length !== 1) return null;
  if (/^[\d.]+px$/.test(value.trim())) return vals[0];
  return null;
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
  const inputs = args.filter((a) => a !== '--json');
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
  const accentValues = new Map(); // normalised value -> display value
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
            if (resolved === undefined) {
              accentUnresolved = true;
              continue;
            }
            v = resolved;
          }
          const key = v.toLowerCase();
          if (!accentValues.has(key)) accentValues.set(key, v);
        }
        // Spacing: margin/padding must be on the 4px grid; gap also
        // allows 2 and 6. 0 and auto are always allowed. Every px number
        // in the value is checked, including inside calc() / clamp() /
        // min() / max(); a function call must not let an off-grid length
        // evade the grid check.
        if (SPACING_PROPS.has(prop) || GAP_PROPS.has(prop)) {
          for (const raw of pxValues(val)) {
            const num = Math.abs(raw);
            if (num === 0) continue;
            spacingChecked = true;
            const allowed = GAP_PROPS.has(prop)
              ? SPACING.includes(num) || num === 2 || num === 6
              : SPACING.includes(num);
            if (!allowed) {
              spacingOk = false;
              add('FAIL', 'T-SPACING', loc, `${prop}: ${num}px not on the 4px grid (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128)`);
            }
          }
        }
        // Radius bands: every border-radius px value must fall in 4-20.
        if (prop === 'border-radius' || /^border-(top|bottom)-(left|right)-radius$/.test(prop)) {
          for (const num of pxValues(val)) {
            radiusBandChecked = true;
            if (num < 4 || num > 20) {
              radiusBandOk = false;
              add('FAIL', 'T-RADIUS-BAND', loc, `border-radius: ${num}px outside 4–20 / no band`);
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
        if (prop === 'font-size') {
          const m = val.match(/^([\d.]+)px$/);
          if (m) {
            const num = parseFloat(m[1]);
            if (num >= 12 && num <= 15) bodySizes.add(num);
          }
        }
      }
      // Radius nesting: single radius R + single padding P. The inner
      // radius is R - P; a positive inner radius below 4 fails. When the
      // padding swallows the radius (R - P <= 0) the inner corner is
      // square, so there is no small inner radius to fail. Multi-value
      // shorthands are skipped for this rule (not guessed).
      const radius = r.decls.has('border-radius') ? singlePx(r.decls.get('border-radius')) : null;
      const padding = r.decls.has('padding') ? singlePx(r.decls.get('padding')) : null;
      if (radius !== null && padding !== null) {
        nestChecked = true;
        const inner = radius - padding;
        if (inner > 0 && inner < 4) {
          nestOk = false;
          add('FAIL', 'T-RADIUS-NEST', loc, `outer ${radius} − padding ${padding} = ${inner} < 4`);
        }
      }
    }
  }

  const firstFile = files[0];
  if (spacingChecked && spacingOk) add('PASS', 'T-SPACING', firstFile, 'all spacing values on the 4px grid');
  if (radiusBandChecked && radiusBandOk) add('PASS', 'T-RADIUS-BAND', firstFile, 'all radii in 4–20');
  if (nestChecked && nestOk) add('PASS', 'T-RADIUS-NEST', firstFile, 'inner radius = outer − padding ≥ 4 where positive');
  if (accentValues.size === 0) {
    add('CANNOT-CHECK', 'T-ACCENT', firstFile, accentUnresolved ? 'accent declared via var() — value not resolvable' : 'no accent declaration found');
  } else if (accentValues.size > 1) {
    add('FAIL', 'T-ACCENT', firstFile, `${accentValues.size} distinct accent values (${[...accentValues.values()].join(', ')}) — exactly one accent`);
  } else {
    add('PASS', 'T-ACCENT', firstFile, `one accent (${[...accentValues.values()][0]})`);
  }
  if (families.size > 2) {
    add('FAIL', 'T-FAMILIES', firstFile, `${families.size} font families (${[...families.values()].join(', ')}) — max 2`);
  } else if (families.size > 0) {
    add('PASS', 'T-FAMILIES', firstFile, `${families.size} font ${families.size === 1 ? 'family' : 'families'} (${[...families.values()].join(', ')})`);
  }
  if (bodySizes.size > 3) {
    add('FAIL', 'T-BODY-SIZES', firstFile, `${bodySizes.size} body sizes (${[...bodySizes].sort((a, b) => a - b).map((n) => n + 'px').join(', ')}) — max 3`);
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
