// Projects listing (spec 02 §4): server-rendered grid of project cards, newest first, with a
// server-side category filter (`?categorie=<key>`). Site-owned rendering reusing engine parts
// (the engine `collectionListing` factory has no category filter — spec 02 §4 deviation note).
// The card grid itself is shared with the pagination route `/projects/page/[n]` (spec 02 §6) via
// components/realisations/ProjectGrid.tsx, so both views render the same cards in the same order.
// Next 16: `searchParams` is a Promise (node_modules/next/dist/docs → page.md).
import { StaticPage } from "@/components/content/StaticPage";
import { ProjectGrid } from "@/components/realisations/ProjectGrid";
import type { AppBreadcrumbItem } from "@/components/ui/types";
import { REALISATIONS_COLLECTION, collectionPageSize } from "@/constants/site";
import { getPathname } from "@/i18n/routing";
import { paginate } from "@/lib/articles/pagination";
import { getEntries } from "@/lib/articles/source";
import { SERVER_ENV } from "@/lib/env-server";
import { REALISATION_CATEGORIES } from "@/lib/realisations/extra";
import { filterByCategory, parseCategoryParam, sortNewestFirst } from "@/lib/realisations/listing";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: REALISATIONS_COLLECTION.namespace });
    return pageMetadata({ title: t("title"), description: t("intro"), href: "/projects", locale });
}

export default async function ProjectsListingPage({
    params,
    searchParams,
}: {
    params: Promise<{ locale: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const { locale } = await params;
    const query = await searchParams;
    const category = parseCategoryParam(query["categorie"]);

    if (!REALISATIONS_COLLECTION.enabled) notFound();

    const t = await getTranslations({ locale, namespace: REALISATIONS_COLLECTION.namespace });
    const ts = await getTranslations({ locale, namespace: "showcase" });

    // Newest first (Article.date is ISO YYYY-MM-DD: lexicographic = chronological); the category
    // filter narrows the list server-side (invalid/unknown values already fell back to "all").
    const all = sortNewestFirst(getEntries(REALISATIONS_COLLECTION.id, locale));
    const items = category ? filterByCategory(all, category) : all;
    // The listing route is page 1 of the FULL list (spec 02 §6: the filter applies here only).
    // The E2E override (COLLECTION_PAGE_SIZE) applies here too, exactly as in the engine factory
    // (CollectionPages.tsx): the listing and /projects/page/[n] must slice the SAME sequence.
    const slice = paginate(items, 1, SERVER_ENV.collectionPageSize ?? collectionPageSize(REALISATIONS_COLLECTION));
    if (!slice) notFound();

    // Category filter chips: plain <a> links (the full list stays reachable without JavaScript —
    // spec 02 §4 hard requirement). "Tous" = no param; the active chip is aria-current.
    const baseHref = getPathname({ locale, href: "/projects" });
    const chips: { key: string; label: string; href: string; active: boolean }[] = [
        { key: "all", label: t("categories.all"), href: baseHref, active: category === null },
        ...REALISATION_CATEGORIES.map((key) => ({
            key,
            label: t(`categories.${key}`),
            href: `${baseHref}?categorie=${key}`,
            active: category === key,
        })),
    ];

    const crumbs: AppBreadcrumbItem[] = [
        { label: ts("bcHome"), href: getPathname({ locale, href: "/" }) },
        { label: t("title") },
    ];

    return (
        <StaticPage
            title={t("title")}
            intro={t("intro")}
            crumbs={crumbs}
            body={
                <>
                    <nav className="chips" aria-label={t("categories.nav")}>
                        {chips.map(({ key, label, href, active }) => (
                            <a
                                key={key}
                                href={href}
                                className={active ? "chip chip--active" : "chip"}
                                aria-current={active ? "page" : undefined}
                            >
                                {label}
                            </a>
                        ))}
                    </nav>
                    <ProjectGrid slice={slice} locale={locale} paginated={!category} />
                </>
            }
        />
    );
}
