"use client";

import { useId } from "react";
import type { HousePreset } from "@/lib/house-price/predict";
import { formatUsd } from "@/lib/format";

interface PresetPickerProps {
    presets: readonly HousePreset[];
    activeId: string;
    /** Model prediction per preset id (USD). */
    predictions: Record<string, number>;
    modified: boolean;
    onSelect: (id: string) => void;
    onReset: () => void;
}

export function PresetPicker({
    presets,
    activeId,
    predictions,
    modified,
    onSelect,
    onReset,
}: PresetPickerProps) {
    const groupName = useId();

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p id={`${groupName}-label`} className="text-sm font-semibold text-ink">
                    Start from an example home
                </p>
                <button
                    type="button"
                    onClick={onReset}
                    disabled={!modified}
                    className="inline-flex min-h-11 items-center rounded-full border border-border-strong bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Reset to preset
                </button>
            </div>

            <div
                role="radiogroup"
                aria-labelledby={`${groupName}-label`}
                className="snap-row mt-3 gap-3 pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0"
            >
                {presets.map((preset) => {
                    const checked = preset.id === activeId;
                    return (
                        <label key={preset.id} className="relative block w-[15rem] lg:w-auto">
                            <input
                                type="radio"
                                name={groupName}
                                value={preset.id}
                                checked={checked}
                                onChange={() => onSelect(preset.id)}
                                className="peer sr-only"
                            />
                            <span
                                className={`block h-full rounded-2xl border p-4 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${checked
                                        ? "border-accent bg-accent-soft"
                                        : "border-border bg-surface hover:border-border-strong"
                                    }`}
                            >
                                <span className="flex items-center justify-between gap-2">
                                    <span className="font-display text-base font-semibold text-ink">
                                        {preset.label}
                                    </span>
                                    {checked ? (
                                        <svg
                                            aria-hidden="true"
                                            viewBox="0 0 20 20"
                                            className="size-4 shrink-0 text-accent"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="m4 10.5 4 4 8-9" />
                                        </svg>
                                    ) : null}
                                </span>
                                <span className="mt-1 block text-xs leading-snug text-ink-muted">
                                    {preset.description}
                                </span>
                                <span className="numeric mt-3 block text-lg font-semibold text-ink">
                                    {formatUsd(predictions[preset.id] ?? 0)}
                                </span>
                                <span className="mt-0.5 block text-[11px] text-ink-muted">
                                    Model estimate
                                    {preset.amesId !== null ? ` · Ames Id ${preset.amesId}` : ""}
                                </span>
                            </span>
                        </label>
                    );
                })}
            </div>
        </div>
    );
}