# Résultat du spike — Archétype TABULA en CityGML 3.0 LOD2 avec ImplicitGeometry

**holds: oui**

## Hypothèse testée

Un fichier CityGML 3.0 minimal représentant un archétype de maison individuelle (SFH, avant 1948) en LOD2 avec `ImplicitGeometry` :

1. **valide contre les XSD officiels** téléchargés dans `assets/citygml/schemas/` (schéma `CityGML.xsd`) ;
2. **peut être instancié deux fois via deux matrices de transformation différentes** dans le même fichier ;
3. **peut être converti en CityJSON 2.0 valide** (vérification par schéma JSON officiel).

## Fichiers du spike

- `assets/typology/poc/sfh_avant1948_archetype.gml` — CityGML 3.0, 2 `bldg:Building` partageant une seule géométrie prototype (`gml:Solid gml:id="proto-solid-sfh"`, maison à toit deux pans 8 m × 6 m, hauteur faîtage 5 m, coordonnées locales centrées sur l'origine) via `lod2ImplicitRepresentation` → `core:ImplicitGeometry` :
  - instance 1 : matrice identité + translation `(2400000, 6700000, 0)`, géométrie prototype inline ;
  - instance 2 : matrice rotation 90° autour de Z + translation `(2400020, 6700000, 0)`, géométrie prototype réutilisée par `xlink:href="#proto-solid-sfh"`.
- `assets/typology/poc/sfh_avant1948_archetype.cityjson` — export CityJSON 2.0 : 2 objets `Building` avec géométrie `Solid` LOD2 explicite (équivalent CityJSON de l'ImplicitGeometry, CityJSON 2.0 ne supportant pas la géométrie implicite sur les `Building`), sémantiques de surfaces (RoofSurface/WallSurface/GroundSurface), attributs TABULA, CRS EPSG:2154.

## Commandes de validation exécutées et résultats

1. **Validation XSD CityGML 3.0** (xmllint-wasm + XSD officiels en cache local) :
   ```
   $ node assets/citygml/validate_gml.mjs assets/typology/poc/sfh_avant1948_archetype.gml
   VALID   assets/typology/poc/sfh_avant1948_archetype.gml
   1/1 file(s) valid against CityGML.xsd
   ```
2. **Double instanciation** : le fichier contient 2 `core:ImplicitGeometry` avec deux `transformationMatrix` 4×4 distinctes (16 doubles, row-major) ; la géométrie prototype n'est stockée qu'une fois et référencée par `xlink:href` pour la seconde instance.
3. **Validation CityJSON 2.0** contre le schéma JSON officiel `cityjson.schema.json` v2.0.2 (https://github.com/cityjson/CityJSON, avec ajv 8) :
   ```
   $ node validate.mjs assets/typology/poc/sfh_avant1948_archetype.cityjson
   VALID CityJSON 2.0 (official cityjson.schema.json): assets/typology/poc/sfh_avant1948_archetype.cityjson
   ```
4. **Vérification des coordonnées transformées** : instance 1 translate en (2400000, 6700000), empreinte x∈[2399996, 2400004] × y∈[6699997, 6700003] ; instance 2 après rotation 90° + translation en (2400020, 6700000), empreinte x∈[2400017, 2400023] × y∈[6699996, 6700004] — deux positions distinctes et conformes aux matrices.

## Conclusion

**holds: oui** — les trois points de l'hypothèse sont validés : un archétype TABULA SFH avant 1948 modélisé en CityGML 3.0 LOD2 avec `ImplicitGeometry` (géométrie prototype unique réutilisée par matrice de transformation, instanciée deux fois dans le même fichier) valide contre les XSD officiels CityGML 3.0, et exportable en CityJSON 2.0 valide contre le schéma JSON officiel (géométrie explicite par instance, sémantiques de surfaces conservées).
