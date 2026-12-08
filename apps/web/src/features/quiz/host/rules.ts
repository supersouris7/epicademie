import { QUIZ_TEAM_INFO, QUIZ_TEAMS, SUBJECTS, type QuizHostView, type QuizPace } from '@epicademie/shared';

/** Règles de l'écran de l'hôte, partagées par le salon de la télé et la télécommande du téléphone. */

export const PACES: readonly { readonly id: QuizPace; readonly name: string }[] = [
  { id: 'calme', name: 'Calme' },
  { id: 'normal', name: 'Normal' },
  { id: 'rapide', name: 'Rapide' },
];

/** Matières proposées : celles qui sont ouvertes au jeu. */
export const OPEN_SUBJECTS = SUBJECTS.filter((s) => s.available);
/** Trois matières au plus, ou toutes d'un coup. */
export const MAX_SUBJECTS = 3;

/** Le lancement est-il possible ? Sinon, pourquoi (le serveur vérifie les mêmes règles). */
export function launchProblem(view: QuizHostView): string | null {
  const { players, config } = view;
  if (players.length < 2) return 'Il faut au moins 2 joueurs pour lancer';
  if (config.mode === 'teams') {
    if (players.some((p) => p.team === null)) return 'Un joueur choisit encore son équipe…';
    const empty = QUIZ_TEAMS.slice(0, config.teams).find((t) => !players.some((p) => p.team === t));
    if (empty) return `L’équipe ${QUIZ_TEAM_INFO[empty].name} est vide`;
  }
  return null;
}

/** Libellé de l'hôte montré sur la télé : le nom du profil, réduit aux caractères acceptés par le serveur. */
export const tvLabel = (name: string | undefined) => (name ?? '').replace(/[^\p{L}\p{N} '’-]/gu, '').slice(0, 24);
