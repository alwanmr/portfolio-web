import Image from "next/image";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { MetricCard } from "@/components/ui/MetricCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ProjectEntry } from "@/data/projects";

interface ProjectSpotlightProps {
    project: ProjectEntry;
    /** Set true only when the cover is above the fold (maps to next/image `preload`). */
    preloadCover?: boolean;
    className?: string;
}

/** Featured case-study block, used when exactly one project is published. */
export function ProjectSpotlight({
    project,
    preloadCover = false,
    className = "",
}: ProjectSpotlightProps) {
    const titleId = `spotlight-${project.slug}-title`;

    return (
        <article
            aria-labelledby={titleId}
            className={`overflow-hidden rounded-3xl border border-border bg-surface shadow-soft ${className}`}
        >
            <div className="grid landscape:sm:grid-cols-2 lg:grid-cols-2">
                {/* Visual + key metrics */}
                <div className="flex min-w-0 flex-col gap-5 border-b border-border bg-surface-muted/60 p-4 sm:p-6 landscape:sm:border-b-0 landscape:sm:border-r lg:border-b-0 lg:border-r lg:p-8">
                    {project.coverImage ? (
                        <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-surface">
                            <Image
                                src={project.coverImage}
                                alt={`Preview of ${project.title}`}
                                fill
                                sizes="(min-width: 1024px) 46vw, (min-width: 640px) 90vw, 92vw"
                                preload={preloadCover}
                                className="object-cover object-center"
                            />
                        </div>
                    ) : null}

                    <ul
                        aria-label="Key metrics"
                        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,11.5rem),1fr))] gap-3"
                    >
                        {project.metrics.map((metric) => (
                            <li key={metric.label} className="min-w-0">
                                <MetricCard
                                    label={metric.label}
                                    value={metric.value}
                                    hint={metric.hint}
                                    className="h-full"
                                />
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Narrative */}
                <div className="flex min-w-0 flex-col justify-center gap-5 p-5 sm:p-6 lg:p-10">
                    <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge variant="neutral" dot={false}>
                            {project.category}
                        </StatusBadge>
                        {project.interactive ? (
                            <StatusBadge variant="success">Interactive demo</StatusBadge>
                        ) : null}
                    </div>

                    <div>
                        <h3
                            id={titleId}
                            className="font-display text-[clamp(1.5rem,1.2rem+1.4vw,2.25rem)] font-semibold text-ink"
                        >
                            {project.title}
                        </h3>
                        {project.subtitle ? (
                            <p className="mt-2 text-sm font-medium text-accent-warm">
                                {project.subtitle}
                            </p>
                        ) : null}
                    </div>

                    <p className="text-base leading-relaxed text-ink-muted">{project.summary}</p>

                    <ul className="space-y-2.5">
                        {project.highlights.map((highlight) => (
                            <li key={highlight} className="flex gap-3 text-sm leading-relaxed text-ink">
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 20 20"
                                    className="mt-0.5 size-4 shrink-0 text-accent"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="m4 10.5 4 4 8-9" />
                                </svg>
                                <span className="min-w-0">{highlight}</span>
                            </li>
                        ))}
                    </ul>

                    <ul aria-label="Technologies" className="flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                            <li
                                key={tag}
                                className="rounded-full border border-border bg-bg px-2.5 py-1 text-xs font-medium text-ink-muted"
                            >
                                {tag}
                            </li>
                        ))}
                    </ul>

                    <div className="flex flex-wrap gap-3 pt-1">
                        <ButtonLink href={project.href} variant="primary">
                            Explore the case study
                        </ButtonLink>
                        <ButtonLink href={project.repoUrl} variant="secondary">
                            View source on GitHub
                        </ButtonLink>
                    </div>
                </div>
            </div>
        </article>
    );
}