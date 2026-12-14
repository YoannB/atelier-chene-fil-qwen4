// PURE types module for the appointment form state machine: no runtime code, no React, no next-intl.
// Shared by the server action (S2) and the client form (F2): one state shape, three statuses.
// Field/error keys align with lib/appointment/validate.ts BY CONSTRUCTION (the error/warning map
// types below are derived from the validator's result, never duplicated).
// Specs: 02-pages.md → Appointment page + shared form.

import type { AppointmentInput, AppointmentValidationResult } from "./validate";

/** Per-field error codes keyed by the stable field keys — same shape the validator exposes. */
export type AppointmentFieldErrors = AppointmentValidationResult["errors"];

/** Per-field soft warnings (e.g. postalCode "outside_service_area" = outside 44/85); never block submission. */
export type AppointmentFieldWarnings = AppointmentValidationResult["warnings"];

/** Fictitious appointment reference, format RDV-YYYYMMDD-XXXX (demo mode; produced by reference.ts). */
export type AppointmentReference = string;

/** What the confirmation screen shows: the submitted summary. Raw slugs — French labels live in messages. */
export interface AppointmentConfirmationSummary {
    readonly name: string;
    /** Neutral project-type slug (validate.ts `ProjectType`); the UI maps it to a French label. */
    readonly projectType: string;
    /** YYYY-MM-DD, exactly as an <input type="date"> sends it. */
    readonly date: string;
    /** Créneau slug ("matin" | "apres-midi"); the UI maps it to a French label. */
    readonly slot: string;
}

/** Success payload: the confirmation summary plus the fictitious reference. */
export interface AppointmentConfirmation {
    readonly reference: AppointmentReference;
    readonly summary: AppointmentConfirmationSummary;
}

/** Discriminant of the form state machine. */
export type AppointmentFormStatus = "idle" | "error" | "success";

/**
 * The single state shape of the appointment form (F2) and of the server action's outcome (S2).
 * Discriminated by `status`; narrow it with a switch to reach the payload.
 */
export type AppointmentFormState =
    /** Initial state: nothing submitted yet (or a fresh mount). */
    | { readonly status: "idle" }
    /** Validation failed (client UX, or the server's authoritative re-validation): field errors,
     *  soft warnings, and the raw values the user typed so the form preserves them. */
    | {
          readonly status: "error";
          readonly errors: AppointmentFieldErrors;
          readonly warnings: AppointmentFieldWarnings;
          /** Raw values the user typed (same type the validator consumes). */
          readonly values: AppointmentInput;
      }
    /** Validation passed and the demo confirmation was produced: show summary + reference. */
    | { readonly status: "success"; readonly confirmation: AppointmentConfirmation };
