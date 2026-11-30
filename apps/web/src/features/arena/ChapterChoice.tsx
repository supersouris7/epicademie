import { useEffect, useState } from 'react';
import { chaptersOf } from '@epicademie/content';
import { playedGrade, SUBJECTS, subjectLabel, type Profile, type SubjectId } from '@epicademie/shared';
import { useGradeChoice } from '../../shared/lib/grades.ts';
import { GradeTabs } from '../../shared/ui/GradeTabs.tsx';
import { PremiumLock } from '../../shared/ui/game/PremiumLock.tsx';
import { SoonBadge } from '../../shared/ui/game/SoonBadge.tsx';
import { useChapterAccess } from '../parent/index.ts';

const playable = SUBJECTS.filter((s) => s.available && chaptersOf(s.id).length > 0);
const chip = (active: boolean) => `cartoon cartoon-press px-3 py-2 font-bold ${active ? 'gloss text-white' : ''}`;

/**
 * Duel : la matière, puis la classe et le chapitre. Le chapitre retenu (le premier jouable par
 * défaut) est signalé à `onChange` ; null si la famille n'en a aucun dans cette classe.
 */
export function ChapterChoice({
  profile,
  onChange,
}: {
  readonly profile: Profile;
  readonly onChange: (chapterId: string | null) => void;
}) {
  const [subject, setSubject] = useState<SubjectId>(playable[0]?.id ?? 'maths');
  const { grade, grades, own, setGrade } = useGradeChoice(profile, subject);
  const chapters = chaptersOf(subject, grade);
  const canPlay = useChapterAccess();
  const [picked, setPicked] = useState<string | null>(null);
  const open = chapters.filter((c) => canPlay(c.id));
  const chosen = (open.find((c) => c.id === picked) ?? open[0])?.id ?? null;
  useEffect(() => onChange(chosen), [chosen, onChange]);
  return (
    <>
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-2xl tracking-wide">1. La matière</h2>
        <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Matière">
          {SUBJECTS.map((s) => {
            const available = playable.includes(s);
            const label = subjectLabel(s.id, playedGrade(profile.grade));
            return (
              <span key={s.id} className="relative">
                <button
                  type="button"
                  role="radio"
                  aria-checked={subject === s.id}
                  aria-label={available ? label : `${label}, à venir`}
                  disabled={!available}
                  onClick={() => setSubject(s.id)}
                  className={`${chip(subject === s.id)} ${available ? '' : 'opacity-60 grayscale'}`}
                  style={{ backgroundColor: subject === s.id ? `var(--subject-${s.color})` : 'var(--surface)' }}
                >
                  {label}
                </button>
                {!available && <SoonBadge />}
              </span>
            );
          })}
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-2xl tracking-wide">2. Le chapitre</h2>
        <GradeTabs grades={grades} value={grade} own={own} onChange={setGrade} />
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Chapitre">
          {chapters.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={chosen === c.id}
              disabled={!canPlay(c.id)}
              onClick={() => setPicked(c.id)}
              className={`${chip(chosen === c.id)} ${chosen === c.id ? 'bg-accent' : 'bg-surface'}`}
            >
              {c.title}
              {!canPlay(c.id) && <PremiumLock />}
            </button>
          ))}
        </div>
        {!chosen && (
          <p className="text-muted font-bold">
            Ces chapitres font partie de l’abonnement familial : demande à tes parents !
          </p>
        )}
      </section>
    </>
  );
}
