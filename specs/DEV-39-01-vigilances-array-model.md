# Spec: Modèle — vigilance unique → tableau `vigilances`

**Status:** draft
**Linear:** DEV-39
**Owner:** Arnaud
**Last updated:** 2026-07-14

## Context
DEV-39 veut afficher plusieurs vigilances en même temps (empilées par priorité) et
les éditer dans l'admin. Aujourd'hui la prévision ne porte qu'une seule vigilance
(`forecast.vigilance`, objet unique avec sentinelle `level: 'none'`). Cette
sous-tâche pose le contrat de données commun aux deux couches (affichage `02`,
admin `03`) : `forecast.vigilances`, un tableau. Elle ne change aucune UI —
`Hero` et `VigilanceEditor` sont mis à jour dans `02`/`03`.

## Data contracts
Forme canonique :

```
Vig = { level: 'jaune' | 'orange' | 'rouge', pheno: PhenoKey, start: string, end: string }
forecast.vigilances: Vig[]        // tableau vide = aucune vigilance
```

- Le tableau ne contient **jamais** de `level: 'none'` — l'absence d'entrée
  remplace la sentinelle. `PhenoKey ∈ PHENO_KEYS` (orages, vent, pluie, neige,
  canicule, froid). `start`/`end` = chaînes libres (ex. `"14:00"`), vides autorisées.
- `vigilance.js` exporte :
  - `sortVigilances(list)` → nouvelle liste triée par `LEVEL_META[level].n`
    **décroissant** (rouge=3 → orange=2 → jaune=1), **stable** à niveau égal
    (l'ordre d'insertion est préservé). N'altère pas l'entrée.
  - `EMPTY_VIG = { level: 'jaune', pheno: 'orages', start: '', end: '' }` — gabarit
    d'une ligne neuve (utilisé par `03`).
- `EMPTY_VIGILANCE` (objet unique) est **supprimé** de `AdminProvider`.
- Normalisation (`AdminProvider`) — une seule fonction `normalizeVigilances(forecast)` :
  - si `forecast.vigilances` est un tableau → le garder, en filtrant toute entrée
    `level === 'none'` ou falsy (défense) ;
  - sinon si `forecast.vigilance` (ancien objet) existe et `level !== 'none'` →
    `[{ level, pheno, start, end }]` ;
  - sinon → `[]`.
  Appliquée dans `withIds` (chargement) ; `emptyForecast` initialise `vigilances: []`.
- `publish.js` sérialise le payload entier tel quel → `vigilances` passe sans
  changement (aucune modif requise dans publish.js).

## User-visible behavior
Aucun changement visible dans cette sous-tâche. Critère observable : une prévision
existante (ancien format `vigilance`) se charge sans erreur et expose désormais
`state.vigilances` correct ; une prévision vide démarre avec `vigilances: []`.

## Failure modes
- **Ancien format en base** (`vigilance` objet, `level:'none'`) → `vigilances: []`.
- **Ancien format actif** (`vigilance` objet, `level:'orange'`) → `[{orange…}]`.
- **Nouveau format déjà présent** (`vigilances` tableau) → conservé, entrées
  `level:'none'`/falsy filtrées.
- **Champ absent** (`forecast` sans ni `vigilance` ni `vigilances`) → `[]`.
- `sortVigilances([])` → `[]` ; entrées de niveau égal gardent leur ordre.

## Rollout
Big bang, pas de flag. Rétro-compat assurée par `normalizeVigilances` au
chargement — les prévisions déjà publiées sont migrées à la volée côté client, le
JSON en base est réécrit à la prochaine sauvegarde admin.

## Out of scope
- Rendu `Hero` (sous-tâche `02`) et éditeur admin (sous-tâche `03`).
- Toute migration SQL/serveur : la prévision est un blob JSON normalisé côté client.
- Nouveaux niveaux ou phénomènes ; changement de palette/thème.

## Open questions
- (résolue au gate) Renommage `forecast.vigilance` → `vigilances` avec migration à
  la volée : approuvé par Arnaud.
