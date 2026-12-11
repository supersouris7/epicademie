import { z } from 'zod';
import { GRADES, type Grade } from './grades.ts';
import type { Level } from './play.ts';
import { AVATAR_IDS } from './profile.ts';
import { SUBJECT_IDS, type SubjectId } from './subjects.ts';

/**
 * Contrats des salles et du Quiz TV (docs/adr/0067-quiz-tv.md) : un écran de la famille
 * ouvre une salle, des téléphones la rejoignent par un code (invités sans compte, pseudo temporaire).
 * Aucune logique ici : types, schémas des messages entrants, listes fixes et durées.
 */

// ——— Durées et limites ———

/** Reconnexion : la place d'un joueur déconnecté est gardée ce temps (Duel et Quiz, ADR 0016). */
export const MATCH_GRACE_MS = 30_000;
/**
 * Écran hôte déconnecté : la partie est en pause ; la salle ferme pour tous s'il ne revient pas
 * dans ce délai (autant que l'inactivité) — un écran coupé ne perd plus la partie en 60 s.
 */
export const ROOM_HOST_GRACE_MS = 15 * 60_000;
/** Téléphone arrivé sans avoir choisi pseudo et niveau dans ce délai : sa place est libérée. */
export const SEAT_SETUP_MS = 2 * 60_000;
/** Salle jamais lancée : fermée au bout de ce délai. */
export const ROOM_LOBBY_TTL_MS = 10 * 60_000;
/** Salle sans activité : fermée au bout de ce délai. */
export const ROOM_IDLE_TTL_MS = 15 * 60_000;
/** Durée de vie maximale d'une salle. */
export const ROOM_MAX_TTL_MS = 2 * 60 * 60_000;
/** Codes faux acceptés par adresse IP dans la fenêtre ; ensuite, refus pendant une fenêtre. */
export const CODE_ATTEMPT_LIMIT = 10;
export const CODE_ATTEMPT_WINDOW_MS = 10 * 60_000;

// ——— Code de salle ———

/** 19 consonnes : sans voyelles (aucun mot formé), sans L ni Y (lecture sur une télévision). */
export const ROOM_CODE_ALPHABET = 'BCDFGHJKMNPQRSTVWXZ';
export const ROOM_CODE_LENGTH = 5;

// ——— Appairage d'une télé (docs/adr/0067-quiz-tv.md, section « Appairage ») ———

/** Code d'appairage affiché par la télé : 24 caractères sans ambiguïté (ni 0/O, 1/I/L, 2/Z, 5/S, 8/B, 7). */
export const TV_CODE_ALPHABET = 'ACDEFGHJKMNPQRTUVWXY3469';
export const TV_CODE_LENGTH = 4;
/** Durée d'un code d'appairage : la télé en affiche un nouveau ensuite. */
export const TV_CODE_TTL_MS = 2 * 60_000;
/** Code saisi, rendu tolérant (minuscules, espaces, tirets) : lettres du code seulement, 4 au plus. */
export const cleanTvCode = (raw: string) =>
  raw
    .toUpperCase()
    .replace(new RegExp(`[^${TV_CODE_ALPHABET}]`, 'g'), '')
    .slice(0, TV_CODE_LENGTH);

/** Authentification d'une télé : sans jeton (nouveau code) ou avec le jeton d'affichage reçu à l'appairage. */
export const DisplayAuthSchema = z.object({ token: z.string().min(20).max(64).optional() });
export type DisplayAuth = z.infer<typeof DisplayAuthSchema>;

/** Libellé de l'hôte montré sur la télé appairée (nom d'un profil) : lettres, chiffres, espaces, tirets. */
export const TvLabelSchema = z
  .string()
  .trim()
  .max(24)
  .regex(/^[\p{L}\p{N} '’-]*$/u);

/** Hôte : saisit le code affiché par la télé. */
export const TvPairSchema = z.object({ code: z.string().max(16), label: TvLabelSchema.optional() });
export type TvPair = z.infer<typeof TvPairSchema>;
export const ROOM_MAX_SEATS = 10;
/**
 * Créations de places acceptées par adresse IP dans la fenêtre (autant que de places, reprise par jeton
 * toujours possible) : un détenteur du code ne peut pas enchaîner arrivées et départs pour remplir la salle.
 */
export const SEAT_CREATE_WINDOW_MS = 10 * 60_000;

/** Saisie d'un code (minuscules et espaces autour tolérés). */
export const RoomCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(new RegExp(`^[${ROOM_CODE_ALPHABET}]{${ROOM_CODE_LENGTH}}$`), `Code à ${ROOM_CODE_LENGTH} lettres`);

// ——— Invités ———

/** Pseudos suggérés par le téléphone (le joueur peut en taper un autre, filtré par le serveur). */
export const GUEST_PSEUDOS = [
  'Renard bleu',
  'Panda turbo',
  'Hibou malin',
  'Tigre cosmique',
  'Loutre rapide',
  'Koala zen',
  'Lama ninja',
  'Pingouin rusé',
  'Comète',
  'Licorne 3000',
  'Dauphin rouge',
  'Faucon gris',
  'Castor jaune',
  'Dragon vert',
  'Hérisson bleu',
  'Colibri violet',
  'Bison rouge',
  'Écureuil roux',
  'Narval gris',
  'Poussin jaune',
] as const;

/** Avatars proposés : les portraits du jeu. */
export const GUEST_AVATARS: readonly string[] = AVATAR_IDS;

export const PSEUDO_MIN = 2;
export const PSEUDO_MAX = 14;
/** Message unique pour tout pseudo refusé (grossier, déjà pris, mal formé) : aucun indice sur la raison. */
export const PSEUDO_REFUSED = 'Ce pseudo n’est pas possible, essaie un autre.';

/**
 * Forme d'un pseudo (le filtre des mots interdits est côté serveur seulement) : 2 à 14 caractères,
 * lettres latines (accents compris), chiffres, espaces et tirets ; ni `@`, ni suite de 5 chiffres ou plus.
 * Alphabet latin seulement : des lettres d'autres alphabets (ex. « р » cyrillique) contourneraient le filtre.
 */
export const PseudoSchema = z
  .string()
  .transform((s) => s.trim().replace(/\s+/g, ' '))
  .pipe(
    z
      .string()
      .min(PSEUDO_MIN)
      .max(PSEUDO_MAX)
      .regex(/^[\p{Script=Latin}0-9 -]+$/u)
      .refine((s) => !/\d{5,}/.test(s)),
  );

/**
 * Connexion temps réel d'un téléphone sans compte : le code de la salle, puis, pour retrouver sa
 * place après une coupure, le jeton reçu dans `quiz:joined`. Le format du code n'est pas imposé
 * ici : un code mal formé compte comme un code faux. Le client garde le jeton en `sessionStorage`
 * seulement, et doit le joindre à chaque reconnexion (option `auth` sous forme de fonction).
 */
export const GuestAuthSchema = z.object({
  code: z.string().max(16),
  token: z.string().max(64).optional(),
});
export type GuestAuth = z.infer<typeof GuestAuthSchema>;

// ——— Réglages et équipes ———

/** Rythmes : secondes pour répondre. */
export const QUIZ_PACES = { calme: 30, normal: 20, rapide: 12 } as const;
export type QuizPace = keyof typeof QUIZ_PACES;
export const QUIZ_COUNTS = [5, 10, 15] as const;
export const QUIZ_MODES = ['solo', 'teams'] as const;
export type QuizMode = (typeof QUIZ_MODES)[number];
export const QUIZ_SPLITS = ['auto', 'choice'] as const;
export type QuizSplit = (typeof QUIZ_SPLITS)[number];
export const QUIZ_TEAM_COUNTS = [2, 3, 4] as const;
/** Pause entre la question et le classement (résultat affiché). */
/** Questions au plus dans une partie : 15 demandées, arrondies au multiple de 7 niveaux. */
export const QUIZ_MAX_QUESTIONS = 21;
export const QUIZ_REVEAL_SECONDS = 6;
export const QUIZ_RANKING_SECONDS = 5;
/** Annonce du niveau qui joue, avant chaque question. */
export const QUIZ_ANNOUNCE_SECONDS = 3;
/** Points : 500 pour une bonne réponse, jusqu'à 500 de plus selon la rapidité. */
export const QUIZ_BASE_POINTS = 500;
export const QUIZ_SPEED_POINTS = 500;

export const QUIZ_TEAMS = ['dragons', 'requins', 'lezards', 'abeilles'] as const;
export type QuizTeam = (typeof QUIZ_TEAMS)[number];
export const QUIZ_TEAM_INFO: Record<
  QuizTeam,
  { readonly name: string; readonly color: string; readonly emoji: string }
> = {
  dragons: { name: 'Dragons', color: '#ff7a45', emoji: '🐉' },
  requins: { name: 'Requins', color: '#4fb3ff', emoji: '🦈' },
  lezards: { name: 'Lézards', color: '#6ddc5c', emoji: '🦎' },
  abeilles: { name: 'Abeilles', color: '#ffd23f', emoji: '🐝' },
};

/** Réglages de l'hôte (le niveau n'en fait plus partie : chaque joueur choisit le sien). */
export const QuizConfigSchema = z.object({
  subjects: z.array(z.enum(SUBJECT_IDS)).min(1).max(SUBJECT_IDS.length),
  questions: z.union([z.literal(5), z.literal(10), z.literal(15)]),
  pace: z.enum(['calme', 'normal', 'rapide']),
  mode: z.enum(QUIZ_MODES),
  teams: z.union([z.literal(2), z.literal(3), z.literal(4)]),
  split: z.enum(QUIZ_SPLITS),
});
export type QuizConfig = z.infer<typeof QuizConfigSchema>;
export const DEFAULT_QUIZ_CONFIG: QuizConfig = {
  subjects: ['maths', 'histoire', 'sciences'],
  questions: 10,
  pace: 'normal',
  mode: 'solo',
  teams: 2,
  split: 'auto',
};

// ——— Quiz TV ———

/** Question à régénérer côté écran de l'hôte (déterministe pour ces trois valeurs). */
export interface QuestionRef {
  readonly skillId: string;
  readonly level: Level;
  readonly seed: number;
}

/** Salon, annonce du niveau, question, résultat, classement, fin de partie. */
export type QuizPhase = 'lobby' | 'announce' | 'question' | 'reveal' | 'ranking' | 'over';

/** Place d'une salle telle qu'elle est présentée. */
export interface QuizIdentity {
  readonly seatId: string;
  /** Pseudo accepté (vide tant que le joueur n'en a pas choisi). */
  readonly name: string;
  /** Portrait (voir `AVATAR_IDS`). */
  readonly avatar: string;
  /** Niveau choisi en arrivant (null tant qu'il ne l'a pas fait). */
  readonly grade: Grade | null;
  /** Équipe (variante en équipes), sinon null. */
  readonly team: QuizTeam | null;
}

/** Joueur vu par l'écran hôte. */
export interface QuizPlayer extends QuizIdentity {
  /** Connexion perdue : « Déconnecté… ». */
  readonly away: boolean;
  readonly score: number;
  /** Points de la dernière question (phases `reveal` et `ranking`). */
  readonly gain: number;
  /** Place au classement avant la dernière question (animation des montées). */
  readonly previousRank: number;
  /** Peut répondre à la question en cours (son niveau est visé) et a répondu. */
  readonly answered: boolean;
  /** Plus longue série de bonnes réponses d'affilée. */
  readonly bestStreak: number;
}

/** Mises en valeur de fin de partie. */
export const QUIZ_AWARDS = ['fastest', 'streak'] as const;
export type QuizAward = (typeof QUIZ_AWARDS)[number];

export interface QuizHighlight {
  readonly award: QuizAward;
  readonly seatId: string;
  /** Millisecondes (`fastest`) ou bonnes réponses d'affilée (`streak`). */
  readonly value: number;
}

export interface QuizClock {
  /** Numéro de la question, à partir de 1. */
  readonly index: number;
  readonly total: number;
  /** Temps restant dans la phase en cours (ms) à l'envoi : le client compte avec sa propre horloge. */
  readonly remaining: number;
  /** Durée de la phase (ms), pour la jauge. */
  readonly duration: number;
}

/** Résultat d'une question, envoyé à l'écran hôte à la révélation. */
export interface QuizReveal {
  /** Indice de la bonne réponse (dans les réponses affichées). */
  readonly correct: number;
  /** Joueurs par réponse. */
  readonly counts: readonly number[];
  /** Explication courte. */
  readonly explanation: string;
}

export interface QuizTeamScore {
  readonly team: QuizTeam;
  /** Moyenne des membres, ramenée au nombre de questions de la partie (voir `teamScore`). */
  readonly score: number;
  readonly previousScore: number;
  readonly members: readonly string[];
}

/** Vue complète, envoyée à l'écran hôte seulement. */
export interface QuizHostView {
  readonly code: string;
  readonly phase: QuizPhase;
  readonly paused: boolean;
  readonly config: QuizConfig;
  /** Joueurs ayant choisi pseudo et niveau (les places en cours d'arrivée ne sont pas montrées). */
  readonly players: readonly QuizPlayer[];
  /** Places occupées, arrivées en cours comprises (limite de 10). */
  readonly seats: number;
  /** Niveaux présents, dans l'ordre de la scolarité. */
  readonly levels: readonly Grade[];
  /** Nombre de questions réellement jouées (arrondi au multiple du nombre de niveaux). */
  readonly total: number;
  readonly clock: QuizClock | null;
  /** Niveau qui joue la question en cours (phases `announce` à `reveal`). */
  readonly target: Grade | null;
  /** Matière de la question en cours. */
  readonly subject: SubjectId | null;
  /** Question à afficher (phases `question` et `reveal`). */
  readonly question: QuestionRef | null;
  /** Joueurs du niveau visé. */
  readonly expected: number;
  readonly reveal: QuizReveal | null;
  /** Scores d'équipe ; vide en chacun pour soi. */
  readonly teams: readonly QuizTeamScore[];
  /** Renseignées en fin de partie. */
  readonly highlights: readonly QuizHighlight[];
}

/** Équipe proposée à un téléphone qui choisit la sienne. */
export interface QuizTeamChoice {
  readonly team: QuizTeam;
  readonly members: number;
  /** Trop pleine : 2 joueurs de plus que la plus petite. */
  readonly full: boolean;
}

/** Vue personnelle d'un téléphone : rien sur les autres joueurs. */
export interface QuizSeatView {
  readonly code: string;
  readonly phase: QuizPhase;
  /** Partie en pause : le temps restant ne s'écoule plus. */
  readonly paused: boolean;
  readonly mode: QuizMode;
  readonly me: QuizIdentity;
  /** Pseudo et niveau choisis : le joueur est dans la partie. */
  readonly joined: boolean;
  /** Au salon en « chacun choisit » : équipes disponibles. */
  readonly teamChoices: readonly QuizTeamChoice[] | null;
  readonly clock: QuizClock | null;
  /** Niveau qui joue la question en cours. */
  readonly target: Grade | null;
  /** Son niveau est visé : la manette est active. */
  readonly active: boolean;
  /** Réponses possibles (2 à 4), sans les libellés sauf demande du joueur. */
  readonly choices: number;
  /** Libellés des réponses, seulement si le joueur les a demandés. */
  readonly options: readonly string[] | null;
  readonly answered: boolean;
  readonly answer: number | null;
  /** Son résultat, en phase `reveal` ou `ranking`. */
  readonly result: {
    readonly correct: boolean;
    readonly points: number;
    /** Indice de la bonne réponse. */
    readonly right: number;
  } | null;
  readonly score: number;
  readonly streak: number;
  /** Sa place et celle de son équipe, quand elles sont connues. */
  readonly rank: { readonly position: number; readonly of: number } | null;
  readonly teamRank: { readonly position: number; readonly of: number } | null;
  /** Ses mises en valeur, en fin de partie. */
  readonly awards: readonly QuizAward[];
  readonly labels: boolean;
}

/** Fin de la session pour un téléphone ou un écran : il vide son jeton. */
export type QuizClosedReason = 'host' | 'expired' | 'host-left' | 'kicked' | 'left' | 'disconnected';

// ——— Messages client → serveur (validés) ———

export const QuizConfigurePatchSchema = QuizConfigSchema.partial();
export type QuizConfigurePatch = z.infer<typeof QuizConfigurePatchSchema>;
export const QuizKickSchema = z.object({ seatId: z.uuid() });
export type QuizKick = z.infer<typeof QuizKickSchema>;
/** Hôte : change un joueur d'équipe d'un clic (équipe suivante). */
export const QuizMoveSchema = z.object({ seatId: z.uuid() });
export type QuizMove = z.infer<typeof QuizMoveSchema>;
/** Ouverture de la salle : un écran de partie voit la question, une télécommande ne la reçoit jamais. */
export const QuizOpenSchema = z.object({ screen: z.boolean().optional() }).optional();
export type QuizOpen = z.infer<typeof QuizOpenSchema>;
export const QuizPauseSchema = z.object({ paused: z.boolean() });
export type QuizPause = z.infer<typeof QuizPauseSchema>;

/** Téléphone : pseudo (filtré par le serveur), avatar, niveau, équipe, libellés. Aucun autre texte libre. */
export const QuizSetupSchema = z.object({
  pseudo: PseudoSchema.optional(),
  avatar: z
    .string()
    .refine((a) => GUEST_AVATARS.includes(a), 'Avatar inconnu')
    .optional(),
  grade: z.enum(GRADES).optional(),
  team: z.enum(QUIZ_TEAMS).optional(),
  /** Voir les réponses sur le téléphone (accessibilité) : permis à tout moment. */
  labels: z.boolean().optional(),
});
export type QuizSetup = z.infer<typeof QuizSetupSchema>;

export const QuizAnswerSchema = z.object({
  /** Numéro de la question répondue (une réponse en retard est ignorée). */
  index: z.number().int().min(1).max(QUIZ_MAX_QUESTIONS),
  choice: z.number().int().min(0).max(3),
});
export type QuizAnswer = z.infer<typeof QuizAnswerSchema>;

export interface QuizClientEvents {
  // Écran hôte (écran de la famille).
  /** `screen` : cet appareil est l'écran de la partie (il reçoit la question) ; sinon c'est une télécommande. */
  'quiz:open': (msg?: QuizOpen) => void;
  'quiz:configure': (msg: QuizConfigurePatch) => void;
  'quiz:kick': (msg: QuizKick) => void;
  'quiz:move': (msg: QuizMove) => void;
  /** Lance la partie depuis le salon. */
  'quiz:start': () => void;
  'quiz:pause': (msg: QuizPause) => void;
  /** « Rejouer » : retour au salon avec les mêmes joueurs, salle rouverte. */
  'quiz:replay': () => void;
  'quiz:close': () => void;
  /** Hôte (connecté) : il joue aussi ; il ne reçoit plus jamais la question (une télé doit être appairée). */
  'quiz:plays': () => void;
  /** Hôte (connecté) : lie la télé qui affiche ce code à sa salle. */
  'tv:pair': (msg: TvPair) => void;
  /** Télé appairée : se détache (la seule commande d'une télé, qui ne touche qu'elle-même). */
  'tv:unlink': () => void;
  // Téléphones (invités).
  'quiz:setup': (msg: QuizSetup) => void;
  'quiz:answer': (msg: QuizAnswer) => void;
  'quiz:leave': () => void;
}

export interface QuizServerEvents {
  /** Télé non appairée : code à afficher, valable `ttl` ms. */
  'tv:code': (msg: { readonly code: string; readonly ttl: number }) => void;
  /** Télé appairée : jeton d'affichage (lié à la salle, à garder en `sessionStorage`) et libellé de l'hôte. */
  'tv:paired': (msg: { readonly token: string; readonly label: string }) => void;
  /** Hôte : nombre de télés qui affichent sa salle. */
  'tv:screens': (count: number) => void;
  'quiz:host': (view: QuizHostView) => void;
  'quiz:seat': (view: QuizSeatView) => void;
  /** Place obtenue ; `token` sert à la reprendre après une coupure. */
  'quiz:joined': (msg: { readonly seatId: string; readonly token: string }) => void;
  /** Refus d'un réglage ou d'une action (pseudo, équipe, lancement) ; message à afficher tel quel. */
  'quiz:refused': (message: string) => void;
  'quiz:closed': (reason: QuizClosedReason) => void;
}

/** Texte enrichi (`{3/4}`, `**gras**`, `^2`) en texte simple, pour l'affichage léger d'un téléphone. */
export const plainRich = (text: string): string =>
  text
    .replace(/\{([^{}/]+)\/([^{}]+)\}/g, '$1/$2')
    .replace(/\*\*/g, '')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³');
