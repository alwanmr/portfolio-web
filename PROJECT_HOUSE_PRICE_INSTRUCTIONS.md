# Project-Specific Instructions — House Price Prediction (Interactive MLOps Case Study)

Apply `GLOBAL_INSTRUCTIONS.md` for all theming, typography, spacing, responsiveness, navigation, and shared UI primitives. Register and build **only this one published project** right now at route `/projects/house-price`.

---

## 1. Project Assets & Registry Entry

Required local files (already exported/copied into the repository):
- Model bundle: `src/data/model_web_export.json` (`102.9 KB`, self-contained fitted `Lasso` pipeline export)
- Evidence visuals (`public/images/house-price/`, 11 PNG files total):
  - `01_train_gate_fail.png`
  - `01_train_gate_pass.png`
  - `02_mlflow_registry.png`
  - `03_promote_health.png`
  - `03_rollback_health.png`
  - `04_docker_smoke_test.png`
  - `05_json_logs.png`
  - `06_grafana_dashboard.png`
  - `07_drift_report.png`
  - `top_psi_comparison.png`
  - `drifted_feature_distributions.png`

Register in `src/data/projects.ts` (`PROJECTS` contains ONLY this entry right now):
- `slug`: `'house-price'`
- `title`: `'House Price Prediction — End-to-End MLOps Pipeline'` (NO `02.` prefix in visible UI!)
- `category`: `'MLOps'`
- `tags`: `['Python', 'scikit-learn', 'MLflow', 'FastAPI', 'Docker', 'Prometheus', 'Grafana', 'TypeScript']`
- `href`: `'/projects/house-price'`
- `repoUrl`: `'https://github.com/alwanmr/Portfolio/tree/main/02-house-price-mlops'`
- `interactive`: `true`
- `featured`: `true`
- `status`: `'published'`
- Key summary metrics in the Spotlight card (pulled dynamically from `model_web_export.json -> metrics_and_gates`): Test MAE, RMSE, R², Quality Gates `5 / 5`, Tests `34 / 34`.

External verified CTA links (NO demo video link, NO dead placeholders):
- GitHub Repository (`Docker / FastAPI / MLflow`): `https://github.com/alwanmr/Portfolio/tree/main/02-house-price-mlops`
- Docker Compose Stack: `https://github.com/alwanmr/Portfolio/blob/main/02-house-price-mlops/docker-compose.yml`
- Drift Summary Report: `https://github.com/alwanmr/Portfolio/blob/main/02-house-price-mlops/reports/drift/drift_comparison_summary.md`

Local domain-to-global badge mapping (keep inside `/projects/house-price` components only):
- `PASSED`, `NO_DRIFT`, `Healthy`, `UP`, `LOADED` -> global `<StatusBadge variant="success" />`
- `MODERATE_DRIFT` -> global `<StatusBadge variant="warning" />`
- `FAILED`, `DRIFT_DETECTED`, `BLOCKED` -> global `<StatusBadge variant="danger" />`
- Price-driver positive deltas -> `--accent` (sage); negative deltas -> `--accent-warm` (terracotta)

---

## 2. Client-Side TypeScript Inference Engine (Zero Python Backend)

The interactive estimator MUST run **100% locally in the browser** via TypeScript (`src/lib/house-price/predict.ts`), with zero backend API dependency and zero cold start on Vercel. Read ALL parameters dynamically from `src/data/model_web_export.json` — DO NOT hardcode medians, scalers, categories, intercept, formulas, or coefficients.

Exact execution order inside `predict(features)`:
1. Normalize `MSSubClass` to integer string (e.g., `60` or `"60.0"` -> `"60"`, missing/blank -> `"nan"`).
2. Fill `imputer.structural_na_categorical_cols` with `"None"`.
3. Fill `imputer.structural_zero_num_cols` with `0`.
4. Impute missing `LotFrontage` using `imputer.lot_frontage_by_neighborhood[Neighborhood]`, falling back to `imputer.global_lot_frontage_median`.
5. Compute `HasGarageYrBlt = (raw GarageYrBlt is finite) ? 1 : 0` **BEFORE** repair/imputation; cap `GarageYrBlt <= YrSold`; fill missing `GarageYrBlt` with `YearBuilt`.
6. Apply residual fallbacks via `imputer.numeric_medians` and `imputer.categorical_modes`.
7. Compute all `feature_engineering.domain_groups` (`area`, `rooms`, `amenities`, `interactions`) exactly matching `feature_engineering.formulas`.
8. Compute `MoSold_sin` and `MoSold_cos` via `2 * Math.PI * (MoSold / period)`.
9. Build the encoded vector in exact `ColumnTransformer` block order:
   - `continuous_log`: `Math.log1p(Math.max(clip_min, val))`, then `(x - mean) / scale`
   - `discrete_year_binary`: `(x - mean) / scale`
   - `ordinal`: category index (`unknown_value = -1` if unseen), then `(idx - mean) / scale`
   - `nominal`: `1` if exact string match else `0` (ignore unseen categories)
10. Sparse dot product & inverse target transform:
    - `logPred = model.intercept + Σ(term.coef * xEncoded[term.index])`
    - `usdPred = Math.expm1(logPred)`

Also expose a companion explainability function (e.g., `explainPrediction(features)`) returning:
- `usdPred`, `logPred`, `referenceUsd` (`model.reference_pred_mean_usd_geometric`)
- Feature contributions grouped by `source_feature`, using exact `log1p`-space deviation from training encoded mean:
  `deltaLog = coef * (xEncoded[index] - term.train_mean)`
  and estimated USD impact:
  `deltaUsd = usdPred - Math.expm1(logPred - deltaLog)`
- Top 5 drivers ranked by `Math.abs(deltaLog)` (clearly distinguishing UP vs DOWN drivers)
- Distribution / Luxury Shift diagnostics comparing current `usdPred`, `GrLivArea`, `TotalBsmtSF`, and `OverallQual` against `distribution_summary.luxury_shift_thresholds` (p90 of `X_train`)

Sparsity parity rule:
- Keep **ALL 127 exact non-zero coefficients** active inside `predict()` (including `CentralAir_Y`, `coef ~1.60e-17`, required for exact numerical parity with scikit-learn).
- Display sparsity in KPI cards as **`126 / 251`** active features (`> 1e-12`), with a concise tooltip/footnote explaining that 1 machine-epsilon collinear weight (`CentralAir_Y`, `1.60e-17`) is retained in the bundle for numerical parity.

Automated Parity Unit Tests (Vitest or Jest):
- Validate **ALL 7 entries** in `model_web_export.json -> golden_test_vectors`:
  - `test_csv_row_0` (`Ames Id=1461`, `$115,841.85`)
  - `preset_entry` (`Ames Id=148`, `$118,300.79`)
  - `preset_mid_market` (`Ames Id=17`, `$174,949.95`)
  - `preset_luxury` (`Ames Id=42`, `$327,509.40`)
  - `preset_holdout_real` (`Ames Id=25`, `$194,317.45`)
  - `edge_imputation_and_repair` (`$175,939.01`)
  - `edge_missing_garage_and_unseen_cats` (`$107,550.42`)
- Assert `Math.abs(usdPred - vec.expected_usd) < 0.01` for every vector.

---

## 3. Interactive Estimator UX (10-Second Experience)

Design the interactive predictor as the centerpiece directly below the case study intro / Author Byline so visitors can test the model within seconds:

- **One-click Presets** (loaded directly from `model_web_export.json -> presets`, horizontal-snap scroll on mobile portrait):
  1. `Entry Home` (`Ames Id=148`, `< $140k` tier)
  2. `Mid-Market Home` (`Ames Id=17`, `$140k–$220k` tier)
  3. `Luxury Home` (`Ames Id=42`, `> $220k` tier)
  4. `Real Holdout Test` (`Ames Id=25`: Pred `$194,317.45` vs. Actual `$194,000.00`, error `+$317.45` / `0.16%`) — MUST include a small honest caption clarifying this is a single representative holdout sample while overall Holdout Test MAE across all 219 unseen homes is `$14,588.88`.
- **Progressive Disclosure — 9 Primary Controls** (clean sliders/selects with live tabular numeric readouts):
  `OverallQual`, `Neighborhood`, `GrLivArea`, `TotalBsmtSF`, `GarageCars`, `YearBuilt`, `YearRemodAdd`, `FullBath`, `KitchenQual` (plus optional `BedroomAbvGr` if layout feels balanced).
- **Sticky Live Prediction Summary:**
  - On desktop / landscape tablet: sticky right-hand column showing large monospace Predicted USD, subtle delta vs. active preset baseline, **Distribution / Luxury Shift** badge (calm earthy warning when inputs cross `X_train` p90 thresholds), and **"Why this Price?"** top 5 driver bars (sage UP / terracotta DOWN + USD impact).
  - On mobile portrait: compact sticky bottom bar displaying live Predicted USD + Luxury Shift status while scrolling through controls.
- **Advanced Accordion:** `"Advanced Specifications (All 79 Features)"` organized into clean collapsible sub-groups (`Lot & Exterior`, `Basement`, `Garage`, `Porch & Pool`, `Interior & Rooms`, `Sale Context`). Populate dropdown options directly from `preprocessing.nominal.categories` and `preprocessing.ordinal.categories`.
- **Reset to Preset** button + **"View Raw JSON Payload"** panel (reusing global `<CodePayloadViewer />`) showing the exact live 79-feature object sent to `predict()` with one-click Copy.
- **CRITICAL IMPUTATION RULE:** NEVER pass empty strings or `null` for untouched features when loading a preset or adjusting a slider (otherwise `DomainSemanticImputer` interprets absent garage/basement features as `0` / `"None"`). Always hold a complete 79-feature state initialized from the active preset and patch only changed field(s).

---

## 4. Single-Source-of-Truth Metrics & Quality Gates

Read ALL model metrics and Quality Gates (`QG-01`–`QG-05`) dynamically from `model_web_export.json -> metrics_and_gates` (NEVER mix with older notebook/v2 numbers):
- Holdout Test (219 unseen rows): **MAE `$14,588.88`** | **RMSE `$26,442.07`** | **R² `0.9081`** | **MAPE `7.96%`**
- Validation / Overfit Check: **Val MAE `$13,319.08`** | **Train MAE `$12,462.52`** | **Overfit Gap `$856.56`**
- Active Features: **`126 / 251`** (`> 1e-12`, tooltip noting `CentralAir_Y` `1.60e-17` retained for parity)
- Quality Gates: **`5 / 5 PASSED`** (`QG-01 <= $16,500`, `QG-02 <= $28,000`, `QG-03 >= 0.9000`, `QG-04 <= $2,500`, `QG-05 == 1.0`)
- Automated Test Suite badge: **`34 / 34 tests passed`** (`pytest`, matching `README.md`)

---

## 5. MLOps Evidence Tabs (Click-to-Zoom via Global LightboxModal)

Build a clean tabbed evidence section showcasing the production engineering behind the model (every PNG MUST open in `<LightboxModal />`):

1. **Lifecycle & Quality Gates**
   - `01_train_gate_fail.png` — explicitly note `alpha=0.5` underfit run was blocked from Model Registry registration.
   - `01_train_gate_pass.png` — baseline `alpha=0.00035` passing all 5 gates.
   - `02_mlflow_registry.png` — `house-price-lasso` registry versions with `@champion` / `@previous` lifecycle aliases.

2. **Zero-Restart Deploy**
   - `03_promote_health.png` & `03_rollback_health.png`
   - `04_docker_smoke_test.png` — 4 healthy services + end-to-end smoke test.
   - Highlight live registry hot-swap on unlabeled `test.csv` row `Id=1461`: **`v1 $115,841.85 -> v2 $115,614.85 -> rollback v1 $115,841.85`** (zero restarts, `POST /admin/reload` protected by constant-time `X-Admin-Token` check).
   - Brief FastAPI endpoint strip: `/health`, `/predict`, `/metrics`, `/admin/reload`, `/docs`.

3. **Observability**
   - `05_json_logs.png` — structured single-line JSON stdout logs with secret redaction (`258` verified lines, zero token/payload leaks).
   - `06_grafana_dashboard.png` — 4-service Docker Compose (`mlflow:5000`, `api:8000`, `prometheus:9090`, `grafana:3000`), **14-panel** Grafana dashboard (`House Price Prediction — MLOps Operational Monitoring`), **5 Prometheus alert rules** (`APITargetDown`, `ModelNotLoaded`, `HighAPIErrorRate5xx`, `HighPredictionValidationErrorRate4xx`, `HighPredictionLatencyP95`), local latency `p50=38.6 ms / p95=78.5 ms`, and simulated `luxury_shift` live shift (`SalePrice` p50 -> `$293K`, `GrLivArea` p50 -> `1.75K`, `TotalBsmtSF` p50 -> `1.58K`, `OverallQual` p50 -> `8.17`).

4. **Statistical Drift Diagnostics**
   - Authoritative 3-way validation table matching `README.md` & `drift_comparison_summary.md` (reference `X_train`: 1,022 rows, predicted median **`$166,068.84`**):
     - `normal_iid` (`X_train` vs holdout `X_test`, 219 rows): `NO_DRIFT` | `0` sig / `2` mod / `77` none | `0` BH-FDR | exit `0` | Pred median **`$150,176.64`** | **`PSI 0.0762`** | KS `0.1014` (`p=0.0456`)
     - `normal` (`X_train` vs Kaggle `test.csv`, 1,459 rows): `NO_DRIFT` | `0` sig / `0` mod / `79` none | `0` BH-FDR | exit `0` | Pred median **`$158,391.28`** | **`PSI 0.0176`** | KS `0.0525` (`p=0.0695`)
     - `drifted` (`X_train` vs synthetic shifted `test.csv`, 1,459 rows): `DRIFT_DETECTED` | `10` sig / `0` mod / `69` none | `10` BH-FDR | exit `1` | Pred median **`$218,162.93`** | **`PSI 0.5685`** | KS `0.3156` (`p=0.00e+00`)
   - Sensitivity & specificity callout: `10 / 10` injected shifts detected (e.g., `YearRemodAdd` PSI `2.5768`, `OverallQual` `1.9728`, `Neighborhood` `0.8572`), `6 / 6` untouched control features clean (`NO_DRIFT`).
   - Images: `07_drift_report.png`, `top_psi_comparison.png`, `drifted_feature_distributions.png`.
   - **MANDATORY TRANSPARENT CAPTION** placed directly beneath the drift images:
     > `"Note: Earlier screenshot and plot captures may show minor decimal differences from a prior execution run. The summary table above reflects the authoritative verified report run matching README.md and drift_comparison_summary.md ($218,162.93 / PSI 0.5685 drifted, $158,391.28 / PSI 0.0176 normal, $150,176.64 / PSI 0.0762 normal IID)."`

Include a concise closing section covering:
- **Statistical Limitations** (univariate blind spot, covariate shift != MAE degradation, sample-size/multiple testing mitigated by BH-FDR, zero-inflation/rare categories, binning/epsilon sensitivity, offline batch vs. real-time alerts).
- **"What I Would Do Differently in Real Production"** (CI/CD automation, secret manager + TLS reverse proxy, Alertmanager + PagerDuty routing, scheduled retraining via Airflow/Cron, DVC data versioning, async Pushgateway for scalar PSI trend tracking).
- Clean CTA buttons (GitHub Repo, Docker Compose, Drift Report — NO video link) + compact Connect card linking back to `/`.

---

## 6. Verification Checklist Before Finishing

Run and confirm all checks:
1. Automated TypeScript parity test suite passes (`Math.abs(usdPred - vec.expected_usd) < 0.01` on all 7 golden vectors).
2. `npx tsc --noEmit` passes with zero errors.
3. `npm run build` succeeds cleanly (zero missing image/import/hydration issues).
4. Verify zero horizontal overflow and readable layouts on mobile portrait, mobile/tablet landscape, and desktop — including the sticky predicted-price bar and `<LightboxModal />`.
5. Output a concise summary of files created, parity test results, and where to place `public/images/profile/portrait.jpg`.
