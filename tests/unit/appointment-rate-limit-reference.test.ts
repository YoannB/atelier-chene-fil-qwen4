// @vitest-environment node
// Unit tests for the appointment rate limiter (lib/appointment/rate-limit.ts) and the appointment
// reference generator (lib/appointment/reference.ts). Both modules are injectable by design: the
// clock via `now` and the RNG via `random`, so every test below is deterministic without fake timers.
// The single exception is the test that pins the DEFAULT `Date.now()` clock, which uses fake timers.
// Style mirrors tests/unit/appointment-validate.test.ts (alias imports, 4-space indent, inline fixtures).
import { createRateLimiter } from "@/lib/appointment/rate-limit";
import { makeReference } from "@/lib/appointment/reference";
import { afterEach, describe, expect, it, vi } from "vitest";

// Fixed epoch-millis anchor; every injected-clock test derives from it.
const T0 = 1_700_000_000_000;
// One hour, identical to DEFAULT_WINDOW_MS.
const WINDOW = 60 * 60 * 1000;

/** Injectable clock: `now()` reads it, `set()`/`advance()` move it. */
function fixedClock(start = T0) {
    let current = start;
    return {
        now: () => current,
        set: (value: number) => {
            current = value;
        },
        advance: (ms: number) => {
            current += ms;
        },
    };
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("createRateLimiter — sliding-window log", () => {
    it("allows the first request with remaining = limit - 1", () => {
        const clock = fixedClock();
        const limiter = createRateLimiter({ now: clock.now });
        expect(limiter.consume("client-42")).toEqual({ allowed: true, remaining: 4, retryAfterMs: 0 });
    });

    it("allows exactly `limit` sends per window, denies the next", () => {
        const clock = fixedClock();
        const limiter = createRateLimiter({ now: clock.now });
        const remaining: number[] = [];
        for (let i = 0; i < 5; i += 1) {
            const result = limiter.consume("client-42");
            expect(result.allowed).toBe(true);
            expect(result.retryAfterMs).toBe(0);
            remaining.push(result.remaining);
        }
        expect(remaining).toEqual([4, 3, 2, 1, 0]);
        // Frozen clock: the oldest hit is T0, so release is exactly one window away.
        expect(limiter.consume("client-42")).toEqual({ allowed: false, remaining: 0, retryAfterMs: WINDOW });
    });

    it("does not record denied sends, so abuse cannot extend the ban", () => {
        const clock = fixedClock();
        const limiter = createRateLimiter({ now: clock.now });
        for (let i = 0; i < 5; i += 1) {
            limiter.consume("client-42");
        }
        clock.advance(1000);
        expect(limiter.consume("client-42").retryAfterMs).toBe(WINDOW - 1000);
        // Repeated denials at the same instant must not push the release time further out.
        expect(limiter.consume("client-42").retryAfterMs).toBe(WINDOW - 1000);
    });

    it("slides the window: old hits expire and free the key again", () => {
        const clock = fixedClock();
        const limiter = createRateLimiter({ now: clock.now });
        for (let i = 0; i < 5; i += 1) {
            limiter.consume("client-42");
        }
        // One millisecond before the window elapses, the oldest hit is still counted.
        clock.advance(WINDOW - 1);
        expect(limiter.consume("client-42")).toEqual({ allowed: false, remaining: 0, retryAfterMs: 1 });
        // Once the window has elapsed, all five hits have left the trailing window.
        clock.advance(1);
        expect(limiter.consume("client-42")).toEqual({ allowed: true, remaining: 4, retryAfterMs: 0 });
    });

    it("isolates keys from one another", () => {
        const clock = fixedClock();
        const limiter = createRateLimiter({ now: clock.now });
        for (let i = 0; i < 5; i += 1) {
            limiter.consume("a");
        }
        expect(limiter.consume("a").allowed).toBe(false);
        // A different key has its own log and starts fresh.
        expect(limiter.consume("b")).toEqual({ allowed: true, remaining: 4, retryAfterMs: 0 });
    });

    it("reset(key) forgets every hit for that key only", () => {
        const clock = fixedClock();
        const limiter = createRateLimiter({ now: clock.now });
        for (let i = 0; i < 5; i += 1) {
            limiter.consume("a");
        }
        expect(limiter.consume("a").allowed).toBe(false);
        limiter.reset("a");
        expect(limiter.consume("a")).toEqual({ allowed: true, remaining: 4, retryAfterMs: 0 });
        // Resetting an unknown key is a no-op, not an error.
        expect(() => limiter.reset("never-seen")).not.toThrow();
    });

    it("honors a custom limit and window", () => {
        const clock = fixedClock();
        const limiter = createRateLimiter({ now: clock.now, limit: 2, windowMs: 1000 });
        expect(limiter.consume("k").allowed).toBe(true);
        expect(limiter.consume("k").allowed).toBe(true);
        expect(limiter.consume("k")).toEqual({ allowed: false, remaining: 0, retryAfterMs: 1000 });
        clock.advance(1000);
        expect(limiter.consume("k").allowed).toBe(true);
    });

    it("sweeps fully expired keys once the map exceeds MAX_KEYS_BEFORE_SWEEP", () => {
        const clock = fixedClock();
        const limiter = createRateLimiter({ now: clock.now });
        // Saturate one key at T0.
        for (let i = 0; i < 5; i += 1) {
            expect(limiter.consume("saturated").allowed).toBe(true);
        }
        expect(limiter.consume("saturated").allowed).toBe(false);

        // Grow the map past the 5000-key threshold with fresh keys, all timestamped T0.
        const deleteSpy = vi.spyOn(Map.prototype, "delete");
        for (let i = 0; i < 5001; i += 1) {
            limiter.consume(`key-${i}`);
        }
        // The map now holds 5002 keys (1 saturated + 5001 fresh), all expired once the clock moves.

        clock.set(T0 + WINDOW + 1);
        // Saturate a fresh key at the new time, then deny one more: the denied branch sees
        // hits.size > 5000 and sweeps every key whose window has fully elapsed.
        for (let i = 0; i < 5; i += 1) {
            expect(limiter.consume("fresh").allowed).toBe(true);
        }
        expect(limiter.consume("fresh")).toEqual({ allowed: false, remaining: 0, retryAfterMs: WINDOW });

        // Exactly the 5002 expired keys were swept; "fresh" (last hit = now) survived.
        expect(deleteSpy.mock.calls).toHaveLength(5002);

        // Swept keys behave as if never seen: their windows elapsed, so they are allowed again.
        expect(limiter.consume("saturated").allowed).toBe(true);
        expect(limiter.consume("key-0").allowed).toBe(true);
    });

    it("defaults to 5 sends per hour on the real Date.now clock", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(T0));
        try {
            // No options at all: exercises the `??` defaults for now, limit and windowMs.
            const limiter = createRateLimiter();
            for (let i = 0; i < 5; i += 1) {
                expect(limiter.consume("default-key").allowed).toBe(true);
            }
            expect(limiter.consume("default-key").allowed).toBe(false);
            vi.advanceTimersByTime(WINDOW);
            expect(limiter.consume("default-key").allowed).toBe(true);
        } finally {
            vi.useRealTimers();
        }
    });
});

describe("makeReference — RDV-YYYYMMDD-XXXX", () => {
    it("formats the reference with the local calendar date and an injected RNG", () => {
        // RNG pinned to 0: every suffix character is charset index 0 = 'A'.
        expect(makeReference(new Date(2026, 11, 11), () => 0)).toBe("RDV-20261211-AAAA");
    });

    it("zero-pads single-digit month and day", () => {
        expect(makeReference(new Date(2026, 0, 5), () => 0)).toBe("RDV-20260105-AAAA");
    });

    it("handles year boundaries and the leap day", () => {
        expect(makeReference(new Date(2027, 0, 1), () => 0)).toMatch(/^RDV-20270101-[A-Z2-9]{4}$/);
        // 2024 is a leap year, so February 29 exists.
        expect(makeReference(new Date(2024, 1, 29), () => 0)).toBe("RDV-20240229-AAAA");
    });

    it("maps the RNG sequence to the documented alphabet deterministically", () => {
        // Exact binary fractions, so floor(random * 32) is exact: indices 0, 1, 16, 31.
        const values = [0, 1 / 32, 0.5, 31 / 32];
        let calls = 0;
        const random = (): number => {
            const value = values[calls] as number;
            calls += 1;
            return value;
        };
        const first = makeReference(new Date(2026, 11, 11), random);
        calls = 0;
        const second = makeReference(new Date(2026, 11, 11), random);
        // 0 -> 'A', 1 -> 'B', 16 -> 'S', 31 -> '9'.
        expect(first).toBe("RDV-20261211-ABS9");
        expect(second).toBe(first);
    });

    it("clamps an RNG that returns exactly 1 to the last character", () => {
        // Math.min clamps floor(1 * 32) = 32 down to index 31 = '9'.
        expect(makeReference(new Date(2026, 11, 11), () => 1)).toBe("RDV-20261211-9999");
    });

    it("draws every suffix character from the unambiguous alphabet, in order", () => {
        const expected = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let suffix = "";
        for (let index = 0; index < 32; index += 1) {
            // Constant RNG: all four suffix characters are identical, so take the first one.
            suffix += makeReference(new Date(2026, 11, 11), () => index / 32)
                .slice(-4)
                .charAt(0);
        }
        expect(suffix).toBe(expected);
        // The ambiguous characters 0, O, I and 1 never appear in the suffix alphabet.
        expect(expected).not.toContain("0");
        expect(expected).not.toContain("O");
        expect(expected).not.toContain("I");
        expect(expected).not.toContain("1");
    });

    it("defaults to Math.random and still emits the documented format", () => {
        for (let i = 0; i < 50; i += 1) {
            expect(makeReference(new Date(2024, 1, 29))).toMatch(/^RDV-20240229-[A-Z2-9]{4}$/);
        }
    });
});
