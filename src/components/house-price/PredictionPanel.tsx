import { StatusBadge } from "@/components/ui/StatusBadge";
import {
    formatNumber,
    formatPercent,
    formatSignedPercent,
    formatSignedUsd,
    formatUsd,
} from "@/lib/format";
import type {
    LuxuryShiftCheck,
    LuxuryShiftDiagnostics,
    ValidationIssue,
} from "@/lib/house-price/predict";
import type { DisplayDriver } from "./driverUtils";
import { fieldLabel } from "./featureConfig";

export interface HoldoutComparison {
    actual: number;
    errorUsd: number;
    errorPct: number;
    /** Holdout Test MAE across all unseen homes (from metrics_and_gates). */
    testMae: number;
    holdoutRows: number;
}

interface PredictionPanelProps {
    id: string;
    usdPred: number;
    presetLabel: string;
    baselineUsd: number;
    modified: boolean;
    referenceUsd: number;
    luxuryShift: LuxuryShiftDiagnostics;
    drivers: DisplayDriver[];
    issues: ValidationIssue[];
    holdout: HoldoutComparison | null;
}

function checkValueText(check: LuxuryShiftCheck, value: number): string {
    if (check.unit === "usd") return formatUsd(value);
    if (check.unit === "sqft") return `${formatNumber(value)} sq ft`;
    return formatNumber(value, 1);
}

function Arrow({ up }: { up: boolean }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-3.5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {up ? <path d="M10 16V4M5 9l5-5 5 5" /> : <path d="M10 4v12M5 11l5 5 5-5" />}
        </svg>
    );
}

export const LUXURY_BADGES = {
    none: { variant: "success", label: "Typical range" },
    partial: { variant: "warning", label: "Partial luxury shift" },
    strong: { variant: "warning", label: "Luxury shift" },
} as const;

export function PredictionPanel({
    id,
    usdPred,
    presetLabel,
    baselineUsd,
    modified,
    referenceUsd,
    luxuryShift,
    drivers,
    issues,
    holdout,
}: PredictionPanelProps) {
    const delta = usdPred - baselineUsd;
    const deltaPct = baselineUsd > 0 ? (delta / baselineUsd) * 100 : 0;
    const luxury = LUXURY_BADGES[luxuryShift.level];
    const maxAbs = Math.max(...drivers.map((d) => Math.abs(d.deltaLog)), 1e-9);

    return (
        <section
            id={id}
            aria-labelledby={`${id}-title`}
            className="rounded-2xl border border-border bg-surface shadow-soft"
        >
            {/* Headline price */}
            <div className="border-b border-border p-5">
                <h3
                    id={`${id}-title`}
                    className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted"
                >
                    Live prediction
                </h3>
                <p className="numeric mt-2 text-[clamp(2rem,1.4rem+2.5vw,3rem)] font-semibold leading-none text-ink">
                    {formatUsd(usdPred)}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
                    {modified ? (
                        <>
                            <span
                                className={`numeric inline-flex items-center gap-1 font-semibold ${delta >= 0 ? "text-accent" : "text-accent-warm"
                                    }`}
                            >
                                <Arrow up={delta >= 0} />
                                {formatSignedUsd(delta)} ({formatSignedPercent(deltaPct)})
                            </span>
                            <span>vs. {presetLabel} preset</span>
                        </>
                    ) : (
                        <span>Matches the {presetLabel} preset. Adjust any input below.</span>
                    )}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                    Typical training home:{" "}
                    <span className="numeric font-medium">{formatUsd(referenceUsd)}</span>
                </p>
            </div>

            {/* Holdout honesty card */}
            {holdout ? (
                <div className="border-b border-border bg-accent-soft/60 p-5">
                    <h4 className="text-sm font-semibold text-ink">Prediction vs. actual sale price</h4>
                    <dl className="numeric mt-3 grid grid-cols-3 gap-2 text-sm">
                        <div className="min-w-0">
                            <dt className="text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                                Predicted
                            </dt>
                            <dd className="mt-0.5 break-words font-semibold">{formatUsd(usdPred, 2)}</dd>
                        </div>
                        <div className="min-w-0">
                            <dt className="text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                                Actual
                            </dt>
                            <dd className="mt-0.5 break-words font-semibold">
                                {formatUsd(holdout.actual, 2)}
                            </dd>
                        </div>
                        <div className="min-w-0">
                            <dt className="text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                                Error
                            </dt>
                            <dd className="mt-0.5 break-words font-semibold">
                                {formatSignedUsd(holdout.errorUsd, 2)}
                                <span className="block text-xs font-normal text-ink-muted">
                                    {formatPercent(Math.abs(holdout.errorPct))}
                                </span>
                            </dd>
                        </div>
                    </dl>
                    <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                        This is a single representative holdout sample. Across all{" "}
                        {formatNumber(holdout.holdoutRows)} unseen homes the model’s Holdout Test
                        MAE is{" "}
                        <span className="numeric font-medium">{formatUsd(holdout.testMae, 2)}</span>.
                    </p>
                </div>
            ) : null}

            {/* Distribution / Luxury Shift */}
            <div className="border-b border-border p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-ink">Distribution check</h4>
                    <StatusBadge variant={luxury.variant}>{luxury.label}</StatusBadge>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {luxuryShift.level === "none"
                        ? "Inputs sit inside the range most training homes cover."
                        : `${luxuryShift.exceededCount} of ${luxuryShift.checks.length} signals exceed the training 90th percentile. Few training homes look like this, so treat the estimate as less certain.`}
                </p>
                <ul className="mt-3 space-y-1.5">
                    {luxuryShift.checks.map((check) => (
                        <li
                            key={check.key}
                            className="flex items-baseline justify-between gap-3 text-xs"
                        >
                            <span className="min-w-0 text-ink-muted">{check.label}</span>
                            <span className="numeric shrink-0 text-right">
                                <span
                                    className={
                                        check.exceeded ? "font-semibold text-warning-text" : "text-ink"
                                    }
                                >
                                    {checkValueText(check, check.value)}
                                </span>
                                <span className="text-ink-muted">
                                    {" "}
                                    / p90 {checkValueText(check, check.threshold)}
                                </span>
                                <span className="sr-only">
                                    {check.exceeded ? ", above the training 90th percentile" : ", within range"}
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Why this Price? */}
            <div className="p-5">
                <h4 className="text-sm font-semibold text-ink">Why this Price?</h4>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    Top 5 drivers versus an average training home, shown as estimated USD impact.
                </p>
                <ol className="mt-4 space-y-3">
                    {drivers.map((driver) => {
                        const up = driver.direction === "up";
                        return (
                            <li key={driver.key}>
                                <div className="flex items-baseline justify-between gap-3">
                                    <span className="min-w-0 text-sm font-medium text-ink">
                                        {driver.label}
                                        <span className="numeric ml-1.5 text-xs font-normal text-ink-muted">
                                            {driver.valueText}
                                        </span>
                                    </span>
                                    <span
                                        className={`numeric inline-flex shrink-0 items-center gap-1 text-sm font-semibold ${up ? "text-accent" : "text-accent-warm"
                                            }`}
                                    >
                                        <Arrow up={up} />
                                        {formatSignedUsd(driver.deltaUsd)}
                                        <span className="sr-only">
                                            {up ? ", raises the estimate" : ", lowers the estimate"}
                                        </span>
                                    </span>
                                </div>
                                <div
                                    aria-hidden="true"
                                    className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-muted"
                                >
                                    <div
                                        className={`h-full rounded-full ${up ? "bg-accent" : "bg-accent-warm"}`}
                                        style={{
                                            width: `${Math.max(4, (Math.abs(driver.deltaLog) / maxAbs) * 100)}%`,
                                        }}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </div>

            {/* Input warnings */}
            {issues.length > 0 ? (
                <div className="border-t border-border bg-warning-bg/60 p-5">
                    <p className="text-sm font-semibold text-warning-text">
                        {issues.length} input {issues.length === 1 ? "notice" : "notices"}
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-warning-text">
                        {issues.slice(0, 3).map((issue) => (
                            <li key={`${issue.field}-${issue.message}`}>
                                <span className="font-medium">{fieldLabel(issue.field)}:</span>{" "}
                                {issue.message}
                            </li>
                        ))}
                        {issues.length > 3 ? <li>and {issues.length - 3} more.</li> : null}
                    </ul>
                </div>
            ) : null}
        </section>
    );
}