import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { BossMedal, MasteryReward, Profile } from '@epicademie/shared';
import { cupSrc } from '../../design/cups.ts';
import { ChestCascade } from '../../shared/ui/game/ChestReveal.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { bossesKey, masteryKey, useMasteryClaim } from './api.ts';
import { bestRewards, cupName, targetName, titleName, trophyName } from './mastery.ts';
import { TitleIcon } from './TitleArt.tsx';

/** Affichage des paliers : étapes du chemin, coupe, annonce des gains, titres sous le pseudo. */

export { PathStep, RewardStep } from '../../shared/ui/Path.tsx';

/** Coupe ou trophée du palier gagné ; sinon la coupe de bronze en gris. Décorative : le texte voisin la nomme. */
export function Cup({ tier, size = 64 }: { readonly tier: BossMedal | null; readonly size?: number }) {
  return (
    <img
      src={cupSrc(tier ?? 'bronze')}
      alt=""
      aria-hidden
      draggable={false}
      decoding="async"
      className={`pointer-events-none shrink-0 select-none object-contain ${tier ? '' : 'opacity-60 grayscale'}`}
      style={{ width: size, height: size }}
    />
  );
}

/** Ce que les coffres ouverts apportent : coupes, trophées et titres, chacun avec son image. */
export function RewardNews({ rewards }: { readonly rewards: readonly MasteryReward[] }) {
  const newTitle = (r: MasteryReward) => ({ text: `Nouveau titre : ${titleName(r)}`, title: r });
  const lines: readonly { readonly text: string; readonly cup?: BossMedal; readonly title?: MasteryReward }[] = [
    ...bestRewards(rewards, 'chapitre').map((r) => ({ text: `${cupName(r.tier)} : ${targetName(r)}`, cup: r.tier })),
    ...bestRewards(rewards, 'matiere').flatMap((r) => [
      { text: `${trophyName(r.tier)} : ${targetName(r)}`, cup: r.tier },
      newTitle(r),
    ]),
    ...bestRewards(rewards, 'classe').map(newTitle),
  ];
  if (lines.length === 0) return null;
  return (
    <ul aria-label="Coupes et trophées gagnés" className="cartoon bg-surface flex flex-col gap-1 p-3 text-center">
      {lines.map(({ text, cup, title }) => (
        <li key={text} className="font-display flex items-center justify-center gap-2 text-xl tracking-wide">
          {cup && <Cup tier={cup} size={48} />}
          {title && <TitleIcon reward={title} size={48} />}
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
      <RewardNews rewards={data.rewards} />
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
