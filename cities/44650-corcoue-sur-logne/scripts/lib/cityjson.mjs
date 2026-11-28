// Assemble a CityJSON 2.0 document from instantiated buildings.
// Vertices are deduplicated (3-decimal key, i.e. millimetre precision) and
// stored with transform scale [1,1,1] / translate [0,0,0], like the
// archetype files. CRS: EPSG:2154.

export function buildCityJson(buildings, title) {
  const vertices = [];
  const index = new Map();
  const CityObjects = {};
  const extent = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  const vid = (w) => {
    const key = w.map((n) => n.toFixed(3)).join(",");
    if (!index.has(key)) {
      index.set(key, vertices.length);
      vertices.push(w.map((n) => Number(n.toFixed(3))));
    }
    return index.get(key);
  };
  for (const b of buildings) {
    const boundaries = b.boundaries.map((shell) =>
      shell.map((ring) => ring.map((i) => vid(b.world[i]))),
    );
    for (const w of Object.values(b.world)) {
      extent[0] = Math.min(extent[0], w[0]);
      extent[1] = Math.min(extent[1], w[1]);
      extent[2] = Math.min(extent[2], w[2]);
      extent[3] = Math.max(extent[3], w[0]);
      extent[4] = Math.max(extent[4], w[1]);
      extent[5] = Math.max(extent[5], w[2]);
    }
    CityObjects[b.id] = {
      type: "Building",
      attributes: b.attributes,
      geometry: [
        {
          type: "Solid",
          lod: "2",
          boundaries,
          ...(b.semantics ? { semantics: b.semantics } : {}),
        },
      ],
    };
  }
  // With zero buildings the extent stays at +/-Infinity, which JSON.stringify
  // would emit as null (invalid CityJSON): omit geographicalExtent then.
  const metadata = {
    title,
    referenceSystem: "http://www.opengis.net/def/crs/EPSG/0/2154",
  };
  if (vertices.length > 0) metadata.geographicalExtent = extent;
  return {
    type: "CityJSON",
    version: "2.0",
    metadata,
    transform: { scale: [1, 1, 1], translate: [0, 0, 0] },
    CityObjects,
    vertices,
  };
}
