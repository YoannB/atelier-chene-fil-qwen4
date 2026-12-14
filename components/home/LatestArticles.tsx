import { Section } from "@/components/ui";
import { collectionRules, getCollection } from "@/constants/site";
import { Link as SiteLink } from "@/i18n/routing";
import { getEntries } from "@/lib/articles/source";
import { pickLatest } from "@/lib/articles/status";
import { entryPath, type EntryHref, type LogicalHref } from "@/lib/seo";
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import styles from "./LatestArticles.module.css";

const LATEST_COUNT = 6;

// Server Component: the 6 most recent entries of the `realisations` collection in `locale`, as the
// home cards of the mockup (mockups/home.png → "Réalisations"): cover photo at the top of each
// card (front-matter `image`, phase E of the current phase), serif title + month and year below,
// no category chips, no description, each card linking to the project page. Title and view-all
// come from the collection namespace (pages.projects.latest / pages.projects.viewAll, added in
// phase 4). Renders nothing when the collection is disabled or has no entry. Styles live in the
// co-located LatestArticles.module.css (phase C2, decision C0). The cover is a plain <img> like
// ArticleTeaser's thumb (static public asset of unknown size, decorative alt="", lazy): the whole
// card is one link, the title heading below carries the text. Card links use next/link with the
// RESOLVED entry path (entryPath, like ArticleTeaser): the typed SiteLink only accepts logical
// keys, not slugs.
export async function LatestArticles({ locale, collection = "realisations" }: { locale: string; collection?: string }) {
    const config = getCollection(collection);
    if (!config.enabled) return null;
    const { items } = pickLatest(getEntries(config.id, locale), collectionRules(config), LATEST_COUNT);
    if (!items.length) return null;
    const [t, format] = await Promise.all([
        getTranslations({ locale, namespace: config.namespace }),
        getFormatter({ locale }),
    ]);
    return (
        <Section id={`latest-${config.id}`} title={t("latest")} className={styles.section}>
            <ul className={styles.list}>
                {items.map(({ article }) => (
                    <li key={article.id}>
                        <Link
                            href={entryPath(config.itemHref as EntryHref, article.locale, article.slug)}
                            className={styles.card}
                        >
                            {article.image ? (
                                // eslint-disable-next-line @next/next/no-img-element -- static public asset of unknown size
                                <img src={article.image} alt="" className={styles.cover} loading="lazy" />
                            ) : null}
                            <div className={styles.body}>
                                <h3 className={styles.title}>{article.title}</h3>
                                <time className={styles.date} dateTime={article.date}>
                                    {format.dateTime(new Date(`${article.date}T00:00:00Z`), {
                                        month: "long",
                                        year: "numeric",
                                        timeZone: "UTC",
                                    })}
                                </time>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>
            <SiteLink href={config.href as LogicalHref} className={styles.all}>
                {t("viewAll")} {"->"}
            </SiteLink>
        </Section>
    );
}
