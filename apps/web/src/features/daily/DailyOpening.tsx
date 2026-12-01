import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, useReducedMotionConfig } from 'motion/react';
import { useLocation } from 'react-router';
import { cyclePosition } from '@epicademie/engine';
import { safeStorage } from '../../shared/lib/storage.ts';
import { dailyQuery } from './api.ts';
import { Flame } from './Flame.tsx';
import { flameLook } from './flameLook.ts';

/** La flamme naît et grandit au centre, puis rejoint sa place sur la ligne (ms). */
const BIRTH_MS = 900;
const FLIGHT_MS = 600;

const seenKey = (profileId: string) => `epicademie.flamme.${profileId}`;

/**
 * Animation d'ouverture : à la première arrivée du jour sur l'accueil (par profil, sur cet appareil),
 * la flamme apparaît en plein écran puis rejoint sa place sur la barre de la série. Un toucher ou Échap la
 * passe. Aucun texte. Rien si les animations sont réduites.
 */
export function DailyOpening({ profileId }: { readonly profileId: string | null }) {
  const onHome = useLocation().pathname === '/hub';
  const reduce = useReducedMotionConfig();
  if (!onHome || !profileId || reduce) return null;
  return <FirstOfDay key={profileId} profileId={profileId} />;
}

function FirstOfDay({ profileId }: { readonly profileId: string }) {
  // Même lecture que l'encadré du jour : le jour est celui du serveur (fuseau de la famille).
  const { data } = useQuery({ ...dailyQuery(profileId), refetchOnMount: false });
  const [seen] = useState(() => safeStorage.get(seenKey(profileId)));
  const [done, setDone] = useState(false);
  if (done || !data || data.day === seen) return null;
  const days = cyclePosition(data.streak.days);
  return <Opening profileId={profileId} day={data.day} days={days} onDone={() => setDone(true)} />;
}

/** Trajet du centre de l'écran à la flamme de la ligne : décalage et réduction. */
function flightTo(size: number) {
  const box = document.querySelector('[data-flame-target]')?.getBoundingClientRect();
  if (!box) return null;
  const x = box.left + box.width / 2 - window.innerWidth / 2;
  const y = box.top + box.height / 2 - window.innerHeight / 2;
  return `translate(${x}px, ${y}px) scale(${box.width / size})`;
}

function Opening({
  profileId,
  day,
  days,
  onDone,
}: {
  readonly profileId: string;
  readonly day: string;
  readonly days: number;
  readonly onDone: () => void;
}) {
  const [flight, setFlight] = useState<{ readonly to: string | null } | null>(null);
  const [size] = useState(() =>
    Math.round(Math.min(window.innerWidth, window.innerHeight, 480) * 0.7 * flameLook(days).scale),
  );
  const finish = useRef(onDone);
  useEffect(() => {
    finish.current = onDone;
  });
  useEffect(() => {
    // Marquée dès son départ : passée ou quittée, elle ne revient pas avant demain.
    safeStorage.set(seenKey(profileId), day);
    const fly = setTimeout(() => setFlight({ to: flightTo(size) }), BIRTH_MS);
    const end = setTimeout(() => finish.current(), BIRTH_MS + FLIGHT_MS);
    const skip = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish.current();
    };
    window.addEventListener('keydown', skip);
    return () => {
      clearTimeout(fly);
      clearTimeout(end);
      window.removeEventListener('keydown', skip);
    };
  }, [profileId, day, size]);
  return (
    <button
      type="button"
      onClick={onDone}
      aria-label="Fermer l’animation de la flamme"
      className="fixed inset-0 z-[60] flex cursor-pointer items-center justify-center overflow-hidden"
    >
      <motion.span
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#3b1d6e_0%,#160b2e_60%,#08040f_100%)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: flight ? 0 : 0.95 }}
        transition={{ duration: flight ? FLIGHT_MS / 1000 : 0.2 }}
      />
      <motion.span
        className="relative block"
        initial={{ transform: 'translate(0px, 0px) scale(0.1)', opacity: 0 }}
        animate={
          flight
            ? { transform: flight.to ?? 'translate(0px, 0px) scale(0.1)', opacity: flight.to ? 1 : 0 }
            : { transform: 'translate(0px, 0px) scale(1)', opacity: 1 }
        }
        transition={{ duration: (flight ? FLIGHT_MS : BIRTH_MS) / 1000, ease: flight ? 'easeInOut' : 'backOut' }}
      >
        <Flame size={size} days={days} />
      </motion.span>
    </button>
  );
}
