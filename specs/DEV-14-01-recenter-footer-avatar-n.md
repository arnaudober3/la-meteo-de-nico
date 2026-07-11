# Spec: Recentrer la lettre « N » dans l'avatar du footer

**Status:** draft
**Linear:** DEV-14
**Owner:** Arnaud
**Last updated:** 2026-07-11

## Context
La bascule de police Instrument Serif → Newsreader (commit `0aab149`, redesign +
motion) a décalé la lettre « N » de l'avatar circulaire de la « Note de Nicolas »
dans le footer. Le centrage par grille (`placeItems: center`) reste correct au
niveau de la boîte, mais le glyphe italique de Newsreader a des métriques (side
bearing, baseline, slant) différentes de l'ancienne police, ce qui donne un « N »
visuellement décentré dans le cercle. Voir DEV-14.

## Data contracts
Aucune donnée. Purement présentation. Élément unique :
`src/components/Advice.jsx` lignes 17-23 — le `<div>` avatar 36×36. Contraintes
figées (seam, non négociables) : taille 36×36, `borderRadius: "50%"`, fond
`HF.ink`, texte `HF.paper`, police `'Newsreader', Georgia, serif`,
`fontStyle: "italic"`, `fontSize: 20`. Le fix ne touche qu'aux propriétés de
centrage optique (line-height, transform/translate, ou padding).

## User-visible behavior

### Avatar « N » centré
Dans le bloc « Note de Nicolas » du footer, la lettre « N » apparaît
optiquement centrée — horizontalement et verticalement — dans le cercle sombre,
sans débordement ni décalage perceptible, malgré l'inclinaison italique.

## Failure modes
- **Sur-correction :** un offset trop grand redécentre le « N » dans l'autre
  sens → ajuster par petits pas, valider à l'œil (étape Verify).
- **Régression silencieuse :** un futur refactor retire la compensation → un
  test de régression léger vérifie que l'avatar porte bien la propriété de
  centrage optique.
- **Fallback police :** si Newsreader ne charge pas, Georgia/serif s'applique ;
  le centrage grid reste correct, l'offset optique reste acceptable.

## Rollout
Big bang. Un seul composant statique, pas de flag. Rollback = revert du diff.

## Out of scope
- Toute modification de la taille, des couleurs, de la police ou du contenu
  texte de l'avatar (verrouillé par le seam).
- Le reste du composant `Advice` (bloc texte, layout, Reveal).
- Les autres avatars/usages de la lettre « N » ailleurs dans l'app.

## Open questions
Aucune.
