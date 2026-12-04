# Tools and plugins

What this repo's work relies on, and what's optional. A tool listed here is no
permission to do something the rules forbid.

## Needed

| Tool | For | Install |
|---|---|---|
| Node.js (`engines` in `package.json`) and npm | everything | nodejs.org, or your package manager |
| Playwright browsers | the specs | `npx playwright install chromium firefox` |
| gitleaks 8.19 or later | the pre-commit hook and the hooks' self-test | `brew install gitleaks` (or a release from github.com/gitleaks/gitleaks) |
| GitHub CLI (`gh`) | issues, PRs, the board | `brew install gh`; the board needs the `project` scope |
| Docker | only the visual specs (`npm run test:visual`) | Docker Desktop |

## Optional Claude Code plugins

| Plugin | Useful for |
|---|---|
| `playwright` | driving a browser by hand while probing a page |
| `github` | repository, issue, and PR work through MCP instead of `gh` |
| `context7` | checking version-specific Playwright API details |

Use a plugin only to make the same work easier: it never overrides the
repository's rules, approvals, or human-only actions. When behaviour depends on
a library's version, check that version's documentation and note which you
used.
