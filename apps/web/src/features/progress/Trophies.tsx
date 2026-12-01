import { useQuery } from '@tanstack/react-query';
import { chaptersOf, getChapter } from '@epicademie/content';
import { api, BOSS_MEDAL_LABELS, SUBJECTS, type BossRecord, type Grade } from '@epicademie/shared';
import { useChapterTrophies } from '../../shared/api/queries.ts';
import { request } from '../../shared/api/client.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { BadgeList } from '../../shared/ui/game/BadgeList.tsx';
import { BOSS_MEDAL_ICONS } from '../../design/bosses.ts';
import { bestRewards, earnedTier, medalName, titleOf, useMasteryRewards } from '../training/index.ts';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';

/**
 * Trophées et badges du joueur (dans « Mes progrès ») : boss vaincus avec leur meilleure
 * médaille, médailles de chapitre, titres de matière, puis les badges.
 */
export function TrophiesSection({
  profileId,
  grade,
  records,
}: {
  readonly profileId: string;
  /** Classe jouée : ses chapitres sont montrés grisés tant que non validés. */
  readonly grade: Grade;
  readonly records: readonly BossRecord[];
}) {
  return (
    <section aria-labelledby="trophees" className="cartoon bg-surface flex flex-col gap-3 p-3">
      <h2 id="trophees" className="font-display text-2xl tracking-wide">
        Trophées et badges
      </h2>
      <h3 className="font-display text-xl tracking-wide">Boss vaincus ({records.length})</h3>
      {records.length === 0 ? (
        <p className="text-muted font-bold">Bats un boss de chapitre pour gagner ton premier trophée !</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="Boss vaincus">
          {records.map((r) => (
            <li
              key={r.chapterId}
              className="bg-surface-2 flex items-center gap-2 rounded-2xl p-2"
              aria-label={`${getChapter(r.chapterId)?.title ?? r.chapterId} : médaille ${BOSS_MEDAL_LABELS[r.bestMedal]}`}
            >
              <GameIcon id={BOSS_MEDAL_ICONS[r.bestMedal]} size={40} />
              <span className="min-w-0 flex-1 font-bold">{getChapter(r.chapterId)?.title ?? r.chapterId}</span>
              {r.wins > 1 && <span className="text-muted text-sm font-bold">× {r.wins}</span>}
            </li>
          ))}
        </ul>
      )}
      <ChapterMedals profileId={profileId} grade={grade} />
      <SubjectTitles profileId={profileId} />
      <PastExams profileId={profileId} />
      <BadgesBlock profileId={profileId} />
    </section>
  );
}

/** Médailles de chapitre de la classe jouée, vides tant qu'elles ne sont pas gagnées. */
function ChapterMedals({ profileId, grade }: { readonly profileId: string; readonly grade: Grade }) {
  const { data: rewards = [] } = useMasteryRewards(profileId);
  const won = bestRewards(rewards, 'chapitre');
  const ids = new Set([
    ...SUBJECTS.filter((s) => s.available).flatMap((s) => chaptersOf(s.id, grade).map((c) => c.id)),
    ...won.map((r) => r.target),
  ]);
  const chapters = [...ids].flatMap((id) => getChapter(id) ?? []);
  if (chapters.length === 0) return null;
  return (
    <>
      <h3 className="font-display text-xl tracking-wide">
        Médailles de chapitre ({won.length}/{chapters.length})
      </h3>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="Médailles de chapitre">
        {chapters.map((c) => {
          const tier = earnedTier(rewards, 'chapitre', c.id);
          const state = tier ? medalName(tier) : 'Pas encore gagnée';
          return (
            <li
              key={c.id}
              className={`bg-surface-2 flex items-center gap-2 rounded-2xl p-2 ${tier ? '' : 'opacity-70'}`}
              aria-label={`${c.title} : ${state}`}
            >
              <MedalBadge medal={tier ?? 'aucune'} size={40} label="" />
              <span className="min-w-0 flex-1 font-bold">{c.title}</span>
              <span className="text-muted text-sm font-bold">{state}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Titres gagnés avec les matières (le plus haut palier de chacune). */
function SubjectTitles({ profileId }: { readonly profileId: string }) {
  const { data: all = [] } = useMasteryRewards(profileId);
  // Un titre n'est à soi qu'une fois récupéré.
  const rewards = all.filter((r) => !r.titlePending);
  const won = bestRewards(rewards, 'matiere');
  return (
    <>
      <h3 className="font-display text-xl tracking-wide">Titres de matière ({won.length})</h3>
      {won.length === 0 ? (
        <p className="text-muted font-bold">
          Gagne la médaille de tous les chapitres d’une matière pour décrocher son titre !
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2" aria-label="Titres de matière">
          {won.map((r) => (
            <li key={r.target} className="bg-surface-2 flex items-center gap-2 rounded-2xl p-2">
              <span className="min-w-0 flex-1 font-bold">{titleOf(r.tier, r.target)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Anciennes Épreuves du chapitre réussies (mode retiré) : ce qui a été gagné reste affiché. */
function PastExams({ profileId }: { readonly profileId: string }) {
  const { data } = useChapterTrophies(profileId);
  if (!data || data.length === 0) return null;
  return (
    <>
      <h3 className="font-display text-xl tracking-wide">Anciennes épreuves réussies ({data.length})</h3>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="Anciennes épreuves réussies">
        {data.map((t) => (
          <li key={t.chapterId} className="bg-surface-2 flex items-center gap-2 rounded-2xl p-2">
            <MedalBadge medal="or" size={40} label="" />
            <span className="min-w-0 flex-1 font-bold">{getChapter(t.chapterId)?.title ?? t.chapterId}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Badges du joueur (grade atteint, prochain objectif), sous les trophées. */
function BadgesBlock({ profileId }: { readonly profileId: string }) {
  const { data: badges } = useQuery({
    queryKey: ['badges', profileId],
    queryFn: () => request(api.badges, { params: { id: profileId } }),
  });
  if (!badges) return null;
  return (
    <>
      <h3 className="font-display text-xl tracking-wide">Badges</h3>
      <BadgeList badges={badges} />
    </>
  );
}
