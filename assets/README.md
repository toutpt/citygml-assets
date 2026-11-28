# assets/

Deux collections d'assets, alignées sur la dernière version du standard **OGC CityGML 3.0** :

* **`typology/`** : archétypes 3D de la typologie résidentielle française **TABULA/EPISCOPE** (suivi dans `checklist_typologie_fr.md`), modélisés en CityGML 3.0 LOD2 avec `ImplicitGeometry` (géométrie d'archétype + matrice d'instanciation) et le code TABULA en attribut sémantique. Exportés aussi en **CityJSON 2.0**. Le générateur paramétrique `typology/scripts/generate_archetype.mjs` produit les archétypes (les 36 classes TABULA — 4 types × 9 périodes — dans `typology/archetypes/`, voir `typology/README.md`) à partir d'un type TABULA, d'une période et de dimensions (empreinte, hauteurs, type de toit) ; `typology/template_archetype.gml` / `.cityjson` documente le modèle d'archétype.
* **`citygml/`** : pointeurs vers les schémas officiels CityGML 3.0 / CityJSON 2.0 et jeux d'exemples pour valider les outils.

## Schémas XSD (décision du 28 novembre 2026)

Les schémas XSD officiels de CityGML 3.0 ne sont **pas embarqués** dans ce dépôt : on référence le dépôt officiel (opengeospatial, licence Apache 2.0) et on télécharge les schémas à la volée pour valider les fichiers produits. Pour valider un fichier CityGML/GML, lancer `npm run validate:gml` (script `citygml/validate_gml.mjs`, Node.js épinglé par `.tool-versions` via asdf) : si le cache est absent, le script exécute automatiquement `npm run fetch:schemas` (`citygml/fetch_schemas.mjs`), qui télécharge les XSD officiels dans `citygml/schemas/` (cache non versionné, voir `.gitignore`), puis il valide chaque fichier `.gml` trouvé sous `assets/` et `cities/` (hors `node_modules`, `data/raw`, `data/tmp` et le cache `schemas/`) contre le `CityGML.xsd` mis en cache, en appelant aussi les schémas distants référencés (GML 3.2.1, ISO 19139, xlink). Des chemins ou globs peuvent être passés en argument pour ne valider qu'une sélection. Code de sortie : 0 si tout est valide, 1 sinon. Un exemple minimal mais valide est fourni dans `citygml/examples/sample_building.gml`. Une copie des schémas pourra être embarquée plus tard si la validation hors ligne devient nécessaire.

Formats cibles : CityGML 3.0/GML (échange canonique) et CityJSON 2.0 (import dans la 3DCityDB et le web).
