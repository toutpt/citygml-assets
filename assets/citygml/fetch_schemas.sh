#!/usr/bin/env bash
# Fetch the official OGC CityGML 3.0 GML encoding XSD schemas into a local cache.
# The schemas are NOT committed to this repo (see assets/README.md): run this
# script before validating any CityGML/GML file against the cached copies.
#
# Usage: fetch_schemas.sh [dest_dir]   (default: <script_dir>/schemas)
set -euo pipefail

DEST="${1:-$(cd "$(dirname "$0")" && pwd)/schemas}"
TARBALL="https://github.com/opengeospatial/CityGML3.0-GML-Encoding/archive/refs/heads/main.tar.gz"

mkdir -p "$DEST"
curl -sL "$TARBALL" | tar -xz -C "$DEST" --strip-components=2 --wildcards '*/standard/Schema/*'

echo "Cached $(find "$DEST" -name '*.xsd' | wc -l) XSD files in $DEST"
