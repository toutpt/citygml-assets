# viewer/

Visualiseur web 3D de la collection `assets/` et des villes produites (`cities/`).

Cible :

- charger les modèles **CityJSON 2.0** (et CityGML 3.0 via conversion) ;
- navigation 3D (orbite, zoom, recherche) ;
- **clic sur un objet → fiche sémantique** : code typologie TABULA, hauteur, fonction, ID-RNB, lien vers l'archétype d'origine quand le bâtiment est une instance de géométrie implicite.

Le choix de la stack (three.js + loader CityJSON, CesiumJS, client 3DCityDB…) est tranché en phase 2 (`docs/spec/`).
