import { ButtonLink } from "@/components/ui/ButtonLink";
import { LightboxModal } from "@/components/ui/LightboxModal";
import { DRIFT_FIGURES, SCREENSHOT_ARTIFACTS } from "./artifactsData";

interface DriftTabProps {
    repoUrl: string;
}

const DRIFT_METHODS = [
    {
        name: "PSI",
        scope: "Distribution shift magnitude",
        detail:
            "Population Stability Index measures how much a feature’s binned distribution has moved between the reference set and incoming data.",
    },
    {
        name: "KS Test",
        scope: "Continuous numeric features",
        detail:
            "Two-sample Kolmogorov–Smirnov tests flag maximum cumulative distribution divergence without assuming normality.",
    },
    {
        name: "Chi-Square + Cramér’s V",
        scope: "Categorical features",
        detail:
            "Chi-Square assesses significance across category frequencies while Cramér’s V reports effect size independent of sample count.",
    },
    {
        name: "BH-FDR Correction",
        scope: "Multiple-testing control",
        detail:
            "Benjamini–Hochberg false discovery rate adjustment controls false alarms when running hypothesis tests across all 79 features.",
    },
];

export function DriftTab({ repoUrl }: DriftTabProps) {
    const driftReportScreenshot = SCREENSHOT_ARTIFACTS.find(
        (item) => item.id === "drift-report",
    );

    return (
        <div className="space-y-8">
            <div className="max-w-3xl">
                <h3 className="font-display text-xl font-semibold text-ink">
                    Statistical drift detection across 79 features
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    Because input distributions evolve after deployment, the pipeline pairs
                    effect-size indices with multiple-testing-adjusted hypothesis tests rather
                    than relying on a single raw p-value.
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
                                {driftReportScreenshot.caption} Open the GitHub repository to inspect
                                the full machine-readable drift report artifacts and evaluation script.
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
        </div>
    );
}