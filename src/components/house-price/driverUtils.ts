import type {
    FeatureInput,
    PredictionExplanation,
} from "@/lib/house-price/predict";
import { formatNumber } from "@/lib/format";
import { optionLabel } from "./featureConfig";

export interface DisplayDriver {
    key: string;
    label: string;
    /** Source features merged into this row (e.g. MoSold_sin + MoSold_cos). */
    features: string[];
    valueText: string;
    deltaLog: number;
    deltaUsd: number;
    direction: "up" | "down";
}

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

function valueTextFor(
    features: string[],
    value: number | string,
    input: FeatureInput,
): string {
    if (features.some((name) => name.startsWith("MoSold"))) {
        const month = Number(input.MoSold);
        return Number.isInteger(month) && month >= 1 && month <= 12
            ? MONTHS[month - 1]
            : "—";
    }
    if (typeof value === "number") {
        const digits = Number.isInteger(value) ? 0 : Math.abs(value) < 1 ? 3 : 1;
        return formatNumber(value, digits);
    }
    return optionLabel(features[0], value);
}

/**
 * Top-N "Why this Price?" rows. Drivers that share a label (the cyclical
 * MoSold_sin / MoSold_cos pair, both "Sale Month (seasonal)") are combined
 * into one row so the label never repeats; deltaUsd is recomputed for the sum.
 */
export function buildDisplayDrivers(
    explanation: PredictionExplanation,
    input: FeatureInput,
    limit = 5,
): DisplayDriver[] {
    const groups = new Map<
        string,
        { label: string; features: string[]; deltaLog: number; value: number | string }
    >();

    for (const driver of explanation.drivers) {
        const group = groups.get(driver.label);
        if (group) {
            group.features.push(driver.feature);
            group.deltaLog += driver.deltaLog;
        } else {
            groups.set(driver.label, {
                label: driver.label,
                features: [driver.feature],
                deltaLog: driver.deltaLog,
                value: driver.value,
            });
        }
    }

    return [...groups.values()]
        .filter((group) => Math.abs(group.deltaLog) > 1e-9)
        .sort((a, b) => Math.abs(b.deltaLog) - Math.abs(a.deltaLog))
        .slice(0, limit)
        .map((group) => ({
            key: group.features.join("+"),
            label: group.label,
            features: group.features,
            valueText: valueTextFor(group.features, group.value, input),
            deltaLog: group.deltaLog,
            deltaUsd:
                explanation.usdPred - Math.expm1(explanation.logPred - group.deltaLog),
            direction: group.deltaLog >= 0 ? "up" : "down",
        }));
}