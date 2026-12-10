import { useEffect, useRef, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { classTitle } from '@epicademie/engine';
import { BOSS_MEDALS, type Grade, type MasteryState, type Profile, type TitleChoice } from '@epicademie/shared';
import { BeltArt } from '../../shared/ui/game/BeltArt.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { useSetTitleChoice } from '../profiles/index.ts';
import { titleOf } from '../training/index.ts';
import { insigniaSrc, insigniaSubject } from '../../design/titles.ts';

/**
 * Fenêtre « Changer de titre » (ouverte depuis l'en-tête de « Mes progrès ») : l'enfant choisit sa
 * ceinture parmi les titres de classe gagnés (la ceinture de base est toujours disponible) et son
 * insigne parmi les titres de matière gagnés (ou aucun). Le choix est enregistré côté serveur, qui
 * refuse un titre non gagné. Un toucher applique aussitôt ; Échap ou « Fermer » ferme, le focus
 * revient sur le bouton d'ouverture.
 */
export function TitleChoiceDialog({
  profile,
  rewards,
  onClose,
}: {
  readonly profile: Profile;
  /** Titres gagnés et récupérés. */
  readonly rewards: readonly MasteryState[];
  readonly onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const screenRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const setChoice = useSetTitleChoice(profile.id);
  useEffect(() => screenRef.current?.focus(), []);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'Tab') {
      e.preventDefault();
      closeRef.current?.focus();
    }
  };

  const choice: TitleChoice = profile.titleChoice ?? { belt: null, insignia: null };
  const wonClasses = [...new Set(rewards.filter((r) => r.kind === 'classe').map((r) => `${r.target}:${r.tier}`))]
    .map((key) => {
      const [grade, tier] = key.split(':') as [Grade, (typeof BOSS_MEDALS)[number]];
      return { grade, tier };
    })
    .sort((a, b) => BOSS_MEDALS.indexOf(b.tier) - BOSS_MEDALS.indexOf(a.tier) || a.grade.localeCompare(b.grade));
  const wonSubjects = [...new Set(rewards.filter((r) => r.kind === 'matiere').map((r) => `${r.target}:${r.tier}`))]
    .map((key) => {
      const i = key.lastIndexOf(':');
      return { target: key.slice(0, i), tier: key.slice(i + 1) as (typeof BOSS_MEDALS)[number] };
    })
    .sort((a, b) => BOSS_MEDALS.indexOf(b.tier) - BOSS_MEDALS.indexOf(a.tier) || a.target.localeCompare(b.target));

  const pick = (next: TitleChoice) => setChoice.mutate(next);
  const beltOn = (grade: string | null, tier: string | null) =>
    (choice.belt?.grade ?? null) === grade && (choice.belt?.tier ?? null) === tier;
  const insigniaOn = (target: string | null, tier: string | null) =>
    (choice.insignia?.target ?? null) === target && (choice.insignia?.tier ?? null) === tier;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#08040f]/70 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="changer-de-titre"
        ref={screenRef}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="w-[min(94vw,560px)] max-h-[90vh] overflow-y-auto rounded-[28px] bg-[radial-gradient(ellipse_120%_70%_at_50%_0%,#7c4dff_0%,#4d24b8_55%,#3a1b93_100%)] px-4 py-6 text-center text-white shadow-[0_0_60px_rgba(124,77,255,0.45)] outline-none"
        initial={reduce ? false : { scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        <h2 id="changer-de-titre" className="font-display text-toon text-3xl tracking-wide sm:text-4xl">
          Changer de titre
        </h2>

        <h3 className="font-display mt-5 text-xl tracking-wide">Ma ceinture</h3>
        <ul aria-label="Ceintures gagnées" className="mt-3 flex flex-wrap justify-center gap-3">
          <li>
            <button
              type="button"
              aria-pressed={beltOn(null, null)}
              onClick={() => pick({ ...choice, belt: null })}
              className="cartoon cartoon-press flex w-28 flex-col items-center gap-1 rounded-2xl bg-white/10 p-2"
            >
              <BeltArt belt="base" size={92} />
              <span className="text-sm font-bold">Ceinture de base</span>
            </button>
          </li>
          {wonClasses.map(({ grade, tier }) => (
            <li key={`${grade}:${tier}`}>
              <button
                type="button"
                aria-pressed={beltOn(grade, tier)}
                onClick={() => pick({ ...choice, belt: { grade, tier } })}
                className="cartoon cartoon-press flex w-28 flex-col items-center gap-1 rounded-2xl bg-white/10 p-2"
              >
                <BeltArt belt={tier} emblem={tier} size={92} />
                <span className="text-sm font-bold">{classTitle(tier, grade)}</span>
              </button>
            </li>
          ))}
        </ul>

        <h3 className="font-display mt-6 text-xl tracking-wide">Mon insigne</h3>
        <ul aria-label="Insignes gagnés" className="mt-3 flex flex-wrap justify-center gap-3">
          <li>
            <button
              type="button"
              aria-pressed={insigniaOn(null, null)}
              onClick={() => pick({ ...choice, insignia: null })}
              className="cartoon cartoon-press flex w-28 flex-col items-center gap-1 rounded-2xl bg-white/10 p-2"
            >
              <BeltArt belt="base" size={92} />
              <span className="text-sm font-bold">Aucun insigne</span>
            </button>
          </li>
          {wonSubjects.map(({ target, tier }) => {
            const subject = insigniaSubject(target);
            return (
              <li key={`${target}:${tier}`}>
                <button
                  type="button"
                  aria-pressed={insigniaOn(target, tier)}
                  onClick={() => pick({ ...choice, insignia: { target, tier } })}
                  className="cartoon cartoon-press flex w-28 flex-col items-center gap-1 rounded-2xl bg-white/10 p-2"
                >
                  <span className="flex h-[92px] w-[92px] items-center justify-center">
                    <img
                      src={insigniaSrc(subject, tier)}
                      alt=""
                      draggable={false}
                      className="max-h-full max-w-full object-contain select-none"
                    />
                  </span>
                  <span className="text-sm font-bold">{titleOf(tier, target)}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <GameButton ref={closeRef} className="mt-6" onClick={onClose}>
          Fermer
        </GameButton>
      </motion.div>
    </motion.div>
  );
}
