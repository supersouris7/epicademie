import { useContext } from 'react';
import { motion, useReducedMotion, type TargetAndTransition, type Transition } from 'motion/react';
import { poseImage, STAND_HEIGHT, type CombatPose, type Gesture } from '../../../design/combat-poses.ts';
import { TimeScale } from './timeScale.ts';

/** État d'un combattant : l'image (pose) et le mouvement (animé en code) en découlent. */
export type FigureState = 'idle' | 'run' | 'attack' | 'hurt' | 'shield' | 'victory' | 'ko';

/** Largeur maximale du corps debout, en part de la hauteur debout : un personnage très large (cape, armure) est réduit
 * pour tenir dans sa place de la scène. */
const MAX_BODY = 0.9;

const POSE: Record<FigureState, CombatPose> = {
  idle: 'attente',
  run: 'course',
  attack: 'attaque',
  hurt: 'touche',
  shield: 'bouclier',
  victory: 'victoire',
  ko: 'ko',
};

/**
 * Mouvement de chaque état, pour un personnage tourné vers la droite (le retournement d'un adversaire est fait par
 * le conteneur : ses mouvements sont retournés avec lui). Durées en secondes, divisées par l'échelle de temps.
 */
function motionOf(state: FigureState): { animate: TargetAndTransition; initial?: TargetAndTransition } {
  switch (state) {
    case 'idle':
      // Respiration ancrée aux pieds (origine en bas) : jamais de déplacement vertical, ils ne flottent pas.
      return {
        animate: {
          scaleY: [1, 1.025, 1],
          scaleX: [1, 0.99, 1],
          transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
        },
      };
    case 'run':
      return {
        animate: { y: ['0%', '-3.5%', '0%'], transition: { duration: 0.28, repeat: Infinity, ease: 'easeOut' } },
      };
    case 'attack':
      // Élan vers l'avant puis retour.
      return {
        animate: { x: ['0%', '22%', '0%'], transition: { duration: 0.8, times: [0, 0.4, 1], ease: 'easeOut' } },
      };
    case 'hurt':
      // Recul, petit tremblement.
      return {
        animate: {
          x: ['0%', '-9%', '3%', '-1.5%', '0%'],
          rotate: [0, -4, 2, 0, 0],
          transition: { duration: 0.7, ease: 'easeOut' },
        },
      };
    case 'shield':
      return { animate: { scale: [1, 1.04, 1], transition: { duration: 0.6, ease: 'easeOut' } } };
    case 'victory':
      // Petit saut, puis une pause, en boucle.
      return {
        animate: {
          y: ['0%', '-9%', '0%', '0%'],
          transition: { duration: 1.6, times: [0, 0.2, 0.4, 1], repeat: Infinity, ease: 'easeOut' },
        },
      };
    case 'ko':
      // Chute : il bascule en arrière et se pose, puis ne bouge plus.
      return {
        initial: { y: '-14%', rotate: -16 },
        animate: { y: '0%', rotate: 0, transition: { type: 'spring', stiffness: 140, damping: 11 } },
      };
  }
}

/** Accélère ou ralentit une transition (ralenti du coup final). */
function scaled(t: Transition | undefined, scale: number): Transition | undefined {
  if (!t || scale === 1 || !('duration' in t) || typeof t.duration !== 'number') return t;
  return { ...t, duration: t.duration / scale };
}

interface PoseFigureProps {
  readonly actor: string;
  readonly state: FigureState;
  /** Hauteur d'un personnage debout (valeur CSS) : l'image s'agrandit ou rétrécit avec les proportions du cadre. */
  readonly stand: string;
  /** Retourne le personnage (dessiné vers la droite) pour qu'il regarde à gauche. */
  readonly flip?: boolean;
  /** Dialogue : geste fixe à la place de la pose (sans mouvement). */
  readonly gesture?: Gesture | null;
}

/**
 * Combattant en pose fixe (une image par pose), animé en code : respiration à l'attente, élan à l'attaque, recul et
 * tremblement quand il est touché, saut de victoire, chute au K.-O. Toutes les poses d'un personnage ont le même cadre
 * (échelle, pieds, axe) : on passe de l'une à l'autre sans que le personnage saute. « Réduire les animations » : pose
 * fixe. Renvoie null si le personnage n'a pas de poses (l'appelant prévoit son repli).
 */
export function PoseFigure({ actor, state, stand, flip = false, gesture = null }: PoseFigureProps) {
  const reduce = useReducedMotion() === true;
  const slow = useContext(TimeScale);
  const image = poseImage(actor, gesture ? `geste-${gesture}` : POSE[state]);
  if (!image) return null;
  const m = motionOf(state);
  const scale = Math.min(1, (MAX_BODY * STAND_HEIGHT) / image.body);
  const animate =
    gesture || reduce
      ? undefined
      : { ...m.animate, transition: scaled(m.animate.transition as Transition | undefined, slow) };
  return (
    // Le conteneur a la largeur du corps debout (la partie visible) ; le cadre de la pose, plus large (bras tendus, effets),
    // déborde de part et d'autre : il est transparent.
    <div
      data-pose-figure={actor}
      className="flex shrink-0 justify-center"
      style={{
        width: `calc(${stand} * ${(scale * image.body) / STAND_HEIGHT})`,
        transform: flip ? 'scaleX(-1)' : undefined,
      }}
    >
      <motion.img
        // Une nouvelle pose ou un nouveau geste relance le mouvement.
        key={gesture ?? state}
        src={image.src}
        alt=""
        aria-hidden
        draggable={false}
        data-sprite={`${actor}/${image.name}`}
        data-figure-state={state}
        className="block max-w-none shrink-0 select-none"
        style={{
          height: `calc(${stand} * ${(scale * image.height) / STAND_HEIGHT})`,
          aspectRatio: `${image.width} / ${image.height}`,
          originX: 0.5,
          originY: 1,
        }}
        initial={gesture || reduce ? false : (m.initial ?? false)}
        animate={animate}
      />
    </div>
  );
}
