import { ArticleFeed } from "@/components/content/ArticleFeed";
import { FeedPager } from "@/components/content/FeedPager";
import { REALISATIONS_COLLECTION } from "@/constants/site";
import type { ListingPage } from "@/lib/articles/pagination";
import type { ListedArticle } from "@/lib/articles/parse";
import { listingPagePath } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

interface ProjectGridProps {
    /** Page `slice.page` of the FULL projects list (newest first), from `paginate`. */
    slice: ListingPage<ListedArticle>;
    locale: string;
    /** True when this view paginates the full list: render the FeedPager and mark the feed. */
    paginated: boolean;
}

// The projects card grid, shared by the listing route (page 1, app/[locale]/projects/page.tsx) and
// its pagination route (page N >= 2, app/[locale]/projects/page/[n]/page.tsx) — spec 02 §4/§6:
// both render the SAME cards in the SAME order (newest first), so the grid lives here once instead
// of being duplicated in the two route files (the engine's CollectionPages factory renders the
// same shape for the articles collection; this is the site-owned equivalent for realisations).
//
// `paginated` describes the VIEW, not the data: the listing route passes !category (no pager while
// the server-side ?categorie= filter narrows the list — the full list stays one click away), the
// pagination route always passes true. It drives both the FeedPager (shown when there is more than
// one page) and the feed marker on the card container (FeedPager reads the next page's cards from
// it — lib/feed-fragment.ts).
export async function ProjectGrid({ slice, locale, paginated }: ProjectGridProps) {
    const t = await getTranslations({ locale, namespace: REALISATIONS_COLLECTION.namespace });
    const tp = await getTranslations({ locale, namespace: "pagination" });

    if (slice.items.length === 0) return <p>{t("empty")}</p>;

    const path = (n: number) =>
        listingPagePath(REALISATIONS_COLLECTION.href, REALISATIONS_COLLECTION.pageHref, locale, n);

    return (
        <>
            <ArticleFeed
                items={slice.items}
                locale={locale}
                collection={REALISATIONS_COLLECTION.id}
                itemHref={REALISATIONS_COLLECTION.itemHref}
                feedItems={paginated}
            />
            {paginated && slice.total > 1 ? (
                <FeedPager
                    page={slice.page}
                    newerHref={slice.prev ? path(slice.prev) : null}
                    olderHref={slice.next ? path(slice.next) : null}
                    labels={{
                        nav: tp("nav"),
                        newer: tp("newer"),
                        more: tp("more"),
                        loading: tp("loading"),
                        status: tp("status", { page: slice.page, total: slice.total }),
                        announce: [
                            tp("added", { count: slice.items.length, page: slice.page, total: slice.total }),
                            slice.next ? "" : tp("end"),
                        ]
                            .filter(Boolean)
                            .join(" "),
                    }}
                />
            ) : null}
        </>
    );
}
