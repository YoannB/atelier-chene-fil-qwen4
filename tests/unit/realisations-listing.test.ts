// @vitest-environment node
// Inline fixtures, no fs: every fixture is built by a factory function at call time. The shape
// mirrors tests/unit/realisations-extra.test.ts (the sibling suite for lib/realisations/extra.ts).
import type { ListedArticle } from "@/lib/articles/parse";
import { filterByCategory, parseCategoryParam, sortNewestFirst } from "@/lib/realisations/listing";
import { REALISATION_CATEGORIES } from "@/lib/realisations/extra";
import { describe, expect, it } from "vitest";

// A minimal listed article; `category` overrides the front-matter `extra` (undefined = no extra).
const listed = (id: string, date: string, category?: string): ListedArticle => ({
    article: {
        id,
        locale: "fr",
        slug: id,
        title: id,
        description: "",
        date,
        body: "",
        ...(category === undefined ? {} : { extra: { category } }),
    },
    isFallback: false,
});

describe("parseCategoryParam", () => {
    it("returns null for a missing, empty or whitespace-only param (= Tous)", () => {
        expect(parseCategoryParam(undefined)).toBeNull();
        expect(parseCategoryParam("")).toBeNull();
        expect(parseCategoryParam("   ")).toBeNull();
    });

    it("accepts every one of the six category keys", () => {
        for (const key of REALISATION_CATEGORIES) {
            expect(parseCategoryParam(key)).toBe(key);
        }
    });

    it("is case-insensitive and trims surrounding whitespace", () => {
        expect(parseCategoryParam("STAIRS")).toBe("stairs");
        expect(parseCategoryParam("  Kitchen  ")).toBe("kitchen");
        expect(parseCategoryParam("\tOutdoor\n")).toBe("outdoor");
    });

    it("takes the first value of a repeated param", () => {
        expect(parseCategoryParam(["stairs", "kitchen"])).toBe("stairs");
        expect(parseCategoryParam(["kitchen", "stairs"])).toBe("kitchen");
    });

    it("returns null for an empty array or an unknown value (never throws)", () => {
        expect(parseCategoryParam([])).toBeNull();
        expect(parseCategoryParam(["", "stairs"])).toBeNull();
        expect(parseCategoryParam("windows")).toBeNull();
        expect(parseCategoryParam("stairs2")).toBeNull();
    });
});

describe("filterByCategory", () => {
    const items = [
        listed("a", "2026-01-01", "stairs"),
        listed("b", "2026-02-01", "kitchen"),
        listed("c", "2026-03-01", "stairs"),
        listed("d", "2026-04-01"), // no extra at all
        listed("e", "2026-05-01", "windows"), // unknown category value
        listed("f", "2026-06-01", "Stairs"), // wrong case: the filter is a strict equality
    ];

    it("keeps only the entries whose category matches exactly", () => {
        expect(filterByCategory(items, "stairs").map(({ article }) => article.id)).toEqual(["a", "c"]);
        expect(filterByCategory(items, "kitchen").map(({ article }) => article.id)).toEqual(["b"]);
    });

    it("excludes entries with a missing or unknown category (the filter is a strict equality)", () => {
        // "door" is a valid category no fixture holds: the missing-extra, unknown-value and
        // wrong-case entries are all excluded by the strict comparison.
        expect(filterByCategory(items, "door")).toEqual([]);
    });

    it("returns an empty list for an empty input (and never mutates it)", () => {
        expect(filterByCategory([], "stairs")).toEqual([]);
        expect(items).toHaveLength(6);
    });
});

describe("sortNewestFirst", () => {
    it("orders by date descending (ISO dates: lexicographic = chronological)", () => {
        const items = [listed("a", "2026-01-01"), listed("b", "2026-05-01"), listed("c", "2026-03-01")];
        expect(sortNewestFirst(items).map(({ article }) => article.id)).toEqual(["b", "c", "a"]);
    });

    it("breaks date ties by id ascending (stable order)", () => {
        const items = [listed("z", "2026-05-01"), listed("a", "2026-05-01"), listed("m", "2026-05-01")];
        expect(sortNewestFirst(items).map(({ article }) => article.id)).toEqual(["a", "m", "z"]);
    });

    it("handles the empty and single-item lists, and never mutates the input", () => {
        expect(sortNewestFirst([])).toEqual([]);
        const single = [listed("a", "2026-01-01")];
        expect(sortNewestFirst(single)).toEqual(single);
        const items = [listed("b", "2026-02-01"), listed("a", "2026-01-01")];
        sortNewestFirst(items);
        expect(items.map(({ article }) => article.id)).toEqual(["b", "a"]);
    });
});
