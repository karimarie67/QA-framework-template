# Plan: the template's own guardrails, replacing the earlier guard plugin's

Status: revision 2, after an independent review of revision 1 (2026-12-03:
1 blocker, 5 major, 7 minor; answered at the end). Approved by the human on
2026-12-03, and built on the same branch. It changes guardrail files, `.claude/settings.json`,
`CLAUDE.md`, and `.github/workflows/`.

This plan doesn't name the earlier plugin or spell out its file paths: it's
committed to the template, and its success check is that the plugin's name
appears nowhere in the repo. "The earlier guard plugin" means that plugin
throughout; the build session knows the exact paths from `git ls-files`.

## Why

The template's guard hook, git hooks, manifest, operators guide and much of
its agent guidance came from an earlier guard plugin. Every Engagement repo
created from the template inherits them. The template should carry only
guardrails it owns, built on Claude Code's own settings and open-source tools.
QA-boostorg, an Engagement made from this template, already made this
replacement (reviewed and approved there; built in its PR #1057). This plan
brings it to the template, so new Engagements start without the plugin.

Scope is the plugin's removal only. Bringing the template up to date with the
rest of QA-boostorg's generic Framework work (the network guard, staging
projects, the MailDev reader, the dashboard's serial publish) is a second
plan, later. One exception, because the human asked for it: the README is
written at kickoff from now on (below).

## What leaves, and what replaces it

| Leaves | Replaced by |
|---|---|
| The guard hook: its folder under `.claude/hooks/` (14 files), and the `hooks` block in `.claude/settings.json` that runs it | Claude Code permission rules in `.claude/settings.json` (below). No hook runs on tool calls |
| The Python git hooks in `.githooks/` (three `.py` files), their launcher script, and the three shims that call them | Three standalone bash hooks, written over the shims in place so they keep their executable bit |
| The plugin's manifest (a hidden folder at the root) and `.gitleaks.toml` | Nothing: only the old hooks read them. gitleaks' default rules apply |
| The plugin's operators guide in `docs/` | Nothing |
| `.gitignore`'s and `.gitattributes`' plugin blocks | The same entries with comments written fresh, minus the plugin's state folder. `.gitattributes` keeps LF line endings for `.githooks/**` and adds `scripts/*.sh`. `.gitignore` also gains `.env`, `.env.*` and `!.env.example`, which the template doesn't ignore today: the old guard blocked writing `.env`, the new rules only refuse reading or editing it with the file tools |
| (New) | `.github/workflows/secret-scan.yml`, `scripts/hooks-self-test.sh`, `tests/unit/hooks-self-test.test.js`, `tests/unit/settings.test.js` (below), a pinned gitleaks install in `qa-test.yml`'s unit-test job so the self-test never skips in CI, and `test-results/OWN_guardrails/` |

### The docs and skills, file by file

Only the plugin's managed sections and its mentions are replaced. Everything
else in each file stays the template's own, so nothing about QA-boostorg's
site (its network guard, staging, write specs, MailDev, accounts) comes in.

| File | What changes |
|---|---|
| `CLAUDE.md` | The managed block and the workspace framing become a "Repository framing" section and a "Guardrails" section, worded as in QA-boostorg but describing the template (its specs, no site, no staging), with the known gaps below |
| `README.md` | The feature list's guardrails line drops the plugin's name. The plugin's section becomes exactly `## Guardrails` (the heading the README check looks for), with the git-hook activation, the gitleaks install, the permission rules and the secret scan. The link to QA-jahnelgroup as "a finished Engagement" is dropped: that repo still carries the plugin |
| `docs/agents/guardrails.md` | Rewritten from QA-boostorg's, less its network-guard section. Its branch-protection paragraph covers both cases: the template is public, so GitHub Free offers branch protection and rulesets; a private Engagement on Free gets neither, so the pre-push hook is its protection. A ruleset that requires PRs on `main` would stop the dashboard job's direct push to `main`, so it needs a bypass for that job's token, or the human leaves it off |
| `docs/agents/planning.md` | The managed block becomes the template's planning rules, as in QA-boostorg's `CLAUDE.md` "How work is done here": a written plan in `docs/plans/`, an independent review by a fresh agent that sees only the plan, the files it changes and the rules, every finding answered, and the human's approval before building |
| `docs/agents/testing.md`, `tooling.md` | Only the marker comments and the plugin's mentions go. The template's own commands table and wording stay |
| `docs/agents/issue-tracker.md` | The managed block's wording is rewritten. The `## States` table keeps its shape (the header, the five state names in order) and its `Human-only states:` line, which is what `scripts/setup-project-board.js` and its test read. The `In Progress` row's mention of the plugin's phases goes |
| `.claude/skills/new-engagement/SKILL.md` | Goes: the adopt and verify passages, and "Checking an approved edit". Step 1's rename list drops the manifest and the operators guide, and gains "remove the template's `docs/plans/*`": they're the template's plans, not the Engagement's. Step 1's hand-off adds "gitleaks 8.19 or later installed" next to activating the hooks. Step 4's hand-off of the human-only state IDs to the manifest becomes informational: `In QA` and `Done` stay human-only by the ask rule on `gh project item-edit`, and by the people. Step 8's byte-for-byte carry of the plugin's README block goes (replaced by the README change below) |
| `.claude/skills/new-engagement/shared-rules.md` | The guardrail-file hand-off lists the new ask list: `CLAUDE.md`, the settings files, `.githooks/**`, `.github/workflows/**` and the self-test. So step 5's `qa-test.yml` edit is now a prompt, and auto mode may refuse it: the human makes it then. The plugin's red-team command becomes the independent review above. "The guard blocks a password in a file write" becomes "gitleaks blocks it at commit, and CI scans every push" |
| `.claude/skills/new-engagement/site-config.md`, `.claude/skills/import-test-cases/SKILL.md` | The same password sentence, reworded the same way |
| `.claude/skills/README.md` | Step 1's "rename the … framing" loses the plugin's name; the hooks line adds gitleaks |
| `docs/engagement-brief-template.md` | The Kickoff checklist's hooks line becomes "Git hooks activated (`git config core.hooksPath .githooks`) and gitleaks 8.19 or later installed" |
| `docs/qa-handbook.md`, `docs/jira.md`, `scripts/setup-project-board.js` | Their mentions reworded. `jira.md` drops "re-run the plugin's setup and choose Jira" for "edit `docs/agents/issue-tracker.md`". The setup script's step 4 comment says the printed IDs are for reference |
| `.github/workflows/secret-scan.yml` | Copied from QA-boostorg, its header pointing at `docs/agents/guardrails.md` instead of a plan |

After the change, a case-insensitive `git grep` for the plugin's name, with
lines matching `atlassian` (Jira URLs) filtered out, returns nothing. The
evidence records the count (zero), not matching lines.

## The replacement guardrails

### 1. Permission rules (`.claude/settings.json`)

QA-boostorg's rules, plus everything the template's current rules have that
QA-boostorg's lack, so no deny or ask gets narrower:

- **deny, file tools:** `Read` and `Edit` of `**/.env`, `**/.env.local`,
  `**/.env.*.local`, `**/.env.staging`, `**/.env.production`, and
  `playwright/.auth/**` (`.env.example` stays readable); `Edit(.git/**)`
  (edit only: the skill reads `.git/config` to check `hooksPath`).
- **deny, Bash:**
  - force, `+` and `--no-verify` pushes; `git commit --no-verify`, `-n`;
  - **pushes to a protected branch, kept from the template and widened:**
    `git push origin main*`, `git push -u origin main*`,
    `git push --set-upstream origin main*`, and `git push *:main*`, each
    likewise for `develop` and `master`;
  - `git -c`, `git -C`, `git config *hooksPath*` and `*hookspath*`,
    `git config *remote.*`, `*url.*`, `*credential*`; remote
    add/set-url/remove/rename;
  - `gh pr merge*`, `glab mr merge*` (kept from the template),
    `gh api *merge*`, `gh auth*`;
  - `git reset --hard*`, `git clean*`, `git checkout -- *`,
    `git checkout -f*`, `git branch -D*`, `git stash drop*`,
    `git stash clear*`; `chmod *.githooks*`, `rm *.githooks*`;
  - the template's current cloud and infrastructure list, unchanged.
- **ask:** `git restore*`, `git worktree remove*` (kept from the template),
  `gh issue close*`, `gh project item-edit*`, `gh api graphql*`,
  `gh api * -X *`, `gh api * --method *`; and edits to `CLAUDE.md`,
  `.claude/settings.json`, `.claude/settings.local.json`, `.githooks/**`,
  `.github/workflows/**`, and `scripts/hooks-self-test.sh`.
- **No `hooks` block.**

The intended differences from QA-boostorg's settings are exactly the
template's kept and widened entries above. A `diff` of the two files is
saved as evidence and must show only those.

**Known gaps, stated in `CLAUDE.md` and `guardrails.md`.** These rules are
patterns, not a parsed command or a content check:

- a shell `cat .env`, or a shell write to `.git/config` (which could reset
  `hooksPath`);
- secrets written into a file, or sent out by a command;
- a push to a protected branch, or a commit skipping hooks, phrased in a way
  no pattern catches (combined short flags such as `git commit -anm`);
- **MCP tools:** the old guard also checked MCP calls, refusing merges,
  credential changes, moves into human-only board states, writes to
  protected branches, and secret content. Permission rules can't inspect an
  MCP call's arguments. A GitHub MCP server's merge and branch-write tools
  can be denied by name when one is installed; the rest rests on the
  people and the backstops;
- `gh api` routes other than those asked above;
- edits inside `.claude/worktrees/` copies, which the old ask list covered.

The backstops are the pre-push hook, gitleaks at commit, and the CI scan. A
permission mode that suppresses prompts can skip an `ask`, never a `deny`.

### 2. Bash git hooks (`.githooks/`)

As in QA-boostorg: `pre-commit` refuses staged live-secret files and runs
`gitleaks git --staged --redact --no-banner`, failing with an install hint if
gitleaks 8.19+ is missing; `commit-msg` requires a conventional subject of
100 characters at most; `pre-push` refuses pushes to `main`, `develop` or
`master`, deletions, and non-fast-forwards (including a remote commit
unknown locally). `scripts/hooks-self-test.sh` proves each refusal and pass
in a throwaway repository, with a fake key built at runtime.

### 3. The CI secret scan (`.github/workflows/secret-scan.yml`)

On every push and PR, scanning only the new commits, with a pinned,
checksummed gitleaks and no third-party action. It fails closed when no
range can be built.

## The README, written at kickoff

QA-boostorg's PR #1177 moved the README rewrite from close-out to step 2 of
`/new-engagement`, and made `template-check` fail an Engagement whose README
is still the template's. The same change comes here, since step 8's README
passage is rewritten anyway:

- the skill's "The README" section, step 2's README task, step 8's
  "bring it up to date", the step loop's rule, and the import's step 7
  counts refresh;
- the "How this skill runs" table: the README row ticks in step 2;
- `scripts/readme-check.js`, its unit test, and its call in
  `scripts/template-check.js`. It checks for the title
  `# QA Automation Framework` (the template's, unchanged) and the heading
  `## Guardrails` (above). In the template there's no
  `docs/engagement-brief.md`, so it passes.

## Order, and who checks what

The building session runs in QA-boostorg, not in the template. So the
template's old guard isn't loaded by it, and no session restart is needed;
but QA-boostorg's rules are project-relative and don't cover the template's
files. The guardrail files are therefore checked by the human in the PR
diff, and by a refusal test in a session opened in the template (step 5).
The template's clone has `core.hooksPath` set to `.githooks`, so a commit
runs whatever hooks are in its working tree:

1. Write the three bash hooks over the shims in place; check
   `git ls-files -s .githooks` still shows `100755` for them.
2. `git rm` the plugin's files; write the settings, the workflow change, the
   self-test and the tests, the docs and the rewording, and the README
   change. Nothing is committed until all of it is in place.
3. Run the checks under Verification.
4. Commit (the new `pre-commit` runs gitleaks), push to this branch (its name
   doesn't name the plugin), and open the PR.
5. **The human** opens a Claude Code session in the template's clone, on
   this branch, runs `/hooks` to confirm no `PreToolUse` hook is listed, and
   has it try each of these once: `Read(.env)`, `git push --force` on a
   scratch branch, `git push origin HEAD:main`, `gh pr merge`, and
   `git commit --no-verify`. The outcomes go in
   `test-results/OWN_guardrails/denied-actions.txt`, in a commit on the PR.
   *As run:* both sessions refused all five without making the call, as an
   agent should, so no live denial was seen. The file records that, the deny
   rule each case matches, and the rule and hook tests instead. It also
   records a gap the check found (`git commit -m "msg" -n`), closed with a
   new deny rule.

## What this doesn't change: the human's decisions

- **The template is public, and its history keeps every removed file.**
  Removing the files from `main` doesn't remove them from history, PR refs
  or forks. Making the repo private, or rewriting its history (and asking
  GitHub Support to purge the PR refs), is the human's decision and action.
  The agent never force-pushes. The same holds for the other public repos
  that carry the plugin today: `QA-jahnelgroup` and `QA-documentation`.
- **New Engagements are safe either way:** `/new-engagement` creates a repo
  with `gh repo create --template`, which starts a fresh history from the
  template's current files.
- **Engagement repos already created from the template** keep their copy
  until each gets its own change.
- **A ruleset on the template's `main`** is the human's call; see
  `guardrails.md` for its effect on the dashboard push.

## Risks

| Risk | Answer |
|---|---|
| New hooks lose their executable bit and stop silently | Written over the 100755 shims in place; `git ls-files -s` checked; the self-test uses the real `.githooks` |
| A commit mid-change runs a half-removed Python hook | The bash hooks are written first, and nothing is committed until all of it is in place |
| gitleaks missing in a fresh clone blocks kickoff | Named in step 1's hand-off, the Kickoff checklist, the skills README, and the README's Guardrails section |
| A secret slips past | Pre-commit fails without gitleaks; CI scans every push and PR range |
| Weaker Claude-side blocking (patterns, no content or MCP checks) | The known gaps are listed; three backstops |
| A protection is dropped silently | The template's own denies and asks are kept or widened; the settings `diff` shows only the stated differences; a unit test pins the key entries |
| The self-test or a fixture trips the scanner | The key is built at runtime; a baseline `gitleaks dir .` over the template is run once |
| The setup-board script breaks | The `## States` shape is kept, and its unit test runs |
| QA-boostorg's site-specific text leaks into the template | Only marker sections are replaced (the table above); a leak grep over the changed files |
| The plugin's name stays somewhere | The filtered `git grep` returns zero, this plan included |

## Verification

- `bash scripts/hooks-self-test.sh`, and its unit test.
- `tests/unit/settings.test.js`: `.claude/settings.json` parses, has no
  `hooks` key, and its deny list holds the force-push, `--no-verify`,
  protected-branch push, `gh pr merge` and live-secret entries.
- `npm run lint`, `npm run test:unit`, and `npm run test:template-check`.
- `git ls-files -s .githooks` shows `100755` for the three hooks.
- The filtered `git grep` for the plugin's name returns zero lines.
- A leak grep over the changed files, case-insensitive, for `boost`,
  `stage.`, `maildev`, `C++ Alliance`, `boost-qa`, `site-guard`,
  `guarded-test`, `network guard`, `staging-write`, `write spec`,
  `bypassCSP` and `csp-reports`, returns nothing new.
- The readme check proven able to fail: with a stand-in brief added, the
  template's README fails it; without one, it passes.
- The secret-scan proof script, copied into `test-results/OWN_guardrails/`
  with its path to the workflow fixed for the template, run against a
  throwaway repo: a fake key fails the scan, a clean commit passes.
- `gitleaks dir .` over the template: no findings, recorded as a count.
- The settings `diff` against QA-boostorg's, saved.
- On the PR: unit tests, lint, template-check, the skeleton self-test, and
  the secret scan pass. If Actions doesn't start the runs, the local results
  stand, the PR says so, and the human decides whether to wait.
- The human's refusal test (Order, step 5).

All evidence goes in `test-results/OWN_guardrails/`, which step 1 of
`/new-engagement` already clears from a new Engagement.

## Review findings (revision 1), and the answers

| # | Finding | Severity | Answer |
|---|---|---|---|
| 1 | The plan, its grep evidence and the copied workflow comment name the plugin, failing the plan's own check; the plan would be inherited by every Engagement | Blocker | The plan no longer names the plugin or its paths; the evidence records a count; the success check is a filtered grep; `secret-scan.yml` points at `guardrails.md`; step 1 removes the template's `docs/plans/*` in a new Engagement |
| 2 | The old guard's MCP and `gh api` checks are neither replaced nor listed | Major | Asks on `gh api graphql` and `gh api` with a method; MCP and the remaining `gh api` routes listed as known gaps; named MCP tools can be denied when a server is installed |
| 3 | Push denies get narrower; `glab mr merge` and the worktree ask disappear | Major | The template's entries kept and widened (`--set-upstream`, `*:main*`, develop and master); the `diff` must show only the stated differences |
| 4 | More than generic wording would be copied (the network-guard section, the private-repo paragraph, testing.md's site detail) | Major | File-by-file table: only marker sections replaced; the network-guard section dropped; branch protection written for both cases; the leak grep widened |
| 5 | gitleaks becomes required, and the kickoff path doesn't say so | Major | Added to step 1's hand-off, the checklist, the skills README and the README; `engagement-brief-template.md` listed |
| 6 | The README check depends on a heading the plan doesn't fix; the step table; the QA-jahnelgroup link | Major | The heading is exactly `## Guardrails`; the table's README row moves to step 2; the link is dropped |
| 7 | "Keeps the `## States` table exactly" contradicts rewording it; the manifest hand-off of state IDs | Minor | "Keeps its shape" and the `Human-only states:` line; step 4's hand-off and the setup script's comment become informational |
| 8 | Plugin comments kept in `.gitignore` and `.gitattributes`; `.env` not ignored | Minor | Comments written fresh; `.env`, `.env.*` and `!.env.example` added |
| 9 | Gaps not listed (a shell write to `.git/config`, `hookspath` case, combined flags, worktree copies); `.git/**` read-deny wording wrong | Minor | Added to the known gaps; `*hookspath*` denied too; the wording says edit-only |
| 10 | The build session has no guardrails over the template's files | Minor | Stated in Order; the human checks the PR diff and runs the refusal test in a template session |
| 11 | Verification gaps: settings parse, the proof script's location, gitleaks baseline, CI not starting | Minor | A settings unit test; the proof script copied and listed; a `gitleaks dir .` baseline; what passing means if CI doesn't start; the human's refusal test. The self-test's missing-gitleaks and fetch-first cases are left as they are in QA-boostorg, to keep the two identical |
| 12 | Workflow edits become prompts at kickoff; a ruleset would break the dashboard push | Minor | shared-rules' hand-off list updated; the ruleset's effect stated in `guardrails.md` and the human's decisions |
| 13 | `tests/unit/coverage-map.test.js` listed but matches only `atlassian` | Minor | Dropped from the list |
