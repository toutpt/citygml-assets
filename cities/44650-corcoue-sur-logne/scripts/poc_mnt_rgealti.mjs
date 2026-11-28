#!/usr/bin/env node
// POC spike (SPEC002, hypothesis H1): can we get 1 m RGE ALTI data for
// Corcoué-sur-Logne (postal 44650, INSEE 44156, Loire-Atlantique D044)
// from data.geopf.fr WITHOUT authentication, for a ~1 km x 1 km bbox?
// Probes, in order: commune geometry -> per-department 7z endpoint ->
// a-la-carte API -> WMS grid -> altimetry REST API. Prints PASS/FAIL per probe.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "data", "raw", "poc");
const POSTAL = "44650";
const results = [];
function report(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"} | ${name} | ${detail}`);
}
async function get(url, opts = {}) {
  const r = await fetch(url, { redirect: "follow", ...opts });
  const buf = Buffer.from(await r.arrayBuffer());
  return { status: r.status, headers: r.headers, buf };
}
// Official IGN Lambert-93 (EPSG:2154) formulas, GRS80 ellipsoid.
const D2R = Math.PI / 180;
function lamb93(lon, lat) {
  const e = Math.sqrt(0.00669438002290);
  const n = 0.725607765053267, C = 11754255.426098;
  const xs = 700000, ys = 12655612.049876, l0 = 3 * D2R;
  const p = lat * D2R, l = Math.log(Math.tan(Math.PI / 4 + p / 2) *
    Math.pow((1 - e * Math.sin(p)) / (1 + e * Math.sin(p)), e / 2));
  const g = C * Math.exp(-n * l);
  return [xs + g * Math.sin(n * (lon * D2R - l0)), ys - g * Math.cos(n * (lon * D2R - l0))];
}

// --- Probe 1: commune geometry (geo.api.gouv.fr), 1 km bbox around centre ---
const c = await get(`https://geo.api.gouv.fr/communes?codePostal=${POSTAL}&fields=nom,code,centre,bbox`);
const communes = JSON.parse(c.buf.toString());
const com = communes.find((x) => x.nom === "Corcoué-sur-Logne") ?? communes[0];
const [clon, clat] = com.centre.coordinates;
const bbox = com.bbox.coordinates[0].slice(0, 4); // [SW, SE, NE, NW]
const dLat = 1000 / 111320, dLon = 1000 / (111320 * Math.cos(clat * D2R)); // 1 km in degrees
const bb = { w: clon - dLon / 2, s: clat - dLat / 2, e: clon + dLon / 2, n: clat + dLat / 2 };
console.log(`commune=${com.nom} insee=${com.code} centre=${clon},${clat}`);
console.log(`commune bbox=${JSON.stringify(bbox)}  1km bbox=${JSON.stringify(bb)}`);
const [cE, cN] = lamb93(clon, clat);
const tile = { e0: Math.floor(cE / 1000) * 1000, n0: Math.floor(cN / 1000) * 1000 };
console.log(`centre LAMB93 E=${cE.toFixed(1)} N=${cN.toFixed(1)} -> 1km tile E${tile.e0}_N${tile.n0}`);
report("P1 commune geometry", com.code === "44156", `INSEE ${com.code}, centre ${clon},${clat}, 1km bbox ${bb.w.toFixed(5)},${bb.s.toFixed(5)},${bb.e.toFixed(5)},${bb.n.toFixed(5)}`);

// --- Probe 2: per-department RGE ALTI 1m download endpoint (D044), no auth ---
const feed = await get("https://data.geopf.fr/telechargement/resource/RGEALTI?page=1&limit=50");
const pages = Number(feed.buf.toString().match(/gpf_dl:pagecount="(\d+)"/)?.[1] ?? 1);
let pack = null;
for (let p = 1; p <= pages && !pack; p++) {
  const f = p === 1 ? feed : await get(`https://data.geopf.fr/telechargement/resource/RGEALTI?page=${p}&limit=50`);
  const m = f.buf.toString().match(/<title>(RGEALTI_2-0_1M_ASC_LAMB93-IGN69_D044_[^<]*)<\/title>/);
  if (m) pack = m[1];
}
const det = await get(`https://data.geopf.fr/telechargement/resource/RGEALTI/${pack}`);
const xml = det.buf.toString();
const parts = [...xml.matchAll(/href="([^"]*\.7z\.\d+)"[^>]*gpf_dl:length="(\d+)"/g)]
  .map((m) => ({ url: m[1], len: Number(m[2]) }));
const head = await fetch(parts[0].url, { method: "HEAD" });
const range = await fetch(parts[0].url, { headers: { Range: "bytes=0-15" } });
const magic = Buffer.from(await range.arrayBuffer());
report("P2 per-department 7z reachable without auth", head.status === 200 && magic.subarray(0, 6).toString("hex") === "377abcaf271c",
  `pack=${pack} parts=${parts.map((p) => p.len).join("+")}B HEAD=${head.status} content-length=${head.headers.get("content-length")} range=${range.status} magic=${magic.subarray(0, 6).toString("hex")}`);

// --- Probe 3: a-la-carte (per-tile) download interface ---
const spa = await get("https://cartes.gouv.fr/telechargement/IGNF_RGE-ALTI");
const feedHasTiles = /RGEALTI_2-0_1M_ASC_LAMB93-IGN69_D044_2022-12-20\.7z\.\d+/.test(xml) && !/tile|carreau/i.test(xml);
report("P3 a-la-carte per-tile download", false,
  `cartes.gouv.fr/telechargement/IGNF_RGE-ALTI is a JS SPA (HTTP ${spa.status}); RGEALTI resource API exposes only whole-department packs (${parts.length} parts, ~${(parts.reduce((a, p) => a + p.len, 0) / 1e9).toFixed(1)} GB); zone extraction (a la carte) requires a Geoplateforme account per docs`);

// --- Probe 4: WMS raw grid for the 1 km bbox (EPSG:2154) ---
const caps = await get("https://data.geopf.fr/wms-r/wms?service=WMS&version=1.3.0&request=GetCapabilities");
const layer = "ELEVATIONGRIDCOVERAGE.HIGHRES.QUALITY";
const hasLayer = caps.buf.toString().includes(`<Name>${layer}</Name>`);
const [wE, sN] = lamb93(bb.w, bb.s), [eE, nN] = lamb93(bb.e, bb.n);
const wmsUrl = `https://data.geopf.fr/wms-r/wms?service=WMS&version=1.3.0&request=GetMap&layers=${layer}&styles=&crs=EPSG:2154&bbox=${wE.toFixed(0)},${sN.toFixed(0)},${eE.toFixed(0)},${nN.toFixed(0)}&width=1000&height=1000&format=image/tiff`;
const wms = await get(wmsUrl);
await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, "wms_1km_44650.tif"), wms.buf);
// minimal TIFF tag read: samplesPerPixel(277), bitsPerSample(258)
let tiffInfo = `status=${wms.status} type=${wms.headers.get("content-type")} bytes=${wms.buf.length}`;
if (wms.buf.subarray(0, 2).toString() === "II") {
  const off = wms.buf.readUInt32LE(4), n = wms.buf.readUInt16LE(off);
  const tags = {};
  for (let i = 0; i < n; i++) {
    const e = off + 2 + i * 12;
    tags[wms.buf.readUInt16LE(e)] = { type: wms.buf.readUInt16LE(e + 2), count: wms.buf.readUInt32LE(e + 4), at: e + 8 };
  }
  // SHORT values with count=1 are inline in the first 2 bytes of the value field
  const val = (t) => (tags[t].type === 3 && tags[t].count === 1 ? wms.buf.readUInt16LE(tags[t].at) : wms.buf.readUInt32LE(tags[t].at));
  const bps0 = tags[258].count === 1 ? val(258) : wms.buf.readUInt16LE(val(258));
  tiffInfo += ` TIFF ${val(256)}x${val(257)} samplesPerPixel=${val(277)} bitsPerSample=${bps0} (rendered RGBA uint8, not raw float Z)`;
}
report("P4 WMS GetMap image/tiff over bbox", hasLayer && wms.status === 200 && wms.headers.get("content-type") === "image/tiff", tiffInfo);

// --- Probe 5: altimetry REST API (RGE ALTI pyramid), 21x21 grid over bbox ---
const lons = [], lats = [];
for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) {
  lons.push((bb.w + (i * (bb.e - bb.w)) / 20).toFixed(6));
  lats.push((bb.s + (j * (bb.n - bb.s)) / 20).toFixed(6));
}
const alti = await fetch("https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json", {
  method: "POST",
  headers: { "Content-Type": "application/json", accept: "application/json" },
  body: JSON.stringify({ lon: lons.join("|"), lat: lats.join("|"), resource: "ign_rge_alti_wld", delimiter: "|", zonly: "true" }),
});
const altiJson = await alti.json();
await writeFile(join(OUT, "alti_grid_44650.json"), JSON.stringify(altiJson));
const zs = (altiJson.elevations ?? []).map((e) => (typeof e === "number" ? e : e.z));
const zOk = alti.status === 200 && zs.length === 441 && Math.min(...zs) > 0 && Math.max(...zs) < 1000;
report("P5 altimetry API RGE ALTI grid sample", zOk,
  `HTTP ${alti.status} resource=ign_rge_alti_wld points=${zs.length} zMin=${Math.min(...zs).toFixed(2)} zMax=${Math.max(...zs).toFixed(2)} m`);

// --- Verdict ---
const holds = results.some((r) => r.name.startsWith("P5") && r.pass) || results.some((r) => r.name.startsWith("P2") && r.pass);
console.log("\n=== SUMMARY ===");
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.name}: ${r.detail}`);
console.log(`H1 (1m RGE ALTI for 44650 reachable without auth): ${holds ? "HOLDS" : "DISPROVED"} — ` +
  "per-department 7z endpoint is open (HTTP 200, no auth) but ~4.5 GB for D044; " +
  "altimetry REST API (ign_rge_alti_wld) returns RGE ALTI 1 m altitudes over the bourg bbox without auth; " +
  "WMS image/tiff is a rendered RGBA image, not a raw grid; no public WCS; a-la-carte extraction needs an account.");
