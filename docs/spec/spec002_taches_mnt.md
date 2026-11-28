---
title: SPEC002, tâches atomiques du pipeline sol / heightmap (MNT) France
slug: spec002_taches_mnt
tags:
  - spec
status: draft
code_status: none
depends_on:
  - prd002_heightmap_terrain_france
integrations: []
---

# SPEC002 : tâches atomiques MNT / heightmap

* Date : 28 novembre 2026
* Statut : brouillon
* Source : [PRD002](../prd/prd002_heightmap_terrain_france.md), archi : [spec002_architecture_mnt](spec002_architecture_mnt.md)

Rappel des critères d'acceptation du PRD002 : AC-1 catalogue des sources documenté ;
AC-2 `fetch_mnt` télécharge les tuiles pour 44650 ; AC-3 conversion en heightmap géoréférencée ;
AC-4 le visualiseur montre le relief sous les bâtiments ; AC-5 le script fonctionne pour
n'importe quel code commune français ou échoue avec un message clair.

## Tâches

| ID | Tâche | Livrable | Dépend de | Couvre |
|---|---|---|---|---|
| S1 | Script `fetch_mnt.mjs` : code INSEE ou bbox en argument -> bbox via API Geo (geo.api.gouv.fr) -> liste des tuiles RGE ALTI 1 m (grille 1 km LAMB93) -> téléchargement ASC dans `cities/<code>/data/raw/mnt/` + `manifest.json` (source, licence, tuiles) + entrée `npm run fetch:mnt` | `cities/44650-corcoue-sur-logne/scripts/fetch_mnt.mjs` testé avec 44650 | — | AC-2, AC-5 |
| S2 | Parseur ESRI ASC réutilisable (en-tête + grille Z Float32, NODATA géré) | `cities/44650-corcoue-sur-logne/scripts/mnt_asc.mjs` + test sur une vraie tuile téléchargée | — | AC-3 |
| S3 | Conversion : mosaïque des tuiles, découpe au bbox, export `heightmap.json` (origine, cellsize, ncols, nrows, EPSG:2154, bbox) + `heightmap.bin` (Z Float32) dans `cities/<code>/data/mnt/` + entrée `npm run mnt:heightmap` | `cities/44650-corcoue-sur-logne/scripts/mnt_to_heightmap.mjs` + artefacts 44650 | S2 | AC-3 |
| S4 | Maillage terrain three.js depuis la heightmap (`viewer/terrain.js`), paramètre `?mnt=<url>` dans `viewer/app.js`, même repère que `decodeVertices` | terrain visible sous les archétypes/ville dans le visualiseur | S3 | AC-4 |
| S5 | Composant `Relief` (grille) émis dans le CityJSON 2.0 + CityGML 3.0 de la ville pilote depuis la heightmap, importable 3DCityDB v5 | `cities/44650-corcoue-sur-logne/model/` avec Relief + validation XSD/JSON schema | S3, spec001 B5 | AC-4 |
| S6 | Documentation : table des données du README de la ville pilote (ligne MNT + attribution Licence Ouverte), REGISTRY régénéré, `jmf-tools docs validate` vert | `cities/44650-corcoue-sur-logne/README.md`, `docs/REGISTRY.md` | S1-S5 | AC-1 |

## Hypothèse la plus risquée

**H1** : l'endpoint de téléchargement RGE ALTI 1 m par département
(`https://data.geopf.fr/telechargement/download/RGEALTI/...`, ex. D044) est accessible sans
authentification et les tuiles 1 km LAMB93 couvrent bien la bbox de Corcoué-sur-Logne.
Si H1 est fausse, le repli est l'API de calcul altimétrique de la Géoplateforme
(échantillonnage de points) ou les dalles MNT LiDAR HD à la carte.

=> **POC recommandé** (`feat-poc`) : exécuter S1+S2 sur une petite bbox autour du bourg de
Corcoué-sur-Logne, vérifier qu'au moins une tuile ASC est téléchargée et parse avec un
en-tête cohérent (cellsize 1, NODATA -99999).

## Hors périmètre

* MNT LiDAR HD en GeoTIFF/COG (décodeur TIFF = dépendance à ajouter) : repli documenté, pas
  implémenté pour le pilote.
* BD ALTI 25 m pour les grands territoires : documenté, pas de script dédié.
* Pose des bâtiments sur le sol (Z MNT dans `generate_city.mjs`) : interaction notée, hors
  périmètre strict de SPEC002.
* DROM-COM : documentés dans le PRD, non testés.

## Ordre d'exécution recommandé

```
POC (H1) ──► S1 ──► S2 ──► S3 ──► S4
                        │
                        └──────► S5 ──► S6
```
