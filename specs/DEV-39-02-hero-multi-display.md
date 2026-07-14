# Spec: Affichage — empiler les vigilances par priorité dans le Hero

**Status:** draft
**Linear:** DEV-39
**Owner:** Arnaud
**Last updated:** 2026-07-14

## Context
Suite de DEV-39-01 (contrat `forecast.vigilances`). La carte du jour (`Hero`)
n'affiche aujourd'hui qu'une seule vigilance. Cette sous-tâche affiche **toutes**
les vigilances, empilées, triées par priorité (rouge → orange → jaune), en haut
de la carte. Elle couvre aussi le chemin public (`App.jsx`) : les prévisions déjà
publiées à l'ancien format doivent être migrées à la volée au chargement, sinon
une vigilance active disparaîtrait de la page publique tant que l'admin n'a pas
ré-enregistré.

## Data contracts
- `Hero` reçoit une prop `vigilances: Vig[]` (remplace l'ancienne prop
  `vigilance`). `Vig = { level:'jaune'|'orange'|'rouge', pheno, start, end }`.
- `normalizeVigilances(forecast)` est **déplacée** de `AdminProvider.jsx` vers le
  module partagé `vigilance.js` (vocabulaire commun aux deux chemins). Signature et
  comportement inchangés. `AdminProvider.jsx` l'importe désormais depuis
  `'../vigilance'` (supprime aussi un warning react-refresh de 01).
- `App.jsx` (page publique) passe `vigilances={normalizeVigilances(forecast)}` à
  `Hero` — la normalisation gère l'ancien objet `vigilance` comme le nouveau
  tableau. Quand `forecast` est nul (chargement), `Hero` n'est pas rendu.
- `Hero` trie avec `sortVigilances(vigilances)` avant rendu (ne suppose pas l'ordre).

## User-visible behavior
### Aucune vigilance
Tableau vide (ou jour sans prévision) → aucune bannière, comme aujourd'hui.

### Une vigilance
Rendu identique à l'actuel : une bannière (glyph phéno + « Vigilance <niveau> ·
<PHENO> » + fenêtre horaire optionnelle), barre d'accent verticale à gauche de la
couleur du niveau.

### Plusieurs vigilances
Une bannière par vigilance, **empilées verticalement** avec un espacement, dans
l'ordre rouge → orange → jaune (puis ordre d'insertion à niveau égal). La barre
d'accent verticale à gauche prend la couleur de la vigilance de **plus haute
priorité** (la première après tri). Chaque bannière garde son style/couleur propre.

## Failure modes
- `vigilances` absent/`undefined` (ancien code appelant) → traité comme `[]`
  (aucune bannière), pas d'exception.
- Entrée sans `pheno` valide → `PHENO_META[pheno]` indéfini : conserver le garde
  existant (ne pas planter ; la donnée vient du contrat validé en amont).
- Jour vide (`!day.cond`) → aucune bannière quel que soit `vigilances`.

## Rollout
Big bang. La page publique migre l'ancien format au chargement via
`normalizeVigilances`, donc aucune perte d'affichage avant la prochaine
sauvegarde admin.

## Out of scope
- Édition admin de plusieurs vigilances (sous-tâche 03).
- Nouveau style de bannière / animation ; changement de palette.
- Regroupement/fusion de vigilances de même phénomène.

## Open questions
Aucune.
