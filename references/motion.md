# Motion — Design Taste by ArchibongHQ

## The ten standards

Every animation in a deliverable is measured against these. A violation is a finding.

1. **Justified motion.** Every animation answers "why does this animate?" — feedback, state indication, spatial consistency, explanation, or preventing a jarring change. "It looks cool" on a frequently-seen element is a block.
2. **Frequency-appropriate.** Keyboard-initiated and 100+/day actions get no animation. Tens/day gets reduced motion. Occasional gets standard. Rare/first-time may delight.
3. **Responsive easing.** Entering/exiting elements use `ease-out` or a strong custom curve. `ease-in` on UI is a block. Built-in CSS easings are too weak; expect custom cubic-beziers.
4. **Sub-300ms UI.** UI animations stay under 300ms. Modals, drawers, sheets and toasts are the documented exceptions; anything else slower needs justification.
5. **Origin and physical correctness.** Popovers/dropdowns/tooltips scale from their trigger (`transform-origin`), not centre. Never animate from `scale(0)` — start from `scale(0.9–0.97)` + opacity. (Modals stay centred.)
6. **Interruptibility.** Rapidly-triggered or gesture-driven motion must be interruptible — transitions or springs that retarget from current state, not keyframes that restart from zero.
7. **GPU-only properties.** `transform` and `opacity`; `clip-path` and measured accordion height are the documented exceptions. Colour transitions (`color`, `background-color`, `border-color`, `outline-color`, `fill`, `stroke`) are allowed for hover/colour changes with `ease` (v2.0.0 — audit §12.4 resolved the old contradiction in favour of the curve table). Animating `width`/`height`/`margin`/`padding`/`top`/`left` is a performance finding. `will-change` is a last step, temporary and surgical — never a standing declaration.
8. **Accessibility.** `prefers-reduced-motion` is honoured — gentler, not zero: keep opacity/colour, drop movement. Hover animations sit behind `@media (hover: hover) and (pointer: fine)`. On Persuade pages reduced motion is a full alternative (final frame as a still, one frame downloaded, extra scroll height removed, never scrub — SKILL.md §7b), not a tweak.
9. **Asymmetric enter/exit.** Deliberate actions (a press, a hold, a destructive confirm) animate slower; system responses snap. Symmetric timing on a press-and-release is a finding.
10. **Cohesion.** Motion matches the component's personality and the rest of the product. When unsure whether motion feels right, the strongest move is often to delete it.

## Curves (use these — never invent one)

| Use | Curve |
|---|---|
| General ease-out | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Strong UI ease-out | `cubic-bezier(0.23, 1, 0.32, 1)` |
| On-screen movement (ease-in-out) | `cubic-bezier(0.77, 0, 0.175, 1)` |
| Drawer / sheet | `cubic-bezier(0.32, 0.72, 0, 1)` |
| TasteSkill UI curve | `cubic-bezier(0.2, 0.8, 0.2, 1)` (v2.0.0 — audit §3: TasteSkill's own UI curve used to fail M-CURVE) |

Entering or exiting: `ease-out`. Moving/morphing on screen: `ease-in-out`. Hover / colour change: `ease`. Never `ease-in` on UI — it delays the exact moment the user is watching.

## Durations

| Element | Duration |
|---|---|
| Button press feedback | 100–180ms |
| Hover, press, toggles | 100–180ms |
| Tooltips, small popovers | 125–200ms |
| Menus, popovers | 125–220ms |
| Dropdowns, selects | 150–250ms |
| Transitions (general) | 140–240ms |
| Modals, drawers, sheets | 200–500ms |
| Entrances, sheets, layout changes | 200–500ms |
| Value-change flash | 150ms |
| Card loops (Persuade) | 2.5–4s |
| Stagger between items | 30–80ms, max 6 items, total under ~480ms |

These are the single source of truth (v2.0.0 — audit §12.2: v1's SKILL §7, this file, and `motion.mjs` disagreed on menus, entrances, and button press; the checker enforces these numbers). Never stagger on high-frequency or keyboard UI. Never a uniform stagger — vary the treatment as well as the delay. Exits are simultaneous, shorter, simpler — never reverse-staggered.

Enter: fade + rise 6–12px. Press scale: 0.97–0.98. At most one entrance on load.

## Frame budget

60fps is what the brain reads as fluid: 16.7ms per frame. On a 120Hz screen it is 8ms — design against the smaller number. A layout recalculation on a complex page can take over 100ms: a dozen missed frames. CSS for predetermined motion (transform/opacity run on the compositor); JS only for dynamic and interruptible motion. If a cheaper property produces the same visual, use it. Name the cause before changing code — "added `will-change`, seems smoother" is not a diagnosis.

## Reduced motion

Gentler, not zero. Kill movement, keep opacity/colour — do NOT ship the old global kill below; it kills the opacity/colour changes this section keeps, and it is exactly what Impeccable's audit flags (v2.0.0 — audit §12.1).

```css
/* WRONG — do not ship this: */
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; scroll-behavior: auto !important; }
}

/* RIGHT — target movement only, keep opacity/colour: */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .reveal { opacity: 1 !important; transform: none !important; }
  .scene { height: auto !important; }
  .scene canvas { position: static !important; }
}
```

Movement stops; opacity/colour changes may stay; nothing stays hidden. Every hero enters once on load, and under reduced motion everything rests. On Persuade pages the scrub sequence shows its final frame as a still (see SKILL.md §7b and `scroll.mjs` SC-REDUCED).

## Banned

Looping motion with no reason (`animate-pulse`/`animate-ping` on things that are not live, shimmer on headings, breathing glows, floating elements, parallax) · `transition-all` · bouncy springs in CSS (overshoot beziers — `slop.mjs` S-SPRING) · `hover:scale` on cards · anything moving more than a few pixels on hover · scroll-jacking · parallax on text · fade-in on every section · scroll-linked motion on Operate/Read surfaces · anything moving past 5s without a pause button · random blinking.

Configured springs are allowed for gesture-driven motion (drag, sheet dismissal, momentum) — seeded with release velocity, damping ~1.0 / response 0.3–0.4, bounce 0 by default and 0.2 only after a flick (v2.0.0 — audit §7a: v1 banned the mechanism Emil/Apple prescribe for gestures). The CSS overshoot-bezier ban is about bouncy UI springs, not gesture physics; the two are different mechanisms and this skill now says so.

## Scroll-driven motion (Persuade / Experience)

The full rules live in SKILL.md §7b. The statically checkable ones, enforced by `scripts/scroll.mjs`:

- Pinned scene: tall parent 150–400vh + sticky 100vh stage (SC-SCENE).
- Scrub: canvas image sequence, 100–200 WebP frames, declared with `data-frames` / `data-format` / `data-travel-vh` / `data-still` (SC-SCRUB, SC-TRAVEL, SC-REDUCED). Never a scrubbed MP4.
- Scrub smoothing: damped catch-up 0.5s (`data-scrub="0.5"`); undamped 1:1 only for frame sequences (SC-SMOOTH).
- Parallax rates: bg 0.3–0.5×, mid 0.6–0.8×, fg 1.0×, transform-only, never on text (SC-PARALLAX).
- Reveals: ≤300ms, opacity + translateY(≤24px) only (M-REVEAL, in `motion.mjs`).
- Theme morph: at most one per page, at a section boundary (SC-THEME). Peak moments: at most two per page (SC-PEAK).

On Operate/Read surfaces all of the above is banned — see SKILL.md §7c and the Operate allowlist in §0.
