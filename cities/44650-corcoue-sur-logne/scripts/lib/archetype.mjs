// Load a TABULA archetype (CityJSON) and instantiate its prototype solid at a
// building footprint. The archetype CityJSON stores baked instances in absolute
// coordinates; the local prototype is recovered with the inverse of the first
// CityObject's implicitGeometryMatrix: local = R^T * (v - t). The instance is
// then placed with world = centre + scale * local (z = z0 + sz * localZ).
import { readFile } from "node:fs/promises";

export async function loadArchetype(file) {
  const doc = JSON.parse(await readFile(file, "utf8"));
  const co = Object.values(doc.CityObjects)[0];
  const geom = co.geometry[0];
  const m = co.attributes.implicitGeometryMatrix; // column-major 4x4
  const t = [m[3], m[7], m[11]];
  // R[i][j] = m[4*j + i] (column-major 3x3 rotation part)
  const R = [
    [m[0], m[4], m[8]],
    [m[1], m[5], m[9]],
    [m[2], m[6], m[10]],
  ];
  const ids = [...new Set(geom.boundaries.flat(2))];
  const local = {};
  for (const id of ids) {
    const v = doc.vertices[id];
    const d = [v[0] - t[0], v[1] - t[1], (v[2] ?? 0) - t[2]];
    local[id] = [
      R[0][0] * d[0] + R[1][0] * d[1] + R[2][0] * d[2],
      R[0][1] * d[0] + R[1][1] * d[1] + R[2][1] * d[2],
      R[0][2] * d[0] + R[1][2] * d[1] + R[2][2] * d[2],
    ];
  }
  return {
    file,
    attributes: co.attributes,
    boundaries: geom.boundaries,
    semantics: geom.semantics ?? null,
    local,
  };
}

// world maps local vertex id -> [x, y, z] in EPSG:2154.
export function instantiate(archetype, { cx, cy, z0, sx, sy, sz }) {
  const world = {};
  for (const [id, v] of Object.entries(archetype.local)) {
    world[id] = [cx + sx * v[0], cy + sy * v[1], z0 + sz * v[2]];
  }
  return { boundaries: archetype.boundaries, semantics: archetype.semantics, world };
}
