# Gate-run inputs for the two shipped examples

Run: `node scripts/gate.mjs tests/fixtures/examples/` (from the scripts-build tree).

- `tokens.css` — derived ONLY from the token values stated in
  `examples/ops-dashboard.md` (dark ink ramp, amber #FFB800, telemetry/KPI sizes,
  150ms flash, 300ms expand). No font-family names are stated there, so none are
  declared.
- `landing-tokens.css` — derived ONLY from the token values stated in
  `examples/landing-dashboard.md` (hero clamp, card-loop timing, hover lift,
  photo zoom). No palette is stated there, so no colours are declared.

Expected outcome (`expected.json`): gate exit 1, `GATE: OPEN`, because contrast
is CANNOT-CHECK on both files — the examples state values, they are not rendered
pages, so no text/background pairs exist. Contrast must NEVER come out PASS here.
Other checkers report CANNOT-CHECK too (no HTML, no DOM dump, no screenshots in
this directory); tokens/slop/motion/consistency/scroll pass on the values as stated
(scroll passes: the token files declare no pinned scene, scrub, or parallax).
