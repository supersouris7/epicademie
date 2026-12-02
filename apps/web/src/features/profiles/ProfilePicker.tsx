import { api } from '@epicademie/shared';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router';
import { levelFromXp } from '@epicademie/engine';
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
import { SignOutButton, StudentSpace, useMe } from '../account/index.ts';
import { useToast } from '../../shared/ui/Toast.tsx';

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
  const [editing, setEditing] = useState(false);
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
  const choose = (id: string) => {
    if (busy.has(id)) showToast('Ce joueur était ouvert sur un autre appareil : il continue ici.');
    clearRefused();
    selectProfile(id);
    void navigate('/hub');
  };
  const edit = (id: string) => void navigate(`/profils/${id}/modifier`, { state: { from: '/' } });

  return (
    <PageShell>
      {/* Écran « Qui joue ? » (refonte du 02/12) : le blason, puis les joueurs, chacun réduit à son avatar dans le
          contour de son titre ; on touche l'avatar. Pas de cartes ni de boutons de profil. */}
      <h1 className="flex justify-center pt-4">
        <motion.img
          src={assetSrc('branding-logo') ?? ''}
          alt="Épicadémie"
          className="w-80 max-w-full drop-shadow-[0_8px_28px_rgba(124,77,255,0.55)] sm:w-[26rem]"
          animate={reduce ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </h1>
      <p className="font-display text-toon text-center text-3xl tracking-wide sm:text-4xl">{refused ?? 'Qui joue ?'}</p>

      {isPending && <BlockSkeleton />}
      {isError && (
        <div className="cartoon bg-surface flex items-center gap-4 p-4">
          <p className="flex-1 text-lg">Impossible de joindre le serveur.</p>
          <button type="button" className="font-display text-primary text-xl underline" onClick={() => void refetch()}>
            Réessayer
          </button>
        </div>
      )}

      <ul className="flex flex-wrap items-start justify-center gap-x-6 gap-y-5 sm:gap-x-10">
        {profiles?.map((p, i) => {
          const level = levelFromXp(p.xp).level;
          const caption = busy.has(p.id) ? 'Ouvert ailleurs' : `Niveau ${level}`;
          return (
            <motion.li
              key={p.id}
              className="relative w-32 sm:w-40"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, duration: 0.35, ease: 'easeOut' }}
              {...onIntent(() => prefetchPlayerData(qc, p.id))}
            >
              <button
                type="button"
                onClick={() => (editing ? edit(p.id) : choose(p.id))}
                aria-label={editing ? `Modifier le profil de ${p.name}` : `${p.name}, ${caption}`}
                className="group flex w-full flex-col items-center gap-1 rounded-3xl p-1 outline-none focus-visible:ring-4 focus-visible:ring-[var(--gold)]"
              >
                <span className="relative flex w-full justify-center transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                  <CharacterAvatar avatar={p.avatar} frame={p.classTier ?? 'base'} size={160} />
                  {editing && (
                    <span
                      aria-hidden
                      className="bg-accent border-outline absolute right-1 bottom-2 grid h-11 w-11 place-items-center rounded-full border-[3px]"
                    >
                      <GameIcon id="icons-navigation-edit" size={26} />
                    </span>
                  )}
                </span>
                <span className="font-display text-toon text-xl leading-tight tracking-wide break-words">{p.name}</span>
                <span className={`text-sm font-bold ${busy.has(p.id) ? 'text-[var(--gold)]' : 'text-muted'}`}>
                  {caption}
                </span>
              </button>
            </motion.li>
          );
        })}
        {!autonomous && (
          <li className="w-32 sm:w-40">
            <button
              type="button"
              onClick={() => void navigate('/profils/nouveau')}
              className="group flex w-full flex-col items-center gap-1 rounded-3xl p-1 outline-none focus-visible:ring-4 focus-visible:ring-[var(--gold)]"
            >
              <span className="my-[7%] grid aspect-square w-[62%] place-items-center rounded-full border-4 border-dashed border-white/35 transition group-hover:scale-105 group-hover:border-white/70 group-active:scale-95">
                <GameIcon id="icons-navigation-plus" size={44} />
              </span>
              <span className="font-display text-toon text-lg leading-tight tracking-wide">Nouveau joueur</span>
            </button>
          </li>
        )}
      </ul>

      {/* Actions secondaires, discrètes : modifier les profils, Espace parent (ou espace élève), déconnexion. */}
      <div className="mt-auto flex flex-col items-center gap-3 pt-4">
        {(profiles?.length ?? 0) > 0 && (
          <button
            type="button"
            onClick={() => setEditing((e) => !e)}
            aria-pressed={editing}
            className="font-display text-muted flex items-center gap-2 text-lg underline-offset-4 hover:text-white hover:underline"
          >
            <GameIcon id="icons-navigation-edit" size={22} />
            {editing ? 'Terminé' : 'Modifier les profils'}
          </button>
        )}
        {autonomous ? (
          <StudentSpace />
        ) : (
          <GameButton
            variant="surface"
            size="sm"
            icon="icons-navigation-team"
            onClick={() => void navigate('/parent')}
            {...onIntent(prepareParent)}
          >
            Espace parent
          </GameButton>
        )}
        <SignOutButton discreet />
      </div>
      {toast}
    </PageShell>
  );
}
