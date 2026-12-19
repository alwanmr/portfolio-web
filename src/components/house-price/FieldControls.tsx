"use client";

import { useState } from "react";

const LABEL = "text-sm font-medium text-ink";
const CONTROL =
    "min-h-11 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-ink";

interface RangeFieldProps {
    id: string;
    label: string;
    value: number;
    valueText: string;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
}

/** Slider with a live tabular readout and an out-of-range hint. */
export function RangeField({
    id,
    label,
    value,
    valueText,
    min,
    max,
    step,
    onChange,
}: RangeFieldProps) {
    const outside = value < min || value > max;

    return (
        <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className={LABEL}>
                    {label}
                </label>
                <span className="numeric shrink-0 text-sm font-semibold text-accent">
                    {valueText}
                </span>
            </div>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={step}
                value={Math.min(max, Math.max(min, value))}
                aria-valuetext={valueText}
                onChange={(event) => onChange(Number(event.target.value))}
                className="mt-1 h-11 w-full cursor-pointer"
            />
            <div className="numeric flex justify-between text-[11px] text-ink-muted">
                <span>{min.toLocaleString("en-US")}</span>
                <span>{max.toLocaleString("en-US")}</span>
            </div>
            {outside ? (
                <p className="mt-1 text-xs text-warning-text">
                    Outside the training range; the model extrapolates here.
                </p>
            ) : null}
        </div>
    );
}

interface SelectFieldProps {
    id: string;
    label: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
}

export function SelectField({ id, label, value, options, onChange }: SelectFieldProps) {
    // Keep a value that is not in the list selectable instead of silently changing it.
    const items = options.some((option) => option.value === value)
        ? options
        : [{ value, label: value || "—" }, ...options];

    return (
        <div className="min-w-0">
            <label htmlFor={id} className={LABEL}>
                {label}
            </label>
            <select
                id={id}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={`${CONTROL} mt-1`}
            >
                {items.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    );
}

interface NumberFieldProps {
    id: string;
    label: string;
    unit?: string;
    value: number;
    hint?: string;
    outsideRange?: boolean;
    onCommit: (value: number) => void;
}

/**
 * Numeric input that never commits blank or invalid text: while typing it
 * keeps a local draft, only finite numbers reach the 79-feature state, and
 * blur restores the last committed value.
 */
export function NumberField({
    id,
    label,
    unit,
    value,
    hint,
    outsideRange = false,
    onCommit,
}: NumberFieldProps) {
    const [draft, setDraft] = useState<string | null>(null);

    return (
        <div className="min-w-0">
            <label htmlFor={id} className={LABEL}>
                {label}
                {unit ? <span className="font-normal text-ink-muted"> ({unit})</span> : null}
            </label>
            <input
                id={id}
                type="number"
                inputMode="decimal"
                value={draft ?? String(value)}
                onChange={(event) => {
                    const text = event.target.value;
                    setDraft(text);
                    const parsed = Number(text);
                    if (text.trim() !== "" && Number.isFinite(parsed)) onCommit(parsed);
                }}
                onBlur={() => setDraft(null)}
                className={`${CONTROL} numeric mt-1`}
            />
            {hint ? (
                <p
                    className={`mt-1 text-xs ${outsideRange ? "text-warning-text" : "text-ink-muted"}`}
                >
                    {hint}
                </p>
            ) : null}
        </div>
    );
}