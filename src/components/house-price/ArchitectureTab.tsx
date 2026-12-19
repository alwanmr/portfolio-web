import { ButtonLink } from "@/components/ui/ButtonLink";
import { CodePayloadViewer } from "@/components/ui/CodePayloadViewer";

interface ArchitectureTabProps {
    tags: string[];
    repoUrl: string;
    inputJson: string;
    outputJson: string;
    nRawFeatures: number;
    nEncodedFeatures: number;
    nActiveDisplay: number;
}

const INFERENCE_STEPS = [
    {
        step: "01",
        title: "Imputation",
        detail:
            "Coded nominal normalization (MSSubClass), structural NA handling, neighborhood-median LotFrontage, GarageYrBlt capping, and median/mode fallbacks.",
    },
    {
        step: "02",
        title: "Feature engineering",
        detail:
            "Domain interaction and composite features computed directly from formulas exported inside the model bundle.",
    },
    {
        step: "03",
        title: "Cyclical encoding",
        detail:
            "Sale month (MoSold) projected into paired sine and cosine terms to preserve December–January continuity.",
    },
    {
        step: "04",
        title: "Column transform",
        detail:
            "log1p + scaling for continuous skewed inputs, standard scaling for discrete/year/ordinal blocks, and one-hot encoding for nominals.",
    },
    {
        step: "05",
        title: "Sparse Lasso dot product",
        detail:
            "Intercept plus dot product across active non-zero coefficients in exact ColumnTransformer column order.",
    },
    {
        step: "06",
        title: "Inverse target transform",
        detail:
            "expm1(logPred) converts the log-space prediction back to estimated USD sale price.",
    },
];

const MLOPS_LAYERS = [
    {
        stage: "Training & Gates",
        summary:
            "Automated evaluation enforces QG-01 through QG-05. Runs that fail any threshold are blocked from promotion.",
    },
    {
        stage: "Model Registry",
        summary:
            "MLflow tracks versioned artifacts and manages the active serving alias so promotions and rollbacks stay auditable.",
    },
    {
        stage: "Zero-Restart Serving",
        summary:
            "Containerized FastAPI reloads model aliases for hot-swap promotion and rollback without restarting the service.",
    },
    {
        stage: "Monitoring & Alerts",
        summary:
            "Structured JSON logs feed operational visibility alongside Prometheus alert rules and a Grafana dashboard.",
    },
    {
        stage: "Drift Detection",
        summary:
            "Monitors all 79 input features with PSI, KS tests, Chi-Square + Cramér’s V, and Benjamini–Hochberg FDR correction.",
    },
    {
        stage: "Browser Parity Export",
        summary:
            "A single JSON export drives the TypeScript inference engine on this page with zero backend calls.",
    },
];

export function ArchitectureTab({
    tags,
    repoUrl,
    inputJson,
    outputJson,
    nRawFeatures,
    nEncodedFeatures,
    nActiveDisplay,
}: ArchitectureTabProps) {
    return (
        <div className="space-y-10">
            {/* MLOps lifecycle grid */}
            <section aria-labelledby="mlops-lifecycle-title">
                <h3
                    id="mlops-lifecycle-title"
                    className="font-display text-xl font-semibold text-ink"
                >
                    End-to-end MLOps lifecycle
                </h3>
                <p className="measure mt-2 text-sm leading-relaxed text-ink-muted">
                    The regression model is one piece of a reproducible pipeline spanning
                    validation gates, registry governance, live serving, observability, and
                    statistical drift checks.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {MLOPS_LAYERS.map((layer, index) => (
                        <div
                            key={layer.stage}
                            className="rounded-2xl border border-border bg-surface p-5 shadow-soft"
                        >
                            <p className="numeric text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                                Stage {String(index + 1).padStart(2, "0")}
                            </p>
                            <h4 className="mt-2 font-display text-lg font-semibold text-ink">
                                {layer.stage}
                            </h4>
                            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                                {layer.summary}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Inference pipeline steps */}
            <section aria-labelledby="pipeline-steps-title">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3
                        id="pipeline-steps-title"
                        className="font-display text-xl font-semibold text-ink"
                    >
                        Shared inference pipeline
                    </h3>
                    <p className="numeric text-xs text-ink-muted">
                        {nRawFeatures} raw → {nEncodedFeatures} encoded → {nActiveDisplay} active
                        features
                    </p>
                </div>

                <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {INFERENCE_STEPS.map((item) => (
                        <li
                            key={item.step}
                            className="rounded-xl border border-border bg-surface/80 p-4"
                        >
                            <div className="flex items-baseline gap-2.5">
                                <span className="numeric text-xs font-semibold text-accent">
                                    {item.step}
                                </span>
                                <h4 className="font-display text-base font-semibold text-ink">
                                    {item.title}
                                </h4>
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                                {item.detail}
                            </p>
                        </li>
                    ))}
                </ol>
            </section>

            {/* Stack tags */}
            <section aria-labelledby="tech-stack-title">
                <h3 id="tech-stack-title" className="text-sm font-semibold text-ink">
                    Core stack
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                    {tags.map((tag) => (
                        <li
                            key={tag}
                            className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink"
                        >
                            {tag}
                        </li>
                    ))}
                </ul>
            </section>

            {/* Real JSON payload contract */}
            <section aria-labelledby="payload-contract-title" className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h3
                            id="payload-contract-title"
                            className="font-display text-xl font-semibold text-ink"
                        >
                            Reference input &amp; output payloads
                        </h3>
                        <p className="measure mt-1 text-sm leading-relaxed text-ink-muted">
                            Generated directly from the default preset and{" "}
                            <code className="text-xs">explainPrediction()</code> in the exported
                            pipeline. For full FastAPI routes, Docker Compose manifests, and
                            Prometheus alert configs, inspect the repository.
                        </p>
                    </div>
                    <ButtonLink href={repoUrl} variant="secondary">
                        View repository files
                    </ButtonLink>
                </div>

                <CodePayloadViewer
                    title="Exported pipeline JSON contract"
                    description="Exact 79-feature input object and computed client-side output structure."
                    tabs={[
                        { id: "sample-input", label: "Input · 79 features", code: inputJson },
                        { id: "sample-output", label: "Computed output", code: outputJson },
                    ]}
                    maxHeightClass="max-h-[26rem]"
                />
            </section>
        </div>
    );
}