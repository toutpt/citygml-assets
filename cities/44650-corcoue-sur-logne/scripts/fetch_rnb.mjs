#!/usr/bin/env node
// B3 - Query the RNB (Referentiel National des Batiments, CSTB) API for the
// buildings in the commune bbox and write them as GeoJSON (EPSG:4326, as
// returned by the API) to data/raw/rnb_buildings.geojson.
// API: https://rnb-api.beta.gouv.fr/api/alpha/buildings/?bbox=minLon,minLat,maxLon,maxLat&limit=N
// Pagination is cursor-based via the "next" URL of each response.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs, printHelp } from "./lib/args.mjs";
import { fetchJson } from "./lib/http.mjs";
import { resolveCommune, communeBbox4326, communeContour2154 } from "./lib/commune.mjs";
import { projectCoord } from "./lib/proj.mjs";
import { centroidOfGeometry, pointInGeometry } from "./lib/geo.mjs";
import { CITY, RAW, POSTAL_CODE, COMMUNE_NAME } from "./lib/paths.mjs";

const SCRIPT = "cities/44650-corcoue-sur-logne/scripts/fetch_rnb.mjs";
const API = "https://rnb-api.beta.gouv.fr/api/alpha/buildings/";

const SPEC = {
  "postal-code": { default: POSTAL_CODE, help: "postal code used to resolve the commune via geo.api.gouv.fr" },
  nom: { default: COMMUNE_NAME, help: "commune name (picks one holder of the postal code)" },
  max: { default: 2000, num: true, help: "max number of RNB buildings to download" },
  limit: { default: 50, num: true, help: "page size (limit parameter, max 50)" },
  "use-bbox": { flag: true, default: false, help: "query by bbox + commune-contour filter instead of the insee_code filter" },
  out: { default: path.join(RAW, "rnb_buildings.geojson"), help: "output GeoJSON file (EPSG:4326, as returned)" },
};

const toFeature = (r) => ({
  type: "Feature",
  id: r.rnb_id,
  geometry: r.shape ?? r.point,
  properties: {
    rnb_id: r.rnb_id,
    status: r.status,
    is_active: r.is_active,
    ext_ids: r.ext_ids ?? [],
    addresses: r.addresses ?? [],
  },
});

async function main() {
  const { opts, help } = parseArgs(process.argv.slice(2), SPEC);
  if (help) {
    printHelp(SCRIPT, "Fetch RNB buildings (Referentiel National des Batiments API) for the pilot commune bbox.", SPEC);
    return;
  }
  const commune = await resolveCommune(opts["postal-code"], opts.nom);
  console.log(`Commune: ${commune.nom} (INSEE ${commune.code})`);
  // Default query uses the RNB insee_code filter; --use-bbox falls back to a
  // bbox query whose results are filtered on the commune contour (the bbox
  // also covers neighbouring communes sharing the postal code).
  const contour = opts["use-bbox"] ? await communeContour2154(commune) : null;
  const query = opts["use-bbox"] ? `bbox=${communeBbox4326(commune).join(",")}` : `insee_code=${commune.code}`;

  const features = [];
  let url = `${API}?${query}&limit=${Math.min(opts.limit, 50)}`;
  let pages = 0;
  while (url && features.length < opts.max && pages < 500) {
    const data = await fetchJson(url, 60000);
    let got = (data.results ?? []).map(toFeature);
    if (contour) {
      // Any geometry type: test the projected centroid (point itself for a
      // Point, polygon centroid otherwise) against the commune contour.
      const before = got.length;
      got = got.filter((f) => {
        const c = f.geometry ? centroidOfGeometry(f.geometry) : null;
        return c !== null && pointInGeometry(projectCoord(c), contour);
      });
      console.log(`  contour filter: dropped ${before - got.length} outside the commune`);
    }
    features.push(...got);
    pages++;
    console.log(`  page ${pages}: +${got.length} (total ${features.length})`);
    url = data.next ?? null;
    // Never follow a pagination URL outside the RNB API origin: a host-only
    // comparison would still allow a same-host http:// scheme downgrade.
    if (url && new URL(url).origin !== new URL(API).origin) {
      throw new Error(`refusing pagination URL on foreign origin: ${url}`);
    }
    if ((data.results ?? []).length === 0) break;
  }

  const fc = {
    type: "FeatureCollection",
    crs: "EPSG:4326",
    generator: "fetch_rnb.mjs — RNB API (rnb-api.beta.gouv.fr)",
    features: features.slice(0, opts.max),
  };
  await mkdir(path.dirname(opts.out), { recursive: true });
  await writeFile(opts.out, JSON.stringify(fc));
  console.log(`Wrote ${fc.features.length} RNB buildings -> ${path.relative(CITY, opts.out)}`);
}

main().catch((e) => {
  console.error(`error: ${e.message}`);
  process.exit(1);
});
