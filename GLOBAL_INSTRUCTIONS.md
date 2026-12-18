# Global Instructions — Personal Data Science, ML & AI Engineering Portfolio

Build a refined, editorial-grade personal portfolio website using **Next.js App Router + TypeScript + Tailwind CSS** (deployed on Vercel). Establish a cohesive, reusable design system, layout shell, identity components, and extensible multi-project architecture so future **Data Science, Machine Learning, and AI Engineering** case studies plug in cleanly without rewriting global styles or layout code.

---

## 1. Visual Design System (Earthy, Soft, Light Theme)

Aesthetic direction: calm, tactile, editorial engineering — warm daylight readability, generous whitespace, hairline borders, gentle rounded corners, and zero dark-mode neon or generic AI gradient clutter.

Define semantic CSS custom properties in `src/app/globals.css` (and expose them in Tailwind config / `@theme`):
- `--bg`: `#F7F4EE` (warm linen page canvas)
- `--surface`: `#FFFDF9` (soft ivory cards, panels, modals)
- `--surface-muted`: `#EFEAE0` (warm sand secondary zones, accordions, code headers)
- `--border`: `#DED7C9` (subtle stone hairline borders)
- `--border-strong`: `#C7BCAE` (hover/focus borders)
- `--ink`: `#26231F` (deep espresso primary text — high contrast on `--bg`/`--surface`)
- `--ink-muted`: `#5C544B` (warm taupe secondary text — WCAG AA >= 4.5:1)
- `--accent`: `#3F5D4E` (deep sage/pine primary CTA, active nav/tabs, focus rings, sliders)
- `--accent-hover`: `#314A3E`
- `--accent-soft`: `#E6EEE8` (subtle sage tint)
- `--accent-warm`: `#9A5A3A` (muted terracotta secondary accent, negative deltas, emphasis)

Generic reusable semantic status tokens (DO NOT name global tokens or components after any single project's domain):
- `--status-success` (pass, healthy, verified, positive): bg `#E6EEE8`, text `#2B4B3B`, border `#C3D5C8`
- `--status-warning` (caution, moderate variance, review): bg `#F4E9D6`, text `#7A4F12`, border `#E0C8A0`
- `--status-danger` (fail, error, critical alert): bg `#F3E2DC`, text `#843524`, border `#DEC0B6`
- `--status-neutral` (informational, metadata, inactive): bg `#EFEAE0`, text `#4A433B`, border `#DED7C9`

Map domain-specific labels locally inside each project page rather than inside global CSS or shared badge types.

Typography (via `next/font/google`):
- Display headings: `Fraunces` (warm editorial authority, tight tracking)
- Body & UI controls: `Plus Jakarta Sans` (clean, legible across sizes)
- Metrics, numeric readouts, code, JSON payloads: `JetBrains Mono` with `font-variant-numeric: tabular-nums` so values never jitter when interactive inputs change

Depth, Motion & Accessibility:
- Rely on hairline borders (`1px solid var(--border)`) and ultra-soft warm shadows (`0 8px 30px -18px rgba(38,35,31,0.14)`) rather than heavy drop shadows.
- Subtle purposeful transitions only (tab underline/fade, accordion disclosure, soft hover lift, ~150ms numeric updates). Strictly honor `@media (prefers-reduced-motion: reduce)`.
- Keyboard & screen-reader friendly: visible `--accent` `focus-visible` rings, semantic landmarks, proper ARIA labels on interactive sliders, tabs, accordions, and dialogs.

---

## 2. Multi-Device & Orientation Responsiveness

Design intentionally for **every viewport in both portrait and landscape orientations**:
- **Mobile Portrait (360–639px):** Single-column flow, >= 44px touch targets, clean horizontal-snap scrolling where chip/preset rows exceed width, no cramped multi-column text. Interactive case studies should expose a compact sticky summary bar so live outputs stay visible while adjusting controls.
- **Mobile & Tablet Landscape (`landscape` / 640–1023px):** Leverage horizontal width with balanced 2-column layouts (e.g., Hero photo beside copy without pushing CTAs off-screen; interactive workbenches splitting controls left and live outputs right).
- **Tablet Portrait (768–1023px portrait):** Balanced 2-column metric/feature grids with generous spacing.
- **Desktop & Widescreen (1024–1536px+):** Centered `max-w-7xl` container with comfortable gutters and spacious reading measure (`max-w-[68ch]` for long prose).
- **Zero horizontal overflow globally:** Apply `min-w-0` on flex/grid children, wrap wide tables and raw code/JSON blocks in `overflow-x-auto`, and use responsive type scales (`clamp(...)`).

---

## 3. Site Structure, Navigation & Personal Identity

Site scope & positioning:
- Frame the portfolio root (`/`), `<title>`, OpenGraph metadata, and Hero broadly as a **Data Science, Machine Learning & AI Engineering** portfolio — NEVER tie global branding or metadata to a single project.
- Keep routes modular and clean:
  - `/` — Homepage (Hero with portrait, Concise Focus/Capabilities, Projects section, Contact strip)
  - `/projects/<slug>` — Dedicated case study routes (each project added via its own project-specific spec)
- Shared header & footer navigation: `Home`, `Projects`, `Contact` (no empty routes or dead `#` placeholders).

Personal identity & portrait photo:
- Owner identity & verified contact links (NO broken placeholders or invented links):
  - Display name: `Alwan` / `alwanmr` (keep author name easy to update in one central config file `src/data/site.ts`)
  - GitHub: `https://github.com/alwanmr` (`@alwanmr`)
  - LinkedIn: `https://www.linkedin.com/in/alwanmr`
  - Email: `alwanrasyid21@gmail.com` (`mailto:alwanrasyid21@gmail.com`)
  - Optional CV link: render ONLY if an actual PDF file is provided in `public/` — otherwise omit silently.
- Portrait photo slot at `public/images/profile/portrait.jpg`:
  - Build a reusable `<ProfileAvatar />` / `<ProfilePortrait />` component using `next/image` with `object-cover object-top`, proper `sizes`, `priority` on the above-the-fold Hero, and descriptive `alt` text.
  - If `portrait.jpg` is not yet placed in `public/images/profile/`, gracefully render a refined warm-toned monogram placeholder (NO broken `<img>`, NO AI-fabricated person image) with a concise README/code comment noting where to drop the file.
  - Homepage Hero: editorial split layout (headline, role tags `Data Science · ML · AI Engineering`, concise 1–2 sentence intro, primary CTA `Explore Projects` + GitHub/LinkedIn links, softly framed `aspect-[4/5]` or `aspect-square` `rounded-2xl` portrait bordered by `1px solid var(--border)`).
  - Case study pages: support a compact Author / Byline strip (40x40 circular avatar + name + link back to `/` and GitHub) and a brief closing Connect section.

---

## 4. Extensible Multi-Project Architecture

Store all published projects in a typed registry at `src/data/projects.ts` (never hardcode project cards inside homepage JSX):
```ts
export type ProjectCategory =
  | 'Data Science'
  | 'Machine Learning'
  | 'AI Engineering'
  | 'MLOps';

export type ProjectStatus = 'published';

export interface ProjectMetric {
  label: string;
  value: string;
  hint?: string;
}

export interface ProjectEntry {
  slug: string;
  title: string;
  subtitle?: string;
  category: ProjectCategory;
  tags: string[];
  summary: string;
  highlights: string[];
  href: string;
  repoUrl: string;
  coverImage?: string;
  metrics: ProjectMetric[];
  featured: boolean;
  interactive?: boolean;
  status: ProjectStatus;
}
```

Adaptive rendering rule driven strictly by `PROJECTS.length`:
- **Never** invent fake/sample projects, unpublished drafts, or empty "Coming Soon" placeholder cards, and **never** use numeric prefixes like `01.` or `02.` in visible card titles unless explicitly supplied in the project-specific instructions.
- When `PROJECTS.length === 1`:
  - Render ONE balanced, full-width **Featured Case Study Spotlight** (`<ProjectSpotlight />`, 2-column horizontal split on tablet landscape / desktop: key metrics or clean preview on one side, narrative + tags + CTAs on the other).
  - **Hide** category filter chips so there are no single-item dead filters.
  - Place one understated, borderless single-line editorial note below in `--ink-muted`: *"Additional Data Science, Machine Learning, and AI Engineering case studies are currently being documented and will appear here as they are published."*
- When `PROJECTS.length >= 2`:
  - Automatically switch to a responsive 2–3 column `<ProjectCard />` grid and reveal working category filter chips (`All`, plus categories actually present in `PROJECTS`).

---

## 5. Reusable Shared UI Primitives

Create clean, domain-agnostic components under `src/components/ui/` and `src/components/layout/` so every future project reuses them directly:
- `SiteHeader.tsx` & `SiteFooter.tsx` (responsive nav, contact links)
- `ProfilePortrait.tsx` (graceful `next/image` with monogram fallback)
- `StatusBadge.tsx` (`variant: 'success' | 'warning' | 'danger' | 'neutral'`)
- `MetricCard.tsx` (monospace `tabular-nums` value, muted label, optional tooltip/hint)
- `SectionHeader.tsx` (editorial eyebrow + `Fraunces` heading + short subtitle)
- `LightboxModal.tsx` (accessible click-to-zoom full-viewport modal for screenshots/charts with zoom/scroll support, ESC & backdrop close, caption slot — essential for dense dashboards and terminals on small screens)
- `CodePayloadViewer.tsx` (collapsible or tabbed monospace viewer with horizontal scroll and one-click Copy button + copied feedback)
- `ProjectSpotlight.tsx` & `ProjectCard.tsx`

---

## 6. Global Technical & Quality Bar

- Clean TypeScript (`strict: true`), modular code, zero unused dependencies, no console errors, no dead links.
- Configure `images` cleanly for Vercel deployment (`next/image` compatible).
- Provide a short centralized `src/data/site.ts` containing owner display info, role headline, bio, social links, and capability pillars so personal edits take one file change.