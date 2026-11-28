#!/usr/bin/env node
// generate_archetype.mjs — parametric TABULA archetype generator.
// Emits a CityGML 3.0 LOD2 file using ImplicitGeometry (one shared prototype
// solid + two demo instances placed by 4x4 matrices) and its CityJSON 2.0
// export (explicit transformed geometry per instance). Run with --help.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HOUSING_TYPES = {
  SFH: { roof: "gabled", dims: [8, 6, 3, 5], storeys: 2 },
  TH: { roof: "gabled", dims: [6, 5, 2.8, 4.5], storeys: 2 },
  MFH: { roof: "flat", dims: [12, 10, 9, 9], storeys: 3 },
  AB: { roof: "flat", dims: [30, 12, 15, 15], storeys: 5 },
};
const CRS = "http://www.opengis.net/def/crs/EPSG/0/2154"; // EPSG:2154 Lambert-93
const DEFAULT_OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "archetypes");
// Demo instance placement: identity+translation, then 90° Z-rotation+translation.
const MATRICES = [
  [1, 0, 0, 2400000, 0, 1, 0, 6700000, 0, 0, 1, 0, 0, 0, 0, 1],
  [0, -1, 0, 2400020, 1, 0, 0, 6700000, 0, 0, 1, 0, 0, 0, 0, 1],
];
// Options: --type SFH|TH|MFH|AB, --period, --code, --name, --length, --width,
// --wall-height, --ridge-height (meters), --roof gabled|flat, --out dir, --help.
const HELP = `generate_archetype.mjs — parametric TABULA archetype generator (CityGML 3.0 LOD2 + CityJSON 2.0)
  --type <SFH|TH|MFH|AB>  housing type (default SFH)   --period <text>  period label
  --code <code>  TABULA code (default <TYPE>.01)      --name <basename>  output basename
  --length/--width/--wall-height/--ridge-height <m>   geometry (defaults per type)
  --roof <gabled|flat>   --out <dir> (default ../archetypes)   --help
`;
const NUM_OPTS = { "--length": "length", "--width": "width", "--wall-height": "wallHeight", "--ridge-height": "ridgeHeight" };
const STR_OPTS = { "--type": "type", "--period": "period", "--code": "code", "--name": "name", "--roof": "roof", "--out": "out" };

function parseArgs(argv) {
  const o = { type: "SFH", period: "avant 1948", out: DEFAULT_OUT, roof: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help") { console.log(HELP); process.exit(0); }
    else if (NUM_OPTS[a]) o[NUM_OPTS[a]] = +argv[++i];
    else if (STR_OPTS[a]) o[STR_OPTS[a]] = argv[++i];
    else { console.error(`Unknown option: ${a}\n${HELP}`); process.exit(1); }
  }
  if (o.type) o.type = o.type.toUpperCase();
  if (o.roof) o.roof = o.roof.toLowerCase();
  const t = HOUSING_TYPES[o.type];
  if (!t) { console.error(`Unknown --type ${o.type}, expected one of ${Object.keys(HOUSING_TYPES)}`); process.exit(1); }
  o.roof = o.roof || t.roof;
  [o.length, o.width, o.wallHeight, o.ridgeHeight] = [o.length, o.width, o.wallHeight, o.ridgeHeight].map((v, i) => v ?? t.dims[i]);
  o.storeys = t.storeys;
  o.code = o.code || `${o.type}.01`;
  o.name = o.name || `${o.type.toLowerCase()}_${slug(o.period)}`;
  return o;
}
const fmt = (n) => String(Number(n.toFixed(6)));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Local prototype vertices: footprint centered on origin, base at z=0.
function localVertices(o) {
  const x = o.length / 2, y = o.width / 2, h = o.wallHeight;
  const v = [
    [-x, -y, 0], [x, -y, 0], [x, y, 0], [-x, y, 0],
    [-x, -y, h], [x, -y, h], [x, y, h], [-x, y, h],
  ];
  if (o.roof === "gabled") v.push([-x, 0, o.ridgeHeight], [x, 0, o.ridgeHeight]);
  return v;
}
// Surface rings (vertex indices) with CityJSON semantic surface types.
function surfaces(roof) {
  const wall = (ring) => ({ ring, type: "WallSurface" });
  const s = [
    { ring: [0, 1, 2, 3, 0], type: "GroundSurface" },
    wall([0, 1, 5, 4, 0]), wall([1, 2, 6, 5, 1]),
    wall([2, 3, 7, 6, 2]), wall([3, 0, 4, 7, 3]),
  ];
  if (roof === "gabled") {
    s.push(
      { ring: [4, 5, 9, 8, 4], type: "RoofSurface" },
      { ring: [6, 7, 8, 9, 6], type: "RoofSurface" },
      wall([4, 7, 8, 4]), wall([6, 5, 9, 6]),
    );
  } else {
    s.push({ ring: [4, 5, 6, 7, 4], type: "RoofSurface" });
  }
  return s;
}

const applyMatrix = (m, p) => [
  m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3],
  m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7],
  m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11],
];

function buildGml(o, verts, surfs) {
  const polys = surfs.map((s, i) => {
    const pos = s.ring.map((vi) => verts[vi].map(fmt).join(" ")).join(" ");
    return `                  <gml:surfaceMember>\n                    <gml:Polygon gml:id="proto-poly-${i}">\n                      <gml:exterior>\n                        <gml:LinearRing>\n                          <gml:posList>${pos}</gml:posList>\n                        </gml:LinearRing>\n                      </gml:exterior>\n                    </gml:Polygon>\n                  </gml:surfaceMember>`;
  }).join("\n");
  const roofType = o.roof === "gabled" ? "GABLED_ROOF" : "FLAT_ROOF";
  const protoId = `proto-solid-${slug(o.type)}`;
  const instances = MATRICES.map((m, i) => {
    const geom = i === 0
      ? `            <gml:Solid gml:id="${protoId}" srsName="${CRS}">\n              <gml:exterior>\n                <gml:Shell>\n${polys}\n                </gml:Shell>\n              </gml:exterior>\n            </gml:Solid>`
      : "";
    const relGeom = i === 0 ? `<core:relativeGeometry>\n${geom}\n          </core:relativeGeometry>` : `<core:relativeGeometry xlink:href="#${protoId}"/>`;
    return `    <bldg:Building gml:id="bldg-instance-${i + 1}">
      <gml:name>${o.type} ${o.period} — instance ${i + 1}</gml:name>
      <lod2ImplicitRepresentation>
        <core:ImplicitGeometry gml:id="implicit-geom-instance-${i + 1}">
          <core:transformationMatrix>${m.join(" ")}</core:transformationMatrix>
          <core:referencePoint>
            <gml:Point gml:id="refpoint-instance-${i + 1}" srsName="${CRS}">
              <gml:pos>0 0 0</gml:pos>
            </gml:Point>
          </core:referencePoint>
          ${relGeom}
        </core:ImplicitGeometry>
      </lod2ImplicitRepresentation>
      <bldg:class>1000</bldg:class>
      <bldg:function>RESIDENTIAL</bldg:function>
      <bldg:roofType>${roofType}</bldg:roofType>
      <bldg:storeysAboveGround>${o.storeys}</bldg:storeysAboveGround>
    </bldg:Building>`;
  }).join("\n  </cityObjectMember>\n  <cityObjectMember>\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Archetype parameters — TABULA ${o.type} (${o.code}), period "${o.period}":
     footprint ${o.length} m x ${o.width} m, wall height ${o.wallHeight} m,
     ridge height ${o.ridgeHeight} m, roof type ${o.roof}, storeys ${o.storeys}.
     Prototype solid (local coords, base at z=0) stored once, instantiated twice
     via 4x4 transformation matrices. CRS: EPSG:2154. -->
<CityModel xmlns="http://www.opengis.net/citygml/3.0"
  xmlns:gml="http://www.opengis.net/gml/3.2"
  xmlns:core="http://www.opengis.net/citygml/3.0"
  xmlns:bldg="http://www.opengis.net/citygml/building/3.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  gml:id="citymodel-archetype-${slug(o.type)}-${slug(o.period)}">
  <gml:name>Archétype TABULA ${o.type} ${o.period} — ${o.code} (CityGML 3.0 LOD2 ImplicitGeometry)</gml:name>
  <cityObjectMember>
${instances}
  </cityObjectMember>
</CityModel>
`;
}

function buildCityJson(o, verts, surfs) {
  const allVerts = [];
  const cityObjects = {};
  MATRICES.forEach((m, i) => {
    const base = allVerts.length;
    for (const v of verts) allVerts.push(applyMatrix(m, v).map((n) => Number(fmt(n))));
    cityObjects[`bldg-instance-${i + 1}`] = {
      type: "Building",
      attributes: {
        archetypeId: `${o.type}_${slug(o.period)}`,
        tabulaCode: o.code,
        tabulaType: o.type,
        constructionPeriod: o.period,
        roofType: o.roof === "gabled" ? "GABLED_ROOF" : "FLAT_ROOF",
        storeysAboveGround: o.storeys,
        dimensions: { length: o.length, width: o.width, wallHeight: o.wallHeight, ridgeHeight: o.ridgeHeight },
        source: "TABULA/EPISCOPE",
        implicitGeometryMatrix: m,
      },
      geometry: [{
        type: "Solid",
        lod: "2",
        boundaries: [surfs.map((s) => s.ring.map((vi) => base + vi))],
        semantics: {
          surfaces: surfs.map((s) => ({ type: s.type })),
          values: [surfs.map((_, i) => i)],
        },
      }],
    };
  });
  const xs = allVerts.map((v) => v[0]), ys = allVerts.map((v) => v[1]), zs = allVerts.map((v) => v[2]);
  return {
    type: "CityJSON",
    version: "2.0",
    metadata: {
      title: `Archétype TABULA ${o.type} ${o.period} (${o.code}) — CityJSON 2.0 export`,
      referenceSystem: CRS,
      geographicalExtent: [Math.min(...xs), Math.min(...ys), Math.min(...zs), Math.max(...xs), Math.max(...ys), Math.max(...zs)],
    },
    transform: { scale: [1, 1, 1], translate: [0, 0, 0] },
    CityObjects: cityObjects,
    vertices: allVerts,
  };
}

const opts = parseArgs(process.argv.slice(2));
const verts = localVertices(opts);
const surfs = surfaces(opts.roof);
mkdirSync(opts.out, { recursive: true });
writeFileSync(join(opts.out, `${opts.name}.gml`), buildGml(opts, verts, surfs));
writeFileSync(join(opts.out, `${opts.name}.cityjson`), JSON.stringify(buildCityJson(opts, verts, surfs), null, 2) + "\n");
console.log(`Generated ${join(opts.out, opts.name + ".gml")}`);
console.log(`Generated ${join(opts.out, opts.name + ".cityjson")}`);
