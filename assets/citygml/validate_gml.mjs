// Validate .gml files against the cached official OGC CityGML 3.0 XSD schemas.
// The WASM build of xmllint has no network access, so every schemaLocation URL
// referenced by the CityGML XSDs (GML 3.2.1, ISO 19139, xlink, xml) is cached
// locally and mirrored into the in-memory file system of xmllint-wasm.
//
// Usage: node assets/citygml/validate_gml.mjs [file-or-glob ...]
//    or: npm run validate:gml
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateXML } from "xmllint-wasm";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.join(HERE, "..", "..");
const SCHEMAS = path.join(HERE, "schemas");
const ENTRY_XSD = path.join(SCHEMAS, "CityGML.xsd");
const REMOTE = path.join(SCHEMAS, "remote");
const REMOTE_HOSTS = ["schemas.opengis.net", "schemas.isotc211.org", "www.w3.org"];
const PRUNE_DIRS = new Set(["node_modules", "schemas"]);

// Step 1: make sure the official CityGML XSDs are cached, fetching them if needed.
async function ensureCityGmlSchemas() {
  if (existsSync(ENTRY_XSD)) return;
  console.log("CityGML.xsd not cached, running fetch_schemas.mjs ...");
  const code = await new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(HERE, "fetch_schemas.mjs")], {
      stdio: "inherit",
    });
    child.on("exit", resolve);
  });
  if (code !== 0 || !existsSync(ENTRY_XSD)) {
    throw new Error("Schema cache is missing: run `npm run fetch:schemas` first.");
  }
}

// Step 2: cache the remote XSDs referenced by schemaLocation URLs, until closure.
async function collectXsd(dir, base = "") {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...(await collectXsd(path.join(dir, e.name), rel)));
    else if (e.name.endsWith(".xsd")) out.push(rel);
  }
  return out;
}

async function downloadRemote(url) {
  const rest = url.replace(/^https?:\/\//, "");
  const dest = path.join(REMOTE, rest);
  if (existsSync(dest)) return false;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed ${res.status}: ${url}`);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
  return true;
}

async function ensureRemoteSchemas() {
  for (let round = 0; round < 50; round++) {
    let fetched = 0;
    for (const rel of await collectXsd(SCHEMAS)) {
      const contents = await readFile(path.join(SCHEMAS, rel), "utf8");
      // Relative schemaLocations in a remote file resolve against its own URL.
      const base = rel.startsWith("remote/")
        ? `https://${path.dirname(rel.slice("remote/".length)).replaceAll(path.sep, "/")}/`
        : null;
      const re = /schemaLocation="([^"]+)"/g;
      for (const m of contents.matchAll(re)) {
        let url = m[1];
        if (!/^https?:\/\//.test(url)) {
          if (!base) continue; // relative include inside the CityGML cache, already local
          url = new URL(url, base).href;
        }
        const host = new URL(url).host;
        if (!REMOTE_HOSTS.includes(host)) continue;
        if (await downloadRemote(url)) fetched++;
      }
    }
    if (fetched === 0) return;
    console.log(`Cached ${fetched} remote XSD file(s) in ${path.relative(REPO, REMOTE)}`);
  }
  throw new Error("Remote schema download did not converge.");
}

// Load every cached XSD into xmllint-wasm's in-memory FS, mirroring URL hosts
// at the FS root so rewritten schemaLocation values resolve locally.
function localize(contents) {
  let out = contents;
  for (const host of REMOTE_HOSTS) {
    out = out
      .replaceAll(`schemaLocation="http://${host}/`, `schemaLocation="/${host}/`)
      .replaceAll(`schemaLocation="https://${host}/`, `schemaLocation="/${host}/`);
  }
  return out;
}

async function loadPreload() {
  const preload = [];
  for (const rel of await collectXsd(SCHEMAS)) {
    const virtual = rel.startsWith("remote/") ? `/${rel.slice("remote/".length)}` : `/${rel}`;
    preload.push({ fileName: virtual, contents: localize(await readFile(path.join(SCHEMAS, rel), "utf8")) });
  }
  return preload;
}

// Step 3: collect the .gml targets, from CLI args (paths or globs) or by scan.
function globToRegExp(glob) {
  const escaped = glob.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  const pattern = escaped.replace(/\*\*\/|\*\*|\*|\?/g, (m) =>
    m === "**/" ? "(?:.*/)?" : m === "**" ? ".*" : m === "*" ? "[^/]*" : "[^/]",
  );
  return new RegExp(`^${pattern}$`);
}

async function walkGml(dir, base = "") {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) {
      if (PRUNE_DIRS.has(e.name) || (e.name === "raw" || e.name === "tmp") && base === "data") continue;
      out.push(...(await walkGml(path.join(dir, e.name), rel)));
    } else if (e.name.endsWith(".gml")) out.push(rel);
  }
  return out;
}

async function collectTargets(args) {
  if (args.length === 0) {
    const found = [];
    for (const top of ["assets", "cities"]) {
      if (existsSync(path.join(REPO, top))) found.push(...(await walkGml(path.join(REPO, top), top)));
    }
    return found.map((rel) => path.join(REPO, rel));
  }
  const targets = [];
  for (const arg of args) {
    if (arg.includes("*") || arg.includes("?")) {
      const re = globToRegExp(arg);
      const all = await walkGml(REPO);
      const matches = all.filter((rel) => re.test(rel));
      if (matches.length === 0) throw new Error(`No file matches: ${arg}`);
      targets.push(...matches.map((rel) => path.join(REPO, rel)));
    } else if (existsSync(arg)) {
      targets.push(path.resolve(arg));
    } else {
      throw new Error(`File not found: ${arg}`);
    }
  }
  return targets;
}

// Step 4: validate each file and report one line per file.
async function main() {
  await ensureCityGmlSchemas();
  await ensureRemoteSchemas();
  const preload = await loadPreload();
  const schema = preload.find((p) => p.fileName === "/CityGML.xsd");
  const targets = await collectTargets(process.argv.slice(2));
  if (targets.length === 0) {
    console.log("No .gml file found under assets/ and cities/, nothing to validate.");
    return;
  }
  let invalid = 0;
  for (const file of targets) {
    const rel = path.relative(REPO, file);
    let result;
    try {
      result = await validateXML({
        xml: [{ fileName: rel, contents: await readFile(file, "utf8") }],
        schema,
        preload,
      });
    } catch (err) {
      result = { valid: false, errors: [{ rawMessage: String(err.message ?? err) }] };
    }
    if (result.valid) {
      console.log(`VALID   ${rel}`);
    } else {
      invalid++;
      console.log(`INVALID ${rel}`);
      for (const e of result.errors) console.log(`  ${e.rawMessage}`);
    }
  }
  console.log(`${targets.length - invalid}/${targets.length} file(s) valid against CityGML.xsd`);
  process.exit(invalid === 0 ? 0 : 1);
}

await main();
