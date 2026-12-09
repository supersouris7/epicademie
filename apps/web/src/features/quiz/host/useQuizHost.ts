import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  QuizConfigSchema,
  type ClientToServerEvents,
  type QuizClosedReason,
  type QuizConfig,
  type QuizConfigurePatch,
  type QuizHostView,
  type ServerToClientEvents,
} from '@epicademie/shared';
import { safeStorage } from '../../../shared/lib/storage.ts';

type HostSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

/** Réglages de la dernière partie, gardés sur cet appareil (rien n'est enregistré côté serveur). */
const CONFIG_KEY = 'epicademie.quiz.config';

const savedConfig = (): QuizConfig | null => {
  try {
    const parsed = QuizConfigSchema.safeParse(JSON.parse(safeStorage.get(CONFIG_KEY) ?? 'null'));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
};

export interface QuizHost {
  readonly view: QuizHostView | null;
  /** Instant (ms, horloge de cet appareil) où la vue est arrivée : le temps restant se compte depuis. */
  readonly receivedAt: number;
  /** Dernier refus du serveur (lancement impossible…) ou erreur de connexion. */
  readonly message: string | null;
  readonly closed: QuizClosedReason | null;
  /** Commandes de l'hôte disponibles (faux sur une télé appairée : elle affiche seulement). */
  readonly controls: boolean;
  /** Nombre de télés qui affichent la salle (télécommande). */
  readonly screens: number;
  /** Télé appairée : libellé de l'hôte à montrer et détachement. */
  readonly display?: { readonly label: string; readonly unlink: () => void };
  readonly send: {
    readonly configure: (patch: QuizConfigurePatch) => void;
    readonly kick: (seatId: string) => void;
    readonly move: (seatId: string) => void;
    readonly start: () => void;
    readonly pause: (paused: boolean) => void;
    readonly replay: () => void;
    readonly close: () => void;
    /** L'hôte joue aussi (télé appairée requise) : sa télécommande ne reçoit plus la question. */
    readonly plays: () => void;
    /** Lie la télé qui affiche ce code à la salle (le libellé est montré sur la télé). */
    readonly pair: (code: string, label: string) => void;
    /** Rouvre une salle après une fermeture. */
    readonly reopen: () => void;
  };
}

/**
 * Connexion de l'écran de la famille au Quiz TV : ouvre (ou retrouve) la salle, reçoit la vue complète à chaque
 * changement et envoie les commandes de l'hôte. L'écran ne joue pas.
 */
export function useQuizHost({ screen = true }: { readonly screen?: boolean } = {}): QuizHost {
  const [state, setState] = useState<{ view: QuizHostView | null; at: number }>({ view: null, at: 0 });
  const [message, setMessage] = useState<string | null>(null);
  const [closed, setClosed] = useState<QuizClosedReason | null>(null);
  const [screens, setScreens] = useState(0);
  const socketRef = useRef<HostSocket | null>(null);

  useEffect(() => {
    const socket: HostSocket = io({ auth: { tv: true }, transports: ['websocket', 'polling'] });
    socketRef.current = socket;
    let restored = false;
    socket.on('connect', () => {
      setMessage(null);
      socket.emit('quiz:open', { screen });
    });
    socket.on('quiz:host', (view) => {
      setState({ view, at: Date.now() });
      setClosed(null);
      // Réglages de la dernière partie, reposés une fois sur une salle toute neuve.
      if (!restored && view.phase === 'lobby') {
        restored = true;
        const saved = savedConfig();
        if (saved) socket.emit('quiz:configure', saved);
      } else if (view.phase === 'lobby') {
        safeStorage.set(CONFIG_KEY, JSON.stringify(view.config));
      }
    });
    socket.on('quiz:refused', (text) => setMessage(text));
    socket.on('tv:screens', setScreens);
    socket.on('quiz:closed', (reason) => setClosed(reason));
    socket.on('connect_error', (err) => setMessage(err.message));
    return () => {
      socketRef.current = null;
      socket.disconnect();
    };
  }, []);

  const emit = useCallback(
    <E extends keyof ClientToServerEvents>(event: E, ...args: Parameters<ClientToServerEvents[E]>) => {
      setMessage(null);
      (socketRef.current?.emit as (e: E, ...a: Parameters<ClientToServerEvents[E]>) => void)(event, ...args);
    },
    [],
  );
  const send: QuizHost['send'] = {
    configure: (patch) => emit('quiz:configure', patch),
    kick: (seatId) => emit('quiz:kick', { seatId }),
    move: (seatId) => emit('quiz:move', { seatId }),
    start: () => emit('quiz:start'),
    pause: (paused) => emit('quiz:pause', { paused }),
    replay: () => emit('quiz:replay'),
    close: () => emit('quiz:close'),
    plays: () => emit('quiz:plays'),
    pair: (code, label) => emit('tv:pair', { code, label: label || undefined }),
    reopen: () => {
      setClosed(null);
      setState({ view: null, at: 0 });
      emit('quiz:open', { screen });
    },
  };
  return { view: state.view, receivedAt: state.at, message, closed, controls: true, screens, send };
}

/** Temps restant (ms) de la phase en cours, compté avec l'horloge de l'appareil ; figé pendant une pause. */
export function useRemaining(view: QuizHostView | null, receivedAt: number): number {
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
