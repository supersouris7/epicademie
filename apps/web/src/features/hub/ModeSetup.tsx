import { useState, type ReactNode } from 'react';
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
  type ModeInfo,
  type Profile,
  type SubjectId,
} from '@epicademie/shared';
import { evaluationHomeQuery } from '../evaluation/index.ts';
import { onIntent } from '../../shared/lib/intent.ts';
import { SubjectPath, TrainingShortcuts } from '../training/index.ts';
import { EmperorScene, emperorDue } from '../boss/index.ts';
import { HeroSelect } from '../profiles/index.ts';
import { useRelicProgress, type RelicProgress } from '../../shared/lib/relicProgress.ts';
import { assetSrc } from '../../design/assets.ts';
import { NudgeChevron } from '../../shared/ui/NudgeChevron.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { PathList, PathStep, RewardsHeading, RewardStep } from '../../shared/ui/Path.tsx';
import { LOCKED_IMAGE_FILTER, LockBadge } from '../../shared/ui/game/LockBadge.tsx';
import { MODE_MOODS, setupBubble } from '../../shared/lib/modes.ts';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { SpeechBubble } from '../../shared/ui/SpeechBubble.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { SubjectGrid, SubjectTile } from '../../shared/ui/game/SubjectTile.tsx';
import { DefiLockDialog, lockMessage, useBestScores, useDefiAccess } from '../defis/index.ts';
import { ModeBanner } from '../../shared/ui/game/ModeBanner.tsx';
import { DefiSubjects } from './DefiSubjects.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { useEntrance } from '../../shared/lib/entrance.ts';

/** Menus des modes : en-tête réduit à la flèche de retour, le titre n’est lu que par les lecteurs d’écran. */
const COMPACT_MENUS: ReadonlySet<string> = new Set(['entrainement', 'boss', 'chrono', 'survie', 'evaluation']);

const bannerAsset = (modeId: string) =>
  assetSrc(modeId === 'boss' ? 'bosses-empereur-banniere' : 'environments-entrainement-banniere');

/** Après le choix du mode : choix de la matière. */
export function ModeSetup({ profile }: { readonly profile: Profile }) {
  const enter = useEntrance();
  const { modeId = '' } = useParams();
  const mode = getMode(modeId);
  const [toast, showToast] = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const relicOf = useRelicProgress(profile);
  const bestOf = useBestScores(profile);
  const defis = useDefiAccess(profile.id);
  // Matière pas encore débloquée dont l'explication est ouverte.
  const [explain, setExplain] = useState<SubjectId | null>(null);
  // L'Empereur du Savoir se présente en plein écran la première fois seulement, à l'entrée du Mode Histoire (rejouable depuis sa tuile).
  const [emperor, setEmperor] = useState(() => modeId === 'boss' && emperorDue(profile.id));
  if (!mode) return <Navigate to="/hub" replace />;
  const isBoss = mode.id === 'boss';
  const isTraining = mode.id === 'entrainement';
  const bannerSrc = bannerAsset(mode.id);
  const defiId = mode.id === 'chrono' || mode.id === 'survie' ? mode.id : null;
  const isDefi = defiId !== null;
  const isEvaluation = mode.id === 'evaluation';
  const grade = playedGrade(profile.grade);
  const back = '/hub';
  const banner = bannerSrc !== null && (isBoss || isTraining);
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

  // Mode Histoire et Entraînement : les matières en parcours ; les autres modes : en tuiles.
  const paths: Partial<Record<string, ReactNode>> = {
    boss: <StoryPath grade={grade} relicOf={relicOf} onPick={pickSubject} onEmperor={() => setEmperor(true)} />,
    entrainement: <SubjectPath profile={profile} onPick={pickSubject} />,
  };

  return (
    <PageShell
      title={isTraining ? `${mode.name} : choisis ta matière` : mode.name}
      hideTitle={COMPACT_MENUS.has(mode.id)}
      {...(banner ? {} : { back })}
    >
      {defiId ? (
        <DefiSubjects
          mode={defiId}
          grade={grade}
          lockOf={lockOf}
          bestOf={(subject) => bestOf(defiId, subject)}
          onPick={pickSubject}
          onIntent={prepare}
        />
      ) : banner ? (
        <ModeBanner
          src={bannerSrc}
          onBack={() => void navigate(back)}
          tagline={
            isBoss
              ? 'Bats les boss des matières, reprends le savoir à l’Empereur !'
              : 'Entraîne-toi, gagne des médailles et des coffres !'
          }
        />
      ) : (
        <ModeHeader mode={mode} />
      )}
      <BossIntro mode={mode} profile={profile} emperor={emperor} onEmperorDone={() => setEmperor(false)} />

      {isTraining && <TrainingShortcuts profile={profile} />}
      {defiId
        ? null
        : (paths[mode.id] ?? (
            <SubjectGrid label="Matières">
              {SUBJECTS.map((s, i) => (
                <motion.li
                  key={s.id}
                  {...onIntent(() => prepare(s.id))}
                  initial={enter ? { scale: 0.8, opacity: 0 } : false}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.05 + i * 0.05, type: 'spring', stiffness: 220, damping: 15 }}
                >
                  {/* Relique de la matière : grise, se remplit avec les boss vaincus (tous les modes). */}
                  <SubjectTile
                    subject={s}
                    grade={grade}
                    relic={s.available ? relicOf(s.id) : undefined}
                    onClick={() => pickSubject(s.id, subjectLabel(s.id, grade), s.available)}
                  />
                </motion.li>
              ))}
            </SubjectGrid>
          ))}
      {explain && (
        <DefiLockDialog
          message={lockMessage(defis.accessOf(explain).missing, subjectLabel(explain, grade))}
          subject={explain}
          onClose={() => setExplain(null)}
        />
      )}
      {toast}
    </PageShell>
  );
}

/**
 * Mode Histoire : en plein écran à l'entrée — d'abord le choix du héros façon arcade (premier
 * lancement seulement : profil qui n'a jamais choisi), puis la scène du méga boss (une fois par
 * jour). « Sélectionner un héros », au-dessus des matières, rouvre l'écran arcade.
 */
function BossIntro({
  mode,
  profile,
  emperor,
  onEmperorDone,
}: {
  readonly mode: ModeInfo;
  readonly profile: Profile;
  readonly emperor: boolean;
  readonly onEmperorDone: () => void;
}) {
  const isBoss = mode.id === 'boss';
  // Premier lancement (héros jamais choisi) : l'écran arcade s'ouvre d'abord.
  const [choosingHero, setChoosingHero] = useState(() => isBoss && !profile.heroChosen);
  if (!isBoss) return null;
  return (
    <>
      <GameButton
        variant="surface"
        icon="icons-navigation-swap"
        className="self-start"
        onClick={() => setChoosingHero(true)}
      >
        Sélectionner un héros
      </GameButton>
      {choosingHero && (
        <HeroSelect
          profile={profile}
          onDone={() => setChoosingHero(false)}
          // Au premier lancement, pas de « Retour » : le choix est l'étape à franchir.
          onBack={profile.heroChosen ? () => setChoosingHero(false) : undefined}
        />
      )}
      {/* La scène du méga boss attend la fin du choix du héros (premier lancement). */}
      {!choosingHero && emperor && <EmperorScene profileId={profile.id} onDone={onEmperorDone} />}
    </>
  );
}

/** En-tête d'un mode : l'icône de la planche ; Questy seulement en repli si l'image manque. */
function ModeHeader({ mode }: { readonly mode: ModeInfo }) {
  return (
    <div className="flex items-center gap-4">
      {assetSrc(`icons-modes-${mode.id}`) ? (
        <GameIcon id={`icons-modes-${mode.id}`} size={130} className="shrink-0" />
      ) : (
        <Questy size={130} mood={MODE_MOODS[mode.id]} />
      )}
      <SpeechBubble>{setupBubble(mode)}</SpeechBubble>
    </div>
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
  onEmperor,
}: {
  readonly onEmperor: () => void;
  readonly grade: Grade;
  readonly relicOf: (subject: string) => RelicProgress;
  readonly onPick: (subject: SubjectId, name: string, available: boolean) => void;
}) {
  // Une matière à venir ou sans boss dans la classe n'a pas de relique à reconstituer.
  const relics = SUBJECTS.filter((s) => s.available)
    .map((s) => relicOf(s.id))
    .filter((r) => r.max > 0);
  const rebuilt = relics.filter((r) => r.won === r.max).length;
  const emperor = assetSrc('bosses-empereur-empereur');
  return (
    <>
      <SubjectGrid label="Chemin des matières">
        {SUBJECTS.map((s) => {
          const label = subjectLabel(s.id, grade);
          const { won, max } = s.available ? relicOf(s.id) : { won: 0, max: 0 };
          const state = max > 0 && won === max ? 'Relique reconstituée !' : `Éclats rassemblés : ${won}/${max}`;
          return (
            <li key={s.id}>
              <SubjectTile
                subject={s}
                grade={grade}
                relic={{ won, max }}
                // Progression vers la relique : une barre seule, sans texte ni fond (le texte reste lu).
                {...(s.available
                  ? {
                      progress: { value: won, max: Math.max(1, max), color: 'var(--gold)', label: `Relique ${label}` },
                      describedBy: `eclats-${s.id}`,
                      extra: (
                        <span id={`eclats-${s.id}`} className="sr-only">
                          {state}
                        </span>
                      ),
                    }
                  : {})}
                onClick={() => onPick(s.id, label, s.available)}
              />
            </li>
          );
        })}
      </SubjectGrid>
      <PathList label="Boss final">
        <RewardsHeading label="Boss final" icon="icons-modes-boss" />
        <PathStep last>
          <button
            type="button"
            onClick={onEmperor}
            aria-haspopup="dialog"
            aria-label={`L’Empereur du Savoir : verrouillé, ${relicCount(rebuilt, relics.length)}. Revoir sa présentation`}
            className="block w-full text-left hover:brightness-110"
          >
            <RewardStep
              icon={
                <span className="relative inline-flex shrink-0">
                  {emperor && (
                    <img
                      decoding="async"
                      src={emperor}
                      alt=""
                      aria-hidden
                      className="h-28 w-28 object-contain"
                      style={{ filter: LOCKED_IMAGE_FILTER }}
                    />
                  )}
                  <LockBadge />
                </span>
              }
              title="L’Empereur du Savoir"
              detail={`Verrouillé · Reliques reconstituées : ${rebuilt}/${relics.length}`}
              trailing={<NudgeChevron />}
            />
          </button>
        </PathStep>
      </PathList>
    </>
  );
}

const relicCount = (won: number, max: number) => `${won} relique${won > 1 ? 's' : ''} sur ${max}`;
