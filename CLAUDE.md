# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

ManageBug is a role-based bug tracker with two separate npm projects. Read the guide for the part you are changing:

- `backend/`: Express REST API, CommonJS. See `backend/CLAUDE.md`.
- `frontend/`: Vue 3 + Vite client, ES modules. See `frontend/CLAUDE.md`.

The root `package.json` holds only shared tooling (ESLint, Prettier, Husky). It is not an npm workspace, so dependencies are installed separately in the root, `backend/` and `frontend/`.

## Commands

Run from the repository root:

```bash
npm install            # also activates the Git hooks
npm run lint           # ESLint on backend and frontend
npm run lint:fix
npm run format:check
npm run format         # rewrites every file; see below
npx prettier --write <file>
npm run test:unit      # backend tests that need no database
npm run check          # lint, unit tests and frontend build (same as pre-push)
```

## Code style

- Prettier owns formatting (`.prettierrc.json`): 4 spaces, single quotes, no semicolons, no trailing commas, 100 columns. JSON uses 2 spaces.
- ESLint (`eslint.config.mjs`) covers code problems only. Fix errors rather than adding `eslint-disable`; if a rule does not suit the project, change it in the config.
- Most existing files predate Prettier. Format only the files you change, and keep a full `npm run format` in its own commit.

## Before finishing a change

1. Run `npm run lint` and format the files you changed.
2. For backend changes, run the tests from `backend/` (see `backend/CLAUDE.md`).
3. For frontend changes, run `npm run build` from `frontend/`; it has no tests.

## Git hooks

- `.husky/pre-commit` runs lint-staged, which fixes and formats staged files and blocks the commit if ESLint errors remain.
- `.husky/pre-push` runs `npm run check` and blocks the push if anything fails. It needs dependencies installed in the root, `backend/` and `frontend/`. Integration tests are left out because they need PostgreSQL; run them separately (see `backend/CLAUDE.md`).

The pre-push hook checks the working tree, including uncommitted changes, not just the pushed commits. Do not bypass either hook with `--no-verify`.
