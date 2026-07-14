# Spec: Bannière de mise à jour (UpdateBanner)

**Status:** draft
**Linear:** DEV-47
**Owner:** arnaudober
**Last updated:** 2026-07-14

## Context
DEV-47 introduit un service worker PWA en mode `prompt` : quand une nouvelle
version est déployée, l'utilisateur doit être invité à recharger. Ce subtask
(02) livre uniquement la brique présentielle — une bannière non bloquante qui
affiche le message et déclenche le rechargement. Elle ignore tout du service
worker ; le câblage au signal `needRefresh` est le rôle du subtask 03.

## Data contracts
Composant présentiel `UpdateBanner`, props uniquement, aucun état interne :

```
UpdateBanner({
  show: boolean,              // affiche la bannière quand true, ne rend rien sinon
  onReload: () => void,       // appelé au clic sur « Recharger »
  onDismiss?: () => void,     // optionnel : appelé au clic sur la croix / « Plus tard »
})
```

- `show=false` → rend `null`.
- `onReload` est requis ; `onDismiss` est optionnel. Le contrôle de fermeture
  n'est rendu que si `onDismiss` est fourni.
- Aucune connaissance du service worker, aucun accès à `virtual:pwa-register`.

## User-visible behavior

### Masquée par défaut
Tant que `show` est false, rien n'est rendu (pas de DOM).

### Bannière visible
Quand `show` est true : bannière fixe en bas de l'écran (position: fixed,
non bloquante — n'intercepte pas le reste de la page), au-dessus du contenu.
Elle contient :
- le texte « Une nouvelle version est disponible. »
- un bouton d'action primaire « Recharger » qui appelle `onReload` au clic.
- si `onDismiss` fourni : une croix (aria-label « Plus tard ») qui appelle
  `onDismiss` au clic.

Les couleurs lisent les tokens `--c-*` (via le helper `HF`) pour rester
cohérentes avec le thème clair/sombre, comme les autres composants.

## Failure modes
- `onReload` absent : contrat React (prop requise) ; comportement non défini,
  hors périmètre de test. `onDismiss` absent : la croix n'est simplement pas
  rendue (pas de crash).
- Composant sans état : aucun risque de désynchronisation ; le parent pilote
  `show`.

## Rollout
Livré derrière le câblage du subtask 03 (la bannière n'est montée nulle part
tant que 03 n'est pas fait). Pas de flag dédié. Rollback = retirer le montage.

## Out of scope
- Enregistrement / détection du service worker (subtask 01).
- Câblage `needRefresh` → `show` et `updateServiceWorker` → `onReload` (subtask 03).
- Persistance du « Plus tard » (re-proposer plus tard) — non demandé.
- Fichier CSS dédié : le projet style ses composants en inline via `HF`.

## Open questions
Aucune.
