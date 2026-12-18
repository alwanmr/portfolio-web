/**
 * Client-side House Price inference engine (zero backend).
 *
 * Every parameter (imputer medians, feature-engineering formulas, scalers,
 * category lists, intercept, coefficients) is read from
 * `src/data/model_web_export.json`. Nothing model-specific is hardcoded here.
 *
 * Execution order mirrors the exported scikit-learn pipeline:
 *   impute -> engineer -> cyclical month -> encode (ColumnTransformer order)
 *   -> sparse Lasso dot product -> expm1 inverse target transform.
 *
 * NOTE: this module bundles the full JSON (~103 KB). Import it only from the
 * case-study route, never from lightweight pages such as the homepage.
 */
import modelJson from "@/data/model_web_export.json";

/* -------------------------------------------------------------------------- */
/* Public types                                                                */
/* -------------------------------------------------------------------------- */

export type FeatureValue = number | string | null | undefined;
export type FeatureInput = Record<string, FeatureValue>;
export type FeatureKind = "numeric" | "ordinal" | "nominal";

export interface PredictionResult {
    logPred: number;
    usdPred: number;
}

export type DriverDirection = "up" | "down";

export interface PriceDriver {
    /** Source feature name, e.g. "GrLivArea" or "Neighborhood". */
    feature: string;
    label: string;
    /** Effective value used by the model (after imputation / engineering). */
    value: number | string;
    /** Log-space deviation from the training-mean baseline. */
    deltaLog: number;
    /** Estimated USD impact of this driver at the current prediction. */
    deltaUsd: number;
    direction: DriverDirection;
}

export type LuxuryShiftLevel = "none" | "partial" | "strong";

export interface LuxuryShiftCheck {
    key: "predictedPrice" | "grLivArea" | "totalBsmtSF" | "overallQual";
    label: string;
    unit: "usd" | "sqft" | "score";
    value: number;
    /** X_train 90th percentile. */
    threshold: number;
    exceeded: boolean;
}

export interface LuxuryShiftDiagnostics {
    checks: LuxuryShiftCheck[];
    exceededCount: number;
    level: LuxuryShiftLevel;
}

export interface PredictionExplanation extends PredictionResult {
    referenceUsd: number;
    referenceLog: number;
    deltaVsReferenceUsd: number;
    /** All source-feature groups, sorted by |deltaLog| descending. */
    drivers: PriceDriver[];
    /** Top 5 non-zero drivers (mix of UP and DOWN). */
    topDrivers: PriceDriver[];
    /** Largest |deltaLog| among topDrivers, handy for scaling bars. */
    maxAbsDeltaLog: number;
    /** Sum of all deltaLog values (equals logPred - referenceLog). */
    sumDeltaLog: number;
    luxuryShift: LuxuryShiftDiagnostics;
}

export interface ValidationIssue {
    field: string;
    severity: "error" | "warning";
    message: string;
}

export interface ValidationResult {
    ok: boolean;
    issues: ValidationIssue[];
}

export interface HousePreset {
    id: string;
    label: string;
    description: string;
    source: string;
    amesId: number | null;
    actualSalePrice: number | null;
    /** Complete 79-feature object. Spread it; never blank out fields. */
    features: FeatureInput;
}

export interface GoldenTestVector {
    id: string;
    description: string;
    amesId: number | null;
    actualSalePrice: number | null;
    expectedLogPred: number;
    expectedUsd: number;
    features: FeatureInput;
}

export interface QualityGate {
    gateId: string;
    metric: string;
    observed: number;
    operator: string;
    threshold: number;
    passed: boolean;
    description: string;
}

export interface NumericSummary {
    min: number;
    p05: number;
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
    p95: number;
    p99: number;
    max: number;
    mean: number;
    std: number;
}

export interface PreparedRow {
    /** Numeric raw + engineered features after imputation. */
    num: Record<string, number>;
    /** Categorical raw features after imputation (MSSubClass normalized). */
    cat: Record<string, string>;
}

/* -------------------------------------------------------------------------- */
/* Internal JSON typing (only the parts used here)                             */
/* -------------------------------------------------------------------------- */

interface ActiveCoefficient {
    index: number;
    name: string;
    block: string;
    source_feature: string;
    category: string | null;
    coef: number;
    train_mean: number;
}

interface ScaledBlock {
    columns: string[];
    mean: number[];
    scale: number[];
}

interface ModelBundle {
    model: {
        alpha: number;
        intercept: number;
        reference_log_pred_mean: number;
        reference_pred_mean_usd_geometric: number;
        n_raw_features: number;
        n_encoded_features: number;
        n_active_nonzero_exact: number;
        n_active_nonzero_gt_1e12: number;
        tiny_coefs_le_1e12: { index: number; name: string; coef: number }[];
        active_coefficients: ActiveCoefficient[];
    };
    metrics_and_gates: {
        split_sizes: Record<string, number>;
        metrics: {
            train: { mae: number; rmse: number; r2: number; mape: number };
            validation: {
                mae: number;
                rmse: number;
                r2: number;
                mape: number;
                overfit_gap_mae: number;
            };
            test: { mae: number; rmse: number; r2: number; mape: number };
            inference_integrity: number;
        };
        quality_gates: {
            gate_id: string;
            metric: string;
            observed: number;
            operator: string;
            threshold: number;
            passed: boolean;
            description: string;
        }[];
        all_gates_passed: boolean;
    };
    imputer: {
        coded_nominal_cols: string[];
        structural_na_categorical_cols: string[];
        structural_zero_num_cols: string[];
        lot_frontage_by_neighborhood: Record<string, number>;
        global_lot_frontage_median: number;
        garage_yr_blt_rule: {
            has_indicator_col: string;
            cap_at_yr_sold: boolean;
            fallback_col: string;
        };
        numeric_medians: Record<string, number>;
        categorical_modes: Record<string, string>;
    };
    feature_engineering: {
        domain_groups: string[];
        cyclical_month: {
            col: string;
            period: number;
            sin_col: string;
            cos_col: string;
        };
        formulas: Record<string, Record<string, string>>;
    };
    preprocessing: {
        raw_features: string[];
        continuous_log: ScaledBlock & { log1p_clip_min: number };
        discrete_year_binary: ScaledBlock;
        ordinal: ScaledBlock & { categories: string[][]; unknown_value: number };
        nominal: { columns: string[]; categories: string[][] };
    };
    distribution_summary: {
        reference_rows: number;
        numeric_features: Record<string, NumericSummary>;
        predicted_sale_price_usd: Record<string, number>;
        luxury_shift_thresholds: {
            sale_price_p90_usd: number;
            gr_liv_area_p90_sqft: number;
            total_bsmt_sf_p90_sqft: number;
            overall_qual_p90: number;
        };
    };
    presets: {
        id: string;
        label: string;
        description: string;
        source: string;
        ames_id: number | null;
        actual_sale_price: number | null;
        features: FeatureInput;
    }[];
    golden_test_vectors: {
        id: string;
        description: string;
        ames_id: number | null;
        actual_sale_price: number | null;
        expected_log_pred: number;
        expected_usd: number;
        features: FeatureInput;
    }[];
}

const MODEL = modelJson as unknown as ModelBundle;

/* -------------------------------------------------------------------------- */
/* Formula compiler (feature_engineering.formulas are strings in the JSON)     */
/* -------------------------------------------------------------------------- */

type Vars = Record<string, number>;
type Evaluator = (vars: Vars) => number;

const COMPARATORS: Record<string, (a: number, b: number) => boolean> = {
    ">": (a, b) => a > b,
    "<": (a, b) => a < b,
    ">=": (a, b) => a >= b,
    "<=": (a, b) => a <= b,
    "==": (a, b) => a === b,
    "!=": (a, b) => a !== b,
};

const isComparator = (token: string | undefined): token is string =>
    token !== undefined &&
    Object.prototype.hasOwnProperty.call(COMPARATORS, token);

function tokenize(source: string): string[] {
    const tokens: string[] = [];
    let i = 0;
    while (i < source.length) {
        const ch = source[i];
        if (/\s/.test(ch)) {
            i += 1;
            continue;
        }
        const rest = source.slice(i);
        const two = rest.slice(0, 2);
        if (isComparator(two)) {
            tokens.push(two);
            i += 2;
            continue;
        }
        if ("+-*/><?:()".includes(ch)) {
            tokens.push(ch);
            i += 1;
            continue;
        }
        // Numbers must not be glued to letters: "1stFlrSF" is an identifier.
        const num = /^\d+(?:\.\d+)?/.exec(rest);
        if (num && !/^[A-Za-z0-9_]/.test(rest.slice(num[0].length))) {
            tokens.push(num[0]);
            i += num[0].length;
            continue;
        }
        const ident = /^[A-Za-z0-9_]+/.exec(rest);
        if (ident) {
            tokens.push(ident[0]);
            i += ident[0].length;
            continue;
        }
        throw new Error(`Unsupported character "${ch}" in formula: ${source}`);
    }
    return tokens;
}

function compileExpression(source: string): Evaluator {
    const tokens = tokenize(source);
    let pos = 0;

    const peek = () => tokens[pos];
    const next = () => tokens[pos++];
    const expect = (token: string) => {
        if (next() !== token) {
            throw new Error(`Expected "${token}" in formula: ${source}`);
        }
    };

    function parseTernary(): Evaluator {
        const condition = parseComparison();
        if (peek() === "?") {
            next();
            const whenTrue = parseTernary();
            expect(":");
            const whenFalse = parseTernary();
            return (vars) => (condition(vars) !== 0 ? whenTrue(vars) : whenFalse(vars));
        }
        return condition;
    }

    function parseComparison(): Evaluator {
        const left = parseAdditive();
        const op = peek();
        if (isComparator(op)) {
            next();
            const right = parseAdditive();
            const compare = COMPARATORS[op];
            return (vars) => (compare(left(vars), right(vars)) ? 1 : 0);
        }
        return left;
    }

    function parseAdditive(): Evaluator {
        let left = parseTerm();
        while (peek() === "+" || peek() === "-") {
            const op = next();
            const right = parseTerm();
            const prev = left;
            left =
                op === "+"
                    ? (vars) => prev(vars) + right(vars)
                    : (vars) => prev(vars) - right(vars);
        }
        return left;
    }

    function parseTerm(): Evaluator {
        let left = parseUnary();
        while (peek() === "*" || peek() === "/") {
            const op = next();
            const right = parseUnary();
            const prev = left;
            left =
                op === "*"
                    ? (vars) => prev(vars) * right(vars)
                    : (vars) => prev(vars) / right(vars);
        }
        return left;
    }

    function parseUnary(): Evaluator {
        if (peek() === "-") {
            next();
            const inner = parseUnary();
            return (vars) => -inner(vars);
        }
        return parsePrimary();
    }

    function parsePrimary(): Evaluator {
        const token = next();
        if (token === undefined) {
            throw new Error(`Unexpected end of formula: ${source}`);
        }
        if (token === "(") {
            const inner = parseTernary();
            expect(")");
            return inner;
        }
        if (/^\d+(?:\.\d+)?$/.test(token)) {
            const value = Number(token);
            return () => value;
        }
        return (vars) => {
            const value = vars[token];
            if (value === undefined) {
                throw new Error(`Unknown variable "${token}" in formula: ${source}`);
            }
            return value;
        };
    }

    const evaluator = parseTernary();
    if (pos !== tokens.length) {
        throw new Error(`Unexpected token "${tokens[pos]}" in formula: ${source}`);
    }
    return evaluator;
}

/* -------------------------------------------------------------------------- */
/* One-time model preparation                                                  */
/* -------------------------------------------------------------------------- */

const P = MODEL.preprocessing;
const IMPUTER = MODEL.imputer;
const FE = MODEL.feature_engineering;
const CONT = P.continuous_log;
const DISC = P.discrete_year_binary;
const ORD = P.ordinal;
const NOM = P.nominal;
const DIST = MODEL.distribution_summary;
const TERMS = MODEL.model.active_coefficients;

const GARAGE_YEAR_COL = "GarageYrBlt";
const YEAR_SOLD_COL = "YrSold";
const SPARSITY_EPSILON_NOTE = 1e-12;

const FORMULAS: { name: string; evaluate: Evaluator }[] = FE.domain_groups.flatMap(
    (group) =>
        Object.entries(FE.formulas[group] ?? {}).map(([name, source]) => ({
            name,
            evaluate: compileExpression(source),
        })),
);

const CATEGORICAL_RAW = new Set<string>([...ORD.columns, ...NOM.columns]);
const NUMERIC_RAW = P.raw_features.filter((name) => !CATEGORICAL_RAW.has(name));
const LOT_FRONTAGE_BY_NEIGHBORHOOD = new Map<string, number>(
    Object.entries(IMPUTER.lot_frontage_by_neighborhood),
);

const CONT_OFFSET = 0;
const DISC_OFFSET = CONT_OFFSET + CONT.columns.length;
const ORD_OFFSET = DISC_OFFSET + DISC.columns.length;
const NOM_OFFSET = ORD_OFFSET + ORD.columns.length;

const ORD_LOOKUPS = ORD.categories.map(
    (categories) =>
        new Map<string, number>(categories.map((c, i) => [c, i] as [string, number])),
);

let nominalCursor = NOM_OFFSET;
const NOM_LAYOUT = NOM.columns.map((column, i) => {
    const categories = NOM.categories[i];
    const entry = {
        column,
        base: nominalCursor,
        lookup: new Map<string, number>(
            categories.map((c, j) => [c, j] as [string, number]),
        ),
    };
    nominalCursor += categories.length;
    return entry;
});

/** Length of the encoded vector; must equal model.n_encoded_features (251). */
export const ENCODED_LENGTH = nominalCursor;

export const RAW_FEATURE_NAMES: readonly string[] = P.raw_features;
const RAW_FEATURE_SET = new Set<string>(P.raw_features);

const FEATURE_KIND = new Map<string, FeatureKind>(
    P.raw_features.map((name) => [
        name,
        ORD.columns.includes(name)
            ? "ordinal"
            : NOM.columns.includes(name)
                ? "nominal"
                : "numeric",
    ]),
);

const CATEGORY_OPTIONS = new Map<string, string[]>();
ORD.columns.forEach((col, i) => CATEGORY_OPTIONS.set(col, ORD.categories[i]));
NOM.columns.forEach((col, i) => CATEGORY_OPTIONS.set(col, NOM.categories[i]));

/* -------------------------------------------------------------------------- */
/* Coercion helpers                                                            */
/* -------------------------------------------------------------------------- */

function toNumber(value: FeatureValue): number {
    if (typeof value === "number") return value;
    if (typeof value === "string") {
        const trimmed = value.trim();
        return trimmed === "" ? Number.NaN : Number(trimmed);
    }
    return Number.NaN;
}

function toCategory(value: FeatureValue): string | null {
    if (value === null || value === undefined) return null;
    if (typeof value === "number") {
        return Number.isFinite(value) ? String(value) : null;
    }
    return value;
}

/** 60 | "60" | "60.0" -> "60"; missing / blank / non-numeric -> "nan". */
function normalizeCodedNominal(value: FeatureValue): string {
    if (value === null || value === undefined) return "nan";
    const n = toNumber(value);
    return Number.isFinite(n) ? String(Math.trunc(n)) : "nan";
}

const safeScale = (scale: number) => (scale === 0 ? 1 : scale);

/* -------------------------------------------------------------------------- */
/* Pipeline                                                                    */
/* -------------------------------------------------------------------------- */

/** Steps 1-8: imputation, feature engineering and cyclical month encoding. */
export function prepareFeatures(features: FeatureInput): PreparedRow {
    const num: Record<string, number> = {};
    const cat: Record<string, string | null> = {};

    for (const name of NUMERIC_RAW) num[name] = toNumber(features[name]);
    for (const name of CATEGORICAL_RAW) cat[name] = toCategory(features[name]);

    // 1. Coded nominal columns (MSSubClass) -> clean integer string.
    for (const name of IMPUTER.coded_nominal_cols) {
        cat[name] = normalizeCodedNominal(features[name]);
    }

    // 2. Structural categorical NA -> "None".
    for (const name of IMPUTER.structural_na_categorical_cols) {
        if (cat[name] === null || cat[name] === undefined) cat[name] = "None";
    }

    // 3. Structural numeric NA -> 0.
    for (const name of IMPUTER.structural_zero_num_cols) {
        if (!Number.isFinite(num[name])) num[name] = 0;
    }

    // 4. LotFrontage by neighborhood median, then global median.
    if (!Number.isFinite(num.LotFrontage)) {
        const neighborhood = cat.Neighborhood ?? "";
        num.LotFrontage =
            LOT_FRONTAGE_BY_NEIGHBORHOOD.get(neighborhood) ??
            IMPUTER.global_lot_frontage_median;
    }

    // 5. GarageYrBlt: indicator BEFORE repair, cap at YrSold, fallback to YearBuilt.
    const rule = IMPUTER.garage_yr_blt_rule;
    const rawGarageYear = num[GARAGE_YEAR_COL];
    const hasGarageYear = Number.isFinite(rawGarageYear) ? 1 : 0;
    let garageYear = rawGarageYear;
    if (
        rule.cap_at_yr_sold &&
        Number.isFinite(garageYear) &&
        Number.isFinite(num[YEAR_SOLD_COL]) &&
        garageYear > num[YEAR_SOLD_COL]
    ) {
        garageYear = num[YEAR_SOLD_COL];
    }
    if (!Number.isFinite(garageYear)) {
        const fallback = num[rule.fallback_col];
        garageYear = Number.isFinite(fallback)
            ? fallback
            : IMPUTER.numeric_medians[rule.fallback_col];
    }
    num[GARAGE_YEAR_COL] = garageYear;
    num[rule.has_indicator_col] = hasGarageYear;

    // 6. Residual fallbacks (medians / modes).
    for (const [name, median] of Object.entries(IMPUTER.numeric_medians)) {
        if (!Number.isFinite(num[name])) num[name] = median;
    }
    for (const [name, mode] of Object.entries(IMPUTER.categorical_modes)) {
        if (cat[name] === null || cat[name] === undefined) cat[name] = mode;
    }

    // 7. Domain feature engineering (formulas read from the JSON).
    for (const formula of FORMULAS) {
        num[formula.name] = formula.evaluate(num);
    }

    // 8. Cyclical month encoding.
    const month = FE.cyclical_month;
    const angle = 2 * Math.PI * (num[month.col] / month.period);
    num[month.sin_col] = Math.sin(angle);
    num[month.cos_col] = Math.cos(angle);

    return { num, cat: cat as Record<string, string> };
}

/** Step 9: build the encoded vector in exact ColumnTransformer block order. */
export function encodeFeatures(row: PreparedRow): Float64Array {
    const out = new Float64Array(ENCODED_LENGTH);

    for (let i = 0; i < CONT.columns.length; i += 1) {
        const x = Math.log1p(Math.max(CONT.log1p_clip_min, row.num[CONT.columns[i]]));
        out[CONT_OFFSET + i] = (x - CONT.mean[i]) / safeScale(CONT.scale[i]);
    }

    for (let i = 0; i < DISC.columns.length; i += 1) {
        out[DISC_OFFSET + i] =
            (row.num[DISC.columns[i]] - DISC.mean[i]) / safeScale(DISC.scale[i]);
    }

    for (let i = 0; i < ORD.columns.length; i += 1) {
        const index = ORD_LOOKUPS[i].get(row.cat[ORD.columns[i]]) ?? ORD.unknown_value;
        out[ORD_OFFSET + i] = (index - ORD.mean[i]) / safeScale(ORD.scale[i]);
    }

    for (const { column, base, lookup } of NOM_LAYOUT) {
        const hit = lookup.get(row.cat[column]);
        if (hit !== undefined) out[base + hit] = 1; // unseen categories stay all-zero
    }

    return out;
}

interface Evaluation extends PredictionResult {
    row: PreparedRow;
    encoded: Float64Array;
}

function evaluate(features: FeatureInput): Evaluation {
    const row = prepareFeatures(features);
    const encoded = encodeFeatures(row);

    // Step 10: sparse dot product (all exact non-zero coefficients stay active).
    let logPred = MODEL.model.intercept;
    for (const term of TERMS) logPred += term.coef * encoded[term.index];

    return { row, encoded, logPred, usdPred: Math.expm1(logPred) };
}

/** Predict the sale price for a (preferably complete) 79-feature object. */
export function predict(features: FeatureInput): PredictionResult {
    const { logPred, usdPred } = evaluate(features);
    return { logPred, usdPred };
}

/* -------------------------------------------------------------------------- */
/* Explainability ("Why this Price?")                                          */
/* -------------------------------------------------------------------------- */

const FEATURE_LABELS: Record<string, string> = {
    OverallQual: "Overall Quality",
    OverallCond: "Overall Condition",
    OverallGrade: "Quality × Condition",
    Neighborhood: "Neighborhood",
    GrLivArea: "Above-Ground Living Area",
    TotalBsmtSF: "Basement Area",
    TotalSF: "Total Floor Area",
    GarageCars: "Garage Capacity",
    YearBuilt: "Year Built",
    YearRemodAdd: "Year Remodeled",
    FullBath: "Full Bathrooms",
    TotalBathrooms: "Total Bathrooms",
    KitchenQual: "Kitchen Quality",
    BedroomAbvGr: "Bedrooms",
    LotArea: "Lot Size",
    TotRmsAbvGrd: "Rooms Above Grade",
    Functional: "Home Functionality",
    BsmtQual: "Basement Quality",
    MSZoning: "Zoning Class",
    SaleType: "Sale Type",
    SaleCondition: "Sale Condition",
    KitchenAbvGr: "Kitchens Above Grade",
    MoSold_sin: "Sale Month (seasonal)",
    MoSold_cos: "Sale Month (seasonal)",
};

export function featureLabel(name: string): string {
    return FEATURE_LABELS[name] ?? name.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
}

function computeLuxuryShift(
    row: PreparedRow,
    usdPred: number,
): LuxuryShiftDiagnostics {
    const t = DIST.luxury_shift_thresholds;
    const checks: LuxuryShiftCheck[] = [
        {
            key: "predictedPrice",
            label: "Predicted price",
            unit: "usd",
            value: usdPred,
            threshold: t.sale_price_p90_usd,
            exceeded: usdPred > t.sale_price_p90_usd,
        },
        {
            key: "grLivArea",
            label: "Living area",
            unit: "sqft",
            value: row.num.GrLivArea,
            threshold: t.gr_liv_area_p90_sqft,
            exceeded: row.num.GrLivArea > t.gr_liv_area_p90_sqft,
        },
        {
            key: "totalBsmtSF",
            label: "Basement area",
            unit: "sqft",
            value: row.num.TotalBsmtSF,
            threshold: t.total_bsmt_sf_p90_sqft,
            exceeded: row.num.TotalBsmtSF > t.total_bsmt_sf_p90_sqft,
        },
        {
            key: "overallQual",
            label: "Overall quality",
            unit: "score",
            value: row.num.OverallQual,
            threshold: t.overall_qual_p90,
            exceeded: row.num.OverallQual > t.overall_qual_p90,
        },
    ];
    const exceededCount = checks.filter((c) => c.exceeded).length;
    const level: LuxuryShiftLevel =
        exceededCount === 0 ? "none" : exceededCount >= 3 ? "strong" : "partial";
    return { checks, exceededCount, level };
}

/**
 * Per-feature contributions in log1p space, relative to the training mean:
 *   deltaLog = coef * (xEncoded - train_mean)   (grouped by source_feature)
 *   deltaUsd = usdPred - expm1(logPred - deltaLog)
 */
export function explainPrediction(features: FeatureInput): PredictionExplanation {
    const { row, encoded, logPred, usdPred } = evaluate(features);

    const grouped = new Map<string, number>();
    for (const term of TERMS) {
        const delta = term.coef * (encoded[term.index] - term.train_mean);
        grouped.set(term.source_feature, (grouped.get(term.source_feature) ?? 0) + delta);
    }

    let sumDeltaLog = 0;
    const drivers: PriceDriver[] = [];
    for (const [feature, deltaLog] of grouped) {
        sumDeltaLog += deltaLog;
        drivers.push({
            feature,
            label: featureLabel(feature),
            value: feature in row.num ? row.num[feature] : (row.cat[feature] ?? ""),
            deltaLog,
            deltaUsd: usdPred - Math.expm1(logPred - deltaLog),
            direction: deltaLog >= 0 ? "up" : "down",
        });
    }
    drivers.sort((a, b) => Math.abs(b.deltaLog) - Math.abs(a.deltaLog));

    const topDrivers = drivers
        .filter((d) => Math.abs(d.deltaLog) > 1e-9)
        .slice(0, 5);

    const referenceUsd = MODEL.model.reference_pred_mean_usd_geometric;

    return {
        logPred,
        usdPred,
        referenceUsd,
        referenceLog: MODEL.model.reference_log_pred_mean,
        deltaVsReferenceUsd: usdPred - referenceUsd,
        drivers,
        topDrivers,
        maxAbsDeltaLog: topDrivers.length ? Math.abs(topDrivers[0].deltaLog) : 0,
        sumDeltaLog,
        luxuryShift: computeLuxuryShift(row, usdPred),
    };
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                  */
/* -------------------------------------------------------------------------- */

export function validateFeatures(features: FeatureInput): ValidationResult {
    const issues: ValidationIssue[] = [];

    for (const name of RAW_FEATURE_NAMES) {
        const value = features[name];
        const kind = FEATURE_KIND.get(name);

        if (kind === "numeric") {
            if (value === null || value === undefined || value === "") {
                issues.push({
                    field: name,
                    severity: "warning",
                    message: "Missing value; the model will impute it.",
                });
                continue;
            }
            const n = toNumber(value);
            if (!Number.isFinite(n)) {
                issues.push({ field: name, severity: "error", message: "Must be a finite number." });
                continue;
            }
            if (n < 0) {
                issues.push({ field: name, severity: "error", message: "Must not be negative." });
                continue;
            }
            const range = DIST.numeric_features[name];
            if (range && (n < range.min || n > range.max)) {
                issues.push({
                    field: name,
                    severity: "warning",
                    message: `Outside the training range (${range.min}–${range.max}); extrapolation.`,
                });
            }
            continue;
        }

        if (value === null || value === undefined) {
            issues.push({
                field: name,
                severity: "warning",
                message: "Missing value; the model will impute it.",
            });
            continue;
        }
        if (value === "") {
            issues.push({
                field: name,
                severity: "warning",
                message: "Blank value is treated as an unseen category.",
            });
            continue;
        }
        const text = name === "MSSubClass" ? normalizeCodedNominal(value) : String(value);
        if (!CATEGORY_OPTIONS.get(name)?.includes(text)) {
            issues.push({
                field: name,
                severity: "warning",
                message:
                    kind === "ordinal"
                        ? "Unseen category; encoded as the ordinal unknown value."
                        : "Unseen category; ignored by one-hot encoding.",
            });
        }
    }

    for (const key of Object.keys(features)) {
        if (!RAW_FEATURE_SET.has(key)) {
            issues.push({ field: key, severity: "warning", message: "Not a model feature; ignored." });
        }
    }

    return { ok: !issues.some((i) => i.severity === "error"), issues };
}

/* -------------------------------------------------------------------------- */
/* Presets, options and static data accessors (for Batch 4)                    */
/* -------------------------------------------------------------------------- */

export const PRESETS: readonly HousePreset[] = MODEL.presets.map((p) => ({
    id: p.id,
    label: p.label,
    description: p.description,
    source: p.source,
    amesId: p.ames_id,
    actualSalePrice: p.actual_sale_price,
    features: p.features,
}));

export const DEFAULT_PRESET_ID = "mid_market";

/** Fresh, complete 79-feature copy of a preset (safe to mutate / patch). */
export function getPresetFeatures(id: string = DEFAULT_PRESET_ID): FeatureInput {
    const preset = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
    return { ...preset.features };
}

/** True when every raw feature is present, non-null and non-blank. */
export function isCompleteFeatureSet(features: FeatureInput): boolean {
    return RAW_FEATURE_NAMES.every((name) => {
        const v = features[name];
        return v !== null && v !== undefined && v !== "";
    });
}

export function getFeatureKind(name: string): FeatureKind | undefined {
    return FEATURE_KIND.get(name);
}

/** Dropdown options straight from the exported encoders (numeric-sorted if numeric). */
export function getCategoricalOptions(name: string): string[] {
    const options = CATEGORY_OPTIONS.get(name) ?? [];
    return options.every((o) => /^\d+$/.test(o))
        ? [...options].sort((a, b) => Number(a) - Number(b))
        : [...options];
}

/** X_train distribution for a numeric raw feature (slider bounds, hints). */
export function getNumericSummary(name: string): NumericSummary | undefined {
    return DIST.numeric_features[name];
}

export function getLuxuryThresholds() {
    return DIST.luxury_shift_thresholds;
}

/** Signed error of a prediction vs a known actual sale price. */
export function compareToActual(usdPred: number, actual: number) {
    const errorUsd = usdPred - actual;
    return { errorUsd, errorPct: (errorUsd / actual) * 100 };
}

export function getGoldenTestVectors(): GoldenTestVector[] {
    return MODEL.golden_test_vectors.map((v) => ({
        id: v.id,
        description: v.description,
        amesId: v.ames_id,
        actualSalePrice: v.actual_sale_price,
        expectedLogPred: v.expected_log_pred,
        expectedUsd: v.expected_usd,
        features: v.features,
    }));
}

export function getMetricsAndGates() {
    const { metrics, quality_gates, all_gates_passed, split_sizes } =
        MODEL.metrics_and_gates;
    const gates: QualityGate[] = quality_gates.map((g) => ({
        gateId: g.gate_id,
        metric: g.metric,
        observed: g.observed,
        operator: g.operator,
        threshold: g.threshold,
        passed: g.passed,
        description: g.description,
    }));
    return {
        splitSizes: split_sizes,
        train: metrics.train,
        validation: metrics.validation,
        test: metrics.test,
        gates,
        gatesPassed: gates.filter((g) => g.passed).length,
        gatesTotal: gates.length,
        allGatesPassed: all_gates_passed,
    };
}

/** Sparsity facts for KPI cards: show "126 / 251" with the parity footnote. */
export function getModelSummary() {
    const m = MODEL.model;
    return {
        alpha: m.alpha,
        nRawFeatures: m.n_raw_features,
        nEncodedFeatures: m.n_encoded_features,
        nActiveExact: m.n_active_nonzero_exact,
        nActiveDisplay: m.n_active_nonzero_gt_1e12,
        sparsityEpsilon: SPARSITY_EPSILON_NOTE,
        tinyCoefficients: m.tiny_coefs_le_1e12,
        intercept: m.intercept,
        referenceUsd: m.reference_pred_mean_usd_geometric,
        referencePredictedPriceUsd: DIST.predicted_sale_price_usd,
        referenceRows: DIST.reference_rows,
    };
}