// Projects detail (site-owned, specs/02-pages.md §5): the engine `collectionEntry` factory does not
// render the gallery, the metadata block, the prev/next links or the end CTA, so this route reuses the
// engine parts (StaticPage, ArticleBody, EntryComments, articleMetadata/articleJsonLd) in site-owned
// rendering. Unknown slug → notFound() (engine 404). No generateStaticParams: `[locale]`-nested routes
// render on demand (engine comment in components/content/CollectionPages.tsx).
//
// Message keys owned by phase 4 (specs/03-contenus.md §5): `pages.projects.{title,detail.*}` plus the
// lightbox labels `pages.projects.gallery.{previous,next,close,counter}` (the latter are NOT in the
// spec yet — documented for the copy phase). The CTA label reuses `hero.cta` (specs/03 §3), also phase 4.
import { ArticleBody } from "@/components/content/ArticleBody";
import { EntryComments } from "@/components/content/EntryComments";
import { StaticPage } from "@/components/content/StaticPage";
import { GalleryLightbox } from "@/components/realisations/GalleryLightbox";
import { Button } from "@/components/ui";
import { COMMENTS, REALISATIONS_COLLECTION, SITE_NAME, collectionComments, collectionRules } from "@/constants/site";
import { getPathname } from "@/i18n/routing";
import { collectionToday, getEntries, getEntry } from "@/lib/articles/source";
import { entryStatus } from "@/lib/articles/status";
import { disqusThreadConfig } from "@/lib/comments";
import { narrowRealisationExtra } from "@/lib/realisations/extra";
import { sortNewestFirst } from "@/lib/realisations/listing";
import { articleJsonLd, articleMetadata, entryPath, entryUrl } from "@/lib/seo";
import { getFormatter, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

type EntryParams = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: EntryParams }) {
    const { locale, slug } = await params;
    const entry = REALISATIONS_COLLECTION.enabled ? getEntry(REALISATIONS_COLLECTION.id, locale, slug) : undefined;
    if (!entry) notFound();
    return articleMetadata(entry, locale, REALISATIONS_COLLECTION.itemHref);
}

export default async function Page({ params }: { params: EntryParams }) {
    const { locale, slug } = await params;
    const entry = REALISATIONS_COLLECTION.enabled ? getEntry(REALISATIONS_COLLECTION.id, locale, slug) : undefined;
    if (!entry) notFound();
    const article = entry.translations[locale];
    // Site-owned front-matter fields, narrowed fail-fast at build time (lib/realisations/extra.ts).
    const extra = narrowRealisationExtra(article);
    const itemHref = REALISATIONS_COLLECTION.itemHref;

    const t = await getTranslations({ locale, namespace: REALISATIONS_COLLECTION.namespace });
    const heroT = await getTranslations({ locale, namespace: "hero" });
    const ts = await getTranslations({ locale, namespace: "showcase" });
    const format = await getFormatter({ locale });
    // Month + year only (specs/02 §5): the engine factory formats the full date, this page trims it.
    const published = format.dateTime(new Date(`${article.date}T00:00:00Z`), {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });

    // Comments: the engine gate (non-archived entry of a collection that has them), one thread per
    // translation, keyed by collection/entry id/locale, not by URL (docs/articles.md → Comments).
    const status = entryStatus(article, collectionRules(REALISATIONS_COLLECTION), await collectionToday(locale));
    const comments =
        COMMENTS && collectionComments(REALISATIONS_COLLECTION) && !status.isArchived
            ? {
                  shortname: COMMENTS.shortname,
                  config: disqusThreadConfig({
                      collection: REALISATIONS_COLLECTION.id,
                      entryId: entry.id,
                      locale,
                      url: entryUrl(itemHref, locale, article.slug),
                      title: article.title,
                  }),
              }
            : null;

    // Prev/next from the FULL sorted list (newest first), like the spec: prev = newer, next = older.
    // Each link uses its OWN translation's locale (the engine ArticleTeaser pattern), so the href is
    // correct even when a fallback translation serves this route.
    const all = sortNewestFirst(getEntries(REALISATIONS_COLLECTION.id, locale));
    const index = all.findIndex((item) => item.article.slug === slug);
    const prev = index > 0 ? all[index - 1] : null;
    const next = index >= 0 && index < all.length - 1 ? all[index + 1] : null;

    // Gallery alts: the site front matter `galleryAlts` (unvalidated pass-through, filtered defensively);
    // fallback = the article title, because GalleryLightbox uses each <img> alt as the thumbnail
    // button's accessible name (an empty alt would fail axe `button-name`).
    const rawAlts = article.extra?.["galleryAlts"];
    const alts = Array.isArray(rawAlts) ? rawAlts.filter((alt): alt is string => typeof alt === "string") : [];
    const images = extra.gallery.map((src, position) => ({ src, alt: alts[position] ?? article.title }));

    // Cover alt: the site front matter `imageAlt` when present, else decorative (engine cover pattern:
    // the title sits right next to it).
    const coverAlt = typeof article.extra?.["imageAlt"] === "string" ? article.extra["imageAlt"] : "";

    const jsonLd = articleJsonLd(entry, locale, SITE_NAME, {
        itemHref,
        schemaType: REALISATIONS_COLLECTION.schemaType,
    });

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
            <StaticPage
                title={article.title}
                intro={article.description}
                crumbs={[
                    { label: ts("bcHome"), href: getPathname({ locale, href: "/" }) },
                    { label: t("title"), href: getPathname({ locale, href: "/projects" }) },
                    { label: article.title },
                ]}
                body={
                    <>
                        <article className="article">
                            {/* Metadata block (specs/02 §5): category, month + year, city, wood, duration.
                                New stable class `realisation-meta` for the CSS lot (styles/** is engine-owned). */}
                            <dl className="realisation-meta">
                                <dt>{t("detail.category")}</dt>
                                <dd>{t(`categories.${extra.category}`)}</dd>
                                <dt>{t("detail.date")}</dt>
                                <dd>{published}</dd>
                                <dt>{t("detail.city")}</dt>
                                <dd>{extra.city}</dd>
                                <dt>{t("detail.wood")}</dt>
                                <dd>{extra.wood}</dd>
                                <dt>{t("detail.duration")}</dt>
                                <dd>{extra.duration}</dd>
                            </dl>
                            {article.image ? (
                                // eslint-disable-next-line @next/next/no-img-element -- static public asset of unknown size
                                <img src={article.image} alt={coverAlt} className="article__cover" />
                            ) : null}
                            {/* Site-owned client lightbox: thumbnails + native <dialog>, keyboard + Escape. */}
                            <GalleryLightbox
                                images={images}
                                labels={{
                                    previous: t("gallery.previous"),
                                    next: t("gallery.next"),
                                    close: t("gallery.close"),
                                    counter: t.raw("gallery.counter"),
                                }}
                            />
                            <ArticleBody markdown={article.body} />
                        </article>
                        {/* Prev/next project links (single unnamed <nav>: the links carry the labels). */}
                        {prev || next ? (
                            <nav className="realisation-nav">
                                {prev ? (
                                    <a href={entryPath(itemHref, prev.article.locale, prev.article.slug)}>
                                        {t("detail.prev")}
                                    </a>
                                ) : null}
                                {next ? (
                                    <a href={entryPath(itemHref, next.article.locale, next.article.slug)}>
                                        {t("detail.next")}
                                    </a>
                                ) : null}
                            </nav>
                        ) : null}
                        {/* End CTA (specs/02 §5): « Un projet similaire ? » + « Prendre rendez-vous ». */}
                        <section className="realisation-cta">
                            <h2>{t("detail.similar")}</h2>
                            <Button href="/appointment">{heroT("cta")}</Button>
                        </section>
                        {comments ? <EntryComments shortname={comments.shortname} config={comments.config} /> : null}
                    </>
                }
            />
        </>
    );
}
