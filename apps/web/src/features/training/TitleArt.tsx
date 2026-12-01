import type { MasteryReward } from '@epicademie/shared';
import { classEmblemSrc, insigniaSrc } from '../../design/titles.ts';
import { subjectIdOf } from './mastery.ts';

/** Images des titres : insigne d'une matière, emblème d'une classe. Décoratives : le titre est écrit à côté. */

/** Insigne d'un titre de matière ; sans image pour cette matière, une toque générique. */
export function Insignia({ reward, size }: { readonly reward: MasteryReward; readonly size: number | string }) {
  const src = insigniaSrc(subjectIdOf(reward.target), reward.tier);
  const style = { width: size, height: size };
  if (!src) {
    return (
      <span aria-hidden className="flex shrink-0 items-center justify-center text-2xl" style={style}>
        🎓
      </span>
    );
  }
  return <img src={src} alt="" draggable={false} decoding="async" className="shrink-0 select-none" style={style} />;
}

/** Image d'un titre gagné : emblème pour une classe, insigne pour une matière. */
export function TitleIcon({ reward, size }: { readonly reward: MasteryReward; readonly size: number }) {
  if (reward.kind !== 'classe') return <Insignia reward={reward} size={size} />;
  return (
    <img
      src={classEmblemSrc(reward.tier)}
      alt=""
      draggable={false}
      decoding="async"
      className="shrink-0 select-none"
      style={{ width: size, height: size }}
    />
  );
}
