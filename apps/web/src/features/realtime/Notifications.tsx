import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { useRealtime, type Notice } from './store.ts';
import { useInGame } from './useInGame.ts';
import { PlayerPortrait } from './PlayerPortrait.tsx';
import { useSession } from '../../shared/lib/session.ts';
import { HeroFace } from '../../shared/battle/HeroFace.tsx';

/**
 * Notifications en haut de l'écran : messages des autres joueurs et arrivées. (Les invitations au
 * duel ont leur propre carte : `DuelInvitations`.)
 */
export function Notifications() {
  const notices = useRealtime((s) => s.notices);
  const inGame = useInGame();
  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-[60] mx-auto flex max-w-md flex-col gap-2 px-3 ${inGame ? 'top-1' : 'top-2'}`}
    >
      <AnimatePresence>
        {notices.map((n) => (
          <NoticeCard key={n.id} notice={n} inGame={inGame} />
        ))}
      </AnimatePresence>
    </div>
  );
}

/** Durée d'affichage de « X est connecté(e) » : plus courte en partie. */
const ONLINE_NOTICE_MS = { menu: 4000, game: 2500 } as const;

function NoticeCard({ notice, inGame }: { readonly notice: Notice; readonly inGame: boolean }) {
  const navigate = useNavigate();
  const dismiss = useRealtime((s) => s.dismiss);
  // Un message ou une arrivée s'efface seul.
  useEffect(() => {
    const t = window.setTimeout(
      () => dismiss(notice.id),
      notice.kind === 'online' ? ONLINE_NOTICE_MS[inGame ? 'game' : 'menu'] : 6000,
    );
    return () => window.clearTimeout(t);
  }, [notice, dismiss, inGame]);
  if (notice.kind === 'online') {
    const p = notice.player;
    const label = (
      <>
        <span className="font-display tracking-wide">{p.name}</span> est connecté(e)
      </>
    );
    // En partie : une simple pastille, sans toucher possible (rien ne gêne les réponses).
    if (inGame) {
      return (
        <motion.div
          layout
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.95 }}
          exit={{ opacity: 0 }}
          role="status"
          className="cartoon bg-surface pointer-events-none flex items-center gap-1.5 self-center px-2 py-0.5 text-sm shadow-md"
        >
          <HeroFace hero={p.hero} expression="joie" size={20} />
          <p className="font-bold">{label}</p>
        </motion.div>
      );
    }
    return (
      <motion.button
        type="button"
        layout
        initial={{ y: -40, opacity: 0, scale: 0.9 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: -40, opacity: 0 }}
        role="status"
        aria-label={`${p.name} est connecté(e). Voir les joueurs connectés`}
        onClick={() => {
          dismiss(notice.id);
          void navigate('/connectes');
        }}
        className="cartoon cartoon-press bg-surface pointer-events-auto flex items-center gap-2 self-center px-3 py-1.5 shadow-xl"
      >
        <HeroFace hero={p.hero} expression="joie" size={32} />
        <span className="font-bold">{label}</span>
      </motion.button>
    );
  }
  const { from } = notice.message;
  return (
    <motion.div
      layout
      initial={{ y: -40, opacity: 0, scale: 0.9 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: -40, opacity: 0 }}
      role="alert"
      className="cartoon bg-surface pointer-events-auto flex items-center gap-3 p-2.5 shadow-xl"
    >
      <PlayerPortrait id={from.id} hero={from.hero} expression="joie" size={88} />
      <div className="min-w-0 flex-1">
        <p className="font-display text-base leading-tight tracking-wide">{from.name}</p>
        <p className="text-lg leading-snug font-bold">{notice.message.text}</p>
      </div>
      <button type="button" aria-label="Fermer" onClick={() => dismiss(notice.id)} className="text-muted px-2 text-xl">
        ×
      </button>
    </motion.div>
  );
}

/** Branche la connexion temps réel sur le profil choisi, et revient aux profils en cas de refus. */
export function RealtimeLink({ profileId }: { readonly profileId: string | null }) {
  const connect = useRealtime((s) => s.connect);
  const navigate = useNavigate();
  useEffect(() => {
    connect(profileId);
  }, [profileId, connect]);
  useEffect(() => {
    const onRefused = () => {
      useSession.getState().selectProfile(null);
      void navigate('/', { replace: true });
    };
    window.addEventListener('epicademie:refused', onRefused);
    return () => window.removeEventListener('epicademie:refused', onRefused);
  }, [navigate]);
  return null;
}
