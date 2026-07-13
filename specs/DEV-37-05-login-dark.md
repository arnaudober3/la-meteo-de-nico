# Spec: Thème sombre de la page de login

**Status:** draft
**Linear:** DEV-37
**Owner:** Arnaud
**Last updated:** 2026-07-12

## Context
Sous-tâche 05 de DEV-37. La page de connexion (`/admin/login`) partage le système
de couleurs admin : `LoginPage.jsx` applique `themeStyle` (var-based depuis 04) et
`LoginPage.css` consomme déjà `var(--adm-*)`. Elle hérite donc du thème sombre
livré en 04 sans nouveaux tokens. Il reste à y placer le `<ThemeToggle/>`.

## Data contracts
Aucun nouveau token. Réutilise `themeStyle` / `var(--adm-*)` (04) et
`<ThemeToggle/>` (02). Le toggle est épinglé en haut à droite via
`.adm-login-toggle` (position absolue), cohérent avec l'en-tête public.

## User-visible behavior
### Toggle sur la page de login
Bouton de thème épinglé en haut à droite. Cliquer cycle light → dark → auto.

### Login en sombre
En `data-theme="dark"`, la carte, les champs (identifiant, mot de passe), le
bouton « Se connecter » et l'éventuelle bannière d'erreur s'affichent en sombre,
lisibles. En clair, rendu identique à l'actuel.

## Failure modes
- **Ombre de la carte** : `box-shadow` en rgba d'encre sombre — invisible sur fond
  sombre (pas d'ombre perceptible), acceptable pour une carte dark.
- **`data-theme` absent** : `:root` clair par défaut.

## Rollout
Big bang, commit unique sur `DEV-37`. Rollback = revert.

## Out of scope
- Admin / public / 404 (déjà livrés).

## Open questions
_(aucune)_
