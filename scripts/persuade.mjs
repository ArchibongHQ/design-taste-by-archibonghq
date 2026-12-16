// persuade.mjs - conversion-surface checker (hero visual, offer CTA,
// FAQ fact coverage, invented completion claims), any posture.
// Staged enforcement pack (text-audit 2026-12-04, failure mode 6): the
// automated suite could not see the T2 quality gap the blinded judge
// scored 7-10/15 on the C runs (no hero visual, tautological offer, no
// booking action, invented claims) while the gate scored them 88.9-93.3.
// This checker closes that gap. It follows the surface, not a mode
// label: a page with no offer, FAQ or hero surface is NOT-APPLICABLE,
// not a failure. No mode is read from job.json or anywhere else.
// Checks (each a measured PASS/FAIL, never inferred from prose):
//  P-HERO-VISUAL - the hero contains a non-text visual element: an
//    <img>/<svg>/<video>/<canvas>, an element with role="img" (a
//    CSS-composed visual panel), or a background-image on a hero
//    descendant (inline style or a matching <style> rule). A hero of
//    text alone FAILs.
//  P-OFFER-CTA - the offer section must contain a call to action, and
//    its target must not be a same-page self-link: an offer CTA whose
//    href fragment is the offer section's own id (e.g. offer CTA ->
//    #offer) FAILs P-SELF-LINK. A CTA to another same-page fragment
//    (e.g. #faq) is WARN P-FRAGMENT-CTA (no booking action); a <button>
//    with no verifiable target is WARN P-BUTTON-CTA; tel:/mailto:/https:
//    targets PASS.
//  P-FAQ-COVERAGE - the FAQ must cover every brief fact: each fact's
//    terms (from --facts JSON) must appear in the FAQ text. Missing
//    terms FAIL per fact. No FAQ section FAILs P-NO-FAQ.
//  P-CLAIM-* - no past-tense completion claim unless the brief states
//    it. Pattern-based, derived from the observed C-r1 inventions
//    ("was still completed", "joins the 128 active installs",
//    "done on time"): a matching sentence FAILs unless it contains a
//    verbatim fact string from --facts. This is pattern matching, not
//    semantic claim detection - documented limit.
// Usage: node persuade.mjs [--json] [--facts <facts.json>] <html-file>...
// Facts JSON: {"facts": [{"label": "...", "terms": ["..."], "text": "..."}]}
// (a bare string entry is treated as a single-term fact).
// Exit: 0 PASS, 1 FAIL, 2 CANNOT-CHECK. Node stdlib only. Read-only.
import { readFileSync, existsSync } from 'node:fs';

const CHECKER = 'persuade';
const CLAIM_PATTERNS = [
  { rule: 'P-CLAIM-DONE', re: /\bdone on time\b/i, label: '"done on time"' },
  { rule: 'P-CLAIM-WAS-COMPLETED', re: /\bwas (still )?completed\b/i, label: '"was (still) completed"' },
  { rule: 'P-CLAIM-JOINS', re: /\bjoins? the \d+ active\b/i, label: '"joins the N active"' },
  { rule: 'P-CLAIM-YOUR-COMPLETED', re: /\byour installation (was|is|has been) (completed|finished|done)\b/i, label: '"your installation was/is completed"' },
];

const findings = [];
const seen = new Set();
function add(level, rule, location, detail) {
  const d = String(detail).replace(/\s+/g, ' ').trim();
  const loc = String(location).replace(/\s+/g, ' ').trim();
  const key = level + '|' + rule + '|' + loc + '|' + d;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ level, rule, location: loc, detail: d, hard: level === 'FAIL' && /^P-CLAIM/.test(rule) });
}
function norm(s) {
  return s.toLowerCase().replace(/[₦%]/g, '').replace(/-/g, ' ').replace(/[^a-z0-9. ]/g, ' ').replace(/\s+/g, ' ').trim();
}

// ---------- minimal HTML parsing (tag stack; text + structure) ----------
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
function attrValue(attrs, name) {
  const re = new RegExp(`(?:^|[^\\w-])${name}\\s*=\\s*"([^"]*)"|(?:^|[^\\w-])${name}\\s*=\\s*'([^']*)'`);
  const m = attrs.match(re);
  return m ? (m[1] || m[2] || '') : '';
}
function parseHtml(content) {
  const root = { tag: 'root', attrs: '', children: [], parent: null, text: '' };
  const stack = [root];
  let skip = 0; // inside <head>/<script>/<style>
  const re = /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<![^>]*>|<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    if (m[3] !== undefined) {
      if (skip === 0) stack[stack.length - 1].text += ' ' + m[3];
      continue;
    }
    if (m[0].startsWith('<!--')) continue;
    const tag = (m[1] || '').toLowerCase();
    if (!tag) continue;
    const closing = m[0][1] === '/';
    const attrs = m[2] || '';
    if (!closing && (tag === 'head' || tag === 'script' || tag === 'style')) { skip++; continue; }
    if (closing && (tag === 'head' || tag === 'script' || tag === 'style')) { skip = Math.max(0, skip - 1); continue; }
    if (skip > 0) continue;
    if (closing) {
      for (let k = stack.length - 1; k >= 1; k--) {
        if (stack[k].tag === tag) { stack.length = k; break; }
      }
      continue;
    }
    const el = { tag, attrs, children: [], parent: stack[stack.length - 1], text: '' };
    stack[stack.length - 1].children.push(el);
    if (!VOID.has(tag) && !/\/\s*$/.test(attrs)) stack.push(el);
  }
  return root;
}
function classTokens(el) {
  return attrValue(el.attrs, 'class').split(/\s+/).filter(Boolean);
}
function descendants(el, out = []) {
  for (const c of el.children) { out.push(c); descendants(c, out); }
  return out;
}
function ownText(el) {
  let t = el.text || '';
  for (const c of el.children) t += ' ' + ownText(c);
  return t.replace(/\s+/g, ' ').trim();
}
function findFirst(root, pred) {
  const all = descendants(root);
  return all.find(pred) || null;
}
function isSectionLike(el, token) {
  const toks = classTokens(el).map((t) => t.toLowerCase());
  const id = attrValue(el.attrs, 'id').toLowerCase();
  if (toks.includes(token) || id === token) return true;
  const label = (attrValue(el.attrs, 'aria-label') + ' ' + attrValue(el.attrs, 'aria-labelledby')).toLowerCase();
  if (token === 'faq' && (label.includes('faq') || label.includes('frequently asked'))) return true;
  // Heading fallback: a bare <section> whose first heading names the
  // section ("The offer", "Questions and answers"). The heading must be
  // a direct-ish label, not body copy: only h1-h3 descendants count.
  const heading = descendants(el).find((d) => /^h[123]$/.test(d.tag));
  if (heading) {
    const ht = norm(ownText(heading));
    if (token === 'offer' && /\boffer\b/.test(ht)) return true;
    if (token === 'faq' && (/\bfaq\b/.test(ht) || ht.includes('frequently asked') || /\bquestions\b/.test(ht))) return true;
  }
  return false;
}

// ---------- checks ----------
function checkFile(file, facts) {
  const loc = file;
  let content;
  try {
    content = readFileSync(file, 'utf8');
  } catch {
    add('CANNOT-CHECK', 'P-NOFILE', loc, 'input file is unreadable');
    return;
  }
  const root = parseHtml(content);
  const all = descendants(root);
  const hero = findFirst(root, (el) => classTokens(el).map((t) => t.toLowerCase()).includes('hero') || attrValue(el.attrs, 'id').toLowerCase() === 'hero')
    || findFirst(root, (el) => el.tag === 'header')
    || findFirst(root, (el) => el.tag === 'section');
  const offer = findFirst(root, (el) => isSectionLike(el, 'offer'));
  const faq = findFirst(root, (el) => isSectionLike(el, 'faq'));
  // Mode gate: a persuade page is recognised by its offer or FAQ. A page
  // with neither (e.g. an Operate-mode dashboard, whose first <section>
  // is not a hero) is CANNOT-CHECK P-NOT-PERSUADE - "not applicable",
  // not a failure. When either marker is present, all four checks run
  // and a missing hero/offer/FAQ is a FAIL, not a skip.
  // v3.0.0: reported as conversion (persuade.mjs, filename kept for
  // fixture and command stability). Applies when a page declares an
  // offer, hero or FAQ surface, in any posture. Absence of that surface
  // is NOT-APPLICABLE. Never punish a dashboard for not being a landing
  // page, and never let that absence stop delivery.
  const heroDeclared = findFirst(root, (el) => classTokens(el).map((t) => t.toLowerCase()).includes('hero') || attrValue(el.attrs, 'id').toLowerCase() === 'hero');
  if (!offer && !faq && !heroDeclared) {
    add('NOT-APPLICABLE', 'P-NOT-APPLICABLE', loc, 'no offer, hero or FAQ surface declared, conversion checks do not apply to this page');
    return;
  }

  // P-HERO-VISUAL
  if (hero) {
    const scope = [hero, ...descendants(hero)];
    const visualTag = scope.find((el) => ['img', 'svg', 'video', 'canvas'].includes(el.tag));
    const roleImg = scope.find((el) => /\brole\s*=\s*["']img["']/.test(el.attrs));
    const inlineBg = scope.find((el) => /background-image\s*:\s*url\(/i.test(attrValue(el.attrs, 'style')));
    let cssBg = null;
    if (!visualTag && !roleImg && !inlineBg) {
      // <style> rules with background-image:url( whose selector names a
      // class/id present on a hero descendant.
      const styles = [...content.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
      const heroClasses = new Set(scope.flatMap((el) => classTokens(el)));
      const heroIds = new Set(scope.map((el) => attrValue(el.attrs, 'id')).filter(Boolean));
      for (const m of styles.matchAll(/([^{}]+)\{[^}]*background-image\s*:\s*url\(/gi)) {
        const sel = m[1];
        const classes = [...sel.matchAll(/\.([\w-]+)/g)].map((x) => x[1]);
        const ids = [...sel.matchAll(/#([\w-]+)/g)].map((x) => x[1]);
        if (classes.some((c) => heroClasses.has(c)) || ids.some((i) => heroIds.has(i))) { cssBg = sel.trim(); break; }
      }
    }
    if (visualTag) add('PASS', 'P-HERO-VISUAL', loc, `hero visual: <${visualTag.tag}>`);
    else if (roleImg) add('PASS', 'P-HERO-VISUAL', loc, 'hero visual: element with role="img" (CSS-composed visual)');
    else if (inlineBg) add('PASS', 'P-HERO-VISUAL', loc, 'hero visual: background-image on a hero element');
    else if (cssBg) add('PASS', 'P-HERO-VISUAL', loc, `hero visual: background-image via stylesheet (${cssBg})`);
    else add('FAIL', 'P-HERO-VISUAL', loc, 'hero has no non-text visual element (no img/svg/video/canvas, role="img", or background-image)');
  } else {
    add('FAIL', 'P-HERO-VISUAL', loc, 'no hero element found');
  }

  // P-OFFER-CTA
  if (offer) {
    const scope = descendants(offer);
    const ctas = scope.filter((el) => el.tag === 'a' || el.tag === 'button');
    if (ctas.length === 0) {
      add('FAIL', 'P-NO-CTA', loc, 'offer has no call to action (no link or button)');
    } else {
      const offerId = attrValue(offer.attrs, 'id');
      for (const cta of ctas) {
        const href = cta.tag === 'a' ? attrValue(cta.attrs, 'href') : '';
        const label = ownText(cta).slice(0, 40) || cta.tag;
        if (cta.tag === 'button') {
          add('WARN', 'P-BUTTON-CTA', loc, `offer CTA is a <button> ("${label}") - no verifiable target`);
        } else if (!href) {
          add('WARN', 'P-BUTTON-CTA', loc, `offer CTA "${label}" has no href - no verifiable target`);
        } else if (/^#/.test(href)) {
          const frag = href.slice(1);
          if (offerId && frag === offerId) {
            add('FAIL', 'P-SELF-LINK', loc, `offer CTA "${label}" links to #${frag} - the offer section itself, not a booking action`);
          } else {
            add('WARN', 'P-FRAGMENT-CTA', loc, `offer CTA "${label}" links to same-page #${frag || '(empty)'} - no booking action`);
          }
        } else {
          add('PASS', 'P-OFFER-CTA', loc, `offer CTA "${label}" targets ${href}`);
        }
      }
    }
  } else {
    add('FAIL', 'P-NO-CTA', loc, 'no offer section found');
  }

  // P-FAQ-COVERAGE
  if (faq) {
    const faqText = norm(ownText(faq));
    for (const fact of facts) {
      const missing = fact.terms.filter((t) => !faqText.includes(norm(t)));
      if (missing.length > 0) {
        add('FAIL', 'P-FAQ-MISSING', loc, `FAQ does not cover fact "${fact.label}" (missing: ${missing.join(', ')})`);
      }
    }
    if (!findings.some((f) => f.rule === 'P-FAQ-MISSING' && f.location === loc)) {
      add('PASS', 'P-FAQ-COVERAGE', loc, `FAQ covers all ${facts.length} brief facts`);
    }
  } else {
    add('FAIL', 'P-NO-FAQ', loc, 'no FAQ section found');
  }

  // P-CLAIM-*: past-tense completion claims, unless the brief states them.
  const visible = ownText(root);
  // Exemption is EXACT equality only: a sentence that IS a verbatim brief
  // fact is not a claim. A sentence that merely CONTAINS a fact phrase
  // while adding a completion claim around it ("Your installation joins
  // the 128 active installs") is still flagged - the earlier substring
  // exemption let exactly that invention through.
  const factTexts = facts.map((f) => norm(f.text || f.label)).filter(Boolean);
  const sentences = visible.split(/(?<=[.?!])\s+|\n+/);
  for (const s of sentences) {
    const ns = norm(s).replace(/[.?!]+$/, '');
    if (!ns) continue;
    if (factTexts.some((ft) => ft && ns === ft)) continue; // the sentence IS a brief fact
    for (const p of CLAIM_PATTERNS) {
      if (p.re.test(s)) {
        add('FAIL', p.rule, loc, `invented completion claim ${p.label} in "${s.trim().slice(0, 100)}"`);
      }
    }
  }
}

function main() {
  const argv = process.argv.slice(2);
  const json = argv.includes('--json');
  let facts = [];
  const fi = argv.indexOf('--facts');
  if (fi !== -1 && argv[fi + 1]) {
    try {
      const data = JSON.parse(readFileSync(argv[fi + 1], 'utf8'));
      const list = Array.isArray(data) ? data : data.facts || [];
      facts = list.map((f) => (typeof f === 'string'
        ? { label: f, terms: [f], text: f }
        : { label: f.label || f.terms?.join(' ') || '', terms: (f.terms || []).map(String), text: f.text || '' }));
    } catch (e) {
      add('CANNOT-CHECK', 'P-NOFILE', argv[fi + 1], 'facts file unreadable: ' + e.message);
      return finish(json);
    }
  }
  const inputs = argv.filter((a, i) => a !== '--json' && a !== '--facts' && (fi === -1 || i !== fi + 1));
  const files = [];
  for (const f of inputs) {
    if (existsSync(f)) files.push(f);
    else add('CANNOT-CHECK', 'P-NOFILE', f, 'input file not found');
  }
  if (files.length === 0) {
    add('CANNOT-CHECK', 'P-NOFILE', '-', 'no input files found');
    return finish(json);
  }
  for (const file of files) checkFile(file, facts);
  finish(json);
}

function finish(json) {
  let result = 'PASS';
  if (findings.some((f) => f.level === 'FAIL')) result = 'FAIL';
  else if (findings.some((f) => f.level === 'CANNOT-CHECK')) result = 'CANNOT-CHECK';
  else if (findings.length > 0 && findings.every((f) => f.level === 'NOT-APPLICABLE')) result = 'NOT-APPLICABLE';
  if (json) {
    console.log(JSON.stringify({ checker: CHECKER, result, findings }, null, 2));
  } else {
    console.log('CHECK ' + CHECKER);
    for (const f of findings) console.log(`${f.level} ${f.rule} ${f.location} ${f.detail}`);
    console.log('RESULT: ' + result);
  }
  process.exit(result === 'FAIL' ? 1 : result === 'CANNOT-CHECK' ? 2 : 0); // NOT-APPLICABLE exits 0
}

main();
