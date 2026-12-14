// GalleryLightbox (specs/02-pages.md → Réalisations): native <dialog> lightbox for the project
// detail gallery. jsdom does not implement HTMLDialogElement.showModal/close (the element itself
// exists, with the reflected `open` property and focus), so the stub below mirrors the browser:
// showModal opens, close()/Escape closes and fires the close event (which the component maps to
// onClose). Real React root in jsdom, same pattern as feed-pager.test.tsx.
import {
    GalleryLightbox,
    type GalleryLightboxLabels,
    type GalleryImage,
} from "@/components/realisations/GalleryLightbox";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// jsdom <dialog> stub: showModal() opens (open=true, focusable), close() closes and fires the
// native close event; Escape on an open dialog closes it, like the browser.
beforeAll(() => {
    const proto = window.HTMLDialogElement.prototype;
    proto.showModal = function (this: HTMLDialogElement) {
        this.open = true;
        this.focus();
    };
    proto.close = function (this: HTMLDialogElement) {
        if (!this.open) return;
        this.open = false;
        this.dispatchEvent(new Event("close"));
    };
    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        const open = document.querySelector("dialog[open]");
        if (open instanceof window.HTMLDialogElement) open.close();
    });
});

const IMAGES: readonly GalleryImage[] = [
    { src: "/img/one.jpg", alt: "Première" },
    { src: "/img/two.jpg", alt: "Seconde" },
    { src: "/img/three.jpg", alt: "Troisième" },
];

const LABELS: GalleryLightboxLabels = {
    previous: "Image précédente",
    next: "Image suivante",
    close: "Fermer",
    counter: "{current} / {total}",
};

let root: Root | null = null;
let container: HTMLDivElement;

function render() {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root!.render(<GalleryLightbox images={IMAGES} labels={LABELS} />));
}

// NOTE: the component's classes come from a CSS module, which Vitest does not resolve (css:false
// by default), so queries are structural: the dialog holds exactly one img (the stage), one
// [aria-live] paragraph (the counter) and three labelled buttons.
const thumbs = () => [...container.querySelectorAll<HTMLButtonElement>("button[aria-haspopup='dialog']")];
const dialog = () => container.querySelector<HTMLDialogElement>("dialog");
const stage = () => dialog()?.querySelector("img");
const counter = () => dialog()?.querySelector("p[aria-live='polite']");
const control = (label: string) => dialog()?.querySelector<HTMLButtonElement>(`button[aria-label='${label}']`);

async function click(el: Element) {
    await act(async () => {
        el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
    });
}

async function key(keyName: string) {
    await act(async () => {
        (dialog() ?? document).dispatchEvent(
            new KeyboardEvent("keydown", { key: keyName, bubbles: true, cancelable: true }),
        );
    });
}

afterEach(() => {
    act(() => root?.unmount());
    root = null;
    container?.remove();
});

describe("GalleryLightbox — thumbnails", () => {
    it("renders one button per image, all with aria-haspopup=dialog and the lazy image", () => {
        render();
        const buttons = thumbs();
        expect(buttons).toHaveLength(IMAGES.length);
        buttons.forEach((button, index) => {
            expect(button).toHaveAttribute("aria-haspopup", "dialog");
            expect(button).toHaveAttribute("type", "button");
            const img = button.querySelector("img");
            expect(img).toHaveAttribute("src", IMAGES[index].src);
            expect(img).toHaveAttribute("alt", IMAGES[index].alt);
            expect(img).toHaveAttribute("loading", "lazy");
        });
    });
});

describe("GalleryLightbox — opening", () => {
    it("clicking a thumbnail opens the modal dialog on that image", async () => {
        render();
        expect(dialog()).toBeNull();

        await click(thumbs()[1]);

        const dlg = dialog();
        expect(dlg).not.toBeNull();
        expect(dlg!.open).toBe(true);
        expect(stage()).not.toBeNull();
        expect(stage()).toHaveAttribute("src", IMAGES[1].src);
        expect(stage()).toHaveAttribute("alt", IMAGES[1].alt);
        // The dialog labels itself with the stage image.
        expect(dlg!.getAttribute("aria-labelledby")).toBe(stage()!.id);
        expect(stage()!.id).toBeTruthy();
    });

    it("the dialog is focusable (tabIndex=-1) and receives focus when opened", async () => {
        render();
        await click(thumbs()[0]);
        expect(document.activeElement).toBe(dialog());
    });
});

describe("GalleryLightbox — navigation", () => {
    it.each([
        ["ArrowRight", 1],
        ["ArrowDown", 1],
        ["ArrowLeft", -1],
        ["ArrowUp", -1],
    ] as const)("%s moves by %+d and wraps around", async (keyName, delta) => {
        render();
        await click(thumbs()[0]);

        // First move: index 0 → 1 (forward) or 0 → 2 (backward, wrap).
        await key(keyName);
        expect(stage()).toHaveAttribute("src", IMAGES[(0 + delta + IMAGES.length) % IMAGES.length].src);
        expect(counter()?.textContent).toBe(`${((0 + delta + IMAGES.length) % IMAGES.length) + 1} / ${IMAGES.length}`);

        // Wrap: one more move in the same direction goes past the ends.
        await key(keyName);
        const expected = (0 + 2 * delta + IMAGES.length * 2) % IMAGES.length;
        expect(stage()).toHaveAttribute("src", IMAGES[expected].src);
        expect(counter()?.textContent).toBe(`${expected + 1} / ${IMAGES.length}`);
    });

    it("the counter buttons navigate the same way as the keys", async () => {
        render();
        await click(thumbs()[0]);

        await click(control(LABELS.next)!);
        expect(stage()).toHaveAttribute("src", IMAGES[1].src);
        expect(counter()?.textContent).toBe("2 / 3");

        await click(control(LABELS.previous)!);
        expect(stage()).toHaveAttribute("src", IMAGES[0].src);
        expect(counter()?.textContent).toBe("1 / 3");
    });

    it("the arrow keys are prevented (no scroll)", async () => {
        render();
        await click(thumbs()[0]);
        let prevented = false;
        const guard = (e: Event) => {
            prevented = e.defaultPrevented;
        };
        window.addEventListener("keydown", guard);
        await act(async () => {
            dialog()!.dispatchEvent(
                new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }),
            );
        });
        window.removeEventListener("keydown", guard);
        expect(prevented).toBe(true);
    });
});

describe("GalleryLightbox — counter interpolation", () => {
    it("interpolates {current} and {total} in the counter template", async () => {
        render();
        await click(thumbs()[0]);
        expect(counter()?.textContent).toBe("1 / 3");

        await click(control(LABELS.next)!);
        expect(counter()?.textContent).toBe("2 / 3");

        await click(control(LABELS.next)!);
        expect(counter()?.textContent).toBe("3 / 3");

        // Wrapping back to the first image restarts the counter.
        await click(control(LABELS.next)!);
        expect(counter()?.textContent).toBe("1 / 3");
    });
});

describe("GalleryLightbox — closing", () => {
    it("Escape closes the dialog and returns focus to the originating thumbnail", async () => {
        render();
        await click(thumbs()[2]);
        expect(dialog()!.open).toBe(true);

        await key("Escape");

        expect(dialog()).toBeNull();
        expect(document.activeElement).toBe(thumbs()[2]);
    });

    it("the close button closes the dialog and returns focus to the originating thumbnail", async () => {
        render();
        await click(thumbs()[0]);

        await click(control(LABELS.close)!);

        expect(dialog()).toBeNull();
        expect(document.activeElement).toBe(thumbs()[0]);
    });

    it("a click on the backdrop (the dialog panel itself) closes the dialog", async () => {
        render();
        await click(thumbs()[1]);

        await click(dialog()!);

        expect(dialog()).toBeNull();
    });

    it("an arrow key arriving after a close is ignored (defensive null guard in go)", async () => {
        render();
        await click(thumbs()[0]);
        await act(async () => {
            // Close via the backdrop, then send an arrow while the dialog is still in the DOM
            // (the commit is pending): go()'s functional updater must then see value === null.
            dialog()!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }));
            dialog()!.dispatchEvent(
                new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }),
            );
        });
        expect(dialog()).toBeNull();
    });

    it("a click on the dialog content does NOT close the dialog", async () => {
        render();
        await click(thumbs()[0]);

        await click(stage()!);
        expect(dialog()).not.toBeNull();
        expect(dialog()!.open).toBe(true);
    });
});

describe("GalleryLightbox — a11y wiring", () => {
    it("the counter is a polite live region", async () => {
        render();
        await click(thumbs()[0]);
        const live = counter();
        expect(live).not.toBeNull();
        expect(live).toHaveAttribute("aria-live", "polite");
    });

    it("after closing and reopening from another thumbnail, focus follows the new trigger", async () => {
        render();
        await click(thumbs()[0]);
        await key("Escape");
        expect(document.activeElement).toBe(thumbs()[0]);

        await click(thumbs()[2]);
        expect(dialog()!.open).toBe(true);
        expect(stage()).toHaveAttribute("src", IMAGES[2].src);

        await key("Escape");
        expect(document.activeElement).toBe(thumbs()[2]);
        expect(dialog()).toBeNull();
    });
});
