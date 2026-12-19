/**
 * Presentation metadata for the 79 raw model features: labels, units,
 * accordion groups, and the 9 primary controls. No model parameters live
 * here; ranges and category lists come from predict.ts (model_web_export.json).
 */

export interface FieldMeta {
    label: string;
    unit?: string;
}

export interface FieldGroup {
    id: string;
    title: string;
    fields: string[];
}

export interface PrimaryControl {
    name: string;
    type: "range" | "select";
    step?: number;
    format?: (value: number) => string;
}

export const OVERALL_QUAL_LABELS: Record<number, string> = {
    1: "Very poor",
    2: "Poor",
    3: "Fair",
    4: "Below average",
    5: "Average",
    6: "Above average",
    7: "Good",
    8: "Very good",
    9: "Excellent",
    10: "Very excellent",
};

const QUALITY_SCALE_LABELS: Record<string, string> = {
    None: "None / not present",
    Po: "Poor",
    Fa: "Fair",
    TA: "Typical / average",
    Gd: "Good",
    Ex: "Excellent",
};

const QUALITY_SCALE_FEATURES = new Set([
    "ExterQual",
    "ExterCond",
    "BsmtQual",
    "BsmtCond",
    "HeatingQC",
    "KitchenQual",
    "FireplaceQu",
    "GarageQual",
    "GarageCond",
    "PoolQC",
]);

const NEIGHBORHOOD_NAMES: Record<string, string> = {
    Blmngtn: "Bloomington Heights",
    Blueste: "Bluestem",
    BrDale: "Briardale",
    BrkSide: "Brookside",
    ClearCr: "Clear Creek",
    CollgCr: "College Creek",
    Crawfor: "Crawford",
    Edwards: "Edwards",
    Gilbert: "Gilbert",
    IDOTRR: "Iowa DOT and Rail Road",
    MeadowV: "Meadow Village",
    Mitchel: "Mitchell",
    NAmes: "North Ames",
    NPkVill: "Northpark Villa",
    NWAmes: "Northwest Ames",
    NoRidge: "Northridge",
    NridgHt: "Northridge Heights",
    OldTown: "Old Town",
    SWISU: "South & West of ISU",
    Sawyer: "Sawyer",
    SawyerW: "Sawyer West",
    Somerst: "Somerset",
    StoneBr: "Stone Brook",
    Timber: "Timberland",
    Veenker: "Veenker",
};

/** Human-readable option text; falls back to the raw Ames code. */
export function optionLabel(feature: string, option: string): string {
    if (feature === "Neighborhood") {
        const name = NEIGHBORHOOD_NAMES[option];
        return name ? `${name} (${option})` : option;
    }
    if (QUALITY_SCALE_FEATURES.has(feature) && option in QUALITY_SCALE_LABELS) {
        return `${QUALITY_SCALE_LABELS[option]} (${option})`;
    }
    return option;
}

const sqft = (value: number) => `${Math.round(value).toLocaleString("en-US")} sq ft`;

export const FIELD_META: Record<string, FieldMeta> = {
    // Lot & Exterior
    MSSubClass: { label: "Dwelling type (MS SubClass code)" },
    MSZoning: { label: "Zoning class" },
    Street: { label: "Street access" },
    Alley: { label: "Alley access" },
    LotFrontage: { label: "Lot frontage", unit: "ft" },
    LotArea: { label: "Lot area", unit: "sq ft" },
    LotShape: { label: "Lot shape" },
    LandContour: { label: "Land contour" },
    Utilities: { label: "Utilities" },
    LotConfig: { label: "Lot configuration" },
    LandSlope: { label: "Land slope" },
    Neighborhood: { label: "Neighborhood" },
    Condition1: { label: "Proximity condition 1" },
    Condition2: { label: "Proximity condition 2" },
    BldgType: { label: "Building type" },
    HouseStyle: { label: "House style" },
    OverallQual: { label: "Overall quality", unit: "1–10" },
    OverallCond: { label: "Overall condition", unit: "1–9" },
    YearBuilt: { label: "Year built" },
    YearRemodAdd: { label: "Year remodeled" },
    RoofStyle: { label: "Roof style" },
    RoofMatl: { label: "Roof material" },
    Exterior1st: { label: "Exterior covering 1" },
    Exterior2nd: { label: "Exterior covering 2" },
    MasVnrType: { label: "Masonry veneer type" },
    MasVnrArea: { label: "Masonry veneer area", unit: "sq ft" },
    ExterQual: { label: "Exterior quality" },
    ExterCond: { label: "Exterior condition" },
    Foundation: { label: "Foundation" },
    // Basement
    BsmtQual: { label: "Basement quality" },
    BsmtCond: { label: "Basement condition" },
    BsmtExposure: { label: "Basement exposure" },
    BsmtFinType1: { label: "Basement finish type 1" },
    BsmtFinSF1: { label: "Finished area, type 1", unit: "sq ft" },
    BsmtFinType2: { label: "Basement finish type 2" },
    BsmtFinSF2: { label: "Finished area, type 2", unit: "sq ft" },
    BsmtUnfSF: { label: "Unfinished basement area", unit: "sq ft" },
    TotalBsmtSF: { label: "Total basement area", unit: "sq ft" },
    BsmtFullBath: { label: "Basement full baths" },
    BsmtHalfBath: { label: "Basement half baths" },
    // Interior & Rooms
    Heating: { label: "Heating type" },
    HeatingQC: { label: "Heating quality" },
    CentralAir: { label: "Central air" },
    Electrical: { label: "Electrical system" },
    "1stFlrSF": { label: "First floor area", unit: "sq ft" },
    "2ndFlrSF": { label: "Second floor area", unit: "sq ft" },
    LowQualFinSF: { label: "Low-quality finished area", unit: "sq ft" },
    GrLivArea: { label: "Above-ground living area", unit: "sq ft" },
    FullBath: { label: "Full bathrooms" },
    HalfBath: { label: "Half bathrooms" },
    BedroomAbvGr: { label: "Bedrooms above grade" },
    KitchenAbvGr: { label: "Kitchens above grade" },
    KitchenQual: { label: "Kitchen quality" },
    TotRmsAbvGrd: { label: "Rooms above grade" },
    Functional: { label: "Home functionality" },
    Fireplaces: { label: "Fireplaces" },
    FireplaceQu: { label: "Fireplace quality" },
    // Garage
    GarageType: { label: "Garage type" },
    GarageYrBlt: { label: "Garage year built" },
    GarageFinish: { label: "Garage interior finish" },
    GarageCars: { label: "Garage capacity", unit: "cars" },
    GarageArea: { label: "Garage area", unit: "sq ft" },
    GarageQual: { label: "Garage quality" },
    GarageCond: { label: "Garage condition" },
    PavedDrive: { label: "Paved driveway" },
    // Porch & Pool
    WoodDeckSF: { label: "Wood deck area", unit: "sq ft" },
    OpenPorchSF: { label: "Open porch area", unit: "sq ft" },
    EnclosedPorch: { label: "Enclosed porch area", unit: "sq ft" },
    "3SsnPorch": { label: "Three-season porch area", unit: "sq ft" },
    ScreenPorch: { label: "Screen porch area", unit: "sq ft" },
    PoolArea: { label: "Pool area", unit: "sq ft" },
    PoolQC: { label: "Pool quality" },
    Fence: { label: "Fence quality" },
    MiscFeature: { label: "Miscellaneous feature" },
    MiscVal: { label: "Miscellaneous feature value", unit: "$" },
    // Sale Context
    MoSold: { label: "Month sold", unit: "1–12" },
    YrSold: { label: "Year sold" },
    SaleType: { label: "Sale type" },
    SaleCondition: { label: "Sale condition" },
};

export const FIELD_GROUPS: FieldGroup[] = [
    {
        id: "lot-exterior",
        title: "Lot & Exterior",
        fields: [
            "MSSubClass", "MSZoning", "Street", "Alley", "LotFrontage", "LotArea",
            "LotShape", "LandContour", "Utilities", "LotConfig", "LandSlope",
            "Neighborhood", "Condition1", "Condition2", "BldgType", "HouseStyle",
            "OverallQual", "OverallCond", "YearBuilt", "YearRemodAdd", "RoofStyle",
            "RoofMatl", "Exterior1st", "Exterior2nd", "MasVnrType", "MasVnrArea",
            "ExterQual", "ExterCond", "Foundation",
        ],
    },
    {
        id: "basement",
        title: "Basement",
        fields: [
            "BsmtQual", "BsmtCond", "BsmtExposure", "BsmtFinType1", "BsmtFinSF1",
            "BsmtFinType2", "BsmtFinSF2", "BsmtUnfSF", "TotalBsmtSF", "BsmtFullBath",
            "BsmtHalfBath",
        ],
    },
    {
        id: "garage",
        title: "Garage",
        fields: [
            "GarageType", "GarageYrBlt", "GarageFinish", "GarageCars", "GarageArea",
            "GarageQual", "GarageCond", "PavedDrive",
        ],
    },
    {
        id: "porch-pool",
        title: "Porch & Pool",
        fields: [
            "WoodDeckSF", "OpenPorchSF", "EnclosedPorch", "3SsnPorch", "ScreenPorch",
            "PoolArea", "PoolQC", "Fence", "MiscFeature", "MiscVal",
        ],
    },
    {
        id: "interior-rooms",
        title: "Interior & Rooms",
        fields: [
            "Heating", "HeatingQC", "CentralAir", "Electrical", "1stFlrSF", "2ndFlrSF",
            "LowQualFinSF", "GrLivArea", "FullBath", "HalfBath", "BedroomAbvGr",
            "KitchenAbvGr", "KitchenQual", "TotRmsAbvGrd", "Functional", "Fireplaces",
            "FireplaceQu",
        ],
    },
    {
        id: "sale-context",
        title: "Sale Context",
        fields: ["MoSold", "YrSold", "SaleType", "SaleCondition"],
    },
];

/** The 9 always-visible controls, in display order. */
export const PRIMARY_CONTROLS: PrimaryControl[] = [
    {
        name: "OverallQual",
        type: "range",
        step: 1,
        format: (v) => `${v} · ${OVERALL_QUAL_LABELS[v] ?? ""}`.trim(),
    },
    { name: "Neighborhood", type: "select" },
    { name: "GrLivArea", type: "range", step: 1, format: sqft },
    { name: "TotalBsmtSF", type: "range", step: 1, format: sqft },
    {
        name: "GarageCars",
        type: "range",
        step: 1,
        format: (v) => `${v} ${v === 1 ? "car" : "cars"}`,
    },
    { name: "FullBath", type: "range", step: 1, format: (v) => String(v) },
    { name: "YearBuilt", type: "range", step: 1, format: (v) => String(v) },
    { name: "YearRemodAdd", type: "range", step: 1, format: (v) => String(v) },
    { name: "KitchenQual", type: "select" },
];

export function fieldLabel(name: string): string {
    return FIELD_META[name]?.label ?? name;
}