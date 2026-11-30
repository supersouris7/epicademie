import { motion } from 'motion/react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { chapterSens, type Sens, getOpenChapter } from '@epicademie/content';
import { SensNote } from '../../shared/ui/SensNote.tsx';
import type { Profile } from '@epicademie/shared';
import { useDisabledSkills, useSkills } from './api.ts';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { medal } from '@epicademie/engine';
import { localToday } from '../../shared/lib/dates.ts';
import { masteryOf } from '../../shared/lib/progress.ts';
import { EPREUVE_SKILL } from './epreuve.ts';
import { useEntrance } from '../../shared/lib/entrance.ts';
import { NextChest } from './NextChest.tsx';
import { skillPath } from './path.ts';

/** Entraînement : le chemin des notions d'un chapitre, jusqu'à son Épreuve. */
export function Notions({ profile }: { readonly profile: Profile }) {
  const enter = useEntrance();
  const { subject = '', chapterId = '' } = useParams();
  const navigate = useNavigate();
  const chapter = getOpenChapter(chapterId);
  const { data } = useSkills(profile.id);
  const { data: disabled } = useDisabledSkills();
  if (chapter?.subject !== subject) return <Navigate to={`/jouer/entrainement/${subject}`} replace />;
  const states = new Map((data ?? []).map((s) => [s.skillId, s]));
  const today = localToday();
  const open = (skillId: string) => void navigate(skillPath({ chapterId: chapter.id, skillId }));
  return (
    <PageShell title={chapter.title} back={`/jouer/entrainement/${subject}?classe=${chapter.grade}`}>
      <WhyLearn sens={chapterSens(chapter)} />
      {/* Chemin de notions : chacune avec sa médaille et son prochain coffre ; au bout, l’Épreuve. */}
      <ol aria-label="Chemin des notions" className="flex flex-col gap-4">
        {chapter.skills.map((s, i) => {
          const st = states.get(s.id);
          const m = masteryOf(st, profile.gender);
          const due = st?.due != null && st.due <= today;
          const off = disabled?.has(s.id) === true;
          return (
            <motion.li
              key={s.id}
              initial={enter ? { x: -20, opacity: 0 } : false}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: i * 0.03 }}
              className="relative"
            >
              {/* Trait du chemin vers l’étape suivante. */}
              <span aria-hidden className="bg-outline/60 absolute top-full left-11 h-4 w-1.5 rounded-full" />
              <button
                type="button"
                onClick={() => open(s.id)}
                disabled={off}
                className="cartoon cartoon-press bg-surface flex w-full flex-wrap items-center gap-3 p-4 text-left disabled:opacity-60"
              >
                {/* Médaille tout à gauche, même taille que dans le combat de boss (64 px). */}
                <span className="shrink-0" data-testid="notion-medal">
                  <MedalBadge medal={medal(st)} size={64} />
                </span>
                {/* Titre sur toute la largeur, état en dessous : rien n'écrase le titre sur téléphone. */}
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-display text-xl tracking-wide">{s.title}</span>
                  <span className="text-sm font-bold" style={{ color: m.color }}>
                    {m.label}
                  </span>
                  <NextChest best={st?.best ?? 0} />
                </span>
                {off ? (
                  <span className="bg-surface-2 rounded-full px-3 py-1 text-sm font-bold">en maintenance</span>
                ) : (
                  due && <span className="bg-danger rounded-full px-3 py-1 text-sm font-bold text-white">à revoir</span>
                )}
              </button>
            </motion.li>
          );
        })}
        <li className="flex flex-col">
          <button
            type="button"
            onClick={() => open(EPREUVE_SKILL)}
            className="cartoon cartoon-press bg-primary font-display flex min-h-20 flex-col items-center justify-center gap-1 p-2 text-2xl tracking-wide text-white"
          >
            <span>Épreuve du chapitre</span>
            <span className="font-body text-base font-bold tracking-normal">
              Réussis 80 % pour valider le chapitre et gagner son coffre
            </span>
          </button>
        </li>
      </ol>
    </PageShell>
  );
}

/** Ouverture du chapitre : donner envie, sans clic. Rien si le chapitre n'a pas encore de « sens ». */
function WhyLearn({ sens }: { readonly sens: readonly Sens[] }) {
  if (sens.length === 0) return null;
  return (
    <section aria-labelledby="pourquoi" className="cartoon bg-surface-2 flex flex-col gap-1 p-3">
      <h2 id="pourquoi" className="font-display text-xl tracking-wide">
        Pourquoi apprendre ça ?
      </h2>
      {sens.map((s) => (
        <SensNote key={s.text} sens={s} />
      ))}
    </section>
  );
}
