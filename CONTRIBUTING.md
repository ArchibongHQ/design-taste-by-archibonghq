# Contributing

Thanks for helping improve Design Taste.

## Reporting a problem

Open an issue naming:

- the posture named for the job, if any (Persuade, Operate, Read or Experience describe posture only, never permission),
- the page or fixture involved,
- the checker and rule that fired, or the rule you expected to fire,
- what you expected instead, and why.

Checker false positives and false negatives are both valuable. A false fail is fixed with a better checker or a written waiver rule, never by quietly weakening a checker.

## Proposing a change

- Rules change with their why stated in plain words in the pull request.
- A rule that can be measured ships with its checker and pass/fail fixtures under `tests/fixtures/`.
- Keep commits small and descriptive; one logical change per commit.
- Do not weaken a checker or delete a fixture to make a run pass. A checker change ships with pass and fail fixtures, test-first where behaviour changes. Waivers name checker, rule, location, reason, decider, date and what would close them.

Maintained by Peter Archibong (ArchibongHQ).
