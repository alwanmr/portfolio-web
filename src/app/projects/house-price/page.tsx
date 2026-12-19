import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchitectureTab } from "@/components/house-price/ArchitectureTab";
import { ArtifactsTab } from "@/components/house-price/ArtifactsTab";
import { DriftTab } from "@/components/house-price/DriftTab";
import { EvidenceTabs } from "@/components/house-price/EvidenceTabs";
import {
    MetricsGatesTab,
    type HoldoutSampleSnapshot,
} from "@/components/house-price/MetricsGatesTab";
import { PredictorWorkbench } from "@/components/house-price/PredictorWorkbench";
import { buildDisplayDrivers } from "@/components/house-price/driverUtils";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { MetricCard } from "@/components/ui/MetricCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getProjectBySlug } from "@/data/projects";
import { formatNumber, formatUsd } from "@/lib/format";
import {
    DEFAULT_PRESET_ID,
    PRESETS,
    RAW_FEATURE_NAMES,
    compareToActual,
    explainPrediction,
    getMetricsAndGates,
    getModelSummary,
    getPresetFeatures,
    predict,
} from "@/lib/house-price/predict";

export const metadata: Metadata = {
    title: "House Price Prediction — End-to-End MLOps Pipeline",
    description:
        "Interactive MLOps case study on Ames housing prices: Lasso regression with live browser inference, automated quality gates, MLflow registry lifecycle, monitoring, and statistical drift detection.",
    openGraph: {
        title: "House Price Prediction — End-to-End MLOps Pipeline",
        description:
            "Try all 79 Ames housing features live in your browser and inspect quality gates, MLOps lifecycle captures, and statistical drift plots.",
        type: "article",
    },
};

const LIMITATIONS = [
    {
        title: "Historical Ames scope",
        detail:
            "Trained on the Ames Housing dataset; estimates reflect historical local market patterns and do not adjust for inflation, interest rates, or geospatial coordinates outside those neighborhoods.",
    },
    {
        title: "Log-linear additive model",
        detail:
            "Lasso provides strong interpretability and sparse active weights, but assumes linear additivity in log1p price space and cannot capture complex non-linear interactions like tree ensembles can.",
    },
    {
        title: "Independent input sliders",
        detail:
            "Each estimator control modifies a single raw feature without automatically reconciling coupled columns (for example, changing GrLivArea does not rescale 1stFlrSF or 2ndFlrSF).",
    },
    {
        title: "Tail extrapolation & luxury shift",
        detail:
            "Homes exceeding the training 90th percentile on price, living area, basement area, or quality have sparser coverage; the distribution check flags these estimates as less certain.",
    },
];

export default function HousePriceProjectPage() {
    const project = getProjectBySlug("house-price");
    if (!project) notFound();

    const metrics = getMetricsAndGates();
    const model = getModelSummary();
    const testRows = metrics.splitSizes.test ?? 0;

    // Single representative holdout sample (explicitly contrasted with full test MAE).
    const holdoutPreset = PRESETS.find((p) => p.actualSalePrice !== null) ?? null;
    const holdoutSample: HoldoutSampleSnapshot | null =
        holdoutPreset && holdoutPreset.actualSalePrice !== null
            ? (() => {
                const prediction = predict(holdoutPreset.features);
                const { errorUsd, errorPct } = compareToActual(
                    prediction.usdPred,
                    holdoutPreset.actualSalePrice,
                );
                return {
                    label: holdoutPreset.label,
                    amesId: holdoutPreset.amesId,
                    predictedUsd: prediction.usdPred,
                    actualUsd: holdoutPreset.actualSalePrice,
                    errorUsd,
                    errorPct,
                };
            })()
            : null;

    // Real default preset input & computed output for the Architecture payload viewer.
    const sampleFeatures = getPresetFeatures(DEFAULT_PRESET_ID);
    const sampleExplanation = explainPrediction(sampleFeatures);
    const sampleDrivers = buildDisplayDrivers(sampleExplanation, sampleFeatures, 5);
    const sampleInputJson = JSON.stringify(
        Object.fromEntries(RAW_FEATURE_NAMES.map((name) => [name, sampleFeatures[name]])),
        null,
        2,
    );
    const sampleOutputJson = JSON.stringify(
        {
            usdPred: sampleExplanation.usdPred,
            logPred: sampleExplanation.logPred,
            referenceUsd: sampleExplanation.referenceUsd,
            luxuryShift: {
                level: sampleExplanation.luxuryShift.level,
                exceededCount: sampleExplanation.luxuryShift.exceededCount,
            },
            topDrivers: sampleDrivers.map((d) => ({
                label: d.label,
                features: d.features,
                deltaLog: d.deltaLog,
                deltaUsd: d.deltaUsd,
            })),
        },
        null,
        2,
    );

    const pytestMetric = project.metrics.find((m) => m.label === "Tests");

    const evidenceTabs = [
        {
            id: "metrics-gates",
            label: "Metrics & Quality Gates",
            badge: `${metrics.gatesPassed}/${metrics.gatesTotal}`,
            content: (
                <MetricsGatesTab
                    metrics={metrics}
                    model={model}
                    holdoutSample={holdoutSample}
                />
            ),
        },
        {
            id: "architecture",
            label: "Architecture & Payloads",
            content: (
                <ArchitectureTab
                    tags={project.tags}
                    repoUrl={project.repoUrl}
                    inputJson={sampleInputJson}
                    outputJson={sampleOutputJson}
                    nRawFeatures={model.nRawFeatures}
                    nEncodedFeatures={model.nEncodedFeatures}
                    nActiveDisplay={model.nActiveDisplay}
                />
            ),
        },
        {
            id: "drift",
            label: "Drift Detection",
            badge: "79 feat",
            content: <DriftTab repoUrl={project.repoUrl} />,
        },
        {
            id: "artifacts",
            label: "Screenshots & Figures",
            badge: "11",
            content: <ArtifactsTab />,
        },
    ];

    return (
        <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-8">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-muted">
                <ol className="flex flex-wrap items-center gap-2">
                    <li>
                        <Link href="/" className="hover:text-ink">
                            Home
                        </Link>
                    </li>
                    <li aria-hidden="true">/</li>
                    <li>
                        <Link href="/#projects" className="hover:text-ink">
                            Projects
                        </Link>
                    </li>
                    <li aria-hidden="true">/</li>
                    <li aria-current="page" className="font-medium text-ink">
                        House Price Prediction
                    </li>
                </ol>
            </nav>

            {/* Hero */}
            <section aria-labelledby="case-study-title">
                <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge variant="neutral" dot={false}>
                        {project.category}
                    </StatusBadge>
                    <StatusBadge variant="success">Live browser inference</StatusBadge>
                    <StatusBadge variant={metrics.allGatesPassed ? "success" : "danger"}>
                        Quality Gates {metrics.gatesPassed} / {metrics.gatesTotal}
                    </StatusBadge>
                </div>

                <h1
                    id="case-study-title"
                    className="mt-4 max-w-4xl font-display text-[clamp(2.1rem,1.4rem+3vw,3.5rem)] font-semibold leading-[1.1] text-ink"
                >
                    {project.title}
                </h1>

                <p className="measure mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
                    {project.summary}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <ButtonLink href="#estimator" variant="primary">
                        Try live estimator
                    </ButtonLink>
                    <ButtonLink href="#evidence" variant="secondary">
                        Inspect evidence &amp; gates
                    </ButtonLink>
                    <ButtonLink href={project.repoUrl} variant="secondary">
                        Source on GitHub
                    </ButtonLink>
                </div>

                {/* Verified KPI strip */}
                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
                    <MetricCard
                        label="Test MAE"
                        value={formatUsd(metrics.test.mae, 2)}
                        hint={`Holdout (${formatNumber(testRows)} homes)`}
                        tone="accent"
                    />
                    <MetricCard
                        label="Test RMSE"
                        value={formatUsd(metrics.test.rmse, 2)}
                        hint={`Holdout (${formatNumber(testRows)} homes)`}
                    />
                    <MetricCard
                        label="Test R²"
                        value={metrics.test.r2.toFixed(4)}
                        hint={`Holdout (${formatNumber(testRows)} homes)`}
                    />
                    <MetricCard
                        label="Quality Gates"
                        value={`${metrics.gatesPassed} / ${metrics.gatesTotal}`}
                        hint="QG-01 to QG-05 passed"
                        tone="accent"
                    />
                    <MetricCard
                        label="Active Features"
                        value={`${model.nActiveDisplay} / ${model.nEncodedFeatures}`}
                        hint={`${model.nRawFeatures} raw inputs`}
                    />
                    {pytestMetric ? (
                        <MetricCard
                            label="Tests"
                            value={pytestMetric.value}
                            hint={pytestMetric.hint}
                        />
                    ) : null}
                </div>
            </section>

            {/* Live interactive estimator */}
            <div className="mt-16 border-t border-border pt-14 sm:mt-20 sm:pt-16">
                <PredictorWorkbench />
            </div>

            {/* 4 Evidence Tabs */}
            <section
                id="evidence"
                aria-labelledby="evidence-title"
                className="mt-16 scroll-mt-20 border-t border-border pt-14 sm:mt-20 sm:pt-16"
            >
                <SectionHeader
                    id="evidence-title"
                    eyebrow="Verification & engineering"
                    title="Evidence behind the estimator"
                    subtitle="Review holdout accuracy, automated quality gates, the shared pipeline architecture, statistical drift monitoring, and all 11 saved verification captures."
                />

                <div className="mt-8">
                    <EvidenceTabs tabs={evidenceTabs} defaultTabId="metrics-gates" />
                </div>
            </section>

            {/* Honest limitations */}
            <section
                id="limitations"
                aria-labelledby="limitations-title"
                className="mt-16 scroll-mt-20 border-t border-border pt-14 sm:mt-20 sm:pt-16"
            >
                <SectionHeader
                    id="limitations-title"
                    eyebrow="Scope & caveats"
                    title="Known limitations & honest tradeoffs"
                    subtitle="Explicit boundaries to keep in mind when interpreting predictions from this case study."
                />

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    {LIMITATIONS.map((item) => (
                        <div
                            key={item.title}
                            className="rounded-2xl border border-border bg-surface p-5 shadow-soft"
                        >
                            <h3 className="font-display text-lg font-semibold text-ink">
                                {item.title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                                {item.detail}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Closing CTA */}
            <section
                aria-labelledby="next-cta-title"
                className="mt-16 rounded-3xl border border-border bg-accent-soft/55 p-6 shadow-soft sm:mt-20 sm:p-8"
            >
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="max-w-2xl">
                        <h2
                            id="next-cta-title"
                            className="font-display text-2xl font-semibold text-ink"
                        >
                            Explore the source code or talk ML systems
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
                            Inspect the full Python training pipeline, FastAPI server, Docker setup,
                            Prometheus rules, and pytest suite on GitHub — or return to the
                            portfolio overview.
                        </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-3">
                        <ButtonLink href={project.repoUrl} variant="primary">
                            Open GitHub repo
                        </ButtonLink>
                        <ButtonLink href="/#projects" variant="secondary">
                            Back to projects
                        </ButtonLink>
                        <ButtonLink href="/#contact" variant="secondary">
                            Contact
                        </ButtonLink>
                    </div>
                </div>
            </section>
        </div>
    );
}