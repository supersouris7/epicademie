// Fichier généré par scripts/assets/combat-poses.ts (pnpm --filter @epicademie/web assets:poses) : ne pas modifier.

/** Hauteur, en pixels, d'un personnage debout : échelle commune de toutes les poses. */
export const STAND_HEIGHT = 360;

/** Poses de combat de chaque personnage : taille commune des images (pieds au bas, corps sur l'axe), largeur du corps debout et poses livrées. */
export const COMBAT_POSES: Readonly<
  Record<string, { width: number; height: number; body: number; names: readonly string[] }>
> = {
  alex: {
    width: 385,
    height: 373,
    body: 184,
    names: [
      'geste-bras',
      'geste-coffre',
      'geste-haussement',
      'geste-livre',
      'geste-pointe',
      'geste-pouce',
      'geste-reflechit',
      'geste-salut',
      'pose-attaque',
      'pose-attente',
      'pose-bouclier',
      'pose-ko',
      'pose-touche',
      'pose-victoire',
    ],
  },
  lina: {
    width: 322,
    height: 383,
    body: 190,
    names: [
      'geste-bras',
      'geste-coffre',
      'geste-haussement',
      'geste-livre',
      'geste-pointe',
      'geste-pouce',
      'geste-reflechit',
      'geste-salut',
      'pose-attaque',
      'pose-attente',
      'pose-bouclier',
      'pose-ko',
      'pose-touche',
      'pose-victoire',
    ],
  },
  pixel: {
    width: 313,
    height: 384,
    body: 210,
    names: [
      'geste-bras',
      'geste-coffre',
      'geste-haussement',
      'geste-livre',
      'geste-pointe',
      'geste-pouce',
      'geste-reflechit',
      'geste-salut',
      'pose-attaque',
      'pose-attente',
      'pose-bouclier',
      'pose-ko',
      'pose-touche',
      'pose-victoire',
    ],
  },
  'sorcier-pi': {
    width: 368,
    height: 374,
    body: 223,
    names: [
      'geste-bras',
      'geste-coffre',
      'geste-haussement',
      'geste-livre',
      'geste-pointe',
      'geste-pouce',
      'geste-reflechit',
      'geste-salut',
      'pose-attaque',
      'pose-attente',
      'pose-bouclier',
      'pose-ko',
      'pose-touche',
      'pose-victoire',
    ],
  },
};
