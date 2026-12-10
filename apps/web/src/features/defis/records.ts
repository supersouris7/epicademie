import { playedGrade, type Profile, type SubjectId } from '@epicademie/shared';
import { useDefiRecords } from '../../shared/api/queries.ts';
import { legacyBest, type DefiId } from './rules.ts';

/**
 * Record à battre (points) d'un joueur, par matière et pour sa classe : celui du serveur, ou
 * l'ancien record de l'appareil tant qu'il n'a pas encore été transmis.
 */
export function useBestScores(profile: Profile): (defi: DefiId, subject: SubjectId) => number {
  const { data } = useDefiRecords(profile.id);
  const grade = playedGrade(profile.grade);
  return (defi, subject) => {
    const server = data?.find((r) => r.mode === defi && r.subject === subject && r.grade === grade)?.points ?? 0;
    return Math.max(server, legacyBest(defi, profile.id, subject, grade));
  };
}
