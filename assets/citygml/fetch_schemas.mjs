// Fetch the official OGC CityGML 3.0 GML encoding XSD schemas into a local cache.
// The schemas are NOT committed to this repo (see assets/README.md): run this
// script before validating any CityGML/GML file against the cached copies.
//
// Usage: node assets/citygml/fetch_schemas.mjs [dest_dir]
//    or: npm run fetch:schemas
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = "opengeospatial/CityGML3.0-GML-Encoding";
const SCHEMA_PREFIX = "standard/Schema/";
const dest =
  process.argv[2] ??
  path.join(path.dirname(fileURLToPath(import.meta.url)), "schemas");

const treeRes = await fetch(
  `https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`,
);
if (!treeRes.ok) throw new Error(`GitHub API error ${treeRes.status}`);
const tree = (await treeRes.json()).tree ?? [];
const xsdFiles = tree.filter(
  (e) => e.type === "blob" && e.path.startsWith(SCHEMA_PREFIX) && e.path.endsWith(".xsd"),
);

let count = 0;
for (const f of xsdFiles) {
  const res = await fetch(
    `https://raw.githubusercontent.com/${REPO}/main/${f.path}`,
  );
  if (!res.ok) throw new Error(`download failed ${res.status}: ${f.path}`);
  const out = path.join(dest, path.relative(SCHEMA_PREFIX, f.path));
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, Buffer.from(await res.arrayBuffer()));
  count++;
}
console.log(`Cached ${count} XSD files in ${dest}`);
