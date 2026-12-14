# [04] - Demo Removal & Upstream Registry

## Objective

Remove every Axons demo artifact from the site (articles collection content, demo-dependent e2e specs, the demo AI agent), freeze the message-namespace protocol with per-namespace grep evidence, and register the eight engine gaps in the living registry `./specs/upstream.md` (six discovered by specs 01–03, plus entries 7–8 from the 2026-12-09 corrections). This spec also defines the final gate (`git grep -il axons`) and the deletion order that keeps the repo green after every step. It does not redefine the identity rewrite (spec 01), the page build (spec 02) or the copy (spec 03).

## Technical Requirements

### 1. Disable the articles collection (engine behaviour, zero engine edits)

- Set `ARTICLES_ENABLED = false` in `./constants/site.ts` (identity file; the file is rewritten in place at the identity phase — the flag value is normative here whoever writes it). Per `docs/articles.md`, the engine then returns 404 on every `/articles*` route and hides the collection's nav entries automatically. No engine file is edited to achieve this.
- DELETE the demo content (README §3): `content/articles/writing-articles/` and `content/articles/architecture-tour/` — 12 files (2 collections × 6 locales de/en/es/fr/it/pt) — then remove the now-empty `content/articles/` directory. DELETE `public/articles/writing-articles/cover.svg` (the only file under `public/articles/`; remove the directory too).
- Verified safe: no unit test reads `content/articles/` from disk (`tests/unit/comments.test.ts` uses inline slug strings; `components/content/ArticleBody.stories.tsx` uses inline fixtures). `npm run test` stays green after the deletion.
- KEEP the engine route files under `app/[locale]/articles/` untouched (engine, never modify). The flag makes them 404; deleting engine routes is forbidden.
- The site's own collection `realisations` (spec 02) is the only published collection. Other `ARTICLES_*` constants stay as the engine ships them unless specs 01/02 explicitly rewrite them.

### 2. DELETE demo-dependent e2e specs

- DELETE (README §3 authorises): `tests/e2e/articles.spec.ts`, `tests/e2e/articles-pagination.spec.ts`, `tests/e2e/comments.spec.ts` — they assert against the demo articles (`architecture-tour`, `writing-articles` slugs) and demo comments; the content they test no longer exists, so they cannot be adapted.
- DELETE: `tests/e2e/api-run-output.spec.ts` — it tests the `json-demo` agent's `output: json` contract and the quota enforcement under `next dev`; the agent is deleted (requirement 3). Coverage lost: the e2e proof of quota enforcement; `tests/unit/quota-core.test.ts` keeps the unit coverage of the quota logic. If the site's own AI agent ships (optional lot, spec 02 §13), that lot recreates an equivalent e2e against the site agent.
- KEEP the adaptive/self-skipping specs: `a11y.spec.ts`, `og-images.spec.ts`, `client-messages.spec.ts`, `teaser-links.spec.ts`, `site-config.spec.ts`, `scrollbars.spec.ts`, `home*.spec.ts`, `splash`, `theme-flash`, `button-link`, `api-run`. Rule: each kept spec must be grep-verified to hold no demo-content reference (`architecture-tour`, `writing-articles`, demo home strings); a kept spec that hard-codes demo copy is adapted to the site copy (spec 03) or deleted under the same authorisation. E2E specs are exercised by the full DoD (`npm run test:e2e`) at phase end, not by the per-step light checks.

### 3. Capabilities

- DELETE `capabilities/agents/json-demo.md` (demo agent).
- REWRITE IN PLACE `capabilities/agents/hello.md` (identity file): the engine route `app/api/hello/route.ts` and `tests/e2e/support/ai.ts` depend on the agent id `hello` — the id must survive; the prompt content becomes the site's (demo notice + site identity context per spec 01).
- KEEP `capabilities/skills/i18n-copy/SKILL.md` (engine copy tooling).
- If the optional AI helper lot ships (spec 02 §13), the site adds its own capability file under `capabilities/` (identity area), governed by `docs/ai-capabilities.md`; it is a new file, not a modification of an engine one.

### 4. Engine files — never modify (protection list)

The demo removal only deletes the files listed in requirements 1–3 and rewrites identity files in place. Never modify: `proxy.ts.disabled`, `app/api/hello/route.ts`, `app/api/dev/reset-quota/route.ts`, `app/[locale]/articles/**`, `app/sitemap.ts`, `app/[locale]/not-found.tsx`, `components/layout/**`, `components/content/**`, `components/ui/**` (except `Logo.tsx`, identity), `lib/**`, `i18n/client-messages.ts`, `docs/**`, `tests/unit/**`, `.storybook/**`, and every config file. CLARIFICATION (2026-12-09): this protection list covers EXISTING engine files only — they are never modified. New site-owned files MAY be created under `lib/realisations/`, `lib/appointment/`, `components/realisations/`, `components/appointment/` and new test files under `tests/unit/`; creating a new file inside a protected directory is not a modification of an engine file.

### 5. `components/home/*` — keep on disk as dead code

- The home composition is rewritten at Lot 3 (spec 02). The Axons home components the site's home no longer uses (`Hero.tsx`, `ComponentShowcase.tsx`, `TerminalShowcase.tsx`, `HeroRoulette.tsx`, `SeoResources.tsx`, `ValueProps.tsx`, `FeatureStrip.tsx`, `Faq.tsx`, `LatestArticles.tsx`) stay on disk: dead code is harmless, and deletion cascades (imports + unit tests, e.g. `tests/unit/seo-resources.test.tsx` imports `SeoResources`).
- Rule for any future cleanup: deleting a home component requires deleting its unit test in the same step and re-running the light checks. Not required by this spec.

### 6. Message namespace protocol

- Protocol: a namespace may only be deleted when a repo-wide grep (both the quoted-key form `t("ns")` / `useTranslations("ns")` and the hook form) proves zero readers. Namespaces read by engine files are never deleted. The engine whitelist in `i18n/client-messages.ts` (aiNotice, comments, common, cookie, errors, faq, features, footer, hero, nav, notFound, seo, showcase, theme) is an engine file — never edit it; the `pages` gap is upstream entry 2.
- Verdict table (strict-grep evidence, 2026-12-09):

| Namespace     | Readers                                                                                                                                                                                                                       | Verdict                                                           |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `nav`         | engine (layout/Header, layout/Footer, ui/Breadcrumb, app/[locale]/sitemap/page) + identity (constants/site.ts)                                                                                                                | KEEP                                                              |
| `hero`        | engine (ui/LimitBadge, ui/ScrollCue) + identity (home/Hero)                                                                                                                                                                   | KEEP                                                              |
| `showcase`    | engine (app/[locale]/{sitemap,privacy,legal,cookies}/page, content/CollectionPages, ui/CopyButton, ui/LanguageSwitcher, ui/ResetLimiterButton, ui/material/Dialog) + identity (home/TerminalShowcase, home/ComponentShowcase) | KEEP                                                              |
| `aiNotice`    | engine (ui/AiNotice)                                                                                                                                                                                                          | KEEP                                                              |
| `seo`         | identity only (home/ValueProps, home/SeoResources, constants/site.ts, tests/unit/seo-resources.test.tsx)                                                                                                                      | conditionally dead after Lot 3; keys stay (dead copy is harmless) |
| `features`    | identity only (home/FeatureStrip)                                                                                                                                                                                             | conditionally dead after Lot 3; keys stay                         |
| `faq`         | identity only (home/Faq)                                                                                                                                                                                                      | conditionally dead after Lot 3; keys stay                         |
| `footer`      | engine (layout/Footer)                                                                                                                                                                                                        | KEEP                                                              |
| `cookie`      | engine (layout/Footer, CookieBanner)                                                                                                                                                                                          | KEEP                                                              |
| `theme`       | engine (ui/ThemeToggle)                                                                                                                                                                                                       | KEEP                                                              |
| `errors`      | engine (hooks/use-ai-call)                                                                                                                                                                                                    | KEEP                                                              |
| `common`      | engine (Loader, ToastRegion, material/Button, app/[locale]/layout) + identity (home/SeoResources)                                                                                                                             | KEEP                                                              |
| `pages`       | engine (app/[locale]/{legal,sitemap,cookies,privacy}/page) + identity (constants/site.ts)                                                                                                                                     | KEEP (whitelist gap → upstream entry 2)                           |
| `notFound`    | engine (app/[locale]/not-found)                                                                                                                                                                                               | KEEP                                                              |
| `meta`        | engine (app/[locale]/page) + identity (constants/site.ts OG_PAGES)                                                                                                                                                            | KEEP                                                              |
| `entryStatus` | engine (content/CollectionPages, content/ArticleFeed)                                                                                                                                                                         | KEEP                                                              |
| `pagination`  | engine (content/CollectionPages)                                                                                                                                                                                              | KEEP                                                              |
| `comments`    | engine (content/EntryComments)                                                                                                                                                                                                | KEEP                                                              |

- Outcome: **no namespace is deleted by this spec.** The three identity-only namespaces (`seo`, `features`, `faq`) become dead copy once Lot 3 drops them from the home composition; their keys remain in `messages/*.json` and may only be removed later under the grep protocol above.

### 7. Mockups

- The Axons mockups (`mockups/axons-desktop.png`, `mockups/axons-desktop-light.png`, `mockups/axons-mobile.png`) are already deleted in the working tree (staged); commit the deletions as part of the demo-removal step.
- KEEP the site mockups: `mockups/README.md`, `mockups/home.png`, `mockups/home.webp` (normative references for specs 01/03).

### 8. Final gate

- After all deletions: `git grep -il axons` (excluding `node_modules`) must show only intentional mentions: `README.md` (the Axons README, identity rewrite per spec 01), `docs/**` (engine docs), `.opencode/**`, `specs/**`, `AGENTS.md`, engine files kept as-is whose comments mention Axons, and `mockups/README.md` if it documents provenance. No user-visible string (`messages/**`, `content/**`, rendered pages) may mention Axons.
- Light checks per deletion step (skill rule 7): `npm run typecheck && npm run lint && npm run test`. The full DoD (`build`, `test:e2e`, `storybook:build`) runs once at phase end.

### 9. Deletion order (repo stays green after every step)

1. Set `ARTICLES_ENABLED = false` in `constants/site.ts`. Light check.
2. DELETE `content/articles/` (12 files) and `public/articles/writing-articles/cover.svg`. Light check (verified: no unit test reads these paths).
3. DELETE the four e2e specs of requirement 2. Light check (e2e specs are not exercised by vitest; they are grep-verified for demo references instead).
4. DELETE `capabilities/agents/json-demo.md`. Light check.
5. Commit the staged Axons mockup deletions together with the demo-removal step.
6. Run the final gate (requirement 8) and record the hit-classification table in the phase report. Residual user-visible mentions are fixed by the identity-phase rewrites (specs 01/03) if any remain.

### 10. Upstream entries — living registry `./specs/upstream.md`

Append exactly these eight entries (format per the `axons-site` skill: `## <title>`, then `- Date: 2026-12-09`, `- Type: missing | bug | should-move-to-axons`, `- Engine file(s):`, `- Need:`, `- Workaround in the site:`):

1. **Site-wide demo NOINDEX impossible on engine routes** — Type: missing. Engine files: `app/[locale]/{page,legal,privacy,cookies,sitemap}/page.tsx`, `app/[locale]/not-found.tsx`, `app/sitemap.ts`, `lib/seo.ts`. Need: a demo site must carry the notice « Site de démonstration — entreprise fictive » on every page and must not be indexed, but the engine offers no site-wide demo mode (noindex/robots) a derived site can enable without editing engine routes. Workaround: the demo notice is delivered site-wide through the engine `footer.tagline` message key (the only universal free-text slot, rendered on every page); its canonical wording lives in the `common.demoNotice` key (spec 03 §10); noindex is left to deployment-level controls outside the engine.
2. **`pages` missing from the client-messages whitelist** — Type: missing. Engine file: `i18n/client-messages.ts` (whitelist enforced by `tests/unit/client-messages.test.ts` + `docs/i18n.md`). Need: the appointment form is a client component that needs its `pages.appointment.*` labels/errors in the browser, but `pages` is not a client namespace. Workaround: a server component reads the messages and passes the needed strings to the client form as props; the namespace stays out of the client bundle.
3. **`CreativeWork` absent from the collection `schemaType` union** — Type: missing. Engine file: `lib/articles/collections.ts` (line 16: the `CollectionSchemaType` union). Need: original spec §5 asks for `CreativeWork` JSON-LD on project pages; the engine union does not include it. Workaround: `schemaType: "Article"` for the `realisations` collection (spec 02 §2).
4. **404 renders no projects link** — Type: missing. Engine file: `app/[locale]/not-found.tsx` (renders a single Button → `/`). Need: the original spec wants the 404 to link home **and** the projects. Workaround: ship the engine 404 as-is; the `notFound.text` copy (spec 03) may mention the projects route (spec 02 §11 interim).
5. **Engine footer has no contact slots** — Type: missing. Engine file: `components/layout/Footer.tsx` (renders only nav + tagline). Need: the footer should be able to render contact essentials (address, hours, phone, email). Workaround: the single string `footer.tagline` carries the contact essentials in both locales (spec 03 §10 interim).
6. **`.env.example` cannot hold site demo defaults** — Type: missing. Engine file: `.env.example` (engine config; its header forbids real values and the file is engine-protected). Need: a derived site needs a committed place for its fictional demo defaults (`LEGAL_*` etc.) so fresh clones, CI and Netlify render no blank tokens. Workaround: the normative fictional values live in spec 03 §9 and are delivered through `.env.local` (gitignored) + Netlify environment variables.
7. **No site-side placement for a global banner nor for fonts** — Type: missing. Engine files: `app/[locale]/layout.tsx` (page frame: locale validation, `pickMessages`, `AppProviders`, Header/main/Footer/CookieBanner — no banner slot, no font wiring), `styles/tokens.css` (system stacks `--font-sans`/`--font-mono`, lines 30–31), `lib/og/assets.ts` (the engine's only real font pipeline: Geist TTF for OG images). Need: a derived site has no site-side placement for a global demo banner (the page frame is engine-protected and offers no banner slot), and no sanctioned way to load site web fonts (the engine ships system font stacks only; real web fonts would require editing the engine layout via `next/font`). Workaround: the demo notice is delivered through the engine `footer.tagline` slot (no layout/engine edit); site web fonts are loaded via `@font-face` rules in the site-owned `styles/tokens.css` with the font files committed under `public/fonts/` (no `next/font`, no npm package).
8. **Engine listing cards render `alt=""` (decorative), front-matter alt never reaches the DOM** — Type: missing. Engine files: `components/content/ArticleCard.tsx` (line 25: `alt=""`), `components/content/ArticleTeaser.tsx` (line 54: `alt=""`), `components/content/CollectionPages.tsx` (line 244: `alt=""`). Need: the original spec line 133 requires a meaningful alt text in both languages for every image; the engine listing cards/teasers hardcode `alt=""`, so listing cover images are decorative in the DOM even though the front matter carries meaningful alt. Workaround: the site ships meaningful alt strings in front matter (data level, both locales); the listing DOM keeps `alt=""` because engine files are never modified; the a11y impact is mitigated because each card image sits next to the project-title link (the image is supplementary). The detail page and OG image can use the alt strings.

## Files to Create/Modify

- `./specs/04-demo-et-upstream.md` — this spec (architect deliverable).
- `./specs/upstream.md` — append the eight entries of requirement 10 (living registry).
- `./constants/site.ts` — identity: `ARTICLES_ENABLED = false` (requirement 1).
- DELETE `./content/articles/` — 12 demo markdown files (requirement 1).
- DELETE `./public/articles/writing-articles/cover.svg` — the only file under `public/articles/` (requirement 1).
- DELETE `./tests/e2e/articles.spec.ts`, `./tests/e2e/articles-pagination.spec.ts`, `./tests/e2e/comments.spec.ts`, `./tests/e2e/api-run-output.spec.ts` (requirement 2).
- DELETE `./capabilities/agents/json-demo.md` (requirement 3).
- REWRITE IN PLACE `./capabilities/agents/hello.md` — identity; the agent id `hello` survives (requirement 3; content per spec 01).
- Commit the already-staged deletions of `./mockups/axons-{desktop,desktop-light,mobile}.png` (requirement 7).
- Engine files of requirement 4 are **never modified**; `./components/home/*` and `./tests/unit/seo-resources.test.tsx` stay on disk (requirement 5).

## Dependencies to Install

- None — this spec only deletes demo files, rewrites identity files in place and updates trackers.

## Validation Criteria

- [ ] `ARTICLES_ENABLED = false`; `/fr/articles`, `/en/articles` and a demo article slug return 404; no articles entry appears in the header/footer nav (engine hides it automatically).
- [ ] The deleted files no longer exist; `npm run typecheck && npm run lint && npm run test` pass after each deletion step (light checks, skill rule 7).
- [ ] No kept e2e spec references demo content: `git grep` for `architecture-tour` and `writing-articles` under `tests/` returns nothing outside the deleted files' history.
- [ ] The namespace verdict table of requirement 6 holds: every KEEP verdict has grep evidence; no namespace is deleted; the engine whitelist file is untouched.
- [ ] `./specs/upstream.md` holds exactly the eight entries of requirement 10 in the registry format.
- [ ] The final gate `git grep -il axons` shows only intentional mentions (hit-classification table recorded in the phase report).
- [ ] Trackers updated: spec 04 → « Terminé » in `./specs/index.md` and `./specs/status.md`; the atomic task list written in `./status.md`.

## Test Objectives

- Test 1 (grep gate): after the deletions, `git grep -il axons` classifies every hit as intentional (README.md, docs/**, .opencode/**, specs/**, AGENTS.md, engine comments kept as-is) or residual; residual user-visible mentions are reported to the chief, never silently fixed in engine files.
- Test 2 (unit): `npm run test` stays green after each deletion step — no unit test imports or reads a deleted file (verified by the grep of requirement 1 and the kept-spec rule of requirement 2).
- Test 3 (e2e, phase end): `/fr/articles*` and `/en/articles*` return 404; the home renders the site composition; the header nav shows exactly the site entries (Réalisations, Savoir-faire, Rendez-vous + language switch + theme toggle).
- Test 4 (e2e, phase end): the kept adaptive specs (`a11y`, `og-images`, `client-messages`, `teaser-links`, `site-config`, `scrollbars`, `home*`, `splash`, `theme-flash`, `button-link`, `api-run`) pass against the site copy without demo references.
- Test 5 (registry): `./specs/upstream.md` parses as eight well-formed entries (title, Date, Type, Engine file(s), Need, Workaround); the chief lists them to the human at phase end.
