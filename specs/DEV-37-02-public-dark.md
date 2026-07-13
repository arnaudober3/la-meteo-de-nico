# Spec: Thème sombre du site public + toggle

**Status:** draft
**Linear:** DEV-37
**Owner:** Arnaud
**Last updated:** 2026-07-12

## Context
Sous-tâche 02 de DEV-37. Sur la fondation posée en 01 (`data-theme` sur `<html>`),
on rend **la partie publique** themable et on livre le composant `<ThemeToggle/>`,
placé dans l'en-tête public. C'est la première surface peinte en sombre.

## Data contracts
### Conversion des couleurs en variables CSS
`src/theme.js` : `HF` et `WEATHER_TINT` ne portent plus de hex en dur mais des
références `var(--c-*)`. Les composants qui lisent `HF.ink` etc. (App, Hero,
RangeList, Advice, PhenoGlyph…) restent **inchangés** — la valeur qu'ils lisent est
désormais `"var(--c-ink)"`.

Mapping (nom `HF`/`WEATHER_TINT` → variable) :
`paper→--c-paper`, `paperDeep→--c-paper-deep`, `card→--c-card`, `ink→--c-ink`,
`inkSoft→--c-ink-soft`, `inkFaint→--c-ink-faint`, `hairline→--c-hairline`,
`warm→--c-warm`, `cool→--c-cool` ; tints : `--c-tint-<type>` pour les 11 types.

`tempColor(t)` reste **inchangé** (couleur data-driven fonction de la température).

### Définition des tokens dans `src/index.css`
`:root` = valeurs claires (identiques à l'actuel). `:root[data-theme="dark"]` =
valeurs sombres. Le `body` (background + gradients + color) lit ces variables.

Palette proposée (claire = actuelle / sombre = proposée, à valider à l'œil) :

| token | light | dark (proposé) |
|-------|-------|----------------|
| `--c-paper` | `#f4efe4` | `#14110b` |
| `--c-paper-deep` | `#ebe5d6` | `#1c1810` |
| `--c-card` | `#fbf8f0` | `#201b12` |
| `--c-ink` | `#1f1a13` | `#ece5d6` |
| `--c-ink-soft` | `rgba(31,26,19,.62)` | `rgba(236,229,214,.64)` |
| `--c-ink-faint` | `rgba(31,26,19,.38)` | `rgba(236,229,214,.40)` |
| `--c-hairline` | `rgba(31,26,19,.14)` | `rgba(236,229,214,.16)` |
| `--c-warm` | `#c34a2a` | `#e0693f` |
| `--c-cool` | `#4b6d9c` | `#89a6cd` |

`WEATHER_TINT` (fonds pastel clairs) → versions sombres désaturées/assombries
(bleus/gris/ambre profonds), lisibles derrière l'encre claire. Valeurs exactes à
proposer par l'implémenteur en respectant la teinte de chaque type et validées à
l'œil au gate Verify.

### API `ThemeToggle`
`src/theme/ThemeToggle.jsx` : un bouton icône unique lisant `useTheme()`. Au clic,
appelle `cycle()` (`light → dark → auto`). Affiche une icône par mode (soleil =
light, lune = dark, demi/auto = auto) avec `aria-label` explicite (« Thème : … »).
Réutilisable sur toutes les surfaces (404, admin, login le réutiliseront).

## User-visible behavior
### Bascule de thème depuis l'en-tête
Un bouton icône dans l'en-tête public. Cliquer cycle light → dark → auto ; l'icône
et l'`aria-label` reflètent le mode courant. Le choix persiste (via 01).

### Rendu sombre de la page publique
En `data-theme="dark"`, tout le site public (en-tête, Hero, RangeList, Advice,
footer) s'affiche en sombre : fond profond, encre claire, hairlines discrètes,
accents warm/cool ajustés, tints météo assombries. Les animations (reveal, drift)
restent inchangées.

### Rendu clair inchangé
En clair, le rendu est **pixel-identique** à l'actuel (mêmes valeurs).

## Failure modes
- **`data-theme` absent** (JS off / échec du script no-flash) : `:root` par défaut
  = clair ; le site reste lisible.
- **Nouveau type météo sans token de tint** : fallback sur `--c-card` ou une tint
  neutre, jamais de couleur manquante.
- **Contraste insuffisant en dark** : à corriger au gate Verify (jugement humain).

## Rollout
Big bang, pas de flag. Commit unique de la sous-tâche sur la branche `DEV-37`.
Rollback = revert ; le mode clair étant identique, aucun risque sur l'existant.

## Out of scope
- La page 404 (03), l'admin (04), le login (05).
- Toute conversion des couleurs admin (`T`/`--adm-*`) — sous-tâche 04.
- Changement de `tempColor()`.

## Open questions
_(valeurs dark validées à l'œil au gate Verify — pas de blocage a priori)_
