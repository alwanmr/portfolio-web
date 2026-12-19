import Link from "next/link";
import type { ReactNode } from "react";

type ButtonVariant = "primary" | "secondary";

const BASE =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors";

const VARIANTS: Record<ButtonVariant, string> = {
    primary: "bg-accent text-surface hover:bg-accent-hover",
    secondary:
        "border border-border-strong bg-surface text-ink hover:bg-surface-muted",
};

interface ButtonLinkProps {
    href: string;
    children: ReactNode;
    variant?: ButtonVariant;
    ariaLabel?: string;
    className?: string;
}

/**
 * Link styled as a button. Internal paths use next/link; http(s) links open
 * in a new tab with a hidden screen-reader hint; mailto: links stay plain.
 */
export function ButtonLink({
    href,
    children,
    variant = "secondary",
    ariaLabel,
    className = "",
}: ButtonLinkProps) {
    const classes = `${BASE} ${VARIANTS[variant]} ${className}`;
    const isWeb = /^https?:\/\//.test(href);
    const isMail = href.startsWith("mailto:");

    if (isWeb || isMail) {
        return (
            <a
                href={href}
                aria-label={ariaLabel}
                target={isWeb ? "_blank" : undefined}
                rel={isWeb ? "noopener noreferrer" : undefined}
                className={classes}
            >
                {children}
                {isWeb ? (
                    <>
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            className="size-3.5 shrink-0"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M6 14 14 6M7 6h7v7" />
                        </svg>
                        <span className="sr-only"> (opens in a new tab)</span>
                    </>
                ) : null}
            </a>
        );
    }

    return (
        <Link href={href} aria-label={ariaLabel} className={classes}>
            {children}
        </Link>
    );
}