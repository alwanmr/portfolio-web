import { MetricCard } from "@/components/ui/MetricCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
    formatNumber,
    formatPercent,
    formatSignedUsd,
    formatUsd,
} from "@/lib/format";
import type {
    getMetricsAndGates,
    getModelSummary,
} from "@/lib/house-price/predict";

export type MetricsSnapshot = ReturnType<typeof getMetricsAndGates>;
export type ModelSummarySnapshot = ReturnType<typeof getModelSummary>;

export interface HoldoutSampleSnapshot {
    label: string;
    amesId: number | null;
    predictedUsd: number;
    actualUsd: number;
    errorUsd: number;
    errorPct: number;
}

interface MetricsGatesTabProps {
    metrics: MetricsSnapshot;
    model: ModelSummarySnapshot;
    holdoutSample: HoldoutSampleSnapshot | null;
}

/**
 * Formats MAPE exported as a decimal ratio by scikit-learn's
 * `mean_absolute_percentage_error` (e.g. 0.0796 -> "7.96%").
 */
function formatMape(value: number): string {
    return formatPercent(value * 100, 2);
}

function formatOperator(op: string): string {
    if (op === "<=") return "≤";
    if (op === ">=") return "≥";
    if (op === "==") return "=";
    return op;
}

function formatGateValue(metric: string, value: number): string {
    const lower = metric.toLowerCase();
    if (lower.includes("mae") || lower.includes("rmse")) return formatUsd(value, 2);
    if (lower.includes("mape")) return formatMape(value);
    if (lower.includes("r2") || lower.includes("r²")) return value.toFixed(4);
    if (lower.includes("integrity")) return `${formatPercent(value * 100, 0)} (${value.toFixed(1)})`;
    if (value !== 0 && Math.abs(value) < 1e-3) return value.toExponential(2);
    return formatNumber(value, 4);
}

export function MetricsGatesTab({
    metrics,
    model,
    holdoutSample,
}: MetricsGatesTabProps) {
    const trainRows = metrics.splitSizes.train ?? 0;
    const valRows = metrics.splitSizes.validation ?? metrics.splitSizes.val ?? 0;
    const testRows = metrics.splitSizes.test ?? 0;
    const totalRows = trainRows + valRows + testRows;

    const splits = [
        { name: "Train", rows: trainRows, stats: metrics.train },
        { name: "Validation", rows: valRows, stats: metrics.validation },
        { name: "Holdout Test", rows: testRows, stats: metrics.test },
    ];

    const tinyCount = model.tinyCoefficients.length;

    return (
        <div className="space-y-8">
            {/* Model summary KPIs */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                    label="Holdout Test MAE"
                    value={formatUsd(metrics.test.mae, 2)}
                    hint={`${formatNumber(testRows)} unseen homes`}
                    tone="accent"
                    tooltip="Mean Absolute Error across the entire untouched holdout test split — never a single cherry-picked house."
                />
                <MetricCard
                    label="Overfit Gap (MAE)"
                    value={formatUsd(metrics.validation.overfit_gap_mae, 2)}
                    hint="Validation MAE minus Train MAE"
                    tooltip="Measures generalization gap between training and validation folds before touching the holdout test split."
                />
                <MetricCard
                    label="Active Features"
                    value={`${model.nActiveDisplay} / ${model.nEncodedFeatures}`}
                    hint={`Lasso α = ${model.alpha.toFixed(5)}`}
                    tooltip={`Exact non-zero coefficients: ${model.nActiveExact} / ${model.nEncodedFeatures}. ${tinyCount} coefficient${tinyCount === 1 ? "" : "s"} with |coef| ≤ ${model.sparsityEpsilon.toExponential(0)} are kept for exact parity with scikit-learn.`}
                />
                <MetricCard
                    label="Typical Baseline"
                    value={formatUsd(model.referenceUsd)}
                    hint={`${formatNumber(model.referenceRows)} training homes`}
                    tooltip="Geometric mean predicted sale price on the training split, used as the baseline for 'Why this Price?' drivers."
                />
            </div>

            {/* Holdout honesty callout: single sample vs full test split */}
            {holdoutSample ? (
                <section
                    aria-labelledby="holdout-distinction-title"
                    className="rounded-2xl border border-accent/25 bg-accent-soft/60 p-5 sm:p-6"
                >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h3
                                id="holdout-distinction-title"
                                className="font-display text-lg font-semibold text-ink"
                            >
                                Single holdout sample vs. full test split
                            </h3>
                            <p className="measure mt-1 text-sm leading-relaxed text-ink-muted">
                                The <strong>{holdoutSample.label}</strong> preset
                                {holdoutSample.amesId !== null
                                    ? ` (Ames Id ${holdoutSample.amesId})`
                                    : ""}{" "}
                                shows one real unseen house. Evaluate overall model accuracy using the
                                full {formatNumber(testRows)}-home holdout test MAE, not this single
                                example.
                            </p>
                        </div>
                        <StatusBadge variant="neutral">Honest reporting</StatusBadge>
                    </div>

                    <dl className="numeric mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-border bg-surface p-4">
                            <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                Sample Predicted
                            </dt>
                            <dd className="mt-1 text-lg font-semibold text-ink">
                                {formatUsd(holdoutSample.predictedUsd, 2)}
                            </dd>
                        </div>
                        <div className="rounded-xl border border-border bg-surface p-4">
                            <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                Sample Actual
                            </dt>
                            <dd className="mt-1 text-lg font-semibold text-ink">
                                {formatUsd(holdoutSample.actualUsd, 2)}
                            </dd>
                        </div>
                        <div className="rounded-xl border border-border bg-surface p-4">
                            <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                Sample Error
                            </dt>
                            <dd className="mt-1 text-lg font-semibold text-ink">
                                {formatSignedUsd(holdoutSample.errorUsd, 2)}
                                <span className="ml-1.5 text-xs font-normal text-ink-muted">
                                    ({formatPercent(Math.abs(holdoutSample.errorPct))})
                                </span>
                            </dd>
                        </div>
                        <div className="rounded-xl border border-accent/30 bg-surface p-4">
                            <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                                Full Test MAE (n = {formatNumber(testRows)})
                            </dt>
                            <dd className="mt-1 text-lg font-semibold text-accent">
                                {formatUsd(metrics.test.mae, 2)}
                            </dd>
                        </div>
                    </dl>
                </section>
            ) : null}

            {/* Split metrics table */}
            <section aria-labelledby="split-metrics-title">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                        <h3
                            id="split-metrics-title"
                            className="font-display text-xl font-semibold text-ink"
                        >
                            Evaluation across data splits
                        </h3>
                        <p className="mt-1 text-xs text-ink-muted">
                            Static offline evaluation from model training — not recomputed from
                            live form inputs.
                        </p>
                    </div>
                    <p className="numeric text-xs text-ink-muted">
                        Total rows: {formatNumber(totalRows)} ({formatNumber(trainRows)} /{" "}
                        {formatNumber(valRows)} / {formatNumber(testRows)})
                    </p>
                </div>

                <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-surface shadow-soft">
                    <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-border bg-surface-muted/70 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                <th scope="col" className="px-4 py-3 sm:px-5">
                                    Split
                                </th>
                                <th scope="col" className="px-4 py-3 text-right">
                                    Rows
                                </th>
                                <th scope="col" className="px-4 py-3 text-right">
                                    MAE
                                </th>
                                <th scope="col" className="px-4 py-3 text-right">
                                    RMSE
                                </th>
                                <th scope="col" className="px-4 py-3 text-right">
                                    R²
                                </th>
                                <th scope="col" className="px-4 py-3 text-right sm:px-5">
                                    MAPE
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {splits.map((split) => (
                                <tr
                                    key={split.name}
                                    className={
                                        split.name === "Holdout Test" ? "bg-accent-soft/35 font-medium" : ""
                                    }
                                >
                                    <th scope="row" className="px-4 py-3.5 font-semibold text-ink sm:px-5">
                                        {split.name}
                                    </th>
                                    <td className="numeric px-4 py-3.5 text-right text-ink-muted">
                                        {formatNumber(split.rows)}
                                    </td>
                                    <td className="numeric px-4 py-3.5 text-right text-ink">
                                        {formatUsd(split.stats.mae, 2)}
                                    </td>
                                    <td className="numeric px-4 py-3.5 text-right text-ink">
                                        {formatUsd(split.stats.rmse, 2)}
                                    </td>
                                    <td className="numeric px-4 py-3.5 text-right text-ink">
                                        {split.stats.r2.toFixed(4)}
                                    </td>
                                    <td className="numeric px-4 py-3.5 text-right text-ink sm:px-5">
                                        {formatMape(split.stats.mape)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Automated quality gates table */}
            <section aria-labelledby="quality-gates-title">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3
                            id="quality-gates-title"
                            className="font-display text-xl font-semibold text-ink"
                        >
                            Automated quality gates
                        </h3>
                        <p className="mt-1 text-sm text-ink-muted">
                            Every candidate model run must satisfy all gates before registration in the
                            MLflow Model Registry and promotion to <span className="numeric">@champion</span>.
                        </p>
                    </div>
                    <StatusBadge variant={metrics.allGatesPassed ? "success" : "danger"}>
                        {metrics.gatesPassed} / {metrics.gatesTotal} passed
                    </StatusBadge>
                </div>

                <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-surface shadow-soft">
                    <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-border bg-surface-muted/70 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                <th scope="col" className="px-4 py-3 sm:px-5">
                                    Gate
                                </th>
                                <th scope="col" className="px-4 py-3">
                                    Rule
                                </th>
                                <th scope="col" className="px-4 py-3 text-right">
                                    Observed
                                </th>
                                <th scope="col" className="px-4 py-3 text-right">
                                    Threshold
                                </th>
                                <th scope="col" className="px-4 py-3 text-right sm:px-5">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {metrics.gates.map((gate) => (
                                <tr key={gate.gateId}>
                                    <th
                                        scope="row"
                                        className="numeric whitespace-nowrap px-4 py-3.5 font-semibold text-ink sm:px-5"
                                    >
                                        {gate.gateId}
                                    </th>
                                    <td className="px-4 py-3.5">
                                        <p className="font-medium text-ink">{gate.description}</p>
                                        <p className="numeric mt-0.5 text-xs text-ink-muted">{gate.metric}</p>
                                    </td>
                                    <td className="numeric whitespace-nowrap px-4 py-3.5 text-right font-semibold text-ink">
                                        {formatGateValue(gate.metric, gate.observed)}
                                    </td>
                                    <td className="numeric whitespace-nowrap px-4 py-3.5 text-right text-ink-muted">
                                        {formatOperator(gate.operator)}{" "}
                                        {formatGateValue(gate.metric, gate.threshold)}
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3.5 text-right sm:px-5">
                                        <StatusBadge variant={gate.passed ? "success" : "danger"}>
                                            {gate.passed ? "Pass" : "Fail"}
                                        </StatusBadge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Sparsity & parity footnote */}
            <p className="measure text-xs leading-relaxed text-ink-muted">
                <strong>Sparsity &amp; parity note:</strong> Lasso produces{" "}
                <span className="numeric">{model.nActiveExact}</span> exact non-zero
                coefficients out of{" "}
                <span className="numeric">{model.nEncodedFeatures}</span> encoded features
                engineered from <span className="numeric">{model.nRawFeatures}</span> raw
                inputs. Excluding{" "}
                <span className="numeric">{tinyCount}</span> tiny residual coefficient
                {tinyCount === 1 ? "" : "s"} (|coef| ≤{" "}
                <span className="numeric">{model.sparsityEpsilon.toExponential(0)}</span>)
                leaves{" "}
                <span className="numeric font-semibold text-ink">
                    {model.nActiveDisplay} / {model.nEncodedFeatures}
                </span>{" "}
                materially active features; the browser engine retains all exact non-zero
                weights so predictions match scikit-learn numerically.
            </p>
        </div>
    );
}