# AGENTS.md : règles du dépôt

Ce fichier est de la documentation, il est donc rédigé en français. Il s'applique à tout le dépôt.

## Langues

* Toute documentation est rédigée en français : README, fichiers du dossier `docs/`, PRD, spécifications, guides.
* Tout code est écrit en anglais : noms de fichiers de code, identifiants, variables, fonctions, commentaires de code, messages de commit.

## Aucun tiret

* Le caractère tiret ne doit apparaître dans aucun fichier écrit ou modifié dans ce dépôt.
* Les listes Markdown utilisent `*` comme puce, jamais le tiret.
* Les nouveaux noms de fichiers et de dossiers utilisent uniquement des lettres, des chiffres et des underscores, par exemple `prd001_typologie_citygml.md`.
* Exception : les noms propres qui contiennent un tiret le conservent, par exemple Corcoué-sur-Logne ou Saint-Jean-de-Corcoué.
* Les fichiers existants qui contiennent des tirets sont remis en conformité au moment où on les modifie.

## Taille des fichiers

* Aucun fichier ne doit atteindre 200 lignes de code (LOC) ou plus.
* Si un fichier approche cette limite, le découper en plusieurs fichiers plus petits.

## Simplicité

* Garder les choses simples, ne pas suringennier.
* Pas de couche d'abstraction inutile, pas de fonctionnalité non demandée.
* Toujours préférer la solution la plus directe et la plus lisible.
