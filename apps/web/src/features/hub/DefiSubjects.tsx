import { motion, useReducedMotion } from 'motion/react';
import { SUBJECTS, subjectLabel, type Grade, type SubjectId } from '@epicademie/shared';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { SubjectGrid, SubjectTile } from '../../shared/ui/game/SubjectTile.tsx';
import { lockLabel } from '../defis/index.ts';

type DefiId = 'chrono' | 'survie';
type Lock = { readonly medals: number } | null;

/** Nom affiché et phrase d'accroche de chaque défi. */
const LOOKS: Record<DefiId, { readonly name: string; readonly tagline: string }> = {
  chrono: { name: 'Contre-la-montre', tagline: '60 secondes, un max de bonnes réponses !' },
  survie: { name: 'Survie', tagline: '3 vies : tiens le plus longtemps !' },
};
/**
 * Défis (Chrono, Survie) : choix de la matière, au même thème que le Mode Histoire et l'Entraînement (refonte du
 * 02/12) : en-tête du mode (icône, nom, accroche ; pas d'image de bannière), puis une tuile par matière aux couleurs de la
 * matière (emblème, nom, record à battre), sans traits de liaison : ce n'est pas un parcours. Jouables d'abord,
 * verrouillées ensuite (tuile en couleur, emblème grisé avec le cadenas ; un toucher explique comment les débloquer) ; matières à venir
 * citées en bas.
 */
export function DefiSubjects({
  mode,
  grade,
  lockOf,
  bestOf,
  onPick,
  onIntent,
}: {
  readonly mode: DefiId;
  readonly grade: Grade;
  readonly lockOf: (subject: SubjectId) => Lock;
  readonly bestOf: (subject: SubjectId) => number;
  readonly onPick: (subject: SubjectId, name: string, available: boolean) => void;
  readonly onIntent: (subject: SubjectId) => void;
}) {
  const reduce = useReducedMotion();
  const look = LOOKS[mode];
  const open = SUBJECTS.filter((s) => s.available);
  const rows = [...open.filter((s) => !lockOf(s.id)), ...open.filter((s) => lockOf(s.id))];
  const soon = SUBJECTS.filter((s) => !s.available);
  return (
    <>
      <header className="flex items-center gap-3">
        <GameIcon id={`icons-modes-${mode}`} size={80} />
        <div className="flex min-w-0 flex-col">
          {/* Le titre de la page (lu par les lecteurs d'écran) est celui de l'en-tête ; ici, son pendant visible. */}
          <p aria-hidden className="font-display text-toon text-3xl tracking-wide">
            {look.name}
          </p>
          <p className="font-display text-lg tracking-wide text-[var(--gold)]">{look.tagline}</p>
        </div>
      </header>

      <SubjectGrid label="Matières">
        {[...rows, ...soon].map((s, i) => {
          const lock = s.available ? lockOf(s.id) : null;
          const label = subjectLabel(s.id, grade);
          const best = bestOf(s.id);
          return (
            <motion.li
              key={s.id}
              onPointerEnter={() => onIntent(s.id)}
              initial={reduce ? false : { y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05 * i, type: 'spring', stiffness: 260, damping: 22 }}
            >
              <SubjectTile
                subject={s}
                grade={grade}
                locked={lock !== null}
                onClick={() => onPick(s.id, label, true)}
                ariaLabel={lock ? `${label} : ${lockLabel(lock.medals)}` : label}
                {...(s.available && !lock
                  ? {
                      describedBy: `record-${s.id}`,
                      extra: (
                        <span id={`record-${s.id}`} className="sr-only">
                          {best > 0 ? `Record : ${best} points` : 'Pas encore de record'}
                        </span>
                      ),
                      footer: (
                        <span
                          aria-hidden
                          className="font-display text-toon flex items-center gap-1.5 rounded-full bg-black/25 py-0.5 pr-3 pl-1 text-sm"
                        >
                          {best > 0 ? (
                            <>
                              <GameIcon id="rewards-collectibles-trophy" size={20} />
                              Record : {best}
                            </>
                          ) : (
                            <span className="px-1.5">Premier record à poser</span>
                          )}
                        </span>
                      ),
                    }
                  : {})}
              />
            </motion.li>
          );
        })}
      </SubjectGrid>
    </>
  );
}
