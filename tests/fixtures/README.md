# Test fixtures — how each case is invoked

Every case directory holds its input file(s) plus `expected.json`:
`{"exit": 0|1|2, "contains": ["<substring that must appear in stdout>", ...]}`.

- contrast / tokens / motion / consistency: `node scripts/<name>.mjs <case>/style.css`
- copy-lint / slop: `node scripts/<name>.mjs <case>/index.html` (or `notes.txt` / `style.css` where named)
- perf: `node scripts/perf.mjs <case>/index.html` (run with cwd in the case dir so
  relative asset paths resolve)
- mobile: `node scripts/mobile.mjs <case>/dom.json` (except `cannot/missing-file`,
  invoked with the absent path `does-not-exist.json` — see its `notes.txt`)
- visual: `node scripts/visual.mjs <case>/` (the case dir itself is the screenshot dir)
- gate / check: `node scripts/<name>.mjs <case>/target/` (gate `waivers/done-target`
  adds `--waivers <case>/waivers.json`)
- examples: `node scripts/gate.mjs tests/fixtures/examples/` — see its README.md

All fixture copy is invented generic product copy for fictional products.
No reference script file and no REA dump was opened while writing these fixtures.

## Binary fixtures — stored as text, materialized per case

The tree stays UTF-8-only (the snapshot-push route rejects binary contents
and symlinks), so no binary file and no symlink is committed:

- Every screenshot PNG is stored as base64 text next to where the `.png`
  belongs: `home-1440.png.b64` holds the exact bytes of `home-1440.png`
  (including deliberately corrupt ones, such as the plain-text file named
  `home-1024.png` in `visual/cannot/not-a-png/`).
- The one symlink fixture, `gate/fail/symlink/target/`, stores its link as
  `links.json` (`{"alias.css": "real.css"}`) instead of a real symlink.

`tests/run.mjs` restores each case before running it (decode every
`.png.b64` under the case directory to its `.png`, create every
`links.json` symlink) and removes exactly what it created afterwards, in
a `finally`, so the tree is clean after the run. A `.png` or symlink that
already existed before the run is never overwritten or removed, and a
post-run sweep fails the run if any materialized file is left over. Run
`node tests/run.mjs` and check `git status`-style: no `.png` and no
symlink should remain under `tests/fixtures/` afterwards. To add a new
binary fixture, drop in the `.png.b64` (base64 of the exact bytes) and
never the `.png` itself; to add a symlink fixture, add a `links.json`.

## Generated heavy fixtures

Perf cases that must weigh a heavy asset carry `generate.json`, a
declarative recipe (`{"file": "large.css", "kind": "css", "bytes": 405014}`)
instead of hundreds of kilobytes of repeated filler in the tree. The
runner writes the asset deterministically before the case (kinds: `css`,
`binary`, `html-pad`; bytes capped; target inside the case directory)
and removes it afterwards. The post-run sweep fails if a generated file
is left over.
