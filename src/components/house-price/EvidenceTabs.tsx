"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface EvidenceTabItem {
    id: string;
    label: string;
    badge?: string;
    content: ReactNode;
}

interface EvidenceTabsProps {
    tabs: EvidenceTabItem[];
    defaultTabId?: string;
    label?: string;
}

/**
 * Accessible horizontal tab bar with ArrowLeft / ArrowRight / Home / End
 * keyboard navigation and snap-scrolling on narrow screens.
 */
export function EvidenceTabs({
    tabs,
    defaultTabId,
    label = "Case study evidence",
}: EvidenceTabsProps) {
    const validIds = new Set(tabs.map((tab) => tab.id));
    const fallbackId = tabs[0]?.id ?? "";
    const initialId =
        defaultTabId && validIds.has(defaultTabId) ? defaultTabId : fallbackId;

    const [activeId, setActiveId] = useState(initialId);
    const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
    const baseId = useId();

    useEffect(() => {
        const ids = new Set(tabs.map((tab) => tab.id));
        function onHashChange() {
            const hash = window.location.hash.slice(1);
            if (ids.has(hash)) setActiveId(hash);
        }
        window.addEventListener("hashchange", onHashChange);
        return () => window.removeEventListener("hashchange", onHashChange);
    }, [tabs]);

    if (tabs.length === 0) return null;

    const resolvedId = validIds.has(activeId) ? activeId : fallbackId;

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        let nextIndex = index;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft")
            nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;
        else return;

        event.preventDefault();
        const nextTab = tabs[nextIndex];
        setActiveId(nextTab.id);
        tabRefs.current[nextTab.id]?.focus();
    }

    return (
        <div className="min-w-0">
            <div
                role="tablist"
                aria-label={label}
                className="snap-row gap-2 border-b border-border pb-px"
            >
                {tabs.map((tab, index) => {
                    const selected = tab.id === resolvedId;
                    return (
                        <button
                            key={tab.id}
                            ref={(el) => {
                                tabRefs.current[tab.id] = el;
                            }}
                            type="button"
                            role="tab"
                            id={`${baseId}-tab-${tab.id}`}
                            aria-selected={selected}
                            aria-controls={`${baseId}-panel-${tab.id}`}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => setActiveId(tab.id)}
                            onKeyDown={(event) => handleKeyDown(event, index)}
                            className={`relative inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-t-xl border border-b-0 px-4 text-sm font-semibold transition-colors ${selected
                                    ? "border-border bg-surface text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-accent"
                                    : "border-transparent bg-transparent text-ink-muted hover:bg-surface-muted/70 hover:text-ink"
                                }`}
                        >
                            <span>{tab.label}</span>
                            {tab.badge ? (
                                <span
                                    className={`numeric rounded-full px-2 py-0.5 text-[11px] font-semibold ${selected
                                            ? "bg-accent-soft text-accent"
                                            : "bg-surface-muted text-ink-muted"
                                        }`}
                                >
                                    {tab.badge}
                                </span>
                            ) : null}
                        </button>
                    );
                })}
            </div>

            <div className="mt-6">
                {tabs.map((tab) => {
                    const selected = tab.id === resolvedId;
                    return (
                        <div
                            key={tab.id}
                            id={`${baseId}-panel-${tab.id}`}
                            role="tabpanel"
                            aria-labelledby={`${baseId}-tab-${tab.id}`}
                            hidden={!selected}
                            tabIndex={0}
                            className="min-w-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                        >
                            {tab.content}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}