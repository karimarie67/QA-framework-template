# Repository planning profile

Read this before planning a change. Each entry has the authority its
classification names; the document isn't blanket mandatory policy.

| Classification | Trigger | Required consideration |
|---|---|---|
| discovered repository fact | Deployment or release changes | Plan rollout, rollback, observability, and operational verification. |
| recommendation | User-interface changes | Confirm accessibility, responsive behavior, visual evidence, and end-to-end coverage. |
| recommendation | A ticket lacks a clear problem, outcome, or bounded decision | Clarify it with the human before planning (for example with `/grilling`). |
| confirmed team policy | A change to `.github/workflows/`, the dashboard generator or its publish step (`dashboards/scripts/`, the `update-dashboard` job), the guardrails (`docs/agents/guardrails.md`), or a new spec file | Plan and review it before building (below). |

Confirmed team policy is mandatory; recommendations are proposals; discovered
repository facts are evidence; an unresolved question must not silently become
policy.

## Plan and review

A change the policy above covers:

1. **Plan.** Write `docs/plans/<name>.md`: why, what changes and in which
   files, what could go wrong and what stops each risk, and the exact
   verification (commands, and the evidence location).
2. **Review.** Give the plan to an independent reviewer: a fresh agent that
   reads only the plan, the files it changes, and the repo's rules, never the
   planning conversation. It reports findings, most severe first, each with a
   concrete failure scenario. Re-review when the answers change the design
   materially.
3. **Answer every finding** in the plan (a table at its end), revise it, and
   get the human's approval before building.
4. **Build and verify** as planned. Prove each new test can fail. Log the
   result.

Routine test-spec edits in an existing file and documentation-only updates
skip the review.

Before creating or decomposing tickets, read `docs/agents/issue-tracker.md`
and `docs/agents/triage-labels.md`; for terminology, `docs/agents/domain.md`;
for acceptance criteria, fixtures, and verification design,
`docs/agents/testing.md`.
