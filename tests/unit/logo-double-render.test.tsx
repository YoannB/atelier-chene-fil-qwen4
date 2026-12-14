import { Logo } from "@/components/ui/Logo";
import { SITE_NAME } from "@/constants/site";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

// Double-render contract of components/ui/Logo.tsx (specs/01-identite.md §2, test 2 of the logo
// contract): the splash, the header and a loader may show the logo AT THE SAME TIME. Every SVG id
// must come from useId (never a literal id) so no two instances collide, each instance carries the
// site's accessible name, and each instance stays ONE top-level node so app-splash.test.tsx's
// positional children assumption (#app-splash > svg first) keeps holding.
//
// Same rendering pattern as the engine unit tests (site-identity.test.tsx, app-splash.test.tsx):
// renderToStaticMarkup + jsdom. Both instances are rendered in ONE tree (one renderToStaticMarkup
// call), exactly like app/layout.tsx where the splash and the header coexist in the same document.

const idsOf = (root: Element) => Array.from(root.querySelectorAll("[id]"), (el) => el.id);

const renderBoth = () => {
    // Header context (size 36) + splash context (size 120, .splash-logo — the AppSplash contract).
    const html = renderToStaticMarkup(
        <>
            <Logo size={36} />
            <Logo size={120} className="splash-logo" />
        </>,
    );
    const host = document.createElement("div");
    host.innerHTML = html;
    return Array.from(host.children);
};

describe("Logo — double render (header + splash at once)", () => {
    it("names every instance after the site: role=img, aria-label=SITE_NAME", () => {
        const [header, splash] = renderBoth();
        for (const logo of [header, splash]) {
            expect(logo.getAttribute("role")).toBe("img");
            // getAttribute returns the UNESCAPED value: "&" in SITE_NAME round-trips exactly.
            expect(logo.getAttribute("aria-label")).toBe(SITE_NAME);
        }
    });

    it("keeps every useId-generated id unique across the two instances", () => {
        const [header, splash] = renderBoth();
        const ids = [...idsOf(header), ...idsOf(splash)];
        // Sanity: each instance contributes at least its gradient id (useId actually ran).
        expect(idsOf(header).length).toBeGreaterThan(0);
        expect(idsOf(splash).length).toBeGreaterThan(0);
        // Core anti-collision guarantee: no id appears twice in the document.
        expect(new Set(ids).size).toBe(ids.length);
        // Each url(#…) reference resolves inside its OWN instance (a duplicated id would make the
        // hidden splash's gradient win for both logos).
        for (const logo of [header, splash]) {
            const own = new Set(idsOf(logo));
            for (const [, ref] of logo.outerHTML.matchAll(/url\(#([^)]+)\)/g)) {
                expect(own.has(ref)).toBe(true);
            }
        }
    });

    it("renders each instance as a single svg root with the logo__* structure", () => {
        const host = document.createElement("div");
        host.innerHTML = renderToStaticMarkup(
            <>
                <Logo size={36} />
                <Logo size={120} className="splash-logo" />
            </>,
        );
        // app-splash.test.tsx reads #app-splash's children positionally: one top-level node per
        // instance, nothing wrapped around it.
        expect(host.children).toHaveLength(2);
        const [header, splash] = Array.from(host.children);
        for (const logo of [header, splash]) {
            expect(logo.tagName.toLowerCase()).toBe("svg");
            expect(logo.classList.contains("logo")).toBe(true);
            // The engine stylesheet (styles/ui/logo.css) animates these classes; the drawing keeps
            // them (spec 01 §2).
            expect(logo.querySelectorAll(".logo__orbit").length).toBeGreaterThan(0);
            expect(logo.querySelector(".logo__axon")).not.toBeNull();
            expect(logo.querySelector(".logo__core")).not.toBeNull();
            expect(logo.querySelectorAll(".logo__pulse").length).toBeGreaterThan(0);
        }
        expect(header.classList.contains("splash-logo")).toBe(false);
        expect(splash.classList.contains("splash-logo")).toBe(true);
        // Public contract: the square width/height ATTRIBUTES carry the size (app-splash.test.tsx
        // reads width="120" for the splash logo).
        expect(header.getAttribute("width")).toBe("36");
        expect(header.getAttribute("height")).toBe("36");
        expect(splash.getAttribute("width")).toBe("120");
        expect(splash.getAttribute("height")).toBe("120");
    });
});
