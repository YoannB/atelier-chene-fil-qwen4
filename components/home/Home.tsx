import { AppointmentForm } from "@/components/appointment/AppointmentForm";
import type { AppointmentFormLabels } from "@/components/appointment/AppointmentForm";
import { FeatureStrip } from "@/components/home/FeatureStrip";
import { Hero } from "@/components/home/Hero";
import { LatestArticles } from "@/components/home/LatestArticles";
import { ValueProps } from "@/components/home/ValueProps";
import { PageShell } from "@/components/layout/PageShell";
import { PROJECT_TYPES, TIME_SLOTS } from "@/lib/appointment/validate";
import { getTranslations } from "next-intl/server";

import styles from "./Home.module.css";

// The home body, rendered by app/[locale]/page.tsx (which keeps the `meta.home` metadata).
// Server Component. The interactive children are Client Components that read the locale through the
// NextIntlClientProvider set in the layout; only LatestArticles (server) receives the `locale` param.
// The rendez-vous block mirrors app/[locale]/appointment/page.tsx: every user-visible string is
// translated HERE (server-side) because the client-messages guard forbids useTranslations in client
// components, so AppointmentForm receives everything pre-translated.
export async function Home({ locale }: { locale: string }) {
    const t = await getTranslations({ locale, namespace: "pages.appointment" });
    const labels: AppointmentFormLabels = {
        name: t("form.name"),
        email: t("form.email"),
        phone: t("form.phone"),
        postalCode: t("form.postalCode"),
        projectType: t("form.projectType"),
        projectTypePlaceholder: t("form.projectTypePlaceholder"),
        date: t("form.date"),
        slot: t("form.slot"),
        message: t("form.message"),
        messagePlaceholder: t("form.messagePlaceholder"),
        consent: t("form.consent"),
        submit: t("form.submit"),
        formLevelError: t("form.formLevelError"),
        charCounter: t.raw("form.charCounter"),
        confirmationTitle: t("form.confirmationTitle"),
        reference: t("form.reference"),
        demoNotice: t("form.demoNotice"),
        // Machine-code → human-label maps. Keys are derived from the engine constants
        // (lib/appointment/validate.ts) so they can never drift; missing keys fall back to the raw
        // code/slug inside the form (it never crashes), and phase 4 adds the messages.
        projectTypeOptions: Object.fromEntries(
            PROJECT_TYPES.map((slug): [string, string] => [slug, t(`form.projectTypeOptions.${slug}`)]),
        ),
        slotOptions: Object.fromEntries(
            TIME_SLOTS.map((slug): [string, string] => [slug, t(`form.slotOptions.${slug}`)]),
        ),
        errorMessages: {
            required: t("form.errorMessages.required"),
            invalid: t("form.errorMessages.invalid"),
            too_short: t("form.errorMessages.too_short"),
            too_long: t("form.errorMessages.too_long"),
            out_of_range: t("form.errorMessages.out_of_range"),
            wrong_day: t("form.errorMessages.wrong_day"),
        },
        warningMessages: {
            outside_service_area: t("form.warningMessages.outside_service_area"),
        },
    };
    return (
        <PageShell>
            <Hero />
            <LatestArticles locale={locale} />
            <ValueProps />
            <FeatureStrip />
            <section className={styles.appointment}>
                <div className={styles.panel}>
                    <div className={styles.media}>
                        <div className={styles.panelText}>
                            <h2 className={styles.panelTitle}>{t("title")}</h2>
                            <hr className={styles.panelRule} />
                            <p className={styles.panelIntro}>{t("intro")}</p>
                        </div>
                    </div>
                    <AppointmentForm labels={labels} />
                </div>
            </section>
        </PageShell>
    );
}
