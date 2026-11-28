# assets/

Deux collections d'assets, alignées sur la dernière version du standard **OGC CityGML 3.0** :

* **`typology/`** : archétypes 3D de la typologie résidentielle française **TABULA/EPISCOPE** (suivi dans `checklist_typologie_fr.md`), modélisés en CityGML 3.0 LOD2 avec `ImplicitGeometry` (géométrie d'archétype + matrice d'instanciation) et le code TABULA en attribut sémantique. Exportés aussi en **CityJSON 2.0**.
* **`citygml/`** : pointeurs vers les schémas officiels CityGML 3.0 / CityJSON 2.0 et jeux d'exemples pour valider les outils.

## Schémas XSD (décision du 28 novembre 2026)

Les schémas XSD officiels de CityGML 3.0 ne sont **pas embarqués** dans ce dépôt : on référence le dépôt officiel (opengeospatial, licence Apache 2.0) et on télécharge les schémas à la volée pour valider les fichiers produits. Pour valider un fichier CityGML/GML, lancer d'abord `npm run fetch:schemas` (script `citygml/fetch_schemas.mjs`, Node.js épinglé par `.tool-versions` via asdf), qui télécharge les XSD officiels dans `citygml/schemas/` (cache non versionné, voir `.gitignore`). Une copie pourra être embarquée plus tard si la validation hors ligne devient nécessaire.

Formats cibles : CityGML 3.0/GML (échange canonique) et CityJSON 2.0 (import dans la 3DCityDB et le web).
