import { useState } from 'react';
import { motion } from 'motion/react';
import { noop, useQueryClient } from '@tanstack/react-query';
import { Navigate, useNavigate, useParams } from 'react-router';
import { chaptersOf } from '@epicademie/content';
import {
  SUBJECTS,
  getMode,
  playedGrade,
  subjectLabel,
  type Grade,
  type Profile,
  type SubjectId,
} from '@epicademie/shared';
import { evaluationHomeQuery } from '../evaluation/index.ts';
import { onIntent } from '../../shared/lib/intent.ts';
import { acquired } from '@epicademie/engine';
import { useSkills } from '../training/index.ts';
import { EmperorScene, emperorDue, useHeroSelect } from '../boss/index.ts';
import { useRelicProgress, type RelicProgress } from '../../shared/lib/relicProgress.ts';
import { assetSrc } from '../../design/assets.ts';
import { ProgressBar } from '../../shared/ui/game/ProgressBar.tsx';
import { RELICS } from '../../design/relics.ts';
import { PathStep, RewardStep } from '../../shared/ui/Path.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { MODE_MOODS, setupBubble } from '../../shared/lib/modes.ts';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { SpeechBubble } from '../../shared/ui/SpeechBubble.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { SoonBadge } from '../../shared/ui/game/SoonBadge.tsx';
import { SubjectIcon } from '../../shared/ui/game/SubjectIcon.tsx';
import { DefiLockDialog, lockLabel, lockMessage, LockProgress, useBestScores, useDefiAccess } from '../defis/index.ts';
import { ModeBanner, ModeNote } from './ModeBanner.tsx';
import { CHEST_ICON } from '../../shared/ui/game/ChestReveal.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { useEntrance } from '../../shared/lib/entrance.ts';

/** Entraînement, Mode Histoire et Défis : en-tête réduit à la flèche de retour. */
const COMPACT_MENUS: ReadonlySet<string> = new Set(['entrainement', 'boss', 'chrono', 'survie']);

/** Après le choix du mode : choix de la matière. */
export function ModeSetup({ profile }: { readonly profile: Profile }) {
  const enter = useEntrance();
  const { modeId = '' } = useParams();
  const mode = getMode(modeId);
  const [toast, showToast] = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: skills } = useSkills(profile.id);
  const relicOf = useRelicProgress(profile);
  const bestOf = useBestScores(profile);
  const defis = useDefiAccess(profile.id);
  // Matière pas encore débloquée dont l'explication est ouverte.
  const [explain, setExplain] = useState<SubjectId | null>(null);
  // L'Empereur du Savoir se présente en plein écran une fois par jour, à l'entrée du Mode Histoire.
  const [emperor, setEmperor] = useState(() => modeId === 'boss' && emperorDue(profile.id));
  // Choix du héros du Mode Histoire : il passe avant l'Empereur et les matières.
  const heroSelect = useHeroSelect(profile, modeId === 'boss');
  if (!mode) return <Navigate to="/hub" replace />;
  const isBoss = mode.id === 'boss';
  if (heroSelect.screen) return heroSelect.screen;
  const isTraining = mode.id === 'entrainement';
  const bannerSrc = assetSrc(isBoss ? 'bosses-empereur-banniere' : 'environments-entrainement-banniere');
  const isDefi = mode.id === 'chrono' || mode.id === 'survie';
  const isEvaluation = mode.id === 'evaluation';
  // Barre sous chaque matière (classe du joueur) : notions acquises (Entraînement).
  const grade = playedGrade(profile.grade);
  const progressOf = (subject: string) => {
    const chapters = chaptersOf(subject, grade);
    const ids = chapters.flatMap((c) => c.skills.map((k) => k.id));
    const states = new Map((skills ?? []).map((k) => [k.skillId, k]));
    const gold = ids.filter((id) => acquired(states.get(id))).length;
    return { value: gold, max: ids.length };
  };
  const back = mode.category === 'multi' ? '/multi' : '/hub';
  const playable = ['entrainement', 'boss', 'chrono', 'survie', 'evaluation'].includes(mode.id) && mode.available;
  /** Défis : accès d'une matière encore verrouillée (rien pendant le chargement ni hors des défis). */
  const lockOf = (subject: SubjectId) => {
    if (!isDefi || defis.loading) return null;
    const access = defis.accessOf(subject);
    return access.unlocked ? null : access;
  };
  const pickSubject = (subject: SubjectId, name: string, available: boolean) => {
    if (!available || chaptersOf(subject).length === 0) showToast(`${name} arrive bientôt !`);
    else if (lockOf(subject)) setExplain(subject);
    else if (mode.id === 'chrono' || mode.id === 'survie') void navigate(`/partie/defi/${mode.id}/${subject}`);
    else if (playable) void navigate(`/jouer/${mode.id}/${subject}`);
    else showToast(`${mode.name} arrive bientôt !`);
  };

  const prepare = (subject: SubjectId) => {
    if (isEvaluation) void qc.query(evaluationHomeQuery(profile.id, subject)).catch(noop);
  };

  return (
    <PageShell
      title={isTraining ? `${mode.name} : choisis ta matière` : mode.name}
      hideTitle={COMPACT_MENUS.has(mode.id)}
      back={back}
    >
      {bannerSrc && (isBoss || isTraining) ? (
        <ModeBanner
          src={bannerSrc}
          tagline={
            isBoss
              ? 'Bats les boss des matières, reprends le savoir à l’Empereur !'
              : 'Entraîne-toi, gagne des médailles et des coffres !'
          }
        />
      ) : (
        <div className="flex items-center gap-4">
          <Questy size={130} mood={MODE_MOODS[mode.id]} />
          <SpeechBubble>{setupBubble(mode)}</SpeechBubble>
        </div>
      )}
      {isBoss && emperor && <EmperorScene profileId={profile.id} onDone={() => setEmperor(false)} />}
      {isBoss && (
        // Mode Histoire : chaque boss vaincu donne un éclat de la relique de sa matière.
        <ModeNote icon={RELICS.maths.icon}>
          Chaque boss vaincu te donne un <strong>éclat de relique</strong> de sa matière. Retrouve tes reliques dans{' '}
          <strong>Mes progrès</strong> !
        </ModeNote>
      )}

      {isBoss && (
        <GameButton variant="accent" className="self-center" onClick={heroSelect.open}>
          Sélectionner un héros
        </GameButton>
      )}

      {isTraining && (
        // Entraînement : c'est ici qu'on gagne son équipement (coffres de chapitre) : message au-dessus des matières.
        <ModeNote icon={CHEST_ICON}>Complète un chapitre pour gagner son coffre !</ModeNote>
      )}

      {isBoss ? (
        <StoryPath grade={grade} relicOf={relicOf} onPick={pickSubject} />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {SUBJECTS.map((s, i) => {
            const lock = s.available ? lockOf(s.id) : null;
            const label = subjectLabel(s.id, grade);
            return (
              <motion.li
                key={s.id}
                className="relative"
                {...onIntent(() => prepare(s.id))}
                initial={enter ? { scale: 0.8, opacity: 0 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.05 + i * 0.05, type: 'spring', stiffness: 220, damping: 15 }}
              >
                <button
                  type="button"
                  onClick={() => pickSubject(s.id, subjectLabel(s.id, grade), s.available)}
                  aria-label={
                    s.available ? (lock ? `${label} : ${lockLabel(lock.medals)}` : label) : `${s.name}, à venir`
                  }
                  className={`cartoon bevel cartoon-press gloss relative flex min-h-36 w-full flex-col items-center justify-center gap-2 p-4 hover:brightness-110 ${s.available ? '' : 'opacity-60 grayscale'}`}
                  style={{ backgroundColor: `var(--subject-${s.color})` }}
                >
                  {(() => {
                    // Progression de la classe (0 pour une matière à venir) ; la relique se colore avec elle.
                    const p = s.available && chaptersOf(s.id).length > 0 ? progressOf(s.id) : { value: 0, max: 1 };
                    const relic = s.available ? relicOf(s.id) : { won: 0, max: 0 };
                    return (
                      <>
                        {/* Relique de la matière : grise, se remplit avec les boss vaincus (tous les modes). */}
                        <SubjectIcon
                          subject={s.id}
                          name={subjectLabel(s.id, grade)}
                          {...relic}
                          size={isTraining ? 80 : 72}
                        />
                        <span className="font-display text-toon text-xl tracking-wide sm:text-2xl">
                          {subjectLabel(s.id, grade)}
                        </span>
                        {lock ? (
                          // Matière pas encore débloquée : le cadenas seul ; le compte « x/5 » est dans la fenêtre.
                          <LockProgress />
                        ) : isDefi ? (
                          // Défis : le record à battre plutôt qu'une barre.
                          <span className="font-display text-toon rounded-full bg-black/25 px-3 py-0.5 text-base">
                            {(() => {
                              const best = bestOf(mode.id, s.id);
                              return best > 0 ? `Record : ${best} pts` : 'Pas encore de record';
                            })()}
                          </span>
                        ) : (
                          !isEvaluation && (
                            <ProgressBar
                              className="w-full"
                              value={p.value}
                              max={Math.max(1, p.max)}
                              color="var(--success)"
                              label={`Notions acquises en ${s.name}`}
                              size="sm"
                            />
                          )
                        )}
                      </>
                    );
                  })()}
                </button>
                {!s.available && <SoonBadge />}
              </motion.li>
            );
          })}
        </ul>
      )}
      {explain && (
        <DefiLockDialog
          message={lockMessage(
            defis.accessOf(explain).missing,
            subjectLabel(explain, grade),
            defis.accessOf(explain).medals,
          )}
          subject={explain}
          onClose={() => setExplain(null)}
        />
      )}
      {toast}
    </PageShell>
  );
}

/**
 * Mode Histoire : les matières en parcours, chacune avec sa relique ; au bout, l'Empereur du Savoir,
 * objectif visible mais verrouillé (le combat final n'existe pas encore).
 */
function StoryPath({
  grade,
  relicOf,
  onPick,
}: {
  readonly grade: Grade;
  readonly relicOf: (subject: string) => RelicProgress;
  readonly onPick: (subject: SubjectId, name: string, available: boolean) => void;
}) {
  const enter = useEntrance();
  // Une matière à venir ou sans boss dans la classe n'a pas de relique à reconstituer.
  const relics = SUBJECTS.filter((s) => s.available)
    .map((s) => relicOf(s.id))
    .filter((r) => r.max > 0);
  const rebuilt = relics.filter((r) => r.won === r.max).length;
  const emperor = assetSrc('bosses-empereur-empereur');
  return (
    <ol aria-label="Chemin des matières" className="flex flex-col gap-4">
      {SUBJECTS.map((s, i) => {
        const label = subjectLabel(s.id, grade);
        const { won, max } = s.available ? relicOf(s.id) : { won: 0, max: 0 };
        const state = max > 0 && won === max ? 'Relique reconstituée !' : `Éclats rassemblés : ${won}/${max}`;
        return (
          <PathStep key={s.id}>
            <motion.div
              className="relative"
              initial={enter ? { y: 20, opacity: 0 } : false}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.04 }}
            >
              <button
                type="button"
                onClick={() => onPick(s.id, label, s.available)}
                aria-label={s.available ? label : `${s.name}, à venir`}
                aria-describedby={s.available ? `eclats-${s.id}` : undefined}
                className={`cartoon bevel cartoon-press gloss relative flex w-full items-center gap-3 p-3 text-left hover:brightness-110 ${s.available ? '' : 'opacity-60 grayscale'}`}
                style={{ backgroundColor: `var(--subject-${s.color})` }}
              >
                <SubjectIcon subject={s.id} name={label} won={won} max={max} size={72} />
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <span className="font-display text-toon text-2xl tracking-wide">{label}</span>
                  {s.available && (
                    <span
                      id={`eclats-${s.id}`}
                      className="font-display text-toon rounded-full bg-black/25 px-3 py-0.5 text-base"
                    >
                      {state}
                    </span>
                  )}
                </span>
              </button>
              {!s.available && <SoonBadge />}
            </motion.div>
          </PathStep>
        );
      })}
      <PathStep last>
        <div role="group" aria-label={`L’Empereur du Savoir : verrouillé, ${relicCount(rebuilt, relics.length)}`}>
          <RewardStep
            icon={
              <span className="relative shrink-0">
                {emperor && <img src={emperor} alt="" aria-hidden className="h-28 w-28 object-contain" />}
                <span aria-hidden className="absolute -right-1 -bottom-1">
                  <GameIcon id="icons-status-locked" size={36} />
                </span>
              </span>
            }
            title="L’Empereur du Savoir"
            detail={`Verrouillé · Reliques reconstituées : ${rebuilt}/${relics.length}`}
          />
        </div>
      </PathStep>
    </ol>
  );
}

const relicCount = (won: number, max: number) => `${won} relique${won > 1 ? 's' : ''} sur ${max}`;
