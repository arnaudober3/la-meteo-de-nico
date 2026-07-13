# Spec: Moteur de thème (contexte + no-flash)

**Status:** draft
**Linear:** DEV-37
**Owner:** Arnaud
**Last updated:** 2026-07-12

## Context
DEV-37 introduit un dark theme sur toutes les surfaces (public, 404, login, admin).
Cette sous-tâche (01) pose le **mécanisme** commun sur lequel les surfaces suivantes
s'appuient : un état de thème `light`/`dark`/`auto` qui pilote un attribut
`data-theme` sur `<html>`, persisté et sans flash au chargement. Aucune surface ne
change visuellement dans cette sous-tâche — c'est le seam, pas encore la peinture.

## Data contracts
- **Mode de thème** : `'light' | 'dark' | 'auto'`. `light` = off, `dark` = on,
  `auto` = suit l'OS. Défaut `'auto'`.
- **Thème résolu** : `'light' | 'dark'`. Dérivé du mode : si `auto`, résolu via
  `matchMedia('(prefers-color-scheme: dark)').matches`.
- **Persistance** : `localStorage['theme']` contient la string du *mode*
  (`'light'|'dark'|'auto'`). Absence de clé ⇒ `'auto'`. Valeur illisible/inconnue
  ⇒ traitée comme `'auto'`.
- **Attribut DOM** : `document.documentElement.dataset.theme` = le *thème résolu*
  (`'light'|'dark'`), jamais `'auto'`. C'est ce que les tokens CSS lisent
  (`:root[data-theme="dark"]`).
- **API du contexte** (`ThemeProvider` / `useTheme()`) :
  `{ mode: 'light'|'dark'|'auto', resolved: 'light'|'dark', setMode(m), cycle() }`.
  `cycle()` avance `light → dark → auto → light`.

## User-visible behavior
### Aucun changement visuel
La page publique, 404, login et admin s'affichent exactement comme avant (thème
clair). Le mécanisme est présent mais inerte tant que les tokens dark ne sont pas
définis (sous-tâches 02+).

### Persistance du choix
Le mode écrit dans `localStorage` est relu au prochain chargement. Un mode `dark`
ou `light` explicite l'emporte sur la préférence OS ; `auto` suit l'OS.

### Pas de flash au chargement (FOUC)
Le bon `data-theme` est posé sur `<html>` **avant le premier paint** par un script
inline dans le `<head>`, donc pas de flash clair→sombre.

### Suivi live de l'OS en mode auto
En mode `auto`, si l'OS bascule dark/light pendant que la page est ouverte, le
thème résolu suit (listener `matchMedia`).

## Failure modes
- **`localStorage` indisponible** (mode privé strict, quota) : lecture/écriture
  entourées de try/catch ; en cas d'échec on retombe sur `'auto'` sans throw.
- **Valeur `localStorage` corrompue** (ex. `"blue"`) : traitée comme `'auto'`.
- **`matchMedia` absent** (environnement de test/SSR) : garde ; résolu = `'light'`
  par défaut, pas de throw.
- **JS désactivé** : le script no-flash ne s'exécute pas ; la page reste en thème
  clair par défaut (comportement actuel). Acceptable.

## Rollout
Big bang, pas de flag. Sous-tâche fondation : mergée avec les surfaces via les
commits suivants de DEV-37. Rollback = revert du commit ; comme rien ne change
visuellement, le risque est nul.

## Out of scope
- Toute définition de token dark ou changement de couleur (sous-tâche 02+).
- Le composant `<ThemeToggle/>` (sous-tâche 02).
- La conversion de `HF`/`T` vers des variables CSS (02 pour le public, 04 pour l'admin).

## Open questions
_(aucune — défaut `auto` et ordre du cycle validés au gate split)_
