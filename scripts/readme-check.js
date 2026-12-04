/**
 * readme-check.js
 *
 * Finds an Engagement whose README.md still describes the template. Once
 * `docs/engagement-brief.md` exists (new-engagement step 2), the README is
 * the Engagement's front door: it names the site, not the Framework, and it
 * keeps the Guardrails section. One Engagement ran for six weeks with the
 * template's README because the rewrite waited for close-out (step 8).
 * `scripts/template-check.js` runs this and fails on any problem it finds.
 */

import fs from 'node:fs';
import path from 'node:path';

/** The template README's title. An Engagement's README replaces it. */
export const TEMPLATE_TITLE = '# QA Automation Framework';

/**
 * @param {string} repoRoot
 * @returns {string[]} what's wrong with the README; empty when nothing is, or when there's no brief yet
 */
export function findReadmeProblems(repoRoot) {
  if (!fs.existsSync(path.join(repoRoot, 'docs', 'engagement-brief.md'))) return [];
  const file = path.join(repoRoot, 'README.md');
  if (!fs.existsSync(file)) return ['README.md is missing'];
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const problems = [];
  const title = lines.find(line => line.startsWith('# '));
  if (!title || title.trim() === TEMPLATE_TITLE) {
    problems.push(`README.md still has the template's title ("${TEMPLATE_TITLE}"): rewrite it for the Engagement (new-engagement, "The README")`);
  }
  if (!lines.some(line => line.trim() === '## Guardrails')) {
    problems.push('README.md has no "## Guardrails" section: keep the template\'s (the git hooks, the permission rules, the secret scan)');
  }
  return problems;
}
