/**
 * Inventory of verified local assets under `public/images/house-price/`.
 * Only filenames confirmed present on disk are listed here (9 screenshots +
 * 2 drift figures).
 */

export interface ArtifactItem {
    id: string;
    src: string;
    title: string;
    alt: string;
    caption: string;
    stage: "gates" | "registry" | "serving" | "drift";
}

export const ARTIFACT_STAGES: {
    id: ArtifactItem["stage"];
    title: string;
    description: string;
}[] = [
        {
            id: "gates",
            title: "Automated Quality Gates",
            description:
                "Training runs are evaluated against QG-01 through QG-05 before they can advance to the model registry.",
        },
        {
            id: "registry",
            title: "Model Registry & Zero-Restart Lifecycle",
            description:
                "MLflow registry tracking paired with alias hot-swap promotion and rollback verified against live health checks.",
        },
        {
            id: "serving",
            title: "Serving & Observability",
            description:
                "Containerized FastAPI smoke test, structured JSON request logging, and the Grafana operational dashboard.",
        },
        {
            id: "drift",
            title: "Drift Monitoring Snapshot",
            description:
                "Saved drift report output summarizing distribution shifts across the 79 raw input features.",
        },
    ];

export const SCREENSHOT_ARTIFACTS: ArtifactItem[] = [
    {
        id: "train-gate-fail",
        src: "/images/house-price/01_train_gate_fail.png",
        title: "Training run blocked by quality gate",
        alt: "Terminal output showing a training run failing automated quality gate checks before model promotion",
        caption:
            "Negative-path verification: an under-performing candidate run is blocked from being promoted into the registry.",
        stage: "gates",
    },
    {
        id: "train-gate-pass",
        src: "/images/house-price/01_train_gate_pass.png",
        title: "Training run passing all 5 quality gates",
        alt: "Terminal output showing a training run passing all five automated quality gates",
        caption:
            "Positive-path verification: the selected Lasso pipeline passes QG-01 through QG-05 and clears registration.",
        stage: "gates",
    },
    {
        id: "mlflow-registry",
        src: "/images/house-price/02_mlflow_registry.png",
        title: "MLflow Model Registry",
        alt: "MLflow Model Registry interface listing versioned house-price model runs and assigned aliases",
        caption:
            "Registered model versions and alias assignments tracked in MLflow for reproducible promotion and rollback.",
        stage: "registry",
    },
    {
        id: "promote-health",
        src: "/images/house-price/03_promote_health.png",
        title: "Health check after alias promotion",
        alt: "Health endpoint response captured after promoting the active MLflow registry alias without restarting the service",
        caption:
            "Service health response following alias promotion (hot-swap) with zero container restarts.",
        stage: "registry",
    },
    {
        id: "rollback-health",
        src: "/images/house-price/03_rollback_health.png",
        title: "Health check after alias rollback",
        alt: "Health endpoint response captured after rolling back the active MLflow registry alias without restarting the service",
        caption:
            "Service health response after rolling the registry alias back to the previous version with zero restarts.",
        stage: "registry",
    },
    {
        id: "docker-smoke-test",
        src: "/images/house-price/04_docker_smoke_test.png",
        title: "Docker smoke test",
        alt: "Terminal output of an automated smoke test against the containerized FastAPI serving stack",
        caption:
            "End-to-end smoke test verifying that the containerized FastAPI service loads the model and serves predictions.",
        stage: "serving",
    },
    {
        id: "json-logs",
        src: "/images/house-price/05_json_logs.png",
        title: "Structured JSON application logs",
        alt: "Container log output showing structured JSON log entries emitted by the prediction API",
        caption:
            "Machine-parseable JSON log entries captured during inference and health checks for operational debugging.",
        stage: "serving",
    },
    {
        id: "grafana-dashboard",
        src: "/images/house-price/06_grafana_dashboard.png",
        title: "Grafana operational dashboard",
        alt: "Grafana dashboard displaying Prometheus metrics for the house-price prediction service",
        caption:
            "Operational dashboard backed by Prometheus scraping to monitor serving status, traffic, and alerts.",
        stage: "serving",
    },
    {
        id: "drift-report",
        src: "/images/house-price/07_drift_report.png",
        title: "Drift report output",
        alt: "Saved statistical drift detection report showing feature-level stability diagnostics",
        caption:
            "Generated drift detection report combining PSI, KS tests, Chi-Square with Cramér’s V, and BH-FDR correction.",
        stage: "drift",
    },
];

export const DRIFT_FIGURES: ArtifactItem[] = [
    {
        id: "top-psi-comparison",
        src: "/images/house-price/top_psi_comparison.png",
        title: "Top PSI feature comparison",
        alt: "Bar chart comparing Population Stability Index values for the highest-shifting features",
        caption:
            "Features ranked by Population Stability Index (PSI). Enlarge to inspect exact axis labels and thresholds.",
        stage: "drift",
    },
    {
        id: "drifted-feature-distributions",
        src: "/images/house-price/drifted_feature_distributions.png",
        title: "Drifted feature distributions",
        alt: "Distribution plots comparing reference and monitored data for the most shifted input features",
        caption:
            "Reference versus monitored distribution overlays for the features flagged in the drift analysis.",
        stage: "drift",
    },
];