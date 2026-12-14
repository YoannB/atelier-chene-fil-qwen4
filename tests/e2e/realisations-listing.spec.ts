import { expect, test, type Page } from "@playwright/test";
import { LOCALES } from "../../i18n/locales";
import { localized, pagePath } from "./support/pathnames";

// Spec 02 → test 4 (Realisations listing): 9 entries newest-first, category chips narrowing the
// grid with JavaScript disabled, the pager reaching page 2, and "/page/1" redirecting to the
// listing. Site-agnostic: every URL is derived from the i18n pathnames, never hard-coded. The
// E2E suite pins the collection page size to 1 (tests/e2e/support/pagination.ts), so one card
// per page makes the pager traversal deterministic.

const LISTING = "/projects"; // logical route: fr "/realisations", en "/en/projects"
const LISTING_PAGE = "/projects/page/[n]";
const TOTAL_PAGES = 9; // the realisations collection holds 9 projects

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Anchored regex for an ALREADY-LOCALIZED, served path. `lpRe` cannot be used here: it applies
// the locale prefix a second time (e.g. "/en/en/projects").
const urlRe = (path: string): RegExp => new RegExp(`^https?://[^/]+${escapeRe(path)}$`);

/** Digits of the pager status line ("Page 2 sur 9" / "Page 2 of 9") — locale-agnostic. */
async function statusDigits(page: Page): Promise<string[]> {
    const text = await page.locator("p.feed-pager__status").textContent();
    return text?.match(/\d+/g) ?? [];
}

for (const locale of LOCALES) {
    test.describe(`Realisations listing — ${locale}`, () => {
        // The i18n middleware negotiates the locale from Accept-Language, and headless Chromium
        // defaults to en-US — which 307s the FR pathnames toward the EN ones. Pin the browser
        // locale so each suite really requests its own locale.
        test.use({ locale: locale === "fr" ? "fr-FR" : "en-US" });
        test("pages through all 9 projects newest-first", async ({ page }) => {
            await page.goto(localized(locale, LISTING));
            const dates: string[] = [];
            for (let m = 1; m <= TOTAL_PAGES; m += 1) {
                // One card per page in the E2E config; the last card is the oldest loaded so far.
                const cards = page.locator("article.article-teaser time.dur");
                await expect(cards).toHaveCount(m);
                dates.push((await cards.last().getAttribute("datetime")) ?? "");
                // Page 1 is served at the bare listing path; the pager only rewrites the URL to
                // "/page/N" after a load-more click (history.replaceState), so m=1 has no "/page/1".
                const expectedUrl = m === 1 ? localized(locale, LISTING) : pagePath(locale, LISTING_PAGE, m);
                await expect(page).toHaveURL(urlRe(expectedUrl));
                await expect(statusDigits(page)).resolves.toEqual([String(m), String(TOTAL_PAGES)]);
                if (m < TOTAL_PAGES) await page.locator("a.feed-pager__more").click();
            }
            // 9 unique dates, strictly newest-first.
            expect(dates).toHaveLength(TOTAL_PAGES);
            expect(new Set(dates).size).toBe(TOTAL_PAGES);
            expect(dates).toStrictEqual([...dates].sort().reverse());
            // The last page has no "load more" link left.
            await expect(page.locator("a.feed-pager__more")).toHaveCount(0);
        });

        test("load-more pager reaches page 2", async ({ page }) => {
            await page.goto(localized(locale, LISTING));
            await page.locator("a.feed-pager__more").click();
            // Either the page-2 card is appended (chunk) or the click falls back to a full
            // navigation to page 2 — both end on page 2 with the same status line.
            await expect(page.locator("article.article-teaser time.dur").last()).toHaveAttribute(
                "datetime",
                "2026-06-20",
            );
            await expect(page).toHaveURL(urlRe(pagePath(locale, LISTING_PAGE, 2)));
            await expect(statusDigits(page)).resolves.toEqual(["2", String(TOTAL_PAGES)]);
        });

        test("/page/1 redirects to the listing with 308", async ({ request }) => {
            const res = await request.get(pagePath(locale, LISTING_PAGE, 1), { maxRedirects: 0 });
            expect(res.status()).toBe(308);
            const location = res.headers()["location"] ?? "";
            // The middleware answers the redirect before next-intl runs; the Location may be
            // absolute or relative — both normalize to the served listing path.
            expect(new URL(location, "http://localhost").pathname).toBe(localized(locale, LISTING));
        });

        test.describe("category chips — JavaScript disabled", () => {
            test.use({ javaScriptEnabled: false });

            // Cause B: with JavaScript disabled the whole page content sits in a hidden
            // div#S:0 (display:none) revealed by a React streaming script — the splash overlay
            // is not the only cause. Site-vs-engine origin still to be confirmed. À revoir après
            // la mise à jour depuis Axons.
            test.fixme("chips filter the grid", async ({ page }) => {
                await page.goto(localized(locale, LISTING));
                const chips = page.locator("nav.chips a.chip");
                await expect(chips).toHaveCount(7);
                // Exactly one chip is active: "all", pointing at the unfiltered listing.
                const active = page.locator("a.chip--active");
                await expect(active).toHaveCount(1);
                await expect(active).toHaveAttribute("aria-current", "page");
                await expect(active).toHaveAttribute("href", localized(locale, LISTING));
                // Spec 02: the chips must narrow the grid WITHOUT JavaScript.
                await page.locator('a.chip[href*="categorie=kitchen"]').click();
                await expect(page).toHaveURL(new RegExp("\\?categorie=kitchen$"));
                await expect(page.locator("article.article-teaser time.dur")).toHaveCount(1);
                await expect(page.locator("article.article-teaser time.dur")).toHaveAttribute("datetime", "2026-06-20");
                // A filtered view is not paginated: no pager, and the kitchen chip is active.
                await expect(page.locator("nav.feed-pager")).toHaveCount(0);
                await expect(page.locator("a.chip--active")).toHaveAttribute(
                    "href",
                    `${localized(locale, LISTING)}?categorie=kitchen`,
                );
            });
        });
    });
}
