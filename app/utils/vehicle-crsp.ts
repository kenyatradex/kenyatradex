/** Search over the uncle's CRSP reference data (public/assets/vehicle-crsp-data.json), scored as on his live calculator. */
export type Vehicle = {
  id: string;
  make: string;
  model: string;
  chassisCode: string | null;
  lookupCode?: string | null;
  engineCc: number;
  sourceFuel: "petrol" | "diesel" | "hybrid" | "electric";
  combustionFuel: "petrol" | "diesel" | null;
  crspKes: number;
  sourceYears: number[];
  hasDifferentValues: boolean;
  searchAliases?: string[];
  sameCodeAlternatives: number;
};

const normalize = (value?: string | null) =>
  String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

const codeCore = (value?: string | null) =>
  String(value || "")
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/^(?:DBA|CBA|LDA|DAA|CAA|AAA|DLA|CLA|ALA|RBA|ABA|QDF|LDF|ADF|CBF|[34567][ABDFL]A|5BE|3DF)-/, "")
    .replace(/-\d{5,}$/, "");

/** The calculator's fuel choice. Empty for a hybrid whose combustion fuel isn't recorded: the visitor must say. */
export function calculatorFuel(v: Vehicle) {
  if (v.sourceFuel !== "hybrid") return v.sourceFuel;
  return v.combustionFuel ? (`hybrid-${v.combustionFuel}` as const) : "";
}

export function fuelLabel(v: Vehicle) {
  if (v.sourceFuel !== "hybrid") return v.sourceFuel;
  return v.combustionFuel ? `hybrid (${v.combustionFuel})` : "hybrid — confirm petrol or diesel";
}

export function searchVehicles(vehicles: Vehicle[], query: string, filters: { make?: string; model?: string } = {}) {
  const q = normalize(query);
  const core = normalize(codeCore(query));
  const words = query.trim().split(/\s+/).map(normalize).filter(Boolean);

  function score(v: Vehicle) {
    if (!q) return 1;
    const full = normalize(v.chassisCode);
    const chassis = normalize(v.lookupCode || codeCore(v.chassisCode));
    const [model, make] = [normalize(v.model), normalize(v.make)];
    if (full && full === q) return 100;
    if (chassis && chassis === core) return 95;
    if (full && full.startsWith(q)) return 85;
    if (chassis && chassis.startsWith(core)) return 80;
    const all = [make, model, full, chassis, ...(v.searchAliases || []).map(normalize)].join(" ");
    if (words.every((word) => all.includes(word))) return 50;
    return model.includes(q) || make.includes(q) ? 40 : 0;
  }

  return vehicles
    .filter((v) => (!filters.make || v.make === filters.make) && (!filters.model || v.model === filters.model))
    .map((v) => ({ v, score: score(v) }))
    .filter((r) => r.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.v.make.localeCompare(b.v.make) ||
        a.v.model.localeCompare(b.v.model) ||
        a.v.engineCc - b.v.engineCc,
    )
    .map((r) => r.v);
}
