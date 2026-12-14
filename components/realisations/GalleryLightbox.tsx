"use client";
import styles from "./GalleryLightbox.module.css";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

export interface GalleryImage {
    src: string;
    alt: string;
}

export interface GalleryLightboxLabels {
    /** Accessible name of the previous-image button. */
    previous: string;
    /** Accessible name of the next-image button. */
    next: string;
    /** Accessible name of the close button. */
    close: string;
    /** Template holding the {current} and {total} placeholders: the page MUST pass t.raw("counter"), not t(). */
    counter: string;
}

export interface GalleryLightboxProps {
    /** The gallery images, in display order (3 to 6, guaranteed by lib/realisations/extra.ts). */
    images: readonly GalleryImage[];
    /** Already translated by the server component (the client-messages guard forbids useTranslations here). */
    labels: GalleryLightboxLabels;
}

// Native <dialog> lightbox for the project detail gallery (specs/02-pages.md → Réalisations).
// The dialog is modal: the page behind is inert, the browser traps the focus, Escape closes it
// natively (close event → onClose). Arrows navigate (Left/Up previous, Right/Down next).
//
// Focus returns to the thumbnail that opened the lightbox through the [current] effect, NOT through
// onClose: while the dialog is open its content lives in the top layer and the trigger is inert, so
// focusing it from the close handler would be swallowed. The effect runs after the dialog unmounts
// (current === null) and the trigger is interactive again.
export function GalleryLightbox({ images, labels }: GalleryLightboxProps) {
    const [current, setCurrent] = useState<number | null>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);
    // The thumbnail that opened the lightbox: the focus goes back to it once closed.
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const imageId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (current === null) {
            triggerRef.current?.focus();
            return;
        }
        if (dialog && !dialog.open) {
            dialog.showModal();
            // Focus the panel itself (tabIndex=-1): the arrows then bubble from anywhere inside.
            dialog.focus();
        }
    }, [current]);

    const go = (delta: number) => {
        setCurrent((value) => (value === null ? value : (value + delta + images.length) % images.length));
    };

    const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            go(-1);
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            go(1);
        }
    };

    // A click whose target IS the dialog panel is a click on the backdrop (the content clicks bubble
    // up with a different target and are ignored).
    const onBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
        if (e.target === e.currentTarget) setCurrent(null);
    };

    return (
        <div className={styles.grid}>
            {images.map((image, index) => (
                <button
                    key={image.src}
                    type="button"
                    aria-haspopup="dialog"
                    className={styles.thumb}
                    onClick={(e) => {
                        triggerRef.current = e.currentTarget;
                        setCurrent(index);
                    }}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element -- static public asset of unknown size */}
                    <img src={image.src} alt={image.alt} loading="lazy" />
                </button>
            ))}
            {current !== null ? (
                <dialog
                    ref={dialogRef}
                    className={styles.dialog}
                    tabIndex={-1}
                    aria-labelledby={imageId}
                    onClose={() => setCurrent(null)}
                    onKeyDown={onKeyDown}
                    onClick={onBackdropClick}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element -- static public asset of unknown size; the stage needs natural sizing */}
                    <img id={imageId} src={images[current].src} alt={images[current].alt} className={styles.stage} />
                    <div className={styles.bar}>
                        <button
                            type="button"
                            className={styles.control}
                            aria-label={labels.previous}
                            onClick={() => go(-1)}
                        >
                            ←
                        </button>
                        <p className={styles.counter} aria-live="polite">
                            {labels.counter
                                .replaceAll("{current}", String(current + 1))
                                .replaceAll("{total}", String(images.length))}
                        </p>
                        <button type="button" className={styles.control} aria-label={labels.next} onClick={() => go(1)}>
                            →
                        </button>
                        <button
                            type="button"
                            className={styles.control}
                            aria-label={labels.close}
                            onClick={() => setCurrent(null)}
                        >
                            ×
                        </button>
                    </div>
                </dialog>
            ) : null}
        </div>
    );
}
