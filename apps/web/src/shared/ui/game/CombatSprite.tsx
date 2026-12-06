import { useContext, type CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import { TimeScale } from './timeScale.ts';
import { combatStrip, STAND_HEIGHT, type CombatAnim } from '../../../design/combat-sprites.ts';

interface CombatSpriteProps {
  readonly actor: string;
  readonly anim: CombatAnim;
  /** Hauteur d'un personnage debout (valeur CSS) : l'image s'agrandit ou rétrécit avec les proportions de sa bande. */
  readonly stand: string;
  /** Images par seconde. */
  readonly fps?: number;
  /** Joue une seule fois puis reste sur la dernière image (touché, K.-O., tir). */
  readonly once?: boolean;
  /** Image fixe de la bande (poses de dialogue) au lieu de l'animation. */
  readonly frame?: number;
  /** Retourne le personnage (dessiné vers la droite) pour qu'il regarde à gauche. */
  readonly flip?: boolean;
}

/**
 * Personnage de combat dessiné image par image : une bande jouée par `steps()` (aucune interpolation).
 * Toutes les bandes d'un personnage ont la même échelle et posent leurs pieds au bas du cadre, centrés sur
 * l'axe du corps : on peut passer de l'une à l'autre sans que le personnage saute. « Réduire les animations » :
 * image fixe (la première, ou la dernière pour une animation qui s'arrête).
 * Renvoie null si la bande n'existe pas (l'appelant prévoit son repli).
 */
export function CombatSprite({ actor, anim, stand, fps = 10, once = false, frame, flip = false }: CombatSpriteProps) {
  const reduce = useReducedMotion();
  const slow = useContext(TimeScale);
  const strip = combatStrip(actor, anim);
  if (!strip) return null;
  const { first, count, frames } = strip;
  const at = (i: number) => `${(i / Math.max(1, frames - 1)) * 100}%`;
  const still = frame !== undefined || reduce === true || count < 2;
  // Au repos « réduit », une animation qui s'arrête montre sa dernière image (le K.-O. reste K.-O.).
  const shown = frame ?? (reduce === true && once ? first + count - 1 : first);
  const style: CSSProperties & Record<'--sprite-from' | '--sprite-to', string> = {
    height: `calc(${stand} * ${strip.height / STAND_HEIGHT})`,
    aspectRatio: `${strip.width} / ${strip.height}`,
    backgroundImage: `url(${strip.src})`,
    backgroundSize: `${frames * 100}% 100%`,
    backgroundRepeat: 'no-repeat',
    backgroundPositionX: at(shown),
    transform: flip ? 'scaleX(-1)' : undefined,
    '--sprite-from': at(first),
    '--sprite-to': at(first + count - 1),
    animation: still
      ? undefined
      : `af-sprite ${count / (fps * slow)}s steps(${count}, jump-none) ${once ? '1 forwards' : 'infinite'}`,
  };
  return (
    <div
      key={`${anim}-${first}`}
      role="presentation"
      aria-hidden
      style={style}
      data-sprite={`${actor}/${anim}`}
      className="shrink-0"
    />
  );
}
