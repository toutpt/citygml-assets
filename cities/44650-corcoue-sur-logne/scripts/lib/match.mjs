// Join of the three raw sources: BD TOPO buildings (EPSG:2154), cadastre
// parcels and RNB buildings. RNB is matched by id (BD TOPO identifiants_rnb,
// or RNB ext_ids with source "bdtopo" pointing at the BD TOPO cleabs); the
// cadastral parcel is matched by centroid point-in-polygon.
import { bboxOfGeometry, pointInGeometry } from "./geo.mjs";

export function buildRnbIndex(rnbFc) {
  const byRnb = new Map();
  const byBdtopo = new Map();
  for (const f of rnbFc.features) {
    const id = f.properties.rnb_id;
    byRnb.set(id, f);
    for (const e of f.properties.ext_ids ?? []) {
      if (e.source === "bdtopo") byBdtopo.set(e.id, id);
    }
  }
  return { byRnb, byBdtopo };
}

export function matchRnb(bdtopoProps, index) {
  const ids = String(bdtopoProps.identifiants_rnb ?? "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  for (const id of ids) if (index.byRnb.has(id)) return id;
  if (bdtopoProps.cleabs && index.byBdtopo.has(bdtopoProps.cleabs)) {
    return index.byBdtopo.get(bdtopoProps.cleabs);
  }
  return null;
}

// Parcel containing the point (bbox prefilter first), or null.
export function matchParcelle(pt, cadastreFc) {
  for (const f of cadastreFc.features) {
    if (!f.geometry) continue;
    const b = bboxOfGeometry(f.geometry);
    if (pt[0] < b[0] || pt[0] > b[2] || pt[1] < b[1] || pt[1] > b[3]) continue;
    if (pointInGeometry(pt, f.geometry)) return f.properties?.id ?? f.id ?? null;
  }
  return null;
}
