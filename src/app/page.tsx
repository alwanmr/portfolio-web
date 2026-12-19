import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { ProjectSpotlight } from "@/components/projects/ProjectSpotlight";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ProfilePortrait } from "@/components/ui/ProfilePortrait";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PROJECTS } from "@/data/projects";
import { SITE } from "@/data/site";

const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

const HERO_GRID =
  "landscape:sm:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section
        aria-labelledby="hero-title"
        className={`${CONTAINER} grid items-center gap-8 py-10 sm:py-14 md:gap-12 lg:gap-16 lg:py-20 ${HERO_GRID}`}
      >
        <div className="min-w-0">
          <SectionHeader
            as="h1"
            id="hero-title"
            eyebrow={`${SITE.name} · Portfolio`}
            title={SITE.heroHeadline}
            subtitle={SITE.intro}
          />

          <ul aria-label="Focus areas" className="mt-6 flex flex-wrap gap-2">
            {SITE.roles.map((role) => (
              <li
                key={role}
                className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-ink-muted"
              >
                {role}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/#projects" variant="primary">
              Explore Projects
            </ButtonLink>
            <ButtonLink href={SITE.social.github.href}>GitHub</ButtonLink>
            <ButtonLink href={SITE.social.linkedin.href}>LinkedIn</ButtonLink>
            {SITE.cvHref ? (
              <a
                href={SITE.cvHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border-strong bg-surface px-5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
              >
                Download CV
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
          </div>
        </div>

        <div className="mx-auto w-full max-w-[15rem] sm:max-w-[18rem] lg:max-w-sm">
          <ProfilePortrait
            preload
            sizes="(min-width: 1024px) 384px, (min-width: 640px) 288px, 240px"
          />
        </div>
      </section>

      {/* Focus / capabilities */}
      <section aria-labelledby="focus-title" className="border-t border-border">
        <div className={`${CONTAINER} py-12 sm:py-16`}>
          <SectionHeader
            id="focus-title"
            eyebrow="Focus"
            title="What I work on"
            subtitle="Three connected disciplines, from exploring data to keeping models trustworthy after deployment."
          />
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {SITE.capabilities.map((pillar) => (
              <li
                key={pillar.title}
                className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6"
              >
                <h3 className="font-display text-xl font-semibold text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {pillar.description}
                </p>
                <ul
                  aria-label={`${pillar.title} tools and topics`}
                  className="mt-4 flex flex-wrap gap-1.5"
                >
                  {pillar.keywords.map((keyword) => (
                    <li
                      key={keyword}
                      className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent"
                    >
                      {keyword}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Projects: layout adapts to PROJECTS.length */}
      <section
        id="projects"
        aria-labelledby="projects-title"
        className="border-t border-border"
      >
        <div className={`${CONTAINER} py-12 sm:py-16`}>
          <SectionHeader
            id="projects-title"
            eyebrow="Selected work"
            title="Projects"
            subtitle="End-to-end case studies with the evidence behind them."
          />

          <div className="mt-8">
            {PROJECTS.length >= 2 ? (
              <ProjectGrid projects={PROJECTS} />
            ) : PROJECTS.length === 1 ? (
              <ProjectSpotlight project={PROJECTS[0]} />
            ) : null}
          </div>

          {PROJECTS.length <= 1 ? (
            <p className="measure mt-6 text-sm text-ink-muted">
              Additional Data Science, Machine Learning, and AI Engineering case
              studies are currently being documented and will appear here as they
              are published.
            </p>
          ) : null}
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="border-t border-border"
      >
        <div className={`${CONTAINER} py-12 sm:py-16`}>
          <div className="flex flex-col gap-6 rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
            <SectionHeader
              id="contact-title"
              eyebrow="Contact"
              title="Let’s talk"
              subtitle={SITE.connectText}
            />
            <div className="flex min-w-0 flex-wrap gap-3">
              <ButtonLink href={SITE.social.email.href} variant="primary">
                {SITE.social.email.handle}
              </ButtonLink>
              <ButtonLink href={SITE.social.linkedin.href}>LinkedIn</ButtonLink>
              <ButtonLink href={SITE.social.github.href}>GitHub</ButtonLink>
              {SITE.cvHref ? (
                <ButtonLink href={SITE.cvHref}>Download CV</ButtonLink>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}