# Spec: Thème sombre de l'administration

**Status:** draft
**Linear:** DEV-37
**Owner:** Arnaud
**Last updated:** 2026-07-12

## Context
Sous-tâche 04 de DEV-37. On rend **l'administration** (`/admin`) themable en sombre
et on place le `<ThemeToggle/>` dans l'en-tête admin. L'admin a son propre système
de couleurs (`T` / `themeStyle` dans `src/admin/theme.js`, variables `--adm-*`
consommées par `src/admin/styles.css` et en inline via `T.*`).

## Data contracts
### Où sont définis les tokens `--adm-*`
Aujourd'hui `themeStyle` pose les `--adm-*` **en inline** sur le `<div>` racine de
l'admin — ce qui court-circuiterait un `:root[data-theme="dark"]`. On déplace donc
la définition des tokens dans **`src/admin/styles.css`** : `:root` (clair, valeurs
actuelles) et `:root[data-theme="dark"]` (sombre). `themeStyle` ne pose plus les
`--adm-*` en inline ; il ne garde que `background: var(--adm-bg)`,
`color: var(--adm-ink)`, `fontFamily`.

### `T` → références `var(--adm-*)`
Dans `src/admin/theme.js`, les clés **couleur** de `T` deviennent des `var(--adm-*)`
(les ~15 fichiers admin qui lisent `T.card` etc. restent inchangés). Les clés
**police** restent des chaînes littérales.

| clé `T` | variable | light | dark (proposé) |
|---------|----------|-------|----------------|
| `bg` | `--adm-bg` | `#f4efe4` | `#14110b` |
| `bgDeep` | `--adm-bg-deep` | `#ebe5d6` | `#1c1810` |
| `card` | `--adm-card` | `#fbf8f0` | `#201b12` |
| `cardAlt` | `--adm-card-alt` | `#f7f2e7` | `#262016` |
| `ink` | `--adm-ink` | `#1f1a13` | `#ece5d6` |
| `inkSoft` | `--adm-ink-soft` | `rgba(31,26,19,.62)` | `rgba(236,229,214,.64)` |
| `inkFaint` | `--adm-ink-faint` | `rgba(31,26,19,.38)` | `rgba(236,229,214,.40)` |
| `line` | `--adm-line` | `rgba(31,26,19,.14)` | `rgba(236,229,214,.16)` |
| `lineStrong` | `--adm-line-strong` | `rgba(31,26,19,.28)` | `rgba(236,229,214,.30)` |
| `accent` | `--adm-accent` | `#c34a2a` | `#e0693f` |
| `cool` | `--adm-cool` *(new)* | `#4b6d9c` | `#89a6cd` |
| `inputBg` | `--adm-input-bg` | `#ffffff` | `#17130c` |

`serif` / `mono` / `sans` restent des chaînes de police (indépendantes du thème).

### Icônes météo admin (SVG multicolore)
`src/admin/WeatherIcon.jsx` est une copie statique de l'icône météo publique.
`var()` ne fonctionne pas dans les attributs `fill=`/`stroke=` d'un SVG : on
applique donc la même approche que l'icône publique — deux palettes `LIGHT`/`DARK`
choisies via `useResolvedTheme()`. `LIGHT` = valeurs actuelles (identique). `DARK`
= reprendre les valeurs déjà validées dans `src/components/WeatherIcon.jsx`.

## User-visible behavior
### Toggle dans l'en-tête admin
Le bouton de thème apparaît dans l'en-tête de l'admin, avec les actions (à côté de
Sauvegarder / Déconnexion). Cliquer cycle light → dark → auto.

### Admin en sombre
En `data-theme="dark"`, toute l'admin s'affiche en sombre : en-tête, barre latérale
(DayPicker), éditeurs (jour, conseils, vigilance), champs de formulaire (input,
select, textarea, steppers, chips), boutons, icônes météo. Contraste lisible.

### Clair inchangé
En clair, rendu **identique** à l'actuel.

## Failure modes
- **Champs de formulaire peu lisibles en sombre** (`--adm-input-bg` trop proche du
  fond) : ajuster au gate Verify.
- **Flèche du `<select>`** : l'icône SVG inline de `styles.css` a une couleur figée
  (`#6b6660`) — acceptable sur fond sombre (gris moyen) ; à revoir si trop discret.
- **`data-theme` absent** : `:root` clair par défaut, admin lisible.

## Rollout
Big bang, commit unique sur `DEV-37`. Rollback = revert.

## Out of scope
- Page de login (05) — surface admin séparée, sous-tâche suivante.
- Partie publique / 404 (déjà livrées).

## Open questions
_(valeurs dark validées à l'œil au gate Verify)_
