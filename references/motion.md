# Motion — Design Taste by ArchibongHQ

## The ten standards

Every animation in a deliverable is measured against these. A violation is a finding.

1. **Justified motion.** Every animation answers "why does this animate?" — feedback, state indication, spatial consistency, explanation, or preventing a jarring change. "It looks cool" on a frequently-seen element is a block.
2. **Frequency-appropriate.** Keyboard-initiated and 100+/day actions get no animation. Tens/day gets reduced motion. Occasional gets standard. Rare/first-time may delight.
3. **Responsive easing.** Entering/exiting elements use `ease-out` or a strong custom curve. `ease-in` on UI is a block. Built-in CSS easings are too weak; expect custom cubic-beziers.
4. **Sub-300ms UI.** UI animations stay under 300ms. Modals, drawers, sheets and toasts are the documented exceptions; anything else slower needs justification.
5. **Origin and physical correctness.** Popovers/dropdowns/tooltips scale from their trigger (`transform-origin`), not centre. Never animate from `scale(0)` — start from `scale(0.9–0.97)` + opacity. (Modals stay centred.)
6. **Interruptibility.** Rapidly-triggered or gesture-driven motion must be interruptible — transitions or springs that retarget from current state, not keyframes that restart from zero.
7. **GPU-only properties.** `transform` and `opacity`; `clip-path` and measured accordion height are the documented exceptions. Animating `width`/`height`/`margin`/`padding`/`top`/`left` is a performance finding.
8. **Accessibility.** `prefers-reduced-motion` is honoured — gentler, not zero: keep opacity/colour, drop movement. Hover animations sit behind `@media (hover: hover) and (pointer: fine)`.
9. **Asymmetric enter/exit.** Deliberate actions (a press, a hold, a destructive confirm) animate slower; system responses snap. Symmetric timing on a press-and-release is a finding.
10. **Cohesion.** Motion matches the component's personality and the rest of the product. When unsure whether motion feels right, the strongest move is often to delete it.

## Curves (use these — never invent one)

| Use | Curve |
|---|---|
| General ease-out | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Strong UI ease-out | `cubic-bezier(0.23, 1, 0.32, 1)` |
| On-screen movement (ease-in-out) | `cubic-bezier(0.77, 0, 0.175, 1)` |
| Drawer / sheet | `cubic-bezier(0.32, 0.72, 0, 1)` |

Entering or exiting: `ease-out`. Moving/morphing on screen: `ease-in-out`. Hover / colour change: `ease`. Never `ease-in` on UI — it delays the exact moment the user is watching.

## Durations

| Element | Duration |
|---|---|
| Button press feedback | 100–160ms |
| Hover, press, toggles | 100–180ms |
| Tooltips, small popovers | 125–200ms |
| Menus, popovers | 160–220ms |
| Dropdowns, selects | 150–250ms |
| Transitions (general) | 140–240ms |
| Modals, drawers, sheets | 200–500ms |
| Entrances, sheets, layout changes | 300–500ms |
| Value-change flash | 150ms |
| Card loops (Persuade) | 2.5–4s |
| Stagger between items | 30–80ms, max 6 items |

Enter: fade + rise 6–12px. Press scale: 0.97–0.98. At most one entrance on load.

## Frame budget

60fps is what the brain reads as fluid: 16.7ms per frame. On a 120Hz screen it is 8ms — design against the smaller number. A layout recalculation on a complex page can take over 100ms: a dozen missed frames. CSS for predetermined motion (transform/opacity run on the compositor); JS only for dynamic and interruptible motion. If a cheaper property produces the same visual, use it. Name the cause before changing code — "added `will-change`, seems smoother" is not a diagnosis.

## Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; scroll-behavior: auto !important; }
}
```

Movement stops; opacity/colour changes may stay; nothing stays hidden. Every hero enters once on load, and under reduced motion everything rests.

## Banned

Looping motion with no reason (`animate-pulse`/`animate-ping` on things that are not live, shimmer on headings, breathing glows, floating elements, parallax) · `transition-all` · bouncy springs · `hover:scale` on cards · anything moving more than a few pixels on hover · scroll-jacking · parallax on text · fade-in on every section · scroll-linked motion on Operate/Read surfaces · anything moving past 5s without a pause button · random blinking.
