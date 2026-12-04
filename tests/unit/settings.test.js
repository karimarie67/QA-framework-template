import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The Claude Code permission rules are one of the three guardrail layers
// (docs/agents/guardrails.md). They can't be tried by refusal in a unit
// test, so this pins the file's shape and the entries that matter most.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const settings = JSON.parse(fs.readFileSync(path.join(repoRoot, '.claude/settings.json'), 'utf8'));
const { deny = [], ask = [] } = settings.permissions || {};

test('.claude/settings.json', async t => {
  await t.test('runs no hook on tool calls', () => {
    assert.equal(settings.hooks, undefined);
  });

  await t.test('denies reading and editing the live secret files', () => {
    for (const tool of ['Read', 'Edit']) {
      for (const file of ['**/.env', '**/.env.local', '**/.env.*.local', 'playwright/.auth/**']) {
        assert.ok(deny.includes(`${tool}(${file})`), `${tool}(${file})`);
      }
    }
    assert.ok(!deny.some(rule => rule.includes('.env.example')), '.env.example stays readable');
  });

  await t.test('denies force pushes, skipped hooks, and pushes to a protected branch', () => {
    for (const rule of [
      'Bash(git push --force*)',
      'Bash(git push * --force*)',
      'Bash(git push -f*)',
      'Bash(git push *+*)',
      'Bash(git push --no-verify*)',
      'Bash(git commit --no-verify*)',
      'Bash(git commit -n*)',
      'Bash(git commit * -n *)',
      'Bash(git commit * -n)',
      'Bash(git config *hooksPath*)',
    ]) {
      assert.ok(deny.includes(rule), rule);
    }
    for (const branch of ['main', 'develop', 'master']) {
      for (const form of ['git push origin %*', 'git push -u origin %*', 'git push --set-upstream origin %*', 'git push *:%*']) {
        const rule = `Bash(${form.replace('%', branch)})`;
        assert.ok(deny.includes(rule), rule);
      }
    }
  });

  await t.test('denies merging a PR, and changing auth or remotes', () => {
    for (const rule of ['Bash(gh pr merge*)', 'Bash(glab mr merge*)', 'Bash(gh api *merge*)', 'Bash(gh auth*)', 'Bash(git remote set-url*)']) {
      assert.ok(deny.includes(rule), rule);
    }
  });

  await t.test('asks before closing issues, moving board items, and editing the guardrails', () => {
    for (const rule of [
      'Bash(gh issue close*)',
      'Bash(gh project item-edit*)',
      'Bash(gh api graphql*)',
      'Edit(CLAUDE.md)',
      'Edit(.claude/settings.json)',
      'Edit(.githooks/**)',
      'Edit(.github/workflows/**)',
    ]) {
      assert.ok(ask.includes(rule), rule);
    }
  });
});
