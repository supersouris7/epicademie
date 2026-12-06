import { useState } from 'react';
import { motion } from 'motion/react';
import { useQueryClient } from '@tanstack/react-query';
import { Navigate, useNavigate, useParams } from 'react-router';
import { chaptersOf, type Chapter } from '@epicademie/content';
import {
  BOSS_MEDAL_LABELS,
  ITEMS,
  SUBJECTS,
  subjectLabel,
  type ItemId,
  type BossRecord,
  type Profile,
  type SubjectId,
} from '@epicademie/shared';
import { bossesKey, equipItems, useBosses } from './api.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { SoonBadge } from '../../shared/ui/game/SoonBadge.tsx';
import { PathList, PathPlayButton, PathStep, RewardsHeading, RewardStep } from '../../shared/ui/Path.tsx';
import { SubjectIcon } from '../../shared/ui/game/SubjectIcon.tsx';
import { useGradeSwipe } from '../../shared/lib/swipe.ts';
import { GradeStepper } from '../../shared/ui/GradeStepper.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { LockBadge } from '../../shared/ui/game/LockBadge.tsx';
import { PremiumLock } from '../../shared/ui/game/PremiumLock.tsx';
import { Equipment } from './Equipment.tsx';
import { MyHero } from './MyHero.tsx';
import { useChapterAccess } from '../parent/index.ts';

/** Chapitre réservé à l'abonnement familial. */
const LOCKED = 'Ce chapitre fait partie de l’abonnement familial : demande à tes parents !';
import { RELICS } from '../../design/relics.ts';
import { BOSS_MEDAL_ICONS } from '../../design/bosses.ts';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';

import { ApiError } from '../../shared/api/client.ts';
import { useGradeChoice } from '../../shared/lib/grades.ts';
import { relicProgressOf, type RelicProgress } from '../../shared/lib/relicProgress.ts';
import { usePreloadContent } from '../../shared/lib/content.ts';

/** Combat de boss : un boss par chapitre, tous ouverts d'emblée ; l'équipement se gagne à l'entraînement. */
export function BossChapters({ profile }: { readonly profile: Profile }) {
  const { subject = '' } = useParams();
  usePreloadContent(subject);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [toast, showToast] = useToast(2500);
  const canPlay = useChapterAccess();
  const [busy, setBusy] = useState(false);
  const info = SUBJECTS.find((s) => s.id === subject);
  const { grade, grades, own, setGrade } = useGradeChoice(profile, subject);
  const swipe = useGradeSwipe(grades, grade, setGrade);
  const chapters = chaptersOf(subject, grade);
  const { data: overview } = useBosses(profile.id);
  if (!info || chapters.length === 0) return <Navigate to="/jouer/boss" replace />;
  const records = new Map((overview?.records ?? []).map((r) => [r.chapterId, r]));
  const inventory = overview?.inventory ?? { bouclier: 0, soin: 0, indice: 0 };
  const equipped = overview?.equipped ?? [];
  // Inventaire : ce que le joueur possède sans l'avoir équipé.
  const reserve = Object.fromEntries(
    ITEMS.map((i) => [i, inventory[i] - equipped.filter((e) => e === i).length]),
  ) as Record<ItemId, number>;
  const equip = (items: readonly ItemId[]) =>
    run(async () => qc.setQueryData(bossesKey(profile.id), await equipItems(profile.id, items)));

  const run = async (fn: () => Promise<unknown>, done?: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
      if (done) showToast(done);
      void qc.invalidateQueries({ queryKey: bossesKey(profile.id) });
      void qc.invalidateQueries({ queryKey: ['profiles'] });
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Problème de connexion');
    } finally {
      setBusy(false);
    }
  };

  // Chapitres avec boss d'abord, ceux « À venir » ensuite.
  const sorted = [...chapters.filter((c) => c.boss), ...chapters.filter((c) => !c.boss)];

  return (
    <PageShell
      swipe={swipe}
      title="Mode Histoire"
      hideTitle
      back="/jouer/boss"
      actions={<GradeStepper grades={grades} value={grade} own={own} onChange={setGrade} />}
    >
      {/* Mon héros au-dessus de l'équipement sur smartphone, à sa gauche dès la tablette. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <MyHero profile={profile} />
        <div className="flex min-w-0 flex-1 [&>section]:flex-1">
          <Equipment equipped={equipped} reserve={reserve} busy={busy} onEquip={(items) => void equip(items)} />
        </div>
      </div>

      {/* Chemin des chapitres, chacun avec son boss ; au bout, la relique de la matière. */}
      <PathList wide label="Chemin des boss">
        {sorted.map((c) => (
          <BossRow
            key={c.id}
            chapter={c}
            record={records.get(c.id)}
            locked={!canPlay(c.id)}
            onFight={() => (canPlay(c.id) ? void navigate(`/partie/boss/${c.id}`) : showToast(LOCKED))}
            onSoon={() => showToast('Ce boss arrive bientôt !')}
          />
        ))}
        <RewardsHeading />
        <PathStep last>
          <RelicStep
            subject={info.id}
            name={subjectLabel(info.id, grade)}
            progress={relicProgressOf(info.id, grade, overview?.records ?? [])}
          />
        </PathStep>
      </PathList>
      {toast}
    </PageShell>
  );
}

interface BossRowProps {
  /** Chapitre réservé à l'abonnement familial. */
  readonly locked: boolean;
  readonly chapter: Chapter;
  readonly record: BossRecord | undefined;
  readonly onFight: () => void;
  readonly onSoon: () => void;
}

function BossRow({ chapter, record, locked, onFight, onSoon }: BossRowProps) {
  const ready = Boolean(chapter.boss);
  const body = (
    <>
      {/* Médaille du chapitre ; pas encore gagnée : son ombre, comme à l'entraînement. */}
      {record ? (
        <GameIcon
          id={BOSS_MEDAL_ICONS[record.bestMedal]}
          size={64}
          label={`Médaille ${BOSS_MEDAL_LABELS[record.bestMedal]}`}
        />
      ) : (
        <MedalBadge medal="aucune" size={64} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-left">
        <span className="font-display text-xl leading-tight tracking-wide">{chapter.title}</span>
        {locked && <PremiumLock />}
        <span className="text-muted text-sm font-bold">
          {/* Même boss partout : on montre plutôt où l'on en est. */}
          {!ready
            ? 'Boss à venir'
            : record
              ? `Médaille ${BOSS_MEDAL_LABELS[record.bestMedal]} · vaincu ${record.wins} fois`
              : 'Pas encore vaincu'}
        </span>
      </div>
    </>
  );
  return (
    <PathStep done={record !== undefined}>
      <motion.div className="relative">
        {ready ? (
          <div className="cartoon bg-surface flex flex-wrap items-center gap-3 p-3">
            {body}
            <PathPlayButton onClick={onFight}>{record ? 'Rejouer' : 'Combattre'}</PathPlayButton>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSoon}
            aria-label={`${chapter.title}, boss à venir`}
            className="cartoon bg-surface flex w-full items-center gap-3 p-3 opacity-60 grayscale"
          >
            {body}
          </button>
        )}
        {!ready && <SoonBadge />}
      </motion.div>
    </PathStep>
  );
}

/** Bas du chemin : la relique de la matière, verrouillée jusqu'à ce que tous ses boss soient vaincus. */
function RelicStep({
  subject,
  name,
  progress: { won, max },
}: {
  readonly subject: SubjectId;
  readonly name: string;
  readonly progress: RelicProgress;
}) {
  const complete = max > 0 && won === max;
  return (
    <RewardStep
      icon={
        // Verrouillée (cadenas) tant que tous les boss de la matière ne sont pas vaincus (décision client du 02/12).
        <span className="relative flex">
          <SubjectIcon subject={subject} name={name} won={won} max={max} size={80} />
          {!complete && <LockBadge />}
        </span>
      }
      title={RELICS[subject].name}
      detail={complete ? `Relique reconstituée ! Éclats : ${won}/${max}` : `Éclats rassemblés : ${won}/${max}`}
    />
  );
}
