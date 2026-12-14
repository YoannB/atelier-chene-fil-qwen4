// @vitest-environment node
// Pure validation module: zero engine imports, `today` injected for determinism. Inline fixtures only,
// no fs/network/mock — the shape mirrors tests/unit/realisations-extra.test.ts, and the injected-`today`
// contract follows tests/unit/articles-status.test.ts. The closing-`---` gotcha (docs/testing.md) does not
// apply here: this module takes objects, not Markdown.
import {
    MAX_AHEAD_DAYS,
    MESSAGE_MAX_LENGTH,
    MESSAGE_MIN_LENGTH,
    MIN_AHEAD_DAYS,
    NAME_MAX_LENGTH,
    NAME_MIN_LENGTH,
    PROJECT_TYPES,
    TIME_SLOTS,
    validateAppointment,
    type AppointmentInput,
} from "@/lib/appointment/validate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Deterministic reference day: 2026-05-13 is a WEDNESDAY (2026-01-01 was a Thursday; 2026 is not a leap
// year). Every date fixture below is derived from it and its weekday is pinned explicitly.
const TODAY = "2026-05-13";

// A fully valid submission; tests override ONE key at a time (or omit one).
const validInput = (o: Partial<AppointmentInput> = {}): AppointmentInput => ({
    name: "Marie Dupont",
    email: "marie.dupont@exemple.fr",
    phone: "06 12 34 56 78",
    postalCode: "44300",
    projectType: "escalier",
    date: "2026-05-16", // Saturday, exactly MIN_AHEAD_DAYS ahead of TODAY
    slot: "matin",
    message: "Bonjour, je souhaite un devis pour une bibliotheque en chene massif.",
    consent: true,
    ...o,
});

// TS-only bridge: consent must be STRICTLY true; these fixtures feed non-booleans on purpose.
const notABoolean = (value: unknown): boolean => value as boolean;

describe("constants — the form contract", () => {
    it("lists the seven project types of spec 02 §8, in order", () => {
        expect([...PROJECT_TYPES]).toEqual([
            "escalier",
            "cuisine",
            "rangement-bibliotheque",
            "porte",
            "mobilier",
            "exterieur-terrasse",
            "autre",
        ]);
    });

    it("lists the two time slots, in order", () => {
        expect([...TIME_SLOTS]).toEqual(["matin", "apres-midi"]);
    });

    it("pins the length and window constants the form syncs to", () => {
        expect([NAME_MIN_LENGTH, NAME_MAX_LENGTH]).toEqual([2, 80]);
        expect([MESSAGE_MIN_LENGTH, MESSAGE_MAX_LENGTH]).toEqual([20, 1500]);
        expect([MIN_AHEAD_DAYS, MAX_AHEAD_DAYS]).toEqual([3, 90]);
    });
});

describe("validateAppointment — fully valid submission", () => {
    it("accepts a fully valid input: ok, no errors, no warnings, honeypot quiet", () => {
        const result = validateAppointment(validInput(), TODAY);
        expect(result.ok).toBe(true);
        expect(result.errors).toEqual({});
        expect(result.warnings).toEqual({});
        expect(result.honeypotTriggered).toBe(false);
    });
});

describe("validateAppointment — name (2-80 chars, trimmed)", () => {
    it("rejects a missing, empty or whitespace-only name as required", () => {
        for (const bad of [undefined, "", "   ", "\t\n"]) {
            expect(validateAppointment(validInput({ name: bad }), TODAY).errors.name).toEqual(["required"]);
        }
    });

    it("rejects a 1-character name as too_short, whitespace padding not counting toward the length", () => {
        expect(validateAppointment(validInput({ name: "A" }), TODAY).errors.name).toEqual(["too_short"]);
        expect(validateAppointment(validInput({ name: "  A  " }), TODAY).errors.name).toEqual(["too_short"]);
    });

    it("accepts the boundary lengths 2 and 80, trimmed before measuring", () => {
        expect(validateAppointment(validInput({ name: "Ab" }), TODAY).errors.name).toBeUndefined();
        expect(
            validateAppointment(validInput({ name: "x".repeat(NAME_MAX_LENGTH) }), TODAY).errors.name,
        ).toBeUndefined();
        expect(
            validateAppointment(validInput({ name: `  ${"x".repeat(NAME_MAX_LENGTH)}  ` }), TODAY).errors.name,
        ).toBeUndefined();
    });

    it("rejects an 81-character name as too_long", () => {
        expect(validateAppointment(validInput({ name: "x".repeat(NAME_MAX_LENGTH + 1) }), TODAY).errors.name).toEqual([
            "too_long",
        ]);
    });
});

describe("validateAppointment — email (pragmatic format)", () => {
    it("rejects a missing, empty or whitespace-only email as required", () => {
        for (const bad of [undefined, "", "   "]) {
            expect(validateAppointment(validInput({ email: bad }), TODAY).errors.email).toEqual(["required"]);
        }
    });

    it("rejects malformed formats as invalid", () => {
        for (const bad of [
            "marie",
            "marie@",
            "@exemple.fr",
            "marie@exemple",
            "marie@ex@ample.fr",
            "marie exemple.fr",
            "marie@exa mple.fr",
        ]) {
            expect(validateAppointment(validInput({ email: bad }), TODAY).errors.email).toEqual(["invalid"]);
        }
    });

    it("accepts valid formats and trims surrounding whitespace", () => {
        for (const good of ["marie@exemple.fr", "marie.dupont@atelier-chene.fr"]) {
            expect(validateAppointment(validInput({ email: good }), TODAY).errors.email).toBeUndefined();
        }
        expect(validateAppointment(validInput({ email: "  marie@exemple.fr  " }), TODAY).ok).toBe(true);
    });
});

describe("validateAppointment — phone (optional)", () => {
    it("accepts an absent, empty or whitespace-only phone without any error", () => {
        for (const absent of [undefined, "", "   "]) {
            const result = validateAppointment(validInput({ phone: absent }), TODAY);
            expect(result.errors.phone).toBeUndefined();
            expect(result.ok).toBe(true);
        }
    });

    it("accepts the French formats the spec documents", () => {
        for (const good of ["0612345678", "06 12 34 56 78", "+33612345678", "+33 6 12 34 56 78"]) {
            expect(validateAppointment(validInput({ phone: good }), TODAY).errors.phone).toBeUndefined();
        }
        // Trimming happens before the format test.
        expect(validateAppointment(validInput({ phone: "  0612345678  " }), TODAY).errors.phone).toBeUndefined();
    });

    it("rejects too few digits, too many digits, letters, double spaces and foreign prefixes", () => {
        for (const bad of [
            "061234567",
            "06123456789",
            "06 abc 34 56 78",
            "06  12 34 56 78",
            "+34612345678",
            "123456789",
            "06-12-34-56-78",
        ]) {
            expect(validateAppointment(validInput({ phone: bad }), TODAY).errors.phone).toEqual(["invalid"]);
        }
    });
});

describe("validateAppointment — postalCode (exactly 5 digits, soft 44/85 warning)", () => {
    it("rejects a missing, empty or whitespace-only postal code as required", () => {
        for (const bad of [undefined, "", "   "]) {
            expect(validateAppointment(validInput({ postalCode: bad }), TODAY).errors.postalCode).toEqual(["required"]);
        }
    });

    it("rejects a postal code that is not exactly 5 digits as invalid", () => {
        for (const bad of ["4430", "443000", "4430A", "abcde", "44 30"]) {
            expect(validateAppointment(validInput({ postalCode: bad }), TODAY).errors.postalCode).toEqual(["invalid"]);
        }
    });

    it("accepts a 5-digit code from departments 44 or 85 without warning", () => {
        for (const good of ["44300", "44100", "85000", "85600"]) {
            const result = validateAppointment(validInput({ postalCode: good }), TODAY);
            expect(result.errors.postalCode).toBeUndefined();
            expect(result.warnings.postalCode).toBeUndefined();
            expect(result.ok).toBe(true);
        }
    });

    it("warns outside_service_area for a 5-digit code outside 44/85, without affecting ok", () => {
        for (const outside of ["75001", "56100", "20000"]) {
            const result = validateAppointment(validInput({ postalCode: outside }), TODAY);
            expect(result.errors.postalCode).toBeUndefined();
            expect(result.warnings.postalCode).toEqual(["outside_service_area"]);
            expect(result.ok).toBe(true);
        }
    });
});

describe("validateAppointment — projectType (closed list, case-sensitive)", () => {
    it("rejects a missing, empty or whitespace-only project type as required", () => {
        for (const bad of [undefined, "", "   "]) {
            expect(validateAppointment(validInput({ projectType: bad }), TODAY).errors.projectType).toEqual([
                "required",
            ]);
        }
    });

    it("rejects an unknown or differently-cased project type as invalid", () => {
        for (const bad of ["voiture", "Escalier", "CUISINE", "rangement_bibliotheque"]) {
            expect(validateAppointment(validInput({ projectType: bad }), TODAY).errors.projectType).toEqual([
                "invalid",
            ]);
        }
    });

    it("accepts every one of the seven project types", () => {
        for (const projectType of PROJECT_TYPES) {
            expect(validateAppointment(validInput({ projectType }), TODAY).ok).toBe(true);
        }
    });

    it("trims surrounding whitespace before the list test", () => {
        expect(validateAppointment(validInput({ projectType: "  cuisine  " }), TODAY).ok).toBe(true);
    });
});

describe("validateAppointment — date (ISO, 3-90 days ahead, Tue-Sat only)", () => {
    it("rejects a missing, empty or whitespace-only date as required", () => {
        for (const bad of [undefined, "", "   "]) {
            expect(validateAppointment(validInput({ date: bad }), TODAY).errors.date).toEqual(["required"]);
        }
    });

    it("rejects malformed and non-existent calendar dates as invalid", () => {
        for (const bad of [
            "not-a-date",
            "2026-13-45",
            "2026-02-30",
            "2025-02-29",
            "2026-1-5",
            "10/11/2026",
            "2026-05",
            "2026-05-1",
        ]) {
            expect(validateAppointment(validInput({ date: bad }), TODAY).errors.date).toEqual(["invalid"]);
        }
    });

    it("treats a format-valid leap day as out_of_range, not invalid (2024-02-29 is a real date)", () => {
        expect(validateAppointment(validInput({ date: "2024-02-29" }), TODAY).errors.date).toEqual(["out_of_range"]);
    });

    it("accepts the window boundaries 3 and 90 days ahead, rejects 2 and 91", () => {
        // TODAY = 2026-05-13 (Wednesday). 2026-05-15 is a Friday: 2 ahead.
        expect(validateAppointment(validInput({ date: "2026-05-15" }), TODAY).errors.date).toEqual(["out_of_range"]);
        // 2026-05-16 Saturday: exactly MIN_AHEAD_DAYS ahead.
        expect(validateAppointment(validInput({ date: "2026-05-16" }), TODAY).errors.date).toBeUndefined();
        // 2026-08-11 Tuesday: exactly MAX_AHEAD_DAYS ahead.
        expect(validateAppointment(validInput({ date: "2026-08-11" }), TODAY).errors.date).toBeUndefined();
        // 2026-08-12 Wednesday: 91 ahead.
        expect(validateAppointment(validInput({ date: "2026-08-12" }), TODAY).errors.date).toEqual(["out_of_range"]);
    });

    it("rejects past dates and the current day as out_of_range", () => {
        expect(validateAppointment(validInput({ date: "2026-05-01" }), TODAY).errors.date).toEqual(["out_of_range"]); // past Friday
        expect(validateAppointment(validInput({ date: TODAY }), TODAY).errors.date).toEqual(["out_of_range"]); // ahead = 0
    });

    it("rejects Sunday and Monday as wrong_day, accepts Tuesday-Saturday", () => {
        // All within the 3-90 window, so ONLY the day-of-week rule fires.
        expect(validateAppointment(validInput({ date: "2026-05-17" }), TODAY).errors.date).toEqual(["wrong_day"]); // Sunday
        expect(validateAppointment(validInput({ date: "2026-05-18" }), TODAY).errors.date).toEqual(["wrong_day"]); // Monday
        expect(validateAppointment(validInput({ date: "2026-05-19" }), TODAY).errors.date).toBeUndefined(); // Tuesday
        expect(validateAppointment(validInput({ date: "2026-05-20" }), TODAY).errors.date).toBeUndefined(); // Wednesday
        expect(validateAppointment(validInput({ date: "2026-05-21" }), TODAY).errors.date).toBeUndefined(); // Thursday
        expect(validateAppointment(validInput({ date: "2026-05-22" }), TODAY).errors.date).toBeUndefined(); // Friday
        expect(validateAppointment(validInput({ date: "2026-05-16" }), TODAY).errors.date).toBeUndefined(); // Saturday
    });

    it("carries BOTH codes on one date that is out of range and on a rejected day", () => {
        // 2026-05-10 is a Sunday, 3 days in the PAST: out_of_range + wrong_day, in detection order.
        expect(validateAppointment(validInput({ date: "2026-05-10" }), TODAY).errors.date).toEqual([
            "out_of_range",
            "wrong_day",
        ]);
    });
});

describe("validateAppointment — slot", () => {
    it("rejects a missing, empty or whitespace-only slot as required", () => {
        for (const bad of [undefined, "", "   "]) {
            expect(validateAppointment(validInput({ slot: bad }), TODAY).errors.slot).toEqual(["required"]);
        }
    });

    it("rejects an unknown or differently-cased slot as invalid", () => {
        for (const bad of ["soir", "Matin", "APRES-MIDI", "apres_midi"]) {
            expect(validateAppointment(validInput({ slot: bad }), TODAY).errors.slot).toEqual(["invalid"]);
        }
    });

    it("accepts both slot values", () => {
        for (const slot of TIME_SLOTS) {
            expect(validateAppointment(validInput({ slot }), TODAY).ok).toBe(true);
        }
    });
});

describe("validateAppointment — message (20-1500 chars, trimmed)", () => {
    it("rejects a missing, empty or whitespace-only message as required", () => {
        for (const bad of [undefined, "", "   "]) {
            expect(validateAppointment(validInput({ message: bad }), TODAY).errors.message).toEqual(["required"]);
        }
    });

    it("rejects 19 characters as too_short and accepts exactly 20", () => {
        expect(
            validateAppointment(validInput({ message: "x".repeat(MESSAGE_MIN_LENGTH - 1) }), TODAY).errors.message,
        ).toEqual(["too_short"]);
        expect(
            validateAppointment(validInput({ message: "x".repeat(MESSAGE_MIN_LENGTH) }), TODAY).errors.message,
        ).toBeUndefined();
    });

    it("accepts exactly 1500 characters and rejects 1501 as too_long", () => {
        expect(
            validateAppointment(validInput({ message: "x".repeat(MESSAGE_MAX_LENGTH) }), TODAY).errors.message,
        ).toBeUndefined();
        expect(
            validateAppointment(validInput({ message: "x".repeat(MESSAGE_MAX_LENGTH + 1) }), TODAY).errors.message,
        ).toEqual(["too_long"]);
    });

    it("trims surrounding whitespace before measuring", () => {
        expect(
            validateAppointment(validInput({ message: `  ${"x".repeat(MESSAGE_MIN_LENGTH)}  ` }), TODAY).errors.message,
        ).toBeUndefined();
    });
});

describe("validateAppointment — consent (strictly true)", () => {
    it("accepts only the strict boolean true", () => {
        expect(validateAppointment(validInput({ consent: true }), TODAY).ok).toBe(true);
    });

    it('rejects false, undefined, the string "true" and the number 1 as required', () => {
        for (const bad of [false, undefined, "true", 1, 0, null]) {
            expect(validateAppointment(validInput({ consent: notABoolean(bad) }), TODAY).errors.consent).toEqual([
                "required",
            ]);
        }
    });
});

describe("validateAppointment — honeypot (detect only)", () => {
    it("stays quiet when the honeypot is absent, empty or whitespace-only", () => {
        for (const quiet of [undefined, "", "   "]) {
            const result = validateAppointment(validInput({ honeypot: quiet }), TODAY);
            expect(result.honeypotTriggered).toBe(false);
            expect(result.ok).toBe(true);
        }
    });

    it("flags a filled honeypot: honeypotTriggered true, ok false, and NO field error", () => {
        // The module only DETECTS: the silent rejection is the server action's call (spec 02 §8).
        const result = validateAppointment(validInput({ honeypot: "bot@example.com" }), TODAY);
        expect(result.honeypotTriggered).toBe(true);
        expect(result.ok).toBe(false);
        expect(result.errors).toEqual({});
    });
});

describe("validateAppointment — default `today` (fake clock)", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-05-13T12:00:00.000Z"));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("defaults `today` to the current UTC day when not injected", () => {
        // 2026-05-16 is 3 days ahead of the faked current UTC day: accepted.
        expect(validateAppointment(validInput({ date: "2026-05-16" })).ok).toBe(true);
        // A past date is out_of_range against the faked clock too.
        expect(validateAppointment(validInput({ date: "2026-05-01" })).errors.date).toEqual(["out_of_range"]);
    });

    it("matches the injected-`today` result exactly", () => {
        expect(validateAppointment(validInput())).toEqual(validateAppointment(validInput(), TODAY));
    });
});
