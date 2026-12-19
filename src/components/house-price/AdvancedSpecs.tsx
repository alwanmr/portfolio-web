"use client";

import { useId } from "react";
import {
    getCategoricalOptions,
    getFeatureKind,
    getNumericSummary,
    type FeatureInput,
} from "@/lib/house-price/predict";
import { NumberField, SelectField } from "./FieldControls";
import { FIELD_GROUPS, FIELD_META, fieldLabel, optionLabel } from "./featureConfig";

interface AdvancedSpecsProps {
    features: FeatureInput;
    onPatch: (name: string, value: number | string) => void;
}

const SUMMARY =
    "flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden sm:px-5";

function Chevron({ className }: { className: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className={`size-4 shrink-0 text-ink-muted transition-transform ${className}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="m7 4 6 6-6 6" />
        </svg>
    );
}

/** Every one of the 79 raw features, grouped into collapsible sections. */
export function AdvancedSpecs({ features, onPatch }: AdvancedSpecsProps) {
    const baseId = useId();
    const total = FIELD_GROUPS.reduce((sum, group) => sum + group.fields.length, 0);

    return (
        <details className="group/all rounded-2xl border border-border bg-surface shadow-soft">
            <summary className={SUMMARY}>
                <span>
                    <span className="block font-display text-lg font-semibold text-ink">
                        Advanced Specifications (All {total} Features)
                    </span>
                    <span className="block text-sm text-ink-muted">
                        Fine-tune any raw input. Unchanged fields keep the preset values.
                    </span>
                </span>
                <Chevron className="group-open/all:rotate-90" />
            </summary>

            <div className="space-y-3 border-t border-border p-3 sm:p-4">
                {FIELD_GROUPS.map((group) => (
                    <details
                        key={group.id}
                        className="group/grp rounded-xl border border-border bg-bg/60"
                    >
                        <summary className={SUMMARY}>
                            <span className="text-base font-semibold text-ink">
                                {group.title}
                                <span className="ml-2 text-sm font-normal text-ink-muted">
                                    {group.fields.length} fields
                                </span>
                            </span>
                            <Chevron className="group-open/grp:rotate-90" />
                        </summary>

                        <div className="grid gap-x-5 gap-y-4 border-t border-border p-4 sm:grid-cols-2">
                            {group.fields.map((name) => {
                                const id = `${baseId}-${name}`;
                                const kind = getFeatureKind(name);
                                const label = fieldLabel(name);

                                if (kind === "numeric") {
                                    const summary = getNumericSummary(name);
                                    const value = Number(features[name]);
                                    const outside =
                                        !!summary && (value < summary.min || value > summary.max);
                                    return (
                                        <NumberField
                                            key={name}
                                            id={id}
                                            label={label}
                                            unit={FIELD_META[name]?.unit}
                                            value={value}
                                            outsideRange={outside}
                                            hint={
                                                summary
                                                    ? `Training range ${summary.min.toLocaleString("en-US")}–${summary.max.toLocaleString("en-US")}`
                                                    : undefined
                                            }
                                            onCommit={(next) => onPatch(name, next)}
                                        />
                                    );
                                }

                                return (
                                    <SelectField
                                        key={name}
                                        id={id}
                                        label={label}
                                        value={String(features[name] ?? "")}
                                        options={getCategoricalOptions(name).map((option) => ({
                                            value: option,
                                            label: optionLabel(name, option),
                                        }))}
                                        onChange={(next) => onPatch(name, next)}
                                    />
                                );
                            })}
                        </div>
                    </details>
                ))}
            </div>
        </details>
    );
}