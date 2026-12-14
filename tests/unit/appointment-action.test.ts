// @vitest-environment node
// Unit tests for the appointment server action `submitAppointment` (lib/appointment/actions.ts).
// Style mirrors tests/unit/appointment-rate-limit-reference.test.ts (alias imports, 4-space indent,
// inline fixtures). Rate-limit isolation strategy: vi.resetModules() + dynamic import per test, so
// the action's module-level limiter starts EMPTY in every test (all submissions share the "unknown"
// fallback key, since the mocked next/headers throws outside a request scope). next/headers is
// mocked to throw, mirroring the real "no request scope" behaviour the action catches.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AppointmentFormState } from "@/lib/appointment/state";

vi.mock("next/headers", () => ({
    headers: async () => {
        throw new Error("no request scope");
    },
}));

// Fixed epoch-millis anchor: UTC day 2023-11-14 (a Tuesday). Fake timers pin Date so the
// validator's `today` (current UTC day) and the rate-limit clock are deterministic.
const T0 = 1_700_000_000_000;
// One hour, identical to DEFAULT_WINDOW_MS.
const WINDOW = 60 * 60 * 1000;

// A submission that passes every validation rule for today = 2023-11-14 (date is 3 days ahead,
// a Friday; postal code 44300 is inside the service area, so no warning).
const VALID: Record<string, string> = {
    name: "Marie Martin",
    email: "marie.martin@example.fr",
    phone: "06 12 34 56 78",
    postalCode: "44300",
    projectType: "cuisine",
    date: "2023-11-17",
    slot: "matin",
    message: "Je souhaite discuter d'un projet de cuisine sur mesure pour mon appartement.",
};

/** Builds FormData from VALID with per-key overrides; `undefined` omits a field, consent=false drops the checkbox. */
function formFrom(overrides: Record<string, string | undefined> = {}, consent = true): FormData {
    const formData = new FormData();
    const fields: Record<string, string | undefined> = { ...VALID, ...overrides };
    for (const [key, value] of Object.entries(fields)) {
        if (value !== undefined) formData.append(key, value);
    }
    if (consent) formData.append("consent", "on");
    return formData;
}

/** Fresh module instance => fresh module-level rate limiter (isolation strategy: resetModules + dynamic import). */
async function freshAction(): Promise<(prev: AppointmentFormState, data: FormData) => Promise<AppointmentFormState>> {
    vi.resetModules();
    const mod = await import("@/lib/appointment/actions");
    return mod.submitAppointment;
}

const IDLE: AppointmentFormState = { status: "idle" };

beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(T0));
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe("submitAppointment — honeypot", () => {
    it("answers a filled honeypot with the neutral idle state, silently", async () => {
        const submitAppointment = await freshAction();
        const state = await submitAppointment(IDLE, formFrom({ honeypot: "http://spam.example" }));
        expect(state).toEqual({ status: "idle" });
    });

    it("treats a whitespace-only honeypot as empty and proceeds", async () => {
        const submitAppointment = await freshAction();
        const state = await submitAppointment(IDLE, formFrom({ honeypot: "   " }));
        expect(state.status).toBe("success");
    });
});

describe("submitAppointment — success", () => {
    it("returns a success confirmation with an RDV-YYYYMMDD-XXXX reference and trimmed summary", async () => {
        const submitAppointment = await freshAction();
        const state = await submitAppointment(
            IDLE,
            formFrom({ name: "  Marie Martin  ", projectType: "  cuisine  ", date: " 2023-11-17 ", slot: " matin " }),
        );
        expect(state.status).toBe("success");
        if (state.status !== "success") throw new Error("unreachable");
        // The reference's date part is TODAY's local date (fake clock pins it to 2023-11-14).
        expect(state.confirmation.reference).toMatch(/^RDV-20231114-[A-Z2-9]{4}$/);
        expect(state.confirmation.summary).toEqual({
            name: "Marie Martin",
            projectType: "cuisine",
            date: "2023-11-17",
            slot: "matin",
        });
    });
});

describe("submitAppointment — rate limit (R1)", () => {
    it("accepts 5 submissions per window, denies the 6th with the empty-errors protocol shape", async () => {
        const submitAppointment = await freshAction();
        // Every submission in this file shares the "unknown" fallback key (headers() throws).
        for (let i = 0; i < 5; i += 1) {
            expect((await submitAppointment(IDLE, formFrom())).status).toBe("success");
        }
        const denied = await submitAppointment(IDLE, formFrom());
        // Form-level failure protocol: error status with EMPTY errors AND EMPTY warnings; the
        // retry-after duration cannot travel in the state (see actions.ts NOTE(S1 union)).
        // `values` preserves the raw submitted values (parsed input shape; honeypot stays undefined).
        expect(denied).toEqual({ status: "error", errors: {}, warnings: {}, values: { ...VALID, consent: true } });
        // Denied sends are not recorded: the denial repeats, unchanged.
        expect((await submitAppointment(IDLE, formFrom())).status).toBe("error");
    });

    it("consumes one hit per invalid submission too, so spam cannot amplify validation work", async () => {
        const submitAppointment = await freshAction();
        // Five INVALID submissions still consume the key's hits.
        for (let i = 0; i < 5; i += 1) {
            const state = await submitAppointment(IDLE, formFrom({ email: "pas-un-email" }, false));
            expect(state.status).toBe("error");
        }
        // The key is now saturated: even a fully valid submission is denied.
        expect((await submitAppointment(IDLE, formFrom())).status).toBe("error");
    });

    it("slides the window: after one hour the key is allowed again", async () => {
        const submitAppointment = await freshAction();
        for (let i = 0; i < 5; i += 1) {
            expect((await submitAppointment(IDLE, formFrom())).status).toBe("success");
        }
        expect((await submitAppointment(IDLE, formFrom())).status).toBe("error");
        vi.advanceTimersByTime(WINDOW);
        expect((await submitAppointment(IDLE, formFrom())).status).toBe("success");
    });

    it("does not consume the limiter for honeypot submissions", async () => {
        const submitAppointment = await freshAction();
        for (let i = 0; i < 10; i += 1) {
            expect(await submitAppointment(IDLE, formFrom({ honeypot: "bot" }))).toEqual({ status: "idle" });
        }
        // The key was never touched: the first five real submissions still succeed.
        for (let i = 0; i < 5; i += 1) {
            expect((await submitAppointment(IDLE, formFrom())).status).toBe("success");
        }
    });
});

describe("submitAppointment — validation failure", () => {
    it("carries per-field errors, soft warnings and the preserved raw values", async () => {
        const submitAppointment = await freshAction();
        const state = await submitAppointment(
            IDLE,
            formFrom(
                {
                    name: "",
                    email: "pas-un-email",
                    phone: "060203",
                    postalCode: "75001",
                    projectType: "inexistant",
                    date: "2023-11-16",
                    slot: "creatif",
                    message: "",
                },
                false,
            ),
        );
        expect(state.status).toBe("error");
        if (state.status !== "error") throw new Error("unreachable");
        // Per-field machine-readable codes, in detection order; postalCode is format-valid, so it
        // carries only the soft warning (departments 44/85 are served without warning).
        expect(state.errors).toEqual({
            name: ["required"],
            email: ["invalid"],
            phone: ["invalid"],
            projectType: ["invalid"],
            date: ["out_of_range"],
            slot: ["invalid"],
            message: ["required"],
            consent: ["required"],
        });
        expect(state.warnings).toEqual({ postalCode: ["outside_service_area"] });
        // The raw submitted values are preserved so the form can re-fill itself.
        expect(state.values).toEqual({
            name: "",
            email: "pas-un-email",
            phone: "060203",
            postalCode: "75001",
            projectType: "inexistant",
            date: "2023-11-16",
            slot: "creatif",
            message: "",
            consent: false,
        });
    });

    it("rejects a Sunday date as wrong_day even though it is inside the 3-90 day window", async () => {
        const submitAppointment = await freshAction();
        const state = await submitAppointment(IDLE, formFrom({ date: "2023-11-19" }));
        expect(state.status).toBe("error");
        if (state.status !== "error") throw new Error("unreachable");
        // 2023-11-19 is a Sunday: 5 days ahead (in range) but a rejected weekday.
        expect(state.errors).toEqual({ date: ["wrong_day"] });
    });

    it("treats a present consent checkbox as consented, even with an empty value", async () => {
        const submitAppointment = await freshAction();
        // A checkbox is only present in FormData when checked; presence is what matters, not value.
        const formData = formFrom({}, false);
        formData.append("consent", "");
        expect((await submitAppointment(IDLE, formData)).status).toBe("success");
        // Absent consent is a required error.
        const missing = await submitAppointment(IDLE, formFrom({}, false));
        expect(missing.status).toBe("error");
        if (missing.status !== "error") throw new Error("unreachable");
        expect(missing.errors).toEqual({ consent: ["required"] });
    });
});

describe("submitAppointment — privacy", () => {
    it("logs nothing: no console call ever contains a form-data value", async () => {
        const methods = ["log", "info", "warn", "error", "debug", "trace"] as const;
        const spies = methods.map((method) => vi.spyOn(console, method).mockImplementation(() => {}));
        const submitAppointment = await freshAction();
        await submitAppointment(IDLE, formFrom());
        await submitAppointment(IDLE, formFrom({ email: "pas-un-email" }, false));
        await submitAppointment(IDLE, formFrom({ honeypot: "bot-trap-value" }));
        // The action's contract: form data values never reach logs (PRIVACY note in actions.ts).
        for (const spy of spies) {
            expect(spy).not.toHaveBeenCalled();
        }
    });
});
