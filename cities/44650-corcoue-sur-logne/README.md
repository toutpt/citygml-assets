# Ville pilote — Corcoué-sur-Logne (44650)

- **Commune** : Corcoué-sur-Logne, code postal 44650, Loire-Atlantique (44), Pays de la Loire.
- **Chiffres** : ~3 265 habitants (2023), 50,6 km², 32 km au sud de Nantes, communauté de communes Sud Retz Atlantique.
- **Périmètre du pilote** : les trois bourgs historiques — Saint-Jean-de-Corcoué, Saint-Étienne-de-Corcoué, La Benâte — traversés par la Logne.

## Cible

- Bâti du bourg en **LOD2** CityGML 3.0, généré depuis les archétypes de `assets/typology/` instanciés par `ImplicitGeometry`.
- Chaque bâtiment typé : code TABULA + ID-RNB (quand disponible).
- Livrables : `*.gml` (CityGML 3.0) + `*.city.json` (CityJSON 2.0), chargeables dans `viewer/`.

## Données sources (ouvertes)

| Donnée | Source |
|---|---|
| Bâtiments 3D (hauteur, altimétrie) | IGN BD TOPO® v3.5 — WFS Géoplateforme `gpf-data-wfs:batiment` (Licence Ouverte) |
| Emprises au sol | Cadastre DGFiP |
| Identifiants bâtiment | RNB (CSTB) — API RNB |
| Attributs bâtiment | BDNB (CSTB) par ID-RNB |

## Contenu du dossier

- `data/` — données sources téléchargées et nettoyées (non versionnées si volumineuses, voir `.gitignore`).
- `model/` — modèles CityGML 3.0 / CityJSON 2.0 produits.
- `scripts/` — recette de génération reproductible (BD TOPO → typage TABULA → instanciation → export CityGML/CityJSON).
