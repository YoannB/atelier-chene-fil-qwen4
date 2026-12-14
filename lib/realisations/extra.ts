// PURE module (no fs, no next-intl): narrowing of the site's OWN front-matter extension fields for
// the realisations collection (content/realisations/<id>/<locale>.md). The engine passes unknown
// front-matter keys through `Article.extra` unvalidated by design (« narrowing them is the derived
// site's job » — lib/articles/parse.ts); this module is that job for the projects collection.
// Fail-fast: an invalid file throws at BUILD time with its path, never a silently missing page
// (same spirit as lib/articles/parse.ts). Contract: specs/02-pages.md §3.
import { isValidIsoDate, type Article } from "@/lib/articles/parse";

// The six project categories (spec 02 §3): the listing filter chips and the detail page labels read them.
export const REALISATION_CATEGORIES = ["stairs", "kitchen", "storage", "door", "furniture", "outdoor"] as const;
export type RealisationCategory = (typeof REALISATION_CATEGORIES)[number];

// The narrowed `extra` of one realisation translation. `date` repeats `Article.date` (the engine
// already validates it) so the whole contract is checked in one place, fail-fast.
export interface RealisationExtra {
    category: RealisationCategory;
    city: string;
    wood: string;
    duration: string;
    // 3 to 6 site-absolute image paths, in display order.
    gallery: readonly string[];
    // ISO calendar date (YYYY-MM-DD) — the end of the work.
    date: string;
}

// The seam a route reads: everything this module needs from a parsed translation (an `Article` fits).
export type RealisationSource = Pick<Article, "id" | "locale" | "date" | "extra">;

function fail(file: string, message: string): never {
    throw new Error(`Realisation ${file}: ${message}`);
}

function fileOf(source: RealisationSource): string {
    return `realisations/${source.id}/${source.locale}.md`;
}

// Local copy of the engine's private requiredString (same message, same narrowing contract).
function requiredString(extra: Readonly<Record<string, unknown>>, key: string, file: string): string {
    const value = extra[key];
    if (typeof value !== "string" || !value.trim()) fail(file, `field "${key}" required (non-empty text).`);
    return value.trim();
}

// Narrows and validates the site's extension fields of one realisation translation, fail-fast with
// the offending file path. Throws on the first invalid field; never returns a partial value.
export function narrowRealisationExtra(source: RealisationSource): RealisationExtra {
    const file = fileOf(source);
    const extra: Readonly<Record<string, unknown>> = source.extra ?? {};

    const rawCategory = extra["category"];
    const category = REALISATION_CATEGORIES.find((candidate) => candidate === rawCategory);
    if (category === undefined)
        fail(
            file,
            `field "category" must be one of ${REALISATION_CATEGORIES.join(" | ")} (got ${JSON.stringify(rawCategory)}).`,
        );

    const city = requiredString(extra, "city", file);
    const wood = requiredString(extra, "wood", file);
    const duration = requiredString(extra, "duration", file);

    const rawGallery = extra["gallery"];
    if (!Array.isArray(rawGallery)) fail(file, `field "gallery" required (array of 3 to 6 image paths).`);
    if (rawGallery.length < 3 || rawGallery.length > 6)
        fail(file, `field "gallery" must hold 3 to 6 image paths (got ${rawGallery.length}).`);
    const gallery: string[] = [];
    for (const path of rawGallery) {
        if (typeof path !== "string" || !path.startsWith("/"))
            fail(file, `gallery path "${path}" must be an absolute site path (/...).`);
        gallery.push(path);
    }

    if (!isValidIsoDate(source.date)) fail(file, `invalid date "${source.date}" (expected: YYYY-MM-DD).`);

    return { category, city, wood, duration, gallery, date: source.date };
}
