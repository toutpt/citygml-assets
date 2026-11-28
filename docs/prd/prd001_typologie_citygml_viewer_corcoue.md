---
title: PRD001, typologie française en CityGML 3.0 + visualiseur + ville pilote Corcoué-sur-Logne (44650)
date: 2026-11-28
slug: prd001_typologie_citygml_viewer_corcoue
tags:
  - prd
status: draft
depends_on: []
integrations: []
---

# PRD001 : typologie française en CityGML 3.0 + visualiseur + ville pilote Corcoué-sur-Logne (44650)

* Date : 28 novembre 2026
* Statut : brouillon, décisions enregistrées
* Origine : fil de discussion « je veux travailler sur du CityGML le format pour représenter une ville en 3D »

## Contexte et problème

CityGML est le standard OGC de représentation sémantique des villes en 3D. Dans une ville réelle, la majorité des bâtiments sont uniques, mais une partie importante du tissu est répétitive (lotissements, maisons de rangée, abribus, arbres d'alignement). Le standard prévoit nativement la réutilisation d'archétypes via `ImplicitGeometry` (géométrie stockée une fois + matrice de transformation par instance).

La typologie résidentielle française **TABULA/EPISCOPE** fournit la classification nationale, mais **sans géométrie 3D** : les fiches nationales donnent plans 2D, parois, systèmes énergétiques, pas de modèles 3D. La 3D, côté France, vient de l'IGN (BD TOPO 3D) et se branche à la typologie par attributs (workflow SimStadt : code TABULA posé sur chaque bâtiment CityGML).

Il n'existe pas de bibliothèque ouverte « clés en main » d'archétypes 3D français en CityGML. C'est ce que ce projet construit.

## Objectifs

1. **Assets typologie française + CityGML dernière version** : bibliothèque d'archétypes 3D CityGML 3.0 (OGC 20-010), instanciables par `ImplicitGeometry` + matrice. Encodages : CityGML/GML (canonique) et CityJSON 2.0 (web).
2. **Visualiseur de la collection** : parcourir les archétypes et les villes produites en 3D, avec inspection sémantique (clic → code TABULA, hauteur, ID-RNB, etc.).
3. **Ville pilote** : Corcoué-sur-Logne (44650) modélisée avec ces assets, bourg en LOD2, bâtiments instanciés depuis les archétypes et typés.

## Utilisateurs

* Le porteur du projet / modélisateur 3D : constitue et instancie la collection, produit la ville pilote.
* Toute personne intéressée par CityGML : consulte la collection dans le visualiseur, réutilise les assets.

## Périmètre

### Inclus

* Bibliothèque d'archétypes TABULA France en CityGML 3.0 (LOD2, géométrie implicite) + CityJSON 2.0, avec une checklist visant la couverture complète de la typologie (36 classes, voir `assets/typology/checklist_typologie_fr.md`).
* Attribut « code typologie » sur chaque archétype et chaque bâtiment instancié.
* Visualiseur : client web 3DCityDB + 3DCityDB v5 (PostgreSQL/PostGIS).
* Ville pilote 44650 Corcoué-sur-Logne : bourg (Saint-Jean-de-Corcoué, Saint-Étienne-de-Corcoué, La Benâte) en LOD2, données IGN BD TOPO + cadastre + RNB.
* Documentation selon AISDLC.

### Exclus

* Modélisation LOD3 de monuments patrimoniaux (hors périmètre pilote).
* Simulation énergétique (SimStadt) : le code TABULA est posé, l'ADE énergie reste une extension possible.
* Toute la commune (50,6 km²) : le pilote se concentre sur le bourg.

## Exigences fonctionnelles

* **EF1** : chaque archétype TABULA France est disponible en CityGML 3.0 (GML) et CityJSON 2.0, avec géométrie implicite réutilisable.
* **EF2** : le visualiseur charge la collection (archétypes + villes) et permet la navigation 3D.
* **EF3** : clic sur un objet → affichage de ses attributs sémantiques (code TABULA, hauteur, ID-RNB, etc.).
* **EF4** : la ville pilote 44650 est livrée en CityGML 3.0 + CityJSON 2.0, générée depuis les archétypes et les données ouvertes (BD TOPO, cadastre, RNB).
* **EF5** : recette de génération reproductible (scripts + données + documentation).

## Données et licences

| Donnée | Source | Licence |
|---|---|---|
| Bâtiments 3D (hauteur, altimétrie) | IGN BD TOPO® v3.5, WFS Géoplateforme (`gpf-data-wfs:batiment`) | Licence Ouverte |
| Emprises au sol | Cadastre DGFiP | Licence ouverte |
| Identifiant bâtiment | RNB (CSTB), API RNB | Ouverte |
| Typologie | TABULA/EPISCOPE France (episcope.eu) | Mention de source requise |
| Relief du sol (MNT / heightmap) | IGN RGE ALTI® / MNT LiDAR HD, voir [PRD002](prd002_heightmap_terrain_france.md) | Licence Ouverte |

## Critères de succès

* Un utilisateur ouvre le visualiseur, parcourt la collection d'archétypes et la ville de Corcoué-sur-Logne, et lit le code typologique d'un bâtiment cliqué.
* La ville pilote est régénérable de zéro via les scripts du dépôt.
* Les modèles produits valident les schémas CityGML 3.0 / CityJSON 2.0.

## Décisions (28 novembre 2026)

* **Visualiseur** : client web map officiel de la 3D City Database (basé sur Cesium), servi par une 3DCityDB v5 (PostgreSQL/PostGIS). Le choix three.js + loader CityJSON est abandonné au profit du client 3DCityDB.
* **Schémas XSD** : référencés en ligne (dépôt officiel `CityGML-3.0Encodings`), téléchargés à la volée pour valider les fichiers ; aucune copie embarquée dans `assets/citygml/`.
* **Archétypes prioritaires** : les plus fréquents du stock français d'abord (maisons individuelles, périodes anciennes), avec une checklist à cocher visant les 36 classes TABULA France : `assets/typology/checklist_typologie_fr.md`.
