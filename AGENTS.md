# Repository Guidelines

This repo hosts the Coding Agent for feature flags and experiments described in `prd.md`. The codebase is being bootstrapped; use the structure and practices below when adding code.

## Project Structure & Module Organization

- `packages/agent/`: CLI and core services (Parser, Validator, Scaffolder, Simulator).
- `packages/flags/`: Node.js/TypeScript library (FlagManager, Evaluator, Bucketer, SegmentLoader).
- `configs/`: Flag and experiment definitions (`flags.yaml|json`, rule DSL files).
- `data/segments/`: CSVs for static segments.
- `tests/`: Unit/integration tests and fixtures.
- `scripts/`: One-off utilities and maintenance scripts.
- `prd.md`: Product requirements (source of truth for scope).

## Build, Test, and Development Commands

- `npm install` (or `pnpm install`): Install dependencies at root and workspaces.
- `npm run build`: Compile TypeScript to `dist/` for all packages.
- `npm run dev`: Watch + run the agent CLI locally (e.g., `node packages/agent/dist/index.js`).
- `npm test`: Run Jest tests once; use `npm run test:watch` while developing.
- `npm run lint` / `npm run format`: Lint and auto-format with ESLint/Prettier.

## Coding Style & Naming Conventions

- Language: TypeScript with `strict: true`; 2-space indent, semicolons, single quotes.
- Filenames: `kebab-case.ts` for modules; `__tests__/*.spec.ts` for tests.
- Exports: Prefer named exports; reserve default export for CLI entry points.
- Tooling: ESLint (`@typescript-eslint`), Prettier, and EditorConfig.

## Testing Guidelines

- Framework: Jest (+ `ts-jest`) for unit/integration tests.
- Coverage: Aim for ≥90% statements in `packages/flags` (evaluator/bucketer critical).
- Conventions: Mirror source paths, e.g., `packages/flags/__tests__/evaluator.spec.ts`.
- Determinism: Add hashing test vectors to prevent cross-env drift.

## Commit & Pull Request Guidelines

- Commits: Use Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- PRs: Provide a clear description, linked issues, screenshots/logs if relevant, and a checklist (build, tests, lint pass). Keep PRs focused and small.

## Security & Configuration Tips

- Do not `eval` rule strings; use a sandboxed expression parser.
- Keep configs in `configs/`; never commit secrets. Place test fixtures under `tests/fixtures/`.
- Validate splits sum to 100% and detect conflicting experiments in CI.

## Architecture Overview

- Output library exposes `isEnabled`, `getValue`, `getVariant` and consumes repo-managed configs (GitOps-friendly). The agent generates/validates code and configs consumed by the CMS.

