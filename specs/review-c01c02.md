# Review C01/C02 — Golden sample `content/realisations/suspended-oak-staircase/` (fr.md, en.md)

## VERDICT: APPROVED

C03–C18 may proceed using this golden sample as the template.
0 blocker, 1 warning, 3 info findings.

## Gates

| Gate                                                    | Result                                      |
| ------------------------------------------------------- | ------------------------------------------- |
| `npm run typecheck`                                     | PASS (tsc --noEmit clean)                   |
| `npm run test`                                          | PASS (58 files, 942/942)                    |
| Real engine parser (`parseArticleFile`) over both files | PASS — both parse, no throw                 |
| Prettier LF / straight apostrophes                      | PASS — no U+2019/2018/201C/201D, LF endings |

## Findings

| #   | Severity | File                | Location                        | Issue                                                                                                                                                                                                                                                                          | Required fix                                                                                                                                                                                                                               |
| --- | -------- | ------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Warning  | fr.md + en.md       | `image`, `gallery` front matter | Referenced assets `public/realisations/suspended-oak-staircase/{cover,gallery-01..04}.webp` do not exist (`public/realisations/` missing). Engine only validates the path shape (leading `/`), so build/tests pass, but the detail page would render broken images at runtime. | Add the 5 WebP files (≤1600 px, ≈200 KB, spec original §5) in the asset phase. Path convention is correct and mechanically reproducible — no front-matter change needed.                                                                   |
| 2   | Info     | fr.md:21 / en.md:21 | `slug`                          | fr slug `escalier-suspendu-chene` differs from en slug `suspended-oak-staircase`.                                                                                                                                                                                              | None — intentional. Spec 03 line 80: "fr and en slugs may differ"; line 83 normative inventory lists exactly these two slugs. Engine resolves per-locale slugs via `findArticle(catalog, locale, slug)`. Keep per-locale slugs in C03–C18. |
| 3   | Info     | fr.md + en.md       | `imageAlt`, `galleryAlts`       | Not validated by the engine (`narrowRealisationExtra` checks only category/city/wood/duration/gallery/date); consumed defensively in `app/[locale]/projects/[slug]/page.tsx` (filtered, fallback = title).                                                                     | None for this sample. C03–C18 must keep `galleryAlts` length parallel to `gallery` (here 4 = 4) and meaningful alts in both languages (original §5 line 132).                                                                              |
| 4   | Info     | fr.md:20 / en.md:20 | `description`                   | Contract: 1 sentence, ≤160 chars, mentions wood + category + city.                                                                                                                                                                                                             | Verified: fr 144 chars, en 132 chars; both mention wood, category, city; 1 sentence; no superlatives. Keep this pattern.                                                                                                                   |

## `image` vs `cover` — claim CONFIRMED

The claim is correct: the original spec §5 table (`./specs/original/spec.md` line 125) uses `cover`, but the engine reserves `image` (`lib/articles/parse.ts` line 50 `RESERVED_FIELDS`) and validates it (must start with `/`, lines 96–100). A `cover` field would land unvalidated in `extra` and would never be read — the detail page uses `article.image` as the cover. Spec 03 line 94 already flags this divergence: "Do not reintroduce `cover`." The golden sample correctly uses `image`; C03–C18 must too.

## Checklist verification (all PASS)

1. **Schema fidelity**: 12 front-matter fields in identical order in both files (`title, date, category, city, wood, duration, image, imageAlt, gallery, galleryAlts, description, slug`) — matches spec 03 line 93 and the engine contract. Unquoted `date: 2026-09-14` parses as a YAML string (verified empirically with the project's `yaml` package), so `requiredString` accepts it; same convention as `content/articles/`.
2. **fr/en mirror**: same fields, same order, same date/category/city, gallery 4 = galleryAlts 4 in both files.
3. **Content rules**: fictional client only ("Une famille de Rezé" / "A family in Rezé"); no real person, address, phone or company number; service zone stated as the full "Loire-Atlantique et Vendée (44/85)" / "the whole Loire-Atlantique and Vendée (44/85) area" — never narrower. Category `stairs` ∈ `REALISATION_CATEGORIES`; wood/city within spec 03 line 81 limits.
4. **Body**: exactly 3 paragraphs per locale (request / constraints / solution), no headings, no HTML, straight apostrophes, LF.
5. **Template reproducibility**: mechanical conventions (`gallery-NN.webp` naming, per-locale slugs, 1-sentence description) are stable and can be copied by C03–C18.
6. **Gates**: typecheck + 942 tests pass (see table above).

## Note for the chief

- Finding 1 is an asset-phase dependency, not a template defect: it does not block C03–C18 content writing, but the 5 WebP files per project must exist before the projects phase is "done".
- `./specs/upstream.md`: no new entry required from this review (the `image` vs `cover` divergence is already tracked in spec 03 line 94).
