"use client";
import { useTranslations } from "next-intl";
import styles from "./FeatureStrip.module.css";

// « Comment ça se passe » : four numbered steps (1 -> 4) describing the process.
// Scoped CSS module FeatureStrip.module.css (decision C0/C3); the engine
// styles/home/feature-strip.css is orphaned, left untouched. Numbers are rendered
// as text, no per-step icon: the numbered progression is the visual cue (icon set
// checked: star, bolt, heart, shield, clock, globe, palette, cookie, box, sparkles,
// check, rocket, link, code).
const STEPS = [1, 2, 3, 4] as const;

export function FeatureStrip() {
    const t = useTranslations("process");
    return (
        <section className={styles.section}>
            <h2 className={styles.heading}>{t("title")}</h2>
            <ol className={styles.list}>
                {STEPS.map((n) => (
                    <li key={n} className={styles.step}>
                        <span className={styles.num} aria-hidden="true">
                            {n}
                        </span>
                        <h3 className={styles.stepTitle}>{t(`step${n}Title`)}</h3>
                        <p className={styles.stepDesc}>{t(`step${n}Desc`)}</p>
                    </li>
                ))}
            </ol>
        </section>
    );
}
