import type { ReactNode } from "react";

type HeadingLevel = "h1" | "h2" | "h3";

const TITLE_SIZES: Record<HeadingLevel, string> = {
    h1: "text-[clamp(2.25rem,1.5rem+3.2vw,4rem)]",
    h2: "text-[clamp(1.75rem,1.3rem+1.8vw,2.75rem)]",
    h3: "text-[clamp(1.25rem,1.1rem+0.8vw,1.75rem)]",
};

interface SectionHeaderProps {
    title: ReactNode;
    eyebrow?: string;
    subtitle?: ReactNode;
    /** Semantic heading level. Visual size follows the level. */
    as?: HeadingLevel;
    align?: "left" | "center";
    /** Optional id on the heading, e.g. for aria-labelledby on the section. */
    id?: string;
    /** Optional right-aligned slot (links, buttons). */
    actions?: ReactNode;
    className?: string;
}

export function SectionHeader({
    title,
    eyebrow,
    subtitle,
    as = "h2",
    align = "left",
    id,
    actions,
    className = "",
}: SectionHeaderProps) {
    const Tag = as;
    const centered = align === "center";

    return (
        <div
            className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${centered ? "items-center text-center sm:flex-col sm:items-center" : ""
                } ${className}`}
        >
            <div className={`min-w-0 ${centered ? "mx-auto" : ""}`}>
                {eyebrow ? (
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                        {eyebrow}
                    </p>
                ) : null}
                <Tag
                    id={id}
                    className={`font-display font-semibold text-ink ${TITLE_SIZES[as]}`}
                >
                    {title}
                </Tag>
                {subtitle ? (
                    <div
                        className={`measure mt-3 text-base leading-relaxed text-ink-muted ${centered ? "mx-auto" : ""
                            }`}
                    >
                        {subtitle}
                    </div>
                ) : null}
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
    );
}