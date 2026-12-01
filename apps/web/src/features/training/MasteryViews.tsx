import { useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { BossMedal, MasteryReward, Profile } from '@epicademie/shared';
import { ChestCascade } from '../../shared/ui/game/ChestReveal.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { bossesKey, masteryKey, useMasteryClaim } from './api.ts';
import { bestRewards, cupName, targetName, titleOf, trophyName } from './mastery.ts';

/** Affichage des paliers : étapes du chemin, coupe, annonce des gains, titres sous le pseudo. */

/** Étape d'un chemin (notion, chapitre, coffre, coupe) : un trait centré mène à la suivante. */
export function PathStep({ last = false, children }: { readonly last?: boolean; readonly children: ReactNode }) {
  return (
    <li className="relative flex flex-col">
      {!last && (
        <span
          aria-hidden
          className="bg-outline/60 absolute top-full left-1/2 h-4 w-1.5 -translate-x-1/2 rounded-full"
        />
      )}
      {children}
    </li>
  );
}

/** Coupe ou trophée : grisé tant qu'aucun palier n'est gagné, sinon avec la médaille du palier. */
export function Cup({ tier, size = 64 }: { readonly tier: BossMedal | null; readonly size?: number }) {
  return (
    <span className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <GameIcon id="rewards-collectibles-trophy" size={size} className={tier ? '' : 'opacity-60 grayscale'} />
      {tier && (
        <span className="absolute -right-1 -bottom-1">
          <MedalBadge medal={tier} size={Math.round(size / 2)} label="" />
        </span>
      )}
    </span>
  );
}

/** Carte d'une étape de récompense en bas d'un chemin. */
export function RewardStep({
  icon,
  title,
  detail,
}: {
  readonly icon: ReactNode;
  readonly title: string;
  readonly detail?: string;
}) {
  return (
    <div className="cartoon bg-surface-2 flex items-center gap-3 p-4">
      {icon}
      <p className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-xl tracking-wide">{title}</span>
        {detail && <span className="text-muted font-bold">{detail}</span>}
      </p>
    </div>
  );
}

/** Ce que les coffres ouverts apportent : coupes, trophées et titres. */
export function RewardNews({ rewards }: { readonly rewards: readonly MasteryReward[] }) {
  const lines = [
    ...bestRewards(rewards, 'chapitre').map((r) => `${cupName(r.tier)} : ${targetName(r)}`),
    ...bestRewards(rewards, 'matiere').flatMap((r) => [
      `${trophyName(r.tier)} : ${targetName(r)}`,
      `Nouveau titre : ${titleOf(r.tier, r.target)}`,
    ]),
  ];
  if (lines.length === 0) return null;
  return (
    <ul aria-label="Coupes et trophées gagnés" className="cartoon bg-surface flex flex-col gap-1 p-3 text-center">
      {lines.map((line) => (
        <li key={line} className="font-display text-xl tracking-wide">
          {line}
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

/** Pseudo du joueur et, dessous, ses titres de matière. */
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
