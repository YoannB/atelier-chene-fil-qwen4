# Needs to report to Axons

What the site needs in the Axons engine (missing, bug, should move to Axons).
Never fixed in this site: one entry per need, see the skill axons-site for the format.

## Site-wide demo NOINDEX impossible on engine routes

- Date: 2026-12-09
- Type: missing
- Engine file(s): app/[locale]/{page,legal,privacy,cookies,sitemap}/page.tsx, app/[locale]/not-found.tsx, app/sitemap.ts, lib/seo.ts
- Need: a demo site must carry the notice « Site de démonstration — entreprise fictive » on every page and must not be indexed, but the engine offers no site-wide demo mode (noindex/robots) a derived site can enable without editing engine routes.
- Workaround in the site: the demo notice is delivered site-wide through the engine `footer.tagline` message key (the only universal free-text slot, rendered on every page); its canonical wording lives in the `common.demoNotice` key (spec 03 §10); noindex is left to deployment-level controls outside the engine.

## `pages` missing from the client-messages whitelist

- Date: 2026-12-09
- Type: missing
- Engine file(s): i18n/client-messages.ts (whitelist enforced by tests/unit/client-messages.test.ts + docs/i18n.md)
- Need: the appointment form is a client component that needs its `pages.appointment.*` labels/errors in the browser, but `pages` is not a client namespace.
- Workaround in the site: a server component reads the messages and passes the needed strings to the client form as props; the namespace stays out of the client bundle.

## `CreativeWork` absent from the collection schemaType union

- Date: 2026-12-09
- Type: missing
- Engine file(s): lib/articles/collections.ts (line 16: the `CollectionSchemaType` union)
- Need: the original spec §5 asks for `CreativeWork` JSON-LD on project pages; the engine union does not include it.
- Workaround in the site: `schemaType: "Article"` for the `realisations` collection (spec 02 §2).

## 404 renders no projects link

- Date: 2026-12-09
- Type: missing
- Engine file(s): app/[locale]/not-found.tsx (renders a single Button → `/`)
- Need: the original spec wants the 404 to link home and the projects.
- Workaround in the site: ship the engine 404 as-is; the `notFound.text` copy (spec 03) may mention the projects route (spec 02 §11 interim).

## Engine footer has no contact slots

- Date: 2026-12-09
- Type: missing
- Engine file(s): components/layout/Footer.tsx (renders only nav + tagline)
- Need: the footer should be able to render contact essentials (address, hours, phone, email).
- Workaround in the site: the single string `footer.tagline` carries the contact essentials in both locales (spec 03 §10 interim).

## `.env.example` cannot hold site demo defaults

- Date: 2026-12-09
- Type: missing
- Engine file(s): .env.example (engine config; its header forbids real values and the file is engine-protected)
- Need: a derived site needs a committed place for its fictional demo defaults (`LEGAL_*` etc.) so fresh clones, CI and Netlify render no blank tokens.
- Workaround in the site: the normative fictional values live in spec 03 §9 and are delivered through `.env.local` (gitignored) + Netlify environment variables.

## No site-side placement for a global banner nor for fonts

- Date: 2026-12-09
- Type: missing
- Engine file(s): app/[locale]/layout.tsx (page frame only: locale validation, `pickMessages`, `AppProviders`, Header/main/Footer/CookieBanner — no banner slot, no font wiring), styles/tokens.css (system stacks `--font-sans`/`--font-mono`, lines 30-31), lib/og/assets.ts (the engine's only real font pipeline: Geist TTF for OG images)
- Need: a derived site has no site-side placement for a global demo banner (the page frame is engine-protected and offers no banner slot), and no sanctioned way to load site web fonts (the engine ships system font stacks only; real web fonts would require editing the engine layout via `next/font`).
- Workaround in the site: the demo notice is delivered through the engine `footer.tagline` slot (no layout/engine edit); site web fonts are loaded via `@font-face` rules in the site-owned `styles/tokens.css` with the font files committed under `public/fonts/` (no `next/font`, no npm package).

## Engine listing cards render `alt=""` (decorative), front-matter alt never reaches the DOM

- Date: 2026-12-09
- Type: missing
- Engine file(s): components/content/ArticleCard.tsx (line 25: `alt=""`), components/content/ArticleTeaser.tsx (line 54: `alt=""`), components/content/CollectionPages.tsx (line 244: `alt=""`)
- Need: the original spec line 133 requires a meaningful alt text in both languages for every image; the engine listing cards/teasers hardcode `alt=""`, so listing cover images are decorative in the DOM even though the front matter carries meaningful alt.
- Workaround in the site: the site ships meaningful alt strings in front matter (data level, both locales); the listing DOM keeps `alt=""` because engine files are never modified; the a11y impact is mitigated because each card image sits next to the project-title link (the image is supplementary). The detail page and OG image can use the alt strings.

## Engine logo stylesheet hardcodes the demo green accent

- Date: 2026-12-09
- Type: missing
- Engine file(s): styles/ui/logo.css (`.logo__orbit`, `.logo__axon`, `.logo__pulse` stroke/fill `var(--accent-2)`)
- Need: the logo emblem colours should follow the site palette instead of hardcoding the demo green `--accent-2`, so a rebranded site does not have to override them.
- Workaround in the site: the oak emblem strokes/fills are overridden inline in `components/ui/Logo.tsx` (inline style beats the engine stylesheet).

## Header/Footer brand word duplicates the Logo wordmark

- Date: 2026-12-09
- Type: missing
- Engine file(s): components/layout/Header.tsx, components/layout/Footer.tsx (each renders `<Link className="brand"><Logo/><span>{SITE_NAME…}</span></Link>`)
- Need: the engine brand block renders the site name as text next to the Logo; when the Logo itself carries the wordmark (two-line serif lockup), the name appears twice. The engine should offer a way to render the brand word through the Logo only (or hide the text span).
- Workaround in the site: chief decision 2026-12-14 — the wordmark lives ONLY inside `components/ui/Logo.tsx` (identity file, spec 01 §2); the site fork deletes the engine text span from `Header.tsx`/`Footer.tsx` and the brand link's `aria-label`, so the brand link's accessible name comes from the Logo SVG's `role="img"` + `aria-label` (axe `.brand` label-content-name-mismatch resolved); the engine should offer a brand-mode switch (brand word via the Logo only) instead of forcing this engine-file divergence.

## site-identity test asserts the unescaped brand name in serialized HTML

- Date: 2026-12-10
- Type: bug
- Engine file(s): tests/unit/site-identity.test.tsx (line ~37)
- Need: the assertion compares the serialized HTML against the raw `&` of SITE_NAME, but React escapes attribute values (`&` → `&amp;`); the test fails at HEAD for any logo using `aria-label={SITE_NAME}` with an `&`.
- Workaround in the site: the assertion was fixed in place (one line, `&` → `&amp;`) to keep the light check green; the engine test should be fixed upstream.

## Collection listing factory has no server-side facet filter

- Date: 2026-12-10
- Type: missing
- Engine file(s): components/content/CollectionPages.tsx (collectionListing factory, line 144)
- Need: the projects listing (spec 02 section 4) requires a server-side category filter (chips + ?categorie= param, list reachable without JS); the engine collectionListing factory renders a flat paginated list with no facet support, so the site must own the listing page.
- Workaround in the site: site-owned app/[locale]/projects/page.tsx + pure module lib/realisations/listing.ts (parseCategoryParam, filterByCategory, sortNewestFirst); the engine factory stays untouched.

## Header nav links carry no hook to mark a primary CTA entry

- Date: 2026-12-11
- Type: missing
- Engine file(s): components/layout/Header.tsx (the HEADER_NAV map, lines 62-78)
- Need: the engine renders every header nav link with the same `site-nav__link` class and no data attribute, so a derived site cannot reliably mark one entry as the primary CTA (the site spec requires « Rendez-vous » visually highlighted). The href is no help either: the i18n layer localizes it per locale (/fr/rendez-vous vs /appointment), so no href selector is cross-locale. A `cta?: boolean` flag on the nav entry type, rendered as `data-cta` (or an extra class) on the `<Link>`, would give derived sites a stable hook.
- Workaround in the site: none — the site harmonized all header menu links on 2026-12-14 (the mockup shows a uniform menu, so the « Rendez-vous » entry no longer needs a highlighted treatment); the `:last-of-type` override was removed from styles/layout/header.css. Entry kept for the record should a future spec require a highlighted CTA entry again.

## Client-messages whitelist has no site extension point

- Date: 2026-12-12
- Type: missing
- Engine file(s): i18n/client-messages.ts (the CLIENT_MESSAGES set)
- Need: derived sites add client components that need translated namespaces (this site added `process` and `valueProps` for its home composition). CLIENT_MESSAGES is a fixed engine set, so every new client namespace forces an engine edit; a documented extension point (site-owned allowlist merged in, or per-namespace opt-in) would let derived sites grow without touching engine files.
- Workaround in the site: `process` and `valueProps` added in place to the CLIENT_MESSAGES set (additive, deliberate change, human-approved 2026-12-12); the edit is kept when merging upstream.

## Derived site has no sanctioned ignore slot for its working folder

- Date: 2026-12-13
- Type: missing
- Engine file(s): .gitignore, eslint.config.mjs (app/global-ignores block), .prettierignore
- Need: a derived site keeps a working folder (this site: ./tmp/ with disposable sharp scripts/images, kept until project end) that must be ignored by git, ESLint and Prettier; the engine config files ship no entry for it, and flat-config ESLint does not read .gitignore, so an untracked working folder pollutes git status and breaks the final gate.
- Workaround in the site: chief decision 2026-12-13 — minimal in-place edit, one line per engine config file (`/tmp/` in .gitignore, `"tmp/**"` in the eslint.config.mjs app/global-ignores ignores array, `tmp/` in .prettierignore); the edits are additive and kept when merging upstream.

## Engine unit tests hard-depend on the demo articles collection being enabled

- Date: 2026-12-13
- Type: bug
- Engine file(s): tests/unit/collection-listing-pages.test.tsx (lines 64-66: the `plain`/`small`/`off` fixtures spread `site.ARTICLES_COLLECTION`, so they inherit its `enabled`; line 68: the `getCollection` mock falls through to the real `site.getCollection("articles")`; lines 116/120: default id `"articles"`), tests/unit/collection-entry-archive.test.tsx (line 77: `collectionEntry("articles")`)
- Need: these two test files use the demo `articles` collection as an in-memory fixture and assume `ARTICLES_COLLECTION.enabled === true`. A derived site whose spec mandates `ARTICLES_ENABLED = false` (so `/fr/articles` returns 404, docs/articles.md → Turning the section off) fails 12 unit tests with `Error: notFound` from components/content/CollectionPages.tsx:68. Engine unit tests must be flag-independent: build self-contained fixture collections (like the existing `off` fixture does) or skip when the collection is disabled. Causality proven on the site: flipping the flag to `true` makes both files pass 24/24.
- Workaround in the site: chief decision 2026-12-13 (Option B, human-approved) — minimal additive patch to the two engine test files: import `ARTICLES_ENABLED` from `@/constants/site` and guard the affected describes with `describe.skipIf(!ARTICLES_ENABLED)` (the Vitest-native equivalent of the engine's own e2e guard `test.skip(!ARTICLES_ENABLED, …)` used in tests/e2e/a11y.spec.ts and og-images.spec.ts). The unit gate is now 920 passed | 22 skipped, 0 failed, with the flag `false`. The engine should adopt the same flag-independent pattern upstream (self-contained fixture collections, or a skip guard like the e2e specs).

## Demo home CSS cannot be dropped by a derived site

- Date: 2026-12-13
- Type: enhancement
- Engine file(s): app/globals.css (lines 20-22 and 30-33: hard @imports of the seven Axons demo home stylesheets ./styles/home/{hero,roulette,showcase,seo-resources,value-props,feature-strip,faq}.css)
- Need: the engine manifest app/globals.css hard-imports the demo home CSS, so a derived site cannot drop it without editing an engine file (derived sites must not modify engine files); the engine should make this CSS removable for derived sites (e.g. an optional/conditional import slot, or a documented "demo home CSS" toggle in the manifest).
- Workaround in the site: chief decision 2026-12-13 (Option 2, human-approved) — keep ./styles/home/ and app/globals.css as-is; the dead demo CSS ships harmlessly (a few KB in the bundle).

## Engine e2e specs assume a cookie banner a no-ads derived site never shows

- Date: 2026-12-14
- Type: bug
- Engine file(s): tests/e2e/site-config.spec.ts ("Manage my cookies" reopens the banner), tests/e2e/home-persistence.spec.ts (cookie consent persists after reload)
- Need: these engine e2e specs unconditionally expect the cookie banner, but the banner only renders when a consent-requiring tracker is configured (CONSENT_REQUIRED: GTM id set OR ads enabled OR comments enabled). A derived site with no advertising, no GTM and no comments (NEXT_PUBLIC_ADS_ENABLED=false) never shows the banner, so these specs fail on such a site. They should be flag-independent, exactly like the engine's own ARTICLES_ENABLED guards (test.skip(!ARTICLES_ENABLED, …) in tests/e2e/a11y.spec.ts and og-images.spec.ts).
- Workaround in the site: human decision 2026-12-14 — the same guard applied in place in the two engine spec files: import CONSENT_REQUIRED from @/constants/site and test.skip(!CONSENT_REQUIRED, …) on the banner-expecting tests (the Vitest/Playwright-native equivalent of the engine's ARTICLES_ENABLED guard).

## Engine e2e specs assume the Axons demo homepage and locales a derived site does not serve

- Date: 2026-12-14
- Type: bug
- Engine file(s): tests/e2e/home-ai.spec.ts (deleted here), tests/e2e/home.spec.ts, tests/e2e/button-link.spec.ts, tests/e2e/site-config.spec.ts, tests/e2e/support/ai.ts (now unused)
- Need: these engine e2e specs hardcode the Axons demo homepage's content — the #showcase terminal section and its « Test the AI » button (all of home-ai.spec.ts; the #showcase terminal/tab tests in site-config.spec.ts) and the hero demo CTA (button-link.spec.ts) — and assume the engine serves the full locale set including de (the /de/a/b 404 case in site-config.spec.ts). A derived site that replaces the demo home with its own (Atelier Chêne Fil: hero → appointment, realisations listing) and serves only fr/en has none of these anchors, so the specs fail. Engine e2e specs should be demo-homepage-independent and locale-flag-independent (guard or scope the demo-content and locale-dependent assertions the way the engine already guards ARTICLES_ENABLED / CONSENT_REQUIRED), so derived sites do not have to curate engine specs in place.
- Workaround in the site: human decision C 2026-12-14 — curated the engine e2e specs in place: deleted tests/e2e/home-ai.spec.ts (the #showcase AI button no longer exists on this home); rewrote the structural test in tests/e2e/home.spec.ts and the hero test in tests/e2e/button-link.spec.ts around this site's appointment CTA (role-based locator, localized href via the localized() helper in tests/e2e/support/pathnames.ts); removed the #showcase terminal/tab tests and the unserved de-locale 404 case from tests/e2e/site-config.spec.ts. tests/e2e/support/ai.ts (the #showcase helper) is now unused and kept untouched. The engine specs should be made demo-independent upstream.

## npm audit reports 2 moderate vulnerabilities in the shared dependency tree (Storybook chain)

- Date: 2026-12-14
- Type: bug
- Engine file(s): package.json / package-lock.json (dependency chain: @storybook/nextjs-vite@10.6.6 → @storybook/react-vite@10.6.6 → @joshwooding/vite-plugin-react-docgen-typescript@0.7.0 → glob@13.0.7 → nested minimatch)
- Need: `npm audit` at the DoD gate (2026-12-14, étape 7) reports exactly 2 moderate vulnerabilities, both transitive via the Storybook Vite plugin chain: `glob` <=14.0.5 (advisories GHSA-qxr8-q827-836c, GHSA-c6wh-w8c3-cv3g) and `minimatch` 7.0.0-11.0.7 (advisories GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4). Axons upstream shares the same dependency tree, so the same findings apply there; upstream should resolve them (npm audit fix, or targeted overrides/resolutions) so derived sites inherit a clean audit.
- Workaround in the site: none applied — the measurement is recorded here (DoD gate étape 7, 2026-12-14); `npm audit fix` is available but was deliberately NOT run (it would modify package-lock.json, which CI and Netlify consume via npm ci); human decision pending on whether to fix here or upstream.

## Unit test locales.test.ts fails whenever a derived site sets NEXT_PUBLIC_LOCALES in CI

- Date: 2026-12-14
- Type: bug
- Engine file(s): tests/unit/locales.test.ts (line 45: `expect(LOCALES).toEqual(SUPPORTED_LOCALES)`), i18n/locales.ts (line 31: the module-level `LOCALES` reads `process.env.NEXT_PUBLIC_LOCALES` at import time)
- Need: tests/unit/locales.test.ts asserts the module-level `LOCALES` constant equals the full `SUPPORTED_LOCALES` set, which only holds when `NEXT_PUBLIC_LOCALES` is unset. Every derived site serving a subset of locales must set `NEXT_PUBLIC_LOCALES` in its CI (the engine i18n docs recommend exactly that), and then the engine's own unit test fails in that site's CI. Engine unit tests should be environment-independent: stub/restore the variable inside the test (`vi.stubEnv`), or test `resolveLocales` purely without asserting the module-level constant — the same class of fix as the `ARTICLES_ENABLED`/`CONSENT_REQUIRED` guards the engine already uses in its e2e specs.
- Workaround in the site: fixed in place 2026-12-14 — the two locale variables (`NEXT_PUBLIC_LOCALES`, `NEXT_PUBLIC_DEFAULT_LOCALE`) moved from the job-level `env:` block to step-level `env:` blocks on the Build, both E2E and Storybook build steps; the Unit tests step deliberately sees no locale variables, matching local dev (Vitest does not load `.env.local` into `process.env`). The engine test should be made environment-independent so derived sites do not have to curate the workflow.

## LanguageSwitcher cannot list non-served locales as disabled `soon` entries

- Date: 2026-12-14
- Type: enhancement
- Engine file(s): components/ui/LanguageSwitcher.tsx, i18n/locales.ts (`SUPPORTED_LOCALES` vs the served subset), messages/*.json (the `soon` key)
- Need: the engine v0.1.0 LanguageSwitcher listed every `SUPPORTED_LOCALE` with `disabled={!l.active}` and an `<em className="lang__soon">` label; v0.3.0 replaced that with a served-only list (`LOCALES.filter((l) => l.active)`) and removed the soon/disabled affordance. A derived site whose spec wants all supported locales visible (non-served ones shown disabled with a `soon` marker) cannot get that behaviour without editing engine files; the engine should make it an option (e.g. a site-config flag such as `showAllLocales`, or a documented toggle) rather than a hard removal, so derived sites can choose.
- Workaround in the site: the site fork restored the v0.1.0 behaviour in place on 2026-12-14: the switcher maps every `LOCALES` entry with `disabled` + the `soon` label, the `soon` key was added to all six message catalogs, and the disabled-entry styles were added to styles/ui/language-switcher.css. The engine should offer the option so derived sites do not have to fork the component.
