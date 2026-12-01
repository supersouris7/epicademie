import { create } from 'zustand';
import type { Response } from '@epicademie/content';
import { MATCH_GRACE_MS, type DuelInvite, type DuelLocked, type DuelView, type SubjectId } from '@epicademie/shared';
import { useRealtime } from '../realtime/index.ts';

/**
 * Duel à distance côté appareil (docs/adr/0040) : l'état reçu du serveur, sur la connexion temps
 * réel de l'application. Le serveur fait foi : rien n'est calculé ici. Après une coupure de plus de
 * 30 s (la place n'est plus gardée), le duel en mémoire est effacé à la reconnexion.
 */

type Socket = NonNullable<ReturnType<typeof useRealtime.getState>['socket']>;

/** Pourquoi le duel attendu a disparu. */
export type DuelNotice = { readonly kind: 'unavailable'; readonly name: string } | { readonly kind: 'not-started' };

interface DuelData {
  readonly view: DuelView | null;
  /** Invitation reçue, en attente de ma réponse. */
  readonly invite: DuelInvite | null;
  /** Invitation que j'ai acceptée, avant le début de la partie. */
  readonly accepted: DuelInvite | null;
  /** Mes matières débloquées, demandées pour défier ce joueur. */
  readonly subjects: { readonly to: string; readonly subjects: readonly SubjectId[] } | null;
  readonly refusal: DuelLocked | null;
  readonly notice: DuelNotice | null;
  /** Ma connexion est coupée. */
  readonly offline: boolean;
  /** Dernier défi envoyé : le serveur impose un délai avant le suivant. */
  readonly challengedAt: number | null;
}

interface DuelState extends DuelData {
  readonly askSubjects: (to: string) => void;
  readonly challenge: (to: string, subject: SubjectId) => void;
  readonly respond: (accept: boolean) => void;
  /** Renonce à l'invitation acceptée tant que la partie n'a pas commencé. */
  readonly cancelAccepted: () => void;
  readonly answer: (seq: number, response: Response) => void;
  readonly rematch: () => void;
  readonly leave: () => void;
}

const EMPTY: DuelData = {
  view: null,
  invite: null,
  accepted: null,
  subjects: null,
  refusal: null,
  notice: null,
  offline: false,
  challengedAt: null,
};

const socket = () => useRealtime.getState().socket;

export const useDuel = create<DuelState>((set, get) => ({
  ...EMPTY,
  askSubjects(to) {
    set({ subjects: null, refusal: null, notice: null });
    socket()?.emit('duel:subjects', { to });
  },
  challenge(to, subject) {
    set({ refusal: null, notice: null, challengedAt: Date.now() });
    socket()?.emit('duel:challenge', { to, subject });
  },
  respond(accept) {
    const { invite } = get();
    if (!invite) return;
    set({ invite: null, accepted: accept ? invite : null, refusal: null, notice: null });
    socket()?.emit('duel:respond', { duelId: invite.duelId, accept });
  },
  cancelAccepted() {
    const { accepted } = get();
    if (!accepted) return;
    set({ accepted: null });
    socket()?.emit('duel:respond', { duelId: accepted.duelId, accept: false });
  },
  answer: (seq, response) => socket()?.emit('duel:answer', { seq, response }),
  rematch: () => socket()?.emit('duel:rematch'),
  leave() {
    set({ view: null, refusal: null, notice: null });
    socket()?.emit('duel:leave');
  },
}));

/** Duel effacé par le serveur : ce qui s'y rapportait disparaît. */
function closed(s: DuelData, duelId: string): Partial<DuelData> {
  const next: { -readonly [K in keyof DuelData]?: DuelData[K] } = {};
  if (s.view?.id === duelId) {
    next.view = null;
    // Invitation envoyée puis refusée ou expirée.
    if (s.view.phase === 'lobby') next.notice = { kind: 'unavailable', name: s.view.opponent.name };
  }
  if (s.invite?.duelId === duelId) next.invite = null;
  if (s.accepted?.duelId === duelId) {
    next.accepted = null;
    next.notice = { kind: 'not-started' };
  }
  return next;
}

/** Écoute les messages du Duel sur une nouvelle connexion. */
function listen(connection: Socket) {
  let cutAt: number | null = null;
  const set = useDuel.setState;
  connection.on('duel', (view) => {
    set({ view, accepted: null, subjects: null, refusal: null, notice: null });
    if (useDuel.getState().invite?.duelId === view.id) set({ invite: null });
    // Exposé pour les tests de bout en bout (lecture seule).
    (window as unknown as { __duel?: DuelView }).__duel = view;
  });
  connection.on('duel:invite', (invite) => {
    if (useDuel.getState().accepted?.duelId !== invite.duelId) set({ invite });
  });
  connection.on('duel:subjects', (subjects) => set({ subjects }));
  connection.on('duel:locked', (refusal) => set({ refusal, accepted: null }));
  connection.on('duel:closed', (duelId) => set((s) => closed(s, duelId)));
  connection.on('disconnect', () => {
    cutAt ??= Date.now();
    set({ offline: true });
  });
  // Reconnexion : le serveur renvoie ensuite le duel s'il existe encore.
  connection.on('connect', () => {
    const expired = cutAt !== null && Date.now() - cutAt > MATCH_GRACE_MS;
    cutAt = null;
    set(expired ? EMPTY : { offline: false });
  });
}

// La connexion suit le profil choisi (module « realtime ») : à chaque changement, le duel repart de zéro.
useRealtime.subscribe((state, previous) => {
  if (state.socket === previous.socket) return;
  useDuel.setState(EMPTY);
  if (state.socket) listen(state.socket);
});
