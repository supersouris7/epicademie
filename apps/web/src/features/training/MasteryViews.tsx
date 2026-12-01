import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { BossMedal, MasteryReward, Profile } from '@epicademie/shared';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { ChestCascade } from '../../shared/ui/game/ChestReveal.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { bossesKey, masteryKey, useMasteryClaim } from './api.ts';
import { bestRewards, medalName, targetName, titleName } from './mastery.ts';
import { useProfile } from '../profiles/index.ts';

/** Affichage des paliers : étapes du chemin, annonce des gains, titres sous le pseudo. */

export { PathStep, RewardStep } from '../../shared/ui/Path.tsx';

/** Ce que les coffres ouverts apportent : médailles de chapitre et titres (contour pour une classe). */
export function RewardNews({
  profileId,
  rewards,
}: {
  readonly profileId: string;
  readonly rewards: readonly MasteryReward[];
}) {
  const { data: profile } = useProfile(profileId);
  const newTitle = (r: MasteryReward) => ({ text: `Nouveau titre : ${titleName(r)}` });
  const lines: readonly { readonly text: string; readonly medal?: BossMedal; readonly frame?: BossMedal }[] = [
    ...bestRewards(rewards, 'chapitre').map((r) => ({
      text: `${medalName(r.tier)} : ${targetName(r)}`,
      medal: r.tier,
    })),
    ...bestRewards(rewards, 'matiere').map(newTitle),
    ...bestRewards(rewards, 'classe').map((r) => ({ ...newTitle(r), frame: r.tier })),
  ];
  if (lines.length === 0) return null;
  return (
    <ul aria-label="Médailles et titres gagnés" className="cartoon bg-surface flex flex-col gap-1 p-3 text-center">
      {lines.map(({ text, medal, frame }) => (
        <li key={text} className="font-display flex items-center justify-center gap-2 text-xl tracking-wide">
          {medal && <MedalBadge medal={medal} size={48} label="" />}
          {frame && profile && <CharacterAvatar avatar={profile.avatar} frame={frame} size={96} />}
          <span className="min-w-0">{text}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Rattrapage : les coffres mérités et pas encore montrés s'ouvrent à la suite, sur le même écran.
 * Le serveur les attribue et ne les donne qu'une fois.
 */
export function PendingRewards({ profileId }: { readonly profileId: string }) {
  const { data } = useMasteryClaim(profileId);
  const [closed, setClosed] = useState(false);
  const qc = useQueryClient();
  const won = (data?.chests.length ?? 0) > 0;
  useEffect(() => {
    if (!won) return;
    // Pièces, rubis, objets et paliers viennent de changer.
    void qc.invalidateQueries({ queryKey: masteryKey(profileId) });
    void qc.invalidateQueries({ queryKey: bossesKey(profileId) });
    void qc.invalidateQueries({ queryKey: ['profiles'] });
  }, [won, profileId, qc]);
  if (!data || !won || closed) return null;
  return (
    <section aria-label="Récompenses gagnées" className="flex flex-col gap-3">
      <ChestCascade chests={data.chests} />
      <RewardNews profileId={profileId} rewards={data.rewards} />
      <GameButton variant="surface" size="sm" className="self-center" onClick={() => setClosed(true)}>
        Ranger mes récompenses
      </GameButton>
    </section>
  );
}

/** Pseudo du joueur et, dessous, ses titres de classe et de matière. */
export function PlayerTitles({
  profile,
  titles,
}: {
  readonly profile: Pick<Profile, 'name'>;
  readonly titles: readonly string[];
}) {
  if (titles.length === 0) return null;
  return (
    <section aria-label="Mon titre" className="cartoon bg-surface flex flex-col items-center gap-1 p-3 text-center">
      <p className="font-display text-2xl tracking-wide">{profile.name}</p>
      <ul className="flex flex-wrap justify-center gap-x-4">
        {titles.map((t) => (
          <li key={t} className="font-bold">
            {t}
          </li>
        ))}
      </ul>
    </section>
  );
}
