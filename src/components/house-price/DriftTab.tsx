import { ButtonLink } from "@/components/ui/ButtonLink";
import { LightboxModal } from "@/components/ui/LightboxModal";
import { StatusBadge, type StatusVariant } from "@/components/ui/StatusBadge";
import { formatNumber, formatPercent, formatUsd } from "@/lib/format";
import { DRIFT_FIGURES, SCREENSHOT_ARTIFACTS } from "./artifactsData";
import {
    CONTROL_FEATURES,
    DRIFT_ALERT_CONFIG,
    DRIFT_LIMITATIONS,
    DRIFT_SCENARIO_SUMMARY,
    FDR_FILTERED_DRIFTED_EXAMPLES,
    INJECTED_DRIFT_FEATURES,
    NORMAL_IID_MODERATE_FEATURES,
    PREDICTION_DRIFT_REFERENCE,
    PREDICTION_DRIFT_ROWS,
    type DatasetStatus,
    type DriftStatus,
} from "./driftData";

interface DriftTabProps {
    repoUrl: string;
}

const DRIFT_METHODS = [
    {
        name: "PSI",
        scope: "Distribution shift magnitude",
        detail:
            "Population Stability Index uses 10 reference-fit quantile bins (binary fallback above 85% zeros), an explicit missingness bin, and ε = 1e-4 smoothing.",
    },
    {
        name: "KS Test",
        scope: "Continuous numeric features",
        detail:
            "Two-sample Kolmogorov–Smirnov tests measure maximum cumulative distribution divergence without assuming normality.",
    },
    {
        name: "Chi-Square + Cramér’s V",
        scope: "Categorical features",
        detail:
            "Chi-Square evaluates category-frequency shifts (with rare-level pooling when expected < 5) while Cramér’s V reports sample-size-adjusted effect size.",
    },
    {
        name: "BH-FDR Correction",
        scope: "Multiple-testing control",
        detail:
            "Benjamini–Hochberg false discovery rate adjustment (α = 0.05) converts raw p-values into q-values across all 79 simultaneous tests.",
    },
];

const SCENARIO_LABEL: Record<string, string> = {
    normal_iid: "Normal IID Holdout",
    normal: "Normal (Kaggle Unlabeled)",
    drifted: "Synthetic Drifted (seed=42)",
};

function datasetStatusVariant(status: DatasetStatus): StatusVariant {
    return status === "DRIFT_DETECTED" ? "danger" : "success";
}

function driftStatusVariant(status: DriftStatus): StatusVariant {
    if (status === "SIGNIFICANT_DRIFT") return "danger";
    if (status === "MODERATE_DRIFT") return "warning";
    return "success";
}

function formatPValue(value: number): string {
    if (value < 0.0001) return "< 0.0001";
    return value.toFixed(4);
}

function formatEffectLabel(name: string): string {
    return name === "cramers_v" ? "Cramér’s V" : "KS";
}

function splitLimitation(text: string): { title: string; detail: string } {
    const sep = text.indexOf(": ");
    if (sep === -1) return { title: "Note", detail: text };
    return { title: text.slice(0, sep), detail: text.slice(sep + 2) };
}

export function DriftTab({ repoUrl }: DriftTabProps) {
    const driftReportScreenshot = SCREENSHOT_ARTIFACTS.find(
        (item) => item.id === "drift-report",
    );

    const maxControlPsi = Math.max(
        ...CONTROL_FEATURES.map((item) => Math.max(item.normalPsi, item.driftedPsi)),
    );

    return (
        <div className="space-y-8">
            <div className="max-w-3xl">
                <h3 className="font-display text-xl font-semibold text-ink">
                    Statistical drift detection across 79 features
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    Offline batch diagnostics compare incoming data against the reference{" "}
                    <span className="numeric text-ink">{DRIFT_ALERT_CONFIG.referenceSplit}</span>,
                    pairing effect-size indices with multiple-testing-adjusted hypothesis tests
                    rather than relying on raw p-values alone.
                </p>
            </div>

            {/* Methodology cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {DRIFT_METHODS.map((method) => (
                    <div
                        key={method.name}
                        className="rounded-2xl border border-border bg-surface p-5 shadow-soft"
                    >
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                            {method.scope}
                        </p>
                        <h4 className="mt-1.5 font-display text-lg font-semibold text-ink">
                            {method.name}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                            {method.detail}
                        </p>
                    </div>
                ))}
            </div>

            {/* Alert thresholds & configuration strip */}
            <section
                aria-labelledby="drift-config-title"
                className="rounded-2xl border border-border bg-surface-muted/45 p-4 sm:p-5"
            >
                <h4
                    id="drift-config-title"
                    className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
                >
                    Alert rules &amp; test parameters
                </h4>
                <dl className="numeric mt-3 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <dt className="text-ink-muted">PSI thresholds</dt>
                        <dd className="mt-0.5 font-semibold text-ink">
                            Mod ≥ {DRIFT_ALERT_CONFIG.psiModerateThreshold.toFixed(2)} · Sig ≥{" "}
                            {DRIFT_ALERT_CONFIG.psiSignificantThreshold.toFixed(2)}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-ink-muted">Dataset alert rule</dt>
                        <dd className="mt-0.5 font-semibold text-ink">
                            Elevated ratio ≥{" "}
                            {formatPercent(
                                DRIFT_ALERT_CONFIG.datasetModerateRatioThreshold * 100,
                                0,
                            )}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-ink-muted">Hypothesis testing</dt>
                        <dd className="mt-0.5 font-semibold text-ink">
                            α = {DRIFT_ALERT_CONFIG.alpha.toFixed(2)} · BH-FDR q &lt;{" "}
                            {DRIFT_ALERT_CONFIG.alpha.toFixed(2)}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-ink-muted">Binning &amp; stability</dt>
                        <dd className="mt-0.5 font-semibold text-ink">
                            {DRIFT_ALERT_CONFIG.nBins} bins · ε ={" "}
                            {DRIFT_ALERT_CONFIG.psiEpsilon.toExponential(0)} · zero ≥{" "}
                            {formatPercent(DRIFT_ALERT_CONFIG.zeroInflatedThreshold * 100, 0)} · χ²
                            min {DRIFT_ALERT_CONFIG.chi2MinExpected} · seed{" "}
                            {DRIFT_ALERT_CONFIG.randomSeed}
                        </dd>
                    </div>
                </dl>
            </section>

            {/* 3-scenario validation summary */}
            <section aria-labelledby="drift-scenarios-title">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                        <h4
                            id="drift-scenarios-title"
                            className="font-display text-lg font-semibold text-ink"
                        >
                            3-scenario validation &amp; BH-FDR filtering
                        </h4>
                        <p className="mt-1 text-sm text-ink-muted">
                            In both normal baselines, 6 raw{" "}
                            <span className="numeric">p &lt; 0.05</span> flags drop to{" "}
                            <strong className="text-ink">0</strong> after BH-FDR; in the drifted
                            scenario, 15 raw flags narrow to the exact{" "}
                            <strong className="text-ink">10</strong> injected features.
                        </p>
                    </div>
                </div>

                <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-surface shadow-soft">
                    <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-border bg-surface-muted/70 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                <th scope="col" className="px-4 py-3 sm:px-5">
                                    Scenario
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    Rows (Ref / Comp)
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    Sig / Mod / None
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    Elevated
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    Raw p → BH-FDR q
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    Low power
                                </th>
                                <th scope="col" className="px-4 py-3 text-right sm:px-5">
                                    Dataset status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {DRIFT_SCENARIO_SUMMARY.map((item) => {
                                const exitCode =
                                    item.datasetStatus === "DRIFT_DETECTED" ? 1 : 0;
                                return (
                                    <tr
                                        key={item.scenario}
                                        className={
                                            item.scenario === "drifted"
                                                ? "bg-accent-soft/25 font-medium"
                                                : ""
                                        }
                                    >
                                        <th scope="row" className="px-4 py-3.5 sm:px-5">
                                            <p className="font-semibold text-ink">{item.label}</p>
                                            <p className="numeric mt-0.5 text-xs font-normal text-ink-muted">
                                                {item.comparisonDataset} · exit {exitCode}
                                            </p>
                                        </th>
                                        <td className="numeric whitespace-nowrap px-3 py-3.5 text-right text-ink-muted">
                                            {formatNumber(item.referenceRows)} /{" "}
                                            {formatNumber(item.comparisonRows)}
                                        </td>
                                        <td className="numeric whitespace-nowrap px-3 py-3.5 text-right text-ink">
                                            {item.significantCount} / {item.moderateCount} /{" "}
                                            {item.noDriftCount}
                                        </td>
                                        <td className="numeric whitespace-nowrap px-3 py-3.5 text-right text-ink-muted">
                                            {formatPercent(item.elevatedRatio * 100, 2)}
                                        </td>
                                        <td className="numeric whitespace-nowrap px-3 py-3.5 text-right text-ink">
                                            {item.rawSignificantCount} → {item.fdrSignificantCount}
                                        </td>
                                        <td className="numeric px-3 py-3.5 text-right text-ink-muted">
                                            {item.lowPowerWarningCount}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3.5 text-right sm:px-5">
                                            <StatusBadge
                                                variant={datasetStatusVariant(item.datasetStatus)}
                                            >
                                                {item.datasetStatus}
                                            </StatusBadge>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Prediction drift */}
            <section aria-labelledby="prediction-drift-title">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4
                        id="prediction-drift-title"
                        className="font-display text-lg font-semibold text-ink"
                    >
                        Prediction drift (predicted_sale_price_usd)
                    </h4>
                    <p className="numeric text-xs text-ink-muted">
                        Ref median {formatUsd(PREDICTION_DRIFT_REFERENCE.medianUsd, 2)} · mean{" "}
                        {formatUsd(PREDICTION_DRIFT_REFERENCE.meanUsd, 2)} · P10–P90{" "}
                        {formatUsd(PREDICTION_DRIFT_REFERENCE.p10Usd)}–
                        {formatUsd(PREDICTION_DRIFT_REFERENCE.p90Usd)}
                    </p>
                </div>

                <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-surface shadow-soft">
                    <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-border bg-surface-muted/70 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                <th scope="col" className="px-4 py-3 sm:px-5">
                                    Scenario
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    Median (Mean)
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    P10–P90
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    PSI
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    KS (p-value)
                                </th>
                                <th scope="col" className="px-4 py-3 text-right sm:px-5">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {PREDICTION_DRIFT_ROWS.map((row) => (
                                <tr key={row.scenario}>
                                    <th
                                        scope="row"
                                        className="px-4 py-3.5 font-semibold text-ink sm:px-5"
                                    >
                                        {SCENARIO_LABEL[row.scenario] ?? row.scenario}
                                    </th>
                                    <td className="numeric whitespace-nowrap px-3 py-3.5 text-right text-ink">
                                        {formatUsd(row.medianUsd, 2)}
                                        <span className="block text-xs font-normal text-ink-muted">
                                            mean {formatUsd(row.meanUsd, 2)}
                                        </span>
                                    </td>
                                    <td className="numeric whitespace-nowrap px-3 py-3.5 text-right text-ink-muted">
                                        {formatUsd(row.p10Usd)}–{formatUsd(row.p90Usd)}
                                    </td>
                                    <td
                                        className={`numeric px-3 py-3.5 text-right font-semibold ${row.status === "SIGNIFICANT_DRIFT"
                                            ? "text-danger-text"
                                            : "text-ink"
                                            }`}
                                    >
                                        {row.psi.toFixed(4)}
                                    </td>
                                    <td className="numeric whitespace-nowrap px-3 py-3.5 text-right text-ink-muted">
                                        {row.ksStat.toFixed(4)} ({formatPValue(row.pValue)})
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3.5 text-right sm:px-5">
                                        <StatusBadge variant={driftStatusVariant(row.status)}>
                                            {row.status}
                                        </StatusBadge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="measure mt-2 text-xs leading-relaxed text-ink-muted">
                    {PREDICTION_DRIFT_REFERENCE.note}
                </p>
            </section>

            {/* Primary table: 10 injected drift features */}
            <section aria-labelledby="drift-injected-title">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h4
                            id="drift-injected-title"
                            className="font-display text-lg font-semibold text-ink"
                        >
                            10 injected drift features (sensitivity check)
                        </h4>
                        <p className="mt-1 text-sm text-ink-muted">
                            Remaining 69 features in the drifted batch stay{" "}
                            <span className="numeric">NO_DRIFT</span> (highest non-injected PSI
                            example: <span className="numeric">HouseStyle</span> at{" "}
                            <span className="numeric">0.0429</span>).
                        </p>
                    </div>
                    <StatusBadge variant="danger">10 / 10 detected</StatusBadge>
                </div>

                <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-surface shadow-soft">
                    <table className="w-full min-w-[54rem] border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-border bg-surface-muted/70 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                <th scope="col" className="px-4 py-3 sm:px-5">
                                    Feature &amp; distribution shift
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    IID PSI
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    Normal PSI
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    Drifted PSI
                                </th>
                                <th scope="col" className="px-3 py-3 text-right">
                                    Effect size
                                </th>
                                <th scope="col" className="px-4 py-3 text-right sm:px-5">
                                    p / BH-FDR q
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {INJECTED_DRIFT_FEATURES.map((item) => (
                                <tr key={item.feature}>
                                    <th scope="row" className="px-4 py-3.5 sm:px-5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="numeric font-semibold text-ink">
                                                {item.feature}
                                            </span>
                                            <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                                                {item.type}
                                            </span>
                                            {item.lowPowerWarning ? (
                                                <StatusBadge variant="warning" dot={false}>
                                                    ! low_power
                                                </StatusBadge>
                                            ) : null}
                                        </div>
                                        <p className="mt-1 text-xs font-normal text-ink-muted">
                                            {item.transformation}
                                        </p>
                                        <p className="numeric mt-0.5 text-xs font-normal text-ink">
                                            {item.shiftSummary}
                                            {item.unseenCategories > 0
                                                ? ` · ${item.unseenCategories} unseen cat.`
                                                : ""}
                                        </p>
                                    </th>
                                    <td
                                        className={`numeric whitespace-nowrap px-3 py-3.5 text-right ${item.normalIidPsi >=
                                            DRIFT_ALERT_CONFIG.psiModerateThreshold
                                            ? "font-semibold text-warning-text"
                                            : "text-ink-muted"
                                            }`}
                                    >
                                        {item.normalIidPsi.toFixed(4)}
                                    </td>
                                    <td className="numeric whitespace-nowrap px-3 py-3.5 text-right text-ink-muted">
                                        {item.normalPsi.toFixed(4)}
                                    </td>
                                    <td className="numeric whitespace-nowrap px-3 py-3.5 text-right font-semibold text-danger-text">
                                        {item.driftedPsi.toFixed(4)}
                                    </td>
                                    <td
                                        className="numeric whitespace-nowrap px-3 py-3.5 text-right text-ink"
                                        title={
                                            item.statName === "chi2_stat"
                                                ? `chi2 = ${item.statValue.toFixed(2)}`
                                                : undefined
                                        }
                                    >
                                        <span className="text-xs text-ink-muted">
                                            {formatEffectLabel(item.effectSizeName)}
                                        </span>{" "}
                                        {item.effectSizeValue.toFixed(4)}
                                    </td>
                                    <td className="numeric whitespace-nowrap px-4 py-3.5 text-right text-ink-muted sm:px-5">
                                        {formatPValue(item.pValue)} / {formatPValue(item.qValue)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Secondary expandable diagnostics (native details, zero client JS) */}
            <div className="space-y-3">
                <details className="group rounded-2xl border border-border bg-surface shadow-soft">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-ink">
                        <span>
                            Specificity check: 6 untouched control features (max PSI{" "}
                            <span className="numeric">{maxControlPsi.toFixed(4)}</span>)
                        </span>
                        <StatusBadge variant="success">6 / 6 NO_DRIFT</StatusBadge>
                    </summary>
                    <div className="border-t border-border p-4 sm:p-5">
                        <div className="overflow-x-auto rounded-xl border border-border">
                            <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-surface-muted/70 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                        <th scope="col" className="px-4 py-2.5">
                                            Feature
                                        </th>
                                        <th scope="col" className="px-3 py-2.5 text-right">
                                            IID PSI
                                        </th>
                                        <th scope="col" className="px-3 py-2.5 text-right">
                                            Normal PSI
                                        </th>
                                        <th scope="col" className="px-3 py-2.5 text-right">
                                            Drifted PSI
                                        </th>
                                        <th scope="col" className="px-3 py-2.5 text-right">
                                            Effect size
                                        </th>
                                        <th scope="col" className="px-4 py-2.5 text-right">
                                            p / q (drifted)
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {CONTROL_FEATURES.map((item) => (
                                        <tr key={item.feature}>
                                            <th scope="row" className="px-4 py-2.5">
                                                <span className="numeric font-semibold text-ink">
                                                    {item.feature}
                                                </span>{" "}
                                                <span className="text-xs font-normal text-ink-muted">
                                                    ({item.type})
                                                </span>
                                            </th>
                                            <td className="numeric px-3 py-2.5 text-right text-ink-muted">
                                                {item.normalIidPsi.toFixed(4)}
                                            </td>
                                            <td className="numeric px-3 py-2.5 text-right text-ink-muted">
                                                {item.normalPsi.toFixed(4)}
                                            </td>
                                            <td className="numeric px-3 py-2.5 text-right text-ink">
                                                {item.driftedPsi.toFixed(4)}
                                            </td>
                                            <td className="numeric whitespace-nowrap px-3 py-2.5 text-right text-ink-muted">
                                                {formatEffectLabel(item.effectSizeName)}{" "}
                                                {item.effectSizeValue.toFixed(4)}
                                            </td>
                                            <td className="numeric whitespace-nowrap px-4 py-2.5 text-right text-ink-muted">
                                                {formatPValue(item.pValue)} /{" "}
                                                {formatPValue(item.qValueDrifted)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </details>

                <details className="group rounded-2xl border border-border bg-surface shadow-soft">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-ink">
                        <span>
                            Finite-sample note: 2 MODERATE_DRIFT flags in normal_iid (n = 219)
                        </span>
                        <StatusBadge variant="warning">0 BH-FDR rejections</StatusBadge>
                    </summary>
                    <div className="border-t border-border p-4 sm:p-5">
                        <p className="measure mb-3 text-xs leading-relaxed text-ink-muted">
                            Explains why the <span className="numeric">normal_iid</span> summary
                            row reports <span className="numeric">2</span> moderate PSI flags:
                            both reflect missingness fluctuation in the smaller holdout split and
                            neither survives BH-FDR adjustment.
                        </p>
                        <div className="overflow-x-auto rounded-xl border border-border">
                            <table className="w-full min-w-[38rem] border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-surface-muted/70 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                        <th scope="col" className="px-4 py-2.5">
                                            Feature
                                        </th>
                                        <th scope="col" className="px-3 py-2.5 text-right">
                                            PSI
                                        </th>
                                        <th scope="col" className="px-3 py-2.5 text-right">
                                            Effect size
                                        </th>
                                        <th scope="col" className="px-3 py-2.5 text-right">
                                            Missingness shift
                                        </th>
                                        <th scope="col" className="px-4 py-2.5 text-right">
                                            p / q
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {NORMAL_IID_MODERATE_FEATURES.map((item) => (
                                        <tr key={item.feature}>
                                            <th scope="row" className="px-4 py-2.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="numeric font-semibold text-ink">
                                                        {item.feature}
                                                    </span>
                                                    {item.lowPowerWarning ? (
                                                        <StatusBadge variant="warning" dot={false}>
                                                            ! low_power
                                                        </StatusBadge>
                                                    ) : null}
                                                </div>
                                            </th>
                                            <td className="numeric px-3 py-2.5 text-right font-semibold text-warning-text">
                                                {item.psi.toFixed(4)}
                                            </td>
                                            <td className="numeric whitespace-nowrap px-3 py-2.5 text-right text-ink-muted">
                                                {formatEffectLabel(item.effectSizeName)}{" "}
                                                {item.effectSizeValue.toFixed(4)}
                                            </td>
                                            <td className="numeric whitespace-nowrap px-3 py-2.5 text-right text-ink-muted">
                                                {item.missingShift}
                                            </td>
                                            <td className="numeric whitespace-nowrap px-4 py-2.5 text-right text-ink-muted">
                                                {formatPValue(item.pValue)} /{" "}
                                                {formatPValue(item.qValue)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </details>

                <details className="group rounded-2xl border border-border bg-surface shadow-soft">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-ink">
                        <span>
                            BH-FDR in action: 5 raw p &lt; 0.05 features filtered in drifted
                        </span>
                        <StatusBadge variant="neutral">15 raw → 10 q &lt; 0.05</StatusBadge>
                    </summary>
                    <div className="border-t border-border p-4 sm:p-5">
                        <div className="overflow-x-auto rounded-xl border border-border">
                            <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-surface-muted/70 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                        <th scope="col" className="px-4 py-2.5">
                                            Feature
                                        </th>
                                        <th scope="col" className="px-3 py-2.5 text-right">
                                            PSI
                                        </th>
                                        <th scope="col" className="px-3 py-2.5 text-right">
                                            Effect size
                                        </th>
                                        <th scope="col" className="px-3 py-2.5 text-right">
                                            Raw p
                                        </th>
                                        <th scope="col" className="px-4 py-2.5 text-right">
                                            BH-FDR q
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {FDR_FILTERED_DRIFTED_EXAMPLES.map((item) => (
                                        <tr key={item.feature}>
                                            <th
                                                scope="row"
                                                className="numeric px-4 py-2.5 font-semibold text-ink"
                                            >
                                                {item.feature}
                                            </th>
                                            <td className="numeric px-3 py-2.5 text-right text-ink-muted">
                                                {item.psi.toFixed(4)}
                                            </td>
                                            <td className="numeric whitespace-nowrap px-3 py-2.5 text-right text-ink-muted">
                                                {formatEffectLabel(item.effectSizeName)}{" "}
                                                {item.effectSizeValue.toFixed(4)}
                                            </td>
                                            <td className="numeric px-3 py-2.5 text-right text-ink">
                                                {formatPValue(item.pValue)}
                                            </td>
                                            <td className="numeric px-4 py-2.5 text-right font-semibold text-ink-muted">
                                                {formatPValue(item.qValue)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </details>
            </div>

            {/* Verified drift figures */}
            <section aria-labelledby="drift-figures-title">
                <h4
                    id="drift-figures-title"
                    className="font-display text-lg font-semibold text-ink"
                >
                    Saved drift plots
                </h4>
                <p className="mt-1 text-sm text-ink-muted">
                    Click any figure to open the full-screen viewer with Fit, 100%, and 200% zoom.
                </p>

                <div className="mt-4 grid gap-6 md:grid-cols-2">
                    {DRIFT_FIGURES.map((figure) => (
                        <LightboxModal
                            key={figure.id}
                            src={figure.src}
                            alt={figure.alt}
                            title={figure.title}
                            caption={figure.caption}
                            thumbSizes="(min-width: 768px) 46vw, 94vw"
                        />
                    ))}
                </div>
            </section>

            {/* Saved drift report screenshot */}
            {driftReportScreenshot ? (
                <section
                    aria-labelledby="drift-report-shot-title"
                    className="rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6"
                >
                    <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
                        <div>
                            <h4
                                id="drift-report-shot-title"
                                className="font-display text-lg font-semibold text-ink"
                            >
                                {driftReportScreenshot.title}
                            </h4>
                            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                                {driftReportScreenshot.caption} Open the GitHub repository to
                                inspect the full machine-readable drift report artifacts and
                                evaluation script.
                            </p>
                            <div className="mt-4">
                                <ButtonLink href={repoUrl} variant="secondary">
                                    Inspect drift scripts on GitHub
                                </ButtonLink>
                            </div>
                        </div>

                        <LightboxModal
                            src={driftReportScreenshot.src}
                            alt={driftReportScreenshot.alt}
                            title={driftReportScreenshot.title}
                            thumbSizes="(min-width: 768px) 42vw, 94vw"
                        />
                    </div>
                </section>
            ) : null}

            {/* Limitations & architectural boundary */}
            <section
                aria-labelledby="drift-limitations-title"
                className="rounded-2xl border border-border bg-surface-muted/45 p-5 sm:p-6"
            >
                <div className="max-w-3xl">
                    <h4
                        id="drift-limitations-title"
                        className="font-display text-lg font-semibold text-ink"
                    >
                        Statistical limitations &amp; why Pushgateway is deferred
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                        Live traffic shifts already appear in Grafana histograms; keeping formal
                        PSI, KS, and Chi-Square diagnostics in an offline batch runner preserves
                        FastAPI latency and Prometheus cardinality. Scheduled Pushgateway export
                        of scalar PSI gauges is deferred as future work.
                    </p>
                </div>

                <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {DRIFT_LIMITATIONS.map((entry) => {
                        const { title, detail } = splitLimitation(entry);
                        return (
                            <li
                                key={title}
                                className="rounded-xl border border-border bg-surface p-4"
                            >
                                <p className="text-sm font-semibold text-ink">{title}</p>
                                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                                    {detail}
                                </p>
                            </li>
                        );
                    })}
                </ul>
            </section>
        </div>
    );
}