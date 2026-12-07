import { useNavigate } from 'react-router';
import type { Profile, SubjectId } from '@epicademie/shared';
import { useSkills } from '../../shared/api/queries.ts';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { LockIcon } from '../../shared/ui/game/LockBadge.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import {
  activeSubjects,
  duelSubjects,
  trainedCount,
  trainedSubjects,
  useDuelSettings,
  type DuelSubject,
} from './duelSettings.ts';

/**
 * « Paramètres du duel » : les matières acceptées en duel, à cocher (tout activer / tout désactiver). Tous les
 * chapitres entraînés d'une matière cochée entrent dans les questions ; une matière jamais entraînée est
 * grisée, avec un cadenas. Enregistré tout de suite.
 */
export function DuelSettingsPage({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const { data: states = [] } = useSkills(profile.id);
  const subjects = duelSubjects(states, profile.grade);
  const [settings, save] = useDuelSettings(profile);
  const active = new Set(activeSubjects(subjects, settings));
  const trained = trainedSubjects(subjects);
  const set = (ids: Iterable<SubjectId>) => save({ ...settings, subjects: [...ids] });
  const toggle = (id: SubjectId, on: boolean) => {
    const next = new Set(active);
    if (on) next.add(id);
    else next.delete(id);
    set(next);
  };
  return (
    <PageShell title="Paramètres du duel" back="/arene">
      <div className="mx-auto flex min-h-[calc(100dvh-9rem)] w-full max-w-xl flex-col gap-3 sm:min-h-0">
        <p className="text-muted font-bold">
          Coche les matières de tes duels : tous les chapitres où tu t’es entraîné y passent.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <GameButton
            size="sm"
            variant="surface"
            disabled={active.size === trained.length}
            onClick={() => set(trained)}
          >
            Tout activer
          </GameButton>
          <GameButton size="sm" variant="surface" disabled={active.size === 0} onClick={() => set([])}>
            Tout désactiver
          </GameButton>
        </div>
        <ul className="flex list-none flex-col gap-2" aria-label="Matières du duel">
          {subjects.map((s) => (
            <SubjectRow key={s.id} subject={s} on={active.has(s.id)} onToggle={(on) => toggle(s.id, on)} />
          ))}
        </ul>
        <GameButton
          size="lg"
          icon="icons-navigation-check"
          className="mt-auto mb-2 w-full max-w-sm self-center sm:mt-4"
          onClick={() => void navigate('/arene')}
        >
          C’est réglé
        </GameButton>
      </div>
    </PageShell>
  );
}

function SubjectRow({
  subject,
  on,
  onToggle,
}: {
  readonly subject: DuelSubject;
  readonly on: boolean;
  readonly onToggle: (on: boolean) => void;
}) {
  const n = trainedCount(subject);
  if (n === 0) {
    return (
      <li className="cartoon bg-surface flex min-h-14 items-center gap-3 px-3 opacity-60">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center" aria-hidden>
          <LockIcon size={20} />
        </span>
        <span className="font-display flex-1 text-xl tracking-wide">{subject.name}</span>
        <span className="text-muted text-sm font-bold">Entraîne-toi d’abord</span>
      </li>
    );
  }
  return (
    <li>
      <label className="cartoon bg-surface flex min-h-14 cursor-pointer items-center gap-3 px-3">
        <input
          type="checkbox"
          checked={on}
          onChange={(e) => onToggle(e.target.checked)}
          className="h-7 w-7 shrink-0 accent-[var(--gold)]"
        />
        <span className="font-display flex-1 text-xl tracking-wide">{subject.name}</span>
        <span className="text-muted text-sm font-bold">
          {n} chapitre{n > 1 ? 's' : ''} entraîné{n > 1 ? 's' : ''}
        </span>
      </label>
    </li>
  );
}
