import en from "@/messages/en.json";
import fr from "@/messages/fr.json";
import { describe, expect, it } from "vitest";

/**
 * Structural parity guard between the two source-of-truth message catalogs
 * (fr.json and en.json). They must share the same key tree — same top-level
 * namespaces, same keys at every nesting level, same array lengths, same
 * object shapes — and every leaf string must use the same SET of ICU
 * placeholder names ({name}, {name, plural, ...}, {name, select, ...}).
 *
 * This test only READS the catalogs; it never writes them.
 */

function kindOf(value: unknown): string {
    if (Array.isArray(value)) return "array";
    if (value === null) return "null";
    return typeof value;
}

function joinPath(path: string, key: string): string {
    return path === "" ? key : `${path}.${key}`;
}

/**
 * Extracts the placeholder names of an ICU message: simple {name} references
 * and argument forms ({name, plural, ...}, {name, select, ...}), including
 * placeholders nested inside the cases of a plural/select. ICU escapes
 * ('{', '}', '') are treated as literals (none occur in the catalogs today).
 */
function extractPlaceholderNames(message: string): Set<string> {
    const names = new Set<string>();
    let i = 0;

    const isIdentifierChar = (ch: string): boolean => /[A-Za-z0-9_$]/.test(ch);
    const isWhitespace = (ch: string): boolean => /\s/.test(ch);

    function skipWhitespace(): void {
        while (i < message.length && isWhitespace(message[i])) i += 1;
    }

    function readIdentifier(): string {
        skipWhitespace();
        const start = i;
        while (i < message.length && isIdentifierChar(message[i])) i += 1;
        return message.slice(start, i);
    }

    // Parses one placeholder; positioned right after its "{". Consumes up to and including the matching "}".
    function parsePlaceholder(): void {
        const name = readIdentifier();
        if (name !== "") names.add(name);
        skipWhitespace();
        while (i < message.length && message[i] === ",") {
            i += 1;
            const type = readIdentifier();
            skipWhitespace();
            if (type === "plural" || type === "select" || type === "selectordinal") {
                parseArgumentList();
            } else if (message[i] === "{") {
                i += 1;
                parseSequence();
                if (message[i] === "}") i += 1;
            }
            skipWhitespace();
        }
        if (message[i] === "}") i += 1;
    }

    // Parses the "key {value} key {value}" case list of a plural/select argument.
    function parseArgumentList(): void {
        while (i < message.length) {
            skipWhitespace();
            if (i >= message.length || message[i] === "}") return;
            readIdentifier(); // case key (one, other, city, ...)
            skipWhitespace();
            if (message[i] === "{") {
                i += 1;
                parseSequence();
                if (message[i] === "}") i += 1;
            } else {
                i += 1; // unexpected character: skip defensively
            }
        }
    }

    // Parses literal text and placeholders until end of input or the "}" closing the enclosing block.
    function parseSequence(): void {
        while (i < message.length) {
            const ch = message[i];
            if (ch === "{") {
                i += 1;
                parsePlaceholder();
            } else if (ch === "}") {
                return;
            } else if (ch === "'" && i + 1 < message.length && ["{", "}", "'"].includes(message[i + 1])) {
                i += 2; // ICU escape: '{', '}', ''
            } else {
                i += 1;
            }
        }
    }

    parseSequence();
    return names;
}

/**
 * Recursively compares the two catalogs and collects EVERY structural divergence
 * (missing/extra key, array length, leaf kind) naming the offending key path.
 */
function collectStructuralProblems(frValue: unknown, enValue: unknown, path: string, problems: string[]): void {
    const where = path === "" ? "(root)" : path;

    if (kindOf(frValue) !== kindOf(enValue)) {
        problems.push(`${where}: shape mismatch (fr is ${kindOf(frValue)}, en is ${kindOf(enValue)})`);
        return;
    }

    if (Array.isArray(frValue) && Array.isArray(enValue)) {
        if (frValue.length !== enValue.length) {
            problems.push(`${where}: array length differs (fr=${frValue.length}, en=${enValue.length})`);
            return;
        }
        frValue.forEach((item, index) =>
            collectStructuralProblems(item, enValue[index], `${where}[${index}]`, problems),
        );
        return;
    }

    if (typeof frValue === "object" && frValue !== null) {
        const frRecord = frValue as Record<string, unknown>;
        const enRecord = enValue as Record<string, unknown>;
        const frKeys = Object.keys(frRecord);
        const enKeys = Object.keys(enRecord);
        const enKeySet = new Set(enKeys);
        const frKeySet = new Set(frKeys);
        for (const key of frKeys) {
            if (!enKeySet.has(key))
                problems.push(`${joinPath(where, key)}: key present in fr.json but missing from en.json`);
        }
        for (const key of enKeys) {
            if (!frKeySet.has(key))
                problems.push(`${joinPath(where, key)}: key present in en.json but missing from fr.json`);
        }
        for (const key of frKeys) {
            if (enKeySet.has(key))
                collectStructuralProblems(frRecord[key], enRecord[key], joinPath(where, key), problems);
        }
    }
}

/**
 * Recursively compares the SET of ICU placeholder names of every leaf string,
 * naming the offending key path on any difference. Key paths that exist in only
 * one catalog are left to the structural test.
 */
function collectPlaceholderProblems(frValue: unknown, enValue: unknown, path: string, problems: string[]): void {
    if (Array.isArray(frValue) && Array.isArray(enValue)) {
        if (frValue.length !== enValue.length) return; // length divergence is reported by the structural test
        frValue.forEach((item, index) =>
            collectPlaceholderProblems(item, enValue[index], `${path}[${index}]`, problems),
        );
        return;
    }

    if (typeof frValue === "object" && frValue !== null && typeof enValue === "object" && enValue !== null) {
        const enRecord = enValue as Record<string, unknown>;
        for (const [key, item] of Object.entries(frValue as Record<string, unknown>)) {
            if (key in enRecord) collectPlaceholderProblems(item, enRecord[key], joinPath(path, key), problems);
        }
        return;
    }

    if (typeof frValue === "string" && typeof enValue === "string") {
        const frNames = extractPlaceholderNames(frValue);
        const enNames = extractPlaceholderNames(enValue);
        const onlyInFr = [...frNames].filter((name) => !enNames.has(name)).sort();
        const onlyInEn = [...enNames].filter((name) => !frNames.has(name)).sort();
        if (onlyInFr.length > 0 || onlyInEn.length > 0) {
            const details: string[] = [];
            if (onlyInFr.length > 0)
                details.push(`placeholders used by fr but missing from en: ${onlyInFr.join(", ")}`);
            if (onlyInEn.length > 0)
                details.push(`placeholders used by en but missing from fr: ${onlyInEn.join(", ")}`);
            problems.push(`${path}: placeholder mismatch — ${details.join("; ")}`);
        }
    }
}

describe("extractPlaceholderNames (parser self-check)", () => {
    const sorted = (names: Set<string>): string[] => [...names].sort();

    it("extracts a simple {name} reference", () => {
        expect(sorted(extractPlaceholderNames("Hello {name}, you have {count} messages"))).toEqual(["count", "name"]);
    });

    it("extracts the name of a plural argument, ignoring the case keys", () => {
        expect(sorted(extractPlaceholderNames("{count, plural, one {# element} other {# elements}}"))).toEqual([
            "count",
        ]);
    });

    it("extracts placeholders nested inside select cases", () => {
        expect(sorted(extractPlaceholderNames("{kind, select, city {in {address}} other {at {address}}}"))).toEqual([
            "address",
            "kind",
        ]);
    });

    it("extracts names from a mixed message with plural and simple references", () => {
        expect(
            sorted(extractPlaceholderNames("{count, plural, one {# added} other {# added}}, page {page} of {total}.")),
        ).toEqual(["count", "page", "total"]);
    });

    it("extracts nothing from a message without placeholders", () => {
        expect(sorted(extractPlaceholderNames("No placeholders here."))).toEqual([]);
    });
});

describe("messages parity — fr.json vs en.json", () => {
    it("exposes the same non-empty set of top-level namespaces", () => {
        const frNamespaces = Object.keys(fr).sort();
        const enNamespaces = Object.keys(en).sort();
        expect(frNamespaces.length).toBeGreaterThan(0);
        expect(enNamespaces).toEqual(frNamespaces);
    });

    it("has an identical key tree at every nesting level (objects, arrays, leaves)", () => {
        const problems: string[] = [];
        collectStructuralProblems(fr, en, "", problems);
        expect(problems).toEqual([]);
    });

    it("uses the same ICU placeholder names for every key path", () => {
        const problems: string[] = [];
        collectPlaceholderProblems(fr, en, "", problems);
        expect(problems).toEqual([]);
    });
});
