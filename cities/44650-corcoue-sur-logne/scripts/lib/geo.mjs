// Planar geometry helpers on GeoJSON geometries already in EPSG:2154.

export function bboxOfGeometry(geom) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const walk = (c) => {
    if (typeof c[0] === "number") {
      minX = Math.min(minX, c[0]);
      maxX = Math.max(maxX, c[0]);
      minY = Math.min(minY, c[1]);
      maxY = Math.max(maxY, c[1]);
    } else c.forEach(walk);
  };
  walk(geom.coordinates);
  return [minX, minY, maxX, maxY];
}

export function ringArea(ring) {
  let a = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return Math.abs(a / 2);
}

// polygon = [exteriorRing, ...holes]
export function polygonArea(poly) {
  let a = ringArea(poly[0]);
  for (let i = 1; i < poly.length; i++) a -= ringArea(poly[i]);
  return a;
}

// Area-weighted centroid of a ring.
export function ringCentroid(ring) {
  let cx = 0, cy = 0, a = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const f = ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    a += f;
    cx += (ring[i][0] + ring[i + 1][0]) * f;
    cy += (ring[i][1] + ring[i + 1][1]) * f;
  }
  a /= 2;
  if (Math.abs(a) < 1e-9) {
    const p = ring[0];
    return [p[0], p[1]];
  }
  return [cx / (6 * a), cy / (6 * a)];
}

// Returns the polygon ([exterior, ...holes]) with the largest area.
export function largestPolygon(geom) {
  if (!geom) return null;
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : [];
  let best = null, bestArea = -1;
  for (const p of polys) {
    const a = polygonArea(p);
    if (a > bestArea) {
      bestArea = a;
      best = p;
    }
  }
  return best;
}

export function centroidOfGeometry(geom) {
  if (!geom) return null;
  if (geom.type === "Point") return geom.coordinates;
  const poly = largestPolygon(geom);
  return poly ? ringCentroid(poly[0]) : null;
}

export function pointInRing(pt, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export function pointInPolygon(pt, poly) {
  if (!pointInRing(pt, poly[0])) return false;
  for (let i = 1; i < poly.length; i++) if (pointInRing(pt, poly[i])) return false;
  return true;
}

export function pointInGeometry(pt, geom) {
  if (!geom) return false;
  if (geom.type === "Polygon") return pointInPolygon(pt, geom.coordinates);
  if (geom.type === "MultiPolygon") return geom.coordinates.some((p) => pointInPolygon(pt, p));
  return false;
}

// Mean z of the exterior ring vertices (BD TOPO footprints are 3D).
// Implausible z values (z < 0, e.g. the -1000 "no z" sentinel used by BD TOPO)
// are ignored; returns null when no valid z remains.
export function meanZOfPolygon(poly) {
  const zs = poly[0].filter((c) => c.length > 2 && c[2] >= 0).map((c) => c[2]);
  if (zs.length === 0) return null;
  return zs.reduce((a, b) => a + b, 0) / zs.length;
}
