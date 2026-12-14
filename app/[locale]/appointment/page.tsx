import { AppointmentForm } from "@/components/appointment/AppointmentForm";
import type { AppointmentFormLabels } from "@/components/appointment/AppointmentForm";
import { StaticPage } from "@/components/content/StaticPage";
import { PROJECT_TYPES, TIME_SLOTS } from "@/lib/appointment/validate";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "pages.appointment" });
    // description = intro (same pattern as the craft / legal / privacy pages).
    return pageMetadata({
        title: t("title"),
        description: t("intro").slice(0, 150),
        href: "/appointment",
        locale,
    });
}

export default async function AppointmentPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "pages.appointment" });
    const ts = await getTranslations({ locale, namespace: "showcase" });
    // Every user-visible string is translated HERE (server-side): the client-messages guard forbids
    // useTranslations in client components, so AppointmentForm receives everything pre-translated.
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
        <StaticPage
            title={t("title")}
            intro={t("intro")}
            crumbs={[{ label: ts("bcHome"), href: "/" }, { label: t("title") }]}
            body={<AppointmentForm labels={labels} />}
        />
    );
}
