"use client";

import Image from "next/image";
import { useState } from "react";
import { SITE } from "@/data/site";

type PortraitShape = "portrait" | "square" | "circle";

const SHAPES: Record<PortraitShape, string> = {
    portrait: "aspect-[4/5] rounded-3xl",
    square: "aspect-square rounded-3xl",
    circle: "aspect-square rounded-full",
};

interface ProfilePortraitProps {
    src?: string;
    alt?: string;
    monogram?: string;
    shape?: PortraitShape;
    /** Set true for above-the-fold (hero) usage. Maps to next/image `preload`. */
    preload?: boolean;
    sizes?: string;
    className?: string;
}

/**
 * Renders the portrait photo. If the file is missing or fails to load,
 * it falls back to a clean monogram tile (never a broken image icon).
 *
 * Drop the photo at `public/images/profile/portrait.jpg`.
 */
export function ProfilePortrait({
    src = SITE.portrait.src,
    alt = SITE.portrait.alt,
    monogram = SITE.portrait.monogram,
    shape = "portrait",
    preload = false,
    sizes = "(min-width: 1024px) 420px, (min-width: 640px) 40vw, 90vw",
    className = "",
}: ProfilePortraitProps) {
    const [failed, setFailed] = useState(false);

    const frame = `relative block w-full overflow-hidden border border-border bg-accent-soft shadow-soft [container-type:inline-size] ${SHAPES[shape]} ${className}`;

    if (failed) {
        return (
            <div role="img" aria-label={alt} className={frame}>
                <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center font-display text-[48cqw] font-semibold leading-none text-accent"
                >
                    {monogram}
                </span>
            </div>
        );
    }

    return (
        <div className={frame}>
            <Image
                ref={(el) => {
                    // Catches images that already failed before hydration.
                    if (el && el.complete && el.currentSrc && el.naturalWidth === 0) {
                        setFailed(true);
                    }
                }}
                src={src}
                alt={alt}
                fill
                sizes={sizes}
                preload={preload}
                onError={() => setFailed(true)}
                className="object-cover object-center"
            />
        </div>
    );
}