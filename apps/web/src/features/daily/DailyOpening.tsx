import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, useReducedMotionConfig } from 'motion/react';
import { useLocation } from 'react-router';
import { api, type Chest, type Streak, type StreakCatchUp } from '@epicademie/shared';
import { ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { request } from '../../shared/api/client.ts';
import { dailyQuery, streakCatchUpKey, useStreakCatchUpQuery } from './api.ts';
import { markOpeningSeen, openingSeen } from './openingSeen.ts';
import { OpeningFlame } from './OpeningFlame.tsx';

/** Le compteur, puis le mot, puis l'invitation arrivent à la suite du feu (s). */
const NOOP = (): void => undefined;
const COUNT_AT = 1.1;
const LABEL_AT = 1.6;
const HINT_AT = 2.4;

/**
 * Ouverture du jour : à la première arrivée du jour sur l'accueil (par profil, sur cet appareil), un écran
 * plein, au même fond que les menus, où la grande flamme animée rejoint sa pastille et annonce les jours d'affilée (pas de barre de
 * la série ici : elle reste sur l'accueil). Un jour de récompense (4e, 7e), un toucher mène à l'écran
 * d'ouverture du coffre, puis au jeu. Un toucher ou Échap passe. Figé avec les animations réduites.
 */
export function DailyOpening({ profileId }: { readonly profileId: string | null }) {
  const onHome = useLocation().pathname === '/hub';
  if (!onHome || !profileId) return null;
  return <FirstOfDay key={profileId} profileId={profileId} />;
}

function FirstOfDay({ profileId }: { readonly profileId: string }) {
  // Même lecture que l'encadré du jour : le jour est celui du serveur (fuseau de la famille).
  const { data } = useQuery({ ...dailyQuery(profileId), refetchOnMount: false });
  const [seen] = useState(() => openingSeen(profileId));
  const [done, setDone] = useState(false);
  const idle = !!data && data.streak.days < 1;
  // Pas encore de jour joué : rien à annoncer, et le jour est compté vu (la série qui naîtra en jouant attendra demain).
  useEffect(() => {
    if (idle && data.day !== seen) markOpeningSeen(profileId, data.day);
  }, [idle, data, seen, profileId]);
  if (done || !data || data.day === seen || idle) return null;
  return <Due profileId={profileId} day={data.day} streak={data.streak} onDone={() => setDone(true)} />;
}

/** Attend les coffres de la série : l'invitation dit s'il y a une récompense à récupérer. */
function Due({ profileId, day, streak, onDone }: Props) {
  const { isPending, data } = useStreakCatchUpQuery(profileId);
  if (isPending) return null;
  return (
    <Opening
      profileId={profileId}
      day={day}
      streak={streak}
      chests={data?.chests ?? []}
      keys={data?.keys ?? []}
      onDone={onDone}
    />
  );
}

interface Props {
  readonly profileId: string;
  readonly day: string;
  readonly streak: Streak;
  readonly onDone: () => void;
}

function Opening({
  profileId,
  day,
  streak,
  chests,
  keys,
  onDone,
}: Props & { readonly chests: readonly Chest[]; readonly keys: StreakCatchUp['keys'] }) {
  const reduce = useReducedMotionConfig() ?? false;
  const days = streak.days;
  const qc = useQueryClient();
  /** Coffre en cours d'ouverture (rang), sinon l'écran du feu. */
  const [opening, setOpening] = useState<number | null>(null);
  const reward = chests.length > 0;

  const act = useRef({ advance: NOOP, finish: NOOP });
  useEffect(() => {
    const finish = () => {
      markOpeningSeen(profileId, day);
      // Les coffres ont été ouverts ici : la barre de la série ne les montre pas une seconde fois (ni ici, ni dans
      // l'onglet « Aujourd'hui », qui relit les coffres) : on les signale vus au serveur.
      if (reward) {
        qc.setQueryData<StreakCatchUp>(streakCatchUpKey(profileId), (d) => d && { ...d, chests: [] });
        if (keys.length > 0) {
          request(api.seeStreakChests, { params: { id: profileId }, body: { keys } }).catch(() => undefined);
        }
      }
      onDone();
    };
    act.current = { finish, advance: () => (reward && opening === null ? setOpening(0) : finish()) };
  });
  useEffect(() => {
    const skip = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && opening === null) act.current.advance();
    };
    window.addEventListener('keydown', skip);
    return () => window.removeEventListener('keydown', skip);
  }, [opening]);

  if (opening !== null) {
    const chest = chests[opening];
    if (!chest) return null;
    return (
      <ChestReveal
        key={opening}
        chest={chest}
        toOpen={chests.length > 1 ? chests.length - opening : undefined}
        onDone={() => (opening + 1 < chests.length ? setOpening(opening + 1) : act.current.finish())}
      />
    );
  }

  const appear = (delay: number, from: object) =>
    reduce
      ? { initial: false }
      : {
          initial: { opacity: 0, ...from },
          animate: { opacity: 1, x: 0, y: 0, scale: 1 },
          transition: { delay, duration: 0.5 },
        };
  return (
    <button
      type="button"
      onClick={() => act.current.advance()}
      aria-label={reward ? 'Récupérer ta récompense' : 'Jouer'}
      data-testid="daily-opening"
      // Le même fond que les menus de l'app (halo de page défini dans index.css).
      className="fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-between overflow-hidden bg-[var(--bg)] [background-image:var(--page-glow)] px-4 text-center"
    >
      <OpeningFlame days={days} />
      <span aria-hidden />
      <span className="relative z-10 flex flex-col items-center gap-1 pb-[14vh]">
        <motion.span
          data-testid="opening-count"
          className="font-display text-[clamp(5rem,28vw,10rem)] leading-[0.9] text-[var(--gold)] [text-shadow:0_6px_0_#7a2a0a,0_0_40px_rgb(255_150_40/0.55)]"
          {...(reduce
            ? { initial: false }
            : {
                initial: { opacity: 0, scale: 0.4 },
                animate: { opacity: 1, scale: 1 },
                transition: { delay: COUNT_AT, type: 'spring', stiffness: 260, damping: 14 },
              })}
        >
          {days}
        </motion.span>
        <motion.span
          className="font-display text-toon text-[clamp(1.6rem,7vw,2.4rem)]"
          {...appear(LABEL_AT, { y: 12 })}
        >
          {days > 1 ? 'jours d’affilée !' : 'jour : la série commence !'}
        </motion.span>
      </span>
      <motion.span
        className="font-display text-toon relative z-10 pb-6 text-xl"
        {...(reduce
          ? { initial: false }
          : {
              initial: { opacity: 0 },
              animate: { opacity: [0.45, 1, 0.45] },
              transition: { delay: HINT_AT, duration: 1.6, repeat: Infinity },
            })}
      >
        {reward ? 'Touche pour récupérer ta récompense' : 'Touche l’écran pour jouer'}
      </motion.span>
    </button>
  );
}
