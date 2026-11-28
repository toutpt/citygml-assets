# Documentation du projet — cycle AISDLC

Ce dépôt suit le cycle de développement piloté par l'IA (AISDLC) :

```
Brainstorm (PRD + Spec, prototypes optionnels) → POC (optionnel) → Code → QA → Docs
```

| # | Phase | Question | Artefact | Dossier |
|---|---|---|---|---|
| 1 | PRD | Que doit faire le produit, et pourquoi ? | PRD | `docs/prd/` |
| 2 | Spécification technique | Comment le construit-on ? | Spec (tâches atomiques) | `docs/spec/` |
| 1-2 | Prototype (optionnel) | L'expérience convient-elle ? | prototypes HTML mockés | `docs/prototypes/` |
| 3a | POC (optionnel) | L'hypothèse la plus risquée est-elle valide ? | POC reviewé | branche dédiée |
| 3b | Code | Livrer le code | branche + PR | — |
| 4 | QA | Atteint-on l'intention ? | release/PR vérifiée ou tickets QA | — |
| 5 | Docs | Les docs sont-elles à jour ? | guides + changelog | `docs/` + `CHANGELOG.md` |

Principes : un artefact concret et reviewable à chaque phase, revue humaine à chaque porte, tâches atomiques. Les phases sont lancées explicitement via les skills correspondants (`brainstorm`, `prototype`, `feat-poc`, `feat`, `to-qa`, `docs-sync`).
