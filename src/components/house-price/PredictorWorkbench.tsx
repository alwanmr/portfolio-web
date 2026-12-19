"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CodePayloadViewer } from "@/components/ui/CodePayloadViewer";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatUsd } from "@/lib/format";
import {
    DEFAULT_PRESET_ID,
    PRESETS,
    RAW_FEATURE_NAMES,
    compareToActual,
    explainPrediction,
    getMetricsAndGates,
    getPresetFeatures,
    predict,
    validateFeatures,
    type FeatureInput,
} from "@/lib/house-price/predict";
import { AdvancedSpecs } from "./AdvancedSpecs";
import {
    LUXURY_BADGES,
    PredictionPanel,
    type HoldoutComparison,
} from "./PredictionPanel";
import { PresetPicker } from "./PresetPicker";
import { PrimaryControls } from "./PrimaryControls";
import { buildDisplayDrivers } from "./driverUtils";

const PANEL_ID = "prediction-details";

const LEFT = "min-w-0 landscape:sm:col-start-1 lg:col-start-1";
const ASIDE =
    "min-w-0 landscape:sm:col-start-2 landscape:sm:row-span-3 landscape:sm:row-start-1 landscape:sm:sticky landscape:sm:top-20 landscape:sm:max-h-[calc(100dvh-6rem)] landscape:sm:self-start landscape:sm:overflow-y-auto lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto";

/**
 * Interactive estimator. Holds one complete 79-feature object (initialised
 * from the active preset) and patches only the field the user changes.
 */
export function PredictorWorkbench() {
    const [presetId, setPresetId] = useState(DEFAULT_PRESET_ID);
    const [features, setFeatures] = useState<FeatureInput>(() =>
        getPresetFeatures(DEFAULT_PRESET_ID),
    );
    const [barVisible, setBarVisible] = useState(false);
    const sectionRef = useRef<HTMLElement>(null);

    const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

    const presetPredictions = useMemo(
        () =>
            Object.fromEntries(
                PRESETS.map((p) => [p.id, predict(p.features).usdPred]),
            ) as Record<string, number>,
        [],
    );

    const explanation = useMemo(() => explainPrediction(features), [features]);
    const drivers = useMemo(
        () => buildDisplayDrivers(explanation, features, 5),
        [explanation, features],
    );
    const issues = useMemo(() => validateFeatures(features).issues, [features]);
    const modified = useMemo(
        () => RAW_FEATURE_NAMES.some((name) => features[name] !== preset.features[name]),
        [features, preset],
    );

    const holdout = useMemo<HoldoutComparison | null>(() => {
        if (preset.actualSalePrice === null || modified) return null;
        const { errorUsd, errorPct } = compareToActual(
            explanation.usdPred,
            preset.actualSalePrice,
        );
        const metrics = getMetricsAndGates();
        return {
            actual: preset.actualSalePrice,
            errorUsd,
            errorPct,
            testMae: metrics.test.mae,
            holdoutRows: metrics.splitSizes.test ?? 0,
        };
    }, [preset, modified, explanation.usdPred]);

    const inputJson = useMemo(
        () =>
            JSON.stringify(
                Object.fromEntries(RAW_FEATURE_NAMES.map((name) => [name, features[name]])),
                null,
                2,
            ),
        [features],
    );
    const outputJson = useMemo(
        () =>
            JSON.stringify(
                {
                    usdPred: explanation.usdPred,
                    logPred: explanation.logPred,
                    referenceUsd: explanation.referenceUsd,
                    luxuryShift: {
                        level: explanation.luxuryShift.level,
                        exceededCount: explanation.luxuryShift.exceededCount,
                    },
                    topDrivers: drivers.map((d) => ({
                        label: d.label,
                        features: d.features,
                        deltaLog: d.deltaLog,
                        deltaUsd: d.deltaUsd,
                    })),
                },
                null,
                2,
            ),
        [explanation, drivers],
    );

    const patch = useCallback((name: string, value: number | string) => {
        setFeatures((prev) => (prev[name] === value ? prev : { ...prev, [name]: value }));
    }, []);

    const selectPreset = useCallback((id: string) => {
        setPresetId(id);
        setFeatures(getPresetFeatures(id));
    }, []);

    const reset = useCallback(() => setFeatures(getPresetFeatures(presetId)), [presetId]);

    // Show the compact mobile bar only while the estimator is on screen.
    useEffect(() => {
        const element = sectionRef.current;
        if (!element || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(([entry]) =>
            setBarVisible(entry.isIntersecting),
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    const luxury = LUXURY_BADGES[explanation.luxuryShift.level];

    return (
        <section
            ref={sectionRef}
            id="estimator"
            aria-labelledby="estimator-title"
            className="scroll-mt-20 pb-24 landscape:sm:pb-0 lg:pb-0"
        >
            <SectionHeader
                id="estimator-title"
                eyebrow="Interactive estimator"
                title="Try the model in your browser"
                subtitle="All 79 inputs run through the same pipeline exported from scikit-learn, entirely client-side. No server, no API call."
                actions={<StatusBadge variant="success">Runs locally</StatusBadge>}
            />

            <div className="mt-6">
                <PresetPicker
                    presets={PRESETS}
                    activeId={presetId}
                    predictions={presetPredictions}
                    modified={modified}
                    onSelect={selectPreset}
                    onReset={reset}
                />
            </div>

            <div className="mt-6 grid gap-6 landscape:sm:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-8">
                <div className={`${LEFT} rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6`}>
                    <h3 className="font-display text-lg font-semibold text-ink">Key specifications</h3>
                    <p className="mb-5 mt-1 text-sm text-ink-muted">
                        Each control changes one input; the other 78 stay at the preset’s values.
                    </p>
                    <PrimaryControls features={features} onPatch={patch} />
                </div>

                <aside aria-label="Live prediction" className={ASIDE}>
                    <PredictionPanel
                        id={PANEL_ID}
                        usdPred={explanation.usdPred}
                        presetLabel={preset.label}
                        baselineUsd={presetPredictions[preset.id]}
                        modified={modified}
                        referenceUsd={explanation.referenceUsd}
                        luxuryShift={explanation.luxuryShift}
                        drivers={drivers}
                        issues={issues}
                        holdout={holdout}
                    />
                </aside>

                <div className={LEFT}>
                    <AdvancedSpecs features={features} onPatch={patch} />
                </div>

                <div className={LEFT}>
                    <CodePayloadViewer
                        title="View Raw JSON Payload"
                        description="The exact 79-feature object passed to predict(), and its output."
                        tabs={[
                            { id: "input", label: "Input · 79 features", code: inputJson },
                            { id: "output", label: "Prediction output", code: outputJson },
                        ]}
                        collapsible
                        defaultOpen={false}
                    />
                </div>
            </div>

            {barVisible ? (
                <div
                    role="region"
                    aria-label="Live prediction summary"
                    className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-soft backdrop-blur-sm landscape:sm:hidden lg:hidden"
                >
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                                Estimated price
                            </p>
                            <p className="numeric text-2xl font-semibold leading-tight text-ink">
                                {formatUsd(explanation.usdPred)}
                            </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                            <StatusBadge variant={luxury.variant}>{luxury.label}</StatusBadge>
                            <a
                                href={`#${PANEL_ID}`}
                                className="inline-flex min-h-8 items-center text-xs font-semibold text-accent"
                            >
                                Why this price? ↑
                            </a>
                        </div>
                    </div>
                </div>
            ) : null}
        </section>
    );
}