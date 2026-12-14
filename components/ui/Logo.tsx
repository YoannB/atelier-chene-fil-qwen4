"use client";
import { SITE_NAME } from "@/constants/site";
import { cn } from "@/lib/cn";
import { useId } from "react";

// The site's logo: an end-grain wood-slice emblem (concentric growth rings, oak) + the
// two-line serif wordmark « Atelier / Chêne & Fil ». The `logo__*` classes are animated by
// styles/ui/logo.css; the favicon is app/icon.svg.
// `id` (useId: unique per rendered logo, stable between server and hydration) builds EVERY SVG id
// of the drawing (gradient), never a literal id: the splash, the header and a loader may show the
// logo at the same time, and a duplicated id would make `url(#…)` resolve to the first copy (the
// hidden splash's).
//
// WIDE LOCKUP: the emblem lives in the 0..48 box, the wordmark starts at x=56, so the viewBox is
// 200x48. The square width/height ATTRIBUTES are the public contract (tests read them), but the
// rendered box must stay wide or everything shrinks to a dot: the inline width below overrides it
// to (200/48)*size, keeping the 200:48 ratio (height comes from the attribute / .splash-logo CSS).
//
// The engine stylesheet (styles/ui/logo.css) paints .logo__orbit/.logo__axon/.logo__pulse in the
// GREEN accent-2 (Axons demo identity); this site's emblem is oak, so those strokes/fills are
// overridden inline (inline beats the stylesheet). Logged in specs/upstream.md.
//
// The pulse travels the grain BACK AND FORTH (keyPoints 0;1;0) instead of looping 0->1->0 by
// teleporting: no visible jump at the end of the run. keySplines softens the ends.
export function Logo({ size = 36, className }: { size?: number; className?: string }) {
    const grad = `${useId()}-grad`;
    return (
        <svg
            className={cn("logo", className)}
            width={size}
            height={size}
            viewBox="0 0 200 48"
            role="img"
            aria-label={SITE_NAME}
            style={{ width: (size * 200) / 48 }}
        >
            <defs>
                <radialGradient id={grad} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="var(--accent-1-text)" />
                    <stop offset="100%" stopColor="var(--accent-1)" />
                </radialGradient>
            </defs>
            {/* End-grain: concentric growth rings, oak strokes of decreasing weight. */}
            <circle
                className="logo__orbit"
                cx="24"
                cy="24"
                r="22"
                style={{ stroke: "var(--accent-1)", strokeWidth: 2, opacity: 0.9 }}
            />
            <circle
                className="logo__orbit"
                cx="24"
                cy="24"
                r="16.5"
                style={{ stroke: "var(--accent-1)", strokeWidth: 1.1, opacity: 0.55 }}
            />
            <circle
                className="logo__orbit"
                cx="24"
                cy="24"
                r="11"
                style={{ stroke: "var(--accent-1)", strokeWidth: 1.1, opacity: 0.75 }}
            />
            <circle
                className="logo__orbit"
                cx="24"
                cy="24"
                r="6"
                style={{ stroke: "var(--accent-1)", strokeWidth: 1.1, opacity: 0.55 }}
            />
            {/* Checking: radial splits crossing the rings, as in a seasoned slice. */}
            <path
                className="logo__axon"
                d="M27 21 L38 12 M20 27 L10 38 M22 19 L14 8"
                style={{ stroke: "var(--accent-1-text)", strokeWidth: 0.9, opacity: 0.45 }}
            />
            {/* Heartwood. */}
            <circle className="logo__core" cx="24" cy="24" r="3" fill={`url(#${grad})`} />
            {/* Grain pulse travelling the rings (SMIL, same motion as the Axons emblem). */}
            <circle className="logo__pulse" r="2.6" cx="0" cy="0" style={{ fill: "var(--accent-1-text)" }}>
                <animateMotion
                    dur="3.2s"
                    repeatCount="indefinite"
                    calcMode="spline"
                    keyPoints="0;1;0"
                    keyTimes="0;0.5;1"
                    keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
                    path="M10 30 C 18 30, 18 18, 26 18 S 36 26, 38 16"
                />
            </circle>
            {/* Two-line serif wordmark (Cormorant Garamond via --font-serif); the svg's role="img"
                + aria-label carry the accessible name, so the text is decorative only. */}
            <text
                x="56"
                y="19"
                style={{ fontFamily: "var(--font-serif)", fontSize: 15, fontWeight: 600, fill: "var(--text-1)" }}
            >
                Atelier
            </text>
            <text
                x="56"
                y="41"
                style={{ fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 600, fill: "var(--text-1)" }}
            >
                Chêne &amp; Fil
            </text>
        </svg>
    );
}
