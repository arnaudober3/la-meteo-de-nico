# Spec: Réduire la taille de l'icône météo du hero en mobile

**Status:** draft
**Linear:** DEV-51
**Owner:** Arnaud
**Last updated:** 2026-07-14

## Context
Sur mobile, l'icône météo affichée dans le hero (`Hero.jsx`, pastille ronde
`.smn-hero-icon` contenant le glyphe `WeatherIcon`) est jugée un peu trop grande.
Le ticket DEV-51 demande de la diminuer légèrement pour un meilleur équilibre
visuel avec le titre et les températures. Purement cosmétique, mono-fichier CSS.

## Data contracts
Aucune donnée applicative touchée. Le seul contrat est CSS, dans
`src/index.css`, sous le breakpoint mobile `@media (max-width: 720px)` :

| Sélecteur | Propriété | Avant | Après |
|---|---|---|---|
| `.smn-hero-icon` | `width` / `height` | `76px` | `64px` |
| `.smn-hero-icon > svg` | `width` / `height` | `86px` (inline) | `64px` |
| `.smn-hero-icon > span` | `font-size` | `56px` | `48px` |

Le desktop (`.smn-hero-icon` 110×110, `WeatherIcon size={86}` inline dans
`Hero.jsx`) est inchangé. Le glyphe visible est un `<svg>` enfant direct de
`.smn-hero-icon`, rendu à la taille inline `size={86}` par `WeatherIcon` (et le
placeholder de l'état vide) — il n'est **pas** contraint par la pastille (fond
en dégradé radial, sans clip). C'est donc la règle `.smn-hero-icon > svg` qui
diminue réellement l'icône ; réduire la pastille seule laisse le glyphe à 86px.
La règle `> span` couvre le cas texte/emoji éventuel (inerte aujourd'hui).

## User-visible behavior
### Sur viewport ≤ 720px
L'utilisateur voit une pastille météo un peu plus petite dans le hero
(64px au lieu de 76px), proportionnée au reste du bloc. Aucun changement de
mise en page (la colonne `auto` de la grille s'ajuste), aucun changement de
couleur, d'animation ou de contenu.

### Sur viewport > 720px
Aucun changement : l'icône reste à sa taille desktop.

## Failure modes
- **Valeur non appliquée** (règle mal ciblée) : l'icône garde 76px → détectable
  à l'œil au gate Verify et par le test CSS ajouté.
- **Débordement de la pastille** : la nouvelle taille reste ≥ au glyphe visible,
  aucun risque de rognage.

## Rollout
Big bang, pas de flag. Déploiement via le pipeline habituel (build Vite /
Cloudflare). Rollback = revert du commit CSS.

## Out of scope
- Icône hero desktop (110×110 / glyphe 86).
- Le breakpoint `≤ 420px` (aucune règle d'icône hero aujourd'hui — hérite du
  ≤ 720px, comportement attendu).
- Icônes des cellules Matin/Après-midi (`WeatherIcon size={38}`).
- Toute modification de `Hero.jsx`.

## Open questions
Aucune.
