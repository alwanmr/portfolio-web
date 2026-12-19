/** Deterministic en-US formatters (same output on server and client). */

const USD_0 = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
});

const USD_2 = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export function formatUsd(value: number, digits: 0 | 2 = 0): string {
    return (digits === 2 ? USD_2 : USD_0).format(value);
}

/** "+$1,234" / "−$1,234" (true minus sign, never color-only). */
export function formatSignedUsd(value: number, digits: 0 | 2 = 0): string {
    const amount = formatUsd(Math.abs(value), digits);
    return value < 0 ? `−${amount}` : `+${amount}`;
}

export function formatNumber(value: number, maxFractionDigits = 0): string {
    return value.toLocaleString("en-US", { maximumFractionDigits: maxFractionDigits });
}

/** `value` is already a percentage, e.g. 0.16 -> "0.16%". */
export function formatPercent(value: number, digits = 2): string {
    return `${value.toFixed(digits)}%`;
}

export function formatSignedPercent(value: number, digits = 1): string {
    const amount = Math.abs(value).toFixed(digits);
    return value < 0 ? `−${amount}%` : `+${amount}%`;
}