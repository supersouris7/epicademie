import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ECONOMY, highestTier } from '@epicademie/engine';
import {
  api,
  chestOfMatter,
  type BossMedal,
  type MasteryClaim,
  type MasteryCollect,
  type MasteryKind,
  type MasteryReward,
  type MasteryState,
  type Profile,
} from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';
import { chestIcon } from '../../design/items.ts';
import { chestsName } from '../../shared/ui/game/chestNames.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { ChestCascade } from '../../shared/ui/game/ChestReveal.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { bossesKey, masteryKey } from './api.ts';
import { bestRewards, claimedTier, medalName, pendingTiers, targetName, titleName } from './mastery.ts';
import { RewardTile } from '../../shared/ui/game/RewardTile.tsx';
import { TitleCelebration } from './TitleCelebration.tsx';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { useProfile } from '../profiles/index.ts';

/** Affichage des paliers : étapes du chemin, annonce des gains, titres sous le pseudo. */

export { PathStep, RewardStep } from '../../shared/ui/Path.tsx';

/** Ce que la partie a fait gagner : médailles de chapitre et titres (contour pour une classe), à récupérer. */
export function RewardNews({
  profileId,
  rewards,
}: {
  readonly profileId: string;
  readonly rewards: readonly MasteryReward[];
}) {
  const { data: profile } = useProfile(profileId);
  const newTitle = (r: MasteryReward) => ({ text: `Titre à récupérer : ${titleName(r)}` });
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
      <li className="text-muted text-base font-bold">Tes récompenses t’attendent en bas du parcours.</li>
    </ul>
  );
}

/**
 * Récupération d'un toucher : renvoie `collect` (à brancher sur une tuile) et `view`, l'écran qui s'ouvre
 * ensuite : ouverture des coffres puis « Récupéré », ou fête du titre. Le serveur ne remet qu'une fois.
 */
export function useCollect(profile: Pick<Profile, 'id' | 'avatar' | 'gender'>) {
  const qc = useQueryClient();
  const [shown, setShown] = useState<{ readonly what: MasteryCollect['what']; readonly claim: MasteryClaim } | null>(
    null,
  );
  const { mutate } = useMutation({
    mutationFn: (c: MasteryCollect) => request(api.collectMasteryRewards, { params: { id: profile.id }, body: c }),
    onSuccess: (claim, { what }) => {
      setShown({ what, claim });
      // Pièces, diamant, objets et paliers viennent de changer.
      void qc.invalidateQueries({ queryKey: masteryKey(profile.id) });
      void qc.invalidateQueries({ queryKey: bossesKey(profile.id) });
      void qc.invalidateQueries({ queryKey: ['profiles'] });
    },
  });
  const close = () => setShown(null);
  let view = null;
  if (shown?.what === 'chest' && shown.claim.chests.length > 0) {
    view = (
      <section
        aria-label="Coffres récupérés"
        className="bg-bg fixed inset-0 z-40 flex flex-col gap-3 overflow-auto p-4"
      >
        <ChestCascade chests={shown.claim.chests} />
        <GameButton variant="surface" size="sm" className="self-center" onClick={close}>
          Récupéré
        </GameButton>
      </section>
    );
  }
  const title = shown?.what === 'title' ? shown.claim.rewards.at(-1) : undefined;
  if (title) view = <TitleCelebration profile={profile} reward={title} onClose={close} />;
  // Hors du parcours : ses étapes sont animées (transformées) et décaleraient l'écran plein cadre.
  return { collect: mutate, view: view && createPortal(view, document.body) };
}

/**
 * Coffres gagnés d'une cible : à récupérer, ou grisés (sans texte), ou « tous à toi ». Un palier compte
 * 1 coffre (chapitre), 2 (matière) ou 3 (classe), nommés par leur matière : « 2 coffres d'argent ».
 */
export function ChestReward({
  rewards,
  kind,
  target,
  next,
  allDone,
  iconSize,
  onCollect,
}: {
  readonly rewards: readonly MasteryState[];
  readonly kind: MasteryKind;
  readonly target: string;
  readonly next: { readonly tier: BossMedal; readonly done: number; readonly total: number } | null;
  readonly allDone: string;
  readonly iconSize: number;
  readonly onCollect: (c: MasteryCollect) => void;
}) {
  const pending = pendingTiers(rewards, kind, target, 'chest');
  const count = ECONOMY.masteryChest.chests[kind];
  const name = (tier: BossMedal) => chestsName(tier, count);
  const best = highestTier(pending);
  const tier = best ?? next?.tier ?? 'diamant';
  const icon = <GameIcon id={chestIcon(chestOfMatter(tier), !best && next === null)} size={iconSize} />;
  if (best) {
    return (
      <RewardTile
        state="ready"
        testId="chest-reward"
        icon={icon}
        title={name(best)}
        detail={
          pending.length > 1 ? `Touche pour récupérer (${pending.length * count} coffres)` : 'Touche pour récupérer'
        }
        onClaim={() => onCollect({ what: 'chest', kind, target })}
      />
    );
  }
  return (
    <RewardTile
      state={next ? 'locked' : 'claimed'}
      testId="chest-reward"
      icon={icon}
      title={next ? name(next.tier) : allDone}
      detail={next ? undefined : 'Récupéré'}
    />
  );
}

/** Titre d'une matière ou d'une classe : à récupérer, déjà à soi, ou grisé (sans texte). */
export function TitleReward({
  rewards,
  kind,
  target,
  next,
  title,
  art,
  onCollect,
}: {
  readonly rewards: readonly MasteryState[];
  readonly kind: MasteryKind;
  readonly target: string;
  readonly next: { readonly tier: BossMedal } | null;
  readonly title: (tier: BossMedal) => string;
  readonly art: (tier: BossMedal) => ReactNode;
  readonly onCollect: (c: MasteryCollect) => void;
}) {
  const best = highestTier(pendingTiers(rewards, kind, target, 'title'));
  const own = claimedTier(rewards, kind, target);
  if (best) {
    return (
      <RewardTile
        state="ready"
        testId="title-reward"
        icon={art(best)}
        title={title(best)}
        detail="Touche pour récupérer ton titre"
        onClaim={() => onCollect({ what: 'title', kind, target })}
      />
    );
  }
  const shown = own ?? next?.tier ?? 'bronze';
  return (
    <RewardTile
      state={own ? 'claimed' : 'locked'}
      testId="title-reward"
      icon={art(shown)}
      title={title(shown)}
      detail={own ? 'Ton titre' : undefined}
    />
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
