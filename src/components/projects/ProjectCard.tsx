import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ProjectEntry } from "@/data/projects";

interface ProjectCardProps {
    project: ProjectEntry;
    className?: string;
}

/** Reusable card for the multi-project grid (2+ published projects). */
export function ProjectCard({ project, className = "" }: ProjectCardProps) {
    const metrics = project.metrics.slice(0, 3);

    return (
        <article
            className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-soft transition-colors hover:border-border-strong ${className}`}
        >
            {project.coverImage ? (
                <div className="relative aspect-[16/10] border-b border-border bg-surface-muted">
                    <Image
                        src={project.coverImage}
                        alt={`Preview of ${project.title}`}
                        fill
                        sizes="(min-width: 1280px) 30vw, (min-width: 640px) 46vw, 92vw"
                        className="object-cover object-center"
                    />
                </div>
            ) : null}

            <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge variant="neutral" dot={false}>
                        {project.category}
                    </StatusBadge>
                    {project.interactive ? (
                        <StatusBadge variant="success">Interactive demo</StatusBadge>
                    ) : null}
                </div>

                <h3 className="font-display text-xl font-semibold text-ink">
                    <Link
                        href={project.href}
                        className="after:absolute after:inset-0 after:content-['']"
                    >
                        {project.title}
                    </Link>
                </h3>

                <p className="line-clamp-3 text-sm leading-relaxed text-ink-muted">
                    {project.summary}
                </p>

                {metrics.length > 0 ? (
                    <dl className="grid grid-cols-3 gap-2 border-y border-border py-3">
                        {metrics.map((metric) => (
                            <div key={metric.label} className="min-w-0">
                                <dt className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                                    {metric.label}
                                </dt>
                                <dd className="numeric mt-1 break-words text-sm font-semibold text-ink">
                                    {metric.value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                ) : null}

                <ul aria-label="Technologies" className="flex flex-wrap gap-1.5">
                    {project.tags.slice(0, 4).map((tag) => (
                        <li
                            key={tag}
                            className="rounded-full border border-border bg-bg px-2 py-0.5 text-xs text-ink-muted"
                        >
                            {tag}
                        </li>
                    ))}
                </ul>

                <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                    <span aria-hidden="true" className="text-sm font-semibold text-accent">
                        View case study →
                    </span>
                    <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 inline-flex min-h-11 items-center text-sm font-medium text-ink-muted hover:text-ink"
                    >
                        Source
                        <span className="sr-only"> on GitHub (opens in a new tab)</span>
                    </a>
                </div>
            </div>
        </article>
    );
}