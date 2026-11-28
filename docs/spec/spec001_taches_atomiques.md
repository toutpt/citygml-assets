---
title: SPEC001, liste des taches atomiques
slug: spec001_taches_atomiques
tags:
  - spec
status: draft
code_status: none
depends_on:
  - prd001_typologie_citygml_viewer_corcoue
integrations: []
---

# SPEC001 : taches atomiques

* Date : 28 novembre 2026
* Statut : brouillon
* Depende de : [PRD001](../prd/prd001_typologie_citygml_viewer_corcoue.md)

## A. Archetypes TABULA (priorite 1)

| ID | Tache | Livrable | Statut |
|---|---|---|---|
| A1 | Modele de donnees d'un archetype LOD2 ImplicitGeometry (structure GML + CityJSON) | `assets/typology/template_archetype.gml` + `.cityjson` | a faire |
| A2 | Script de generation d'un archetype parametrique (empreinte, hauteur, type de toit) | `assets/typology/scripts/generate_archetype.mjs` | a faire |
| A3 | Premiers archetypes prioritaires SFH avant 1948 et 1949 a 1967 | 2 archetypes CityGML + CityJSON | a faire |
| A4 | Boucle sur les 36 classes TABULA (checklist) | `assets/typology/checklist_typologie_fr.md` cochee | a faire |

## B. Pipeline ville pilote 44650

| ID | Tache | Livrable | Statut |
|---|---|---|---|
| B1 | Script de telechargement BD TOPO WFS (batiments, hauteurs) pour le perimetre bourg | `cities/44650-corcoue-sur-logne/scripts/fetch_bdtopo.mjs` | a faire |
| B2 | Script de recuperation cadastre (emprises au sol) | `cities/44650-corcoue-sur-logne/scripts/fetch_cadastre.mjs` | a faire |
| B3 | Script d'appatriement RNB (ID batiment) | `cities/44650-corcoue-sur-logne/scripts/fetch_rnb.mjs` | a faire |
| B4 | Script de classification TABULA et instanciation des archetypes | `cities/44650-corcoue-sur-logne/scripts/generate_city.mjs` | a faire |
| B5 | Export CityGML 3.0 + CityJSON 2.0 de la ville pilote | `cities/44650-corcoue-sur-logne/model/` | a faire |

## C. Validation

| ID | Tache | Livrable | Statut |
|---|---|---|---|
| C1 | Validation XSD des archetypes (via `npm run fetch:schemas`) | rapport de validation | a faire |
| C2 | Validation XSD / schema JSON de la ville pilote | rapport de validation | a faire |

## D. Visualiseur

| ID | Tache | Livrable | Statut |
|---|---|---|---|
| D1 | Installation 3DCityDB v5 (PostgreSQL/PostGIS) + import schemas | `viewer/README.md` mis a jour | a faire |
| D2 | Deploiement du client web map officiel 3DCityDB (Cesium) | `viewer/` + URL de demo | a faire |
| D3 | Import des archetypes et de la ville pilote dans la 3DCityDB | base peuplee | a faire |
| D4 | Verification clic sur batiment = fiche semantique (code TABULA, hauteur, ID RNB) | recette visuelle | a faire |

## Ordre d'execution recommande

```
A1 ──► A2 ──► A3 ──► A4
                  │
B1 ──► B2 ──► B3 ──► B4 ──► B5 ──► C2
                              │
C1 ◄──────────────────────────┘
D1 ──► D2 ──► D3 ──► D4
```
