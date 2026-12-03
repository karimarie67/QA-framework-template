import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The git hooks (.githooks/), through scripts/hooks-self-test.sh: each refuses
// what it should and passes the rest, in a throwaway repository. Needs bash,
// git, and gitleaks 8.19 or later (CI's unit-test job installs a pinned one).

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('the git hooks pass their self-test', () => {
  const r = spawnSync('bash', [path.join(repoRoot, 'scripts', 'hooks-self-test.sh')], { encoding: 'utf8' });
  assert.equal(r.status, 0, `${r.stdout}\n${r.stderr}`);
  assert.match(r.stdout, /hooks-self-test: all checks passed/);
  assert.doesNotMatch(r.stdout, /^FAIL/m);
});
