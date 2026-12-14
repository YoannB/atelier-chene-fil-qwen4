# [03] - Contenus

## Objective

Write every visible string of the site, in both languages, as a normative contract: the locale catalogs (`messages/fr.json`, `messages/en.json`), the SEO metadata per page, the legal pages content, the 9 demo project articles and their images. This spec fixes key names, vocabulary, tone and values; spec 04 then deletes the Axons demo namespaces that are no longer read.

Traceability: every requirement cites `./specs/original/spec.md` (the user's spec) by section/line, or cites `./specs/01-identite.md` / `./specs/02-pages.md`. Documented divergences from the original spec are flagged explicitly.

## Technical Requirements

### 1. Scope and namespace ownership

- Spec 03 owns the CONTENT of every namespace it rewrites; it does NOT own route structure (spec 02) nor identity files (spec 01).
- Namespaces rewritten IN PLACE by this spec: `nav`, `hero`, `features`, `footer`, `common`, `pagination`, `theme`, `notFound`, `meta`, plus the `pages.*` subtree (`pages.projects`, `pages.craft`, `pages.appointment`, `pages.legal`, `pages.privacy`, `pages.cookies`, `pages.sitemap`).
- Namespaces deleted later by spec 04 (never edited here): Axons demo namespaces `showcase`, `aiNotice`, `seo`, `faq`, `comments`, `entryStatus`, `cookie`.
- NON-DELETION CLAUSE: spec 04 must not delete a site-owned namespace or key. A key is deleted only after a repo-wide grep proves no component, test, or message file reads it.
- All visible text exists in both locales (original line 49). FR is the source of truth; EN is a complete, natural translation (meaning preserved, not word-for-word). The engine renders FR by default and EN under `/en` (spec 02).
- The engine's ICU/placeholder syntax must be preserved where the engine component passes variables (e.g. `footer.rights` `{year}` `{site}`, `form.message.counter` `{count}` `{max}`). Placeholder names used by engine components are fixed by the engine, not by this spec.

### 2. `nav` — header navigation

- Shape (engine contract, spec 02 lines 95–96): `ALL_NAV` entries are `{ href, key, header? }`; labels come from `nav.<id>`.
- Keys to provide, both locales:
    - `nav.projects` = Réalisations / Projects
    - `nav.craft` = Savoir-faire / Craftsmanship
    - `nav.appointment` = Rendez-vous / Appointments
    - `nav.legal` = Mentions légales / Legal notice
    - `nav.privacy` = Politique de confidentialité / Privacy policy
    - `nav.cookies` = Cookies
    - `nav.menu` = Menu (mobile toggle, engine reads it)
    - `nav.mainLabel` = navigation principale / Main navigation (engine `aria-label` on `<nav>`)
    - `nav.footerLabel` = navigation du pied de page / Footer navigation (engine, if used — verify at implementation; provide it)
    - `nav.home` = Accueil / Home (used by breadcrumb/home link if engine reads it; provide it)
- Original §3 line 62: header menu is Réalisations, Savoir-faire, Rendez-vous (highlighted button), language switcher, theme toggle. The engine `Header` renders NAV entries + optional `tagline`; there is no "Contact" entry (that was the mockup's label, deliberately replaced per spec 02).
- The Rendez-vous entry is the header button (`header: true` styling is engine-side; the LABEL is owned here).

### 3. `hero` — home hero

- Original §4.1 (lines 71–75): headline « Le bois, sur mesure », subtitle « Un savoir-faire artisanal pour des projets uniques et durables. », one dark-green button « Prendre rendez-vous » with an arrow.
- Keys to provide, both locales: `hero.title`, `hero.subtitle`, `hero.cta`.
- Values (FR / EN):
    - `hero.title` = Le bois, sur mesure / Wood, made to measure
    - `hero.subtitle` = Un savoir-faire artisanal pour des projets uniques et durables. / Artisanal craftsmanship for unique, lasting pieces.
    - `hero.cta` = Prendre rendez-vous / Book an appointment
- Divergence handling: the engine `hero` namespace also carries unused keys (`badge`, `rotating`, `limitSuffix`, `ctaDemo`, `ctaPlan`, `tech.*`). They are NOT referenced by this site's copy; spec 04 deletes them only after grep. Do not repurpose them.
- The hero photo itself is an image requirement (§13), not a text one.

### 4. `features` — home "savoir-faire" summary + "how it goes"

- DECISION: reuse the whitelisted `features` namespace (already in `i18n/client-messages.ts`) with FLAT keys rather than inventing a new `home.*` namespace. Rationale: a new namespace read client-side would require editing the engine `i18n/client-messages.ts` whitelist (engine file — never modified here). This keeps the home page server-rendered and avoids an engine gap.
- Keys to provide, both locales (flat under `features`):
    - `features.matieresTitle` = Matières / Materials
    - `features.matieresBody` = two short lines: oak, ash, walnut, Douglas fir; local certified wood. / EN: oak, ash, walnut, Douglas fir; locally sourced, certified wood.
    - `features.methodeTitle` = Méthode / Method
    - `features.methodeBody` = two short lines about the four steps / measuring, drawing, making, fitting. / EN equivalent.
    - `features.proximiteTitle` = Proximité / Local
    - `features.proximiteBody` = two short lines: workshop in Nantes, serves Loire-Atlantique and Vendée. / EN equivalent.
    - `features.stepsTitle` = Comment ça se passe / How it goes
    - `features.step1..step4` = Demande de rendez-vous / Visite et mesures / Devis détaillé / Fabrication et pose — EN: Appointment request / Site visit and measuring / Detailed quote / Making and fitting.
- Original §4.1 (lines 76–84): the home page shows three blocks Matières / Méthode / Proximité, each icon + title + 2 lines, then the numbered "how it goes" list. The icons are component-side (spec 02); the TEXT is owned here.
- The home "latest projects" section heading and its "view all" label live in `pages.projects` (§5), NOT in `features`.

### 5. `pages.projects` — listing + detail copy

- Spec 02 (lines 95–96) fixes the structure-only keys: `pages.projects.{title,intro,empty,viewAll,categories.{stairs,kitchen,storage,door,furniture,outdoor}}`. This spec supplies their VALUES and adds the keys the detail page needs.
- Values to provide, both locales:
    - `pages.projects.title` = Nos réalisations / Our projects (the title shown between the two thin oak lines in the mockup)
    - `pages.projects.intro` = one sentence introducing the portfolio. / EN equivalent.
    - `pages.projects.empty` = Aucune réalisation pour le moment. / No projects yet. (engine fallback when a filter matches nothing)
    - `pages.projects.viewAll` = Toutes nos réalisations / View all projects (the home section link, original §4.1 line 78)
    - `pages.projects.filterAll` = Tous / All (first filter chip; original §4.2 line 88 lists « Tous »)
    - `pages.projects.latest` = Dernières réalisations / Latest projects (home section heading)
    - `pages.projects.categories.*` = Escaliers / Stairs, Cuisines / Kitchens, Rangements / Storage, Portes / Doors, Mobilier / Furniture, Extérieur / Outdoor
- DETAIL-PAGE keys to ADD here (not in spec 02's list): `pages.projects.detail.{city,wood,duration,date,category}` labels for the metadata block (original §4.3 lines 94–98: title, category, month+year, city, wood, duration), and `pages.projects.detail.similar` = « Un projet similaire ? » / "A similar project?", plus prev/next labels `pages.projects.detail.{prev,next}`.
- FILTER VOCABULARY: the listing filter chips (Tous + 6 category plurals) deliberately differ from the FORM select vocabulary (Escalier, Cuisine, Rangement / bibliothèque, Porte, Mobilier, Extérieur / terrasse, Autre). Both lists are normative and distinct; do not unify them.
- PAGINATION: original §4.2 (line 88) requires pagination when > 9 projects; spec 02 fixes `pageSize: 6` (9 = 6 + 3 → 2 pages). Filtered views never paginate. The pagination UI strings come from `pagination` (§10).

### 6. The 9 demo project articles — normative inventory

- Original §5 (lines 116–133): 9 demo projects covering EVERY category so pagination shows a second page; front matter per locale; `slug` is per-locale front matter (spec 02 line 34), kebab-case, fr and en slugs may differ.
- Folder `<id>` is a NEUTRAL ENGLISH kebab-case id; the per-locale slugs come from front matter `slug`. Distribution: stairs ×2, kitchen ×1, storage ×2, door ×1, furniture ×2, outdoor ×1 (no category > 6, so filtered views never paginate). Cities limited to Rezé, Nantes, Saint-Herblain, Vertou, Orvault. Woods limited to oak / ash / walnut / Douglas fir.
- NORMATIVE INVENTORY (id | fr slug | en slug | category | city | wood | duration | date | FR title | EN title):
    1. `suspended-oak-staircase` | `escalier-suspendu-chene` | `suspended-oak-staircase` | stairs | Rezé | Chêne massif | 3 semaines | 2026-09-14 | Escalier suspendu en chêne | Cantilevered oak staircase
    2. `solid-oak-kitchen` | `cuisine-chene-massif` | `solid-oak-kitchen` | kitchen | Nantes | Chêne massif | 6 semaines | 2026-06-20 | Cuisine en chêne massif | Solid oak kitchen
    3. `bespoke-bookshelf` | `bibliotheque-sur-mesure` | `bespoke-bookshelf` | storage | Nantes | Chêne et frêne | 4 semaines | 2026-03-15 | Bibliothèque sur mesure | Bespoke bookshelf
    4. `solid-front-door` | `porte-entree-massive` | `solid-front-door` | door | Saint-Herblain | Chêne massif | 2 semaines | 2026-04-10 | Porte d'entrée massive | Solid oak front door
    5. `extending-dining-table` | `table-familiale-extensible` | `extending-dining-table` | furniture | Nantes | Chêne massif | 5 semaines | 2026-02-18 | Table familiale extensible | Extending family dining table
    6. `douglas-terrace` | `terrasse-bois-douglas` | `douglas-terrace` | outdoor | Vertou | Douglas | 3 semaines | 2026-06-05 | Terrasse bois douglas | Douglas wood terrace
    7. `ash-central-staircase` | `escalier-limon-central` | `ash-central-staircase` | stairs | Orvault | Frêne | 4 semaines | 2025-11-12 | Escalier à limon central | Central-string staircase
    8. `walnut-corner-dressing` | `dressing-angle-noyer` | `walnut-corner-dressing` | storage | Nantes | Noyer | 5 semaines | 2025-09-08 | Dressing d'angle en noyer | Walnut corner dressing room
    9. `oak-entry-bench` | `banquette-entree-chene` | `oak-entry-bench` | furniture | Rezé | Chêne massif | 2 semaines | 2025-07-22 | Banquette d'entrée en chêne | Oak entry bench
- Project 1 (`suspended-oak-staircase`) HONOURS the original §5 example row exactly (title « Escalier suspendu en chêne », date 2026-09-14, city Rezé, wood chêne massif, duration 3 semaines). It is the GOLDEN SAMPLE: write its FR and EN bodies first; the other 8 must not drift from its tone.
- FRONT MATTER per locale (original §5 lines 116–133, aligned to spec 02): `title`, `date` (ISO), `category`, `city`, `wood`, `duration`, `image` (cover), `imageAlt`, `gallery` (3–6 files), `galleryAlts` (parallel array), `description` (1 sentence, SEO + cards), `slug` (per-locale, kebab-case).
    - DIVERGENCE (flag): the original §5 uses `cover`; spec 02 and `lib/realisations/extra.ts` use `image`. This spec aligns on `image` + adds `imageAlt`/`galleryAlts`. Do not reintroduce `cover`.
- `description` contract (not copy): one sentence, ≤ 160 chars, mentions wood + category + city naturally, no superlatives, provided in FR and EN. Write all 9 × 2.
- Body contract: each project body is 3 short paragraphs per locale — (1) the request, (2) the constraints, (3) the solution (original §4.3 lines 94–98). 54 paragraphs total (9 projects × 2 locales × 3). Project 1 FR + EN is the golden sample.
- No real person, address, phone or company number may appear in any project text (original §2; demo is fictional).

### 7. `pages.craft` — the craft page

- Spec 02 (line 108) fixes the structure: `pages.craft.{title,intro,sections[]}` (an array, read via `t.raw`).
- Original §4.4 (lines 102–103): the craft page holds the workshop story (fictional), the woods (oak, ash, walnut, Douglas fir, local certified origin), the 4 steps in more detail, and the service area.
- Keys/values to provide, both locales:
    - `pages.craft.title` = Savoir-faire / Craftsmanship
    - `pages.craft.intro` = one sentence. / EN equivalent.
    - `pages.craft.sections[]` — an ordered array of section objects, each `{ title, body }`. Provide AT LEAST these four, in order: 1. L'atelier / The workshop (fictional story, no real person), 2. Les matières / The materials (oak, ash, walnut, Douglas fir; local certified origin), 3. La méthode / The method (the 4 steps expanded), 4. Le secteur / The service area.
- SERVICE AREA (undefined in original §4.4): normative value = « Loire-Atlantique et Vendée » / "Loire-Atlantique and Vendée (44/85)". This is DERIVED from the original §6 postal-code rule (soft warning outside 44/85) so the craft copy and the form validation agree. Do not state a narrower area than 44/85 anywhere.

### 8. `pages.appointment` — the request form

- Original §6 (lines 135–169): this is a REQUEST, not a booking system (no calendar, no account). The form contract below is normative; the component implementation is spec 02 (approved folder `./components/appointment/`).
- Keys to provide, both locales (exact names):
    - `pages.appointment.title`, `pages.appointment.intro` (spec 02 line 108 already reserves them)
    - Field labels/hints/errors, one group per field: `…form.{name,email,phone,postalCode,projectType,date,slot,message,consent}.{label, placeholder?, hint?, error, warning?}`
    - `…form.projectType.options.{stairs,kitchen,storage,door,furniture,outdoor,other}` = Escalier / Cuisine / Rangement · bibliothèque / Porte / Mobilier / Extérieur · terrasse / Autre — EN: Staircase / Kitchen / Storage or bookshelf / Door / Furniture / Outdoor or decking / Other
    - `…form.slot.options.{morning,afternoon}` = Matin / Après-midi — EN: Morning / Afternoon
    - `…form.message.counter` value = `"{count} / {max}"` (ICU; max = 1500)
    - `…form.{submit,sending,errorSummary}` = Envoyer la demande / Envoi en cours / … — EN: Send request / Sending… / …
    - `…form.errors.{network,server,rateLimit}` — generic, honest, non-technical error lines
    - `…form.success.{title,body,reference,demoNotice}`
- FIELD RULES to encode as hints/validation copy (original §6 lines 137–151): Nom required 2–80; Email required valid; Téléphone optional (FR format, `06 …` / `+33 6 …`); Code postal required 5 digits, OUTSIDE 44/85 → SOFT WARNING (not a blocking error); Type de projet required select; Date souhaitée required (from 3 days after today to 90 days ahead, Tuesday–Saturday only, FR holidays not blocked in v1); Créneau required radio; Message required 20–1500 chars with live counter; Consent required checkbox linking to the privacy page.
- Consent label (original line 151, verbatim FR): « J'accepte que mes données soient utilisées pour répondre à ma demande ». EN: "I agree that my data is used to answer my request."
- SUCCESS behavior (original §6 lines 152–169): show a summary + a FICTIONAL reference of the form `RDV-YYYYMMDD-XXXX` (e.g. `RDV-20261208-4F2A`) + the line « Démo : aucune demande n'a été envoyée. » / "Demo: no request was sent." Errors keep typed values; disabled button + busy state while sending; a double click sends once. Data never appears in URLs, logs or analytics.
- A11y (original §6 lines 152–169): real `<label>`s, `aria-describedby` on errors, keyboard-usable date picker, errors announced (the error summary receives focus).
- OPTIONAL AI HELPER (original §9, lines 189–198; Lot 6, optional): if the lot ships, provide a CONDITIONAL contract under `pages.appointment.helper.*` (panel title « M'aider à décrire mon projet » / "Help me describe my project", the « Utiliser ce texte » / "Use this text" button label, and the AI-generated notice). The AI only fills Type + Message on click and never promises prices/delays/technical outcomes. If the lot does not ship, these keys are absent and the button explains itself (spec 04). Do not hard-code the AI copy as required.

### 9. Legal pages — `pages.{legal,privacy,cookies}` + fictional env values

- Original §8 (lines 182–187): legal notice = fictional company, publisher = the showcase author, host, photo credits; privacy = what the form collects, why, how long (demo: nothing kept), rights; EVERY legal page repeats that the business is fictional.
- Demo-notice wording (fixed by spec 01 §8): FR « Site de démonstration — entreprise fictive », EN « Demonstration site — fictional business ». This exact string is the `common.demoNotice` value (§10) and must appear on every legal page.
- Rewrite `messages/fr.json` legal section (lines 217–238): remove the hardcoded Axons strings « (code APE {apeCode} - Programmation informatique) », « entrepreneur individuel », and the Netlify/Disqus mentions. PRESERVE the placeholder tokens and the ICU `{addressKind, select, …}` syntax (the engine `lib/legal-sections.ts` drives `when`-flag visibility).
- With all demo flags false the copy must still read correctly: clauses are REMOVED, never added. Do not write copy that depends on a demo feature being on.
- IMAGES DECISION (2026-12-09): the site uses CLEARLY NEUTRAL PLACEHOLDER images only — no royalty-free photo sourcing and no photo-credits list on the legal pages. DIVERGENCE (flag to the human): the original §5 images bullet and the legal-notice section (original line 185; line 248 defaults to royalty-free stock) expect sourced photos with credits recorded on the legal page; this spec deliberately drops that requirement (neutral placeholders need no credits). The legal notice carries NO photo-credits section.
- FICTIONAL LEGAL VALUES (normative; supply them because `envValue()` returns `""` when unset):
    - Editor/trade name: Atelier Chêne & Fil
    - SIREN (displayed pre-formatted): 903 512 764
    - APE code: 16.23Z (Fabrication de charpentes en bois)
    - Address: 7 Rue des Menuisiers, 44000 Nantes; `LEGAL_EDITOR_ADDRESS_KIND=street`
    - Publication director: « l'auteur de cette démonstration » / "the author of this demonstration"
    - Declaration date: 2019-06-01
    - Contact email: contact@example.com ; phone: 02 00 00 00 00 ; hours: Tue–Sat 8:30–18:00
- ENV DELIVERY (flag to chief): commit these fictional values in `./.env.example` (lines 50–62, currently empty) so fresh clones/CI/Netlify render no blank tokens. If `./.env.example` is engine-protected, record the need in spec 04 instead. The locale variables `NEXT_PUBLIC_LOCALES=fr,en` and `NEXT_PUBLIC_DEFAULT_LOCALE=fr` are committed the same way (public values, not secrets).

### 10. Shared UI strings — `common`, `footer`, `pagination`, `notFound`, `meta`, `theme`

- `common.demoNotice` = « Site de démonstration — entreprise fictive » / "Demonstration site — fictional business" (canonical WORDING source for the notice only; no engine component reads this key — the notice is DELIVERED site-wide through the engine `footer.tagline` value, upstream entry 7).
- `footer.tagline`: the engine `Footer` renders ONLY nav + tagline, and the tagline is a PLAIN STRING with no interpolation (`components/layout/Footer.tsx` line 25) — the value must contain no literal `{`/`}`. INTERIM MEASURE (spec 02 line 99) + DELIVERY VEHICLE (upstream entry 7): the tagline carries the demo notice AND the contact essentials (workshop name, address, hours Tue–Sat 8:30–18:00, phone, email) as a single string, because the engine footer has no contact slots and `app/[locale]/layout.tsx` is engine-protected. Provide it in both locales. (The footer contact slots are an engine need — §15.)
- `footer.rights`: preserve the engine ICU placeholders `{year}` and `{site}`; value e.g. « © {year} {site}. Tous droits réservés. » / "© {year} {site}. All rights reserved."
- `pagination`: provide the engine pagination UI labels (previous/next/page N) in both locales; exact key names follow the engine component (verify at implementation, do not guess).
- `notFound`: original §4.6 (line 112) wants a friendly 404 with links to home AND projects. Provide `notFound.{text,home}` and ADD a projects link string (`notFound.projects` or reuse `nav.projects`). DIVERGENCE (flag): the engine `app/[locale]/not-found.tsx` may not render a projects link; if it cannot, record it as an engine need (§15) — do not edit the engine.
- `meta`: provide `meta.home.{title,description}` (read by the engine `app/[locale]/page.tsx`). Brand-suffix behaviour of the engine title template is verified at implementation, not assumed.
- `theme`: provide the theme-toggle accessible labels (light/dark/system) in both locales, matching the engine component's expected keys.

### 11. SEO metadata — per page, per locale

- Original §7 (lines 171–180): unique title + description per page per language; hreflang fr↔en; canonical; sitemap includes project pages; OG social image for home + each project cover.
- NORMATIVE METADATA TABLE (title + description per page per locale). Provide both languages for each row:
    - Home — title "Atelier Chêne & Fil — Menuiserie sur mesure à Nantes" / EN equivalent; description ~155 chars mentioning bespoke joinery, Nantes, the appointment CTA.
    - Listing `/projects` — title "Nos réalisations — Atelier Chêne & Fil" / "Our projects — …"; description mentioning the categories.
    - Project detail — title/description come from each article's front matter `title` + `description` (engine `articleMetadata`), NOT from a global key.
    - Craft `/craft`, Appointment `/appointment`, Legal, Privacy, Cookies — one title + description each.
    - Pagination pages — inherit the listing title/description (engine `listingPageMetadata`).
- HREFLANG/CANONICAL/SITEMAP: the engine `lib/seo.ts` (`pageMetadata`, `listingPageMetadata`, `articleMetadata`) and `app/sitemap.ts` handle hreflang/canonical/sitemap for new static routes and valid collections automatically. This spec supplies the STRINGS; it does not change the engine.
- NOINDEX (demo): the demo is not indexed (original §7 line 178). Site-owned NEW pages export `robots: { index: false, follow: false }`. DIVERGENCE/ENGINE GAP (flag): engine routes (home, legal, privacy, cookies, sitemap, 404) cannot be given noindex without an engine change — record it in §15. All markup (metadata, JSON-LD) is still produced and valid even while noindex is served.
- OG IMAGE: home + each project cover use the engine OG image mechanism (`components/og/OgImage.tsx`, `/og/*.png`). This spec defines which pages need an OG image and the project-cover source; image generation is Lot 2.

### 12. JSON-LD structured data

- Original §7 (line 176): `HomeAndConstructionBusiness` on home (name, fictional address, hours, area served); `BreadcrumbList` on project pages; `CreativeWork` OR `Article` per project.
- DECISION: `Article` SATISFIES the original ("CreativeWork or Article"). Provide the data the engine `CollectionPages.tsx` needs; the engine emits `Article` (spec 02: `REALISATIONS_COLLECTION` `schemaType:"Article"`). DIVERGENCE (flag): `CreativeWork` is absent from the engine schema union — record in §15, do not edit the engine.
- `HomeAndConstructionBusiness`: emitted from `components/home/Home.tsx` (identity rewrite, spec 01/02 own the component; this spec owns the VALUES: name, fictional address 7 Rue des Menuisiers 44000 Nantes, openingHours Tue–Sat 08:30–18:00, areaServed Loire-Atlantique/Vendée).
- `BreadcrumbList`: emitted by the new site-owned project pages (spec 02 routes). This spec supplies the breadcrumb labels (`nav.home`, category names).
- No `application/ld+json` is hand-written outside the engine components; this spec only supplies values.

### 13. Images — inventory, alt texts

- Convention: `public/realisations/<id>/{cover.webp, gallery-01.webp, …}` (spec 02 line 34 content layout; `<id>` = the neutral english id from §6). WebP, ≤ 1600 px wide, ≤ ~200 KB each (original §5 line 130).
- ALT TEXTS are a CONTRACT, not free copy: every image needs a meaningful alt in BOTH languages (original §5 line 130). Provided via front matter `imageAlt` (cover) and `galleryAlts` (parallel array to `gallery`), validated by `lib/realisations/extra.ts`. Write meaningful, descriptive alt text (wood + object + context), never "image of…".
- DIVERGENCE (flag): the engine cards render `alt=""` (decorative). If a card must show alt text, that is an engine gap — record in §15; do not edit the engine. The alt strings still exist in front matter and are used by the detail page / OG image.
- HERO + APPOINTMENT workshop photos: include in the inventory (~38–65 images total: 9 covers + 9 × 3–6 gallery + hero + appointment + OG images). IMAGES DECISION (2026-12-09): every image is a CLEARLY NEUTRAL PLACEHOLDER (§9) — no royalty-free sourcing, no legal-page credits list. A placeholder is still licensed/neutral, never a real person's work.
- The logo (round end-grain wood slice + two-line serif wordmark) and favicon are identity files (spec 01), not images owned here.

### 14. Tone rules (codified)

- Warm, simple, precise. First-person plural (« nous »). Vouvoiement (formal "you") in FR. No marketing superlatives ("exceptional", "best", "unparalleled"). No real person, address, phone or company number. FR is the source; EN is a full, natural translation. Every visible string exists in both locales (§1). These rules apply to ALL copy in this spec, including the 54 project body paragraphs and the 18 descriptions.

### 15. Engine needs recorded here, consumed by spec 04

These are NOT fixed in this spec (no engine file is modified). They originate from this spec; spec 04 records them in the SINGLE LIVING REGISTRY `./specs/upstream.md` (8 entries as of 2026-12-09). The registry — not this section — is the source of truth; this list is not a mirror of it:

1. Full-site demo NOINDEX / metadata `robots`: engine routes (home, legal, privacy, cookies, sitemap, 404) cannot serve `robots: noindex` without an engine change.
2. `pages` missing from the `i18n/client-messages.ts` whitelist: form strings must reach client components as props from a server page until the whitelist includes `pages`.
3. `CreativeWork` absent from the engine collection schema union (using `Article` instead, which satisfies the original).
4. The 404 page (`app/[locale]/not-found.tsx`) does not render a projects link (original §4.6 wants home + projects).
5. The engine `Footer` has no contact slots (interim: contact essentials packed into `footer.tagline`, §10).
6. The engine listing cards (`ArticleCard`, `ArticleTeaser`, `CollectionPages`) hardcode `alt=""` on cover/teaser images: the meaningful front-matter alt texts never reach the listing DOM (original line 133 requires meaningful alt in both languages; §13).

## Files to Create/Modify

- `./messages/fr.json` — rewrite the owned namespaces in place: `nav`, `hero`, `features`, `footer`, `common` (add `demoNotice`), `pagination`, `theme`, `notFound`, `meta`, and the `pages.*` subtree (`projects`, `craft`, `appointment`, `legal`, `privacy`, `cookies`, `sitemap`). Remove Axons demo strings from the legal section (lines 217–238).
- `./messages/en.json` — the complete English mirror of every key above.
- `./content/realisations/<id>/fr.md` and `./content/realisations/<id>/en.md` — 18 article files (9 projects × 2 locales) using the §6 front matter contract; project 1 is the golden sample.
- `./.env.example` — add the fictional `LEGAL_*` values (§9). If engine-protected, this becomes a spec-04 upstream entry instead.
- `./public/realisations/<id>/*.webp` — cover + gallery images (§13); created at Lot 2, inventory defined here.
- `./specs/upstream.md` — the single living registry of engine needs (8 entries as of 2026-12-09); spec 04 appends to it and keeps it current (this spec only records the needs originating here, §15).

## Dependencies to Install

- None. All copy is plain JSON/Markdown; images use the engine's existing WebP/OG tooling. No new npm package is introduced by this spec.

## Validation Criteria

- [ ] Every owned namespace exists in BOTH `fr.json` and `en.json` with identical key paths (a key-path diff test fails the build if any key is missing in either locale).
- [ ] The 9 projects cover all 6 categories with the §6 distribution (stairs ×2, kitchen ×1, storage ×2, door ×1, furniture ×2, outdoor ×1) and pagination yields exactly 2 pages at `pageSize: 6`.
- [ ] Project 1 matches the original §5 example row exactly (title « Escalier suspendu en chêne », date 2026-09-14, city Rezé, wood chêne massif, duration 3 semaines) in FR.
- [ ] Every project front matter validates against `lib/realisations/extra.ts` (category enum, slug kebab-case, `image`/`imageAlt`/`gallery`/`galleryAlts` present, 3–6 gallery items).
- [ ] The form contract (§8) provides every key listed; the consent label matches original line 151 verbatim in FR; the success reference matches `RDV-YYYYMMDD-XXXX`; the demo line « Démo : aucune demande n'a été envoyée. » is present.
- [ ] The legal section no longer contains « Programmation informatique », « entrepreneur individuel », Netlify or Disqus strings; all `when`-flag clauses resolve correctly with demo flags false; the demo notice appears on every legal page.
- [ ] The metadata table (§11) has a unique title + description per page per locale; hreflang/canonical/sitemap are produced by the engine for all new routes.
- [ ] JSON-LD emits `HomeAndConstructionBusiness` (home), `BreadcrumbList` (project pages) and `Article` (each project); no hand-written `ld+json` outside engine components.
- [ ] Every image has a meaningful alt in both locales; all images are WebP ≤ 1600 px wide, ≤ ~200 KB; every image is a clearly neutral placeholder — no royalty-free sourcing, no credits list (§9).
- [ ] No real person, address, phone or company number appears in any string; service area is exactly Loire-Atlantique/Vendée (44/85) everywhere.
- [ ] Tone rules (§14) hold across all copy: vouvoiement, « nous », no superlatives.

## Test objectives

- Test 1: a key-path parity test loads `fr.json` and `en.json` and asserts the owned-namespace key sets are identical (fails listing any missing/extra path). Expected: pass after both catalogs are written.
- Test 2: an ICU/placeholder test renders `footer.rights` ({year},{site}), `form.message.counter` ({count},{max}) and the legal `{addressKind, select, …}` block; expected: no interpolation errors, values appear.
- Test 3: a content test walks `content/realisations/*/` and asserts 9 projects × 2 locales, the §6 category distribution, kebab-case slugs, and that every front matter passes `lib/realisations/extra.ts`. Expected: pass.
- Test 4: a metadata test asserts each page route resolves a unique non-empty title + description in both locales (home, listing, one project detail, craft, appointment, legal, privacy, cookies). Expected: pass.
- Test 5: an E2E/visual check renders the home page and the project detail page and asserts the hero title, the 6 latest cards, the features blocks, the JSON-LD types (`HomeAndConstructionBusiness`, `Article`, `BreadcrumbList`) and the demo notice are present. Expected: pass.
- Test 6: an a11y check (axe) on the appointment form asserts every input has an associated `<label>`, errors use `aria-describedby`, and the error summary receives focus on submit. Expected: no violations.
- Test 7: a no-index assertion confirms site-owned new pages serve `robots: noindex` while still emitting valid metadata/JSON-LD; engine-route noindex is asserted as a KNOWN GAP (expected to fail until spec 04 upstream is resolved) — documented, not silently passed.
