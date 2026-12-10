import { ARENA_HEARTS, type ArenaView } from '@epicademie/shared';
import { HeroFace } from '../../shared/battle/HeroFace.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { DangerHalo, LastLifeAnnouncer } from '../../shared/ui/game/Hud.tsx';
import { PlayerPortrait } from '../realtime/index.ts';

/** Joueur d'une partie d'arène (écran TV du Quiz) : portrait, cœurs, tour en cours. */
export function PlayerChip({ arena, id, me }: { readonly arena: ArenaView; readonly id: string; readonly me: string }) {
  const p = arena.players.find((x) => x.id === id);
  if (!p) return null;
  const turn = arena.turnId === id;
  const out = arena.phase !== 'lobby' && p.hearts <= 0;
  const lastLife = arena.phase !== 'lobby' && p.hearts === 1;
  return (
    <div
      className={`cartoon flex min-w-0 flex-col items-center gap-0.5 p-2 transition-transform ${turn ? 'bg-accent scale-105 text-white' : 'bg-surface'} ${out ? 'opacity-40 grayscale' : ''}`}
    >
      <span className="relative flex">
        {/* Au salon : l'avatar et son contour ; en combat, le visage du héros qui réagit. */}
        {arena.phase === 'lobby' ? (
          <PlayerPortrait id={p.id} hero={p.hero} expression="confiant" size={96} />
        ) : (
          <HeroFace hero={p.hero} expression={out ? 'etourdi' : turn ? 'determine' : 'confiant'} size={48} />
        )}
        {lastLife && <DangerHalo />}
      </span>
      <LastLifeAnnouncer danger={lastLife} name={id === me ? undefined : p.name} />
      <span className="font-display max-w-full truncate text-base tracking-wide">
        {p.name}
        {id === me ? ' (toi)' : ''}
      </span>
      {p.away && (
        <span className="text-danger text-xs font-bold" role="status">
          Déconnecté…
        </span>
      )}
      {arena.phase === 'lobby' ? (
        <span className="text-xs font-bold">{p.ready ? 'Prêt !' : 'Invité…'}</span>
      ) : (
        <span className="flex" aria-label={`${p.hearts} cœurs`} role="img">
          {Array.from({ length: ARENA_HEARTS }, (_, i) => (
            <GameIcon key={i} id={i < p.hearts ? 'icons-resources-life' : 'icons-resources-life-empty'} size={18} />
          ))}
        </span>
      )}
    </div>
  );
}
