import { LegalSections } from "@/components/content/LegalSections";
import { StaticPage } from "@/components/content/StaticPage";
import type { LegalSection } from "@/lib/legal-sections";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "pages.craft" });
    // description = intro (same pattern as the legal / privacy pages).
    return pageMetadata({
        title: t("title"),
        description: t("intro").slice(0, 150),
        href: "/craft",
        locale,
    });
}

export default async function CraftPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "pages.craft" });
    const ts = await getTranslations({ locale, namespace: "showcase" });
    // Internal, controlled JSON (t.raw); the LegalSection shape (heading + paragraph/list strings) fits.
    const sections = t.raw("sections") as LegalSection[];
    return (
        <StaticPage
            title={t("title")}
            intro={t("intro")}
            crumbs={[{ label: ts("bcHome"), href: "/" }, { label: t("title") }]}
            body={<LegalSections sections={sections} />}
        />
    );
}
