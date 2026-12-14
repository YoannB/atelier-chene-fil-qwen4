// PURE module (no React, no next-intl, no fs, no network, no module-level mutable state): the single
// source of truth for the appointment form's validation rules. Shared by the browser form and the
// server action, which re-validates everything anyway (the server is the authority — original spec).
// Specs: 02-pages.md → Appointment page + shared form; specs/original/spec.md (form table).
//
// Contract:
// - Every string value is trimmed before it is measured or tested.
// - Field keys are stable English identifiers; French labels/messages live in messages/<locale>.json.
// - `today` is INJECTED as a calendar day (YYYY-MM-DD), defaulting to the current UTC day, so the
//   date-window rules are deterministic and testable (same contract as lib/articles/status.ts).
// - Error codes are machine-readable, never French sentences; consumers map them to messages.
// - SELF-CONTAINED: no engine imports, so this module is safe to mount in the browser. The two date
//   helpers below are inlined private copies of the engine logic (kept identical) to avoid pulling
//   the engine `yaml`/server parse code into the client bundle.

/** Neutral project-type slugs: the <select> option values. French labels live in messages. */
export const PROJECT_TYPES = [
    "escalier",
    "cuisine",
    "rangement-bibliotheque",
    "porte",
    "mobilier",
    "exterieur-terrasse",
    "autre",
] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

/** Créneau slugs: the radio-group values. French labels live in messages. */
export const TIME_SLOTS = ["matin", "apres-midi"] as const;
export type TimeSlot = (typeof TIME_SLOTS)[number];

/** Stable field keys of the form (mapped 1:1 under pages.appointment.form.* in messages). */
export type AppointmentFieldKey =
    "name" | "email" | "phone" | "postalCode" | "projectType" | "date" | "slot" | "message" | "consent";

/** Machine-readable codes; never user-facing text. A field can hold several (date: range + day). */
export type AppointmentErrorCode = "required" | "invalid" | "too_short" | "too_long" | "out_of_range" | "wrong_day";

/** Soft problems; never affect `ok`. Today the only one is the postal code outside 44/85. */
export type AppointmentWarningCode = "outside_service_area";

/** Raw form values. Every field is optional so partial/empty submissions validate cleanly. */
export interface AppointmentInput {
    readonly name?: string;
    readonly email?: string;
    readonly phone?: string;
    readonly postalCode?: string;
    readonly projectType?: string;
    /** YYYY-MM-DD, exactly as an <input type="date"> sends it. */
    readonly date?: string;
    readonly slot?: string;
    readonly message?: string;
    readonly consent?: boolean;
    /** Hidden trap field a human leaves empty; any content marks the submission as a bot. */
    readonly honeypot?: string;
}

export interface AppointmentValidationResult {
    /** True when the submission would be accepted: no field errors AND the honeypot stayed empty. */
    readonly ok: boolean;
    /** Per field, codes in detection order; a field without problems is absent from the map. */
    readonly errors: Partial<Record<AppointmentFieldKey, readonly AppointmentErrorCode[]>>;
    /** Soft problems per field; never affect `ok`. */
    readonly warnings: Partial<Record<AppointmentFieldKey, readonly AppointmentWarningCode[]>>;
    /** True when the honeypot was filled: the silent rejection is the server action's call, not this module's. */
    readonly honeypotTriggered: boolean;
}

/** Length limits (trimmed). Exported so the form's maxLength attributes stay in sync. */
export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 80;
export const MESSAGE_MIN_LENGTH = 20;
export const MESSAGE_MAX_LENGTH = 1500;
/** Date-window limits, days ahead of `today`, inclusive. */
export const MIN_AHEAD_DAYS = 3;
export const MAX_AHEAD_DAYS = 90;

// Pragmatic email check (v1): local@domain.tld, no whitespace, at least one dot in the domain.
// Not RFC 5322-complete on purpose; the server action re-validates and is the authority.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// French phone: "0" or "+33" prefix then 9 digits, optional single spaces between digits
// (the spec documents "06 12 34 56 78" and "+33 6 …"). Optional field: empty passes.
const PHONE = /^(?:0|\+33)(?: ?\d){9}$/;
const POSTAL_CODE = /^\d{5}$/;
// Departments served without warning: 44 (Loire-Atlantique) and 85 (Vendée).
const SERVICE_AREA = /^(?:44|85)/;

function isProjectType(value: string): value is ProjectType {
    return (PROJECT_TYPES as readonly string[]).includes(value);
}

function isTimeSlot(value: string): value is TimeSlot {
    return (TIME_SLOTS as readonly string[]).includes(value);
}

/** Current UTC calendar day (YYYY-MM-DD): the injectable default for `today`. */
function utcToday(): string {
    return new Date().toISOString().slice(0, 10);
}

// Inlined from the engine (lib/articles/parse.ts) — kept private so this module stays
// self-contained and never pulls the engine `yaml` dependency into the client bundle.
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
function isValidIsoDate(value: string): boolean {
    if (!ISO_DATE.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Inlined from the engine (lib/articles/status.ts) — whole calendar days from `from` to `to`
// (both YYYY-MM-DD; negative when `to` is earlier).
function daysBetween(from: string, to: string): number {
    return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/**
 * Validates raw appointment-form values. Pure: same input => same result, no side effects, no clock
 * other than the injected (or defaulted) `today`.
 *
 * @param input raw form values (any subset; missing required fields fail as `required`)
 * @param today reference calendar day (YYYY-MM-DD) for the date window; defaults to the current UTC
 *              day. Inject it in tests and, if wanted, in the server action (visitor time zone).
 */
export function validateAppointment(input: AppointmentInput, today?: string): AppointmentValidationResult {
    const errors: Partial<Record<AppointmentFieldKey, AppointmentErrorCode[]>> = {};
    const warnings: Partial<Record<AppointmentFieldKey, AppointmentWarningCode[]>> = {};
    const addError = (field: AppointmentFieldKey, code: AppointmentErrorCode): void => {
        (errors[field] ??= []).push(code);
    };
    const addWarning = (field: AppointmentFieldKey, code: AppointmentWarningCode): void => {
        (warnings[field] ??= []).push(code);
    };

    // Name: required, 2-80 characters.
    const name = input.name?.trim() ?? "";
    if (!name) addError("name", "required");
    else if (name.length < NAME_MIN_LENGTH) addError("name", "too_short");
    else if (name.length > NAME_MAX_LENGTH) addError("name", "too_long");

    // Email: required, pragmatic format.
    const email = input.email?.trim() ?? "";
    if (!email) addError("email", "required");
    else if (!EMAIL.test(email)) addError("email", "invalid");

    // Phone: optional; when present, French format only.
    const phone = input.phone?.trim() ?? "";
    if (phone && !PHONE.test(phone)) addError("phone", "invalid");

    // Postal code: required, 5 digits; anything outside departments 44/85 is a soft warning.
    const postalCode = input.postalCode?.trim() ?? "";
    if (!postalCode) addError("postalCode", "required");
    else if (!POSTAL_CODE.test(postalCode)) addError("postalCode", "invalid");
    else if (!SERVICE_AREA.test(postalCode)) addWarning("postalCode", "outside_service_area");

    // Project type: required, one of the neutral slugs.
    const projectType = input.projectType?.trim() ?? "";
    if (!projectType) addError("projectType", "required");
    else if (!isProjectType(projectType)) addError("projectType", "invalid");

    // Date: required, 3-90 days ahead (inclusive), Tuesday-Saturday only. French public holidays
    // are NOT blocked in v1 (no holiday logic; see specs).
    const date = input.date?.trim() ?? "";
    if (!date) addError("date", "required");
    else if (!isValidIsoDate(date)) addError("date", "invalid");
    else {
        const ahead = daysBetween(today ?? utcToday(), date);
        if (!(ahead >= MIN_AHEAD_DAYS && ahead <= MAX_AHEAD_DAYS)) addError("date", "out_of_range");
        // 0 = Sunday, 1 = Monday: the only two rejected days of the week.
        if (new Date(`${date}T00:00:00Z`).getUTCDay() < 2) addError("date", "wrong_day");
    }

    // Time slot: required, one of the slugs. Field key is `slot` (messages contract).
    const slot = input.slot?.trim() ?? "";
    if (!slot) addError("slot", "required");
    else if (!isTimeSlot(slot)) addError("slot", "invalid");

    // Message: required, 20-1500 characters (original spec line 150: "required").
    const message = input.message?.trim() ?? "";
    if (!message) addError("message", "required");
    else if (message.length < MESSAGE_MIN_LENGTH) addError("message", "too_short");
    else if (message.length > MESSAGE_MAX_LENGTH) addError("message", "too_long");

    // Consent: required, must be exactly true.
    if (input.consent !== true) addError("consent", "required");

    // Honeypot: any trimmed content means a bot; this module only detects, the server action decides
    // the silent rejection (spec: honeypot + rate limit).
    const honeypotTriggered = (input.honeypot?.trim() ?? "") !== "";

    const ok = Object.keys(errors).length === 0 && !honeypotTriggered;
    return { ok, errors, warnings, honeypotTriggered };
}
