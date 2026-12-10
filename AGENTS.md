# AGENTS.md

This project uses **GNADD** — a GitHub-based workflow for agents and developers collaborating on task-driven work.

## Workflow Overview

GNADD coordinates work through GitHub issues, pull requests, and conventions:

- **Issues** as backlog: GitHub issues describe work, not PRs or commits.
- **Squash-only merges** on main: Each PR becomes one commit, with the PR body as the message.
- **Branching discipline**: Work branches off main, lands via PR, never direct push.
- **Preview & feedback loop**: Try what you build, then iterate.

## For Agents

If you are an agent working in this repo:

1. Read main to understand project state.
2. Create issues via /new-issue-gnadd or the GitHub web UI.
3. Start work on an issue with /start-issue-gnadd <issue-number>.
4. Push commits to your feature branch; the branch name follows <prefix>/<issue>.
5. When ready, land the work via /resolve-issue-gnadd (creates PR, merges, syncs).
6. For trivial changes, use /quickfix-gnadd to skip the issue.

## Project Preview

**Preview command**: Not yet configured. This project is a data and analysis workspace for cross-border e-commerce research. No live preview needed at this stage.

**Setup command**: None required. The project holds research files, skills, and scripts.

## Project Links

- Repository: https://github.com/fuzicun00-svg/cross-border-ecommerc
