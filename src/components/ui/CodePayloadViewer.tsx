"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export interface PayloadTab {
    id: string;
    label: string;
    code: string;
}

interface CodePayloadViewerProps {
    title: string;
    description?: string;
    /** Multiple payloads (tab bar shown when more than one). */
    tabs?: PayloadTab[];
    /** Single payload shortcut when `tabs` is not used. */
    code?: string;
    collapsible?: boolean;
    defaultOpen?: boolean;
    /** Tailwind max-height class for the code area. */
    maxHeightClass?: string;
    className?: string;
}

type CopyStatus = "idle" | "copied" | "error";

async function copyText(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        try {
            const area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            const ok = document.execCommand("copy");
            document.body.removeChild(area);
            return ok;
        } catch {
            return false;
        }
    }
}

export function CodePayloadViewer({
    title,
    description,
    tabs,
    code,
    collapsible = false,
    defaultOpen = true,
    maxHeightClass = "max-h-[28rem]",
    className = "",
}: CodePayloadViewerProps) {
    const items: PayloadTab[] =
        tabs && tabs.length > 0
            ? tabs
            : [{ id: "payload", label: title, code: code ?? "" }];

    const [activeId, setActiveId] = useState(items[0].id);
    const [open, setOpen] = useState(defaultOpen);
    const [status, setStatus] = useState<CopyStatus>("idle");
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    const baseId = useId();
    const bodyId = `${baseId}-body`;
    const active = items.find((item) => item.id === activeId) ?? items[0];
    const lineCount = active.code === "" ? 0 : active.code.split("\n").length;

    useEffect(() => {
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    async function handleCopy() {
        const ok = await copyText(active.code);
        setStatus(ok ? "copied" : "error");
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setStatus("idle"), 2000);
    }

    function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        let next = index;
        if (event.key === "ArrowRight") next = (index + 1) % items.length;
        else if (event.key === "ArrowLeft")
            next = (index - 1 + items.length) % items.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = items.length - 1;
        else return;

        event.preventDefault();
        const target = items[next];
        setActiveId(target.id);
        tabRefs.current[target.id]?.focus();
    }

    const copyLabel =
        status === "copied" ? "Copied" : status === "error" ? "Copy failed" : "Copy";

    return (
        <section
            aria-label={title}
            className={`min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-soft ${className}`}
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-muted px-4 py-2.5">
                <div className="min-w-0">
                    {collapsible ? (
                        <button
                            type="button"
                            onClick={() => setOpen((value) => !value)}
                            aria-expanded={open}
                            aria-controls={bodyId}
                            className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-ink"
                        >
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 20 20"
                                className={`size-4 shrink-0 transition-transform ${open ? "rotate-90" : ""
                                    }`}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="m7 4 6 6-6 6" />
                            </svg>
                            <span className="truncate">{title}</span>
                        </button>
                    ) : (
                        <p className="text-sm font-semibold text-ink">{title}</p>
                    )}
                    {description ? (
                        <p className="text-xs text-ink-muted">{description}</p>
                    ) : null}
                </div>

                <div className="flex items-center gap-3">
                    <span className="numeric hidden text-xs text-ink-muted sm:inline">
                        {lineCount} lines
                    </span>
                    <button
                        type="button"
                        onClick={handleCopy}
                        className={`inline-flex min-h-11 min-w-[6rem] items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors ${status === "copied"
                            ? "border-success-border bg-success-bg text-success-text"
                            : status === "error"
                                ? "border-danger-border bg-danger-bg text-danger-text"
                                : "border-border-strong bg-surface text-ink hover:bg-surface-muted"
                            }`}
                    >
                        {copyLabel}
                    </button>
                    <span role="status" aria-live="polite" className="sr-only">
                        {status === "copied"
                            ? "Copied to clipboard"
                            : status === "error"
                                ? "Copy failed"
                                : ""}
                    </span>
                </div>
            </div>

            <div id={bodyId} hidden={!open}>
                {items.length > 1 ? (
                    <div
                        role="tablist"
                        aria-label={`${title} payloads`}
                        className="snap-row gap-1 border-b border-border bg-surface px-2 pt-2"
                    >
                        {items.map((item, index) => {
                            const selected = item.id === active.id;
                            return (
                                <button
                                    key={item.id}
                                    ref={(el) => {
                                        tabRefs.current[item.id] = el;
                                    }}
                                    type="button"
                                    role="tab"
                                    id={`${baseId}-tab-${item.id}`}
                                    aria-selected={selected}
                                    aria-controls={`${baseId}-panel`}
                                    tabIndex={selected ? 0 : -1}
                                    onClick={() => setActiveId(item.id)}
                                    onKeyDown={(event) => handleTabKey(event, index)}
                                    className={`min-h-11 whitespace-nowrap rounded-t-lg border border-b-0 px-4 text-sm font-medium transition-colors ${selected
                                        ? "border-border bg-surface-muted text-ink"
                                        : "border-transparent text-ink-muted hover:text-ink"
                                        }`}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>
                ) : null}

                <div
                    id={`${baseId}-panel`}
                    role={items.length > 1 ? "tabpanel" : undefined}
                    aria-labelledby={
                        items.length > 1 ? `${baseId}-tab-${active.id}` : undefined
                    }
                >
                    <pre
                        tabIndex={0}
                        aria-label={`${active.label} code`}
                        className={`numeric overflow-auto whitespace-pre bg-surface p-4 text-[13px] leading-relaxed text-ink ${maxHeightClass}`}
                    >
                        <code>{active.code}</code>
                    </pre>
                </div>
            </div>
        </section>
    );
}