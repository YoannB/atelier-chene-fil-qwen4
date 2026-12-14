"use client";

// F3-prep — appointment request form: fields, labels, busy state, per-field errors/warnings,
// form-level failure message (pass 3 of 3): + live character counter, machine-code → human-label
// mapping, success renders the F1 AppointmentConfirmation instead of the form.
// Every user-visible string arrives ALREADY translated through `labels` (same pattern as
// AppointmentConfirmation / GalleryLightbox): the client-messages guard forbids useTranslations
// in client components, so the page owns translation.
//
// Field `name` attributes match EXACTLY what the server action reads (lib/appointment/actions.ts →
// parseAppointmentInput): name, email, phone, postalCode, projectType, date, slot, message,
// consent (checkbox presence), honeypot (hidden trap).
//
// F3: client-side validateAppointment on submit (same pure module as the server — the server
// re-validates authoritatively anyway, defense in depth) + focusable error summary (role="alert",
// receives focus via effect). Client errors are merged into the SAME per-field slots as server
// errors (mergedErrorCodes/mergedWarningCodes); warnings never block submission.
// Native HTML controls only; MUI is forbidden outside components/ui/material/.

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { submitAppointment } from "../../lib/appointment/actions";
import type { AppointmentFormState } from "../../lib/appointment/state";
import {
    MESSAGE_MAX_LENGTH,
    MESSAGE_MIN_LENGTH,
    NAME_MAX_LENGTH,
    NAME_MIN_LENGTH,
    PROJECT_TYPES,
    TIME_SLOTS,
    validateAppointment,
} from "../../lib/appointment/validate";
import type { AppointmentInput, AppointmentValidationResult } from "../../lib/appointment/validate";
import { AppointmentConfirmation } from "./AppointmentConfirmation";

/** Stable form field keys — same identifiers the validator and the server action use. */
type FieldKey = "name" | "email" | "phone" | "postalCode" | "projectType" | "date" | "slot" | "message" | "consent";

/** All field keys in FORM ORDER — the F3 error summary lists its items in this order. */
const FIELD_KEYS: readonly FieldKey[] = [
    "name",
    "email",
    "phone",
    "postalCode",
    "projectType",
    "date",
    "slot",
    "message",
    "consent",
];

/**
 * Already-translated user-visible strings. Pass 3 consumes everything: field labels, placeholders,
 * the charCounter text, the machine-code → human-label maps (errorMessages/warningMessages) and the
 * confirmation strings (confirmationTitle/reference/demoNotice + the reused field-label keys).
 */
export interface AppointmentFormLabels {
    /** Field label for the client name (name: 2-80 chars). */
    name: string;
    /** Field label for the email. */
    email: string;
    /** Field label for the phone (optional, French format). */
    phone: string;
    /** Field label for the postal code (5 digits; soft warning outside 44/85). */
    postalCode: string;
    /** Field label for the project type <select>. */
    projectType: string;
    /** Placeholder for the project type <select> (first empty option). */
    projectTypePlaceholder: string;
    /** Field label for the requested date (3-90 days ahead, Tue-Sat). */
    date: string;
    /** Fieldset legend for the time-slot radio group. */
    slot: string;
    /** Field label for the message (20-1500 chars). */
    message: string;
    /** Placeholder for the message textarea. */
    messagePlaceholder: string;
    /** Consent checkbox label (privacy acknowledgement). */
    consent: string;
    /** Submit button label. */
    submit: string;
    /** Generic form-level failure message, rendered (role="alert") when the action answers an
     *  error state with no field errors and no warnings — the implicit rate-limit protocol
     *  documented in lib/appointment/actions.ts. P1 must provide this string in every locale. */
    formLevelError: string;
    /** Per-field option label for a project type slug (the UI maps neutral slugs to French). */
    projectTypeOptions: Record<string, string>;
    /** Per-slot label for a slot slug (the UI maps neutral slugs to French). */
    slotOptions: Record<string, string>;
    /** Message textarea character-counter text. Placeholders `{count}` (current length) and `{max}`
     *  (MESSAGE_MAX_LENGTH = 1500) are substituted by the component, e.g. FR: «{count} / {max} caractères». */
    charCounter: string;
    /** Heading of the confirmation block (F1 AppointmentConfirmation `title`). */
    confirmationTitle: string;
    /** Row label for the appointment reference (F1 AppointmentConfirmation `reference`). */
    reference: string;
    /** Demo notice shown under the confirmation (F1 `demoNotice`; FR: « Démo : aucune demande n'a été envoyée. »). */
    demoNotice: string;
    /** Human message per machine ERROR code of lib/appointment/validate.ts. Keys: required, invalid,
     *  too_short, too_long, out_of_range, wrong_day. A missing key falls back to the raw code (never crashes);
     *  F3 (client-side validation) must reuse this same map. */
    errorMessages: Record<string, string>;
    /** Human message per machine WARNING code of lib/appointment/validate.ts. Keys: outside_service_area
     *  (the only one today). A missing key falls back to the raw code. */
    warningMessages: Record<string, string>;
}

export interface AppointmentFormProps {
    /** Already translated by the server component (the client-messages guard forbids useTranslations here). */
    labels: AppointmentFormLabels;
}

const initialState: AppointmentFormState = { status: "idle" };

/** Ids of the per-field error/warning slots. Pass 2 renders content into them. */
function fieldErrorId(field: FieldKey): string {
    return `appointment-${field}-error`;
}
function fieldWarningId(field: FieldKey): string {
    return `appointment-${field}-warning`;
}
/** Id of the message character-counter paragraph (linked from the textarea via aria-describedby). */
const MESSAGE_COUNTER_ID = "appointment-message-count";

export function AppointmentForm({ labels }: AppointmentFormProps) {
    // S2 action wired through useActionState: (prevState, formData) => state.
    // Third element isPending: true while the action is in flight (busy state).
    const [state, formAction, isPending] = useActionState<AppointmentFormState, FormData>(
        submitAppointment,
        initialState,
    );

    // F3: client-side validation runs on EVERY submit (same rules module as the server — the server
    // re-validates authoritatively anyway, defense in depth). Holds the LAST client validation result
    // (null before the first submit). Client errors are merged into the per-field slots below; a
    // submission is blocked client-side ONLY when errors exist (warnings never block).
    const [clientResult, setClientResult] = useState<AppointmentValidationResult | null>(null);
    /** The focusable error summary receives focus when client validation fails (see the effect below). */
    const summaryRef = useRef<HTMLDivElement>(null);

    /** Human text for a machine ERROR code; falls back to the raw code when the map lacks the key
     *  (never crashes on an unknown code). Client AND server errors flow through this same mapping. */
    const errorText = (code: string): string => labels.errorMessages[code] ?? code;
    /** Human text for a machine WARNING code; falls back to the raw code when the map lacks the key. */
    const warningText = (code: string): string => labels.warningMessages[code] ?? code;
    /** Merged error codes of a field: the client validation result (last submit) takes precedence over
     *  the server state; both render through the SAME per-field slots (single rendering path). */
    const mergedErrorCodes = (field: FieldKey): readonly string[] => {
        const clientCodes = clientResult?.errors[field];
        if (clientCodes && clientCodes.length > 0) return clientCodes;
        return state.status === "error" ? (state.errors[field] ?? []) : [];
    };
    /** True when the field holds at least one error code (client OR server; the server re-validates
     *  every submission authoritatively — defense in depth). */
    const fieldHasError = (field: FieldKey): boolean => mergedErrorCodes(field).length > 0;
    /** Merged warning codes of a field (same precedence as errors). Warnings never block submission. */
    const mergedWarningCodes = (field: FieldKey): readonly string[] => {
        const clientCodes = clientResult?.warnings[field];
        if (clientCodes && clientCodes.length > 0) return clientCodes;
        return state.status === "error" ? (state.warnings[field] ?? []) : [];
    };
    /** Human error texts of the field joined for its error slot; "" when the field has no error. */
    const fieldErrorText = (field: FieldKey): string => mergedErrorCodes(field).map(errorText).join(", ");
    /** Human warning texts of the field joined for its warning slot; "" when the field has no warning. */
    const fieldWarningText = (field: FieldKey): string => mergedWarningCodes(field).map(warningText).join(", ");
    /** Implicit rate-limit protocol (actions.ts NOTE): error state with NO field errors AND no warnings. */
    const isFormLevelFailure =
        state.status === "error" && Object.keys(state.errors).length === 0 && Object.keys(state.warnings).length === 0;

    /**
     * F3: client-side validation on submit. Builds the validator input from the FormData (same field
     * names the server action reads), runs validateAppointment (the same pure module the server uses)
     * and blocks the React form action with preventDefault ONLY when ERRORS exist. Warnings (e.g.
     * outside_service_area) never block; a triggered honeypot is left to the server's silent rejection
     * (path untouched). When client validation passes, the submission proceeds to the server action,
     * which re-validates authoritatively (defense in depth — the server is never bypassed).
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        const formData = new FormData(event.currentTarget);
        const value = (name: string): string => {
            const raw = formData.get(name);
            return typeof raw === "string" ? raw : "";
        };
        const input: AppointmentInput = {
            name: value("name"),
            email: value("email"),
            phone: value("phone"),
            postalCode: value("postalCode"),
            projectType: value("projectType"),
            date: value("date"),
            slot: value("slot"),
            message: value("message"),
            consent: formData.get("consent") !== null,
            honeypot: value("honeypot"),
        };
        const result = validateAppointment(input);
        setClientResult(result);
        if (Object.keys(result.errors).length > 0) event.preventDefault();
    };

    // F3: focus the error summary after it mounts with client validation errors (effects run after
    // commit, so the list is fresh) — and re-focus on every failed submit (new result object).
    useEffect(() => {
        if (clientResult && summaryRef.current) summaryRef.current.focus();
    }, [clientResult]);

    /** F3: summary items — every client validation error of the last submit, in form order, each
     *  identifiable by its field label. Empty (summary unmounted) when client validation passes. */
    const summaryItems = clientResult
        ? FIELD_KEYS.flatMap((field) => {
              const codes = clientResult.errors[field];
              if (!codes || codes.length === 0) return [];
              return [{ field, text: codes.map(errorText).join(", ") }];
          })
        : [];

    // Live character count of the message textarea (client-only state, no extra dependency).
    // The uncontrolled textarea keeps its native value; only the counter reads it via onChange.
    const [messageLength, setMessageLength] = useState(0);
    const belowMin = messageLength < MESSAGE_MIN_LENGTH;

    // Success: render the F1 confirmation INSTEAD of the form. The form is fully unmounted, so its
    // uncontrolled inputs cannot leak stale values. Summary slugs are mapped to human labels HERE
    // (projectTypeOptions/slotOptions); summary.date stays raw ISO (the spec does not localize it here).
    if (state.status === "success") {
        const { confirmation } = state;
        return (
            <AppointmentConfirmation
                confirmation={{
                    reference: confirmation.reference,
                    summary: {
                        ...confirmation.summary,
                        projectType:
                            labels.projectTypeOptions[confirmation.summary.projectType] ??
                            confirmation.summary.projectType,
                        slot: labels.slotOptions[confirmation.summary.slot] ?? confirmation.summary.slot,
                    },
                }}
                labels={{
                    title: labels.confirmationTitle,
                    name: labels.name,
                    projectType: labels.projectType,
                    date: labels.date,
                    slot: labels.slot,
                    reference: labels.reference,
                    demoNotice: labels.demoNotice,
                }}
            />
        );
    }

    return (
        <form action={formAction} aria-busy={isPending || undefined} onSubmit={handleSubmit}>
            {/* F3: focusable error summary — lists ALL client validation errors of the last submit, in
                form order, each item identifiable by its field label. role="alert" announces it and the
                effect above moves focus here; unmounted when client validation passes (or on success,
                when the whole form unmounts). Site CSS may style it via #appointment-error-summary. */}
            {summaryItems.length > 0 ? (
                <div id="appointment-error-summary" role="alert" tabIndex={-1}>
                    <ul>
                        {summaryItems.map((item) => (
                            <li key={item.field}>
                                {labels[item.field]}: {item.text}
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
            {/* --- name: required, 2-80 chars --- */}
            <div>
                <label htmlFor="appointment-name">{labels.name}</label>
                <input
                    id="appointment-name"
                    name="name"
                    type="text"
                    required
                    minLength={NAME_MIN_LENGTH}
                    maxLength={NAME_MAX_LENGTH}
                    aria-describedby={fieldErrorId("name")}
                    aria-invalid={fieldHasError("name") || undefined}
                />
                <p id={fieldErrorId("name")}>{fieldErrorText("name")}</p>
            </div>

            {/* --- email: required, pragmatic format --- */}
            <div>
                <label htmlFor="appointment-email">{labels.email}</label>
                <input
                    id="appointment-email"
                    name="email"
                    type="email"
                    required
                    aria-describedby={fieldErrorId("email")}
                    aria-invalid={fieldHasError("email") || undefined}
                />
                <p id={fieldErrorId("email")}>{fieldErrorText("email")}</p>
            </div>

            {/* --- phone: optional, French format ("0" or "+33" then 9 digits) --- */}
            <div>
                <label htmlFor="appointment-phone">{labels.phone}</label>
                <input
                    id="appointment-phone"
                    name="phone"
                    type="tel"
                    aria-describedby={fieldErrorId("phone")}
                    aria-invalid={fieldHasError("phone") || undefined}
                />
                <p id={fieldErrorId("phone")}>{fieldErrorText("phone")}</p>
            </div>

            {/* --- postalCode: required, 5 digits; soft warning outside 44/85 --- */}
            <div>
                <label htmlFor="appointment-postalCode">{labels.postalCode}</label>
                <input
                    id="appointment-postalCode"
                    name="postalCode"
                    type="text"
                    inputMode="numeric"
                    pattern="\d{5}"
                    maxLength={5}
                    required
                    aria-describedby={`${fieldErrorId("postalCode")} ${fieldWarningId("postalCode")}`}
                    aria-invalid={fieldHasError("postalCode") || undefined}
                />
                <p id={fieldErrorId("postalCode")}>{fieldErrorText("postalCode")}</p>
                {/* Soft warning: outside_service_area is a warning code, never an error. */}
                <p id={fieldWarningId("postalCode")}>{fieldWarningText("postalCode")}</p>
            </div>

            {/* --- projectType: required, one of the neutral slugs --- */}
            <div>
                <label htmlFor="appointment-projectType">{labels.projectType}</label>
                <select
                    id="appointment-projectType"
                    name="projectType"
                    required
                    defaultValue=""
                    aria-describedby={fieldErrorId("projectType")}
                    aria-invalid={fieldHasError("projectType") || undefined}
                >
                    <option value="">{labels.projectTypePlaceholder}</option>
                    {PROJECT_TYPES.map((slug) => (
                        <option key={slug} value={slug}>
                            {labels.projectTypeOptions[slug] ?? slug}
                        </option>
                    ))}
                </select>
                <p id={fieldErrorId("projectType")}>{fieldErrorText("projectType")}</p>
            </div>

            {/* --- date: required, 3-90 days ahead, Tuesday-Saturday only --- */}
            <div>
                <label htmlFor="appointment-date">{labels.date}</label>
                <input
                    id="appointment-date"
                    name="date"
                    type="date"
                    required
                    aria-describedby={fieldErrorId("date")}
                    aria-invalid={fieldHasError("date") || undefined}
                />
                <p id={fieldErrorId("date")}>{fieldErrorText("date")}</p>
            </div>

            {/* --- slot: required radio group (matin | apres-midi) --- */}
            <fieldset aria-describedby={fieldErrorId("slot")} aria-invalid={fieldHasError("slot") || undefined}>
                <legend>{labels.slot}</legend>
                {TIME_SLOTS.map((slug) => (
                    <div key={slug}>
                        <input id={`appointment-slot-${slug}`} name="slot" type="radio" value={slug} required />
                        <label htmlFor={`appointment-slot-${slug}`}>{labels.slotOptions[slug] ?? slug}</label>
                    </div>
                ))}
                <p id={fieldErrorId("slot")}>{fieldErrorText("slot")}</p>
            </fieldset>

            {/* --- message: required, 20-1500 chars, live counter (labels.charCounter) --- */}
            <div>
                <label htmlFor="appointment-message">{labels.message}</label>
                <textarea
                    id="appointment-message"
                    name="message"
                    required
                    minLength={MESSAGE_MIN_LENGTH}
                    maxLength={MESSAGE_MAX_LENGTH}
                    placeholder={labels.messagePlaceholder}
                    onChange={(event) => setMessageLength(event.currentTarget.value.length)}
                    aria-describedby={`${fieldErrorId("message")} ${MESSAGE_COUNTER_ID}`}
                    aria-invalid={fieldHasError("message") || undefined}
                />
                <p id={fieldErrorId("message")}>{fieldErrorText("message")}</p>
                {/* Live counter: {count}/{max} placeholders substituted from labels.charCounter.
                    data-below-min marks the below-minimum state for site CSS (no MUI). */}
                <p id={MESSAGE_COUNTER_ID} data-below-min={belowMin ? "" : undefined}>
                    {labels.charCounter
                        .replace("{count}", String(messageLength))
                        .replace("{max}", String(MESSAGE_MAX_LENGTH))}
                </p>
            </div>

            {/* --- consent: required checkbox (FormData presence = checked) --- */}
            <div>
                <input
                    id="appointment-consent"
                    name="consent"
                    type="checkbox"
                    required
                    aria-describedby={fieldErrorId("consent")}
                    aria-invalid={fieldHasError("consent") || undefined}
                />
                <label htmlFor="appointment-consent">{labels.consent}</label>
                <p id={fieldErrorId("consent")}>{fieldErrorText("consent")}</p>
            </div>

            {/* --- honeypot: hidden trap; any content marks a bot (actions.ts answers neutral idle) --- */}
            <div
                style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}
                aria-hidden="true"
            >
                <input id="appointment-honeypot" name="honeypot" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            {/* Form-level failure message (rate-limit protocol: error state with empty errors AND
                empty warnings). role="alert" so screen readers announce it immediately. */}
            {isFormLevelFailure ? (
                <p id="appointment-form-level-error" role="alert">
                    {labels.formLevelError}
                </p>
            ) : null}
            <button type="submit" disabled={isPending}>
                {labels.submit}
            </button>
        </form>
    );
}
