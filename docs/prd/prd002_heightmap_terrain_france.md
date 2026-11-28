---
title: PRD002, sol de la ville en 3D (heightmap / MNT) — sources de données ouvertes pour la France
date: 2026-11-28
slug: prd002_heightmap_terrain_france
tags:
  - prd
status: draft
depends_on:
  - prd001_typologie_citygml_viewer_corcoue
integrations: []
---

# PRD002 : sol de la ville en 3D (heightmap / MNT), sources ouvertes France

* Date : 28 novembre 2026
* Statut : brouillon
* Dépend de : [PRD001](prd001_typologie_citygml_viewer_corcoue.md)

## Intent

Pour poser les bâtiments sur le terrain et rendre le relief dans le visualiseur, il faut une
couche de sol 3D : une « heightmap », c'est-à-dire un Modèle Numérique de Terrain (MNT). Ce PRD
identifie et documente les sources de données ouvertes couvrant **la France uniquement**
(principalement data.gouv.fr et la Géoplateforme IGN), avec pour chacune l'URL du jeu de
données, la licence, la résolution, le format, et le mode d'accès (téléchargement, WMS/WMTS,
API). Il définit aussi la recette pour récupérer le MNT d'un périmètre donné (la ville pilote
44650 d'abord, puis n'importe quelle commune française).

## Utilisateurs cibles

* Le modélisateur 3D du projet : a besoin du MNT du périmètre pilote pour générer la ville 44650
  avec un sol correct.
* Le développeur du pipeline : a besoin d'un script reproductible « code commune → tuiles MNT ».
* Toute personne réutilisant le dépôt pour une autre ville française : a besoin du catalogue de
  sources documenté.

## Périmètre

### Inclus

* Catalogue documenté des sources MNT France ouvertes (voir « Sources » ci-dessous).
* Critères de choix de la source selon le besoin (précision 1 m pour le bourg, 25 m pour un
  territoire large).
* Recette de téléchargement du MNT pour un périmètre (commune / bbox) : script + formats
  produits (GeoTIFF / ASC) + conversion en heightmap consommable par le visualiseur.
* Chemin d'intégration : composant `Relief` de CityGML 3.0 / CityJSON 2.0, stockage 3DCityDB v5,
  rendu terrain dans le visualiseur (three.js pour la bibliothèque d'assets, Cesium pour le
  client 3DCityDB).

### Exclus

* Toute source hors France.
* L'acquisition de données propres (LiDAR, photogrammétrie).
* Le bâti (déjà couvert par BD TOPO / cadastre / RNB, voir PRD001) et l'imagerie aérienne.
* Les DROM-COM hors périmètre pilote (documentés mais non testés).

## Sources identifiées (France, données ouvertes)

| Source | Jeu de données data.gouv.fr | Résolution / format | Licence | Accès |
|---|---|---|---|---|
| **RGE ALTI®** (IGN) | [rge-alti-r](https://www.data.gouv.fr/datasets/rge-alti-r) | 1 m et 5 m, grille régulière carrée (ASC LAMB93-IGN69, tuiles 1 km), échelles 1:3 000 à 1:20 000 | Licence Ouverte 2.0 (Etalab) | Téléchargement par département via `https://data.geopf.fr/telechargement/download/RGEALTI/...` (ex. D044 pour la Loire-Atlantique) ; WMS `ELEVATIONGRIDCOVERAGE.HIGHRES.QUALITY` sur `https://data.geopf.fr/wms-r/wms` ; WMTS sur `https://data.geopf.fr/wmts` |
| **MNT LiDAR HD** (IGN) | [mnt-lidar-hd](https://www.data.gouv.fr/datasets/mnt-lidar-hd) | dalles 1 km x 1 km, pas de 50 cm (GeoTIFF/COG, version 5 m à venir), dérivé du LiDAR HD (≥ 10 pts/m²) | Licence Ouverte 2.0 | Téléchargement à la carte : [cartes.gouv.fr/telechargement/IGNF_MNT-LIDAR-HD](https://cartes.gouv.fr/telechargement/IGNF_MNT-LIDAR-HD) ; couverture France métro + DROM (sauf Guyane) d'ici 2026 |
| **BD ALTI®** (IGN) | [bd-alti-r-1](https://www.data.gouv.fr/datasets/bd-alti-r-1) | 25 m et 75 m, grille régulière, usage cartographique, mise à jour depuis RGE ALTI | Licence Ouverte 2.0 | data.gouv.fr ; WMS `ELEVATION.ELEVATIONGRIDCOVERAGE` (teintes hypsométriques) sur `https://data.geopf.fr/wms-r/wms` |
| **API calcul altimétrique** (Géoplateforme) | — (service, pas un dataset) | altitude ponctuelle ou profil le long d'une ligne, appuyé sur RGE ALTI | Licence Ouverte | POST `https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json` (limité à 5 req/s/IP) |
| **API de recherche data.gouv.fr** | — | recherche programmatique de jeux de données par mot-clé | Ouverte | GET `https://www.data.gouv.fr/api/1/datasets/?q=...` |

Notes :

* RGE ALTI® couvre la France métropolitaine et les DROM (sauf Polynésie française,
  Nouvelle-Calédonie, Wallis-et-Futuna) ; les ZICAD sont en `nodata`. Ses mises à jour sont
  arrêtées depuis 2024 en attendant le nouveau référentiel LiDAR HD.
* MNT LiDAR HD est la source à privilégier quand la couverture du territoire visé est disponible
  (carte d'avancement sur cartes.gouv.fr) ; sinon RGE ALTI® 1 m par département.
* Le WMS « altitude » de la Géoplateforme rend des teintes hypsométriques (image), pas le Z brut :
  pour le Z brut, passer par le téléchargement (ASC/GeoTIFF) ou l'API altimétrique.

## Récits utilisateurs

* En tant que modélisateur 3D, je veux télécharger le MNT 1 m du département 44 (ou les dalles
  LiDAR HD du bourg) pour que la ville pilote 44650 repose sur un sol fidèle.
* En tant que développeur du pipeline, je veux un script `fetch_mnt.mjs` qui prend un code
  commune (ou une bbox) et télécharge les tuiles MNT couvrant ce périmètre.
* En tant qu'utilisateur du visualiseur, je veux voir le relief du terrain sous les bâtiments.
* En tant que réutilisateur du dépôt, je veux un catalogue de sources à jour pour n'importe
  quelle ville française.

## Exigences fonctionnelles

* **EF1** : le catalogue des sources MNT France est documenté (URL data.gouv.fr, licence,
  résolution, format, mode d'accès) — ce PRD en pose la base, à maintenir.
* **EF2** : un script de téléchargement prend en entrée un code commune INSEE (ex. 44650) ou une
  bbox, et produit les tuiles MNT (GeoTIFF/ASC) couvrant le périmètre, sans télécharger un
  département entier quand seul le bourg est visé.
* **EF3** : une étape de conversion produit une heightmap consommable par le visualiseur
  (grille Z géoréférencée → maillage terrain three.js, ou tuiles terrain Cesium).
* **EF4** : le chemin d'intégration CityGML est précisé : composant `Relief` (TIN/grille) en
  CityGML 3.0 et CityJSON 2.0, import 3DCityDB v5, rendu via le widget DTM du client web.

## Exigences non fonctionnelles

* Licence : données uniquement sous Licence Ouverte (Etalab), attribution IGN conservée.
* Reproductibilité : la recette (script + paramètres) régénère le sol de zéro.
* Taille : les tuiles MNT ne sont pas versionnées (`.gitignore`), seules les métadonnées et le
  script le sont ; un département 1 m peut peser plusieurs Go.
* Performance : téléchargement limité au périmètre utile ; rate-limit de l'API altimétrique
  respecté (5 req/s).

## Critères d'acceptation

* [ ] Étant donné le catalogue des sources, quand je lis la documentation, alors chaque source a
      son URL data.gouv.fr, sa licence, sa résolution, son format et son mode d'accès.
* [ ] Étant donné le code commune 44650, quand j'exécute le script de téléchargement, alors les
      tuiles MNT couvrant le bourg de Corcoué-sur-Logne sont téléchargées dans `cities/44650-corcoue-sur-logne/data/`.
* [ ] Étant donné les tuiles téléchargées, quand j'exécute l'étape de conversion, alors une
      heightmap géoréférencée du périmètre est produite.
* [ ] Étant donné la heightmap produite, quand j'ouvre le visualiseur de la ville pilote, alors
      le relief du sol est visible sous les bâtiments.
* [ ] Étant donné n'importe quel code commune français, quand j'exécute le script, alors il
      trouve et télécharge les tuiles MNT correspondantes ou échoue avec un message clair.

## Métriques de succès

* La ville pilote 44650 s'affiche avec son terrain dans le visualiseur, bâtiments posés sur le sol.
* Le script fonctionne pour au moins une autre commune test que 44650.
* Toutes les sources utilisées sont Licence Ouverte, avec attribution dans le README.

## Contraintes

* France uniquement ; données ouvertes uniquement.
* ZICAD : zones confidentielles en `nodata` (pas de valeur de sol).
* RGE ALTI® : mises à jour arrêtées en 2024 ; MNT LiDAR HD encore en cours de déploiement
  (couverture complète visée 2026).
* Pas de versionnement des gros fichiers MNT dans git.

## Dépendances et conflits

* Dépend de : [PRD001](prd001_typologie_citygml_viewer_corcoue.md) — le sol est le socle sur
  lequel les bâtiments de la ville pilote sont posés (lien réciproque ajouté dans PRD001).
* Complémentaire de la BD TOPO® (qui fournit l'altimétrie des bâtiments, pas le terrain) : pas de
  conflit, les deux couches se superposent (sol + bâtiments).
* Le visualiseur bibliothèque d'assets (three.js) n'a pas de terrain natif : la heightmap y est
  ajoutée en maillage ; le client 3DCityDB (Cesium) gère le terrain via son widget DTM.

## Questions ouvertes

* La couverture MNT LiDAR HD du département 44 est-elle disponible à ce jour ? Sinon, RGE ALTI®
  1 m (D044) est le repli documenté.
* Faut-il livrer le relief en `Relief` CityGML dans la 3DCityDB, ou uniquement comme terrain du
  client web (Cesium) ? Les deux chemins sont documentés, à trancher en spec.
* Format de heightmap intermédiaire : GeoTIFF géoréférencé (plus fidèle) ou PNG 16 bits
  (plus léger pour three.js) ?
