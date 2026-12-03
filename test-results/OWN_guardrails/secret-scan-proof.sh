#!/usr/bin/env bash
# Prove secret-scan.yml's range step and scan step catch a secret, locally:
# its exact shell, run in a throwaway repo, for a new branch's push, a push
# with a known "before", and a clean push. The fake key is built at run time.
set -uo pipefail
wf="$(cd "$(dirname "$0")/../.." && pwd)/.github/workflows/secret-scan.yml"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.com GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.com

# The workflow's two shell blocks, taken from the file as they are.
range_step=$(awk '/- name: Work out the commits to scan/{f=1} f&&/run: \|/{r=1;next} r&&/^      - name:/{exit} r' "$wf" | sed 's/^          //')
scan_cmd=$(grep 'run: gitleaks git' "$wf" | sed 's/^ *run: //')
echo "scan command from the workflow: $scan_cmd"

git init -q --bare -b main "$work/remote.git"
git init -q -b main "$work/repo"
cd "$work/repo"
git remote add origin "$work/remote.git"
echo seed > README.md && git add . && git commit -q -m 'chore: seed' && git push -q origin main
base=$(git rev-parse HEAD)
git switch -q -c scratch
token="gh""p_$(LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 36)"
printf 'const t = "%s";\n' "$token" > leak.js && git add . && git commit -q -m 'feat: leak'
leaky=$(git rev-parse HEAD)

scan() { # scan <label> <before> <after> <expect: pass|fail>
  local label=$1 before=$2 after=$3 want=$4 range cmd got
  EVENT=push BEFORE=$before AFTER=$after GITHUB_OUTPUT="$work/out.$label" bash -c "$range_step" > "$work/range.$label" 2>&1
  range=$(sed -n 's/^range=//p' "$work/out.$label")
  cmd=${scan_cmd//'${{ steps.range.outputs.range }}'/$range}
  if bash -c "$cmd" > "$work/scan.$label" 2>&1; then got=pass; else got=fail; fi
  echo "[$label] $(cat "$work/range.$label"); scan ${got}ed (expected to ${want})"
  grep -i 'leaks found\|no leaks' "$work/scan.$label" | sed "s/^/[$label]   /"
  if grep -q "$token" "$work/scan.$label"; then echo "[$label]   the token appears in the output: NOT redacted"; fi
  [ "$got" = "$want" ] || echo "[$label]   WRONG"
}
scan new-branch 0000000000000000000000000000000000000000 "$leaky" fail
scan known-before "$base" "$leaky" fail
git switch -q main
echo clean > clean.txt && git add . && git commit -q -m 'docs: clean'
scan clean-push "$base" "$(git rev-parse HEAD)" pass
