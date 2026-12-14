/**
 * In-memory rate limiter for appointment request sends.
 *
 * SERVERLESS LIMITATION: the counters live in the memory of ONE process. On
 * serverless / Vercel-style platforms every instance — and every cold start —
 * gets its OWN counter, so the effective limit is best-effort PER INSTANCE,
 * not global across the fleet or across deployments. Acceptable as a spam
 * brake for a small site; a shared store (e.g. Redis/Upstash) would be needed
 * for a strict global limit.
 *
 * WINDOW STRATEGY: sliding window log. Each key keeps the timestamps of its
 * accepted sends; a send is allowed while fewer than `limit` timestamps fall
 * inside the trailing `windowMs`. Unlike a fixed window, a sliding window has
 * no boundary-burst problem (up to 2x the limit right at a window edge) at the
 * cost of storing at most `limit` timestamps per key.
 *
 * Time is injectable via the `now` option so tests can control the clock.
 * Only module-level constants exist at import time; all mutable state is
 * created lazily inside the factory.
 */

/** Options accepted by {@link createRateLimiter}. Every field is optional. */
export interface RateLimiterOptions {
    /** Clock used to timestamp hits. Defaults to `() => Date.now()`. */
    now?: () => number;
    /** Maximum accepted sends per key per window. Defaults to 5. */
    limit?: number;
    /** Window length in milliseconds. Defaults to one hour. */
    windowMs?: number;
}

/** Outcome of one {@link RateLimiter.consume} call. */
export interface RateLimitResult {
    /** Whether the send may proceed. */
    allowed: boolean;
    /** Sends still allowed for this key inside the current window. */
    remaining: number;
    /**
     * Milliseconds until the oldest accepted hit leaves the window, i.e. when
     * the key is likely allowed again. Always 0 when `allowed` is true.
     */
    retryAfterMs: number;
}

/** A rate limiter bound to one clock, limit and window. */
export interface RateLimiter {
    /**
     * Records one send for `key` and reports whether it was allowed.
     * Denied sends are NOT recorded, so repeated abuse cannot extend the ban.
     */
    consume(key: string): RateLimitResult;
    /** Forgets every recorded hit for `key` (mainly useful in tests). */
    reset(key: string): void;
}

const DEFAULT_LIMIT = 5;
const DEFAULT_WINDOW_MS = 60 * 60 * 1000;

/** When the map grows past this size, fully expired keys are swept once. */
const MAX_KEYS_BEFORE_SWEEP = 5000;

/**
 * Creates an in-memory, sliding-window rate limiter.
 *
 * @example
 * const limiter = createRateLimiter({ limit: 5, windowMs: 60_000 });
 * const result = limiter.consume("client-42");
 */
export function createRateLimiter(options: RateLimiterOptions = {}): RateLimiter {
    const now = options.now ?? (() => Date.now());
    const limit = options.limit ?? DEFAULT_LIMIT;
    const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;

    /** key -> timestamps of accepted sends, oldest first, all inside the window. */
    const hits = new Map<string, number[]>();

    function sweepExpiredKeys(timestamp: number): void {
        for (const [key, timestamps] of hits) {
            const last = timestamps[timestamps.length - 1];
            if (last === undefined || last + windowMs <= timestamp) {
                hits.delete(key);
            }
        }
    }

    function consume(key: string): RateLimitResult {
        const timestamp = now();
        const windowStart = timestamp - windowMs;

        let timestamps = hits.get(key);
        if (timestamps === undefined) {
            timestamps = [];
            hits.set(key, timestamps);
        }

        // Drop the hits that fell out of the trailing window.
        const kept = timestamps.filter((hit) => hit > windowStart);

        if (kept.length >= limit) {
            hits.set(key, kept);
            if (hits.size > MAX_KEYS_BEFORE_SWEEP) {
                sweepExpiredKeys(timestamp);
            }
            const oldest = kept[0] ?? timestamp;
            return {
                allowed: false,
                remaining: 0,
                retryAfterMs: Math.max(0, oldest + windowMs - timestamp),
            };
        }

        kept.push(timestamp);
        hits.set(key, kept);
        return {
            allowed: true,
            remaining: limit - kept.length,
            retryAfterMs: 0,
        };
    }

    function reset(key: string): void {
        hits.delete(key);
    }

    return { consume, reset };
}
