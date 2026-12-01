import { useState, type ReactNode } from 'react';
import type { MasteryReward, Profile, TitleChoice, TitlePick } from '@epicademie/shared';
import { BELT_FRAME, beltSrc } from '../../design/titles.ts';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { earnedTitles, Insignia, playerTitles, TitleIcon, titleName, wornTitleOf } from '../training/index.ts';
import { useSaveTitleChoice, useTitleChoice } from './api.ts';

/**
 * En-tête de « Mes progrès » : la ceinture portée (titre de classe) avec l'insigne choisi (titre de
 * matière) dans son emplacement rond, le choix parmi les titres gagnés et leur liste.
 */

const NONE: TitleChoice = { belt: null, insignia: null };
const NO_BELT = 'Ceinture de base';
const NO_INSIGNIA = 'Aucun insigne';
/** Part de la largeur de la ceinture occupée par son emplacement rond. */
const SLOT = `${(BELT_FRAME.slot / BELT_FRAME.width) * 100}%`;

/** Récompense désignée par un choix (la sorte vient de la place : ceinture ou insigne). */
const asReward = (kind: 'classe' | 'matiere', pick: TitlePick): MasteryReward => ({ kind, ...pick });

function BeltImage({ belt, className }: { readonly belt: TitlePick | null; readonly className: string }) {
  const label = belt ? `Ceinture : ${titleName(asReward('classe', belt))}` : NO_BELT;
  return (
    <img
      src={beltSrc(belt?.tier ?? 'base')}
      alt={label}
      width={BELT_FRAME.width}
      height={BELT_FRAME.height}
      draggable={false}
      decoding="async"
      className={`h-auto select-none ${className}`}
    />
  );
}

function WornBelt({ choice }: { readonly choice: TitleChoice }) {
  const insignia = choice.insignia && asReward('matiere', choice.insignia);
  return (
    <div className="relative w-full max-w-88">
      <BeltImage belt={choice.belt} className="w-full" />
      {insignia && (
        <span
          role="img"
          aria-label={`Insigne : ${titleName(insignia)}`}
          className="absolute top-1/2 left-1/2 flex aspect-square -translate-x-1/2 -translate-y-1/2"
          style={{ width: SLOT }}
        >
          <Insignia reward={insignia} size="100%" />
        </span>
      )}
    </div>
  );
}

interface OptionProps {
  readonly label: string;
  readonly selected: boolean;
  readonly onPick: () => void;
  readonly children: ReactNode;
}

function Option({ label, selected, onPick, children }: OptionProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      className={`cartoon-press flex min-h-11 flex-col items-center justify-center gap-1 rounded-2xl border-4 p-2 ${
        selected ? 'border-accent bg-surface-2' : 'border-transparent'
      }`}
    >
      {children}
      <span className="text-xs leading-tight font-bold">{label}</span>
    </button>
  );
}

const same = (pick: TitlePick | null, r: MasteryReward) => pick?.target === r.target && pick.tier === r.tier;

/** Choix de la ceinture et de l'insigne : un toucher enregistre. */
function Wardrobe({
  rewards,
  choice,
  onChoose,
}: {
  readonly rewards: readonly MasteryReward[];
  readonly choice: TitleChoice;
  readonly onChoose: (choice: TitleChoice) => void;
}) {
  const grid = 'grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2';
  return (
    <div className="flex w-full flex-col gap-3">
      <fieldset>
        <legend className="font-display mx-auto text-xl tracking-wide">Ma ceinture</legend>
        <div className={grid}>
          <Option label={NO_BELT} selected={!choice.belt} onPick={() => onChoose({ ...choice, belt: null })}>
            <img src={beltSrc('base')} alt="" className="w-24" />
          </Option>
          {earnedTitles(rewards, 'classe').map((r) => (
            <Option
              key={`${r.target}-${r.tier}`}
              label={titleName(r)}
              selected={same(choice.belt, r)}
              onPick={() => onChoose({ ...choice, belt: { target: r.target, tier: r.tier } })}
            >
              <img src={beltSrc(r.tier)} alt="" className="w-24" />
            </Option>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-display mx-auto text-xl tracking-wide">Mon insigne</legend>
        <div className={grid}>
          <Option
            label={NO_INSIGNIA}
            selected={!choice.insignia}
            onPick={() => onChoose({ ...choice, insignia: null })}
          >
            <span aria-hidden className="border-ink/40 block h-14 w-14 rounded-full border-4 border-dashed" />
          </Option>
          {earnedTitles(rewards, 'matiere').map((r) => (
            <Option
              key={`${r.target}-${r.tier}`}
              label={titleName(r)}
              selected={same(choice.insignia, r)}
              onPick={() => onChoose({ ...choice, insignia: { target: r.target, tier: r.tier } })}
            >
              <Insignia reward={r} size={56} />
            </Option>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function TitleHeader({
  profile,
  rewards,
}: {
  readonly profile: Pick<Profile, 'id' | 'name'>;
  readonly rewards: readonly MasteryReward[];
}) {
  const { data: saved } = useTitleChoice(profile.id);
  const save = useSaveTitleChoice(profile.id);
  const [open, setOpen] = useState(false);
  // Le choix en cours d'enregistrement fait foi : deux touchers rapprochés ne s'effacent pas.
  const choice = (save.isPending ? save.variables : saved) ?? NONE;
  const titles = playerTitles(rewards);
  const worn = wornTitleOf(choice);
  return (
    <section aria-label="Mon titre" className="cartoon bg-surface flex flex-col items-center gap-2 p-3 text-center">
      <p className="font-display text-2xl tracking-wide">{profile.name}</p>
      <WornBelt choice={choice} />
      {worn && <p className="font-display text-xl tracking-wide text-balance">{worn}</p>}
      {titles.length === 0 ? (
        <p className="text-muted text-sm font-bold">
          Gagne la médaille de tous les chapitres d’une matière pour ton premier titre !
        </p>
      ) : (
        <>
          {/* Le choix attend d'être relu : il ne peut pas écraser ce qui est déjà enregistré. */}
          <GameButton variant="surface" size="sm" disabled={!saved} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Fermer' : 'Choisir ma ceinture et mon insigne'}
          </GameButton>
          {save.isError && (
            <p role="alert" className="font-bold">
              Ton choix n’a pas été enregistré : réessaie.
            </p>
          )}
          {open && <Wardrobe rewards={rewards} choice={choice} onChoose={(next) => save.mutate(next)} />}
          <ul aria-label="Mes titres gagnés" className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            {titles.map((r) => (
              <li key={`${r.kind}-${r.target}`} className="flex max-w-full items-center gap-1 font-bold">
                <TitleIcon reward={r} size={36} />
                <span className="min-w-0">{titleName(r)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
