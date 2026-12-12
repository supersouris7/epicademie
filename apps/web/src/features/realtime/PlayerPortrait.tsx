import type { HeroId } from '@epicademie/shared';
import type { HeroExpression } from '../../design/assets.ts';
import { HeroFace } from '../../shared/battle/HeroFace.tsx';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { useRealtime } from './store.ts';

/**
 * Un autre joueur en multijoueur : son avatar dans le contour de son meilleur titre de classe.
 * Hors ligne (avatar inconnu) : le visage de son héros.
 */
export function PlayerPortrait({
  id,
  hero,
  expression,
  size,
}: {
  readonly id: string;
  readonly hero: HeroId;
  readonly expression: HeroExpression;
  /** Largeur du contour. */
  readonly size: number;
}) {
  const player = useRealtime((s) => s.online.find((p) => p.id === id));
  if (!player) return <HeroFace hero={hero} expression={expression} size={Math.round(size / 2)} />;
  return <CharacterAvatar avatar={player.avatar} frame={player.classTier ?? 'base'} size={size} />;
}
