import { Button } from "@/components/ui";
import { useTranslations } from "next-intl";
import styles from "./Hero.module.css";

// Phase 3 C1 — home hero (spec 02 §9): thin oak rule above the H1, serif title, subtitle,
// dark-green pill CTA with arrow linking to the appointment. Styles live in the co-located
// Hero.module.css (decision C0, 2026-12-12); the engine styles/home/hero.css keeps its Axons
// selectors but is no longer used by this component. Server Component.
function ArrowRight() {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M4 12h16" />
            <path d="M13 5l7 7-7 7" />
        </svg>
    );
}

export function Hero() {
    const t = useTranslations("hero");
    return (
        <section className={styles.hero}>
            <div className={styles.copy}>
                <hr className={styles.rule} />
                <h1 className={styles.title}>{t("title")}</h1>
                <p className={styles.sub}>{t("subtitle")}</p>
                <div className={styles.cta}>
                    <Button variant="primary" size="lg" href="/appointment" iconRight={<ArrowRight />}>
                        {t("cta")}
                    </Button>
                </div>
            </div>
        </section>
    );
}
