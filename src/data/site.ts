/**
 * Central site configuration. Edit personal details here — one file change.
 *
 * Portrait: drop the photo at `public/images/profile/portrait.jpg`.
 * Optional CV: place a real PDF in `public/` and set CV_HREF (e.g. "/cv.pdf").
 * While CV_HREF is `null`, no CV link is rendered anywhere.
 */

export interface SocialLink {
    label: string;
    href: string;
    handle: string;
}

export interface NavItem {
    label: string;
    href: string;
}

export interface CapabilityPillar {
    title: string;
    description: string;
    keywords: string[];
}

export interface SiteConfig {
    name: string;
    handle: string;
    title: string;
    description: string;
    headline: string;
    roles: string[];
    heroHeadline: string;
    intro: string;
    connectText: string;
    portrait: {
        src: string;
        alt: string;
        monogram: string;
    };
    social: {
        github: SocialLink;
        linkedin: SocialLink;
        email: SocialLink;
    };
    cvHref: string | null;
    nav: NavItem[];
    capabilities: CapabilityPillar[];
}

const CV_HREF: string | null = "/cv.pdf";

export const SITE: SiteConfig = {
    name: "Alwan",
    handle: "alwanmr",
    title: "Alwan — Data Science, Machine Learning & AI Engineering Portfolio",
    description:
        "Portfolio of Alwan (alwanmr): data science, machine learning, and AI engineering case studies, from modeling and evaluation to production-minded delivery.",
    headline: "Data Science · ML · AI Engineering",
    roles: ["Data Science", "ML", "AI Engineering"],
    heroHeadline: "Turning data into dependable machine learning systems.",
    intro:
        "I build data science, machine learning, and AI engineering projects, from careful modeling and evaluation to production-minded delivery. Explore the case studies below.",
    connectText:
        "Have a question about a project, or want to talk data science, machine learning, or AI engineering? Reach out.",
    portrait: {
        src: "/images/profile/portrait.jpg",
        alt: "Portrait of Alwan",
        monogram: "A",
    },
    social: {
        github: {
            label: "GitHub",
            href: "https://github.com/alwanmr",
            handle: "@alwanmr",
        },
        linkedin: {
            label: "LinkedIn",
            href: "https://www.linkedin.com/in/alwanmr",
            handle: "in/alwanmr",
        },
        email: {
            label: "Email",
            href: "mailto:alwanrasyid21@gmail.com",
            handle: "alwanrasyid21@gmail.com",
        },
    },
    cvHref: CV_HREF,
    nav: [
        { label: "Home", href: "/" },
        { label: "Projects", href: "/#projects" },
        { label: "Contact", href: "/#contact" },
    ],
    capabilities: [
        {
            title: "Data Science",
            description:
                "Exploratory analysis, feature engineering, and statistical diagnostics that make model behavior explainable.",
            keywords: ["EDA", "Feature engineering", "Statistics"],
        },
        {
            title: "Machine Learning",
            description:
                "Reproducible training, honest holdout evaluation, and explicit quality gates before a model is trusted.",
            keywords: ["scikit-learn", "Evaluation", "Quality gates"],
        },
        {
            title: "AI Engineering & MLOps",
            description:
                "Model serving, registries, monitoring, and drift detection so models stay observable after deployment.",
            keywords: ["MLflow", "FastAPI", "Docker", "Monitoring"],
        },
    ],
};