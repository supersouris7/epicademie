import { api } from '@epicademie/shared';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { levelFromXp } from '@epicademie/engine';
import { useProfiles } from './api.ts';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { CharacterCard } from '../../shared/ui/game/CharacterCard.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { assetSrc } from '../../design/assets.ts';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { SpeechBubble } from '../../shared/ui/SpeechBubble.tsx';
import { QuestyPose } from '../../shared/ui/mascot/QuestyPose.tsx';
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

  const keyArt = assetSrc('branding-key-art');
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

  return (
    <PageShell>
      <h1 className="flex justify-center">
        <img src={assetSrc('branding-logo') ?? ''} alt="Épicadémie" className="w-72 max-w-full sm:w-96" />
      </h1>
      {keyArt && <img src={keyArt} alt="" aria-hidden className="cartoon w-full object-cover" decoding="async" />}

      <div className="flex items-center gap-4">
        <motion.div animate={{ rotate: [0, -6, 6, 0] }} transition={{ repeat: Infinity, duration: 3, repeatDelay: 2 }}>
          <QuestyPose pose="salut" mood="wink" size={120} />
        </motion.div>
        <SpeechBubble>{refused ?? 'Salut ! Qui part à l’aventure ?'}</SpeechBubble>
      </div>

      {isPending && <BlockSkeleton />}
      {isError && (
        <div className="cartoon bg-surface flex items-center gap-4 p-4">
          <p className="flex-1 text-lg">Impossible de joindre le serveur.</p>
          <button type="button" className="font-display text-primary text-xl underline" onClick={() => void refetch()}>
            Réessayer
          </button>
        </div>
      )}

      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        {profiles?.map((p, i) => (
          <li key={p.id} className="flex flex-col gap-3" {...onIntent(() => prefetchPlayerData(qc, p.id))}>
            <CharacterCard
              index={i}
              name={p.name}
              caption={busy.has(p.id) ? 'Ouvert ailleurs' : `Niveau ${levelFromXp(p.xp).level}`}
              portrait={
                // Le contour (meilleur titre de classe) prend toute la largeur de la carte.
                <span className="-mx-2.5 flex w-[calc(100%+1.25rem)] justify-center">
                  <CharacterAvatar avatar={p.avatar} frame={p.classTier ?? 'base'} size={150} />
                </span>
              }
              onClick={() => choose(p.id)}
              centered
              className="flex-1"
            />
            <GameButton
              variant="surface"
              size="sm"
              onClick={() => void navigate(`/profils/${p.id}/modifier`, { state: { from: '/' } })}
              aria-label={`Modifier le profil de ${p.name}`}
              className="w-full"
            >
              Modifier
            </GameButton>
          </li>
        ))}
        {!autonomous && (
          <li>
            <GameButton
              variant="primary"
              icon="icons-navigation-plus"
              onClick={() => void navigate('/profils/nouveau')}
              className="h-full min-h-32 w-full flex-col"
            >
              Nouveau joueur
            </GameButton>
          </li>
        )}
      </ul>
      {autonomous ? (
        <StudentSpace />
      ) : (
        <GameButton
          variant="surface"
          icon="icons-navigation-team"
          onClick={() => void navigate('/parent')}
          {...onIntent(prepareParent)}
        >
          Espace parent
        </GameButton>
      )}
      <SignOutButton discreet />
      {toast}
    </PageShell>
  );
}
