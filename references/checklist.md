# Checklist — Design Taste by ArchibongHQ

Run in a real browser at 1440 / 1024 / 768 / 390, plus a 320 overflow walk. A fail is reported, never hidden. A fail judged false is waived in writing with its reason — never fixed by gaming the check.

## 1. Contrast — measured, not targeted
- [ ] Text/background pairs measured at WCAG AA (4.5:1 body, 3:1 large)
- [ ] Accent with text on it reaches 4.5:1 (darken it or use dark text if not)
- [ ] Muted text stays near 4.5:1 on its surface; body text uses primary/secondary only

## 2. Performance budget
- [ ] First paint <1s on the reference box (measured in a real browser — never claimed from the static check)
- [ ] Static page ≤~350 KB, zero external requests on load (share links behind taps only)
- [ ] No WebGL on Operate surfaces; at most 4 live contexts on Persuade
- [ ] No FAIL rows on image weight (hero ≤400 KB, other images ≤250 KB), font budget (≤6 files / ≤320 KB), contexts (≤4 live on Persuade, none on Operate); layout shift measured in a real browser (CLS ≤0.25) and recorded, not claimed from the static check

## 3. Mobile check
- [ ] 390×844 renders clean; one column at 390, buttons full width, full-screen menu
- [ ] Tap targets ≥44px tall, ≥8px apart; nothing past the screen at 320; nothing overlapping
- [ ] First screen ends whole or on a clear bleed; splits stack text first

## 4. Motion check
- [ ] Transform/opacity only (clip-path, accordion height excepted); no `transition: all`
- [ ] Durations inside the motion tables; UI under 300ms except modals/drawers/sheets/toasts
- [ ] At most one entrance on load; reduced motion is gentler, not zero (movement stops, opacity/colour stay, nothing stays hidden) — never the global `* { transition: none !important }` kill
- [ ] Persuade: pinned scenes 150–400vh + sticky 100vh stage; scrub is a canvas sequence (100–200 WebP frames, travel ≥2vh, smoothing 0.5s); parallax bg 0.3–0.5× / mid 0.6–0.8× / fg 1.0×, transform-only, never on text; reveals ≤300ms; at most 2 peak moments; at most 1 theme morph; reduced-motion still alternative present
- [ ] Operate/Read: no scroll-linked motion of any kind — only the §0 allowlist (150ms flash, instant state changes ≤150ms, skeleton)

## 5. Copy check
- [ ] No hype words, no unverified claims, no invented facts/figures/reviews
- [ ] Assumed facts marked; every link lands; headings name things; buttons verb + object

## 6. Visual check
- [ ] Rendered at desktop + 390 and looked at; fix what one look shows before looking again
- [ ] Every visual draws at 1440/1024/768/390 — a blank canvas at the right width is a human FAIL, not a script pass; no caption under any image; no placeholder or sample note; no kicker/eyebrow above any heading
- [ ] Equal edges; one system (one button pair, one card style, one radius scale, one link look)

## 7b. Accessibility + metadata (cross-gate — run on every page)
- [ ] Every control named (icon-only buttons have aria-label); every input labelled; heading order never skips; one h1; skip link present; `lang` set; images have alt; no tabindex above 0
- [ ] Title + lang present; description, canonical, OG/Twitter card, favicon, theme-color present or knowingly waived

## 7. Template check
- [ ] If you swapped the product name for another product's, would the screen still fit? If yes, push the direction harder in the copy, the visual and the signature detail
- [ ] One bright element per screen; quiet chrome; one accent; no hue gradients, glows or colour blobs; no emoji in the interface
