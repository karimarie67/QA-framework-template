#!/usr/bin/env bash
# hooks-self-test.sh: exercise the repo's real git hooks (.githooks/) in a
# throwaway repository with a local bare remote, and check each one refuses
# what it should and passes the rest. Uses the hooks in place, so a hook that
# lost its executable bit fails here. Needs gitleaks 8.19 or later.
#
# The fake secret is assembled at run time, so this file holds no
# secret-shaped text for a scanner to find.
#
# Usage: bash scripts/hooks-self-test.sh   (tests/unit/hooks-self-test.test.js runs it)
set -uo pipefail

hooks="$(cd "$(dirname "$0")/../.githooks" && pwd)"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
export GIT_AUTHOR_NAME=hooks-test GIT_AUTHOR_EMAIL=hooks-test@example.com
export GIT_COMMITTER_NAME=hooks-test GIT_COMMITTER_EMAIL=hooks-test@example.com

failures=0
check() { # check <description> <expected: pass|refuse> <command...>
  local what=$1 want=$2
  shift 2
  if "$@" > "$work/out" 2>&1; then got=pass; else got=refuse; fi
  if [ "$got" = "$want" ]; then
    echo "ok    $what"
  else
    echo "FAIL  $what (expected $want, got $got)"
    sed 's/^/        /' "$work/out"
    failures=$((failures + 1))
  fi
}

for hook in pre-commit commit-msg pre-push; do
  check "$hook is executable" pass test -x "$hooks/$hook"
done

git init -q --bare -b main "$work/remote.git"
git init -q -b main "$work/repo"
cd "$work/repo"
git remote add origin "$work/remote.git"
echo seed > README.md
git add README.md
# The seed commit and push skip the hooks: they set the scene.
git -c core.hooksPath=/dev/null commit -q -m 'chore: seed'
git -c core.hooksPath=/dev/null push -q origin main
git config core.hooksPath "$hooks"

# --allow-empty: a check never passes or fails because nothing was staged.
commit() { git commit -q --allow-empty -m "$1"; }

# commit-msg
echo a > a.txt && git add a.txt
check 'commit-msg refuses a non-conventional subject' refuse commit 'updated stuff'
check 'commit-msg refuses a subject over 100 characters' refuse commit "fix: $(printf 'x%.0s' $(seq 1 100))"
check 'commit-msg passes a conventional subject' pass commit 'feat(tests): add a check'
echo b > b.txt && git add b.txt
check 'commit-msg passes a breaking-change marker and a scope' pass commit 'refactor(config)!: rename a project'
echo c > c.txt && git add c.txt
check 'commit-msg passes a fixup commit' pass commit 'fixup! feat(tests): add a check'

# pre-commit
echo 'X=1' > .env && git add -f .env
check 'pre-commit refuses a staged .env' refuse commit 'chore: add env'
git rm -q --cached .env && rm .env
mkdir -p playwright/.auth && echo '{}' > playwright/.auth/user.json && git add -f playwright/.auth/user.json
check 'pre-commit refuses a saved login session' refuse commit 'chore: add session'
git rm -q --cached playwright/.auth/user.json && rm -r playwright
echo 'QA_USERNAME=' > .env.example && git add .env.example
check 'pre-commit passes .env.example' pass commit 'docs: add env example'
token="gh""p_$(LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 36)"
printf 'const token = "%s";\n' "$token" > leak.js && git add leak.js
check 'pre-commit refuses a secret gitleaks finds' refuse commit 'feat: add client'
git rm -q --cached leak.js && rm leak.js
echo 'export const ok = 1;' > ok.js && git add ok.js
check 'pre-commit passes a clean change' pass commit 'feat: add ok'

# pre-push
check 'pre-push refuses a push to main' refuse git push -q origin main
check 'pre-push refuses HEAD:main' refuse git push -q origin HEAD:main
git switch -q -c feat/x
check 'pre-push passes a feature branch' pass git push -q origin feat/x
git commit -q --amend -m 'feat: add ok, amended' --no-edit 2> /dev/null || git commit -q --amend -m 'feat: add ok, amended'
check 'pre-push refuses a force push' refuse git push -q --force origin feat/x
check 'pre-push refuses a remote branch deletion' refuse git push -q origin --delete feat/x

if [ "$failures" -gt 0 ]; then
  echo "hooks-self-test: $failures check(s) failed"
  exit 1
fi
echo 'hooks-self-test: all checks passed'
