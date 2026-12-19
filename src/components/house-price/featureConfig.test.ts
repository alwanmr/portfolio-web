import { describe, expect, it } from "vitest";
import { RAW_FEATURE_NAMES } from "@/lib/house-price/predict";
import {
    FIELD_GROUPS,
    FIELD_META,
    PRIMARY_CONTROLS,
    optionLabel,
} from "./featureConfig";

describe("house-price field configuration", () => {
    it("places each of the 79 raw features in exactly one accordion group", () => {
        const grouped = FIELD_GROUPS.flatMap((group) => group.fields);
        expect(grouped).toHaveLength(RAW_FEATURE_NAMES.length);
        expect(new Set(grouped).size).toBe(grouped.length);
        expect([...grouped].sort()).toEqual([...RAW_FEATURE_NAMES].sort());
        expect(FIELD_GROUPS.map((g) => g.title)).toEqual([
            "Lot & Exterior",
            "Basement",
            "Garage",
            "Porch & Pool",
            "Interior & Rooms",
            "Sale Context",
        ]);
    });

    it("has a label for every raw feature", () => {
        for (const name of RAW_FEATURE_NAMES) {
            expect(FIELD_META[name]?.label, name).toBeTruthy();
        }
    });

    it("defines the 9 primary controls on real features", () => {
        expect(PRIMARY_CONTROLS.map((c) => c.name)).toEqual([
            "OverallQual",
            "Neighborhood",
            "GrLivArea",
            "TotalBsmtSF",
            "GarageCars",
            "FullBath",
            "YearBuilt",
            "YearRemodAdd",
            "KitchenQual",
        ]);
        for (const control of PRIMARY_CONTROLS) {
            expect(RAW_FEATURE_NAMES).toContain(control.name);
        }
    });

    it("formats option labels", () => {
        expect(optionLabel("Neighborhood", "NAmes")).toBe("North Ames (NAmes)");
        expect(optionLabel("KitchenQual", "Gd")).toBe("Good (Gd)");
        expect(optionLabel("Foundation", "PConc")).toBe("PConc");
    });
});