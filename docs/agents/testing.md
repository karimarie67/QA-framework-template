# Testing and proof of work

The commands that check this repo, the evidence a result needs, and what
`PASS`, `FAIL`, `BLOCKED` and `SKIPPED` mean. Read it when planning acceptance
criteria, fixtures, or verification.

The tests run locally and in CI, against the Engagement's site and any
staging copy it has (the brief's Environments).

## Commands

| Check | Command | Coverage | When | Status |
|---|---|---|---|---|
| test | `npm run test` | Full Playwright suite under tests/ | Before PR and after implementation | inferred |
| unit | `npm run test:unit` | Unit tests for Site config (config-helper, selectors), the git hooks (`scripts/hooks-self-test.sh`, which needs gitleaks), the permission rules, the README check, coverage map, dashboard generator, board/label setup, and import-test-cases scripts | On every push/PR to main/develop, as part of the automatic gate | verified |
| template-check | `npm run test:template-check` | Structural smoke check that the template's config/spec files are intact | On every push/PR to main/develop, as part of the automatic gate | verified |
| smoke | `npm run test:smoke` | Critical-path validation (tests tagged `@smoke`), desktop and phone (`staging`, `staging-mobile`) | Manual dispatch only, pending real Site config (playwright.config.js's placeholder baseURLs) | inferred |
| regression | `npm run test:regression` | Tests tagged `@regression`: error-handling, forms (read-only), and accessibility suites, desktop and phone (`staging`, `staging-mobile`), and the logged-in spec after the login (`staging-auth`, `staging-auth-mobile`; it skips with no `siteConfig.auth`) | Manual dispatch only, pending real Site config (playwright.config.js's placeholder baseURLs) | inferred |
| links | `npm run test:links` | Link-checker suite | Manual dispatch only (`links` or `all`), and locally | inferred |
| skeleton | `npm run test:skeleton` | The skeleton specs, the API tests, and the login with the logged-in spec, against the committed fixture site (`tests/fixtures/site/`), desktop and phone | On every push/PR to main/develop (`skeleton-self-test` job), and locally | verified |
| lint | `npm run lint` | ESLint over the template's JavaScript (outside `examples/`): recommended rules, and the Playwright plugin's for the specs; fails on any error or warning | On every push/PR to main/develop (`lint` job), and before a PR | verified |

Status: `verified` has been run and passed here; `inferred` is named by the
config but hasn't been run yet; `unavailable` is an explicit gap.

## Evidence

- **Evidence lives in `test-results/`, committed** on the branch, one folder
  per test case or step (e.g. `test-results/TC_A11Y_001/`). Earlier steps'
  folders stay: issues link to them at a commit. A PR or issue links the
  committed file; it never describes a local file as "attached".
- **Playwright's own output is not evidence.** `playwright-output/`,
  `playwright-report/` and the root `test-results.json` are git-ignored, and
  the first is emptied on every run. Copy anything you cite into
  `test-results/` first.
- **Screenshots by default** for what a browser shows. Video only when
  motion, timing, or a sequence of steps matters and a still can't show it.
- **No evidence from logged-in runs that could show someone's data.** Strip
  tokens, cookies and personal data from anything kept.
- **A check that couldn't run** records the command tried and its raw error.

## Verdicts

- **`PASS`:** the evidence shows the criterion holds.
- **`FAIL`:** the site does something other than what the criterion says.
- **`BLOCKED`:** it couldn't be observed or exercised.
- **`SKIPPED`:** only with an approved reason, and the command tried.

`BLOCKED`, `SKIPPED`, or "it should work" are never `PASS`.

## Good habits

- Prove each test can fail before trusting it
  (`.claude/skills/new-engagement/shared-rules.md`).
- Give each real integration (the site, the login) at least one criterion
  checked against the real thing.
- Name the test accounts, data, and clean-up a check relies on.
- A check that needs a human step names the step, who does it, and what to
  look for afterwards.
