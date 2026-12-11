import { api, type Profile } from '@epicademie/shared';
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router';
import { useProfiles } from './api.ts';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { assetSrc } from '../../design/assets.ts';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { useSession } from '../../shared/lib/session.ts';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { request } from '../../shared/api/client.ts';
import { prefetchPlayerData } from '../../shared/api/queries.ts';
import { onIntent } from '../../shared/lib/intent.ts';
import { BlockSkeleton } from '../../shared/ui/Skeleton.tsx';
import { prefetchParentData } from '../parent/index.ts';
import { useRealtime } from '../realtime/index.ts';
import { FRAME_BOX } from '../../design/frames.ts';
import { DISCREET_PILL, SignOutButton, StudentSpace, useMe } from '../account/index.ts';
import { useToast } from '../../shared/ui/Toast.tsx';

/** Avatars plus petits sur téléphone ou écran bas : quatre profils et le blason tiennent sur un écran. */
const ROOMY = '(min-width: 640px) and (min-height: 820px)';
function useAvatarSize() {
  const [roomy, setRoomy] = useState(() => window.matchMedia(ROOMY).matches);
  useEffect(() => {
    const query = window.matchMedia(ROOMY);
    const update = () => setRoomy(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return roomy ? 150 : 108;
}

/** Durée de l'animation de choix d'un profil (ms), avant d'ouvrir l'accueil. */
const CHOICE_MS = 160;

export function ProfilePicker() {
  const { data: profiles, isPending, isError, refetch } = useProfiles();
  const selectProfile = useSession((s) => s.selectProfile);
  const navigate = useNavigate();
  const me = useMe().data;
  const autonomous = me?.family.autonomous === true;
  const qc = useQueryClient();
  const prepareParent = () => {
    if (me?.parent) prefetchParentData(qc, profiles?.map((p) => p.id) ?? []);
  };

  const reduce = useReducedMotion();
  const [toast, showToast] = useToast(3500);
  // Profils déjà ouverts sur un autre appareil : on ne peut pas les choisir ici.
  const { data: presence } = useQuery({
    queryKey: ['presence'],
    queryFn: () => request(api.presence),
    refetchInterval: 5000,
  });
  const refused = useRealtime((s) => s.refused);
  const clearRefused = useRealtime((s) => s.clearRefused);
  const myId = useSession((s) => s.profileId);
  const busy = new Set((presence?.online ?? []).filter((id) => id !== myId));
  // Un profil ouvert ailleurs se choisit quand même : ce nouvel appareil prend la main.
  // Choix : l'avatar choisi grossit dans un anneau doré, les autres s'effacent, puis on part (≈ 0,16 s).
  const [chosen, setChosen] = useState<string | null>(null);
  const choose = (id: string) => {
    if (chosen) return;
    if (busy.has(id)) showToast('Ce joueur était ouvert sur un autre appareil : il continue ici.');
    clearRefused();
    setChosen(id);
    const go = () => {
      selectProfile(id);
      void navigate('/hub');
    };
    if (reduce) go();
    else window.setTimeout(go, CHOICE_MS);
  };
  const logo = assetSrc('branding-logo') ?? '';
  const avatarSize = useAvatarSize();

  return (
    <PageShell>
      {/* Écran « Qui joue ? » (refonte du 02/12) : le blason, puis les joueurs, chacun réduit à son avatar dans le
          contour de son titre ; on touche l'avatar. Pas de cartes ni de boutons de profil. */}
      <h1 className="flex justify-center pt-2">
        {/* Blason éclairé : il flotte, une lueur pulse derrière lui, un reflet le traverse toutes les quelques secondes
            (le reflet est découpé à la forme du blason). */}
        <motion.span
          className="relative block w-full"
          // Hauteur bornée (≈ 26 % de l'écran) : avec quatre profils, tout tient sur un écran.
          style={{ maxWidth: 'min(26rem, calc(26dvh * 1.62))' }}
          animate={reduce ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <motion.span
            aria-hidden
            className="absolute inset-[8%] -z-10 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,210,63,0.55) 0%, rgba(124,77,255,0.45) 45%, transparent 72%)',
            }}
            animate={reduce ? undefined : { opacity: [0.55, 1, 0.55], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <img
            decoding="async"
            src={logo}
            alt="Épicadémie"
            className="block w-full drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
          />
          {!reduce && (
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-0 mix-blend-screen"
              style={{
                backgroundImage:
                  'linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.85) 48%, rgba(255,246,200,0.9) 52%, transparent 62%)',
                backgroundSize: '250% 100%',
                WebkitMask: `url(${logo}) center / contain no-repeat`,
                mask: `url(${logo}) center / contain no-repeat`,
              }}
              initial={{ backgroundPosition: '120% 0' }}
              animate={{ backgroundPosition: ['120% 0', '-20% 0'] }}
              transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 3.2, ease: 'easeInOut' }}
            />
          )}
        </motion.span>
      </h1>
      {refused && <p className="font-display text-toon text-center text-xl tracking-wide sm:text-3xl">{refused}</p>}

      {isPending && <BlockSkeleton />}
      {isError && (
        <div className="cartoon bg-surface flex items-center gap-4 p-4">
          <p className="flex-1 text-lg">Impossible de joindre le serveur.</p>
          <button type="button" className="font-display text-primary text-xl underline" onClick={() => void refetch()}>
            Réessayer
          </button>
        </div>
      )}

      <ul className="flex flex-wrap items-start justify-center gap-x-3 gap-y-3 sm:gap-x-8">
        {profiles?.map((p, i) => (
          <ProfileTile
            key={p.id}
            profile={p}
            index={i}
            elsewhere={busy.has(p.id)}
            chosen={chosen}
            reduce={reduce}
            avatarSize={avatarSize}
            onChoose={choose}
            onEdit={(id) => void navigate(`/profils/${id}/modifier`, { state: { from: '/' } })}
            onPrefetch={() => prefetchPlayerData(qc, p.id)}
          />
        ))}
        {!autonomous && (
          <li className={`w-[30%] max-w-40 transition-opacity duration-300 sm:w-40 ${chosen ? 'opacity-25' : ''}`}>
            <button
              type="button"
              aria-label="Nouveau joueur"
              onClick={() => void navigate('/profils/nouveau')}
              className="group flex w-full flex-col items-center gap-1 rounded-3xl p-1 outline-none focus-visible:ring-4 focus-visible:ring-[var(--gold)]"
            >
              {/* Emplacement vide, comme ceux de l'équipement : creux sombre et « + », de la taille d'un avatar. */}
              {/* Même boîte que les avatars (cadre et ornements) : le rond a le diamètre du portrait encadré. */}
              <span
                aria-hidden
                className="grid shrink-0 place-items-center"
                style={{ width: avatarSize, aspectRatio: `${FRAME_BOX.width} / ${FRAME_BOX.height}` }}
              >
                <span
                  className="grid aspect-square place-items-center rounded-full bg-black/40 shadow-[inset_0_4px_10px_rgba(0,0,0,0.6)] transition group-hover:scale-105 group-hover:bg-black/30 group-active:scale-95"
                  style={{ width: `${((FRAME_BOX.slot * 0.98) / FRAME_BOX.width) * 100}%` }}
                >
                  <span className="font-display text-4xl leading-none text-white/40 group-hover:text-white/70">+</span>
                </span>
              </span>
            </button>
          </li>
        )}
      </ul>

      {/* Actions secondaires : Espace parent (ou espace élève) et déconnexion, côte à côte et de même apparence.
          Chaque profil a aussi son bouton « Modifier » ; la modification se trouve également dans les paramètres. */}
      <div className="mx-auto mt-auto flex w-full max-w-md flex-wrap items-stretch gap-2 border-t-2 border-white/15 pt-3">
        {autonomous ? (
          <div className="basis-full">
            <StudentSpace />
          </div>
        ) : (
          <button
            type="button"
            className={DISCREET_PILL}
            onClick={() => void navigate('/parent')}
            {...onIntent(prepareParent)}
          >
            <GameIcon id="icons-navigation-team" size={20} className="shrink-0" />
            Espace parent
          </button>
        )}
        <SignOutButton discreet />
      </div>
      {toast}
    </PageShell>
  );
}

interface ProfileTileProps {
  readonly profile: Profile;
  readonly index: number;
  /** Profil ouvert sur un autre appareil. */
  readonly elsewhere: boolean;
  /** Choix en cours (animation) : id du profil choisi, sinon null. */
  readonly chosen: string | null;
  readonly reduce: boolean | null;
  readonly avatarSize: number;
  readonly onChoose: (id: string) => void;
  /** Ouvre « Modifier mon profil » (retour à cet écran). */
  readonly onEdit: (id: string) => void;
  readonly onPrefetch: () => void;
}

/** Tuile d'un joueur : toucher l'avatar le choisit ; « Modifier » à côté mène à « Modifier mon profil ». */
function ProfileTile({
  profile: p,
  index,
  elsewhere,
  chosen,
  reduce,
  avatarSize,
  onChoose,
  onEdit,
  onPrefetch,
}: ProfileTileProps) {
  return (
    <motion.li
      className="relative flex w-[30%] max-w-40 flex-col gap-1 sm:w-40"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={
        chosen === p.id
          ? { opacity: 1, y: 0, scale: [1, 1.18, 1.12] }
          : chosen
            ? { opacity: 0.25, y: 0, scale: 0.92 }
            : { opacity: 1, y: 0, scale: 1 }
      }
      transition={
        chosen
          ? { duration: CHOICE_MS / 1000, ease: 'easeOut' }
          : { delay: 0.05 * index, duration: 0.35, ease: 'easeOut' }
      }
      {...onIntent(onPrefetch)}
    >
      <button
        type="button"
        onClick={() => onChoose(p.id)}
        aria-label={elsewhere ? `${p.name}, ouvert ailleurs` : p.name}
        className="group flex w-full flex-col items-center gap-1 rounded-3xl p-1 outline-none focus-visible:ring-4 focus-visible:ring-[var(--gold)]"
      >
        <span className="relative flex w-full justify-center transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
          {chosen === p.id && !reduce && (
            <motion.span
              aria-hidden
              className="absolute top-1/2 left-1/2 aspect-square w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ boxShadow: '0 0 0 4px #ffd23f, 0 0 28px 8px rgba(255,210,63,0.75)' }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: [0.85, 1.08], opacity: [0, 1, 0.9] }}
              transition={{ duration: CHOICE_MS / 1000, ease: 'easeOut' }}
            />
          )}
          <CharacterAvatar avatar={p.avatar} frame={p.classTier ?? 'base'} size={avatarSize} />
        </span>
        <span className="font-display text-toon text-lg leading-tight tracking-wide break-words sm:text-xl">
          {p.name}
        </span>
        {elsewhere && <span className="text-sm font-bold text-[var(--gold)]">Ouvert ailleurs</span>}
      </button>
      {/* « Modifier » à côté de chaque profil : mène à « Modifier mon profil » (prénom, classe,
          avatar et héros), qui revient ici. */}
      <GameButton
        variant="surface"
        size="sm"
        className="w-full"
        aria-label={`Modifier le profil de ${p.name}`}
        onClick={() => onEdit(p.id)}
      >
        Modifier
      </GameButton>
    </motion.li>
  );
}
