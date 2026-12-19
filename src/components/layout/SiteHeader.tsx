"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { SITE } from "@/data/site";

/** "/" is active on "/"; "/#projects" is active on any "/projects/*" route. */
function isActive(pathname: string, href: string): boolean {
    const [path, hash] = href.split("#");
    if (!hash) return pathname === (path || "/");
    return pathname.startsWith(`/${hash}`);
}

export function SiteHeader() {
    const pathname = usePathname();
    // Remember which path opened the menu, so navigating anywhere closes it.
    const [openFor, setOpenFor] = useState<string | null>(null);
    const open = openFor === pathname;
    const toggleRef = useRef<HTMLButtonElement>(null);
    const panelId = useId();

    useEffect(() => {
        if (!open) return;
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpenFor(null);
                toggleRef.current?.focus();
            }
        }
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open]);

    const close = () => setOpenFor(null);

    return (
        <>
            <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-sm">
                <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        aria-label={`${SITE.name}, home`}
                        className="inline-flex min-h-11 items-center gap-2.5 rounded-lg"
                    >
                        <span
                            aria-hidden="true"
                            className="inline-flex size-8 items-center justify-center rounded-full bg-accent font-display text-base font-semibold text-surface"
                        >
                            {SITE.portrait.monogram}
                        </span>
                        <span className="font-display text-lg font-semibold tracking-tight text-ink">
                            {SITE.name}
                        </span>
                    </Link>

                    <nav aria-label="Primary" className="hidden md:block">
                        <ul className="flex items-center gap-1">
                            {SITE.nav.map((item) => {
                                const active = isActive(pathname, item.href);
                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            aria-current={active ? "page" : undefined}
                                            className={`relative inline-flex min-h-11 items-center px-3 text-sm font-medium transition-colors ${active
                                                ? "text-ink after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-accent"
                                                : "text-ink-muted hover:text-ink"
                                                }`}
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    <button
                        ref={toggleRef}
                        type="button"
                        onClick={() => setOpenFor(open ? null : pathname)}
                        aria-expanded={open}
                        aria-controls={panelId}
                        aria-label={open ? "Close menu" : "Open menu"}
                        className="inline-flex size-11 items-center justify-center rounded-lg border border-border bg-surface text-ink md:hidden"
                    >
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            className="size-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        >
                            {open ? <path d="M4 4l12 12M16 4 4 16" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
                        </svg>
                    </button>
                </div>

                <nav
                    id={panelId}
                    aria-label="Mobile"
                    hidden={!open}
                    className="absolute inset-x-0 top-full border-b border-border bg-surface shadow-soft md:hidden"
                >
                    <ul className="mx-auto w-full max-w-7xl px-4 py-2 sm:px-6">
                        {SITE.nav.map((item) => {
                            const active = isActive(pathname, item.href);
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        onClick={close}
                                        aria-current={active ? "page" : undefined}
                                        className={`flex min-h-12 items-center justify-between rounded-lg px-3 text-base font-medium ${active ? "bg-accent-soft text-accent" : "text-ink"
                                            }`}
                                    >
                                        {item.label}
                                        {active ? (
                                            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                                        ) : null}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </header>

            {open ? (
                <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Close menu"
                    onClick={close}
                    className="fixed inset-x-0 bottom-0 top-16 z-30 bg-ink/20 md:hidden"
                />
            ) : null}
        </>
    );
}