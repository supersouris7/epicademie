import { create } from 'zustand';
import type { Response } from '@epicademie/content';
import {
  MATCH_GRACE_MS,
  type DuelChat,
  type DuelChatId,
  type DuelLocked,
  type DuelOpenGame,
  type DuelView,
  type SubjectId,
} from '@epicademie/shared';
import { useRealtime } from '../realtime/index.ts';

/**
 * Duel à distance côté appareil (docs/adr/0040, docs/adr/0060) : l'état reçu du serveur, sur la
 * connexion temps réel de l'application. Le serveur fait foi : rien n'est calculé ici. Après une
 * coupure de plus de 30 s (la place n'est plus gardée), le duel en mémoire est effacé à la reconnexion.
 */

type Socket = NonNullable<ReturnType<typeof useRealtime.getState>['socket']>;

/** Pourquoi le salon attendu a disparu : l'autre joueur est parti. */
export interface DuelNotice {
  readonly kind: 'left';
  readonly name: string;
}

/** Message du salon, tel que montré (les derniers seulement, jamais conservés ailleurs que dans cet écran). */
export interface ChatLine {
  readonly n: number;
  readonly from: DuelChat['from'];
  readonly message: DuelChatId;
}

/** Messages du salon gardés à l'écran. */
const CHAT_KEPT = 20;

interface DuelData {
  readonly view: DuelView | null;
  /** Parties ouvertes visibles (la mienne comprise), renvoyées en entier par le serveur. */
  readonly games: readonly DuelOpenGame[];
  /** Discussion du salon en cours. */
  readonly chat: readonly ChatLine[];
  readonly refusal: DuelLocked | null;
  readonly notice: DuelNotice | null;
  /** Ma connexion est coupée. */
  readonly offline: boolean;
  /** Dernière partie ouverte : le serveur impose un délai avant la suivante. */
  readonly createdAt: number | null;
}

interface DuelState extends DuelData {
  /** Ouvre une partie dans mes matières actives (cochées et entraînées). */
  readonly create: (subjects: readonly SubjectId[]) => void;
  /** Rejoint la partie d'un joueur ; mes matières actives partent avec. */
  readonly join: (duelId: string, subjects: readonly SubjectId[]) => void;
  readonly ready: (ready: boolean) => void;
  /** Message prédéfini du salon. */
  readonly say: (message: DuelChatId) => void;
  readonly answer: (seq: number, response: Response) => void;
  readonly rematch: () => void;
  /** Annule ma partie ouverte, quitte le salon, la partie ou le bilan. */
  readonly leave: () => void;
}

const EMPTY: DuelData = {
  view: null,
  games: [],
  chat: [],
  refusal: null,
  notice: null,
  offline: false,
  createdAt: null,
};

const socket = () => useRealtime.getState().socket;

export const useDuel = create<DuelState>((set) => ({
  ...EMPTY,
  create(subjects) {
    set({ refusal: null, notice: null, createdAt: Date.now() });
    socket()?.emit('duel:create', { subjects: [...subjects] });
  },
  join(duelId, subjects) {
    set({ refusal: null, notice: null });
    socket()?.emit('duel:join', { duelId, subjects: [...subjects] });
  },
  ready: (ready) => socket()?.emit('duel:ready', { ready }),
  say: (message) => socket()?.emit('duel:chat', { message }),
  answer: (seq, response) => socket()?.emit('duel:answer', { seq, response }),
  rematch: () => socket()?.emit('duel:rematch'),
  leave() {
    set({ view: null, chat: [], refusal: null, notice: null });
    socket()?.emit('duel:leave');
  },
}));

/** Duel effacé par le serveur : ce qui s'y rapportait disparaît. */
function closed(s: DuelData, duelId: string): Partial<DuelData> {
  if (s.view?.id !== duelId) return {};
  // Salon fermé : l'autre joueur est parti (ou a annulé).
  const left = s.view.phase === 'lobby' ? { notice: { kind: 'left', name: s.view.opponent.name } as const } : {};
  return { view: null, chat: [], ...left };
}

/** Écoute les messages du Duel sur une nouvelle connexion. */
function listen(connection: Socket) {
  let cutAt: number | null = null;
  let lines = 0;
  const set = useDuel.setState;
  connection.on('duel', (view) => {
    // Un autre duel (revanche, nouveau salon) : la discussion repart de zéro.
    set((s) => ({ view, chat: s.view?.id === view.id ? s.chat : [], refusal: null, notice: null }));
    // Exposé pour les tests de bout en bout (lecture seule).
    (window as unknown as { __duel?: DuelView }).__duel = view;
  });
  connection.on('duel:games', (games) => set({ games }));
  connection.on('duel:chat', ({ duelId, from, message }) =>
    set((s) => (s.view?.id === duelId ? { chat: [...s.chat, { n: ++lines, from, message }].slice(-CHAT_KEPT) } : {})),
  );
  connection.on('duel:locked', (refusal) => set({ refusal }));
  connection.on('duel:closed', (duelId) => set((s) => closed(s, duelId)));
  connection.on('disconnect', () => {
    cutAt ??= Date.now();
    set({ offline: true });
  });
  // Reconnexion : le serveur renvoie ensuite la liste et le duel s'il existe encore.
  connection.on('connect', () => {
    const expired = cutAt !== null && Date.now() - cutAt > MATCH_GRACE_MS;
    cutAt = null;
    set(expired ? EMPTY : { offline: false, games: [] });
  });
}

// La connexion suit le profil choisi (module « realtime ») : à chaque changement, le duel repart de zéro.
useRealtime.subscribe((state, previous) => {
  if (state.socket === previous.socket) return;
  useDuel.setState(EMPTY);
  if (state.socket) listen(state.socket);
});
