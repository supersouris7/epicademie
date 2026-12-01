import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import type { Daily, Profile, Quest } from '@epicademie/shared';
import { ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { dailyQuery, useOpenDailyChest } from './api.ts';
import { questCount, QUESTS } from './quests.ts';
import { WeekFire } from './WeekFire.tsx';

/**
 * Carte du jour, sur l'accueil : le feu de la semaine, les trois quêtes (un toucher mène au jeu
 * qui les remplit) et le coffre du jour. Rien n'est annoncé comme perdu.
 */
export function DailyCard({ profile }: { readonly profile: Profile }) {
  const { data: daily } = useQuery(dailyQuery(profile.id));
  if (!daily) return null;
  return (
    <section
      aria-labelledby="quetes-du-jour"
      className="cartoon bg-surface flex flex-1 flex-col justify-between gap-3 p-3"
    >
      <h2 id="quetes-du-jour" className="font-display text-toon text-2xl tracking-wide">
        Quêtes du jour
      </h2>
      <WeekFire fire={daily.fire} />
      <ul className="grid gap-2">
        {daily.quests.map((q) => (
          <QuestLine key={q.id} quest={q} />
        ))}
      </ul>
      <DailyChest profileId={profile.id} chest={daily.chest} />
    </section>
  );
}

const LINE = 'cartoon flex h-full min-h-11 w-full items-center gap-2 p-2 text-left font-bold';

function QuestLine({ quest }: { readonly quest: Quest }) {
  const navigate = useNavigate();
  const { label, to } = QUESTS[quest.id];
  const count = questCount(quest);
  const content = (
    <>
      <span aria-hidden>{quest.done ? '✅' : '⬜'}</span>
      <span className="min-w-0 flex-1">{label}</span>{' '}
      {quest.done ? <span className="sr-only">: faite</span> : count && <span className="shrink-0">{count}</span>}
    </>
  );
  return (
    <li>
      {quest.done ? (
        <p className={`${LINE} bg-surface-2`}>{content}</p>
      ) : (
        <button type="button" onClick={() => void navigate(to)} className={`${LINE} cartoon-press bg-surface`}>
          {content}
        </button>
      )}
    </li>
  );
}

function DailyChest({ profileId, chest }: { readonly profileId: string; readonly chest: Daily['chest'] }) {
  const open = useOpenDailyChest(profileId);
  if (open.data) return <ChestReveal chest={open.data.chest} />;
  if (chest.opened) {
    return <p className="text-center font-bold">Coffre du jour ouvert. De nouvelles quêtes arrivent demain.</p>;
  }
  if (!chest.ready) {
    return <p className="text-muted text-center font-bold">Fais les quêtes pour ouvrir le coffre du jour.</p>;
  }
  return (
    <button
      type="button"
      disabled={open.isPending}
      onClick={() => open.mutate()}
      className="cartoon cartoon-press bg-gold font-display text-on-light min-h-11 p-3 text-xl tracking-wide"
    >
      <span aria-hidden>🎁 </span>Ouvrir le coffre du jour
    </button>
  );
}
