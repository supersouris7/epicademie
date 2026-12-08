import { GRADES, QUIZ_BASE_POINTS, QUIZ_SPEED_POINTS, type Grade } from '@epicademie/shared';

/**
 * Règles du Quiz TV (docs/adr/0067-quiz-tv.md) : niveaux qui jouent à tour de rôle, points, score d'équipe
 * équitable, équipes équilibrées. Règles pures : ni minuteur ni réseau ; le temps de réponse est mesuré par le
 * serveur.
 */

/** Niveaux présents dans la salle, sans doublon, dans l'ordre de la scolarité. */
export const presentLevels = (grades: readonly Grade[]): Grade[] => GRADES.filter((g) => grades.includes(g));

export interface LevelSchedule {
  /** Questions réellement jouées : un multiple du nombre de niveaux. */
  readonly total: number;
  /** Questions de chaque niveau. */
  readonly perLevel: number;
  /** Niveau visé par chaque question, en alternance. */
  readonly targets: readonly Grade[];
}

/**
 * Calendrier d'une partie : chaque niveau présent reçoit le même nombre de questions, donc le nombre demandé
 * est arrondi au multiple supérieur du nombre de niveaux (10 questions, 3 niveaux : 12). Les niveaux jouent à
 * tour de rôle, dans l'ordre de la scolarité.
 */
export function levelSchedule(levels: readonly Grade[], requested: number): LevelSchedule {
  if (levels.length === 0) return { total: 0, perLevel: 0, targets: [] };
  const perLevel = Math.ceil(requested / levels.length);
  const targets = Array.from({ length: perLevel }, () => levels).flat();
  return { total: targets.length, perLevel, targets };
}

/**
 * Points d'une bonne réponse : 500, plus jusqu'à 500 selon la rapidité (réponse immédiate : 1 000 ; au dernier
 * moment : 500). Une mauvaise réponse ou l'absence de réponse ne rapporte rien, jamais de points négatifs.
 */
export function quizPoints(correct: boolean, elapsedMs: number, durationMs: number): number {
  if (!correct || durationMs <= 0) return 0;
  const left = Math.min(1, Math.max(0, 1 - elapsedMs / durationMs));
  return QUIZ_BASE_POINTS + Math.round(QUIZ_SPEED_POINTS * left);
}

export interface TeamMember {
  /** Points marqués par le joueur. */
  readonly points: number;
  /** Questions auxquelles il pouvait répondre (son niveau visé, connecté). */
  readonly eligible: number;
}

/**
 * Score d'équipe : moyenne des membres, chacun ramené au même nombre de questions. Un joueur ne répond qu'aux
 * questions de son niveau : son score brut est donc comparé à ce qu'il pouvait gagner, soit
 * `points × référence / questions auxquelles il pouvait répondre`. La référence est le plus grand nombre de questions
 * déjà posées à un même niveau (en fin de partie : les questions de chaque niveau, identiques pour tous). Un membre
 * qui a répondu à toutes les questions de son niveau garde donc ses points : si tout le monde a le même niveau, ou si
 * personne ne s'est absenté, c'est la moyenne simple des points affichés, à la même échelle que « chacun pour soi ».
 * Un membre absent à une question n'est pas pénalisé ; un membre qui n'a eu aucune question n'entre pas dans la
 * moyenne.
 */
export function teamScore(members: readonly TeamMember[], reference: number): number {
  const counted = members.filter((m) => m.eligible > 0);
  if (counted.length === 0) return 0;
  const sum = counted.reduce((acc, m) => acc + (m.points * reference) / m.eligible, 0);
  return Math.round(sum / counted.length);
}

/**
 * Équipes équilibrées (écart d'un joueur au plus) avec le moins de changements possible : les joueurs sans équipe
 * (ou hors des `count` équipes) rejoignent la plus petite, puis les derniers arrivés de la plus grande passent à
 * la plus petite tant que l'écart dépasse 1. `teams` suit l'ordre d'arrivée ; `null` : pas d'équipe.
 */
export function balanceTeams(teams: readonly (number | null)[], count: number): number[] {
  const next = teams.map((t) => (t !== null && t >= 0 && t < count ? t : null));
  const size = (t: number) => next.filter((x) => x === t).length;
  const smallest = () => Array.from({ length: count }, (_, t) => t).reduce((a, b) => (size(b) < size(a) ? b : a), 0);
  next.forEach((t, i) => {
    if (t === null) next[i] = smallest();
  });
  for (;;) {
    const big = Array.from({ length: count }, (_, t) => t).reduce((a, b) => (size(b) > size(a) ? b : a), 0);
    const small = smallest();
    if (size(big) - size(small) <= 1) break;
    next[next.lastIndexOf(big)] = small;
  }
  return next as number[];
}

/**
 * Peut-on rejoindre l'équipe `team` ? Pas si elle a déjà 2 joueurs de plus que la plus petite (équilibre garanti).
 * `sizes` : effectifs de chaque équipe, sans le joueur qui choisit.
 */
export const canJoinTeam = (sizes: readonly number[], team: number): boolean =>
  (sizes[team] ?? 0) - Math.min(...sizes) < 2;
