# Code Review — Phase 5 Final Gate (demo removal + upstream registry)

Reviewer: reviewer sub-agent. Date: 2026-12-13. Scope: Phase 5 final gate per `./specs/04-demo-et-upstream.md` requirements 5–8 and `./status.md` l.157. Read-only gate: no source file modified, no commit, no push.

> **Note on location**: the chief asked for `./review-phase5-gate.md` at the root, but `./status.md` l.132 records the chief's own rule (2026-12-13): review reports never go at the project root. This report is written to `./specs/review-phase5-gate.md`, consistent with `./specs/review-c01c02.md` and `./specs/review-gate-l1.md`. Flagged to the chief.

## Résumé

Gate verdict: **PASS with 2 residual findings to record** (both are demo strings inside message catalogs, anticipated by spec 04 decisions — see Finding R1/R2). 0 Critical, 2 Warning, 3 Info.

- 16 tracked files match `git grep -il axons` (+ untracked files scanned separately with ripgrep, which `git grep` does not cover).
- All 7 expected demo deletions verified absent (Test-Path False) + the 3 `mockups/axons-*.png` deletions staged.
- `capabilities/agents/hello.md` check: PASS.
- 80 uncommitted changes: 28 modified, 21 deleted, 31 untracked.

## Classification table — every "axons" mention

### INTENTIONAL (kept as-is; spec 04 req. 8 expected list)

| File                                                                           | Line(s)                                        | Nature                                     | Why intentional                                                                                                           |
| ------------------------------------------------------------------------------ | ---------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `./README.md`                                                                  | 42 hits (l.1, 4, 7, 23, 34, 55, 76–77, 277, …) | Axons README (upstream reference)          | Spec 04 req. 8 expects it; identity rewrite deferred (status.md l.132 rule: never overwrite before identity phase — done) |
| `./AGENTS.md`                                                                  | 13                                             | Engine router (model-facing)               | Must never be localized (workspace rules); documents the Axons boilerplate origin                                         |
| `./docs/articles.md`                                                           | 37, 38, 48                                     | Engine docs                                | Model-facing docs never localized                                                                                         |
| `./components/home/Hero.tsx`                                                   | 7                                              | Provenance comment                         | Explains engine `styles/home/hero.css` still ships Axons demo selectors; comment only, no user-visible string             |
| `./components/home/Hero.module.css`                                            | 4                                              | Provenance comment (untracked, site-owned) | Same pattern as Hero.tsx                                                                                                  |
| `./components/home/FeatureStrip.module.css`                                    | 4                                              | Provenance comment (untracked)             | Same                                                                                                                      |
| `./components/home/ValueProps.module.css`                                      | 4                                              | Provenance comment (untracked)             | Same                                                                                                                      |
| `./components/ui/Logo.tsx`                                                     | 20, 80                                         | Provenance comments                        | Document the Axons demo identity being replaced; code uses site emblem                                                    |
| `./constants/site.ts`                                                          | 35                                             | Comment (spec 01 §1)                       | "Never link the Axons repo" — guard comment                                                                               |
| `./lib/articles/parse.ts`                                                      | 19, 49                                         | Engine source comments                     | Engine file kept as-is                                                                                                    |
| `./styles/tokens.css`                                                          | 241, 245                                       | Provenance comments                        | Document the Axons default overrides (spec 01 identity table)                                                             |
| `./package.json`                                                               | 2                                              | `"name": "axons"`                          | Chief pre-classified intentional (package name; rename would break lockfile/CI expectations)                              |
| `./package-lock.json`                                                          | 2, 8                                           | `"name": "axons"`                          | Same                                                                                                                      |
| `./specs/**` (01, 02, 03, 04, axons-version, index, request, status, upstream) | many                                           | Specs + tracker + version pin              | Model-facing, never localized; record the Axons provenance by design                                                      |
| `./status.md`                                                                  | 21, 65, 75, 79, 89, 93, 96, 143, 156, 157      | Tracker                                    | Records the demo-removal history                                                                                          |
| `./.opencode/axons-site-rules.md`, `./.opencode/skills/axons-site/SKILL.md`    | many                                           | Workspace rules/skill                      | Model-facing, never localized                                                                                             |
| `./opencode.json`                                                              | 57                                             | Filename reference to the rules file       | Intentional                                                                                                               |
| `./mockups/README.md`                                                          | 3                                              | Provenance note                            | Spec 04 req. 8 explicitly allows "mockups/README.md if it documents provenance"                                           |
| `.git/config`, `.git/logs/*`                                                   | —                                              | Git internals (upstream remote)            | Not project files                                                                                                         |

### RESIDUAL DEMO (user-visible strings in `messages/**` — see findings R1/R2)

| File                 | Line(s)  | Namespace                           | Content                                               | Status                                                                                                                       |
| -------------------- | -------- | ----------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `./messages/fr.json` | 132      | `faq.items[0].q`                    | "Qu'est-ce qu'Axons ?"                                | Dead code — read only by `components/home/Faq.tsx`, which nothing imports (grep: 1 hit, the definition itself)               |
| `./messages/en.json` | 132      | `faq.items[0].q`                    | "What is Axons?"                                      | Dead code — same                                                                                                             |
| `./messages/de.json` | 149, 531 | `faq.items[0].q`; `meta.home.title` | "Was ist Axons?" / "Axons - das Next.js-Boilerplate…" | Dead catalog once `NEXT_PUBLIC_LOCALES=fr,en` is set — **but no `.env.local` exists, so all 6 locales are currently served** |
| `./messages/es.json` | 149, 531 | same                                | same pattern                                          | same                                                                                                                         |
| `./messages/it.json` | 149, 531 | same                                | same pattern                                          | same                                                                                                                         |
| `./messages/pt.json` | 149, 531 | same                                | same pattern                                          | same                                                                                                                         |

Note: `fr.json`/`en.json` `meta.home` were already rewritten in Phase 4 (0 Axons hits there) — only the dead `faq` key remains in the two live catalogs.

## Finding R1 (Warning): Axons strings remain in `messages/**` (literal breach of spec 04 req. 8)

- **File**: the 6 catalogs above (10 mentions total).
- **Problem**: Spec 04 req. 8: "No user-visible string (`messages/**`, `content/**`, rendered pages) may mention Axons." Strictly, these are breaches. Context: spec 04 req. 6 explicitly decided to KEEP the demo namespaces ("no namespace is deleted in this spec") and req. 5 keeps dead home components on disk, so the keys were kept by design. They are not rendered today (`Faq.tsx` is dead code; de/es/it/pt catalogs become dead once the locale subset is set). But `messages-parity`-style future work and any future re-enablement would surface them.
- **Fix (chief decision needed)**: either (a) record these 10 mentions as accepted residuals in the phase report and purge them in a follow-up phase together with the dead `Faq.tsx`/`ComponentShowcase.tsx`/etc. components, or (b) delete the `faq.items[0]` Axons question and the 4 `meta.home.title` demo titles now. Option (b) touches engine-whitelisted namespaces (`faq` is in `i18n/client-messages.ts` l.11) — deleting keys is safe (next-intl tolerates missing keys only if not read; `Faq.tsx` would show the raw key if ever re-enabled). Recommend (a) + a status.md entry, since spec 04 chose to keep them.

## Finding R2 (Warning): the "dead catalog" status of de/es/it/pt is not materialized

- **File**: `.env.local` (absent), `.env.example` (tracked, `NEXT_PUBLIC_LOCALES=` empty).
- **Problem**: status.md l.89 records the human decision "NEXT_PUBLIC_LOCALES=fr,en" and calls de/es/it/pt "catalogues MORTS non servis une fois NEXT_PUBLIC_LOCALES=fr,en posé". But no `.env.local` exists in the working tree, so the engine default (all six served) applies: the Axons `meta.home.title` strings in de/es/it/pt are **currently user-visible** in the `<title>` of those locales' home pages (locally and on any deploy without the env var).
- **Fix**: create `.env.local` with `NEXT_PUBLIC_LOCALES=fr,en` (and set the same on Netlify) as part of Phase 5 close-out, then re-run the gate: the 4 dead catalogs become truly unserved. This also shrinks the build (fewer locales → fewer pages).

## Finding I1 (Info): `package.json` name "axons"

- Chief pre-classified as intentional. Impact: none user-visible (name never rendered). If renamed later, keep `package-lock.json` in sync and re-run `npm ci`.

## Finding I2 (Info): engine comments mentioning Axons

- `Hero.tsx:7`, `Logo.tsx:20,80`, `constants/site.ts:35`, `lib/articles/parse.ts:19,49`, `styles/tokens.css:241,245`, plus the 3 untracked `*.module.css` provenance headers. All comments, no user-visible strings. Keep as-is (they document why engine defaults were overridden — useful provenance).

## Finding I3 (Info): upstream registry

- `./specs/upstream.md` exists with the header format from the skill; spec 04 req. 8's eight entries were registered 2026-12-09 (status.md l.8 of specs/status.md). Nothing new required by this gate beyond R2 (env materialization is a site-side action, not an engine need).

## Deletion verification (spec 04 reqs. 1–4, 7)

All 7 expected paths verified absent (`Test-Path` → False):

1. `./content/articles/` ✅ (12 demo article files deleted, staged)
2. `./public/articles/` ✅ (`writing-articles/cover.svg` deleted, staged)
3. `./tests/e2e/articles.spec.ts` ✅
4. `./tests/e2e/articles-pagination.spec.ts` ✅
5. `./tests/e2e/comments.spec.ts` ✅
6. `./tests/e2e/api-run-output.spec.ts` ✅
7. `./capabilities/agents/json-demo.md` ✅

Plus the 3 `mockups/axons-{desktop,desktop-light,mobile}.png` deletions staged (spec 04 req. 7) ✅.

## `capabilities/agents/hello.md` check

- `id: hello` (l.2) ✅ — matches the file name convention; `json-demo.md` deleted ✅.
- Prompt rewritten for Atelier Chêne & Fil identity; 25-word cap respected; no prices, address, or hours embedded ✅.

## Uncommitted changes inventory (80 entries: 28 M / 21 D / 31 ??)

### Modified (28)

`.gitignore`, `.prettierignore`, `app/globals.css`, `app/icon.svg`, `capabilities/agents/hello.md`, `components/home/{FeatureStrip,Hero,Home,LatestArticles,ValueProps}.tsx`, `components/og/OgImage.tsx`, `components/ui/Logo.tsx`, `constants/site.ts`, `docs/styles.md`, `eslint.config.mjs`, `i18n/client-messages.ts`, `i18n/pathnames.ts`, `messages/{de,en,es,fr,it,pt}.json`, `styles/layout/header.css`, `styles/tokens.css`, `tests/unit/{collection-entry-archive,collection-listing-pages,site-identity}.test.tsx`

### Deleted (21)

`capabilities/agents/json-demo.md`, `content/articles/**` (12 files), `mockups/axons-{desktop,desktop-light,mobile}.png`, `public/articles/writing-articles/cover.svg`, `tests/e2e/{api-run-output,articles-pagination,articles,comments}.spec.ts`

### Untracked (31)

`.opencode/`, `app/[locale]/{appointment,craft,projects}/`, `components/appointment/`, `components/home/{FeatureStrip,Hero,Home,LatestArticles,ValueProps}.module.css`, `components/realisations/`, `content/realisations/`, `lib/appointment/`, `lib/realisations/`, `mockups/README.md`, `mockups/home.{png,webp}`, `opencode.json`, `public/home/`, `public/realisations/`, `specs/`, `status.md`, `styles/pages/appointment.css`, `tests/unit/{appointment-action,appointment-rate-limit-reference,appointment-validate,gallery-lightbox,logo-double-render,messages-parity,realisations-extra,realisations-listing}.test.{ts,tsx}`

All untracked site files mentioning "axons" were scanned (ripgrep, hidden included): only provenance comments in the 3 `*.module.css` files + infra files (`specs/**`, `status.md`, `.opencode/**`, `opencode.json`, `mockups/README.md`) — all classified intentional above. `content/` (site realisations) has zero Axons mentions ✅.
