import { useState } from 'react';
import { classTierTarget, classTitle, tierRank } from '@epicademie/engine';
import { BOSS_MEDALS, playedGrade, type MasteryState, type Profile } from '@epicademie/shared';
import { CampusBadges } from '../campus/index.ts';
import { ProgressBar } from '../../shared/ui/game/ProgressBar.tsx';
import { BeltArt } from '../../shared/ui/game/BeltArt.tsx';
import { TitleChoiceDialog } from './TitleChoiceDialog.tsx';
import { titleOf } from '../training/index.ts';

/**
 * En-tête de « Mes progrès » : la ceinture du titre de classe choisi, avec l'insigne du titre de
 * matière choisi dans son emplacement rond, le libellé des titres portés (« Maître de 5e ·
 * Virtuose en Maths »), un bouton pour les changer, et la barre vers le prochain titre de classe
 * (20, 40, 70 puis 100 % de notions médaillées).
 */
export function TitleHeader({
  profile,
  rewards,
  medaled,
  total,
}: {
  readonly profile: Profile;
  /** Titres gagnés et récupérés. */
  readonly rewards: readonly MasteryState[];
  /** Notions de la classe jouée qui ont une médaille, et notions de la classe. */
  readonly medaled: number;
  readonly total: number;
}) {
  const [open, setOpen] = useState(false);
  const grade = playedGrade(profile.grade);
  const mine = rewards.filter((r) => r.kind === 'classe' && r.target === grade).map((r) => r.tier);
  const next = BOSS_MEDALS[Math.max(0, ...mine.map((t) => tierRank(t)))] ?? null;
  const target = next ? classTierTarget(next, total) : total;
  const choice = profile.titleChoice ?? null;
  const label = [
    choice?.belt ? classTitle(choice.belt.tier, choice.belt.grade) : null,
    choice?.insignia ? titleOf(choice.insignia.tier, choice.insignia.target) : null,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <section
      aria-label="Mon titre"
      className="cartoon bg-surface flex flex-col items-center gap-3 p-4 text-center sm:flex-row sm:text-left"
    >
      <BeltArt belt={choice?.belt?.tier ?? 'base'} insignia={choice?.insignia} size={150} />
      <div className="flex w-full min-w-0 flex-1 flex-col gap-2">
        <p className="font-display text-xl tracking-wide">{profile.name}</p>
        <p className="font-display text-gold text-2xl tracking-wide">{label || 'Aucun titre pour l’instant'}</p>
        <p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="cartoon cartoon-press bg-surface-2 rounded-xl px-3 py-1.5 font-bold"
          >
            Changer de titre
          </button>
        </p>
        {next ? (
          <>
            <p className="text-muted font-bold">Prochain titre : {classTitle(next, grade)}</p>
            <ProgressBar
              value={Math.min(medaled, target)}
              max={target}
              size="lg"
              color="var(--gold)"
              label={`Progression vers ${classTitle(next, grade)}`}
              text={`${Math.min(medaled, target)} / ${target}`}
            />
            <p className="font-bold">notions médaillées pour l’obtenir</p>
          </>
        ) : (
          <p className="font-bold">Titre maximum de la classe : bravo !</p>
        )}
        <CampusBadges profileId={profile.id} />
      </div>
      {open && <TitleChoiceDialog profile={profile} rewards={rewards} onClose={() => setOpen(false)} />}
    </section>
  );
}
