// copy-lint.mjs - Gate 5: copy check (hype, claims, exclamations,
// greetings, trailing periods, sentence case).
// Node stdlib only. Read-only: never writes to the files it checks.
// STAGED COPY (text-audit 2026-12-04 enforcement pack): adds a
// proper-noun allowlist for the sentence-case rule -
//   node copy-lint.mjs --allowlist <allowlist.json> <file>...
//   {"names": ["SunRoute Energy", "SR-1041", "Lekki", ...]}
// Names/IDs from the brief's fact list are exempt from the sentence-case
// rule (the checker strips allowlisted terms before the case check, so
// "SR-1041 - Lekki Phase 1" no longer WARNs while any other Title Case
// in the same string still does). The allowlist is passed as an argument,
// never hardcoded. Original live file:
// ~/workspace/custom-skills/design-taste/scripts/copy-lint.mjs
// Parser limits (hand-rolled HTML subset): understands flat element text
// and placeholder/aria-label/title attributes; it strips <script> and
// <style> blocks and ignores <head> content. It does NOT understand
// entities beyond the common few (&amp; &lt; &gt; &quot; &#39;), nested
// same-tag markup beyond a simple tag stack, or copy rendered by
// JavaScript. Sentence case is WARN-only: the checker cannot tell a
// proper noun from a style error. Unverified-claim flags are candidates
// for human confirmation; invented figures/reviews cannot be detected
// statically and are out of scope.
import { readFileSync, existsSync } from 'node:fs';

const CHECKER = 'copy-lint';
const HYPE = ['supercharge', 'seamless', 'unlock', 'magic', 'revolutionize', 'revolutionise', 'game-changing', 'elevate', 'reimagined', 'AI-powered', 'AI-driven', 'AI-first', 'leading provider', 'transformative', 'top-tier', 'smoothest']; // v3.0.0: banned hero words from the copy system
// Placeholder facts shipped as real are a hard line (truth). Patterns are
// deliberately narrow: example domains, placeholder emails and helplines,
// placeholder analytics IDs.
const PLACEHOLDER_PATTERNS = [
  { re: /\bexample\.(com|org|net)\b/i, label: 'placeholder domain' },
  { re: /\b[\w.+-]+@example\.(com|org|net)\b/i, label: 'placeholder email' },
  { re: /\b0800[\s-]?000[\s-]?0000\b|\b000[\s-]?000[\s-]?0000\b|\b123[\s-]?456[\s-]?7890\b/, label: 'placeholder helpline' },
  { re: /\bG-X{4,}\b|\bUA-X{4,}\b|\bGTM-X{4,}\b|\bG-0{6,}\b/, label: 'placeholder analytics ID' },
  { re: /\byour-domain\b|\bdomain\.com\b/i, label: 'placeholder domain' },
];
// Invented-proof markers: proof-shaped claims with no source in the page.
// Candidates for human confirmation, reported at full strength.
const INVENTED_PROOF_PATTERNS = [
  { re: /\btrusted by [\d,]+\+?\b/i, label: 'trusted-by count' },
  { re: /\b[\d,]+\+? (happy )?(customers|users|teams|clients|subscribers)\b/i, label: 'user count' },
  { re: /\b5-star rated\b|\brated 4\.\d\b/i, label: 'rating claim' },
  { re: /\b#1 (rated|choice|platform)\b/i, label: 'number one claim' },
];
const CLAIMS = [
  { re: /\bbest\b/i, label: 'best' },
  { re: /\bfastest\b/i, label: 'fastest' },
  { re: /\beasiest\b/i, label: 'easiest' },
  { re: /most powerful/i, label: 'most powerful' },
  { re: /#1\b/, label: '#1' },
  { re: /no\.\s*1/i, label: 'No. 1' },
  { re: /first-ever/i, label: 'first-ever' },
  { re: /world-leading/i, label: 'world-leading' },
  { re: /world's first/i, label: "world's first" },
  { re: /industry-leading/i, label: 'industry-leading' },
  { re: /\bguaranteed\b/i, label: 'guaranteed' },
];
const GREETINGS = /^(hello|hi|hey|welcome|good morning|good afternoon|good evening)\b/i;
const INTERFACE_TAGS = new Set(['button', 'a', 'h1', 'h2', 'h3', 'nav']);
const CASE_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'button', 'a', 'label']);

const findings = [];
const seen = new Set();
function add(level, rule, location, detail) {
  // One finding per line: dedupe identical findings and collapse
  // whitespace (a multi-line string must not split a line).
  const d = String(detail).replace(/\s+/g, ' ').trim();
  const loc = String(location).replace(/\s+/g, ' ').trim();
  const key = level + '|' + rule + '|' + loc + '|' + d;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ level, rule, location: loc, detail: d, hard: level === 'FAIL' && /^(C-PLACEHOLDER|C-INVENTED|C-DASH)$/.test(rule) });
}
function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}
function normText(s) {
  return decodeEntities(s).replace(/\s+/g, ' ').trim();
}

// ---------- HTML parsing ----------
// Remove <tag>...</tag> blocks, finding the closing tag with string
// awareness: a </script> inside a JS string literal (or a </style> inside
// a CSS string) must not end the block early and leak the rest of the
// script into the visible copy.
function stripBlock(html, tag) {
  const openRe = new RegExp(`<${tag}(\\s[^>]*)?>`, 'gi');
  let out = '';
  let last = 0;
  let m;
  while ((m = openRe.exec(html)) !== null) {
    const start = m.index;
    let i = start + m[0].length;
    let str = null;
    let end = -1;
    while (i < html.length) {
      const ch = html[i];
      if (str) {
        if (ch === '\\') i += 2;
        else { if (ch === str) str = null; i++; }
      } else if (ch === '"' || ch === "'" || ch === '`') { str = ch; i++; }
      else if (ch === '<' && html.slice(i, i + 2 + tag.length).toLowerCase() === `</${tag}`) {
        let j = i + 2 + tag.length;
        while (j < html.length && /\s/.test(html[j])) j++;
        if (html[j] === '>') { end = j + 1; break; }
        i++;
      } else i++;
    }
    out += html.slice(last, start) + ' ';
    if (end === -1) { last = html.length; break; } // unterminated: drop to EOF
    last = end;
    openRe.lastIndex = last;
  }
  out += html.slice(last);
  return out;
}
// An attribute value, matched only on a real attribute name: the char
// before the name must not be a word character or a hyphen, so `title`
// never matches inside `data-title` (and `class` never inside
// `data-class`).
function attrValue(attrs, name) {
  const re = new RegExp(`(?:^|[^\\w-])${name}\\s*=\\s*"([^"]*)"|(?:^|[^\\w-])${name}\\s*=\\s*'([^']*)'`);
  const m = attrs.match(re);
  return m ? m[1] || m[2] || '' : '';
}
// Returns [{ text, tag, ancestors: [tags...], classes: string, file }]
function extractStrings(content, file) {
  const strings = [];
  if (!/\.html?$/i.test(file)) {
    // Plain text: one string per non-empty line.
    for (const line of content.split('\n')) {
      const t = normText(line);
      if (t) strings.push({ text: t, tag: 'text', ancestors: [], classes: '', file, attr: false });
    }
    return strings;
  }
  let html = stripBlock(content, 'script');
  html = stripBlock(html, 'style');
  const stack = []; // [{tag, classes}]
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (m[4] !== undefined) {
      // Text node.
      const inHead = stack.some((e) => e.tag === 'head');
      if (inHead) continue;
      const t = normText(m[4]);
      if (!t) continue;
      const top = stack[stack.length - 1];
      strings.push({
        text: t,
        tag: top ? top.tag : 'body',
        ancestors: stack.map((e) => e.tag),
        classes: stack.map((e) => e.classes).join(' '),
        file,
        attr: false,
      });
      continue;
    }
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    const attrs = m[3] || '';
    const selfClosing = /\/\s*$/.test(attrs) || ['meta', 'link', 'br', 'hr', 'img', 'input'].includes(tag);
    if (closing) {
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].tag === tag) {
          stack.length = k;
          break;
        }
      }
      continue;
    }
    const classes = attrValue(attrs, 'class');
    // Attribute strings: placeholder / aria-label / title.
    for (const attr of ['placeholder', 'aria-label', 'title']) {
      const val = normText(attrValue(attrs, attr));
      if (val) {
        strings.push({ text: val, tag, ancestors: stack.map((e) => e.tag).concat([tag]), classes, file, attr: true });
      }
    }
    if (!selfClosing) stack.push({ tag, classes });
  }
  return strings;
}
function isInterface(s) {
  return INTERFACE_TAGS.has(s.tag) || s.ancestors.some((t) => INTERFACE_TAGS.has(t)) || s.attr;
}
function isShortStringTarget(s) {
  if (s.attr) return false;
  if (s.tag === 'button') return true;
  if (s.ancestors.includes('nav')) return true;
  if (/^h[1-6]$/.test(s.tag)) return true;
  if (/\b(chip|pill)\b/i.test(s.classes)) return true;
  return false;
}
function caseNote(text) {
  const letters = text.replace(/[^A-Za-z]/g, '');
  if (letters.length >= 3 && letters === letters.toUpperCase()) return 'ALL CAPS';
  // Title Case: 2+ non-initial words capitalised, ignoring words after a colon.
  const beforeColon = text.split(':')[0];
  const words = beforeColon.split(/\s+/).filter(Boolean);
  let caps = 0;
  for (let i = 1; i < words.length; i++) {
    if (/^[A-Z]/.test(words[i])) caps++;
  }
  if (caps >= 2) return 'Title Case';
  return null;
}
// Proper-noun allowlist (brief fact-list names/IDs): strip allowlisted
// terms from a string before the sentence-case check, so a heading that
// is only capitalised because it names "SunRoute Energy" or "SR-1041 -
// Lekki Phase 1" does not WARN. Any OTHER capitalised words in the same
// string still trigger the check - the exemption is per-term, not
// per-string.
let ALLOWLIST = [];
function stripAllowlist(text) {
  let out = text;
  for (const name of ALLOWLIST) {
    if (!name) continue;
    const esc = name.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    out = out.replace(new RegExp(esc, 'gi'), ' ');
  }
  return out.replace(/\s+/g, ' ').trim();
}

// ---------- checks ----------
function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  // --allowlist <file>: {"names": [...]} (or a bare JSON array, or
  // {"allowlist": [...]}). A missing/unreadable file is CANNOT-CHECK,
  // never a silent skip - the exemption must be explicit.
  const ai = args.indexOf('--allowlist');
  if (ai !== -1) {
    const allowFile = args[ai + 1];
    try {
      const data = JSON.parse(readFileSync(allowFile, 'utf8'));
      const list = Array.isArray(data) ? data : data.names || data.allowlist || [];
      ALLOWLIST = list.map(String).filter(Boolean);
    } catch (e) {
      add('CANNOT-CHECK', 'C-EMPTY', allowFile || '-', 'allowlist file unreadable: ' + e.message);
      return finish(json);
    }
  }
  const inputs = args.filter((a, i) => a !== '--json' && a !== '--allowlist' && (ai === -1 || i !== ai + 1));
  const files = [];
  for (const f of inputs) {
    if (existsSync(f)) files.push(f);
    else add('CANNOT-CHECK', 'C-EMPTY', f, 'input file not found');
  }
  if (files.length === 0) {
    add('CANNOT-CHECK', 'C-EMPTY', '-', 'no input files found');
    return finish(json);
  }
  let anyContent = false;
  for (const file of files) {
    let content;
    try {
      content = readFileSync(file, 'utf8');
    } catch {
      add('CANNOT-CHECK', 'C-EMPTY', file, 'input file is empty or unreadable');
      continue;
    }
    if (content.trim() === '') {
      add('CANNOT-CHECK', 'C-EMPTY', file, 'input file is empty or unreadable');
      continue;
    }
    anyContent = true;
    // v3.0.0 copy_scan contract, raw-file checks. The banned dash
    // character is checked in shipping prose: script and style blocks
    // and HTML comments are code, exempt. Test fixtures are exempt by
    // scope (the scan names its surface); this checker measures the
    // files it is given.
    const prose = /\.html?$/i.test(file)
      ? stripBlock(stripBlock(content, 'script'), 'style').replace(/<!--[\s\S]*?-->/g, ' ')
      : content;
    if (prose.includes('\u2014')) {
      add('FAIL', 'C-DASH', file, 'banned dash character in shipping prose, code and fixture exemptions do not apply to this surface');
    }
    for (const pat of PLACEHOLDER_PATTERNS) {
      const m = prose.match(pat.re);
      if (m) add('FAIL', 'C-PLACEHOLDER', file, pat.label + ' "' + m[0] + '" shipped as real');
    }
    for (const pat of INVENTED_PROOF_PATTERNS) {
      const m = prose.replace(/<[^>]*>/g, ' ').match(pat.re);
      if (m) add('FAIL', 'C-INVENTED', file, 'invented-proof marker (' + pat.label + ') "' + m[0] + '" with no source on the page');
    }
    if (/\.html?$/i.test(file)) {
      const h1s = (prose.match(/<h1[\s>]/gi) || []).length;
      if (h1s > 1) add('FAIL', 'C-H1-COUNT', file, h1s + ' <h1> elements, one page, one h1');
    }
    const strings = extractStrings(content, file);
    for (const s of strings) {
      const loc = `${file}:${s.tag}`;
      const text = s.text;
      // Hype words: whole-word, case-insensitive, anywhere in visible text.
      for (const word of HYPE) {
        const re = new RegExp(`(?<![A-Za-z])${word.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}(?![A-Za-z])`, 'i');
        if (re.test(text)) {
          add('FAIL', 'C-HYPE', loc, `hype word "${word}" in "${text}"`);
        }
      }
      // Unverified-claim candidates (human confirms verification).
      for (const c of CLAIMS) {
        if (c.re.test(text)) {
          add('FAIL', 'C-CLAIM', loc, `absolute claim "${c.label}" in "${text}"`);
        }
      }
      if (!/\.html?$/i.test(file)) continue; // rules below need HTML context
      // Exclamation marks in interface text.
      if (isInterface(s) && text.includes('!')) {
        add('FAIL', 'C-EXCLAIM', loc, `"!" in interface text "${text}"`);
      }
      // Greeting headlines.
      if ((s.tag === 'h1' || s.tag === 'h2') && GREETINGS.test(text)) {
        add('FAIL', 'C-GREETING', loc, `greeting headline "${text}"`);
      }
      // Trailing period on short strings.
      if (isShortStringTarget(s) && text.endsWith('.')) {
        const words = text.split(/\s+/).filter(Boolean).length;
        if (s.tag === 'button' || s.ancestors.includes('nav') || /\b(chip|pill)\b/i.test(s.classes) || words <= 6) {
          add('FAIL', 'C-PERIOD', loc, `trailing period on short string "${text}"`);
        }
      }
      // Sentence case (WARN-only).
      if (CASE_TAGS.has(s.tag) && !s.attr) {
        const note = caseNote(stripAllowlist(text));
        if (note) {
          add('WARN', 'C-CASE', loc, `"${text}" is not sentence case - confirm it is a proper noun, not a style error`);
        }
      }
    }
  }
  if (anyContent) {
    const has = (rule) => findings.some((f) => f.rule === rule);
    if (!has('C-HYPE')) add('PASS', 'C-HYPE', files[0], 'no hype words found');
    if (!has('C-CLAIM')) add('PASS', 'C-CLAIM', files[0], 'no absolute claims found');
    if (!has('C-EXCLAIM')) add('PASS', 'C-EXCLAIM', files[0], 'no "!" in interface text');
    if (!has('C-GREETING')) add('PASS', 'C-GREETING', files[0], 'no greeting headlines');
    if (!has('C-PERIOD')) add('PASS', 'C-PERIOD', files[0], 'no trailing periods on short strings');
    if (!has('C-CASE')) add('PASS', 'C-CASE', files[0], 'sentence case throughout');
    if (!has('C-PLACEHOLDER')) add('PASS', 'C-PLACEHOLDER', files[0], 'no placeholder domain, email, helpline or analytics ID');
    if (!has('C-DASH')) add('PASS', 'C-DASH', files[0], 'banned dash character count zero on this surface');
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
