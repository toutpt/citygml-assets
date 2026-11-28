#!/usr/bin/env node
// B4+B5 - Build the pilot city model from the raw GeoJSON files:
//   1. read data/raw/{bdtopo_batiments,cadastre_parcelles,rnb_buildings}.geojson
//      (cadastre and RNB are reprojected from EPSG:4326 to EPSG:2154 on the fly)
//   2. match buildings: RNB id via BD TOPO identifiants_rnb / RNB ext_ids, and
//      cadastral parcel via centroid point-in-polygon (lib/match.mjs)
//   3. classify each building into a TABULA class (heuristic in lib/tabula.mjs)
//   4. instantiate the matching archetype solid from assets/typology/archetypes/
//      at the footprint centroid, scaled to the footprint bbox (X/Y) and to the
//      BD TOPO height (Z)
//   5. export CityJSON 2.0 and CityGML 3.0 (EPSG:2154) into model/
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs, printHelp } from "./lib/args.mjs";
import { projectFeatureCollection } from "./lib/proj.mjs";
import { bboxOfGeometry, centroidOfGeometry, largestPolygon, meanZOfPolygon, polygonArea } from "./lib/geo.mjs";
import { classifyBuilding } from "./lib/tabula.mjs";
import { loadArchetype, instantiate } from "./lib/archetype.mjs";
import { buildRnbIndex, matchParcelle, matchRnb } from "./lib/match.mjs";
import { buildCityJson } from "./lib/cityjson.mjs";
import { buildCityGml } from "./lib/citygml.mjs";
import { ARCHETYPES, CITY, MODEL, RAW, CITY_SLUG } from "./lib/paths.mjs";

const SCRIPT = "cities/44650-corcoue-sur-logne/scripts/generate_city.mjs";

const SPEC = {
  bdtopo: { default: path.join(RAW, "bdtopo_batiments.geojson"), help: "input BD TOPO buildings GeoJSON (EPSG:2154)" },
  cadastre: { default: path.join(RAW, "cadastre_parcelles.geojson"), help: "input cadastre parcels GeoJSON" },
  rnb: { default: path.join(RAW, "rnb_buildings.geojson"), help: "input RNB buildings GeoJSON" },
  "default-period": { default: "avant1948", help: "TABULA period bucket when no construction year is known" },
  max: { default: 0, num: true, help: "max buildings to export (0 = all from the BD TOPO file)" },
  "out-cityjson": { default: path.join(MODEL, `${CITY_SLUG}.cityjson`), help: "output CityJSON 2.0 file" },
  "out-gml": { default: path.join(MODEL, `${CITY_SLUG}.gml`), help: "output CityGML 3.0 file" },
};

const num = (v) => (v === null || v === undefined || v === "" ? null : Number(v));

async function readGeoJson(file, label, required) {
  if (!existsSync(file)) {
    if (required) throw new Error(`${label} file not found: ${file} (run the fetch scripts first)`);
    console.log(`warning: ${label} file not found, skipping (${path.relative(CITY, file)})`);
    return null;
  }
  const fc = JSON.parse(await readFile(file, "utf8"));
  if (String(fc.crs ?? "").includes("4326")) return projectFeatureCollection(fc);
  return fc;
}

function buildOne(feature, ctx) {
  const p = feature.properties ?? {};
  const poly = largestPolygon(feature.geometry);
  if (!poly) return null;
  const area = polygonArea(poly);
  const centroid = centroidOfGeometry(feature.geometry);
  const bb = bboxOfGeometry(feature.geometry);
  const rnbId = ctx.rnb ? matchRnb(p, ctx.rnbIndex) : null;
  const parcelle = ctx.cadastre ? matchParcelle(centroid, ctx.cadastre) : null;
  const cls = classifyBuilding(p, area, ctx.defaultPeriod);
  const file = path.join(ARCHETYPES, cls.archetypeFile);
  if (!ctx.archetypes.has(file)) throw new Error(`archetype missing: ${file}`);
  const arch = ctx.archetypes.get(file);
  const dims = arch.attributes.dimensions;
  // Base z fallback chain: BD TOPO ground altitude, then the footprint vertex
  // z (sentinel-free, see meanZOfPolygon), then the roof-min altitude, then a
  // commune-level ground z, then 0.
  const z0 =
    num(p.altitude_minimale_sol) ??
    meanZOfPolygon(poly) ??
    num(p.altitude_minimale_toit) ??
    ctx.groundZ ??
    0;
  const hauteur = num(p.hauteur);
  const sx = bb[2] - bb[0] > 0 && dims.length > 0 ? (bb[2] - bb[0]) / dims.length : 1;
  const sy = bb[3] - bb[1] > 0 && dims.width > 0 ? (bb[3] - bb[1]) / dims.width : 1;
  const sz = hauteur > 0 && dims.ridgeHeight > 0 ? hauteur / dims.ridgeHeight : 1;
  const inst = instantiate(arch, { cx: centroid[0], cy: centroid[1], z0, sx, sy, sz });
  return {
    id: `bldg-${p.cleabs ?? "unknown"}-${ctx.buildings.length}`,
    boundaries: inst.boundaries,
    semantics: inst.semantics,
    world: inst.world,
    attributes: {
      archetypeId: arch.attributes.archetypeId,
      tabulaCode: cls.tabulaCode,
      tabulaType: cls.tabulaType,
      constructionPeriod: cls.constructionPeriod,
      hauteur,
      idRnb: rnbId,
      idParcelle: parcelle,
      idBat: p.cleabs ?? null,
      storeysAboveGround: arch.attributes.storeysAboveGround ?? null,
      roofType: arch.attributes.roofType ?? null,
      source: ["bdtopo", rnbId ? "rnb" : null, parcelle ? "cadastre" : null].filter(Boolean).join("+"),
    },
  };
}

async function main() {
  const { opts, help } = parseArgs(process.argv.slice(2), SPEC);
  if (help) {
    printHelp(
      SCRIPT,
      "Match BD TOPO + cadastre + RNB, classify TABULA, instantiate archetypes, export CityJSON 2.0 + CityGML 3.0 (EPSG:2154).",
      SPEC,
      "Classification heuristic: lib/tabula.mjs (type from logements/etages/hauteur/footprint, period bucket default).",
    );
    return;
  }
  const bdtopo = await readGeoJson(opts.bdtopo, "BD TOPO", true);
  const cadastre = await readGeoJson(opts.cadastre, "cadastre", false);
  const rnb = await readGeoJson(opts.rnb, "RNB", false);
  const rnbIndex = rnb ? buildRnbIndex(rnb) : null;

  // Load every archetype once; buildOne picks the one matching the class.
  const archetypes = new Map();
  for (const name of await readdir(ARCHETYPES)) {
    if (!name.endsWith(".cityjson")) continue;
    const file = path.join(ARCHETYPES, name);
    archetypes.set(file, await loadArchetype(file));
  }

  // Commune-level ground z: lowest valid altitude_minimale_sol of the BD TOPO
  // file (BD TOPO sets it to null and the vertex z to -1000 when no altimetry
  // is available, so those are not usable as ground z).
  let groundZ = null;
  for (const f of bdtopo.features) {
    const z = num(f.properties?.altitude_minimale_sol);
    if (z !== null && z >= 0 && (groundZ === null || z < groundZ)) groundZ = z;
  }

  const ctx = {
    cadastre,
    rnb,
    rnbIndex,
    archetypes,
    defaultPeriod: opts["default-period"],
    groundZ,
    buildings: [],
  };
  for (const f of bdtopo.features) {
    if (opts.max > 0 && ctx.buildings.length >= opts.max) break;
    const b = buildOne(f, ctx);
    if (b) ctx.buildings.push(b);
  }

  const counts = {};
  for (const b of ctx.buildings) counts[b.attributes.tabulaCode] = (counts[b.attributes.tabulaCode] ?? 0) + 1;
  console.log(`Matched/classified ${ctx.buildings.length} buildings:`);
  for (const [code, n] of Object.entries(counts).sort()) console.log(`  ${code}: ${n}`);
  const withRnb = ctx.buildings.filter((b) => b.attributes.idRnb).length;
  const withParcelle = ctx.buildings.filter((b) => b.attributes.idParcelle).length;
  console.log(`  with idRnb: ${withRnb}, with idParcelle: ${withParcelle}`);

  const title = `Ville pilote Corcoué-sur-Logne (44650) — ${ctx.buildings.length} bâtiments, CityGML 3.0 / CityJSON 2.0 LOD2`;
  const cityjson = buildCityJson(ctx.buildings, title);
  const gml = buildCityGml(ctx.buildings, title, `citymodel-${CITY_SLUG}`);
  await mkdir(path.dirname(opts["out-cityjson"]), { recursive: true });
  await writeFile(opts["out-cityjson"], JSON.stringify(cityjson));
  await writeFile(opts["out-gml"], gml);
  console.log(`Wrote ${Object.keys(cityjson.CityObjects).length} CityObjects -> ${path.relative(CITY, opts["out-cityjson"])}`);
  console.log(`Wrote CityGML 3.0 -> ${path.relative(CITY, opts["out-gml"])}`);
}

main().catch((e) => {
  console.error(`error: ${e.message}`);
  process.exit(1);
});
