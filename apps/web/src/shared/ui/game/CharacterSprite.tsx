import { motion, useReducedMotion } from 'motion/react';
import type { HeroId } from '@epicademie/shared';
import { assetSrc, HERO_ANIMS, type AnimationState } from '../../../design/assets.ts';
import { CHARACTER_MOTION } from '../../../design/motion.ts';
import { hasCombatSprites, type CombatAnim } from '../../../design/combat-sprites.ts';
import { CombatSprite } from './CombatSprite.tsx';
import { Sprite } from './Sprite.tsx';

interface CharacterSpriteProps {
  readonly hero: HeroId;
  readonly state: AnimationState;
  /** Hauteur affichée (pixels ou valeur CSS). */
  readonly height?: number | string;
  /** Retourne le personnage (face à gauche). */
  readonly flip?: boolean;
}

/** Animation de combat de chaque état (bandes alignées : voir `assets:combat`). */
const COMBAT_ANIM: Record<AnimationState, { anim: CombatAnim; once: boolean; fps: number }> = {
  idle: { anim: 'attente', once: false, fps: 8 },
  victory: { anim: 'victoire', once: false, fps: 10 },
  run: { anim: 'course', once: false, fps: 12 },
  shoot: { anim: 'attaque', once: true, fps: 14 },
  shield: { anim: 'bouclier', once: true, fps: 10 },
  hurt: { anim: 'touche', once: true, fps: 8 },
  defeat: { anim: 'ko', once: true, fps: 6 },
};

const isAnim = (s: AnimationState): s is (typeof HERO_ANIMS)[number] => (HERO_ANIMS as readonly string[]).includes(s);

/**
 * Héros en pied : animation dessinée pour « sur place » et « victoire » (bande de 8 images),
 * pose fixe pour le reste (course, tir, bouclier, touché, K.-O.), avec seulement une secousse aux impacts.
 * Point d'ancrage : bas centre (pieds).
 */
export function CharacterSprite({ hero, state, height = 240, flip = false }: CharacterSpriteProps) {
  const reduce = useReducedMotion();
  // Personnage de combat (bandes alignées) : toutes les poses sont des animations dessinées.
  if (hasCombatSprites(hero)) {
    const c = COMBAT_ANIM[state];
    const stand = typeof height === 'number' ? `${height}px` : height;
    // Le cadre d'une bande dépasse un peu la taille debout (marge, bras levés) : le conteneur la contient en entier.
    return (
      <div className="flex items-end justify-center" style={{ height: `calc(${stand} * 1.12)` }}>
        <CombatSprite actor={hero} anim={c.anim} once={c.once} fps={c.fps} stand={stand} flip={flip} />
      </div>
    );
  }
  if (isAnim(state)) {
    return (
      <div className="flex items-end justify-center" style={{ height }}>
        <Sprite
          anim={`characters/${hero}/anim-${state}`}
          height={height}
          flip={flip}
          fps={state === 'victory' ? 10 : 7}
        />
      </div>
    );
  }
  const src = assetSrc(`characters-${hero}-pose-${state}`);
  if (!src) return null;
  return (
    <motion.img
      key={state}
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      // Même hauteur que l'animation : toutes les poses partagent le même cadre (même échelle,
      // pieds sur la même ligne), la largeur suit.
      className="block w-auto max-w-none"
      style={{ height, originX: 0.5, originY: 1, scaleX: flip ? -1 : 1 }}
      animate={reduce ? undefined : CHARACTER_MOTION[state]}
    />
  );
}
