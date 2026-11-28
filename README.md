# citygml-assets

Collection française d'archétypes de bâtiments en **CityGML 3.0** (dernière version du standard OGC), accompagnée d'un **visualiseur web** de la collection et d'une **ville pilote construite avec ces assets** : Corcoué-sur-Logne (44650).

## Objectifs

1. **Typologie française + assets CityGML à jour, prêts à l'emploi** — transformer la typologie résidentielle française TABULA/EPISCOPE (4 types de logements × 10 périodes de construction) en une bibliothèque d'archétypes 3D CityGML 3.0, instanciables via `ImplicitGeometry` + matrice de transformation. Le code typologique est porté comme attribut sémantique de chaque bâtiment.
2. **Un visualiseur de la collection** — une application web 3D pour parcourir la bibliothèque d'archétypes et les villes produites, et inspecter les attributs sémantiques de chaque objet (clic sur un bâtiment → fiche : code TABULA, hauteur, fonction, ID-RNB, etc.).
3. **Une petite ville construite avec ces assets** — Corcoué-sur-Logne (44650, Loire-Atlantique) : le bourg en LOD2, bâtiments instanciés depuis les archétypes et typés.

## Standards et formats de référence

| Élément | Choix | Pourquoi |
|---|---|---|
| Modèle conceptuel | **OGC CityGML 3.0** (2021, OGC 20-010) — dernière version du standard | modèle sémantique de référence pour les villes 3D |
| Encodage d'échange | **CityGML 3.0 / GML** (XSD officiels : `opengeospatial/CityGML-3.0Encodings`) | format XML canonique |
| Encodage web | **CityJSON 2.0** (OGC Community Standard 2024, synchronisé CityGML 3.0), CityJSONSeq pour le streaming | compact, natif JSON, chargeable directement dans un viewer web |
| Base de données (option) | **3D City Database v5** (PostgreSQL/PostGIS, supporte CityGML 3.0) | stockage et requêtage si besoin |
| Instanciation d'archétypes | `ImplicitGeometry` + matrice de transformation (natif CityGML 3.0) | un archétype, N instances |
| Typologie | **TABULA/EPISCOPE France** (`episcope.eu`, `building-typology.eu`) | typologie résidentielle nationale ; les fiches nationales ne contiennent pas de 3D → les archétypes 3D sont construits ici |
| Lien typologie ↔ géométrie | code TABULA en attribut (`generic:strVal` ou Energy ADE) | workflow de référence SimStadt (HFT Stuttgart) |

## Sources de données ouvertes (France)

- **IGN BD TOPO® v3.5** — description vectorielle 3D du territoire, thème « bâti » (hauteur et altimétrie des bâtiments), Licence Ouverte, téléchargement et WFS sur la Géoplateforme (`gpf-data-wfs:batiment`).
- **Cadastre DGFiP** — emprises au sol des bâtiments (licence ouverte).
- **RNB — Référentiel National des Bâtiments (CSTB)** — identifiant unique ID-RNB par bâtiment, via l'API RNB (data.gouv.fr).
- **BDNB (CSTB)** — données bâtiment (DPE, etc.) requêtables par ID-RNB.
- **Portails territoriaux** — Nantes Métropole, Département 44, Communauté de communes Sud Retz Atlantique (open data).

## Structure du dépôt

```
citygml-assets/
├── README.md                     ← ce fichier
├── assets/
│   ├── typology/                 ← archétypes TABULA France en CityGML 3.0 (géométrie implicite)
│   └── citygml/                  ← assets de référence CityGML 3.0 / CityJSON 2.0 (schémas, exemples)
├── viewer/                       ← visualiseur web 3D de la collection
├── cities/
│   └── 44650-corcoue-sur-logne/  ← ville pilote : données, modèle CityGML/CityJSON, recette de génération
└── docs/
    ├── README.md                 ← cycle de vie AISDLC suivi dans ce dépôt
    ├── prd/                      ← définitions produit (phase 1)
    └── spec/                     ← spécifications techniques (phase 2)
```

## Feuille de route (AISDLC)

| Phase | Artefact | Statut |
|---|---|---|
| 1. PRD | `docs/prd/prd-001-typologie-citygml-viewer-corcoue.md` | brouillon initial (la cible est fixée par ce README) |
| 2. Spécification technique | `docs/spec/` | à venir |
| 3. POC / code | viewer + assets + ville 44650 | à venir |
| 4. QA | vérification de bout en bout | à venir |
| 5. Docs | guides + changelog | à venir |

## Ville pilote : Corcoué-sur-Logne (44650)

- Commune de Loire-Atlantique (Pays de la Loire), ~3 265 habitants (recensement 2023), 50,6 km², à 32 km au sud de Nantes, communauté de communes Sud Retz Atlantique.
- Périmètre : les trois bourgs historiques — Saint-Jean-de-Corcoué, Saint-Étienne-de-Corcoué et La Benâte — traversés par la Logne.
- Cible : bâti du bourg en LOD2, archétypes TABULA instanciés, chaque bâtiment typé (code TABULA + ID-RNB quand disponible).

## Licence

MIT — voir [LICENSE](LICENSE). Les données sources citées restent soumises à leurs licences respectives (Licence Ouverte pour les données IGN, etc.).
