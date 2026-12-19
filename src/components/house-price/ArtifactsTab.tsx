import { LightboxModal } from "@/components/ui/LightboxModal";
import {
    ARTIFACT_STAGES,
    DRIFT_FIGURES,
    SCREENSHOT_ARTIFACTS,
} from "./artifactsData";

/**
 * Full browsable gallery of all 11 verified assets under
 * `public/images/house-price/` (9 MLOps screenshots + 2 drift figures).
 */
export function ArtifactsTab() {
    return (
        <div className="space-y-10">
            <div className="max-w-3xl">
                <h3 className="font-display text-xl font-semibold text-ink">
                    Verification screenshots &amp; saved figures
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    All {SCREENSHOT_ARTIFACTS.length} operational captures and{" "}
                    {DRIFT_FIGURES.length} drift analysis plots from the pipeline run. Select any
                    thumbnail to inspect terminal output, health payloads, or dashboards at up to
                    200% zoom.
                </p>
            </div>

            {ARTIFACT_STAGES.map((stage) => {
                const items = SCREENSHOT_ARTIFACTS.filter((item) => item.stage === stage.id);
                if (items.length === 0) return null;

                return (
                    <section key={stage.id} aria-labelledby={`artifact-stage-${stage.id}`}>
                        <div className="mb-4">
                            <h4
                                id={`artifact-stage-${stage.id}`}
                                className="font-display text-lg font-semibold text-ink"
                            >
                                {stage.title}
                            </h4>
                            <p className="mt-1 text-sm text-ink-muted">{stage.description}</p>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {items.map((item) => (
                                <LightboxModal
                                    key={item.id}
                                    src={item.src}
                                    alt={item.alt}
                                    title={item.title}
                                    caption={
                                        <span>
                                            <strong className="font-semibold text-ink">{item.title}:</strong>{" "}
                                            {item.caption}
                                        </span>
                                    }
                                    thumbSizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 94vw"
                                />
                            ))}
                        </div>
                    </section>
                );
            })}

            <section
                aria-labelledby="artifact-drift-figures"
                className="border-t border-border pt-8"
            >
                <div className="mb-4">
                    <h4
                        id="artifact-drift-figures"
                        className="font-display text-lg font-semibold text-ink"
                    >
                        Statistical drift figures
                    </h4>
                    <p className="mt-1 text-sm text-ink-muted">
                        High-resolution plots accompanying the drift detection tab.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {DRIFT_FIGURES.map((figure) => (
                        <LightboxModal
                            key={figure.id}
                            src={figure.src}
                            alt={figure.alt}
                            title={figure.title}
                            caption={
                                <span>
                                    <strong className="font-semibold text-ink">{figure.title}:</strong>{" "}
                                    {figure.caption}
                                </span>
                            }
                            thumbSizes="(min-width: 768px) 46vw, 94vw"
                        />
                    ))}
                </div>
            </section>
        </div>
    );
}