# Typologie TABULA — archétypes CityGML 3.0

Archétypes 3D de la typologie résidentielle française TABULA/EPISCOPE, modélisés en **CityGML 3.0 LOD2** avec `ImplicitGeometry` (géométrie prototype unique, instanciée par matrice de transformation 4×4) et exportés en **CityJSON 2.0** (géométrie explicite par instance). Le suivi des 36 classes est dans `checklist_typologie_fr.md`.

## Structure

```
typology/
├── poc/                       spike historique (ne pas modifier)
├── archetypes/                archétypes produits (36 archétypes : SFH, TH, MFH, AB × 9 périodes)
├── scripts/generate_archetype.mjs   générateur paramétrique
├── template_archetype.gml / .cityjson   modèle d'archétype documenté
└── checklist_typologie_fr.md  suivi des 36 classes TABULA
```

## Générateur d'archétypes

`scripts/generate_archetype.mjs` produit pour un type de logement et une période donnés :

* un fichier `.gml` CityGML 3.0 LOD2 : un seul `gml:Solid` prototype (coordonnées locales centrées sur l'origine, base à z=0) stocké une fois, plus deux instances de démonstration placées par deux matrices 4×4 (identité + translation, puis rotation 90° + translation) ;
* un fichier `.cityjson` CityJSON 2.0 : deux objets `Building` avec géométrie `Solid` explicite (transformée), sémantiques de surfaces (Ground/Wall/Roof) et attributs TABULA.

CRS : EPSG:2154 (Lambert-93). Types supportés : SFH et TH (toit deux pans), MFH et AB (toit plat).

### Utilisation

```bash
node assets/typology/scripts/generate_archetype.mjs --help
node assets/typology/scripts/generate_archetype.mjs \
  --type SFH --period "avant 1948" --code SFH.01 \
  --length 8 --width 6 --wall-height 3 --ridge-height 5 --roof gabled \
  --name sfh_avant1948 --out assets/typology/archetypes
```

Paramètres géométriques : `--length` (m), `--width` (m), `--wall-height` (m), `--ridge-height` (m, toits deux pans), `--roof gabled|flat`. Sans option géométrique, les dimensions par défaut du type de logement sont utilisées.

## Archétypes produits

| Fichier | Type | Période | Empreinte | Hauteur mur | Faîtage |
|---|---|---|---|---|---|
| `archetypes/sfh_avant1948` | SFH.01 | avant 1948 | 8 × 6 m | 3 m | 5 m |
| `archetypes/sfh_1949-1967` | SFH.02 | 1949 à 1967 | 9 × 7 m | 2,8 m | 4,5 m |
| `archetypes/sfh_1968-1974` | SFH.03 | 1968 à 1974 | 10 × 8 m | 2,6 m | 4,2 m |
| `archetypes/sfh_1975-1981` | SFH.04 | 1975 à 1981 | 10 × 8 m | 2,5 m | 4 m |
| `archetypes/sfh_1982-1989` | SFH.05 | 1982 à 1989 | 10 × 8 m | 2,5 m | 4 m |
| `archetypes/sfh_1990-1999` | SFH.06 | 1990 à 1999 | 10 × 8 m | 2,5 m | 4 m |
| `archetypes/sfh_2000-2005` | SFH.07 | 2000 à 2005 | 10 × 8 m | 2,5 m | 4 m |
| `archetypes/sfh_2006-2012` | SFH.08 | 2006 à 2012 | 10 × 8 m | 2,5 m | 4 m |
| `archetypes/sfh_apres2012` | SFH.09 | après 2012 | 10 × 8 m | 2,5 m | 4 m |
| `archetypes/th_avant1948` | TH.01 | avant 1948 | 6 × 5 m | 2,8 m | 4,5 m |
| `archetypes/th_1949-1967` | TH.02 | 1949 à 1967 | 6 × 5 m | 2,8 m | 4,5 m |
| `archetypes/th_1968-1974` | TH.03 | 1968 à 1974 | 6 × 5 m | 2,8 m | 4,5 m |
| `archetypes/th_1975-1981` | TH.04 | 1975 à 1981 | 6 × 5 m | 2,8 m | 4,5 m |
| `archetypes/th_1982-1989` | TH.05 | 1982 à 1989 | 6 × 5 m | 2,8 m | 4,5 m |
| `archetypes/th_1990-1999` | TH.06 | 1990 à 1999 | 6 × 5 m | 2,8 m | 4,5 m |
| `archetypes/th_2000-2005` | TH.07 | 2000 à 2005 | 6 × 5 m | 2,8 m | 4,5 m |
| `archetypes/th_2006-2012` | TH.08 | 2006 à 2012 | 6 × 5 m | 2,8 m | 4,5 m |
| `archetypes/th_apres2012` | TH.09 | après 2012 | 6 × 5 m | 2,8 m | 4,5 m |

Les 18 autres archétypes (`mfh_*`, `ab_*` × 9 périodes) utilisent les dimensions par défaut du générateur pour chaque type :

| Type | Empreinte | Hauteur mur | Toit |
|---|---|---|---|
| MFH (petit collectif) | 12 × 10 m | 9 m | plat |
| AB (barre) | 30 × 12 m | 15 m | plat |

## Validation

```bash
npm run validate:gml -- assets/typology/archetypes/*.gml assets/typology/template_archetype.gml
```

Chaque `.cityjson` est un CityJSON 2.0 valide (`"type": "CityJSON"`, `"version": "2.0"`).
