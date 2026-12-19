"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { SITE } from "@/data/site";

/** Section ids behind hash nav items, e.g. "/#projects" -> "projects". */
const SECTION_IDS = SITE.nav
    .map((item) => item.href.split("#")[1])
    .filter((id): id is string => Boolean(id));

/** Narrow band near the top of the viewport; the section crossing it is "current". */
const SECTION_BAND = "-25% 0px -60% 0px";

interface ActiveSection {
    path: string;
    id: string;
}

/**
 * On "/", hash items follow the section currently in view (Home when none).
 * Elsewhere, "/#projects" stays active on any "/projects/*" route.
 */
function isActive(pathname: string, section: string, href: string): boolean {
    const [path, hash] = href.split("#");
    if (pathname === "/") return hash ? section === hash : section === "";
    if (!hash) return pathname === (path || "/");
    return pathname.startsWith(`/${hash}`);
}

export function SiteHeader() {
    const pathname = usePathname();
    // Remember which path opened the menu, so navigating anywhere closes it.
    const [openFor, setOpenFor] = useState<string | null>(null);
    // Starts empty on server and client alike, so SSR output stays deterministic.
    const [tracked, setTracked] = useState<ActiveSection>({ path: "/", id: "" });
    const open = openFor === pathname;
    const section = tracked.path === pathname ? tracked.id : "";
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

    // Track which homepage section is in view (IntersectionObserver) and
    // react to manual hash changes.
    useEffect(() => {
        if (pathname !== "/") return;

        const targets = SECTION_IDS.flatMap((id) => {
            const element = document.getElementById(id);
            return element ? [{ id, element }] : [];
        });
        if (targets.length === 0) return;

        const footer = document.querySelector("footer");
        const inBand = new Set<Element>();

        function setSection(id: string) {
            setTracked((prev) =>
                prev.path === "/" && prev.id === id ? prev : { path: "/", id },
            );
        }

        function currentSection(): string {
            for (let i = targets.length - 1; i >= 0; i -= 1) {
                const isLast = i === targets.length - 1;
                if (
                    inBand.has(targets[i].element) ||
                    (isLast && footer !== null && inBand.has(footer))
                ) {
                    return targets[i].id;
                }
            }
            return "";
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) inBand.add(entry.target);
                    else inBand.delete(entry.target);
                }
                setSection(currentSection());
            },
            { rootMargin: SECTION_BAND },
        );

        for (const target of targets) observer.observe(target.element);
        if (footer) observer.observe(footer);

        function onHashChange() {
            const hash = window.location.hash.slice(1);
            if (SECTION_IDS.includes(hash)) setSection(hash);
        }
        window.addEventListener("hashchange", onHashChange);

        return () => {
            observer.disconnect();
            window.removeEventListener("hashchange", onHashChange);
        };
    }, [pathname]);

    const close = () => setOpenFor(null);

    /** next/link hash navigation uses pushState (no hashchange), so update directly. */
    function handleNavClick(href: string) {
        if (pathname !== "/") return;
        const hash = href.split("#")[1];
        if (hash) setTracked({ path: "/", id: hash });
        else if (href === "/") setTracked({ path: "/", id: "" });
    }

    return (
        <>
            <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-sm">
                <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        aria-label={`${SITE.name}, home`}
                        onClick={() => handleNavClick("/")}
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
                                const active = isActive(pathname, section, item.href);
                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            onClick={() => handleNavClick(item.href)}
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
                            const active = isActive(pathname, section, item.href);
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        onClick={() => {
                                            handleNavClick(item.href);
                                            close();
                                        }}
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