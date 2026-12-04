# Checklist — Design Taste by ArchibongHQ

Run in a real browser at 1440 / 1024 / 768 / 390, plus a 320 overflow walk. A fail is reported, never hidden. A fail judged false is waived in writing with its reason — never fixed by gaming the check.

## 1. Contrast — measured, not targeted
- [ ] Text/background pairs measured at WCAG AA (4.5:1 body, 3:1 large)
- [ ] Accent with text on it reaches 4.5:1 (darken it or use dark text if not)
- [ ] Muted text stays near 4.5:1 on its surface; body text uses primary/secondary only

## 2. Performance budget
- [ ] First paint <1s on the reference box
- [ ] Static board ≤~350 KB, zero external requests on load (share links behind taps only)
- [ ] No WebGL on Operate surfaces; at most 4 live contexts on Persuade
- [ ] No FAIL rows on image weight, contexts, layout shift

## 3. Mobile check
- [ ] 390×844 renders clean; one column at 390, buttons full width, full-screen menu
- [ ] Tap targets ≥44px tall, ≥8px apart; nothing past the screen at 320; nothing overlapping
- [ ] First screen ends whole or on a clear bleed; splits stack text first

## 4. Copy-code check (boards)
- [ ] Every delivered code present; copy button works (clipboard + fallback, "Copied ✓" 1.8s)
- [ ] Orphaned/superseded codes appear only in the footer audit note, never on a slip card
- [ ] Booked legs/odds printed as truth; intended as context; BOOKED SHORT flagged

## 5. Motion check
- [ ] Transform/opacity only (clip-path, accordion height excepted); no `transition: all`
- [ ] Durations inside the motion tables; UI under 300ms except modals/drawers/sheets/toasts
- [ ] At most one entrance on load; reduced motion kills movement and nothing stays hidden

## 6. Copy check
- [ ] No hype words, no unverified claims, no invented facts/figures/reviews
- [ ] Assumed facts marked; every link lands; headings name things; buttons verb + object

## 7. Visual check
- [ ] Rendered at desktop + 390 and looked at; fix what one look shows before looking again
- [ ] Every visual draws at 1440/1024/768/390; no caption under any image; no placeholder or sample note
- [ ] Equal edges; one system (one button pair, one card style, one radius scale, one link look)

## 8. Template check
- [ ] If you swapped the product name for another product's, would the screen still fit? If yes, push the direction harder in the copy, the visual and the signature detail
- [ ] One bright element per screen; quiet chrome; one accent; no hue gradients, glows or colour blobs; no emoji in the interface
