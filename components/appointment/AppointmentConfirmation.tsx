// Purely presentational confirmation screen for the appointment form (specs/02-pages.md → Appointment).
// Every user-visible string arrives ALREADY translated through `labels` (same pattern as GalleryLightbox):
// the client-messages guard forbids useTranslations in client components, so the page/F2 owns translation.
// No MUI, no i18n hook, no state: this component only renders.

import type { AppointmentConfirmation as AppointmentConfirmationData } from "../../lib/appointment/state";

export interface AppointmentConfirmationLabels {
    /** Heading of the confirmation block. */
    title: string;
    /** Row label for the client name. */
    name: string;
    /** Row label for the project type. */
    projectType: string;
    /** Row label for the requested date. */
    date: string;
    /** Row label for the time slot. */
    slot: string;
    /** Row label for the appointment reference. */
    reference: string;
    /** The demo notice (FR: « Démo : aucune demande n'a été envoyée. »), already translated. */
    demoNotice: string;
}

export interface AppointmentConfirmationProps {
    /** Success payload from the form state machine (S2): the submitted summary + the fictitious reference. */
    confirmation: AppointmentConfirmationData;
    /** Already translated by the server component (the client-messages guard forbids useTranslations here). */
    labels: AppointmentConfirmationLabels;
}

export function AppointmentConfirmation({ confirmation, labels }: AppointmentConfirmationProps) {
    const { reference, summary } = confirmation;
    return (
        <section>
            <h2>{labels.title}</h2>
            <dl>
                <div>
                    <dt>{labels.name}</dt>
                    <dd>{summary.name}</dd>
                </div>
                <div>
                    <dt>{labels.projectType}</dt>
                    <dd>{summary.projectType}</dd>
                </div>
                <div>
                    <dt>{labels.date}</dt>
                    <dd>{summary.date}</dd>
                </div>
                <div>
                    <dt>{labels.slot}</dt>
                    <dd>{summary.slot}</dd>
                </div>
                <div>
                    <dt>{labels.reference}</dt>
                    <dd>
                        <code>{reference}</code>
                    </dd>
                </div>
            </dl>
            {/* role="status" implies aria-live="polite" + aria-atomic: screen readers announce the notice. */}
            <p role="status">{labels.demoNotice}</p>
        </section>
    );
}
