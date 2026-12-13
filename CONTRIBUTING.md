# Contributing

Thanks for helping improve Design Taste.

## Reporting a problem

Open an issue naming:

- the mode (Persuade, Operate, Read or Experience),
- the page or fixture involved,
- the checker and rule that fired, or the rule you expected to fire,
- what you expected instead, and why.

Checker false positives and false negatives are both valuable. A false fail is fixed with a better checker or a written waiver rule — never by quietly weakening the gate.

## Proposing a change

- Rules change with their why stated in plain words in the pull request.
- A rule that can be measured ships with its checker and pass/fail fixtures under `tests/fixtures/`.
- Keep commits small and descriptive; one logical change per commit.
- Do not weaken a checker or delete a fixture to make a run pass.

Maintained by Peter Archibong (ArchibongHQ).
