# viewer/

Visualiseur web 3D de la collection `assets/` et des villes produites (`cities/`).

## Bibliothèque d'assets (en place)

Page statique listant les archétypes CityJSON de `assets/typology/archetypes/` avec une
prévisualisation 3D (Three.js embarqué dans `viewer/vendor/`, aucun CDN requis).

Lancer depuis la racine du dépôt :

```
npm run viewer
# puis ouvrir http://localhost:8080/viewer/
```

Le serveur statique (`viewer/serve.mjs`) sert la racine du dépôt et expose
`GET /api/archetypes`, la liste des archétypes construite à partir des fichiers.

## Décision retenue (28 novembre 2026)

* **Client 3DCityDB** : on utilise le client web map officiel de la 3D City Database (basé sur Cesium), connecté à une 3D City Database v5 (PostgreSQL/PostGIS).
* Les modèles CityGML 3.0 / CityJSON 2.0 produits sont importés dans la 3DCityDB avec l'importeur officiel, puis servis par le client web.
* Fonctionnalités attendues : navigation 3D, recherche, et clic sur un objet pour afficher sa fiche sémantique (code TABULA, hauteur, fonction, ID-RNB, archétype d'origine quand le bâtiment est une instance de géométrie implicite).
