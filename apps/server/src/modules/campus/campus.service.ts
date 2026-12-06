import {
  campaignFee,
  campusQuestions,
  campusState,
  equipmentDef,
  initialProgress,
  isUnlocked,
  nextCost,
  type CampusQ,
  type ProgressMap,
} from '@epicademie/content';
import {
  CAMPUS_MAX_LEVEL,
  CAMPUS_PH_DIAMONDS,
  type CampusAnswer,
  type CampusAnswerResult,
  type CampusEquipmentId,
  type CampusNotebookEntry,
  type CampusQuestion,
  type CampusRun,
  type CampusState,
} from '@epicademie/shared';
import type { Clock } from '../../core/clock.ts';
import { conflict, notFound } from '../../core/errors.ts';
import type { Random } from '../../core/random.ts';
import type { Db, Executor } from '../../db/client.ts';
import { PROFILE_NOT_FOUND, profilesRepo } from '../profiles/index.ts';
import { campusRepo, type CampusRunRow } from './campus.repo.ts';

export interface CampusDeps {
  readonly db: Db;
  readonly clock: Clock;
  readonly random: Random;
}

const NEEDS_GAME = 'Le Campus s’ouvre après ta première partie.';

/** Progression du profil : le Jardin, gratuit, compte comme construit même sans ligne. */
async function progressOf(tx: Executor, profileId: string): Promise<ProgressMap> {
  const progress: Record<CampusEquipmentId, { level: number; tested: boolean; sensor: boolean }> = {
    ...initialProgress(),
  };
  for (const row of await campusRepo(tx).equipment(profileId))
    progress[row.equipmentId] = { level: row.level, tested: row.tested, sensor: row.phSensor };
  return progress;
}

/** Questions de la campagne en cours, ou `null` si elles n'existent plus au catalogue. */
function questionsOf(run: CampusRunRow): CampusQ[] | null {
  try {
    return campusQuestions(run.equipmentId, run.level, { seed: run.seed, offset: run.rotation, ph: run.ph });
  } catch {
    return null;
  }
}

function viewOf(run: CampusRunRow, questions: readonly CampusQ[], position: number, fee: number): CampusQuestion {
  const question = questions[position];
  if (!question) throw new Error('Campus : question absente');
  return {
    equipmentId: run.equipmentId,
    topic: equipmentDef(run.equipmentId).topic,
    level: run.level,
    position,
    total: questions.length,
    text: question.text,
    table: question.table,
    fee,
  };
}

/**
 * Campus « Université » (docs/adr/0063) : construction et amélioration d'équipements avec des pièces, campagnes de
 * questions vrai/faux. Le serveur est seul à connaître les prix, les prérequis et les réponses ; il valide et débite en
 * une transaction et ne crédite jamais rien (ni XP, ni pièces, ni coffre).
 */
export function createCampusService({ db, random }: CampusDeps) {
  async function state(tx: Executor, profileId: string): Promise<CampusState> {
    const profile = await profilesRepo(tx).find(profileId);
    if (!profile) throw notFound(PROFILE_NOT_FOUND);
    const progress = await progressOf(tx, profileId);
    return campusState(progress, profile, await campusRepo(tx).hasPlayed(profileId));
  }

  /** Verrouille le profil, vérifie l'accès (une première partie terminée) et crée le Jardin. */
  async function open(tx: Executor, profileId: string) {
    const profiles = profilesRepo(tx);
    if (!(await profiles.findForUpdate(profileId))) throw notFound(PROFILE_NOT_FOUND);
    const repo = campusRepo(tx);
    if (!(await repo.hasPlayed(profileId))) throw conflict(NEEDS_GAME);
    await repo.ensureGarden(profileId);
    return { profiles, repo };
  }

  /** Réponse à la question en cours ; `'stale'` : campagne absente, périmée ou retirée du catalogue (elle est abandonnée). */
  async function answerIn(
    tx: Executor,
    profileId: string,
    { position, answer }: CampusAnswer,
  ): Promise<CampusAnswerResult | 'stale'> {
    const profiles = profilesRepo(tx);
    if (!(await profiles.findForUpdate(profileId))) throw notFound(PROFILE_NOT_FOUND);
    const repo = campusRepo(tx);
    const run = await repo.runForUpdate(profileId);
    if (!run) return 'stale';
    const questions = questionsOf(run);
    const question = questions?.[run.position];
    if (!questions || !question) {
      await repo.endRun(profileId);
      return 'stale';
    }
    if (position !== run.position) throw conflict('Cette question n’est plus en cours.');
    const correct = answer === question.answer;
    const score = run.score + (correct ? 1 : 0);
    const reply = { correct, expected: question.answer, explanation: question.explanation };
    const progress = await progressOf(tx, profileId);
    const fee = campaignFee(progress[run.equipmentId]);
    if (run.position + 1 < questions.length) {
      await repo.setRunProgress(profileId, run.position + 1, score);
      return { ...reply, next: viewOf(run, questions, run.position + 1, fee), done: null };
    }
    // Dernière question : la campagne est enregistrée (débit du rejeu, niveau validé, carnet) en une transaction.
    if (progress[run.equipmentId].level !== run.level) {
      await repo.endRun(profileId);
      return 'stale';
    }
    if (fee > 0 && !(await profiles.spend(profileId, fee))) throw conflict(`Il te faut ${fee} pièces.`);
    await repo.markTested(profileId, run.equipmentId);
    await repo.addNotebook(profileId, {
      equipmentId: run.equipmentId,
      level: run.level,
      score,
      total: questions.length,
    });
    await repo.endRun(profileId);
    return { ...reply, next: null, done: { score, total: questions.length, paid: fee } };
  }

  return {
    state: (profileId: string): Promise<CampusState> => state(db, profileId),

    /**
     * Construit un équipement (niveau 0 → 1) ou l'améliore : accès, prérequis, campagne terminée au niveau actuel et solde
     * vérifiés, débit conditionnel et changement de niveau dans une seule transaction (deux demandes : un seul débit).
     */
    fund(profileId: string, equipmentId: CampusEquipmentId): Promise<CampusState> {
      return db.transaction(async (tx) => {
        const { profiles, repo } = await open(tx, profileId);
        const progress = await progressOf(tx, profileId);
        const { level, tested } = progress[equipmentId];
        const cost = nextCost(equipmentId, level);
        if (cost === null) throw conflict(`Niveau maximal (${CAMPUS_MAX_LEVEL}).`);
        if (!isUnlocked(equipmentId, progress))
          throw conflict(
            `Termine d’abord une campagne avec ${equipmentDef(equipmentDef(equipmentId).parent ?? 'jardin').name}.`,
          );
        if (level > 0 && !tested) throw conflict('Termine une campagne au niveau actuel pour l’améliorer.');
        if (cost > 0 && !(await profiles.spend(profileId, cost))) throw conflict(`Il te faut ${cost} pièces.`);
        const done =
          level === 0 ? await repo.build(profileId, equipmentId) : await repo.improve(profileId, equipmentId, level);
        if (!done) throw conflict('Cet équipement a déjà changé de niveau.');
        return state(tx, profileId);
      });
    },

    /** Installe le capteur de pH sur la Station : diamants débités en une transaction, une seule fois. */
    installSensor(profileId: string): Promise<CampusState> {
      return db.transaction(async (tx) => {
        const { profiles, repo } = await open(tx, profileId);
        if ((await progressOf(tx, profileId)).mare.level === 0)
          throw conflict('Construis d’abord la Station de la mare.');
        if (!(await profiles.spendDiamonds(profileId, CAMPUS_PH_DIAMONDS)))
          throw conflict(`Il te faut ${CAMPUS_PH_DIAMONDS} diamants.`);
        if (!(await repo.installSensor(profileId))) throw conflict('Le capteur de pH est déjà installé.');
        return state(tx, profileId);
      });
    },

    /** Lance la campagne d'un équipement construit (le débit éventuel a lieu à son enregistrement). */
    start(profileId: string, equipmentId: CampusEquipmentId): Promise<CampusRun> {
      return db.transaction(async (tx) => {
        const { profiles, repo } = await open(tx, profileId);
        const progress = await progressOf(tx, profileId);
        const current = progress[equipmentId];
        if (current.level === 0) throw conflict('Construis d’abord cet équipement.');
        const fee = campaignFee(current);
        const profile = await profiles.find(profileId);
        if (!profile || profile.coins < fee) throw conflict(`Il te faut ${fee} pièces.`);
        // 1re campagne de la Station : scénario par défaut ; ensuite un nouveau tirage.
        const rotation = await repo.countEntries(profileId, equipmentId);
        const seed = equipmentId === 'mare' && rotation > 0 ? random.seed() : null;
        await repo.startRun(profileId, { equipmentId, level: current.level, seed, rotation, ph: current.sensor });
        const run = await repo.runForUpdate(profileId);
        const questions = run && questionsOf(run);
        if (!run || !questions) throw new Error('Campus : campagne non créée');
        return { question: viewOf(run, questions, 0, fee) };
      });
    },

    async answer(profileId: string, input: CampusAnswer): Promise<CampusAnswerResult> {
      const result = await db.transaction(async (tx) => answerIn(tx, profileId, input));
      if (result === 'stale') throw conflict('Aucune recherche en cours.');
      return result;
    },

    async notebook(profileId: string): Promise<CampusNotebookEntry[]> {
      const rows = await campusRepo(db).notebook(profileId);
      return rows.map((r) => ({
        id: r.id,
        createdAt: r.createdAt.toISOString(),
        equipmentId: r.equipmentId,
        topic: equipmentDef(r.equipmentId).topic,
        level: r.level,
        score: r.score,
        total: r.total,
      }));
    },
  };
}

export type CampusService = ReturnType<typeof createCampusService>;
