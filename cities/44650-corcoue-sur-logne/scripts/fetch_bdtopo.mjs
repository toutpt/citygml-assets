#!/usr/bin/env node
// B1 - Fetch BD TOPO v3 buildings for the pilot commune perimeter from the
// Geoplateforme WFS (https://data.geopf.fr/wfs, layer BDTOPO_V3:batiment),
// in EPSG:2154, and write them as GeoJSON to data/raw/bdtopo_batiments.geojson.
//
// The commune is resolved from geo.api.gouv.fr by postal code + name (postal
// code 44650 is shared by Lege, Corcoue-sur-Logne and Touvois; the name picks
// Corcoue-sur-Logne, INSEE 44156). By default the whole commune bbox is used;
// --radius <m> restricts the request to a disc around the commune centre.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs, printHelp } from "./lib/args.mjs";
import { fetchJson } from "./lib/http.mjs";
import { resolveCommune, communeBbox4326, communeCentre2154, communeContour2154 } from "./lib/commune.mjs";
import { bboxTo2154 } from "./lib/proj.mjs";
import { centroidOfGeometry, pointInGeometry } from "./lib/geo.mjs";
import { CITY, RAW, POSTAL_CODE, COMMUNE_NAME } from "./lib/paths.mjs";

const WFS = "https://data.geopf.fr/wfs";
const SCRIPT = "cities/44650-corcoue-sur-logne/scripts/fetch_bdtopo.mjs";

const SPEC = {
  "postal-code": { default: POSTAL_CODE, help: "postal code used to resolve the commune via geo.api.gouv.fr" },
  nom: { default: COMMUNE_NAME, help: "commune name (picks one holder of the postal code)" },
  radius: { default: 0, num: true, help: "if > 0, restrict to a disc of this radius (m) around the commune centre instead of the commune bbox" },
  max: { default: 2000, num: true, help: "max number of buildings to download (<= 0 or invalid = all)" },
  page: { default: 500, num: true, help: "WFS page size (count parameter)" },
  cql: { default: "", help: "optional extra CQL_FILTER (e.g. construction_legere=false)" },
  "keep-outside": { flag: true, default: false, help: "do not filter out buildings whose centroid is outside the commune contour" },
  out: { default: path.join(RAW, "bdtopo_batiments.geojson"), help: "output GeoJSON file (EPSG:2154)" },
};

async function fetchPage(bbox, count, startIndex, cql) {
  const params = new URLSearchParams({
    service: "WFS",
    version: "2.0.0",
    request: "GetFeature",
    typeNames: "BDTOPO_V3:batiment",
    count: String(count),
    startIndex: String(startIndex),
    outputFormat: "application/json",
    srsName: "EPSG:2154",
    BBOX: `${bbox.join(",")},EPSG:2154`,
  });
  if (cql) params.set("CQL_FILTER", cql);
  return fetchJson(`${WFS}?${params}`, 120000);
}

async function main() {
  const { opts, help } = parseArgs(process.argv.slice(2), SPEC);
  if (help) {
    printHelp(SCRIPT, "Fetch BD TOPO v3 buildings (WFS Geoplateforme) for the pilot commune, EPSG:2154.", SPEC);
    return;
  }
  const commune = await resolveCommune(opts["postal-code"], opts.nom);
  console.log(`Commune: ${commune.nom} (INSEE ${commune.code})`);
  // The WFS BBOX is the enclosing rectangle of the commune, which also covers
  // neighbouring communes (Legé and Touvois share postal code 44650); by
  // default only buildings whose centroid is inside the commune contour are
  // kept.
  const contour = opts["keep-outside"] ? null : await communeContour2154(commune);
  let bbox;
  if (opts.radius > 0) {
    const [cx, cy] = communeCentre2154(commune);
    bbox = [cx - opts.radius, cy - opts.radius, cx + opts.radius, cy + opts.radius];
  } else {
    bbox = bboxTo2154(communeBbox4326(commune));
  }
  console.log(`BBOX EPSG:2154: ${bbox.map((n) => n.toFixed(1)).join(", ")}`);

  const features = [];
  // Match generate_city.mjs semantics: --max <= 0 or non-finite (e.g. NaN
  // from "--max abc") means unlimited; positive values cap the download.
  const max = Number.isFinite(opts.max) && opts.max > 0 ? opts.max : Infinity;
  let startIndex = 0;
  let matched = Infinity;
  while (features.length < max && startIndex < matched) {
    const count = Math.min(opts.page, max - features.length);
    const data = await fetchPage(bbox, count, startIndex, opts.cql);
    matched = data.numberMatched ?? data.totalFeatures ?? 0;
    const got = data.features ?? [];
    const kept = contour
      ? got.filter((f) => f.geometry && pointInGeometry(centroidOfGeometry(f.geometry), contour))
      : got;
    features.push(...kept);
    startIndex += got.length;
    console.log(`  page: +${got.length} fetched, +${kept.length} in commune (total ${features.length}/${matched})`);
    if (got.length === 0) break;
  }

  const fc = {
    type: "FeatureCollection",
    crs: "EPSG:2154",
    generator: "fetch_bdtopo.mjs — IGN BD TOPO v3 WFS (data.geopf.fr), Licence Ouverte",
    features,
  };
  await mkdir(path.dirname(opts.out), { recursive: true });
  await writeFile(opts.out, JSON.stringify(fc));
  console.log(`Wrote ${features.length} buildings -> ${path.relative(CITY, opts.out)}`);
}

main().catch((e) => {
  console.error(`error: ${e.message}`);
  process.exit(1);
});
