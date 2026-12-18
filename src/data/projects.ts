export type ProjectCategory =
    | "Data Science"
    | "Machine Learning"
    | "AI Engineering"
    | "MLOps";

export type ProjectStatus = "published";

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

/**
 * Published projects only. Never add drafts or "coming soon" placeholders.
 *
 * NOTE: the house-price metrics below are static display values on purpose,
 * so this file stays tiny and the homepage never bundles the ~103 KB
 * `model_web_export.json`. They mirror `metrics_and_gates` exactly
 * (MAE 14588.877 -> $14,588.88, RMSE 26442.068 -> $26,442.07, R2 0.90813 ->
 * 0.9081, 5/5 gates); predict.test.ts asserts the gate count from the JSON.
 */
export const PROJECTS: ProjectEntry[] = [
    {
        slug: "house-price",
        title: "House Price Prediction — End-to-End MLOps Pipeline",
        subtitle: "Interactive MLOps case study",
        category: "MLOps",
        tags: [
            "Python",
            "scikit-learn",
            "MLflow",
            "FastAPI",
            "Docker",
            "Prometheus",
            "Grafana",
            "TypeScript",
        ],
        summary:
            "A Lasso regression pipeline for Ames housing prices, wrapped in the engineering around it: automated quality gates, a model registry with zero-restart hot-swap and rollback, operational monitoring, and statistical drift detection. The model also runs live in your browser.",
        highlights: [
            "Five automated quality gates block under-performing runs from the model registry.",
            "Registry alias hot-swap and rollback with zero service restarts.",
            "Structured JSON logs, Prometheus alerts, and a Grafana operational dashboard.",
            "Drift detection with PSI, KS tests, Chi-Square + Cramér's V, and BH-FDR correction on 79 input features.",
            "Client-side TypeScript inference with numerical parity to scikit-learn.",
        ],
        href: "/projects/house-price",
        repoUrl:
            "https://github.com/alwanmr/Portfolio/tree/main/02-house-price-mlops",
        coverImage: "/images/house-price/06_grafana_dashboard.png",
        metrics: [
            { label: "Test MAE", value: "$14,588.88", hint: "Holdout, 219 unseen homes" },
            { label: "RMSE", value: "$26,442.07", hint: "Holdout, 219 unseen homes" },
            { label: "R²", value: "0.9081", hint: "Holdout, 219 unseen homes" },
            { label: "Quality Gates", value: "5 / 5", hint: "QG-01 to QG-05 passed" },
            { label: "Tests", value: "34 / 34", hint: "pytest suite passed" },
        ],
        featured: true,
        interactive: true,
        status: "published",
    },
];

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
    return PROJECTS.find((project) => project.slug === slug);
}