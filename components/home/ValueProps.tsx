"use client";
import { Icon } from "@/components/ui";
import type { IconName } from "@/components/ui";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import styles from "./ValueProps.module.css";

// Phase 3 H3 — savoir-faire summary: three value props (Matières, Méthode, Proximité).
// Each tile: icon, title, two description lines, link to the /craft page (logical route
// key, localized by the typed SiteLink). Text lives in the "valueProps" namespace of
// messages/* (keys added in Phase 4). Visuals: ValueProps.module.css (decision C0/C3).

type ValueProp = {
    icon: IconName;
    title: string;
    lines: [string, string];
    link: string;
};

export function ValueProps() {
    const t = useTranslations("valueProps");
    const items: ValueProp[] = [
        {
            icon: "box",
            title: t("matieres.title"),
            lines: [t("matieres.line1"), t("matieres.line2")],
            link: t("matieres.link"),
        },
        {
            icon: "check",
            title: t("methode.title"),
            lines: [t("methode.line1"), t("methode.line2")],
            link: t("methode.link"),
        },
        {
            icon: "heart",
            title: t("proximite.title"),
            lines: [t("proximite.line1"), t("proximite.line2")],
            link: t("proximite.link"),
        },
    ];
    return (
        <section className={styles.section}>
            <ul className={styles.list}>
                {items.map((item) => (
                    <li key={item.title} className={styles.item}>
                        <Icon name={item.icon} size={28} className={styles.icon} />
                        <h3 className={styles.title}>{item.title}</h3>
                        {item.lines.map((line, i) => (
                            <p key={i} className={styles.line}>
                                {line}
                            </p>
                        ))}
                        <Link href="/craft" className={styles.link}>
                            {item.link}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
