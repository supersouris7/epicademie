import { canJoinTeam } from '@epicademie/engine';
import { PSEUDO_REFUSED, QUIZ_TEAMS, type QuizSetup } from '@epicademie/shared';
import { isOffensive, pseudoKey } from './pseudo-filter.ts';
import { isJoined, rebalance, type LiveRoom, type MutableSeat, type SetupResult } from './rooms-model.ts';

/** Changements de pseudo permis après le premier. */
const MAX_RENAMES = 3;

/** Pseudo choisi : filtré, unique dans la salle (accents et casse ignorés), changeable trois fois. */
function applyPseudo(room: LiveRoom, seat: MutableSeat, pseudo: string): SetupResult {
  if (pseudo === seat.name) return { ok: true };
  const key = pseudoKey(pseudo);
  const taken = room.seats.some((s) => s !== seat && s.name !== '' && pseudoKey(s.name) === key);
  if (isOffensive(pseudo) || taken || key === '') return { ok: false, message: PSEUDO_REFUSED };
  if (seat.name !== '' && seat.renames >= MAX_RENAMES) {
    return { ok: false, message: 'Tu as déjà changé trois fois de pseudo.' };
  }
  if (seat.name !== '') seat.renames += 1;
  seat.name = pseudo;
  return { ok: true };
}

/** Équipe choisie (« chacun choisit ») : elle doit exister et rester équilibrée. */
function applyTeam(room: LiveRoom, seat: MutableSeat, team: (typeof QUIZ_TEAMS)[number]): SetupResult {
  const t = QUIZ_TEAMS.indexOf(team);
  if (room.teams.count === 0 || room.teams.split !== 'choice' || t >= room.teams.count) {
    return { ok: false, message: 'Cette équipe n’existe pas.' };
  }
  const sizes = Array.from(
    { length: room.teams.count },
    (_, i) => room.seats.filter((s) => s !== seat && isJoined(s) && s.team === QUIZ_TEAMS[i]).length,
  );
  if (!canJoinTeam(sizes, t)) return { ok: false, message: 'Cette équipe est complète, choisis-en une autre.' };
  seat.team = team;
  return { ok: true };
}

/**
 * Réglages d'un téléphone : pseudo, portrait, niveau, équipe, au salon seulement ; les libellés des réponses se
 * demandent à tout moment. Premier refus : rien d'autre n'est appliqué.
 */
export function applySetup(room: LiveRoom, seat: MutableSeat, msg: QuizSetup): SetupResult {
  if (msg.labels !== undefined) seat.labels = msg.labels;
  if (room.locked) return { ok: true };
  const pseudo = msg.pseudo === undefined ? { ok: true as const } : applyPseudo(room, seat, msg.pseudo);
  if (!pseudo.ok) return pseudo;
  seat.avatar = msg.avatar ?? seat.avatar;
  seat.grade = msg.grade ?? seat.grade;
  const team = msg.team === undefined ? { ok: true as const } : applyTeam(room, seat, msg.team);
  if (!team.ok) return team;
  if (isJoined(seat)) {
    clearTimeout(seat.setup);
    seat.setup = undefined;
    rebalance(room);
  }
  return { ok: true };
}
