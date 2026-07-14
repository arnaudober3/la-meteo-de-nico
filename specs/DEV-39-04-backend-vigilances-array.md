# Spec: Backend — persister le tableau de vigilances (table enfant)

**Status:** draft
**Linear:** DEV-49 (sous-tâche de DEV-39)
**Owner:** Arnaud
**Last updated:** 2026-07-14

## Context
DEV-39-01 a fait passer le modèle client de `vigilance` (objet unique) à
`vigilances` (tableau), et 02/03 ont câblé l'affichage public et l'éditeur admin.
Mais le contrat s'arrête au client : l'API (`functions/api/forecast.js`) et le
schéma (`migrations/0004_add_vigilance.sql`) sont restés mono-vigilance. Résultat :
à la sauvegarde, `onRequestPut` lit `body.vigilance` (désormais absent) et écrit
`level: 'none'` ; `onRequestGet` renvoie un objet `vigilance` unique. Toute
vigilance créée est donc perdue au round-trip serveur. Cette sous-tâche persiste
le tableau via une **table enfant** `forecast_vigilances`, sur le modèle exact de
`forecast_days`.

## Data contracts
- Nouvelle table `forecast_vigilances` (migration `0005`), calquée sur
  `forecast_days` :
  - `forecast_id INTEGER NOT NULL REFERENCES forecasts(id) ON DELETE CASCADE`
  - `position INTEGER NOT NULL` (ordre d'insertion, cf. 03)
  - `level TEXT NOT NULL`, `pheno TEXT NOT NULL`,
    `start TEXT NOT NULL DEFAULT ''`, `end TEXT NOT NULL DEFAULT ''`
  - `PRIMARY KEY (forecast_id, position)`
- Backfill dans la même migration : insérer la vigilance existante de
  `forecasts` (id=1) en position 0 **si** `vig_level != 'none'`. Un `'none'`
  actuel devient un tableau vide (aucune vigilance) — cohérent avec la sémantique
  de 03 (« aucune » = pas de ligne).
- Les colonnes `vig_*` de `forecasts` sont **conservées mais dépréciées** (plus
  lues, plus écrites). Leur suppression (DROP COLUMN) est hors périmètre — nettoyage
  ultérieur ; big bang non nécessaire ici.
- `onRequestGet` renvoie `vigilances: Vig[]` (remplace `vigilance`), lues depuis
  `forecast_vigilances WHERE forecast_id = 1 ORDER BY position`.
  `Vig = { level, pheno, start, end }`.
- `onRequestPut` : dans le même `env.DB.batch(...)` que les jours (atomique),
  `DELETE FROM forecast_vigilances WHERE forecast_id = 1` puis un `INSERT` par
  entrée de `body.vigilances`, `position = i`. Retire l'écriture des `vig_*` de
  l'upsert `forecasts`.
- `validate(body)` : remplace la validation de `body.vigilance` par
  `body.vigilances` :
  - absent/`null` → toléré (traité comme `[]`) ;
  - sinon doit être un tableau ; chaque entrée : `level ∈ {jaune,orange,rouge}`
    (plus de `none` par ligne), `pheno ∈ PHENOS`, `start`/`end` chaînes.
- Compat client : `App.jsx` (public) et `AdminProvider` (admin) passent par
  `normalizeVigilances`, qui accepte déjà l'ancien objet **et** le nouveau
  tableau. Le passage de l'API à `vigilances` est donc transparent côté client.

## User-visible behavior
- Créer une ou plusieurs vigilances dans l'admin, enregistrer, recharger :
  elles réapparaissent (aujourd'hui elles disparaissent). C'est le bug corrigé.
- Aucune vigilance → tableau vide persisté, rien affiché (public comme admin).
- Les autres champs (ville, région, conseils, jours) inchangés.

## Failure modes
- `body.vigilances` absent (vieux client) → `[]`, aucune insertion, pas d'erreur.
- Entrée invalide (level/pheno hors ensemble) → `validate` renvoie 400, rien n'est
  écrit (batch non exécuté).
- Base sans la migration 0005 → `onRequestGet`/`Put` échouent sur table absente ;
  la migration doit être appliquée au déploiement (voir Rollout).
- Backfill : `forecasts` inexistant (base vierge) → aucune ligne backfillée, OK.

## Rollout
Big bang, aligné sur le reste de DEV-39. Ordre : appliquer la migration `0005`
puis déployer le code `forecast.js`. La migration est idempotente sur le backfill
(insert conditionnel en position 0) mais **non ré-exécutable** (CREATE TABLE) —
usuel pour ce repo.

## Out of scope
- Suppression des colonnes `vig_*` (nettoyage ultérieur).
- Tri par priorité côté serveur (le tri reste à l'affichage public, cf. 02).
- Contrainte d'unicité phéno/niveau, réordonnancement manuel.
- Changement de palette / nouveaux niveaux ou phénomènes.

## Open questions
Aucune. (Décision : table enfant plutôt que colonne JSON, pour rester sur le
patron `forecast_days` déjà en place.)
