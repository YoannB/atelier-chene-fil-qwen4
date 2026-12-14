"use server";

// S2 — Server action of the appointment request form.
//
// DEMO MODE (specs/02-pages.md §8): the form validates everything, sends nothing and stores
// nothing — no email, no database, no external service. On success the action returns a
// confirmation summary plus a fictitious reference (RDV-YYYYMMDD-XXXX); the UI shows the
// "Démo : aucune demande n'a été envoyée." notice.
//
// NEXT.JS CONSTRAINT (verified in node_modules/next/dist/docs → directives): a file-level
// "use server" file may only export async functions, and every export becomes a callable
// server-action endpoint. This module therefore exports exactly ONE function
// (`submitAppointment`) and keeps its small helpers private; S3 tests the whole pipeline
// end-to-end through the action (FormData in → AppointmentFormState out).
//
// PRIVACY: form data values never reach logs, URLs or analytics. This module logs nothing.

import { headers } from "next/headers";
import { createRateLimiter } from "./rate-limit";
import { makeReference } from "./reference";
import { validateAppointment } from "./validate";
import type { AppointmentInput } from "./validate";
import type { AppointmentConfirmationSummary, AppointmentFormState } from "./state";

/**
 * R1: sliding-window limiter, ≈5 accepted submissions per hour per key (its defaults).
 *
 * SERVERLESS LIMITATION (documented, not solved here — see rate-limit.ts): the counters live in
 * ONE process's memory. On serverless every instance — and every cold start — gets its OWN
 * counter, so the limit is best-effort PER INSTANCE, never global across the fleet or across
 * deployments. A shared store (e.g. Redis/Upstash) would be required for a strict global limit.
 */
const limiter = createRateLimiter();

/** Rate-limit key fallback used when there is no request scope (e.g. S3 unit tests). */
const FALLBACK_CLIENT_KEY = "unknown";

/**
 * Best-effort client key for the rate limiter: first hop of x-forwarded-for, else x-real-ip,
 * else the per-instance fallback constant. Never derived from form data.
 */
function bestEffortClientKey(headerGetter: (name: string) => string | null): string {
    const forwarded = headerGetter("x-forwarded-for");
    if (forwarded !== null) {
        const first = forwarded.split(",")[0]?.trim();
        if (first) return first;
    }
    const realIp = headerGetter("x-real-ip")?.trim();
    if (realIp) return realIp;
    return FALLBACK_CLIENT_KEY;
}

/**
 * Resolves the rate-limit key from the request headers. Falls back to the constant key when no
 * request scope exists (`headers()` throws outside a request — e.g. in unit tests).
 */
async function resolveClientKey(): Promise<string> {
    try {
        const requestHeaders = await headers();
        return bestEffortClientKey((name) => requestHeaders.get(name));
    } catch {
        return FALLBACK_CLIENT_KEY;
    }
}

/**
 * Maps a FormData submission to the validator's input shape. The FormData field names ARE the
 * stable field keys of lib/appointment/validate.ts (name, email, phone, postalCode, projectType,
 * date, slot, message, consent) plus the hidden trap field `honeypot`.
 */
function parseAppointmentInput(formData: FormData): AppointmentInput {
    const text = (name: string): string | undefined => {
        const value = formData.get(name);
        return typeof value === "string" ? value : undefined;
    };
    return {
        name: text("name"),
        email: text("email"),
        phone: text("phone"),
        postalCode: text("postalCode"),
        projectType: text("projectType"),
        date: text("date"),
        slot: text("slot"),
        message: text("message"),
        // A checkbox is only present in FormData when it is checked.
        consent: formData.has("consent"),
        honeypot: text("honeypot"),
    };
}

/**
 * Appointment request action, useActionState-compatible: (prevState, formData) => state.
 * `prevState` is part of the contract but intentionally unused — the server is the authority and
 * always recomputes the state from the submission.
 *
 * Pipeline: honeypot (silent) → rate limit (R1) → authoritative validation → success (R2).
 */
export async function submitAppointment(
    prevState: AppointmentFormState,
    formData: FormData,
): Promise<AppointmentFormState> {
    const input = parseAppointmentInput(formData);

    // 1. Honeypot: a bot filled the hidden trap. Answer with the neutral idle state — no error,
    //    no log — so the bot gets a plausible-looking response and cannot distinguish itself.
    //    The limiter is NOT consumed, keeping bot traffic out of the key space.
    if ((input.honeypot ?? "").trim() !== "") {
        return { status: "idle" };
    }

    // 2. Rate limit (R1, ≈5/hour per best-effort key; per-instance best-effort on serverless).
    //    Every non-honeypot submission consumes one hit, including invalid ones, so spam cannot
    //    amplify validation work. Denied sends are not recorded (R1 contract).
    const limit = limiter.consume(await resolveClientKey());
    if (!limit.allowed) {
        // NOTE(S1 union): the error variant has no form-level message slot, so the retry-after
        // duration (limit.retryAfterMs) cannot travel in the state. An error state with empty
        // errors AND empty warnings is the protocol for a form-level failure (rate limit): F2
        // should render a generic form-level message in that case. Form data is never logged.
        return { status: "error", errors: {}, warnings: {}, values: input };
    }

    // 3. Authoritative validation (the client-side check is UX only). On failure, carry the
    //    per-field errors, the soft warnings and the raw submitted values so the form preserves them.
    const result = validateAppointment(input);
    if (!result.ok) {
        return { status: "error", errors: result.errors, warnings: result.warnings, values: input };
    }

    // 4. Success — DEMO MODE per spec: nothing is sent, nothing is stored, no external service is
    //    called. The reference's date part is TODAY's local date (makeReference(new Date())), not
    //    the requested appointment date.
    const summary: AppointmentConfirmationSummary = {
        name: (input.name ?? "").trim(),
        projectType: (input.projectType ?? "").trim(),
        date: (input.date ?? "").trim(),
        slot: (input.slot ?? "").trim(),
    };
    return { status: "success", confirmation: { reference: makeReference(new Date()), summary } };
}
