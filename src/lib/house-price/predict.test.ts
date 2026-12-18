import { describe, expect, it } from "vitest";
import {
    ENCODED_LENGTH,
    PRESETS,
    RAW_FEATURE_NAMES,
    compareToActual,
    explainPrediction,
    getGoldenTestVectors,
    getMetricsAndGates,
    getModelSummary,
    getPresetFeatures,
    isCompleteFeatureSet,
    predict,
    validateFeatures,
} from "./predict";

const vectors = getGoldenTestVectors();

describe("house-price engine: golden test vector parity", () => {
    it("loads all 7 golden vectors", () => {
        expect(vectors).toHaveLength(7);
    });

    it.each(vectors.map((v) => [v.id, v] as const))(
        "%s matches scikit-learn (abs diff < $0.01)",
        (_id, vec) => {
            const { usdPred, logPred } = predict(vec.features);
            expect(Number.isFinite(usdPred)).toBe(true);
            expect(Math.abs(usdPred - vec.expectedUsd)).toBeLessThan(0.01);
            expect(Math.abs(logPred - vec.expectedLogPred)).toBeLessThan(1e-9);
        },
    );
});

describe("house-price engine: bundle integrity", () => {
    it("keeps encoder layout and coefficient counts in sync with the export", () => {
        const summary = getModelSummary();
        expect(ENCODED_LENGTH).toBe(summary.nEncodedFeatures);
        expect(RAW_FEATURE_NAMES).toHaveLength(summary.nRawFeatures);
        expect(summary.nActiveExact).toBe(127);
        expect(summary.nActiveDisplay).toBe(126);
        expect(summary.tinyCoefficients.map((c) => c.name)).toEqual(["CentralAir_Y"]);
    });

    it("reports 5/5 quality gates from the export", () => {
        const m = getMetricsAndGates();
        expect(m.gatesPassed).toBe(5);
        expect(m.gatesTotal).toBe(5);
        expect(m.allGatesPassed).toBe(true);
    });

    it("ships 4 presets as complete 79-feature objects", () => {
        expect(PRESETS.map((p) => p.id)).toEqual([
            "entry",
            "mid_market",
            "luxury",
            "holdout_real",
        ]);
        for (const preset of PRESETS) {
            expect(isCompleteFeatureSet(preset.features)).toBe(true);
        }
        expect(isCompleteFeatureSet({ ...getPresetFeatures("entry"), Alley: null })).toBe(
            false,
        );
    });

    it("returns an independent copy from getPresetFeatures", () => {
        const a = getPresetFeatures("entry");
        a.OverallQual = 10;
        expect(getPresetFeatures("entry").OverallQual).toBe(5);
    });
});

describe("house-price engine: presets, explainability, validation", () => {
    it("real holdout preset lands on the documented error", () => {
        const preset = PRESETS.find((p) => p.id === "holdout_real");
        expect(preset?.actualSalePrice).toBe(194000);
        const { usdPred } = predict(preset!.features);
        const { errorUsd, errorPct } = compareToActual(usdPred, 194000);
        expect(errorUsd).toBeCloseTo(317.45, 2);
        expect(errorPct).toBeCloseTo(0.16, 2);
    });

    it("explanation contributions add up to the prediction", () => {
        for (const preset of PRESETS) {
            const e = explainPrediction(preset.features);
            expect(e.topDrivers).toHaveLength(5);
            expect(Math.abs(e.referenceLog + e.sumDeltaLog - e.logPred)).toBeLessThan(1e-6);
            for (let i = 1; i < e.topDrivers.length; i += 1) {
                expect(Math.abs(e.topDrivers[i - 1].deltaLog)).toBeGreaterThanOrEqual(
                    Math.abs(e.topDrivers[i].deltaLog),
                );
            }
        }
    });

    it("flags the luxury preset against X_train p90 thresholds", () => {
        const luxury = explainPrediction(getPresetFeatures("luxury")).luxuryShift;
        const entry = explainPrediction(getPresetFeatures("entry")).luxuryShift;
        expect(luxury.exceededCount).toBeGreaterThan(0);
        expect(entry.level).toBe("none");
    });

    it("raising quality raises the price (monotonic sanity check)", () => {
        const base = getPresetFeatures("mid_market");
        const better = { ...base, OverallQual: 8 };
        expect(predict(better).usdPred).toBeGreaterThan(predict(base).usdPred);
    });

    it("validates presets cleanly and catches bad numerics", () => {
        expect(validateFeatures(getPresetFeatures("luxury")).ok).toBe(true);
        const bad = validateFeatures({ ...getPresetFeatures("luxury"), GrLivArea: "abc" });
        expect(bad.ok).toBe(false);
        expect(bad.issues[0].field).toBe("GrLivArea");
    });
});