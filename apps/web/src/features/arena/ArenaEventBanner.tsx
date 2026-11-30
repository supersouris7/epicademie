import { motion } from 'motion/react';
import type { ArenaView } from '@epicademie/shared';
import { ComboFlame, CriticalLabel } from '../../shared/battle/Strike.tsx';
import { eventText } from './arenaText.ts';

/**
 * Dernier tour d'un duel (téléphones et écran TV) : le coup, ses dégâts, le critique doré (réponse
 * juste et rapide, sans effet sur les cœurs) et la flamme de celui qui enchaîne.
 */
export function ArenaEventBanner({ arena }: { readonly arena: ArenaView }) {
  const last = arena.last;
  if (!last) return null;
  const combo = arena.players.find((p) => p.id === last.playerId)?.combo ?? 0;
  const tone = last.critical
    ? 'border-[var(--gold)]! bg-[#fff3c4] text-on-light'
    : last.correct
      ? 'bg-success text-white'
      : 'bg-[#ffdcdc] text-on-light';
  return (
    <motion.p
      key={arena.turn}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`cartoon flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-3 py-2 text-center font-bold ${tone}`}
      role="status"
    >
      {last.critical && <CriticalLabel />}
      <span>{eventText(arena, last)}</span>
      {last.correct && <span className="font-display whitespace-nowrap">−1 cœur</span>}
      <ComboFlame combo={combo} />
    </motion.p>
  );
}
