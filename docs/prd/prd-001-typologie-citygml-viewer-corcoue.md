# PRD-001 — Typologie française en CityGML 3.0 + visualiseur + ville pilote Corcoué-sur-Logne (44650)

- **Date** : 2026-11-28
- **Statut** : brouillon initial (bootstrap)
- **Origine** : fil de discussion « je veux travailler sur du CityGML le format pour représenter une ville en 3D »

## Contexte et problème

CityGML est le standard OGC de représentation sémantique des villes en 3D. Dans une ville réelle, la majorité des bâtiments sont uniques, mais une partie importante du tissu est répétitive (lotissements, maisons de rangée, abribus, arbres d'alignement). Le standard prévoit nativement la réutilisation d'archétypes via `ImplicitGeometry` (géométrie stockée une fois + matrice de transformation par instance).

La typologie résidentielle française **TABULA/EPISCOPE** fournit la classification nationale (4 types de logements × 10 périodes de construction = matrice de 40 classes), mais **sans géométrie 3D** : les fiches nationales donnent plans 2D, parois, systèmes énergétiques — pas de modèles 3D. La 3D, côté France, vient de l'IGN (BD TOPO 3D) et se branche à la typologie par attributs (workflow SimStadt : code TABULA posé sur chaque bâtiment CityGML).

Il n'existe pas de bibliothèque ouverte « clés en main » d'archétypes 3D français en CityGML. C'est exactement ce que ce projet construit.

## Objectifs

1. **Assets typologie française + CityGML dernière version** : une collection d'archétypes 3D CityGML 3.0 (dernière version du standard OGC, 2021) correspondant à la typologie TABULA France, instanciables par `ImplicitGeometry` + matrice. Encodages : CityGML/GML (canonique) et CityJSON 2.0 (web).
2. **Visualiseur de la collection** : application web 3D pour parcourir les archétypes et les villes produites, avec inspection sémantique (clic → attributs : code TABULA, hauteur, fonction, ID-RNB…).
3. **Ville pilote** : Corcoué-sur-Logne (44650) modélisée avec ces assets — bourg en LOD2, bâtiments instanciés depuis les archétypes et typés.

## Utilisateurs

- **Porteur du projet / modélisateur 3D** : constitue et instancie la collection, produit la ville pilote.
- **Toute personne intéressée par CityGML** : consulte la collection dans le visualiseur, réutilise les assets.

## Périmètre

### Inclus
- Bibliothèque d'archétypes TABULA France en CityGML 3.0 (LOD2, géométrie implicite) + CityJSON 2.0.
- Attribut « code typologie » sur chaque archétype et chaque bâtiment instancié.
- Visualiseur web 3D de la collection (CityJSON), avec fiche sémantique par objet.
- Ville pilote 44650 Corcoué-sur-Logne : bourg (Saint-Jean-de-Corcoué, Saint-Étienne-de-Corcoué, La Benâte) en LOD2, données IGN BD TOPO + cadastre + RNB.
- Documentation (PRD, spec, guides) selon AISDLC.

### Exclus
- Modélisation LOD3 de monuments patrimoniaux (hors périmètre pilote).
- Simulation énergétique (SimStadt) — le code TABULA est posé, l'ADE énergie reste une extension possible.
- Couverture de toute la commune (50,6 km²) — le pilote se concentre sur le bourg.

## Exigences fonctionnelles (ébauche)

- **EF-1** : chaque archétype TABULA France est disponible en CityGML 3.0 (GML) et CityJSON 2.0, avec géométrie implicite réutilisable.
- **EF-2** : le visualiseur charge la collection (archétypes + villes) et permet la navigation 3D.
- **EF-3** : clic sur un objet → affichage de ses attributs sémantiques (code TABULA, hauteur, ID-RNB…).
- **EF-4** : la ville pilote 44650 est livrée en CityGML 3.0 + CityJSON 2.0, générée depuis les archétypes et les données ouvertes (BD TOPO, cadastre, RNB).
- **EF-5** : recette de génération reproductible (scripts + données + documentation).

## Données et licences

| Donnée | Source | Licence |
|---|---|---|
| Bâtiments 3D (hauteur, altimétrie) | IGN BD TOPO® v3.5, WFS Géoplateforme (`gpf-data-wfs:batiment`) | Licence Ouverte |
| Emprises au sol | Cadastre DGFiP | Licence ouverte |
| Identifiant bâtiment | RNB (CSTB), API RNB | ouverte |
| Typologie | TABULA/EPISCOPE France (episcope.eu) | mention de source requise |

## Critères de succès

- Un utilisateur peut ouvrir le visualiseur, parcourir la collection d'archétypes et la ville de Corcoué-sur-Logne, et lire le code typologique d'un bâtiment cliqué.
- La ville pilote est régénérable from scratch via les scripts du dépôt.
- Les modèles produits valident les schémas CityGML 3.0 / CityJSON 2.0.

## Questions ouvertes

- Quels archétypes TABULA modéliser en priorité (les plus fréquents dans le stock français) ?
- Visualiseur : three.js + loader CityJSON, CesiumJS, ou client 3DCityDB ? (à trancher en phase 2)
- Faut-il embarquer les XSD CityGML 3.0 dans `assets/citygml/` ou les référencer en ligne ?
