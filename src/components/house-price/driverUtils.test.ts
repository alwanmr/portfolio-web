import { describe, expect, it } from "vitest";
import {
    PRESETS,
    explainPrediction,
    type PredictionExplanation,
    type PriceDriver,
} from "@/lib/house-price/predict";
import { buildDisplayDrivers } from "./driverUtils";

function driver(feature: string, label: string, deltaLog: number): PriceDriver {
    return {
        feature,
        label,
        value: 1,
        deltaLog,
        deltaUsd: 0,
        direction: deltaLog >= 0 ? "up" : "down",
    };
}

describe("buildDisplayDrivers", () => {
    it("merges MoSold_sin and MoSold_cos into one Sale Month row", () => {
        const explanation = {
            usdPred: 200000,
            logPred: Math.log1p(200000),
            drivers: [
                driver("MoSold_sin", "Sale Month (seasonal)", 0.05),
                driver("GrLivArea", "Above-Ground Living Area", 0.04),
                driver("MoSold_cos", "Sale Month (seasonal)", 0.04),
                driver("OverallQual", "Overall Quality", -0.03),
            ],
        } as unknown as PredictionExplanation;

        const rows = buildDisplayDrivers(explanation, { MoSold: 6 }, 5);
        const months = rows.filter((r) => r.label === "Sale Month (seasonal)");

        expect(months).toHaveLength(1);
        expect(months[0].features).toEqual(["MoSold_sin", "MoSold_cos"]);
        expect(months[0].deltaLog).toBeCloseTo(0.09, 12);
        expect(months[0].valueText).toBe("June");
        expect(rows.map((r) => r.label)).toEqual([
            "Sale Month (seasonal)",
            "Above-Ground Living Area",
            "Overall Quality",
        ]);
    });

    it("returns at most 5 unique, sorted drivers for every preset", () => {
        for (const preset of PRESETS) {
            const explanation = explainPrediction(preset.features);
            const rows = buildDisplayDrivers(explanation, preset.features, 5);
            const labels = rows.map((r) => r.label);

            expect(rows.length).toBeGreaterThan(0);
            expect(rows.length).toBeLessThanOrEqual(5);
            expect(new Set(labels).size).toBe(labels.length);
            for (let i = 1; i < rows.length; i += 1) {
                expect(Math.abs(rows[i - 1].deltaLog)).toBeGreaterThanOrEqual(
                    Math.abs(rows[i].deltaLog),
                );
            }
        }
    });
});