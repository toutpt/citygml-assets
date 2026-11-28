---
title: SPEC002, architecture du pipeline sol / heightmap (MNT) France
slug: spec002_architecture_mnt
tags:
  - spec
status: draft
code_status: none
depends_on:
  - prd002_heightmap_terrain_france
integrations: []
---

# SPEC002 : architecture du pipeline sol / heightmap (MNT)

* Date : 28 novembre 2026
* Statut : brouillon
* Source : [PRD002](../prd/prd002_heightmap_terrain_france.md)

## Impact sur l'architecture

Le sol (MNT) entre comme une nouvelle source du pipeline ville, en amont du rendu :
les bâtiments de la BD TOPO ont leur propre altimétrie (IGN69), le MNT décrit le terrain
sous les bâtiments. Les deux couches sont complémentaires, pas redondantes.

```
Géoplateforme IGN / data.gouv.fr
  RGE ALTI 1m (ASC, tuiles 1 km, LAMB93-IGN69, par département)
        │  scripts/fetch_mnt.mjs  (code INSEE ou bbox -> tuiles)
        ▼
cities/<code>/data/raw/mnt/          (brut, non versionné, .gitignore)
        │  scripts/mnt_to_heightmap.mjs  (mosaïque + découpe au périmètre)
        ▼
cities/<code>/data/mnt/heightmap.json + heightmap.bin   (grille Z géoréférencée)
        │                              │
        ▼                              ▼
  viewer/terrain.js              export Relief CityGML 3.0 / CityJSON 2.0
  (maillage three.js, ?mnt=...)  (composant Relief du modèle ville)
        │                              │
        ▼                              ▼
  visualiseur assets (three.js)    3DCityDB v5 -> client web Cesium
```

## Composants

| Composant | Fichier | Rôle |
|---|---|---|
| Téléchargement MNT | `cities/44650-corcoue-sur-logne/scripts/fetch_mnt.mjs` | code INSEE (ex. 44650) ou bbox -> liste de tuiles RGE ALTI 1 m couvrantes -> téléchargement ASC dans `data/raw/mnt/` + `manifest.json` |
| Parseur ASC | `cities/44650-corcoue-sur-logne/scripts/mnt_asc.mjs` | lit l'en-tête ESRI ASC (ncols, nrows, xllcorner, yllcorner, cellsize, NODATA_value) et la grille Z en Float32 ; module ESM pur, testable seul |
| Conversion heightmap | `cities/44650-corcoue-sur-logne/scripts/mnt_to_heightmap.mjs` | mosaïque des tuiles, découpe au bbox du périmètre, export `data/mnt/heightmap.json` (géoréférencement : origine, cellsize, ncols, nrows, CRS EPSG:2154, bbox) + `heightmap.bin` (Z Float32, ligne par ligne) |
| Terrain visualiseur | `viewer/terrain.js` + paramètre `?mnt=` dans `viewer/app.js` | construit un maillage three.js (PlaneGeometry déplacé en Z) depuis la heightmap, dans le même repère que les CityJSON (voir `decodeVertices`) |
| Relief CityGML | export du modèle ville (`scripts/generate_city.mjs`, spec001 B4/B5) | émet un composant `Relief` (grille / TIN) en CityGML 3.0 et CityJSON 2.0 depuis la heightmap |
| Serveur | `viewer/serve.mjs` (existant) | sert déjà la racine du dépôt : les fichiers `data/mnt/*` sont directement fetchables, aucun nouvel endpoint requis |

## Principes directeurs

* **Zéro dépendance nouvelle** : RGE ALTI 1 m en ASC (texte) se parse en JS pur, comme
  `fetch_schemas.mjs` utilise `fetch` natif. Le MNT LiDAR HD (GeoTIFF/COG) nécessiterait un
  décodeur TIFF : hors périmètre du pilote, repli documenté.
* **Source primaire** : RGE ALTI 1 m par département (ex. D044 pour la Loire-Atlantique) via
  `https://data.geopf.fr/telechargement/download/RGEALTI/...`. BD ALTI 25 m = repli pour un
  territoire large. MNT LiDAR HD = futur, quand la couverture du 44 sera disponible.
* **Repères** : RGE ALTI en LAMB93 (EPSG:2154), altitudes IGN69, comme l'altimétrie BD TOPO :
  cohérence assurée. Le visualiseur applique la même conversion Z-up -> Y-up que
  `decodeVertices` (`viewer/cityjson.js`).
* **Stockage** : brut dans `data/raw/` (déjà ignoré par `.gitignore`), artefacts heightmap
  dans `data/mnt/` ; seuls les scripts, le manifest et la doc sont versionnés.
* **Générique France** : le script prend n'importe quel code INSEE ; la ville pilote 44650
  n'est que le premier appel.

## Flux de données

1. **Entrée** : code INSEE 44650 -> bbox via l'API Geo (geo.api.gouv.fr, sans clé) -> tuiles
   RGE ALTI 1 m (grille 1 km en LAMB93) couvrant la bbox.
2. **Téléchargement** : ASC par tuile dans `data/raw/mnt/`, manifest JSON (tuile -> fichier,
   bbox couverte, licence, URL source).
3. **Traitement** : parse ASC -> mosaïque -> découpe au périmètre -> `heightmap.json` + `.bin`.
4. **Sorties** : maillage terrain dans le visualiseur three.js ; composant `Relief` dans le
   CityGML 3.0 / CityJSON 2.0 de la ville, importé dans la 3DCityDB v5.

## Interaction avec les features existantes

* spec001 B1-B5 (pipeline ville 44650) : inchangé ; le MNT s'ajoute comme couche sol.
  `generate_city.mjs` pourra optionnellement poser les bâtiments sur le sol (Z du MNT)
  quand l'altimétrie BD TOPO manque — à décider à l'implémentation, hors périmètre strict ici.
* viewer existant : `?mnt=` est optionnel ; sans paramètre, le comportement actuel est
  inchangé (bibliothèque d'archétypes seule).
* Licence Ouverte IGN : attribution conservée dans le manifest et le README de la ville.
