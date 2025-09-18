# Switchboard — Flags & Experiments Agent

Switchboard is a TypeScript monorepo for a feature flag and experiments system. It includes a lightweight flags library, a mock HTTP API that serves configuration bundles, and an example app demonstrating end‑to‑end usage.

## Requirements
- Node 18+
- pnpm 9+

## Quick Start
- Install: `pnpm i`
- Build packages: `pnpm build`
- Build example: `pnpm build:examples`
- Start mock API: `pnpm dev:api` (defaults to `http://localhost:4000`)
- Run example: `pnpm dev:example`

## Project Layout
- `packages/flags`: `@switchboard/flags` library (FlagManager, Evaluator, Bucketer, Loaders)
- `packages/mock-api`: mock server exposing `/bundle` and `/health`
- `configs/flags.json`: flag + experiment registry
- `data/segments/*.csv`: segment user ID lists
- `examples/`: small client consuming the bundle via the library
- `prd.md`: product requirements

## Config Basics
The mock API serves a JSON bundle composed of `configs/flags.json` plus CSV-derived segments:

```json
{
  "seed": "switchboard-seed",
  "flags": {
    "newEditorUI": {
      "key": "newEditorUI",
      "default": false,
      "requiresSegments": ["beta_testers"],
      "rollout": 20,
      "experimentKey": "abTest2025"
    }
  },
  "experiments": {
    "abTest2025": {
      "key": "abTest2025",
      "seed": "ab-seed",
      "variants": [
        { "name": "control", "weight": 50 },
        { "name": "treatment", "weight": 50 }
      ]
    }
  },
  "segments": {
    "beta_testers": { "key": "beta_testers", "userIds": ["user_123", "user_789"] }
  }
}
```

Key fields
- `seed`: global hashing salt for deterministic assignment.
- `flags[key]`: flag config
  - `default`: boolean returned when segment/rollout checks pass.
  - `requiresSegments`: list of segment keys that must include the user.
  - `rollout`: percentage 0–100; users with percentile ≥ rollout are excluded.
  - `experimentKey`: optional experiment associated with the flag.
- `experiments[key]`:
  - `seed`: optional salt; falls back to `seed:experimentKey` if omitted.
  - `variants`: array of `{ name, weight }` (weights sum to 100 recommended).
- `segments[key]`: provided by `data/segments/<key>.csv` (one user ID per line).

## Using the Library
```ts
import { FlagManager, HttpConfigLoader } from '@switchboard/flags';

const loader = new HttpConfigLoader('http://localhost:4000');
const registry = await loader.load();
const manager = FlagManager.from(registry);

const user = { id: 'user_123', accountTier: 'pro' };
const enabled = manager.isEnabled(user, 'newEditorUI');
const variant = manager.getVariant(user, 'abTest2025');
```

Evaluator rules
- Segment gate: user must be in all `requiresSegments` (CSV-backed for now).
- Rollout gate: SHA-256 hash → percentile; if `p >= rollout`, flag is off.
- Default: if gates pass, return `default`.
- Variant: weighted choice based on user ID and experiment seed.

## Mock API
- Start: `pnpm dev:api`
- Endpoints:
  - `GET /health` → `{ ok: true }`
  - `GET /bundle` → config bundle (flags + experiments + segments)
- Env vars:
  - `PORT` (default `4000`)
  - `ROOT_DIR` (repo root autodetected; override if needed)

## Development & Testing
- Build all packages: `pnpm build`
- Example app: `pnpm build:examples` then `pnpm dev:example`
- Minimal tests exist in `packages/flags/__tests__` (Jest wiring TBD).

## Notes & Safety
- Do not eval rule strings; future rule DSL must be sandboxed.
- Keep secrets out of `configs/` and `data/`; commit only non-sensitive data.

