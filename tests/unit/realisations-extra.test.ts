// @vitest-environment node
// Inline fixtures, no fs: every fixture is built by a factory function at call time. The closing
// `---` gotcha (docs/testing.md) does not apply here — this module takes objects, not Markdown —
// but the shape mirrors tests/unit/articles-parse.test.ts (the engine's analogous suite).
import { narrowRealisationExtra, REALISATION_CATEGORIES, type RealisationSource } from "@/lib/realisations/extra";
import { describe, expect, it } from "vitest";

const ID = "escalier-villa";
const LOCALE = "fr";
const FILE = "realisations/escalier-villa/fr.md";

const paths = (n: number): string[] => Array.from({ length: n }, (_, i) => `/realisations/${ID}/img-${i + 1}.jpg`);

// A fully valid `extra`; tests override ONE key at a time (or omit one with `omit`).
const validExtra = (o: Record<string, unknown> = {}): Record<string, unknown> => ({
    category: "stairs",
    city: "Lyon",
    wood: "Chêne massif",
    duration: "3 semaines",
    gallery: paths(3),
    ...o,
});

const omit = (o: Record<string, unknown>, key: string): Record<string, unknown> => {
    const copy = { ...o };
    delete copy[key];
    return copy;
};

// A fully valid source; tests override ONE key at a time.
const validSource = (o: Partial<RealisationSource> = {}): RealisationSource => ({
    id: ID,
    locale: LOCALE,
    date: "2026-05-14",
    extra: validExtra(),
    ...o,
});

describe("REALISATION_CATEGORIES", () => {
    it("lists the six categories of spec 02 §3, in order", () => {
        expect([...REALISATION_CATEGORIES]).toEqual(["stairs", "kitchen", "storage", "door", "furniture", "outdoor"]);
    });
});

describe("narrowRealisationExtra — happy path", () => {
    it("narrows a fully valid source, preserving every field and the gallery order", () => {
        expect(narrowRealisationExtra(validSource())).toEqual({
            category: "stairs",
            city: "Lyon",
            wood: "Chêne massif",
            duration: "3 semaines",
            gallery: paths(3),
            date: "2026-05-14",
        });
    });

    it("accepts every one of the six categories", () => {
        for (const category of REALISATION_CATEGORIES) {
            expect(narrowRealisationExtra(validSource({ extra: validExtra({ category }) })).category).toBe(category);
        }
    });

    it("trims surrounding whitespace of the required text fields", () => {
        const narrowed = narrowRealisationExtra(
            validSource({ extra: validExtra({ city: "  Lyon  ", wood: "\tChêne\n", duration: " 3 semaines " }) }),
        );
        expect(narrowed.city).toBe("Lyon");
        expect(narrowed.wood).toBe("Chêne");
        expect(narrowed.duration).toBe("3 semaines");
    });

    it("accepts the boundary gallery lengths 3 and 6", () => {
        const withThree = narrowRealisationExtra(validSource({ extra: validExtra({ gallery: paths(3) }) }));
        expect(withThree.gallery).toHaveLength(3);
        const withSix = narrowRealisationExtra(validSource({ extra: validExtra({ gallery: paths(6) }) }));
        expect(withSix.gallery).toHaveLength(6);
    });

    it("accepts a leap-day date (the engine's isValidIsoDate boundary)", () => {
        expect(narrowRealisationExtra(validSource({ date: "2024-02-29" })).date).toBe("2024-02-29");
    });
});

describe("narrowRealisationExtra — errors", () => {
    it("rejects a missing category, naming the field and the file", () => {
        expect(() => narrowRealisationExtra(validSource({ extra: omit(validExtra(), "category") }))).toThrow(
            `Realisation ${FILE}: field "category" must be one of stairs | kitchen | storage | door | furniture | outdoor (got undefined).`,
        );
    });

    it("rejects a wrong-type or out-of-list category, naming the value", () => {
        expect(() => narrowRealisationExtra(validSource({ extra: validExtra({ category: 42 }) }))).toThrow(`(got 42).`);
        expect(() => narrowRealisationExtra(validSource({ extra: validExtra({ category: "windows" }) }))).toThrow(
            `Realisation ${FILE}: field "category" must be one of stairs | kitchen | storage | door | furniture | outdoor (got "windows").`,
        );
        // The list is case-sensitive: a capitalized variant is NOT one of the six.
        expect(() => narrowRealisationExtra(validSource({ extra: validExtra({ category: "Stairs" }) }))).toThrow(
            /field "category" must be one of/,
        );
    });

    it("treats a missing `extra` as an empty object (the ?? branch), failing on category", () => {
        expect(() => narrowRealisationExtra(validSource({ extra: undefined }))).toThrow(/field "category"/);
    });

    it("rejects a missing, non-string, empty or whitespace-only city", () => {
        for (const bad of [undefined, 42, "", "   "]) {
            expect(() => narrowRealisationExtra(validSource({ extra: validExtra({ city: bad }) }))).toThrow(
                `Realisation ${FILE}: field "city" required (non-empty text).`,
            );
        }
    });

    it("rejects a missing, non-string, empty or whitespace-only wood", () => {
        for (const bad of [undefined, 42, "", "   "]) {
            expect(() => narrowRealisationExtra(validSource({ extra: validExtra({ wood: bad }) }))).toThrow(
                `Realisation ${FILE}: field "wood" required (non-empty text).`,
            );
        }
    });

    it("rejects a missing, non-string, empty or whitespace-only duration", () => {
        for (const bad of [undefined, 42, "", "   "]) {
            expect(() => narrowRealisationExtra(validSource({ extra: validExtra({ duration: bad }) }))).toThrow(
                `Realisation ${FILE}: field "duration" required (non-empty text).`,
            );
        }
    });

    it("rejects a gallery that is not an array", () => {
        for (const bad of [undefined, "gallery", 42, { a: 1 }]) {
            expect(() => narrowRealisationExtra(validSource({ extra: validExtra({ gallery: bad }) }))).toThrow(
                `Realisation ${FILE}: field "gallery" required (array of 3 to 6 image paths).`,
            );
        }
    });

    it("rejects a gallery out of the 3-6 length range", () => {
        for (const n of [0, 2, 7]) {
            expect(() => narrowRealisationExtra(validSource({ extra: validExtra({ gallery: paths(n) }) }))).toThrow(
                `Realisation ${FILE}: field "gallery" must hold 3 to 6 image paths (got ${n}).`,
            );
        }
    });

    it("rejects a non-string gallery path", () => {
        expect(() =>
            narrowRealisationExtra(validSource({ extra: validExtra({ gallery: ["/a.jpg", 42, "/c.jpg"] }) })),
        ).toThrow(`Realisation ${FILE}: gallery path "42" must be an absolute site path (/...).`);
    });

    it("rejects a relative gallery path (the module's absolute-path rule)", () => {
        expect(() =>
            narrowRealisationExtra(validSource({ extra: validExtra({ gallery: ["cover.png", "/b.jpg", "/c.jpg"] }) })),
        ).toThrow(`Realisation ${FILE}: gallery path "cover.png" must be an absolute site path (/...).`);
    });

    it("rejects an invalid or impossible date, naming the value", () => {
        for (const bad of ["not-a-date", "2026-13-45", "2026-02-30", "2025-02-29", "2026-1-5", "10/11/2026"]) {
            expect(() => narrowRealisationExtra(validSource({ date: bad }))).toThrow(
                `Realisation ${FILE}: invalid date`,
            );
        }
        expect(() => narrowRealisationExtra(validSource({ date: "not-a-date" }))).toThrow(
            `invalid date "not-a-date" (expected: YYYY-MM-DD).`,
        );
    });

    it("names the file of the source in the error (path derived from id/locale)", () => {
        expect(() =>
            narrowRealisationExtra(
                validSource({ id: "cuisine-buffet", locale: "en", extra: validExtra({ city: "" }) }),
            ),
        ).toThrow('Realisation realisations/cuisine-buffet/en.md: field "city" required');
    });

    it("throws on the first invalid field, in check order (category and gallery win over date)", () => {
        expect(() =>
            narrowRealisationExtra(validSource({ date: "not-a-date", extra: validExtra({ category: "nope" }) })),
        ).toThrow(/field "category"/);
        expect(() =>
            narrowRealisationExtra(validSource({ date: "not-a-date", extra: validExtra({ gallery: [] }) })),
        ).toThrow(/field "gallery" must hold 3 to 6/);
    });
});
