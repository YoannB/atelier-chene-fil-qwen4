# [01] - Identité

## Objective

Define the site identity of « Atelier Chêne & Fil » (fictional carpentry workshop, Nantes): site name and its FR/EN variants, logo, favicon, colour palette, typography tokens, and the fictional-business facts (demo notice, phone, email, address, hours). Everything lives in the Axons identity files (`constants/site.ts`, `styles/tokens.css`, `components/ui/Logo.tsx`, `app/icon.svg`, `components/og/OgImage.tsx`); no engine file is touched.

## Technical Requirements

### 1. Site name and variants

- `SITE_NAME = "Atelier Chêne & Fil"` in `constants/site.ts`. The name is a proper noun: **identical in French and English, never translated** (the `&` stays `&`, not « et »).
- Wordmark layout (per original spec §2): two lines, serif — line 1 « Atelier », line 2 « Chêne & Fil ». Set `BRAND_ACCENT_FROM` so the accent split of the brand word matches the wordmark (currently `1`, tuned by the developer to the new name).
- `DEFAULT_TITLE` / `DEFAULT_DESCRIPTION`: rewrite for the site, French-first, stating the demo status, e.g. title « Atelier Chêne & Fil — Menuiserie sur mesure (site de démonstration) »; EN fallback « Atelier Chêne & Fil — Bespoke solid-wood joinery (demonstration site) ». Pages override with localized titles (spec 03).
- `GITHUB_URL`: point to the site's own repository, or set `GITHUB_LINK_ENABLED = false`. No link to the Axons repo ships as the site's own.
- Served locales: FR (default) + EN only, via environment configuration `NEXT_PUBLIC_LOCALES=fr,en` and `NEXT_PUBLIC_DEFAULT_LOCALE=fr` (documented in `.env.example`). This needs **no engine change** (`i18n/locales.ts` resolves the subset at build time).

### 2. Logo (`components/ui/Logo.tsx`)

- Redraw the drawing as a **simple SVG, no photo**: round end-grain wood-slice emblem (concentric growth rings, oak tones `#B07A45` family) + the two-line serif wordmark « Atelier / Chêne & Fil » as in `./mockups/home.webp`.
- Keep the component contract: accessible name = `SITE_NAME`, **every SVG id built from `useId`** (never a literal id — splash, header and loader can render at once), keep the `logo__*` class names that `styles/ui/logo.css` (engine) animates. If the engine animation no longer fits the new emblem, keep compatible classes or report an upstream need — never edit `styles/ui/logo.css`.
- The wordmark uses the serif heading stack (`--font-serif`, requirement 5).

### 3. Favicon (`app/icon.svg`)

- Replace the Axons favicon with the site emblem (wood-slice rings, oak on cream or transparent), same 48×48 viewBox. It is also the logo used by the social images (README « Rewrite the identity files »): keep it visually consistent with `Logo.tsx`. Static is fine; animation optional.

### 4. Colour palette (verified WCAG ratios)

Palette source: original spec §2 (the text wins over the mockup on disagreement). Visual cross-check performed 2026-12-09 against `./mockups/home.png` (PNG render of `home.webp`): the mockup confirms the table below — cream page background, dark forest-green filled buttons/footer/section titles, oak-brown end-grain emblem and thin oak rules — so no hex value changes and the verified ratios below remain valid. Ratios below were computed with the WCAG 2.x relative-luminance formula.

**Light theme** (`styles/tokens.css`, `[data-theme="light"]`):

| Token                       | Value                 | Note / verified ratio                                                                                       |
| --------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------- |
| `--bg-0`                    | `#F6F0E6`             | cream page background (spec)                                                                                |
| `--bg-1`                    | `#EFE6D6`             | derived, deeper cream for section banding                                                                   |
| `--surface-1`               | `#FFFDF9`             | card surface (spec)                                                                                         |
| `--surface-2`               | `#FAF3E7`             | derived, warm hover/alt surface                                                                             |
| `--text-1`                  | `#2B241E`             | ink — 13.48:1 on `--bg-0`                                                                                   |
| `--text-2`                  | `#52463C`             | derived — 8.05:1 on `--bg-0`, 8.99:1 on `--surface-1`                                                       |
| `--muted`                   | `#6B5E52`             | 5.53:1 on `--bg-0` (AA normal text)                                                                         |
| `--border-1` / `--border-2` | `#E3D8C4` / `#D2C3A9` | derived warm borders                                                                                        |
| `--accent-1`                | `#B07A45`             | oak — 3.24:1 on cream: **decorative, large text (≥3:1), borders, focus rings only**, never normal-size text |
| `--accent-1-text`           | `#8A5A2B`             | darker oak for accent TEXT — 5.18:1 on `--bg-0`, 5.78:1 on `--surface-1`                                    |
| `--accent-2`                | `#2F4A3A`             | dark green — filled buttons, footer; white/cream text on it is 8.57–9.72:1                                  |
| `--accent-2-text`           | `#2F4A3A`             | dark green as text on cream: 8.57:1                                                                         |
| `--btn-fg`                  | `#FFFDF9`             | button label on dark green: 9.72:1                                                                          |
| `--danger`                  | `#B3261E`             | Axons default `#ff5470` is only 2.74:1 on cream — override: 5.77:1 / 6.43:1 on surfaces                     |
| `--ok`                      | `#1B5E20`             | Axons default `#27d39a` is 1.7:1 on cream — override: 6.94:1                                                |
| `--warn`                    | `#8A5300`             | Axons default `#f59e0b` is 1.89:1 on cream — override: 5.58:1                                               |
| shadows                     | warm tint             | replace the blue-tinted `rgba(28, 39, 72, …)` shadows with a warm brown tint                                |

**Dark theme** (`:root`):

| Token                            | Value                                                 | Note / verified ratio                                                                             |
| -------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `--bg-0`                         | `#1C1915`                                             | (spec)                                                                                            |
| `--bg-1`                         | `#211C16`                                             | derived, between bg and surface                                                                   |
| `--surface-1`                    | `#26221D`                                             | (spec)                                                                                            |
| `--surface-2`                    | `#2E2820`                                             | derived                                                                                           |
| `--text-1`                       | `#F6F0E6`                                             | cream — 15.45:1 on `--bg-0`                                                                       |
| `--text-2`                       | `#D9CEBF`                                             | derived — 11.28:1 on `--bg-0`                                                                     |
| `--muted`                        | `#A79B8B`                                             | derived — 6.42:1 on `--bg-0`, 5.8:1 on `--surface-1`                                              |
| `--border-1` / `--border-2`      | `#3A332B` / `#4A4136`                                 | derived warm borders                                                                              |
| `--accent-1`                     | `#B07A45`                                             | oak — 4.77:1 on `--bg-0` (passes AA) but 4.3:1 on `--surface-1`: use the text variant on surfaces |
| `--accent-1-text`                | `#C9A06B`                                             | lighter oak for accent TEXT — 7.27:1 on `--bg-0`, 6.56:1 on `--surface-1`                         |
| `--accent-2` / `--accent-2-text` | `#7FA58C`                                             | lighter green (spec) — 6.39:1 on `--bg-0`, 5.77:1 on `--surface-1`                                |
| `--btn-fg`                       | `#1C1915`                                             | ink on a light-green primary button: 6.39:1 (see MUI palette below)                               |
| `--danger` / `--ok` / `--warn`   | keep Axons defaults `#ff5470` / `#27d39a` / `#f59e0b` | 5.63 / 9.06 / 8.15:1 on `--bg-0` — they pass in dark                                              |

- Rule for both themes: **any text placed on an accent colour must reach ≥ 4.5:1** (AA normal text); ≥ 3:1 only for large text, borders, focus indicators. The a11y e2e spec (`tests/e2e/a11y.spec.ts`) is the gate.

### 5. Typography

- Define `--font-serif` (elegant serif, headings) and override `--font-sans` (clean sans, body) in `styles/tokens.css`. Free-licence web fonts only (e.g. serif: Cormorant Garamond / Fraunces; sans: Inter — developer picks, licence must permit web embedding). Load them with `@font-face` rules in the site-owned `styles/tokens.css`, committing the font files under `./public/fonts/` (free licence, no npm package, no `next/font`; `app/[locale]/layout.tsx` is an engine file and is never modified — upstream entry 7), exposing the families as CSS variables consumed by the tokens. Cross-check 2026-12-09: the mockup indeed pairs a bookish, medium-contrast serif (hero H1, section titles, card titles) with a clean humanist sans (nav, body, form labels) — the chosen families must reproduce that split and mood.
- Headings render with the serif stack, body with the sans stack. The font must cover French accented Latin (é è à ê ç œ Œ « » …): check a **rendered** page, not the build (docs/seo-layout.md → social images warns about this trap for the OG font too).
- If applying the serif stack to headings would require editing an engine file (`styles/base.css`, `components/ui/material/theme.ts`, `app/layout.tsx`), do NOT edit it: append an entry to `./specs/upstream.md` and report to chief.

### 6. MUI palette (`constants/site.ts` → `PALETTE`)

- `light: { primary: "#2F4A3A", secondary: "#B07A45", contrastText: "#FFFDF9" }` — primary (dark green) carries filled buttons with cream label (9.72:1).
- `dark: { primary: "#7FA58C", secondary: "#B07A45", contrastText: "#1C1915" }` — light-green primary with ink label (6.39:1); focus rings on it pass ≥ 3:1 against both backgrounds.
- Keep `PALETTE` in step with `styles/tokens.css` (the file comment requires it). Oak as MUI `secondary`: never place small text on it unless the a11y test proves ≥ 4.5:1.

### 7. Social image (`components/og/OgImage.tsx`)

- Rewrite `OG_THEME` colours to the site palette (cream background, ink text, oak/green accents, serif title). Keep the existing font pipeline (`assets/og/`, Geist, OFL) or swap for the site fonts; whatever is used must cover the accented characters of « Chêne & Fil » and of the EN copy.

### 8. Demo notice and fictional business facts

- Mandatory notice, always visible on **every page**: FR « Site de démonstration — entreprise fictive », EN « Demonstration site — fictional business ». The notice strings are messages (copy files owned by spec 03); this spec fixes the exact wording and the requirement that it is always visible (small, not hidden, both themes). Delivery: the notice travels inside the engine `footer.tagline` message value — the engine `Footer` renders it as a plain string on every page (`components/layout/Footer.tsx` line 25, no interpolation); `app/[locale]/layout.tsx` is an engine file and is never modified (upstream entry 7). Canonical wording source: the `common.demoNotice` key (spec 03 §10).
- Fictional contact data (constants in `constants/site.ts`, used by header/footer/legal/structured data):
    - Phone: `02 00 00 00 00` (fixed by original spec §1 — never a real number).
    - Email: domain `example.com` only, e.g. `contact@example.com` (fixed by original spec §1).
    - Address: a plausible but **non-existent** Nantes street address, e.g. « 7 Rue des Menuisiers, 44000 Nantes » — the developer must verify the street does not exist before launch.
    - Opening hours: Tue–Sat 8:30–18:00 (original spec §3).
- No real person, address, phone or company number anywhere in the identity files.

## Files to Create/Modify

- `./constants/site.ts` - `SITE_NAME`, `DEFAULT_TITLE`, `DEFAULT_DESCRIPTION`, `GITHUB_URL`/`GITHUB_LINK_ENABLED`, `BRAND_ACCENT_FROM`, `PALETTE`, `SPLASH`, fictional contact constants.
- `./styles/tokens.css` - all colour tokens (light + dark blocks), font tokens (`--font-serif`, `--font-sans`) and the `@font-face` rules loading the web font files committed under `./public/fonts/`, per the tables above.
- `./components/ui/Logo.tsx` - new SVG drawing (wood-slice emblem + two-line serif wordmark), keeping the `useId` and `logo__*` contracts.
- `./app/icon.svg` - new favicon (site emblem).
- `./components/og/OgImage.tsx` - `OG_THEME` colours and title font for the social image.
- `./app/[locale]/layout.tsx` - **NOT modified** (engine file; upstream entry 7): web fonts load via `@font-face` in `./styles/tokens.css` + files under `./public/fonts/`; the demo notice travels inside the engine `footer.tagline` message value (spec 03 §10). No layout edit is needed.
- `.env.example` - document `NEXT_PUBLIC_LOCALES=fr,en` and `NEXT_PUBLIC_DEFAULT_LOCALE=fr`.

## Dependencies to Install

- None. Web fonts are files committed under `./public/fonts/`, loaded via `@font-face` rules in `styles/tokens.css`; no npm package and no `next/font` are required by this spec.

## Validation Criteria

- [ ] `SITE_NAME` is « Atelier Chêne & Fil » everywhere; the name appears identically in FR and EN (never translated); no page or metadata still shows « Axons » as the site name (Lot 1 done-when).
- [ ] Logo renders as simple SVG (emblem + two-line serif wordmark), accessible name = `SITE_NAME`, unique SVG ids when logo + splash + loader render simultaneously.
- [ ] Favicon (`app/icon.svg`) serves the site emblem; social image uses the site palette.
- [ ] Every text/background pair meets WCAG AA (≥ 4.5:1 normal text, ≥ 3:1 large text/UI) in BOTH themes, verified by `tests/e2e/a11y.spec.ts` and by hand on a rendered page.
- [ ] Light and dark themes match the palette tables above (oak `#B07A45`, dark green `#2F4A3A`, cream `#F6F0E6`/`#FFFDF9`, ink `#2B241E`, muted `#6B5E52`; dark bg `#1C1915`/`#26221D`, green `#7FA58C`).
- [ ] Headings render in a free-licence serif web font, body in a sans; French accented characters render correctly on a rendered page.
- [ ] The demo notice « Site de démonstration — entreprise fictive » / « Demonstration site — fictional business » is visible on every page in both languages and both themes.
- [ ] Only fictional contact data exists: phone `02 00 00 00 00`, `@example.com` email, non-existent Nantes street, hours Tue–Sat 8:30–18:00.
- [ ] Served locales are fr + en only (`NEXT_PUBLIC_LOCALES`), default fr; no engine file was modified (`git status` clean outside identity files).

## Test Objectives

- Test 1 (contrast, e2e): `tests/e2e/a11y.spec.ts` (axe) passes on the home page in both themes and both languages — no AA violation for text, focus indicators or form controls.
- Test 2 (logo integrity, unit): rendering the logo twice in one document (e.g. header + splash) produces no duplicated SVG ids; each `url(#…)` reference resolves within its own instance.
- Test 3 (name, unit/e2e): the document title and `og:siteName` contain « Atelier Chêne & Fil » in both locales; the name string is identical across locales (no translation).
- Test 4 (demo notice, e2e): the notice text is present and visible on every existing page type in FR and EN, light and dark.
- Test 5 (fonts): a rendered page shows the serif stack on headings and covers « Chêne », « é », « œ » glyphs (visual check per docs/seo-layout.md, not a build log).
- Test 6 (favicon): `/icon.svg` (Next app-icon convention) serves the new emblem in both `npm run dev` and a production build.
