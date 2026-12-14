# Atelier Chêne & Fil

## What this is

A fictional demo site derived from Axons v0.21.0. The site name is Atelier Chêne & Fil. This site is a demo: it does not represent a real business.

## Environment variables to set

- `NEXT_PUBLIC_LOCALES=fr,en`: the served locales (French and English).
- `NEXT_PUBLIC_DEFAULT_LOCALE=fr`: the default locale.
- `NEXT_PUBLIC_ADS_ENABLED=false`: ads are disabled.

## Commands

The npm scripts, from `package.json`:

- `npm run dev`: next dev --turbopack
- `npm run build`: next build
- `npm run start`: next start
- `npm run lint`: eslint .
- `npm run typecheck`: tsc --noEmit
- `npm run test`: vitest run
- `npm run test:watch`: vitest
- `npm run test:coverage`: vitest run --coverage
- `npm run test:e2e`: playwright test
- `npm run storybook`: storybook dev -p 6006
- `npm run storybook:build`: storybook build
- `npm run check`: npm run typecheck && npm run lint && npm run test
- `npm run format`: prettier --write .
- `npm run format:check`: prettier --check .

## How it was built

Built by OpenCode agents with a local model (Qwen 4 35B A3B). The history up to v0.21.0 is the Axons engine. The commits after it were written by OpenCode agents running Qwen 4 35B A3B locally. The agent environment configuration is not included in this repository.

## Known limits

- E2E specs are not written for: realisation detail, appointment, navigation/404, identity.
- Some tests are marked `test.fixme`, with the cause documented in a comment.
- `npm audit` reports 2 moderate transitive vulnerabilities (glob and minimatch, via the Storybook dependency chain).
- The appointment form has no ready-made message templates, and its character counter is shown in red before any input.

## License

Copyright (C) 2026 Yoann Barbier.

Axons is free and open-source software, licensed under the **GNU Affero General Public License v3.0 only** (`AGPL-3.0-only`). See the [`LICENSE`](LICENSE) file for the full text.

In practice:

- You may use, study, modify, and redistribute Axons, including in commercial contexts.
- If you distribute a modified version, or **run it as a network service** (for example a public website or a SaaS), you must make the complete corresponding source code of your version available to its users under the same license.
- You must keep the copyright and license notices.
- Axons comes with no warranty.

This summary is informative; the `LICENSE` file is the only binding text.
