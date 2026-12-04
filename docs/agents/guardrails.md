# Guardrails

`CLAUDE.md` states the rules. This says how they're enforced, what each layer
can't catch, and how to change one. Everything here is in this repo, built from
Claude Code's own settings and open-source tools.

## The three layers

1. **Claude Code permission rules** (`.claude/settings.json`). They apply to
   the agent's own tool calls:
   - **deny:**
     - reading or editing the live secret files: `.env`, `.env.local`,
       `.env.*.local`, `.env.staging`, `.env.production`, and
       `playwright/.auth/`;
     - editing `.git/` (reading it is allowed, to check `core.hooksPath` in
       `.git/config`);
     - force pushes, `--no-verify`, `git commit -n`, pushes to `main`,
       `develop` or `master` (by `origin <branch>`, `-u`,
       `--set-upstream`, or `<ref>:<branch>`), and remote branch deletion;
     - `git -c` and `git -C`, and changing hooks, remotes, URLs or
       credentials through git config;
     - `chmod` or `rm` of the hooks;
     - `git reset --hard`, `git clean`, `git checkout --`/`-f`,
       `git branch -D`, and `git stash drop`/`clear`;
     - `gh pr merge`, `glab mr merge`, merge calls through `gh api`,
       `gh auth`, and `gh secret`;
     - cloud and infrastructure changes.
   - **ask:**
     - `git restore` and `git worktree remove`;
     - `gh issue close`, `gh project item-edit`, `gh api graphql`, and
       `gh api` with an explicit method, so the human-only board states stay
       human;
     - edits to `CLAUDE.md`, the settings files, `.githooks/`,
       `.github/workflows/`, and `scripts/hooks-self-test.sh`.

   `tests/unit/settings.test.js` pins the most important of these entries.
2. **Git hooks** (`.githooks/`, bash). They apply to every commit and push
   from a clone that activated them:
   - **`pre-commit`** refuses staged live-secret files: `.env` and its
     variants (but the templates), saved login sessions, `.npmrc`,
     `.pypirc`, credentials files, and private keys. Then it runs
     `gitleaks git --staged --redact`. It refuses the commit if gitleaks
     finds anything, or isn't installed (version 8.19 or later).
   - **`commit-msg`** requires a conventional subject, `type(scope)?!?:
     summary`, of 100 characters at most. Merge, revert, `fixup!`, `squash!`
     and `amend!` subjects pass.
   - **`pre-push`** refuses:
     - a push to `main`, `develop` or `master` (`HEAD:main` included);
     - deleting a remote branch;
     - rewriting one (a force push), or pushing over remote commits this
       clone hasn't fetched.
3. **The CI secret scan** (`.github/workflows/secret-scan.yml`) runs gitleaks
   over the commits each push or PR adds, on every branch. The gitleaks
   release is pinned and checked against its checksum. This catches what a
   clone without the hooks committed.

## What each layer can't catch

- **The permission rules are patterns, not a parser.** They can't see:
  - a shell `cat .env`, or a shell write to `.git/config` (which could reset
    `core.hooksPath`);
  - a secret written into an ordinary file, or sent out by a command;
  - a push to a protected branch, or a commit skipping hooks, phrased in a
    way no pattern matches (combined short flags such as `git commit -anm`);
  - `gh api` routes other than those asked above;
  - edits inside `.claude/worktrees/` copies of the repo.

  A permission mode that suppresses prompts can skip an `ask`.
- **The permission rules can't inspect an MCP tool's arguments.** A GitHub,
  tracker or cloud MCP server could merge a PR, change credentials, move a
  board item into `In QA` or `Done`, write to a protected branch, or carry a
  secret. When such a server is installed, deny its merge and branch-write
  tools by name in `.claude/settings.json` (for example
  `mcp__github__merge_pull_request`). The rest rests on the rules in
  `CLAUDE.md` and the backstops.
- **The git hooks only run where they're activated,** and anyone can skip
  them on their own machine.
- **The CI scan doesn't see the dashboard bot's commits.** They're pushed
  with `GITHUB_TOKEN`, which triggers no workflow. They're generated files.
- **Branch protection on GitHub depends on the repo.** GitHub Free gives a
  public repo, like this template, branch protection and rulesets, and gives
  a private repo on Free neither. Where there's none, `main` is protected by
  the pre-push hook and the deny rules. A ruleset that requires a PR for
  `main` would also stop CI's `update-dashboard` job, which pushes the
  dashboard straight to `main`: give that job's token a bypass, or leave the
  rule off.

So these rules hold even where no layer would catch a breach: never read a
secret file by any route, never push to a protected branch by any spelling,
and never merge or move a board item into a human-only state by any tool.

## Activation, once per clone

```bash
git config core.hooksPath .githooks
brew install gitleaks        # or your platform's package; 8.19 or later
```

The agent can't run the first command; the permission rules deny it. Check it
in `.git/config`. To test the hooks: `bash scripts/hooks-self-test.sh`, which
`npm run test:unit` also runs.

## Changing a guardrail

A change to the permission rules, a hook, the secret scan, or `CLAUDE.md`
follows the plan-and-review route in `docs/agents/planning.md`. The human
approves each edit when it's prompted. If auto mode refuses the edit, the human
makes it. The log records the change, with its PR.

## Exceptions

A human-approved exception records the authorizer, the exact action, the
environment, the scope, and the expiry, in the log or the ticket.
Conversation-only approval is invalid. Never weaken a rule to grant yourself
authority.
