import type { ReactNode } from "react";

export type StatusVariant = "success" | "warning" | "danger" | "neutral";

const VARIANT_STYLES: Record<StatusVariant, { badge: string; dot: string }> = {
    success: {
        badge: "border-success-border bg-success-bg text-success-text",
        dot: "bg-success-text",
    },
    warning: {
        badge: "border-warning-border bg-warning-bg text-warning-text",
        dot: "bg-warning-text",
    },
    danger: {
        badge: "border-danger-border bg-danger-bg text-danger-text",
        dot: "bg-danger-text",
    },
    neutral: {
        badge: "border-neutral-border bg-neutral-bg text-neutral-text",
        dot: "bg-neutral-text",
    },
};

interface StatusBadgeProps {
    variant?: StatusVariant;
    children: ReactNode;
    /** Show the leading status dot (decorative; the text carries the meaning). */
    dot?: boolean;
    className?: string;
}

export function StatusBadge({
    variant = "neutral",
    children,
    dot = true,
    className = "",
}: StatusBadgeProps) {
    const styles = VARIANT_STYLES[variant];

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold leading-none ${styles.badge} ${className}`}
        >
            {dot ? (
                <span
                    aria-hidden="true"
                    className={`size-1.5 shrink-0 rounded-full ${styles.dot}`}
                />
            ) : null}
            {children}
        </span>
    );
}