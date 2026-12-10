import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, useReducedMotionConfig } from 'motion/react';
import { useLocation } from 'react-router';
import { api, type Chest, type FireCatchUp, type WeekFire } from '@epicademie/shared';
import { ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { request } from '../../shared/api/client.ts';
import { dailyQuery, fireCatchUpKey, useFireCatchUpQuery } from './api.ts';
import { markOpeningSeen, openingSeen } from './openingSeen.ts';
import { Flame } from './Flame.tsx';
import { WeekLine } from './WeekLine.tsx';

/**
 * Ouverture du jour : à la première arrivée du jour sur l'accueil (par profil, sur cet appareil), un
 * écran plein, au même fond que les menus, où la flamme naît au centre, grandit avec ses étincelles
 * puis rejoint sa place sur la ligne du feu de la semaine (~1,5 s). Un toucher ou Échap passe ; aucun
 * message de pression. Les coffres rattrapés par le serveur s'ouvrent ensuite. Sans les animations
 * réduites : pas d'écran animé, seuls les coffres rattrapés sont montrés.
 */

/** Durée totale de l'animation (s) avant le retour à l'accueil. */
const TOTAL_S = 1.5;
/** La flamme grandit pendant cette part, puis vole vers sa place sur la ligne. */
const GROW_S = 0.55;
/** Côté de la flamme au centre de l'écran (part du plus petit côté de l'écran). */
const CENTER_SHARE = 0.42;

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
  const idle = !!data && data.fire.logs < 1;
  // Pas encore de jour joué cette semaine : rien à annoncer, et le jour est compté vu.
  useEffect(() => {
    if (idle && data.day !== seen) markOpeningSeen(profileId, data.day);
  }, [idle, data, seen, profileId]);
  if (done || !data || data.day === seen || idle) return null;
  return <Due profileId={profileId} day={data.day} fire={data.fire} onDone={() => setDone(true)} />;
}

/** Attend le rattrapage du feu : les coffres ouverts d'office sont montrés après l'animation. */
function Due({
  profileId,
  day,
  fire,
  onDone,
}: {
  readonly profileId: string;
  readonly day: string;
  readonly fire: WeekFire;
  readonly onDone: () => void;
}) {
  const { isPending, data } = useFireCatchUpQuery(profileId);
  if (isPending) return null;
  return (
    <Opening
      profileId={profileId}
      day={day}
      fire={fire}
      chests={data?.chests ?? []}
      weeks={data?.weeks ?? []}
      onDone={onDone}
    />
  );
}

function Opening({
  profileId,
  day,
  fire,
  chests,
  weeks,
  onDone,
}: {
  readonly profileId: string;
  readonly day: string;
  readonly fire: WeekFire;
  readonly chests: readonly Chest[];
  readonly weeks: readonly string[];
  readonly onDone: () => void;
}) {
  const reduce = useReducedMotionConfig() ?? false;
  const qc = useQueryClient();
  /** Coffre en cours d'ouverture, sinon l'écran de la flamme. */
  const [opening, setOpening] = useState<number | null>(null);
  const reward = chests.length > 0;
  /** Destination de la flamme : sa station sur la ligne, mesurée une fois la ligne montée. */
  const [dest, setDest] = useState<{ x: number; y: number; scale: number } | null>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  const act = useRef({ finish: (): void => undefined });
  useEffect(() => {
    const finish = () => {
      markOpeningSeen(profileId, day);
      // Les coffres ont été montrés ici : la ligne du feu ne les montre pas une seconde fois.
      if (reward) {
        qc.setQueryData<FireCatchUp>(fireCatchUpKey(profileId), (d) => d && { ...d, chests: [], weeks: [] });
        if (weeks.length > 0) {
          request(api.seeFireChests, { params: { id: profileId }, body: { weeks: [...weeks] } }).catch(() => undefined);
        }
      }
      onDone();
    };
    act.current = { finish };
  });
  /** Coffre montré : l'indice en cours, ou le premier en animations réduites. */
  const shown = opening ?? (reduce && reward ? 0 : null);

  useEffect(() => {
    const skip = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && shown === null) act.current.finish();
    };
    window.addEventListener('keydown', skip);
    return () => window.removeEventListener('keydown', skip);
  }, [shown]);

  // Mesure la station de la flamme sur la ligne affichée dans l'écran.
  useEffect(() => {
    if (reduce) return;
    const el = lineRef.current?.querySelector('[data-flame-target]');
    const r = el?.getBoundingClientRect();
    if (!r) return;
    const side = Math.min(window.innerWidth, window.innerHeight) * CENTER_SHARE;
    setDest({
      x: r.left + r.width / 2 - window.innerWidth / 2,
      y: r.top + r.height / 2 - window.innerHeight / 2,
      scale: r.width / side,
    });
  }, [reduce]);

  // Animations réduites : pas d'écran animé ; seuls les coffres rattrapés sont montrés.
  useEffect(() => {
    if (reduce && opening === null && !reward) act.current.finish();
  }, [reduce, opening, reward]);

  // filet de sécurité : l'écran passe de toute façon au bout de l'animation
  useEffect(() => {
    if (reduce || shown !== null) return;
    const timer = window.setTimeout(() => (reward ? setOpening(0) : act.current.finish()), TOTAL_S * 1000 + 400);
    return () => window.clearTimeout(timer);
  }, [reduce, shown, reward]);

  if (shown !== null) {
    const chest = chests[shown];
    if (!chest) return null;
    return (
      <ChestReveal
        key={shown}
        chest={chest}
        toOpen={chests.length > 1 ? chests.length - shown : undefined}
        onDone={() => (shown + 1 < chests.length ? setOpening(shown + 1) : act.current.finish())}
      />
    );
  }

  if (reduce) return null;

  return (
    <button
      type="button"
      onClick={() => (reward ? setOpening(0) : act.current.finish())}
      aria-label="Jouer"
      data-testid="daily-opening"
      // Le même fond que les menus de l'app (halo de page défini dans index.css).
      className="fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-between overflow-hidden bg-[var(--bg)] [background-image:var(--page-glow)]"
    >
      <span aria-hidden className="flex flex-1 items-center justify-center">
        <motion.span
          data-testid="opening-flame"
          className="block"
          style={{ width: `${CENTER_SHARE * 100}vmin`, height: `${CENTER_SHARE * 100}vmin` }}
          animate={{
            // La flamme naît au centre (0), grandit (1), puis rejoint sa station sur la ligne.
            scale: dest ? [0, 1, dest.scale] : [0, 1],
            opacity: [0, 1, 1],
            x: dest ? [0, 0, dest.x] : [0, 0],
            y: dest ? [0, 0, dest.y] : [0, 0],
          }}
          transition={{
            duration: TOTAL_S,
            times: [0, GROW_S / TOTAL_S, 1],
            ease: [[0.34, 1.4, 0.64, 1], 'easeInOut'],
          }}
          onAnimationComplete={() => (reward ? setOpening(0) : act.current.finish())}
        >
          <Flame size="100%" days={fire.logs} />
        </motion.span>
      </span>
      {/* La ligne du feu de la semaine, en bas de l'écran : la flamme vient s'y poser. */}
      <span ref={lineRef} aria-hidden className="pointer-events-none relative z-10 block w-full max-w-md px-6 pb-[8vh]">
        <WeekLine fire={fire} interactive={false} />
      </span>
    </button>
  );
}
