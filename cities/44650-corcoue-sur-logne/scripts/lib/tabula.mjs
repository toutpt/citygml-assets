// TABULA classification heuristic for the pilot pipeline (also documented in
// the city README):
//  - type from BD TOPO attributes:
//      nombre_de_logements >= 5, or nombre_d_etages >= 4, or hauteur >= 12 m -> AB
//      nombre_de_logements 2..4, or nombre_d_etages == 3, or hauteur >= 9 m  -> MFH
//      footprint area >= 70 m2                                              -> SFH
//      otherwise                                                           -> TH
//  - period bucket from annee_construction when available (BD TOPO / RNB /
//    cadastre do not carry a construction year), else the --default-period
//    bucket (avant1948: the pilot bourgs are historic).
export const PERIODS = [
  { key: "avant1948", label: "avant 1948", from: -Infinity, to: 1948 },
  { key: "1949-1967", label: "1949 à 1967", from: 1949, to: 1967 },
  { key: "1968-1974", label: "1968 à 1974", from: 1968, to: 1974 },
  { key: "1975-1981", label: "1975 à 1981", from: 1975, to: 1981 },
  { key: "1982-1989", label: "1982 à 1989", from: 1982, to: 1989 },
  { key: "1990-1999", label: "1990 à 1999", from: 1990, to: 1999 },
  { key: "2000-2005", label: "2000 à 2005", from: 2000, to: 2005 },
  { key: "2006-2012", label: "2006 à 2012", from: 2006, to: 2012 },
  { key: "apres2012", label: "après 2012", from: 2013, to: Infinity },
];

const num = (v) => (v === null || v === undefined || v === "" ? null : Number(v));

export function periodKeyForYear(year) {
  const p = PERIODS.find((p) => year >= p.from && year <= p.to);
  return p ? p.key : null;
}

export function classifyBuilding(props, footprintArea, defaultPeriod = "avant1948") {
  const logements = num(props.nombre_de_logements);
  const etages = num(props.nombre_d_etages);
  const hauteur = num(props.hauteur);
  let tabulaType;
  if ((logements !== null && logements >= 5) || (etages !== null && etages >= 4) || (hauteur !== null && hauteur >= 12)) {
    tabulaType = "AB";
  } else if ((logements !== null && logements >= 2) || etages === 3 || (hauteur !== null && hauteur >= 9)) {
    tabulaType = "MFH";
  } else if (footprintArea >= 70) {
    tabulaType = "SFH";
  } else {
    tabulaType = "TH";
  }
  const year = num(props.annee_construction);
  let periodKey = year !== null ? periodKeyForYear(year) : null;
  if (!periodKey) periodKey = PERIODS.some((p) => p.key === defaultPeriod) ? defaultPeriod : "avant1948";
  const idx = PERIODS.findIndex((p) => p.key === periodKey);
  return {
    tabulaType,
    periodKey,
    tabulaCode: `${tabulaType}.${String(idx + 1).padStart(2, "0")}`,
    constructionPeriod: PERIODS[idx].label,
    archetypeFile: `${tabulaType.toLowerCase()}_${periodKey}.cityjson`,
  };
}
