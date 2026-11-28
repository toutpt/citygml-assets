# citygml-assets

Collection française d'archétypes de bâtiments en **CityGML 3.0** (dernière version du standard OGC, réf. OGC 20-010), accompagnée d'un **visualiseur web** (client 3DCityDB) et d'une **ville pilote construite avec ces assets** : Corcoué-sur-Logne (44650).

## Objectifs

1. **Typologie française + assets CityGML à jour** : transformer la typologie résidentielle française TABULA/EPISCOPE en une bibliothèque d'archétypes 3D CityGML 3.0, instanciables via `ImplicitGeometry` + matrice de transformation. Le code typologique est porté comme attribut sémantique de chaque bâtiment. On commence par les archétypes les plus fréquents, avec une checklist qui vise la couverture complète de la typologie (voir `assets/typology/checklist_typologie_fr.md`).
2. **Visualiseur de la collection** : le client web map officiel de la 3D City Database (basé sur Cesium), connecté à une 3D City Database v5 (PostgreSQL/PostGIS). Navigation 3D, et clic sur un objet pour voir sa fiche sémantique (code TABULA, hauteur, ID-RNB, etc.).
3. **Ville pilote** : Corcoué-sur-Logne (44650, Loire-Atlantique) : le bourg en LOD2, bâtiments instanciés depuis les archétypes et typés.

## Standards et formats de référence

| Élément | Choix | Pourquoi |
|---|---|---|
| Modèle conceptuel | **OGC CityGML 3.0** (2021, OGC 20-010) | dernière version du standard, modèle sémantique de référence pour les villes 3D |
| Encodage d'échange | **CityGML 3.0 / GML** | format XML canonique ; schémas officiels référencés en ligne (dépôt `CityGML-3.0Encodings`) |
| Encodage web | **CityJSON 2.0** (OGC Community Standard 2024, synchronisé CityGML 3.0) | compact, natif JSON, importable dans la 3DCityDB |
| Base de données | **3D City Database v5** (PostgreSQL/PostGIS, supporte CityGML 3.0) | stockage, requêtage, et serveur du visualiseur |
| Instanciation d'archétypes | `ImplicitGeometry` + matrice de transformation (natif CityGML 3.0) | un archétype, N instances |
| Typologie | **TABULA/EPISCOPE France** (`episcope.eu`, `building-typology.eu`) | typologie résidentielle nationale ; les fiches n'ont pas de 3D, les archétypes 3D sont construits ici |
| Lien typologie ↔ géométrie | code TABULA en attribut sémantique | workflow de référence SimStadt (HFT Stuttgart) |

## Schémas XSD

Les schémas XSD officiels de CityGML 3.0 ne sont **pas embarqués** dans ce dépôt : on référence les sources officielles en ligne et on les télécharge à la volée pour valider les fichiers produits (voir `assets/README.md`). Lancer `npm run validate:gml` pour valider tous les fichiers `.gml` de `assets/` et `cities/` contre le `CityGML.xsd` mis en cache (le lancement de `fetch:schemas` est automatique si le cache est absent ; des chemins ou globs peuvent être passés en argument pour une sélection).

## Sources de données ouvertes (France)

* **IGN BD TOPO® v3.5** : description vectorielle 3D du territoire, thème « bâti » (hauteur et altimétrie des bâtiments), Licence Ouverte, WFS sur la Géoplateforme (`gpf-data-wfs:batiment`).
* **Cadastre DGFiP** : emprises au sol des bâtiments (licence ouverte).
* **RNB, Référentiel National des Bâtiments (CSTB)** : identifiant unique ID-RNB par bâtiment, via l'API RNB (data.gouv.fr).
* **BDNB (CSTB)** : données bâtiment (DPE, etc.) requêtables par ID-RNB.
* **Portails territoriaux** : Nantes Métropole, Département 44, Communauté de communes Sud Retz Atlantique (open data).

## Structure du dépôt

```
citygml-assets/
├── AGENTS.md                       ← règles du dépôt (langues, pas de tiret, taille, simplicité)
├── README.md                       ← ce fichier
├── assets/
│   ├── README.md                   ← les deux collections + décision XSD
│   ├── typology/                   ← archétypes TABULA France en CityGML 3.0 + checklist de suivi
│   └── citygml/                    ← pointeurs schémas officiels CityGML 3.0 / CityJSON 2.0 + exemples
├── viewer/                         ← visualiseur : client web 3DCityDB + 3DCityDB v5
├── cities/
│   └── 44650-corcoue-sur-logne/    ← ville pilote : data/ model/ scripts/
└── docs/
    ├── README.md                   ← cycle de vie AISDLC suivi dans ce dépôt
    ├── prd/prd001_typologie_citygml_viewer_corcoue.md
    └── spec/                       ← spécifications techniques (phase 2)
```

## Feuille de route (AISDLC)

| Phase | Artefact | Statut |
|---|---|---|
| 1. PRD | `docs/prd/prd001_typologie_citygml_viewer_corcoue.md` | brouillon + décisions enregistrées (28 novembre 2026) |
| 2. Spécification technique | `docs/spec/` | brouillon (28 novembre 2026) |
| 3. POC / code | assets + viewer + ville 44650 | à venir |
| 4. QA | vérification de bout en bout | à venir |
| 5. Docs | guides + changelog | à venir |

## Ville pilote : Corcoué-sur-Logne (44650)

* Commune de Loire-Atlantique (Pays de la Loire), environ 3 265 habitants (recensement 2023), 50,6 km², à 32 km au sud de Nantes, communauté de communes Sud Retz Atlantique.
* Périmètre : les trois bourgs historiques, Saint-Jean-de-Corcoué, Saint-Étienne-de-Corcoué et La Benâte, traversés par la Logne.
* Cible : bâti du bourg en LOD2, archétypes TABULA instanciés, chaque bâtiment typé (code TABULA + ID-RNB quand disponible).

## Licence

MIT, voir [LICENSE](LICENSE). Les données sources citées restent soumises à leurs licences respectives (Licence Ouverte pour les données IGN, etc.).
