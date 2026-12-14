// PURE module (no fs, no next-intl, no React): the projects listing view logic (spec 02 §4) —
// the `?categorie=` search param, the category filter and the newest-first order. Unit-tested in
// tests/unit/realisations-listing.test.ts. The engine's `collectionListing` factory has no
// category filter, so this route is site-owned (spec 02 §4 deviation note).
import type { ListedArticle } from "@/lib/articles/parse";
import { REALISATION_CATEGORIES, type RealisationCategory } from "./extra";

/**
 * The `?categorie=` search param of the listing route: one of the six English category keys
 * (trimmed, case-insensitive; a repeated param takes its first value), else null (= "Tous", the
 * full list). Unknown or invalid values never throw: the listing shows the full list (spec 02 §4).
 */
export function parseCategoryParam(raw: string | string[] | undefined): RealisationCategory | null {
    const value = (Array.isArray(raw) ? raw[0] : raw)?.trim().toLowerCase();
    if (!value) return null;
    return REALISATION_CATEGORIES.find((category) => category === value) ?? null;
}

/**
 * The listed articles whose front-matter `category` is exactly `category`. An entry with a missing
 * or unknown category is never shown in a filtered view (the engine passes `extra` through
 * unvalidated by design; narrowing is the derived site's job — the detail route fails fast).
 */
export function filterByCategory(items: readonly ListedArticle[], category: RealisationCategory): ListedArticle[] {
    return items.filter(({ article }) => article.extra?.["category"] === category);
}

/**
 * Newest first: the displayed translation's `date` (YYYY-MM-DD, lexicographic = chronological)
 * descending, ties broken by id ascending for a stable order (same spirit as the engine's
 * `buildCatalog`, which orders by the entry's latest translation date).
 */
export function sortNewestFirst(items: readonly ListedArticle[]): ListedArticle[] {
    return [...items].sort(
        (a, b) => b.article.date.localeCompare(a.article.date) || a.article.id.localeCompare(b.article.id),
    );
}
