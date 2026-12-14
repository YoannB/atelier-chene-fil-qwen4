/**
 * Reference generator for appointment confirmations.
 *
 * Pure module: no imports, no side effects.
 *
 * Format: `RDV-YYYYMMDD-XXXX`
 * - `YYYYMMDD` is the local calendar date of the `date` argument (zero-padded).
 * - `XXXX` is 4 uppercase alphanumeric characters derived from the injected RNG.
 *
 * Character set for `XXXX`: `A-Z2-9` (32 characters), i.e. the uppercase
 * alphabet minus the ambiguous characters `0`, `O`, `I`, `1`. The set size is
 * a power of two (32), so each character maps from exactly 5 bits of the
 * random value: `index = floor(random() * CHARSET.length)`, which stays in
 * `[0, 31]` for any `random()` output in `[0, 1)`. The mapping is
 * deterministic given the RNG sequence, so tests can inject a seeded RNG and
 * assert the exact reference.
 */

/** Character set of the random suffix `XXXX`: 32 unambiguous characters. */
const CHARSET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Prefix shared by every appointment reference. */
const PREFIX = "RDV";

/**
 * Zero-pads a date component to two digits.
 */
function pad2(value: number): string {
    return value < 10 ? `0${value}` : String(value);
}

/**
 * Builds the random suffix `XXXX`: 4 uppercase alphanumeric characters.
 *
 * Each character is taken from `CHARSET` via `floor(random() * CHARSET.length)`.
 * The trailing `Math.min` only clamps the degenerate case where an injected RNG
 * returns exactly `1` (never happens with `Math.random`).
 */
function randomSuffix(random: () => number): string {
    let suffix = "";
    for (let index = 0; index < 4; index += 1) {
        const charIndex = Math.min(CHARSET.length - 1, Math.floor(random() * CHARSET.length));
        suffix += CHARSET.charAt(charIndex);
    }
    return suffix;
}

/**
 * Builds the date part `YYYYMMDD` from the local calendar date of `date`.
 */
function datePart(date: Date): string {
    const year = String(date.getFullYear());
    const month = pad2(date.getMonth() + 1);
    const day = pad2(date.getDate());
    return `${year}${month}${day}`;
}

/**
 * Builds the appointment confirmation reference `RDV-YYYYMMDD-XXXX`.
 *
 * @param date Appointment date; its local calendar date forms the middle part.
 * @param random RNG returning a value in `[0, 1)`; defaults to `Math.random`.
 *   Tests can inject a deterministic RNG to assert the exact reference.
 * @returns The reference string, e.g. `RDV-20261211-K7M2`.
 */
export function makeReference(date: Date, random: () => number = Math.random): string {
    return `${PREFIX}-${datePart(date)}-${randomSuffix(random)}`;
}
