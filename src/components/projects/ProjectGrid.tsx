"use client";

import { useMemo, useState } from "react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import type { ProjectCategory, ProjectEntry } from "@/data/projects";

interface ProjectGridProps {
    projects: ProjectEntry[];
}

type Filter = "All" | ProjectCategory;

/**
 * Multi-project grid with category filter chips. The homepage renders this
 * only when 2+ projects are published. Chips appear only when more than one
 * category exists, so there are never single-option dead filters.
 */
export function ProjectGrid({ projects }: ProjectGridProps) {
    const categories = useMemo(
        () => Array.from(new Set(projects.map((project) => project.category))),
        [projects],
    );
    const [active, setActive] = useState<Filter>("All");

    const visible =
        active === "All"
            ? projects
            : projects.filter((project) => project.category === active);
    const filters: Filter[] = ["All", ...categories];

    return (
        <div>
            {categories.length > 1 ? (
                <div
                    role="group"
                    aria-label="Filter projects by category"
                    className="snap-row -mx-4 gap-2 px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
                >
                    {filters.map((filter) => (
                        <button
                            key={filter}
                            type="button"
                            aria-pressed={active === filter}
                            onClick={() => setActive(filter)}
                            className={`min-h-11 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors ${active === filter
                                ? "border-accent bg-accent text-surface"
                                : "border-border-strong bg-surface text-ink hover:bg-surface-muted"
                                }`}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            ) : null}

            <p role="status" aria-live="polite" className="sr-only">
                {visible.length} {visible.length === 1 ? "project" : "projects"} shown
            </p>

            <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((project) => (
                    <li key={project.slug} className="min-w-0">
                        <ProjectCard project={project} />
                    </li>
                ))}
            </ul>
        </div>
    );
}