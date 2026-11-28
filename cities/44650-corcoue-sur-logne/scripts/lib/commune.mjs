// Resolve the pilot commune from the geo.api.gouv.fr API by postal code and
// name (a postal code can be shared by several communes), and derive bboxes.
import { fetchJson } from "./http.mjs";
import { lambert93, projectGeometry } from "./proj.mjs";

export async function resolveCommune(postalCode, name) {
  const params = new URLSearchParams({ codePostal: postalCode, fields: "nom,code,centre,bbox" });
  const url = `https://geo.api.gouv.fr/communes?${params}`;
  const list = await fetchJson(url);
  const found = list.find((c) => c.nom.toLowerCase() === name.toLowerCase());
  if (!found) {
    throw new Error(`commune "${name}" not found for postal code ${postalCode} (got: ${list.map((c) => `${c.nom} (${c.code})`).join(", ")})`);
  }
  return { code: found.code, nom: found.nom, centre: found.centre, bbox: found.bbox };
}

// bbox = [minLon, minLat, maxLon, maxLat] (EPSG:4326) of the commune bbox polygon.
export function communeBbox4326(commune) {
  let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
  for (const [lon, lat] of commune.bbox.coordinates[0]) {
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  }
  return [minLon, minLat, maxLon, maxLat];
}

export function communeCentre2154(commune) {
  const [lon, lat] = commune.centre.coordinates;
  return lambert93(lon, lat);
}

// Commune contour (Polygon or MultiPolygon) reprojected to EPSG:2154.
export async function communeContour2154(commune) {
  const data = await fetchJson(`https://geo.api.gouv.fr/communes/${commune.code}?fields=contour`);
  return projectGeometry(data.contour);
}
