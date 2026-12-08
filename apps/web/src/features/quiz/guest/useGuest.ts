import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  type ClientToServerEvents,
  type QuizClosedReason,
  type QuizSeatView,
  type QuizSetup,
  type ServerToClientEvents,
} from '@epicademie/shared';

type GuestSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

/**
 * Jeton de place : gardé le temps de l'onglet seulement (`sessionStorage`, ni cookie ni `localStorage`), pour
 * retrouver sa place après un rechargement ou une mise en veille. Effacé dès que la partie se termine.
 */
const SESSION_KEY = 'quiz.place';

interface Session {
  readonly code: string;
  readonly token: string;
}

const readSession = (): Session | null => {
  try {
    const raw = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as Partial<Session> | null;
    return raw && typeof raw.code === 'string' && typeof raw.token === 'string'
      ? { code: raw.code, token: raw.token }
      : null;
  } catch {
    return null;
  }
};
const writeSession = (session: Session | null) => {
  try {
    if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Stockage bloqué : la place ne se retrouvera pas après un rechargement.
  }
};

/** Lettres du code seulement, en majuscules, 5 au plus (saisie tolérante : minuscules, espaces, tirets). */
export const cleanCode = (raw: string) =>
  raw
    .toUpperCase()
    .replace(new RegExp(`[^${ROOM_CODE_ALPHABET}]`, 'g'), '')
    .slice(0, ROOM_CODE_LENGTH);

/** Code du lien (`/rejoindre#BCDFG`) : il reste dans le fragment, qui ne part ni au serveur ni dans les journaux. */
export const codeFromLink = () => cleanCode(window.location.hash);

export interface Guest {
  /** `code` : à saisir ; `joining` : connexion en cours ; `live` : dans la salle ; `ended` : plus de place. */
  readonly stage: 'code' | 'joining' | 'live' | 'ended';
  readonly view: QuizSeatView | null;
  readonly receivedAt: number;
  /** Refus à montrer (code, salle pleine, pseudo…). */
  readonly error: string | null;
  readonly ended: QuizClosedReason | 'replaced' | 'unknown' | null;
  readonly join: (code: string) => void;
  readonly setup: (patch: QuizSetup) => void;
  readonly answer: (choice: number) => void;
  readonly leave: () => void;
  readonly again: () => void;
  readonly clearError: () => void;
}

/** Connexion d'un téléphone invité à la salle : sans compte, avec un jeton de place pour revenir. */
export function useGuest(auto?: string): Guest {
  const [stage, setStage] = useState<Guest['stage']>(() => (readSession() || auto ? 'joining' : 'code'));
  const [state, setState] = useState<{ view: QuizSeatView | null; at: number }>({ view: null, at: 0 });
  const [error, setError] = useState<string | null>(null);
  const [ended, setEnded] = useState<Guest['ended']>(null);
  const socketRef = useRef<GuestSocket | null>(null);
  const viewRef = useRef<QuizSeatView | null>(null);

  const stop = useCallback(() => {
    socketRef.current?.disconnect();
    socketRef.current = null;
  }, []);

  /** Ouvre la connexion : le jeton est relu à chaque (re)connexion, une coupure reprend la même place. */
  const open = useCallback(
    (code: string) => {
      stop();
      const socket: GuestSocket = io({
        // Le jeton est relu à chaque (re)connexion : une coupure reprend la même place.
        auth: (give) => {
          const saved = readSession();
          give({ guest: { code, token: saved?.code === code ? saved.token : undefined } });
        },
        transports: ['websocket', 'polling'],
      });
      socketRef.current = socket;
      socket.on('quiz:joined', ({ token }) => {
        writeSession({ code, token });
        setStage('live');
      });
      socket.on('quiz:seat', (view) => {
        viewRef.current = view;
        setState({ view, at: Date.now() });
        setStage('live');
      });
      socket.on('quiz:refused', (message) => setError(message));
      socket.on('quiz:closed', (reason) => {
        writeSession(null);
        stop();
        setEnded(reason);
        setStage('ended');
      });
      socket.on('replaced', () => {
        stop();
        setEnded('replaced');
        setStage('ended');
      });
      socket.on('connect_error', (err) => {
        // Refus du serveur (pas une coupure réseau : celle-ci se reconnecte seule).
        if (socket.active) return;
        const hadPlace = readSession() !== null;
        writeSession(null);
        stop();
        if (hadPlace) {
          setEnded('expired');
          setStage('ended');
        } else {
          setError(err.message);
          setStage('code');
        }
      });
    },
    [stop],
  );

  const connect = useCallback(
    (code: string) => {
      setError(null);
      setStage('joining');
      open(code);
    },
    [open],
  );

  // Rechargement : on retrouve sa place avec le jeton (l'étape « connexion » est déjà celle du départ).
  useEffect(() => {
    let session = readSession();
    // Hôte qui joue aussi : le code de sa salle est connu ; une place d'une autre salle ne sert plus.
    if (auto && session && session.code !== auto) {
      writeSession(null);
      session = null;
    }
    if (session) open(session.code);
    else if (auto) open(auto);
    return stop;
  }, [auto, open, stop]);

  const emit = <E extends keyof ClientToServerEvents>(event: E, ...args: Parameters<ClientToServerEvents[E]>) =>
    (socketRef.current?.emit as ((e: E, ...a: Parameters<ClientToServerEvents[E]>) => void) | undefined)?.(
      event,
      ...args,
    );

  return {
    stage,
    view: state.view,
    receivedAt: state.at,
    error,
    ended,
    join: (code) => connect(cleanCode(code)),
    setup: (patch) => {
      setError(null);
      emit('quiz:setup', patch);
    },
    answer: (choice) => {
      const index = viewRef.current?.clock?.index;
      if (index) emit('quiz:answer', { index, choice });
      // Vibration courte quand l'appareil sait le faire (absente de Safari sur iPhone).
      if ('vibrate' in navigator) navigator.vibrate(40);
    },
    leave: () => {
      emit('quiz:leave');
      writeSession(null);
      stop();
      setEnded('left');
      setStage('ended');
    },
    again: () => {
      writeSession(null);
      viewRef.current = null;
      setState({ view: null, at: 0 });
      setEnded(null);
      setError(null);
      setStage('code');
    },
    clearError: () => setError(null),
  };
}

/** Temps restant (ms), compté avec l'horloge du téléphone depuis l'arrivée de la vue ; figé en pause. */
export function useSeatRemaining(view: QuizSeatView | null, receivedAt: number): number {
  const [now, setNow] = useState(() => Date.now());
  const running = view?.clock && !view.paused;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [running, receivedAt]);
  if (!view?.clock) return 0;
  return Math.max(0, view.clock.remaining - (view.paused ? 0 : Math.max(0, now - receivedAt)));
}
