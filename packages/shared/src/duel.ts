import { z } from 'zod';
import type { QuestionRef } from './party.ts';
import { ResponseSchema } from './play.ts';
import type { HeroId } from './profile.ts';
import { SUBJECT_IDS, type SubjectId } from './subjects.ts';

/**
 * Contrats du Duel à distance (docs/adr/0040-duel-et-quiz-tv.md, docs/adr/0060-duel-salon.md) : un joueur
 * ouvre une partie, un joueur lié la rejoint, les deux se déclarent prêts au salon ; ils répondent alors à
 * la même question en même temps, et la première bonne réponse tire sur l'adversaire. Le duel porte sur les matières communes aux deux joueurs : débloquées pour chacun
 * (docs/adr/0048-defis-verrouilles.md) et cochées dans ses paramètres. Un joueur n'apprend jamais
 * les matières de l'autre.
 * Aucune logique ici : types, schémas des messages entrants et paramètres. Délai de reconnexion :
 * `MATCH_GRACE_MS`.
 */

export const DUEL_LIVES = 5;
export const DUEL_ROUNDS_TO_WIN = 2;
export const DUEL_ROUND_SECONDS = 150;
/** Temps par question ; écoulé : tir dévié. */
export const DUEL_QUESTION_SECONDS = 30;
/** Attente après un tir dévié (réponse fausse, « Je ne sais pas », temps écoulé). */
export const DUEL_MISS_PAUSE_MS = 2500;
/** Bonnes réponses d'affilée qui donnent un bouclier (un seul à la fois). */
export const DUEL_SHIELD_STREAK = 3;
/** Pause entre deux manches. */
export const DUEL_ROUND_BREAK_SECONDS = 6;
/** Partie ouverte que personne ne rejoint : elle expire. */
export const DUEL_OPEN_TTL_MS = 300_000;
/** Délai minimal entre deux parties ouvertes par un même joueur. */
export const DUEL_OPEN_COOLDOWN_MS = 5000;
/** Salon où les deux ne sont pas prêts : il est fermé au bout de ce temps. */
export const DUEL_SALON_TTL_MS = 300_000;
/** Discussion du salon : au plus `DUEL_CHAT_MAX` messages par fenêtre de `DUEL_CHAT_WINDOW_MS`, et un délai minimal entre deux. */
export const DUEL_CHAT_MAX = 6;
export const DUEL_CHAT_WINDOW_MS = 10_000;
export const DUEL_CHAT_GAP_MS = 700;
/** « Revanche ? » reste proposée ce temps. */
export const DUEL_REMATCH_TTL_MS = 60_000;

/** Salon (les deux joueurs avant la partie), partie, entre deux manches, fin. */
export type DuelPhase = 'lobby' | 'playing' | 'round-over' | 'over';
export type DuelSide = 'you' | 'opponent';

export interface DuelFighter {
  readonly id: string;
  readonly name: string;
  readonly hero: HeroId;
  readonly lives: number;
  readonly shield: boolean;
  readonly roundsWon: number;
  /** Connexion perdue : « Déconnecté… ». */
  readonly away: boolean;
}

export interface DuelQuestion extends QuestionRef {
  /** Numéro de la question du duel (la même pour les deux joueurs) : une réponse en retard est ignorée. */
  readonly seq: number;
  /** Fin du temps de réponse (horodatage ms du serveur). */
  readonly deadline: number;
}

/** Dernier tir (à animer) : touché, arrêté par le bouclier, ou dévié (mauvaise réponse, temps). */
export interface DuelShot {
  /** Numéro croissant dans le duel : un même tir n'est animé qu'une fois. */
  readonly n: number;
  readonly by: DuelSide;
  readonly outcome: 'hit' | 'blocked' | 'missed';
  /** Réponse juste et rapide : effet visuel seulement (aucun effet sur les vies ni les boucliers). */
  readonly critical: boolean;
}

/**
 * Phrase unique d'un duel pas encore possible : elle ne nomme aucune matière et ne dit pas qui ne
 * peut pas jouer laquelle.
 */
export const DUEL_LOCKED_MESSAGE = 'Pas de matière en commun avec ce joueur pour l’instant.';

/** Duel pas encore possible faute de matière commune (même contenu quel que soit le motif). */
export interface DuelLocked {
  /** L'autre joueur du duel demandé. */
  readonly to: string;
  /** Phrase à afficher (`DUEL_LOCKED_MESSAGE`). */
  readonly message: string;
}

/** Bilan personnel (jamais celui de l'adversaire). */
export interface DuelSummary {
  readonly hits: number;
  readonly shields: number;
  readonly correct: number;
}

/** État du duel vu par un joueur (`you`). */
export interface DuelView {
  readonly id: string;
  /** Matières communes aux deux joueurs (vide au salon : elles ne sont connues qu'au départ). */
  readonly subjects: readonly SubjectId[];
  readonly phase: DuelPhase;
  readonly you: DuelFighter;
  readonly opponent: DuelFighter;
  /** Numéro de la manche, à partir de 1. */
  readonly round: number;
  /** Fin de la manche (ou de la pause) ; null au salon et en fin de partie. */
  readonly deadline: number | null;
  /** La question en cours : la même pour les deux joueurs. */
  readonly question: DuelQuestion | null;
  /** J'ai déjà répondu faux à cette question : l'adversaire peut encore y répondre. */
  readonly answered: boolean;
  /** C'est moi qui ai ouvert la partie (je peux l'annuler ; l'autre peut quitter le salon). */
  readonly host: boolean;
  /** Salon : qui est prêt ; null une fois la partie lancée. */
  readonly ready: { readonly you: boolean; readonly opponent: boolean } | null;
  readonly lastShot: DuelShot | null;
  /** Gagnant de la manche terminée (`both` : égalité parfaite). */
  readonly roundWinner: DuelSide | 'both' | null;
  /** En fin de partie : `match` (jouée jusqu'au bout) ou `opponent-left` (aucun vainqueur). */
  readonly end: 'match' | 'opponent-left' | null;
  /** Vainqueur du match ; null en cas d'égalité ou de départ. */
  readonly winner: DuelSide | null;
  readonly summary: DuelSummary | null;
  /** Revanche proposée : qui l'a acceptée, et jusqu'à quand. */
  readonly rematch: { readonly deadline: number; readonly you: boolean; readonly opponent: boolean } | null;
}

/** Partie ouverte, telle que la voit un joueur (aucune matière : celles de l'hôte restent privées). */
export interface DuelOpenGame {
  readonly id: string;
  readonly host: { readonly id: string; readonly name: string; readonly hero: HeroId };
  /** C'est ma partie : j'attends qu'un joueur la rejoigne. */
  readonly mine: boolean;
}

/**
 * Discussion du salon : une liste fermée, validée par le serveur. Aucun texte libre n'est jamais
 * accepté ni transmis (enfants : sécurité, modération).
 */
export const DUEL_CHAT_MESSAGES = [
  { id: 'salut', text: 'Salut !' },
  { id: 'chance', text: 'Bonne chance !' },
  { id: 'pret', text: 'Prêt ?' },
  { id: 'bravo', text: 'Bien joué !' },
  { id: 'wave', text: '👋' },
  { id: 'smile', text: '😄' },
  { id: 'fire', text: '🔥' },
  { id: 'muscle', text: '💪' },
  { id: 'thumb', text: '👍' },
] as const;
export type DuelChatId = (typeof DUEL_CHAT_MESSAGES)[number]['id'];
const CHAT_IDS = DUEL_CHAT_MESSAGES.map((m) => m.id) as [DuelChatId, ...DuelChatId[]];
export const duelChatText = (id: DuelChatId): string => DUEL_CHAT_MESSAGES.find((m) => m.id === id)?.text ?? '';

/** Message du salon, tel qu'il arrive à chacun des deux joueurs (envoyeur compris). */
export interface DuelChat {
  readonly duelId: string;
  readonly from: DuelSide;
  readonly message: DuelChatId;
}

// ——— Messages client → serveur (validés) ———

/** Matières proposées par un joueur : celles qu'il a cochées (le serveur garde les débloquées). */
const SubjectsSchema = z.array(z.enum(SUBJECT_IDS)).max(SUBJECT_IDS.length);
export const DuelCreateSchema = z.object({ subjects: SubjectsSchema });
export type DuelCreate = z.infer<typeof DuelCreateSchema>;
/** Rejoindre : aucune matière n'est fournie, le serveur prend celles enregistrées avec le profil (pas de sondage). */
export const DuelJoinSchema = z.object({ duelId: z.uuid() });
export type DuelJoin = z.infer<typeof DuelJoinSchema>;
export const DuelReadySchema = z.object({ ready: z.boolean() });
export type DuelReady = z.infer<typeof DuelReadySchema>;
export const DuelChatSchema = z.object({ message: z.enum(CHAT_IDS) });
export type DuelChatMessage = z.infer<typeof DuelChatSchema>;
export const DuelAnswerSchema = z.object({ seq: z.number().int().nonnegative(), response: ResponseSchema });
export type DuelAnswer = z.infer<typeof DuelAnswerSchema>;

export interface DuelClientEvents {
  /** Ouvre une partie (remplace la précédente) dans mes matières cochées. */
  'duel:create': (msg: DuelCreate) => void;
  /** Rejoint la partie ouverte d'un joueur lié (avec les matières de son profil) : le salon s'ouvre pour les deux. */
  'duel:join': (msg: DuelJoin) => void;
  /** Salon : je suis prêt (ou plus). La partie part quand les deux le sont. */
  'duel:ready': (msg: DuelReady) => void;
  /** Salon : un message prédéfini. */
  'duel:chat': (msg: DuelChatMessage) => void;
  'duel:answer': (msg: DuelAnswer) => void;
  /** Accepte la revanche (elle part quand les deux l'ont acceptée). */
  'duel:rematch': () => void;
  /** Annule ma partie ouverte, quitte le salon, la partie ou le bilan. */
  'duel:leave': () => void;
}

export interface DuelServerEvents {
  duel: (view: DuelView) => void;
  /** Parties ouvertes visibles par ce joueur (la sienne comprise) ; renvoyées en entier à chaque changement. */
  'duel:games': (games: DuelOpenGame[]) => void;
  /** Message prédéfini du salon. */
  'duel:chat': (chat: DuelChat) => void;
  /** Rejoindre refusé : aucune matière commune. */
  'duel:locked': (msg: DuelLocked) => void;
  /** Duel effacé (salon fermé, départ). */
  'duel:closed': (duelId: string) => void;
}
