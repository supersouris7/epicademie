import { useNavigate } from 'react-router';
import { gradeInfo, type Profile } from '@epicademie/shared';
import { useSkills } from '../../shared/api/queries.ts';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { LockIcon } from '../../shared/ui/game/LockBadge.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { activeChapters, duelSubjects, useDuelSettings, type DuelSubject } from './duelSettings.ts';

/**
 * « Paramètres du duel » : les chapitres acceptés en duel, à cocher. Tout activer / tout désactiver, en une fois
 * ou par matière ; un chapitre jamais entraîné reste grisé, avec un cadenas. Enregistré tout de suite.
 */
export function DuelSettingsPage({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const { data: states = [] } = useSkills(profile.id);
  const subjects = duelSubjects(states, profile.grade);
  const [settings, save] = useDuelSettings(profile.id);
  const active = new Set(activeChapters(subjects, settings));
  const trained = subjects.flatMap((s) => s.chapters.filter((c) => c.trained).map((c) => c.chapter.id));
  const set = (ids: Iterable<string>) => save({ ...settings, chapters: [...ids] });
  const toggle = (ids: readonly string[], on: boolean) => {
    const next = new Set(active);
    for (const id of ids) {
      if (on) next.add(id);
      else next.delete(id);
    }
    set(next);
  };
  return (
    <PageShell title="Paramètres du duel" back="/arene">
      <div className="flex min-h-[calc(100dvh-9rem)] flex-col gap-4 sm:min-h-0">
        <p className="text-muted font-bold">
          Coche les chapitres sur lesquels tu acceptes d’être défié. Ton adversaire a les siens.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <GameButton size="sm" variant="surface" disabled={trained.length === 0} onClick={() => set(trained)}>
            Tout activer
          </GameButton>
          <GameButton size="sm" variant="surface" disabled={active.size === 0} onClick={() => set([])}>
            Tout désactiver
          </GameButton>
        </div>
        {subjects.map((s) => (
          <SubjectBlock key={s.id} subject={s} active={active} onToggle={toggle} />
        ))}
        <GameButton
          size="lg"
          icon="icons-navigation-check"
          className="mt-auto self-center"
          onClick={() => void navigate('/arene')}
        >
          C’est réglé
        </GameButton>
      </div>
    </PageShell>
  );
}

function SubjectBlock({
  subject,
  active,
  onToggle,
}: {
  readonly subject: DuelSubject;
  readonly active: ReadonlySet<string>;
  readonly onToggle: (ids: readonly string[], on: boolean) => void;
}) {
  const trained = subject.chapters.filter((c) => c.trained);
  const ids = trained.map((c) => c.chapter.id);
  const locked = subject.chapters.length - trained.length;
  const on = ids.filter((id) => active.has(id)).length;
  const all = ids.length > 0 && on === ids.length;
  // Rien d'entraîné dans la matière : une seule ligne grisée.
  if (ids.length === 0) {
    return (
      <section
        className="cartoon bg-surface flex min-h-14 items-center gap-3 px-3 opacity-60"
        aria-label={subject.name}
      >
        <LockIcon size={20} />
        <span className="font-display flex-1 text-xl tracking-wide">{subject.name}</span>
        <span className="text-muted text-sm font-bold">Entraîne-toi d’abord</span>
      </section>
    );
  }
  return (
    <section className="cartoon bg-surface flex flex-col gap-1 p-3" aria-labelledby={`duel-${subject.id}`}>
      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={all}
          ref={(el) => {
            if (el) el.indeterminate = on > 0 && !all;
          }}
          onChange={() => onToggle(ids, !all)}
          className="h-6 w-6 shrink-0 accent-[var(--gold)]"
        />
        <h2 id={`duel-${subject.id}`} className="font-display flex-1 text-2xl tracking-wide">
          {subject.name}
        </h2>
        <span className="text-muted text-sm font-bold">
          {on}/{ids.length}
        </span>
      </label>
      <ul className="flex list-none flex-col">
        {trained.map(({ chapter }) => (
          <li key={chapter.id}>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 border-t border-white/10 py-1 pl-2">
              <input
                type="checkbox"
                checked={active.has(chapter.id)}
                onChange={(e) => onToggle([chapter.id], e.target.checked)}
                className="h-5 w-5 shrink-0 accent-[var(--gold)]"
              />
              <span className="flex-1 font-bold">
                {chapter.title}
                <span className="text-muted ml-2 text-xs">{gradeInfo(chapter.grade).name}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      {locked > 0 && (
        <p className="text-muted flex items-center gap-2 border-t border-white/10 pt-2 pl-2 text-sm font-bold">
          <LockIcon size={16} />
          {locked} chapitre{locked > 1 ? 's' : ''} à entraîner d’abord
        </p>
      )}
    </section>
  );
}
