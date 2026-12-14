# [02] - Pages

## Objective

Define every public page of « Atelier Chêne & Fil » and its localized routes: the projects listing/detail/pagination (`/realisations`), the craft page (`/savoir-faire`), the appointment page and its shared form (`/rendez-vous`), the home composition mapped onto the existing Axons components, and the site navigation. This spec covers the route table (`i18n/pathnames.ts`), the collection wiring (`constants/site.ts`), the front-matter contract, and the browser+server validation contract of the appointment form. Actual copy (`messages/*.json`), the 9 project entries, images and legal texts belong to spec 03; the Axons demo removal (articles) belongs to spec 04.

## Technical Requirements

### 1. Localized route table (`i18n/pathnames.ts` — identity file)

- Add five logical keys following the existing structure (each key maps locale → URL segment; the logical key is English and equals the app folder name under `app/[locale]/`):
    - `"/projects"` → fr `/realisations`, en `/projects`
    - `"/projects/[slug]"` → fr `/realisations/[slug]`, en `/projects/[slug]`
    - `"/projects/page/[n]"` → fr `/realisations/page/[n]`, en `/projects/page/[n]`
    - `"/craft"` → fr `/savoir-faire`, en `/craft`
    - `"/appointment"` → fr `/rendez-vous`, en `/appointment`
- The new keys map **fr + en only** (served locales = fr, en; no other locale is served — spec 01 requirement 1). Existing engine keys (`/`, `/sitemap`, `/legal`, `/privacy`, `/articles`, `/articles/[slug]`, `/articles/page/[n]`, `/cookies`) are untouched by this spec; the fate of `/articles*` belongs to spec 04.
- The localized segments (`/realisations`, `/savoir-faire`, `/rendez-vous`) appear in code **only inside `pathnames.ts`**; every other file uses logical keys and the `StaticHref` typing keeps applying. FR is the default locale (unprefixed URLs), EN under `/en/...` via the engine `localePrefix: "as-needed"` behaviour.

### 2. Projects collection (`constants/site.ts` — identity file)

- Add `REALISATIONS_COLLECTION: CollectionConfig` and register it in `COLLECTIONS`:
    - `id: "realisations"`, `enabled: true`
    - `href: "/projects"`, `itemHref: "/projects/[slug]"`, `pageHref: "/projects/page/[n]"`
    - `namespace: "pages.projects"` (messages namespace for listing/detail copy)
    - `schemaType: "Article"` — the engine `CollectionSchemaType` union does not include `"CreativeWork"` (original spec §5 asks for it); engine gap → upstream entry (spec 04 records it).
    - `pageSize: 6` — resolves the source contradiction (§4.2 « pagination when there are more than 9 projects » vs §5 « 9 demo projects … so pagination shows a second page »): 9 entries → 6 + 3 = 2 pages, satisfying §5 and §4.2 together.
    - `comments`: engine default (inactive without a Disqus shortname). No badge rules (`newForDays`/`archiveBefore`): the original spec does not ask for New/Archive badges on projects.
- `validateCollections` passes; `getCollection("realisations")` resolves. The engine sitemap.xml and HTML sitemap pick the enabled collection up automatically (via `ENABLED_COLLECTIONS` / `HIDDEN_HREFS`) — no extra work.
- `ARTICLES_*` constants are untouched here (demo removal = spec 04).

### 3. Front-matter contract (entries themselves are written in spec 03)

- Engine content layout: `content/realisations/<id>/<locale>.md` — one folder per project, `fr.md` + `en.md`. 9 projects × 2 locales = 18 files. The `slug` is per-locale front matter (kebab-case, `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`); the fr and en slugs may differ, which powers the engine slug-aware language switcher.
- Engine reserved fields per entry: `title`, `slug`, `date` (ISO — the **end of the work**), `description` (one sentence: SEO description + card text), `image` (site-absolute public path = the cover photo). **Mapping decision:** the original spec §5 calls the cover field `cover`; the engine reserved field is `image` (metadata, JSON-LD and OG all read it) → front matter uses `image`, and this mapping is documented here so spec 03 writes the right keys.
- Site extension fields — `category` (one of `stairs|kitchen|storage|door|furniture|outdoor`), `city`, `wood`, `duration`, `gallery` (3–6 image paths) — land in `Article.extra` (the engine passes unknown front-matter keys through unvalidated by design: « narrowing them is the derived site's job »).
- A **site-owned pure module** (e.g. `lib/realisations/extra.ts`) narrows and validates `extra` fail-fast at build/dev time with the file path in the error message (same spirit as `lib/articles/parse.ts`): `category` ∈ the six values, `gallery` length 3–6, `city`/`wood`/`duration` non-empty strings, `date` valid ISO. Invalid front matter → build error, never a silently missing page.

### 4. Projects listing (`app/[locale]/projects/page.tsx` — site-owned)

- Server-rendered grid of project cards, **newest first** (`date` descending): each card = photo, title, month + year (formatted through next-intl), category label, linking to the entry via `itemHref`.
- Category filter chips: Tous, Escaliers, Cuisines, Rangements, Portes, Mobilier, Extérieur (labels from `pages.projects.categories.*`).
- The filter is **server-side via query param**: `?categorie=<category-key>` (English keys `stairs`, `kitchen`, …). « Tous » = no param. Chips are plain `<a>` links → the full list stays reachable without JavaScript (§4.2 hard requirement). Unknown/invalid param value → show the full list (never a 500).
- Pagination through the engine `FeedPager` (`pageHref` declared in the collection; 9 entries → 2 pages). Filtered views never paginate (no category holds more than 6 entries with 9 demo projects).
- Namespace `pages.projects`: keys `title`, `intro`, `empty`, `viewAll` (« Toutes nos réalisations »), `categories.*`; engine `pagination` namespace for pager copy.
- Deviation note: the engine `collectionListing` factory has no category filter, so this route is site-owned rendering reusing engine parts (`ArticleBody`/card pieces, `getEntries`, `FeedPager`, `StaticPage` shell) rather than pure delegation. The engine factory stays available untouched.

### 5. Projects detail (`app/[locale]/projects/[slug]/page.tsx` — site-owned)

- Site-owned rendering (the engine `collectionEntry` factory does not render the gallery, the meta fields, prev/next or the end CTA): title, category label, month + year, city, wood species, duration; cover photo; gallery of 3–6 photos (click to enlarge, keyboard accessible, Escape closes — a site-owned client lightbox component); body (three short paragraphs: the request, the constraints, the solution) via the engine `ArticleBody`; end of page: « Un projet similaire ? » + « Prendre rendez-vous » button → `/appointment`; previous and next project links (derived from the sorted list).
- Metadata: engine `articleMetadata` + JSON-LD (`schemaType: "Article"`); breadcrumbs home → projects → title. No `generateStaticParams` (engine comment: `[locale]`-nested routes render on demand).
- Unknown slug → `notFound()` (engine 404, see requirement 11).

### 6. Projects pagination (`app/[locale]/projects/page/[n]/page.tsx`)

- Page N ≥ 2 of the **full** listing; N = 1 or out of range → `notFound()`; the engine `firstPageRedirect` (308) covers `/realisations/page/1`.
- Documented edge: the category filter applies to the listing route (page 1) only; the page route paginates the full list (a manual `?categorie=` on a page route is ignored, not an error).

### 7. Craft page (`app/[locale]/craft/page.tsx`)

- Follow the engine legal-page pattern: `generateMetadata` (`pageMetadata` from `pages.craft`: title, intro) + `StaticPage` shell with breadcrumbs home → Savoir-faire.
- Content sections (workshop story, the woods used — oak, ash, walnut, Douglas fir, local certified origin, the four steps in detail, service area) come from messages `pages.craft.sections` (`t.raw`) and render through the **engine `LegalSections` component** (its `LegalSection` shape — heading + paragraph/list strings — fits; no flag-gated sections needed). No engine modification.

### 8. Appointment page + shared form (`app/[locale]/appointment/page.tsx` + shared form component)

- Page: a short intro above the form (original spec §4.5: what happens after sending — an answer within 2 working days by phone or email; the chosen date is a **preference, not a confirmed booking**) + the form.
- **One form implementation shared** by the `/appointment` page and the home appointment section (§4.1.5: « the same form as on the appointment page, not a second implementation »).
- Fields and rules (original spec §6): Nom required 2–80 chars; Email required, valid format; Téléphone optional, French format (`06 12 34 56 78`, `+33 6…`); Code postal required, 5 digits, **soft warning** (not an error) outside 44/85; Type de projet required select (Escalier, Cuisine, Rangement/bibliothèque, Porte, Mobilier, Extérieur/terrasse, Autre); Date souhaitée required, 3–90 days ahead, Tuesday–Saturday only, French public holidays not blocked (v1); Créneau required radio Matin / Après-midi; Message 20–1500 chars with a live counter; consent checkbox required (links to the privacy page).
- Validation rules live in **one pure site-owned module** (e.g. `lib/appointment/validate.ts`) consumed by both the browser (client form) and the server action → the Lot 4 done-when « browser and server share the same rules » holds by construction.
- Server action: re-validates authoritatively (client validation is UX only); a hidden **honeypot** field (bots fill it → reject silently); a best-effort server-side **rate limit** ≈5/hour/visitor (in-memory per instance; the serverless limitation is documented, not solved here).
- **Demo mode is the only mode**: the form validates everything, sends nothing, stores nothing; on success it shows a confirmation with the submitted summary, a fictitious reference (`RDV-YYYYMMDD-XXXX`), and the notice « Démo : aucune demande n'a été envoyée. ».
- Errors: field-level messages + an error summary (focus moves to the summary); submitted values preserved; busy state during submission; form data never appears in URLs, logs or analytics.
- Accessibility: real `<label>`s, `aria-describedby` linking errors/hints, native `input[type=date]` (keyboard-operable), error region announced (`aria-live`), focus management on submit.
- Native HTML controls styled by site CSS; **no new dependency**. MUI only through the neutral API if the design demands it (`docs/ui-material.md`) — decision: native controls.

### 9. Home composition (`components/home/*` — identity files)

- Order (original spec §4.1):
    1. **Hero** — big photo (oak staircase in warm light), headline « Le bois, sur mesure », subtitle « Un savoir-faire artisanal pour des projets uniques et durables. », one dark-green button « Prendre rendez-vous » with an arrow → `/appointment`.
    2. **Latest projects** — the 6 most recent réalisations as cards (photo, title, month + year) + link « Toutes nos réalisations » → `/realisations`.
    3. **Savoir-faire summary** — three short blocks (Matières / Méthode / Proximité), each with an icon, a title, two lines; link to `/craft`.
    4. **How it goes** — four numbered steps: 1. Demande de rendez-vous, 2. Visite et mesures, 3. Devis détaillé, 4. Fabrication et pose.
    5. **Appointment section** — the same form component as `/appointment` (before Lot 4 is done: a card with the photo and the « Prendre rendez-vous » button).
- Implementation: rewrite `Home.tsx`, `Hero.tsx`, `ValueProps.tsx`, `FeatureStrip.tsx` in place; `LatestArticles.tsx` → `collection="realisations"`, `LATEST_COUNT` 3→6, namespace `pages.projects` (provide the keys it reads: section title + view-all label).
- Remove `SeoResources` and `Faq` from the `Home.tsx` composition (the files stay on disk until spec 04 decides their deletion).
- Visual cross-check performed 2026-12-09 against `./mockups/home.png` (PNG render of `home.webp`). Mockup details confirmed and to be implemented:
    - **Hero**: a short thin oak rule above the H1; white serif H1 and white sans subtitle over the photo; dark-green pill CTA with arrow (requirement 9.1).
    - **« Réalisations » section**: centred dark-green serif title flanked by two thin oak rules; 3×2 card grid; each card footer = serif title + calendar icon + « Month Year » (no category label on home cards).
    - **Appointment block**: split panel — left photo under a dark-green gradient carrying a white serif title + thin rule + sans paragraph; right form card with a two-column field grid and a full-width pill submit button.
    - **Footer**: dark-green band, logo left, legal links separated by vertical dividers.
    - **Intentional divergences where the mockup disagrees with the original spec (text wins — original spec §2/§3/§4.1)**: the mockup nav shows « Contact » → renamed « Rendez-vous » (requirement 10); the mockup footer social icons (Instagram, Facebook) are left out; the mockup home lacks the « Toutes nos réalisations » link and the savoir-faire summary / how-it-goes sections, which the original spec adds (requirement 9.2–9.4).

### 10. Navigation (`constants/site.ts` — identity file)

- Rewrite `ALL_NAV` (engine shape `{ href, key, header? }`, labels from messages `nav.<id>`):
    - `{ href: "/projects", key: "nav.projects" }`, `{ href: "/craft", key: "nav.craft" }`, `{ href: "/appointment", key: "nav.appointment" }` (header), `{ href: "/legal", key: "nav.legal", header: false }`, `{ href: "/privacy", key: "nav.privacy", header: false }`, `{ href: "/cookies", key: "nav.cookies", header: false }`.
- No home entry (the brand/logo links home); no articles entry (spec 04); no sitemap entry (§3 footer list: legal, privacy, cookies only). The engine `NAV` filter (disabled collections) and `HEADER_NAV` (`header !== false`) then behave as documented: **header** = Réalisations, Savoir-faire, Rendez-vous + language switch + theme toggle (§3); **footer** = all entries + legal links.
- The site menu stays **unified** (all menu links use the same font), as shown in the mockup, by human decision of 2026-12-14; this supersedes the original spec §3 « Rendez-vous highlighted as a button »: no CTA highlight is implemented, the engine `Header` is never modified, and the engine gap stays recorded as an upstream entry (spec 04) should a future spec require it again.
- Footer contact slots (address, hours Tue–Sat 8:30–18:00, phone, email, demo notice — §3): the engine `Footer` renders NAV + tagline only → engine gap → upstream entry (spec 04). Interim: a single muted `footer.tagline` line carrying the contact essentials.

### 11. 404 (§4.6)

- Requirement: a friendly 404 in the site style with links to the home page **and** the projects.
- Engine constraint: `app/[locale]/not-found.tsx` renders a single `Button` → `/` (namespace `notFound`: keys `text`, `home`); adding a second link needs an engine change → engine gap → upstream entry (spec 04). Interim: ship the engine 404 as-is; the `notFound.text` copy (spec 03) may mention the home link.

### 12. Messages contract (copy written in spec 03)

- Namespaces/keys the pages of this spec read (structure only; actual FR/EN copy = spec 03): `nav.{projects,craft,appointment}`; `pages.projects.{title,intro,empty,viewAll,categories.{stairs,kitchen,storage,door,furniture,outdoor}}`; `pages.craft.{title,intro,sections[]}`; `pages.appointment.{title,intro}` + the form labels/errors (spec 03 defines the exact form-message keys); existing `notFound.{text,home}`.
- Served locales fr (default) + en, no other locale (§3) — configured through the environment (`NEXT_PUBLIC_LOCALES=fr,en`), not in code (spec 01 requirement 1).

### 13. AI assistance panel (optional lot — §9)

- « M'aider à décrire mon projet » panel on the appointment page: the visitor describes their project in free text; the AI suggests a type de projet + a message (≤5 lines) **in the visitor's language**; the visitor reviews then clicks « Utiliser ce texte » to fill the form fields; **nothing is filled without the click**; no prices, delays or promises in the suggestion; a visible notice states the suggestion is AI-generated.
- Hidden when AI is off (`AI_ENABLED`) or the daily quota per visitor is reached; the form works unchanged in every case (§9).
- Governed by `docs/ai-capabilities.md`: the AI call goes through the existing unified `/api/run` Route Handler + `lib/ai` (engine); the site provides its capability/prompt file in `capabilities/*` (identity). The prompt, the API key and raw provider errors never reach the browser.
- The lot may ship without it (the form stands alone); when shipped, it respects the engine on/off switch, quota and rate limit as-is.

## Files to Create/Modify

- `./i18n/pathnames.ts` — identity: add the 5 logical keys (requirement 1).
- `./constants/site.ts` — identity: `REALISATIONS_COLLECTION` + `COLLECTIONS` registry; rewrite `ALL_NAV` (requirements 2, 10).
- `./app/[locale]/projects/page.tsx` — projects listing route: site-owned grid + category chips + `FeedPager` (requirement 4).
- `./app/[locale]/projects/[slug]/page.tsx` — projects detail route: site-owned rendering (requirement 5).
- `./app/[locale]/projects/page/[n]/page.tsx` — projects pagination route (requirement 6).
- `./app/[locale]/craft/page.tsx` — craft static page via the legal-page pattern (requirement 7).
- `./app/[locale]/appointment/page.tsx` — appointment page + server action (requirement 8).
- `./components/realisations/` — **APPROVED by human confirmation on 2026-12-09**: project card grid, category chips, gallery lightbox (client), the `extra` narrowing module or `./lib/realisations/` for it (requirements 3, 4, 5).
- `./components/appointment/` — **APPROVED by human confirmation on 2026-12-09**: shared `AppointmentForm` (client) + demo confirmation (requirement 8).
- `./lib/appointment/` — **APPROVED by human confirmation on 2026-12-09**: the pure validation module shared by browser and server (requirement 8).
- `./components/home/{Home,Hero,ValueProps,FeatureStrip,LatestArticles}.tsx` — identity rewrites (requirement 9).
- `./messages/fr.json`, `./messages/en.json` — structure per requirement 12 (actual copy = spec 03).
- `./app/[locale]/not-found.tsx` — **engine, not modified** (requirement 11: gap → spec 04).

## Dependencies to Install

- None — every requirement is covered by the existing stack (next-intl, React 19, native form controls, engine components). The gallery lightbox is built site-owned; no lightbox library is added.

## Validation Criteria

- [ ] `npm run build` succeeds and all project routes render: listing (fr + en), 9 detail pages × 2 locales = 18, page/2 (fr + en); an unknown slug gives the 404; `/realisations/page/1` gives a 308 to the listing.
- [ ] The category filter works **without JavaScript** (chips are plain links); an invalid `?categorie=` value shows the full list, never an error page.
- [ ] The home composition follows the §4.1 order; « Latest projects » shows exactly 6 realisations + the « Toutes nos réalisations » link; the home appointment section and the `/rendez-vous` page share the same form component.
- [ ] The header shows exactly Réalisations, Savoir-faire, Rendez-vous (+ language switch + theme toggle), with all menu links in the same font — the menu stays **unified** (human decision of 2026-12-14, superseding the original spec §3 « Rendez-vous highlighted as a button »); the footer shows legal/privacy/cookies + the contact tagline.
- [ ] Appointment form: every §6 rule is enforced identically in the browser and on the server (single shared pure module); honeypot + rate limit present; the demo confirmation shows the summary, a fictitious reference and the demo notice; no form data appears in URLs, logs or analytics; a keyboard-only submission works end to end; errors preserve the submitted values.
- [ ] The craft page renders its sections from messages with correct breadcrumbs; the 404 renders with the home link (engine behaviour, interim).
- [ ] `npm run typecheck && npm run lint && npm run format:check && npm run test` pass; the Playwright flows below pass; axe checks pass on the listing, detail and appointment pages.

## Test Objectives

- Test 1 (unit): the shared validation module — each §6 rule at its boundaries (name 2/80, message 20/1500, date window 3–90 days ahead, Tuesday–Saturday rejection, CP 5 digits + soft warning outside 44/85, FR phone formats, consent required); the same expectations hold from the browser path and the server path.
- Test 2 (unit): the realisations `extra` narrowing — valid front matter passes; an invalid `category`, a `gallery` outside 3–6, or a malformed date throws with the file path (fail-fast).
- Test 3 (unit): `pathnames` — the five new keys map fr/en correctly; `StaticHref` typing covers the new hrefs (typecheck).
- Test 4 (E2E): listing — 9 cards newest-first; a filter chip narrows the grid with JS disabled; the pager reaches page 2; `/realisations/page/1` redirects.
- Test 5 (E2E): detail — meta fields visible; gallery lightbox opens on click, closes on Escape, is keyboard-operable; prev/next links work; the end CTA goes to `/rendez-vous`.
- Test 6 (E2E): appointment — a valid submission shows the demo confirmation with reference; an invalid submission shows errors and preserves values; a honeypot-filled submission is rejected; the rate limit blocks the 6th submission in an hour (best-effort note in the report).
- Test 7 (E2E): navigation — header shows the three pages, footer shows the legal links; the language switch preserves the current page (slug-aware); the 404 renders with the home link.
