#!/usr/bin/env node
// B2 - Download the Etalab cadastre parcel bundle for the pilot commune
// (gzipped GeoJSON, EPSG:4326 as published) and write it, decompressed, to
// data/raw/cadastre_parcelles.geojson. Source: cadastre.data.gouv.fr,
// Licence Ouverte.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { parseArgs, printHelp } from "./lib/args.mjs";
import { fetchBuffer } from "./lib/http.mjs";
import { resolveCommune } from "./lib/commune.mjs";
import { CITY, RAW, POSTAL_CODE, COMMUNE_NAME } from "./lib/paths.mjs";

const SCRIPT = "cities/44650-corcoue-sur-logne/scripts/fetch_cadastre.mjs";
const BASE = "https://cadastre.data.gouv.fr/data/etalab-cadastre/latest/geojson/communes";

const SPEC = {
  "postal-code": { default: POSTAL_CODE, help: "postal code used to resolve the commune via geo.api.gouv.fr" },
  nom: { default: COMMUNE_NAME, help: "commune name (picks one holder of the postal code)" },
  out: { default: path.join(RAW, "cadastre_parcelles.geojson"), help: "output GeoJSON file (EPSG:4326, as published)" },
};

async function main() {
  const { opts, help } = parseArgs(process.argv.slice(2), SPEC);
  if (help) {
    printHelp(SCRIPT, "Fetch cadastral parcels (emprises au sol) for the pilot commune from cadastre.data.gouv.fr.", SPEC);
    return;
  }
  const commune = await resolveCommune(opts["postal-code"], opts.nom);
  const dep = commune.code.slice(0, 2);
  const url = `${BASE}/${dep}/${commune.code}/cadastre-${commune.code}-parcelles.json.gz`;
  console.log(`Commune: ${commune.nom} (INSEE ${commune.code})`);
  console.log(`GET ${url}`);
  const gz = await fetchBuffer(url, 300000);
  const fc = JSON.parse(gunzipSync(gz).toString("utf8"));
  fc.crs = "EPSG:4326";
  fc.generator = "fetch_cadastre.mjs — Etalab cadastre (cadastre.data.gouv.fr), Licence Ouverte";
  await mkdir(path.dirname(opts.out), { recursive: true });
  await writeFile(opts.out, JSON.stringify(fc));
  console.log(`Wrote ${fc.features.length} parcels -> ${path.relative(CITY, opts.out)}`);
}

main().catch((e) => {
  console.error(`error: ${e.message}`);
  process.exit(1);
});
