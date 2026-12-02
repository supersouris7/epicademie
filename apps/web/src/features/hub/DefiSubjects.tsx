import { motion, useReducedMotion } from 'motion/react';
import { SUBJECTS, subjectLabel, type Grade, type ModeInfo, type SubjectId } from '@epicademie/shared';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { LockBadge, LOCKED_IMAGE_FILTER } from '../../shared/ui/game/LockBadge.tsx';
import { SubjectIcon } from '../../shared/ui/game/SubjectIcon.tsx';
import { lockLabel } from '../defis/index.ts';

type Lock = { readonly medals: number } | null;

/**
 * Défis (Chrono, Survie) : choix de la matière, refait le 02/12 pour tenir sur un écran. En tête, l'icône du mode,
 * son nom et sa règle ; puis une ligne par matière (emblème, nom, record à battre), les jouables d'abord, les
 * verrouillées ensuite (grisées avec le cadenas : un toucher explique comment les débloquer) ; les matières à venir
 * sont seulement citées en bas.
 */
export function DefiSubjects({
  mode,
  grade,
  lockOf,
  bestOf,
  onPick,
  onIntent,
}: {
  readonly mode: Pick<ModeInfo, 'id' | 'name' | 'pitch'>;
  readonly grade: Grade;
  readonly lockOf: (subject: SubjectId) => Lock;
  readonly bestOf: (subject: SubjectId) => number;
  readonly onPick: (subject: SubjectId, name: string, available: boolean) => void;
  readonly onIntent: (subject: SubjectId) => void;
}) {
  const reduce = useReducedMotion();
  const open = SUBJECTS.filter((s) => s.available);
  const rows = [...open.filter((s) => !lockOf(s.id)), ...open.filter((s) => lockOf(s.id))];
  const soon = SUBJECTS.filter((s) => !s.available);
  return (
    <>
      <header className="flex items-center gap-3">
        <GameIcon id={`icons-modes-${mode.id}`} size={76} />
        <div className="flex min-w-0 flex-col">
          {/* Le titre de la page (lu par les lecteurs d'écran) est celui de l'en-tête ; ici, son pendant visible. */}
          <p aria-hidden className="font-display text-toon text-3xl tracking-wide">
            {mode.name}
          </p>
          <p className="text-muted font-bold">{mode.pitch}.</p>
        </div>
      </header>

      <ul aria-label="Matières" className="flex flex-col gap-2.5">
        {rows.map((s, i) => {
          const lock = lockOf(s.id);
          const label = subjectLabel(s.id, grade);
          const best = bestOf(s.id);
          return (
            <motion.li
              key={s.id}
              onPointerEnter={() => onIntent(s.id)}
              initial={reduce ? false : { x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.04 * i, type: 'spring', stiffness: 260, damping: 22 }}
            >
              <button
                type="button"
                onClick={() => onPick(s.id, label, true)}
                aria-label={lock ? `${label} : ${lockLabel(lock.medals)}` : label}
                aria-describedby={lock ? undefined : `record-${s.id}`}
                className={`cartoon bevel cartoon-press relative flex min-h-[4.25rem] w-full items-center gap-3 px-3 py-1.5 text-left hover:brightness-110 ${
                  lock ? 'bg-surface-2' : 'gloss'
                }`}
                style={lock ? undefined : { backgroundColor: `var(--subject-${s.color})` }}
              >
                <span aria-hidden className="relative flex shrink-0">
                  <span className="flex" style={lock ? { filter: LOCKED_IMAGE_FILTER } : undefined}>
                    <SubjectIcon subject={s.id} name={label} won={1} max={1} size={52} />
                  </span>
                  {lock && <LockBadge />}
                </span>
                <span
                  className={`font-display min-w-0 flex-1 text-2xl tracking-wide ${lock ? 'text-muted' : 'text-toon'}`}
                >
                  {label}
                </span>
                {!lock && (
                  <span id={`record-${s.id}`} className="sr-only">
                    {best > 0 ? `Record : ${best} points` : 'Pas encore de record'}
                  </span>
                )}
                {!lock && (
                  <span
                    aria-hidden
                    className="font-display text-toon flex shrink-0 items-center gap-1.5 rounded-full bg-black/25 py-1 pr-3 pl-1.5 text-lg"
                  >
                    {best > 0 ? (
                      <>
                        <GameIcon id="rewards-collectibles-trophy" size={26} />
                        {best}
                      </>
                    ) : (
                      <span className="px-1.5">À toi !</span>
                    )}
                  </span>
                )}
              </button>
            </motion.li>
          );
        })}
      </ul>
      {soon.length > 0 && (
        <p className="text-muted text-center text-sm font-bold">
          Bientôt : {soon.map((s) => subjectLabel(s.id, grade)).join(', ')}
        </p>
      )}
    </>
  );
}
