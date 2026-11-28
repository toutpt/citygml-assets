// CityJSON 2.0 -> THREE.Group conversion (Solid geometries, LOD2 buildings).
import * as THREE from 'three';

export function decodeVertices(cityjson) {
  const scale = cityjson.transform?.scale ?? [1, 1, 1];
  const translate = cityjson.transform?.translate ?? [0, 0, 0];
  // CityJSON is Z-up; Three.js is Y-up: map (x, y, z) -> (x, z, -y).
  return (cityjson.vertices ?? []).map((v) => [
    v[0] * scale[0] + translate[0],
    v[2] * scale[2] + translate[2],
    -(v[1] * scale[1] + translate[1]),
  ]);
}

// Ear-clipping triangulation of a planar ring given as 3D points.
// The ring is projected onto its dominant plane; holes (extra rings) are ignored.
function triangulateRing(points) {
  if (points.length > 1) {
    const first = points[0];
    const last = points[points.length - 1];
    if (first.every((c, i) => c === last[i])) points = points.slice(0, -1);
  }
  const normal = ringNormal(points);
  const ax = Math.abs(normal[0]) >= Math.abs(normal[1]) && Math.abs(normal[0]) >= Math.abs(normal[2]) ? 0
    : Math.abs(normal[1]) >= Math.abs(normal[2]) ? 1 : 2;
  const u = (ax + 1) % 3;
  const v = (ax + 2) % 3;
  const flat = points.map((p) => [p[u], p[v]]);
  const area = flat.reduce((s, p, i) => {
    const q = flat[(i + 1) % flat.length];
    return s + (p[0] * q[1] - q[0] * p[1]);
  }, 0) / 2;
  if (area < 0) flat.reverse();

  const indices = flat.map((_, i) => i);
  const triangles = [];
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const inTriangle = (p, a, b, c) =>
    cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;

  let guard = indices.length * indices.length;
  while (indices.length > 3 && guard-- > 0) {
    let clipped = false;
    for (let i = 0; i < indices.length; i++) {
      const prev = indices[(i - 1 + indices.length) % indices.length];
      const curr = indices[i];
      const next = indices[(i + 1) % indices.length];
      const a = flat[prev], b = flat[curr], c = flat[next];
      if (cross(a, b, c) <= 0) continue;
      if (indices.some((j) => j !== prev && j !== curr && j !== next && inTriangle(flat[j], a, b, c))) continue;
      triangles.push([points[prev], points[curr], points[next]]);
      indices.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }
  if (indices.length === 3) triangles.push([points[indices[0]], points[indices[1]], points[indices[2]]]);
  return triangles;
}

function ringNormal(points) {
  const n = [0, 0, 0];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]);
    n[1] += (p[2] - q[2]) * (p[0] + q[0]);
    n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  }
  return n;
}

function solidToGeometry(boundaries, vertices) {
  const positions = [];
  const allPoints = boundaries.flat(2).map((i) => vertices[i]);
  const centroid = allPoints.reduce((s, p) => [s[0] + p[0] / allPoints.length, s[1] + p[1] / allPoints.length, s[2] + p[2] / allPoints.length], [0, 0, 0]);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (const surface of boundaries) {
    for (const ring of surface) {
      const points = ring.map((i) => vertices[i]);
      for (let tri of triangulateRing(points)) {
        const n = cross(sub(tri[1], tri[0]), sub(tri[2], tri[0]));
        const mid = tri.reduce((s, p) => [s[0] + p[0] / 3, s[1] + p[1] / 3, s[2] + p[2] / 3], [0, 0, 0]);
        if (n[0] * (mid[0] - centroid[0]) + n[1] * (mid[1] - centroid[1]) + n[2] * (mid[2] - centroid[2]) < 0) {
          tri = [tri[0], tri[2], tri[1]];
        }
        positions.push(...tri[0], ...tri[1], ...tri[2]);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

const palette = [0x8fa8c8, 0xc8a88f, 0x9fc89f, 0xc89f9f, 0xb0a0cc, 0xa0c8c8];

export function cityjsonToGroup(cityjson) {
  const vertices = decodeVertices(cityjson);
  const group = new THREE.Group();
  const objects = Object.entries(cityjson.CityObjects ?? {});
  objects.forEach(([id, object], index) => {
    for (const geom of object.geometry ?? []) {
      if (geom.type !== 'Solid') continue;
      const mesh = new THREE.Mesh(
        solidToGeometry(geom.boundaries, vertices),
        new THREE.MeshStandardMaterial({
          color: palette[index % palette.length],
          flatShading: true,
          side: THREE.DoubleSide,
        })
      );
      mesh.userData.cityObjectId = id;
      group.add(mesh);
    }
  });
  return group;
}

export function centerGroup(group) {
  const box = new THREE.Box3().setFromObject(group);
  const center = box.getCenter(new THREE.Vector3());
  group.position.sub(center);
  return box.getSize(new THREE.Vector3()).length() || 1;
}
