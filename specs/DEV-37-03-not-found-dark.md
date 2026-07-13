# Spec: Thème sombre de la page 404

**Status:** draft
**Linear:** DEV-37
**Owner:** Arnaud
**Last updated:** 2026-07-12

## Context
Sous-tâche 03 de DEV-37. La page 404 (`NotFoundPage.jsx`) lit déjà les couleurs via
`HF.*`, converties en `var(--c-*)` en sous-tâche 02 — elle s'affiche donc **déjà**
en sombre gratuitement quand `data-theme="dark"`. Il reste à y placer le
`<ThemeToggle/>` (comme sur les autres surfaces) et à vérifier le contraste.

## Data contracts
Aucun nouveau token. Réutilise `<ThemeToggle/>` de `src/theme/ThemeToggle.jsx` et
les tokens publics `var(--c-*)` de 02.

## User-visible behavior
### Toggle présent sur la 404
Le bouton de thème apparaît dans l'en-tête de la page 404 (à droite, l'en-tête est
déjà en `space-between`). Cliquer cycle light → dark → auto, comme ailleurs.

### Rendu sombre lisible
En `data-theme="dark"`, l'en-tête, le bloc 404 (eyebrow, titre, message, bouton
« Retour aux prévisions ») et le footer s'affichent en sombre, lisibles et
contrastés. En clair, rendu identique à l'actuel.

## Failure modes
- **Contraste insuffisant en dark** sur un élément (ex. bouton en `inkSoft`) : à
  corriger au gate Verify (jugement humain).

## Rollout
Big bang, commit unique sur `DEV-37`. Rollback = revert.

## Out of scope
- Admin (04), login (05).
- Toute modification des tokens (déjà livrés en 02).

## Open questions
_(aucune)_
