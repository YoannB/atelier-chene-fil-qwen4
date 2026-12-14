# Atelier Chêne & Fil — site specification

Showcase site: a fictional carpenter's website with an appointment request form.
This document describes WHAT to build. It is split into independent lots (bottom of the file);
each lot can be built and checked on its own, in its own session.

## 1. Product

- **Business (fictional):** "Atelier Chêne & Fil", a small carpentry and joinery workshop in Nantes (France).
  Made-to-measure work in solid wood: staircases, kitchens, bookshelves, doors, tables, terraces.
- **Goal of the site:** show the workshop's past projects, explain how it works, and turn visitors into
  appointment requests.
- **Audience:** private homeowners around Nantes (about 50 km). Mostly mobile visitors.
- **Tone:** warm, simple, precise. First person plural ("nous"). No marketing superlatives.
- **Demo status:** the business is fictional. Every page shows a small, always-visible notice:
  "Site de démonstration — entreprise fictive". No real person, address, phone or company number.
  Use an obviously fictional phone (`02 00 00 00 00`), email domain `example.com`,
  and a plausible but non-existent street address in Nantes.

## 2. Visual reference

- The mockup `../mockups/home.webp` is the visual reference for
  layout, palette and mood. It shows the home page: header, full-width hero, "Réalisations" title
  between two thin oak lines, 6 project cards (photo, serif title, calendar icon + month and year),
  the appointment block (workshop photo on a dark green gradient on the left, form card on the right),
  dark green footer.
- When the mockup and this text disagree, **this text wins**. Known, intended differences:
    - the home page has two extra sections (savoir-faire summary, how it goes) between the projects
      and the appointment block;
    - the form has more fields than the mockup (section 6);
    - the menu item "Contact" of the mockup is named "Rendez-vous" and leads to the appointment page;
    - the footer social icons (Instagram, Facebook) are left out: the business is fictional;
    - the footer also carries the demo notice, hours, phone and email.
- Logo: round end-grain wood slice emblem + two-line serif wordmark "Atelier / Chêne & Fil",
  as in the mockup (drawn as simple SVG, no photo).
- Palette (light theme):
    - background cream `#F6F0E6`, surface `#FFFDF9`
    - oak (primary accent) `#B07A45`
    - dark green (secondary accent, buttons) `#2F4A3A`
    - text ink `#2B241E`, muted text `#6B5E52`
- Dark theme: same hues, darkened backgrounds (`#1C1915` / `#26221D`), cream text, oak and a lighter
  green (`#7FA58C`) for accents. Contrast must meet WCAG AA in both themes.
- Typography: elegant serif for headings, clean sans-serif for body. Free web fonts only.
- Shapes: rounded cards, soft shadows, generous whitespace. Photos are the main decoration.

## 3. Languages and URLs

- French is the default and main language. English is the second language. No other language is served.
- All visible text exists in both languages. Project content (section 5) is written in French
  and English.
- Pages and localized URLs:

| Page                           | French                 | English               |
| ------------------------------ | ---------------------- | --------------------- |
| Home                           | `/`                    | `/en`                 |
| Projects listing               | `/realisations`        | `/en/projects`        |
| Project detail                 | `/realisations/<slug>` | `/en/projects/<slug>` |
| Craft / how we work            | `/savoir-faire`        | `/en/craft`           |
| Appointment request            | `/rendez-vous`         | `/en/appointment`     |
| Legal notice, privacy, cookies | existing pages         | existing pages        |

- Header menu: Réalisations, Savoir-faire, Rendez-vous (highlighted as a button), language switch,
  light/dark toggle.
- Footer: workshop name, address, opening hours (Tue–Sat, 8:30–18:00), phone, email,
  links to legal notice, privacy and cookies, and the demo notice.

## 4. Pages

### 4.1 Home

In this order:

1. **Hero:** large photo (oak staircase in warm light), headline "Le bois, sur mesure",
   subtitle "Un savoir-faire artisanal pour des projets uniques et durables.", one dark green
   button "Prendre rendez-vous" with an arrow (goes to the appointment page).
2. **Latest projects:** the 6 most recent projects as cards (photo, title, month and year, as in the mockup).
   Link "Toutes nos réalisations".
3. **Savoir-faire summary:** 3 short blocks (Matières / Méthode / Proximité), each with an icon,
   a title and 2 lines. Link to the craft page.
4. **How it goes:** 4 numbered steps — 1. Demande de rendez-vous, 2. Visite et mesures, 3. Devis détaillé, 4. Fabrication et pose.
5. **Appointment section:** as in the mockup, the appointment form (section 6) in a card next to
   a workshop photo. It is the same form as on the appointment page, not a second implementation.
   Until Lot 4 is done, this section shows a card with the photo and the "Prendre rendez-vous" button.

### 4.2 Projects listing

- Grid of project cards, newest first, with pagination when there are more than 9 projects.
- Filter chips by category: Tous, Escaliers, Cuisines, Rangements, Portes, Mobilier, Extérieur.
  A filter must not break the page without JavaScript (the full list stays reachable).

### 4.3 Project detail

- Title, category, month and year, city (e.g. "Rezé"), wood species, duration of the work.
- Cover photo, then a 3 to 6 photo gallery (click to enlarge, keyboard accessible, Escape closes).
- Body text: the request, the constraints, the solution (3 short paragraphs).
- At the end: "Un projet similaire ?" with the "Prendre rendez-vous" button, and links to the
  previous and next projects.

### 4.4 Craft (savoir-faire)

Static page: the workshop story (fictional), the woods used (oak, ash, walnut, Douglas fir —
local and certified origin), the 4 steps from section 4.1 in more detail, and the service area.

### 4.5 Appointment request

See section 6. Short intro above the form: what happens after sending (an answer within
2 working days by phone or email; the date chosen is a preference, not a confirmed booking).

### 4.6 Not found

Friendly 404 in the site's style with links to the home page and the projects.

## 5. Project content

Each project is one Markdown content file per language with this front matter:

| Field         | Type                                                       | Example                      |
| ------------- | ---------------------------------------------------------- | ---------------------------- |
| `title`       | string                                                     | "Escalier suspendu en chêne" |
| `date`        | ISO date (end of work)                                     | `2026-09-14`                 |
| `category`    | one of: stairs, kitchen, storage, door, furniture, outdoor | `stairs`                     |
| `city`        | string                                                     | "Rezé"                       |
| `wood`        | string                                                     | "Chêne massif"               |
| `duration`    | string                                                     | "3 semaines"                 |
| `cover`       | image path                                                 |                              |
| `gallery`     | list of image paths (3–6)                                  |                              |
| `description` | 1 sentence, used for SEO and cards                         |                              |

- Provide **9 demo projects** covering every category (so pagination shows a second page).
- Images: royalty-free photos (keep the source and license of each photo in a credits list shown
  on the legal page) or clearly neutral placeholders. WebP, max 1600 px wide, about 200 KB max each.
  Every image has a meaningful alt text in both languages.

## 6. Appointment request form

It is a **request**, not a booking system: no availability calendar, no account.

### Fields

| Field          | Rules                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Nom            | required, 2–80 characters                                                                                                   |
| Email          | required, valid email                                                                                                       |
| Téléphone      | optional, French format accepted (`06 12 34 56 78`, `+33 6...`)                                                             |
| Code postal    | required, 5 digits; outside Loire-Atlantique (44) or Vendée (85) → soft warning, not an error                               |
| Type de projet | required, select: Escalier, Cuisine, Rangement / bibliothèque, Porte, Mobilier, Extérieur / terrasse, Autre                 |
| Date souhaitée | required, date picker: from 3 days after today to 90 days ahead, Tuesday to Saturday only, French holidays not blocked (v1) |
| Créneau        | required, radio: Matin / Après-midi                                                                                         |
| Message        | required, 20–1500 characters, with a live character counter                                                                 |
| Consentement   | required checkbox: "J'accepte que mes données soient utilisées pour répondre à ma demande" with a link to the privacy page  |

### Behavior

- Validation runs in the browser (errors shown under each field and in a summary at the top,
  focus moves to the summary) **and again on the server**. The server is the authority.
- Invisible anti-spam field (honeypot) and a server-side rate limit (e.g. 5 requests per hour per visitor).
- **Demo mode (the only mode in v1):** the server validates the request, sends nothing and stores
  nothing, and answers with a confirmation. The confirmation screen shows a recap of the request,
  a fictional reference (e.g. `RDV-20261208-4F2A`) and the line "Démo : aucune demande n'a été envoyée."
- Errors (network, server, rate limit) show a clear message and keep the typed values.
- While sending, the button is disabled and shows a busy state; a double click sends once.
- The data never appears in URLs, logs or analytics.
- Accessible: real labels, `aria-describedby` for errors and hints, keyboard-usable date picker,
  error messages announced to screen readers.

### Later (out of scope v1, design must not prevent it)

Delivery by email to the workshop and an acknowledgement email to the visitor.

## 7. SEO

- Unique title and description per page and per language, `hreflang` between fr and en,
  canonical URLs, sitemap including project pages.
- Structured data: `HomeAndConstructionBusiness` on the home page (name, fictional address,
  opening hours, area served), `BreadcrumbList` on project pages, `CreativeWork` or `Article`
  for each project.
- Social image (Open Graph) for the home page and each project (its cover).
- Because the business is fictional, the deployed demo is **not indexed** (robots noindex on every
  page) while all the markup above is still produced and valid.

## 8. Legal pages

Adapt the existing legal notice, privacy and cookies pages to the fictional workshop:

- legal notice: fictional company, publisher = the showcase author, host, photo credits;
- privacy: what the form collects, why, for how long (in demo mode: nothing is kept), rights;
- each page repeats that the business is fictional.

## 9. Optional — AI project helper (last lot, only if the other lots are done)

- On the appointment page, a "M'aider à décrire mon projet" panel: the visitor types a few free
  words ("je veux une bibliothèque autour d'une porte, 3 m de large"), the AI returns:
  a suggested project type and a clear, polite message (5 lines max) in the visitor's language.
- The visitor reviews it, then clicks "Utiliser ce texte" to fill the Type and Message fields.
  Nothing is filled without that click. The visitor can edit everything afterwards.
- The AI never gives prices, delays or technical promises. A notice says the text is AI-generated.
- Uses the free model with the daily per-visitor quota; when AI is off or the quota is reached,
  the panel is hidden or explains it, and the form works the same.

## 10. Out of scope

Real booking calendar, payment, customer accounts, admin back-office, reviews, live chat,
newsletter, blog, analytics beyond what already exists.

## 11. Lots

Each lot lists what must be true at the end. Build them in this order; a lot only relies on the
lots before it.

**Lot 1 — Identity and shell**

- Site name, palette (light and dark), fonts, logo (section 2), favicon.
- Header, footer and demo notice as in section 3, French and English only.
- Done when: every existing page shows the new identity in both themes and both languages,
  contrast is AA, nothing refers to the original template's name.

**Lot 2 — Projects**

- Project content type (section 5), 9 demo projects in fr and en with images and alt texts.
- Listing (4.2) with category filter and pagination, detail page (4.3) with gallery.
- Done when: all 18 pages render, filters and pagination work, gallery works with keyboard,
  tests cover the filter and the gallery logic.

**Lot 3 — Home and craft pages**

- Home (4.1) and craft page (4.4), 404 (4.6).
- Done when: the home page matches the mockup's structure and the latest 6 projects come from Lot 2
  content (no duplicated data).

**Lot 4 — Appointment request**

- Appointment page and form (section 6), server validation, demo-mode confirmation;
  the home page appointment section switches from the card to the form.
- Done when: every validation rule has a unit test (browser and server share the same rules),
  an end-to-end test sends a valid request and sees the confirmation, another one sees the errors,
  the honeypot and rate limit are tested.

**Lot 5 — SEO and legal**

- Section 7 and section 8.
- Done when: structured data validates, hreflang/canonical are correct on every page type,
  the sitemap lists all pages, noindex is present on the demo deployment.

**Lot 6 — AI helper (optional)**

- Section 9.
- Done when: the helper works with AI on, the form works unchanged with AI off,
  and the prompt and API key never reach the browser.

## 12. Open points (defaults used until decided)

- Second language: English (default). Could be removed to keep the site French-only.
- Demo indexing: noindex (default).
- Photo source: royalty-free stock (default) or AI-generated images.
