# Ville pilote — Corcoué-sur-Logne (44650)

- **Commune** : Corcoué-sur-Logne, code postal 44650, Loire-Atlantique (44), Pays de la Loire.
- **Chiffres** : ~3 265 habitants (2023), 50,6 km², 32 km au sud de Nantes, communauté de communes Sud Retz Atlantique.
- **Périmètre du pilote** : les trois bourgs historiques — Saint-Jean-de-Corcoué, Saint-Étienne-de-Corcoué, La Benâte — traversés par la Logne.

## Cible

- Bâti du bourg en **LOD2** CityGML 3.0, généré depuis les archétypes de `assets/typology/` instanciés par `ImplicitGeometry`.
- Chaque bâtiment typé : code TABULA + ID-RNB (quand disponible).
- Livrables : `*.gml` (CityGML 3.0) + `*.cityjson` (CityJSON 2.0), chargeables dans `viewer/`.

## Données sources (ouvertes)

| Donnée | Source |
|---|---|
| Bâtiments 3D (hauteur, altimétrie) | IGN BD TOPO® v3 — WFS Géoplateforme `https://data.geopf.fr/wfs`, couche `BDTOPO_V3:batiment` (Licence Ouverte) |
| Emprises au sol | Cadastre DGFiP |
| Identifiants bâtiment | RNB (CSTB) — API RNB |
| Attributs bâtiment | BDNB (CSTB) par ID-RNB |

## Contenu du dossier

- `data/` — données sources téléchargées et nettoyées (non versionnées si volumineuses, voir `.gitignore`).
- `model/` — modèles CityGML 3.0 / CityJSON 2.0 produits.
- `scripts/` — recette de génération reproductible (BD TOPO → typage TABULA → instanciation → export CityGML/CityJSON).

## Pipeline reproductible (scripts Node.js ESM, `--help` sur chaque script)

```bash
# B1 — bâtiments BD TOPO v3 (WFS Géoplateforme, EPSG:2154) pour la commune
node cities/44650-corcoue-sur-logne/scripts/fetch_bdtopo.mjs --max 2000
# B2 — parcelles cadastrales (emprises au sol, EPSG:4326)
node cities/44650-corcoue-sur-logne/scripts/fetch_cadastre.mjs
# B3 — bâtiments RNB (API, filtre insee_code, EPSG:4326)
node cities/44650-corcoue-sur-logne/scripts/fetch_rnb.mjs --max 2000
# B4+B5 — appariement, classification TABULA, instanciation, export
node cities/44650-corcoue-sur-logne/scripts/generate_city.mjs
```

Entrées/sorties par défaut : `data/raw/{bdtopo_batiments,cadastre_parcelles,rnb_buildings}.geojson` → `model/44650-corcoue-sur-logne.cityjson` (CityJSON 2.0) + `model/44650-corcoue-sur-logne.gml` (CityGML 3.0, LOD2, solides explicites, EPSG:2154). Validation : `npm run validate:gml -- 'cities/44650-corcoue-sur-logne/model/*.gml'`.

### Remarques de mise en œuvre

- **Commune** : le code postal 44650 est partagé par Legé, Corcoué-sur-Logne et Touvois ; la commune est résolue via `geo.api.gouv.fr` par code postal + nom (Corcoué-sur-Logne = INSEE **44156**). La BBOX WFS étant le rectangle englobant, les bâtiments hors du contour communal sont filtrés par défaut (`--keep-outside` pour désactiver ; `--radius <m>` pour ne garder qu'un disque autour du centre).
- **RNB** : l'API interrogée est `https://rnb-api.beta.gouv.fr/api/alpha/buildings/` avec le filtre `insee_code` (paginatination par curseur via `next`) ; `--use-bbox` retombe sur une requête bbox filtrée sur le contour.
- **Appariement** : ID RNB via `identifiants_rnb` de la BD TOPO (ou `ext_ids` RNB source `bdtopo`) ; parcelle via centroïde dans le polygone cadastral. Les fichiers cadastre/RNB (EPSG:4326) sont reprojetés en EPSG:2154 à la volée (projection Lambert-93 maison, validée à < 5 mm contre le WFS IGN).
- **Classification TABULA** (heuristique documentée dans `scripts/lib/tabula.mjs`) : type depuis `nombre_de_logements` / `nombre_d_etages` / `hauteur` / surface d'emprise (≥5 logements ou ≥4 étages ou ≥12 m → AB ; 2–4 logements ou 3 étages ou ≥9 m → MFH ; emprise ≥ 70 m² → SFH ; sinon TH) ; période de construction non fournie par ces sources → bucket par défaut `avant 1948` (bourgs historiques), surchargeable via `--default-period`.
- **Instanciation** : le prototype local de l'archétype (`assets/typology/archetypes/*.cityjson`) est récupéré par inversion de la matrice `implicitGeometryMatrix`, puis placé au centroïde de l'emprise BD TOPO, mis à l'échelle X/Y sur la bbox de l'emprise et Z sur la hauteur BD TOPO.
- **Attributs sémantiques** par bâtiment : `tabulaCode`, `tabulaType`, `constructionPeriod`, `hauteur`, `idRnb`, `idParcelle`, `idBat`, `source` (CityJSON `attributes` ; attributs génériques `gen:*Attribute` en CityGML).

### Licences des données sources

- BD TOPO® v3 (IGN, Géoplateforme) — Licence Ouverte.
- Cadastre Etalab (DGFiP) — Licence Ouverte.
- RNB (CSTB / Géocommuns) — conditions d'utilisation RNB (voir rnb.beta.gouv.fr).
- geo.api.gouv.fr — Licence Ouverte.
