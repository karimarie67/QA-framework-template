import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findReadmeProblems, TEMPLATE_TITLE } from '../../scripts/readme-check.js';

function repo(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'readme-'));
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), content);
  }
  return root;
}

const BRIEF = { 'docs/engagement-brief.md': '# Engagement brief\n' };
const GUARDRAILS = '\n## Guardrails\n\nThe hooks.\n';

test('findReadmeProblems', async t => {
  await t.test('passes the template itself: no brief yet', () => {
    const root = repo({ 'README.md': `${TEMPLATE_TITLE}\n${GUARDRAILS}` });
    assert.deepEqual(findReadmeProblems(root), []);
  });

  await t.test('passes an Engagement README with its Guardrails section', () => {
    const root = repo({ ...BRIEF, 'README.md': `# Example site QA\n\nWhat we test.\n${GUARDRAILS}` });
    assert.deepEqual(findReadmeProblems(root), []);
  });

  await t.test('fails an Engagement still carrying the template README', () => {
    const root = repo({ ...BRIEF, 'README.md': `${TEMPLATE_TITLE}\n${GUARDRAILS}` });
    const problems = findReadmeProblems(root);
    assert.equal(problems.length, 1);
    assert.match(problems[0], /template's title/);
  });

  await t.test('fails a README that dropped the Guardrails section', () => {
    const root = repo({ ...BRIEF, 'README.md': '# Example site QA\n\n## Running the tests\n' });
    const problems = findReadmeProblems(root);
    assert.equal(problems.length, 1);
    assert.match(problems[0], /Guardrails/);
  });

  await t.test('fails a README with no title, or no README at all', () => {
    assert.match(findReadmeProblems(repo({ ...BRIEF, 'README.md': `Some text.\n${GUARDRAILS}` }))[0], /template's title/);
    assert.deepEqual(findReadmeProblems(repo(BRIEF)), ['README.md is missing']);
  });
});
