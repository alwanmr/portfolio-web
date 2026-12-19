import Link from "next/link";
import { SITE } from "@/data/site";

const SOCIALS = [SITE.social.github, SITE.social.linkedin, SITE.social.email];

export function SiteFooter() {
    return (
        <footer className="border-t border-border bg-surface-muted/60">
            <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-12">
                    <div className="min-w-0">
                        <p className="font-display text-xl font-semibold text-ink">{SITE.name}</p>
                        <p className="mt-2 text-sm text-ink-muted">{SITE.headline}</p>
                    </div>

                    <nav aria-label="Footer">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                            Navigate
                        </h2>
                        <ul className="mt-3 space-y-1">
                            {SITE.nav.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="inline-flex min-h-11 items-center text-sm font-medium text-ink hover:text-accent"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="min-w-0">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                            Connect
                        </h2>
                        <ul className="mt-3 space-y-1">
                            {SOCIALS.map((link) => {
                                const external = link.href.startsWith("http");
                                return (
                                    <li key={link.label}>
                                        <a
                                            href={link.href}
                                            target={external ? "_blank" : undefined}
                                            rel={external ? "noopener noreferrer" : undefined}
                                            className="inline-flex min-h-11 max-w-full flex-wrap items-center gap-x-2 text-sm font-medium text-ink hover:text-accent"
                                        >
                                            <span>{link.label}</span>
                                            <span className="break-all font-normal text-ink-muted">
                                                {link.handle}
                                            </span>
                                            {external ? (
                                                <span className="sr-only"> (opens in a new tab)</span>
                                            ) : null}
                                        </a>
                                    </li>
                                );
                            })}
                            {SITE.cvHref ? (
                                <li>
                                    <a
                                        href={SITE.cvHref}
                                        className="inline-flex min-h-11 items-center text-sm font-medium text-ink hover:text-accent"
                                    >
                                        Download CV
                                    </a>
                                </li>
                            ) : null}
                        </ul>
                    </div>
                </div>

                <div className="mt-8 flex flex-col gap-1 border-t border-border pt-6 text-xs text-ink-muted sm:flex-row sm:justify-between">
                    <p>© {SITE.name}. All rights reserved.</p>
                    <p>Built with Next.js, TypeScript and Tailwind CSS.</p>
                </div>
            </div>
        </footer>
    );
}