---
title: SPEC001, architecture generale du pipeline CityGML 3.0
slug: spec001_architecture_generale
tags:
  - spec
status: draft
code_status: none
depends_on:
  - prd001_typologie_citygml_viewer_corcoue
integrations: []
---

# SPEC001 : architecture generale

* Date : 28 novembre 2026
* Statut : brouillon
* Depende de : [PRD001](../prd/prd001_typologie_citygml_viewer_corcoue.md)

## Vue d'ensemble

```
Sources ouvertes ──► Pipeline de generation ──► 3DCityDB v5 ──► Visualiseur web
                                                          │
Archetypes TABULA ──► CityGML 3.0 / CityJSON 2.0 ─────────┘
```

## Composants

| Composant | Technologie | Role |
|---|---|---|
| Archetypes | CityGML 3.0 GML + CityJSON 2.0, LOD2, ImplicitGeometry | Geometrie reutilisable par matrice de transformation |
| Pipeline | Scripts Node.js (ESM), datos IGN BD TOPO + cadastre + RNB | Genere la ville pilote depuis les archetypes |
| Stockage | 3D City Database v5 (PostgreSQL/PostGIS) | Stocke et sert les modeles CityGML 3.0 |
| Visualiseur | Client web map officiel 3DCityDB (Cesium) | Navigation 3D et inspection semantique |
| Validation | XSD officiels CityGML 3.0 (telecharges a la volee) | Valide chaque fichier produit |

## Flux de donnees

1. **Entree** : BD TOPO WFS (hauteurs), cadastre (emprises), RNB (ID), TABULA (classes).
2. **Traitement** : appariement emprise + hauteur + ID RNB, classification TABULA, instanciation d'un archetype par batiment.
3. **Sortie** : fichier CityGML 3.0 + CityJSON 2.0, importes dans la 3DCityDB v5.
4. **Validation** : chaque fichier valide contre les XSD officiels avant import.

## Principes directeurs

* Un archetype, N instances (ImplicitGeometry + matrice).
* Code TABULA pose en attribut semantique sur chaque batiment.
* Generation reproductible de zero via les scripts du depot.
* Validation XSD systématique, schemas telecharges a la volee (pas de copie embarquee).
