// Page N >= 2 of the projects listing (spec 02 §6): the same cards, in the same order (newest
// first) as page 1, path-based (/projects/page/[n]). The middleware 308s "/page/1" to the listing
// (lib/articles/pagination.ts → firstPageRedirect), so only N >= 2 reaches this route. A
// non-canonical number ("0", "02", "-1", "abc") or a page past the last one hits notFound(): a
// SOFT 404 (HTTP 200 + noindex), like every notFound() under [locale]. No ?categorie= here: the
// category filter lives on the listing route only (spec 02 §4/§6) — a param on this route is
// simply ignored, never an error. Site-owned mirror of the engine factory
// collectionListingPage("realisations") (components/content/CollectionPages.tsx); the card grid is
// shared with page 1 via components/realisations/ProjectGrid.tsx. Next 16: `params` is a Promise.
import { StaticPage } from "@/components/content/StaticPage";
import { ProjectGrid } from "@/components/realisations/ProjectGrid";
import type { AppBreadcrumbItem } from "@/components/ui/types";
import { REALISATIONS_COLLECTION, collectionPageSize } from "@/constants/site";
import { getPathname } from "@/i18n/routing";
import { paginate, parsePageParam } from "@/lib/articles/pagination";
import { getEntries } from "@/lib/articles/source";
import { SERVER_ENV } from "@/lib/env-server";
import { sortNewestFirst } from "@/lib/realisations/listing";
import { listingPageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

type PageParams = Promise<{ locale: string; n: string }>;

// Page N of the FULL projects list, newest first — the same sequence page 1 slices (the listing
// route sorts identically, so both views agree on `total` and the pager links never drift).
// COLLECTION_PAGE_SIZE (tests only) wins, exactly as in the engine factory.
function realisationSlice(locale: string, page: number) {
    const items = sortNewestFirst(getEntries(REALISATIONS_COLLECTION.id, locale));
    return paginate(items, page, SERVER_ENV.collectionPageSize ?? collectionPageSize(REALISATIONS_COLLECTION));
}

async function pageOf(params: PageParams) {
    const { locale, n } = await params;
    const page = parsePageParam(n);
    if (page === null) notFound();
    return { locale, page };
}

export async function generateMetadata({ params }: { params: PageParams }) {
    const { locale, page } = await pageOf(params);
    if (!REALISATIONS_COLLECTION.enabled) notFound();
    const slice = realisationSlice(locale, page);
    if (!slice) notFound();
    const t = await getTranslations({ locale, namespace: REALISATIONS_COLLECTION.namespace });
    const tp = await getTranslations({ locale, namespace: "pagination" });
    return listingPageMetadata({
        title: tp("pageTitle", { title: t("title"), page }),
        listingTitle: t("title"),
        description: tp("pageDescription", { intro: t("intro"), page, total: slice.total }),
        href: REALISATIONS_COLLECTION.href,
        pageHref: REALISATIONS_COLLECTION.pageHref,
        page,
        locale,
    });
}

export default async function ProjectsListingPageN({ params }: { params: PageParams }) {
    const { locale, page } = await pageOf(params);
    if (!REALISATIONS_COLLECTION.enabled) notFound();
    const slice = realisationSlice(locale, page);
    if (!slice) notFound();
    const t = await getTranslations({ locale, namespace: REALISATIONS_COLLECTION.namespace });
    const ts = await getTranslations({ locale, namespace: "showcase" });
    const tp = await getTranslations({ locale, namespace: "pagination" });
    const crumbs: AppBreadcrumbItem[] = [
        { label: ts("bcHome"), href: getPathname({ locale, href: "/" }) },
        { label: t("title"), href: getPathname({ locale, href: REALISATIONS_COLLECTION.href }) },
        { label: tp("status", { page: slice.page, total: slice.total }) },
    ];
    return (
        <StaticPage
            title={tp("pageTitle", { title: t("title"), page })}
            intro={t("intro")}
            crumbs={crumbs}
            body={<ProjectGrid slice={slice} locale={locale} paginated />}
        />
    );
}
