import { useId, type ReactNode } from "react";

type MetricTone = "default" | "accent" | "warm";

const TONE_STYLES: Record<MetricTone, string> = {
    default: "text-ink",
    accent: "text-accent",
    warm: "text-accent-warm",
};

interface MetricCardProps {
    label: string;
    value: string;
    /** Short context line shown under the value. */
    hint?: string;
    /** Longer explanation, revealed on hover or keyboard focus of the info button. */
    tooltip?: ReactNode;
    tone?: MetricTone;
    className?: string;
}

export function MetricCard({
    label,
    value,
    hint,
    tooltip,
    tone = "default",
    className = "",
}: MetricCardProps) {
    const tooltipId = useId();

    return (
        <div
            className={`relative min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-soft sm:p-5 ${className}`}
        >
            <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    {label}
                </p>

                {tooltip ? (
                    <span className="group inline-flex shrink-0">
                        <button
                            type="button"
                            aria-label={`More about ${label}`}
                            aria-describedby={tooltipId}
                            className="-m-3 inline-flex size-11 items-center justify-center rounded-full"
                        >
                            <span
                                aria-hidden="true"
                                className="inline-flex size-5 items-center justify-center rounded-full border border-border-strong text-[11px] font-semibold leading-none text-ink-muted transition-colors group-hover:bg-surface-muted"
                            >
                                i
                            </span>
                        </button>
                        <span
                            id={tooltipId}
                            role="tooltip"
                            className="pointer-events-none invisible absolute inset-x-2 top-full z-20 mt-1 rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-ink-muted opacity-0 shadow-soft transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
                        >
                            {tooltip}
                        </span>
                    </span>
                ) : null}
            </div>

            <p
                className={`numeric mt-2 break-words text-[clamp(1.25rem,1rem+1.2vw,1.75rem)] font-semibold leading-tight ${TONE_STYLES[tone]}`}
            >
                {value}
            </p>

            {hint ? (
                <p className="mt-1.5 text-xs leading-snug text-ink-muted">{hint}</p>
            ) : null}
        </div>
    );
}