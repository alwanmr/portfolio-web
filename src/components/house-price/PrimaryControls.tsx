"use client";

import { useId } from "react";
import {
    getCategoricalOptions,
    getNumericSummary,
    type FeatureInput,
} from "@/lib/house-price/predict";
import { RangeField, SelectField } from "./FieldControls";
import { PRIMARY_CONTROLS, fieldLabel, optionLabel } from "./featureConfig";

interface PrimaryControlsProps {
    features: FeatureInput;
    onPatch: (name: string, value: number | string) => void;
}

/** The 9 always-visible controls. Each one patches a single field. */
export function PrimaryControls({ features, onPatch }: PrimaryControlsProps) {
    const baseId = useId();

    return (
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            {PRIMARY_CONTROLS.map((control, index) => {
                const id = `${baseId}-${control.name}`;
                const label = fieldLabel(control.name);
                // Odd last item spans the row so the grid stays balanced.
                const span = index === PRIMARY_CONTROLS.length - 1 ? "sm:col-span-2" : "";

                if (control.type === "select") {
                    return (
                        <div key={control.name} className={`min-w-0 ${span}`}>
                            <SelectField
                                id={id}
                                label={label}
                                value={String(features[control.name] ?? "")}
                                options={getCategoricalOptions(control.name).map((option) => ({
                                    value: option,
                                    label: optionLabel(control.name, option),
                                }))}
                                onChange={(value) => onPatch(control.name, value)}
                            />
                        </div>
                    );
                }

                const summary = getNumericSummary(control.name);
                const value = Number(features[control.name]);
                if (!summary || !Number.isFinite(value)) return null;

                return (
                    <div key={control.name} className={`min-w-0 ${span}`}>
                        <RangeField
                            id={id}
                            label={label}
                            value={value}
                            valueText={control.format ? control.format(value) : String(value)}
                            min={summary.min}
                            max={summary.max}
                            step={control.step ?? 1}
                            onChange={(next) => onPatch(control.name, next)}
                        />
                    </div>
                );
            })}
        </div>
    );
}