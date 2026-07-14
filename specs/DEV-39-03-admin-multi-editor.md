# Spec: Admin — éditer plusieurs vigilances

**Status:** draft
**Linear:** DEV-39
**Owner:** Arnaud
**Last updated:** 2026-07-14

## Context
Suite de DEV-39-01 (contrat `forecast.vigilances`). La section admin ne permet
d'éditer qu'une seule vigilance (`state.vigilance`). Cette sous-tâche permet
d'ajouter, éditer et supprimer **plusieurs** vigilances, chacune avec son niveau,
son phénomène et sa fenêtre horaire.

## Data contracts
- `VigilanceEditor` lit `state.vigilances` (tableau, cf. 01) via `useAdmin()` et
  écrit avec `patch({ vigilances })`.
- `Vig = { level:'jaune'|'orange'|'rouge', pheno, start, end }`. Une ligne = un
  `Vig`. Liste vide = aucune vigilance (la notion de niveau `none` par ligne
  disparaît — on supprime la ligne pour « aucune »).
- Ajout : `patch({ vigilances: [...state.vigilances, { ...EMPTY_VIG }] })`.
- Édition d'une ligne i : remplace l'entrée i (immuable, pas de mutation).
- Suppression d'une ligne i : `vigilances` sans l'entrée i.
- `EMPTY_VIG` importé de `../../vigilance`.

## User-visible behavior
### Liste vide
Un état vide (« Aucune vigilance ») + bouton « Ajouter une vigilance ».

### Une ou plusieurs lignes
Chaque ligne présente :
- le niveau via des chips **jaune / orange / rouge** (plus de chip « Aucune ») ;
- le phénomène via les chips existantes (toujours actives, plus de désactivation) ;
- la fenêtre horaire (début → fin, mêmes champs qu'aujourd'hui) ;
- un bouton de suppression de la ligne.
Un bouton « Ajouter une vigilance » sous la liste ajoute une ligne `EMPTY_VIG`.
L'ordre d'affichage dans l'éditeur suit l'ordre du tableau (ordre d'insertion) ;
le tri par priorité est appliqué à l'affichage public (sous-tâche 02), pas ici.

## Failure modes
- `state.vigilances` vide → état vide, pas d'erreur ; le bouton d'ajout reste.
- Champs horaires laissés vides → autorisés (comme aujourd'hui, pas d'horaire affiché).
- Suppression de la dernière ligne → retour à l'état vide.
- Aucune contrainte d'unicité de phénomène/niveau entre lignes (hors périmètre).

## Rollout
Big bang, pas de flag. Cohérent avec le contrat de 01 déjà en place sur la branche.

## Out of scope
- Rendu public (sous-tâche 02).
- Tri/reordonnancement manuel des lignes, fusion, validation d'unicité.
- Changement de palette / nouveaux niveaux ou phénomènes.

## Open questions
Aucune.
