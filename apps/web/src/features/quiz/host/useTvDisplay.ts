import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { ClientToServerEvents, QuizHostView, ServerToClientEvents } from '@epicademie/shared';
import type { QuizHost } from './useQuizHost.ts';

type DisplaySocket = Socket<ServerToClientEvents, ClientToServerEvents>;

/** Jeton d'affichage : gardé le temps de l'onglet (`sessionStorage`) pour que la télé se reconnecte après un rechargement. */
const TOKEN_KEY = 'quiz.tv.jeton';
const readToken = (): string | undefined => {
  try {
    return sessionStorage.getItem(TOKEN_KEY) ?? undefined;
  } catch {
    return undefined;
  }
};
const writeToken = (token: string | null) => {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Stockage bloqué : après un rechargement, la télé affichera un nouveau code.
  }
};

export interface TvDisplay {
  /** `code` : en attente d'appairage ; `live` : liée à une salle ; `connecting` : connexion en cours. */
  readonly stage: 'connecting' | 'code' | 'live';
  readonly code: string | null;
  readonly message: string | null;
  /** Écran de partie (lecture seule) quand la télé est liée. */
  readonly host: QuizHost;
}

/**
 * Connexion d'une télé (`/tv`, docs/adr/0067-quiz-tv.md) : sans compte, elle reçoit un code à faire saisir sur le
 * téléphone de l'hôte, puis affiche la partie de sa salle. Elle ne commande rien (aucune action de l'hôte n'existe ici).
 */
export function useTvDisplay(): TvDisplay {
  const [stage, setStage] = useState<TvDisplay['stage']>('connecting');
  const [code, setCode] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [state, setState] = useState<{ view: QuizHostView | null; at: number }>({ view: null, at: 0 });
  const [message, setMessage] = useState<string | null>(null);
  // Un nouveau départ (salle terminée, jeton périmé, détachement) rouvre une connexion sans jeton.
  const [epoch, setEpoch] = useState(0);
  const socketRef = useRef<DisplaySocket | null>(null);

  useEffect(() => {
    const socket: DisplaySocket = io({
      // Le jeton est relu à chaque (re)connexion : une coupure reprend la même salle.
      auth: (give) => give({ display: { token: readToken() } }),
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;
    const restart = () => {
      writeToken(null);
      setState({ view: null, at: 0 });
      setCode(null);
      setStage('connecting');
      setEpoch((n) => n + 1);
    };
    socket.on('tv:code', (msg) => {
      setCode(msg.code);
      setStage('code');
      setMessage(null);
    });
    socket.on('tv:paired', ({ token, label: who }) => {
      writeToken(token);
      setLabel(who);
      setCode(null);
      setStage('live');
      setMessage(null);
    });
    socket.on('quiz:host', (view) => setState({ view, at: Date.now() }));
    socket.on('quiz:refused', (text) => setMessage(text));
    // Salle terminée ou expirée : tout est effacé, la télé repart d'un nouveau code.
    socket.on('quiz:closed', restart);
    socket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect') restart();
    });
    socket.on('connect_error', () => {
      // Refus du serveur (jeton périmé) : nouveau code. Coupure réseau : la reconnexion se fait seule.
      if (socket.active) setMessage('Connexion perdue… nouvelle tentative.');
      else restart();
    });
    socket.on('connect', () => setMessage(null));
    return () => {
      socketRef.current = null;
      socket.disconnect();
    };
  }, [epoch]);

  const unlink = useCallback(() => {
    socketRef.current?.emit('tv:unlink');
    writeToken(null);
    setState({ view: null, at: 0 });
    setCode(null);
    setStage('connecting');
    setEpoch((n) => n + 1);
  }, []);

  const none = () => undefined;
  const host: QuizHost = {
    view: state.view,
    receivedAt: state.at,
    message: null,
    closed: null,
    controls: false,
    screens: 0,
    display: { label, unlink },
    send: {
      configure: none,
      kick: none,
      move: none,
      start: none,
      pause: none,
      replay: none,
      close: none,
      plays: none,
      pair: none,
      reopen: none,
    },
  };
  return { stage, code, message, host };
}
