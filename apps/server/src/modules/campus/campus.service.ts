import {
  buildCampaign,
  campusState,
  CampusRefusal,
  cardView,
  checkDecorBuy,
  checkFund,
  checkRun,
  checkSensor,
  complete,
  DECOR,
  EQUIPMENT,
  EVENTS,
  initialData,
  isFirstRun,
  MONUMENTS,
  placeDecor,
  step,
  targetName,
  type CampusData,
  type RunState,
} from '@epicademie/content';
import {
  CAMPUS_MAX_LEVEL,
  type CampusAnswer,
  type CampusAnswerResult,
  type CampusDecorAction,
  type CampusEquipmentId,
  type CampusEventId,
  type CampusMonumentId,
  type CampusNotebookEntry,
  type CampusRun,
  type CampusState,
  type CampusTargetId,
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

/** Transforme un refus des règles en conflit HTTP (409) ; le reste remonte tel quel. */
async function refusing<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof CampusRefusal) throw conflict(error.message);
    throw error;
  }
}

/** Données du profil : le Jardin, gratuit, compte comme construit même sans ligne. */
async function dataOf(tx: Executor, profileId: string): Promise<CampusData> {
  const repo = campusRepo(tx);
  const data = initialData();
  const equipment = { ...data.equipment };
  let sensor = false;
  for (const row of await repo.equipment(profileId)) {
    const stars = [row.stars[0] ?? 0, row.stars[1] ?? 0, row.stars[2] ?? 0] as const;
    equipment[row.equipmentId] = { level: row.level, tested: row.tested, stars };
    sensor ||= row.phSensor;
  }
  const unlocks = Object.fromEntries(
    (await repo.unlocks(profileId)).map((u) => [u.unlockId, { state: u.state, stars: u.stars }]),
  );
  const decor = Object.fromEntries((await repo.decor(profileId)).map((d) => [d.decorId, d.slot]));
  return { equipment, sensor, unlocks, decor, campaigns: await repo.campaigns(profileId) };
}

function runOf(row: CampusRunRow): RunState {
  return {
    target: row.targetId,
    level: row.level,
    seed: row.seed,
    ph: row.ph,
    position: row.position,
    score: row.score,
    errors: row.errors,
    missed: row.missed,
  };
}

/** Cartes de la campagne en cours, ou `null` si elles n'existent plus au catalogue. */
function cardsOf(run: RunState) {
  try {
    return buildCampaign({ target: run.target, level: run.level, seed: run.seed, ph: run.ph });
  } catch {
    return null;
  }
}

/**
 * Campus « L'université qui grandit » (docs/adr/0063 et 0064) : construction et amélioration de bâtiments avec des pièces,
 * campagnes de cartes de décision, projets, monuments, événements et décors. Le serveur est seul à connaître les prix, les
 * prérequis et les réponses ; il valide et débite en une transaction (profil verrouillé) et ne crédite jamais rien (ni
 * XP, ni pièces, ni coffre).
 */
export function createCampusService({ db, random }: CampusDeps) {
  async function state(tx: Executor, profileId: string): Promise<CampusState> {
    const profile = await profilesRepo(tx).find(profileId);
    if (!profile) throw notFound(PROFILE_NOT_FOUND);
    return campusState(await dataOf(tx, profileId), profile, await campusRepo(tx).hasPlayed(profileId));
  }

  /** Verrouille le profil, vérifie l'accès (une première partie terminée) et crée le Jardin. */
  async function open(tx: Executor, profileId: string) {
    const profiles = profilesRepo(tx);
    const profile = await profiles.findForUpdate(profileId);
    if (!profile) throw notFound(PROFILE_NOT_FOUND);
    const repo = campusRepo(tx);
    if (!(await repo.hasPlayed(profileId))) throw conflict(NEEDS_GAME);
    await repo.ensureGarden(profileId);
    return { profiles, repo, profile };
  }

  /** Réponse à la carte en cours ; `'stale'` : campagne absente, périmée ou retirée du catalogue (elle est abandonnée). */
  async function answerIn(tx: Executor, profileId: string, { position, choice }: CampusAnswer) {
    const profiles = profilesRepo(tx);
    if (!(await profiles.findForUpdate(profileId))) throw notFound(PROFILE_NOT_FOUND);
    const repo = campusRepo(tx);
    const row = await repo.runForUpdate(profileId);
    if (!row) return 'stale' as const;
    const run = runOf(row);
    const campaign = cardsOf(run);
    if (!campaign?.cards[run.position]) {
      await repo.endRun(profileId);
      return 'stale' as const;
    }
    const result = step(run, campaign.cards, position, choice);
    const progress = {
      position: result.run.position,
      score: result.run.score,
      errors: result.run.errors,
      missed: result.run.missed,
    };
    if (!result.correct) {
      await repo.setRunProgress(profileId, progress);
      return { correct: false, message: result.message, scene: result.scene, next: null, done: null };
    }
    if (!result.finished) {
      await repo.setRunProgress(profileId, progress);
      const next = campaign.cards[result.run.position];
      if (!next) throw new Error('Campus : carte absente');
      return {
        correct: true,
        message: result.message,
        scene: null,
        next: cardView(next, run, result.run.position, campaign.cards.length),
        done: null,
      };
    }
    // Dernière carte : la campagne est enregistrée (étoiles, déblocages, décor, carnet) en une transaction.
    const data = await dataOf(tx, profileId);
    const target = EQUIPMENT.find((e) => e.id === run.target);
    if (target && data.equipment[target.id].level !== run.level) {
      await repo.endRun(profileId);
      return 'stale' as const;
    }
    const done = complete(data, result.run);
    if (done.equipment) {
      const stars = [...data.equipment[done.equipment.id].stars];
      stars[done.equipment.level - 1] = done.equipment.stars;
      await repo.finishEquipment(profileId, done.equipment.id, stars, done.equipment.level);
    }
    if (done.unlock) await repo.finishUnlock(profileId, done.unlock.id, done.unlock.kind, done.unlock.stars);
    if (done.reward) await repo.addDecor(profileId, done.reward);
    if (done.event) await repo.openEvent(profileId, done.event);
    await repo.setCampaigns(profileId, done.campaigns);
    await repo.addNotebook(profileId, {
      targetId: run.target,
      level: run.level,
      score: result.run.score,
      total: campaign.cards.length,
      stars: done.stars,
      journal: campaign.journal,
    });
    await repo.endRun(profileId);
    const event = done.event ? EVENTS.find((e) => e.id === done.event) : undefined;
    return {
      correct: true,
      message: result.message,
      scene: null,
      next: null,
      done: {
        score: result.run.score,
        total: campaign.cards.length,
        errors: result.run.errors,
        stars: done.stars,
        journal: campaign.journal,
        reward: done.reward ? (DECOR.find((d) => d.id === done.reward)?.name ?? null) : null,
        event: event ? { id: event.id, name: event.name, intro: event.intro } : null,
      },
    } satisfies CampusAnswerResult;
  }

  return {
    state: (profileId: string): Promise<CampusState> => state(db, profileId),

    /**
     * Construit un bâtiment (niveau 0 → 1), l'améliore ou finance un monument : accès, prérequis, campagne terminée au
     * niveau actuel et solde vérifiés, débit conditionnel et changement de niveau dans une seule transaction (deux
     * demandes : un seul débit).
     */
    fund(profileId: string, targetId: CampusEquipmentId | CampusMonumentId): Promise<CampusState> {
      return refusing(() =>
        db.transaction(async (tx) => {
          const { profiles, repo, profile } = await open(tx, profileId);
          const data = await dataOf(tx, profileId);
          const cost = checkFund(data, profile.coins, targetId);
          if (cost > 0 && !(await profiles.spend(profileId, cost))) throw conflict(`Il te faut ${cost} pièces.`);
          const monument = MONUMENTS.find((m) => m.id === targetId);
          let done: boolean;
          if (monument) done = await repo.buildMonument(profileId, monument.id);
          else {
            const level = data.equipment[targetId as CampusEquipmentId].level;
            done =
              level === 0
                ? await repo.build(profileId, targetId as CampusEquipmentId)
                : await repo.improve(profileId, targetId as CampusEquipmentId, level);
          }
          if (!done) throw conflict('Ce bâtiment a déjà changé de niveau.');
          return state(tx, profileId);
        }),
      );
    },

    /** Installe le capteur de pH sur la Station : diamants débités en une transaction, une seule fois. */
    installSensor(profileId: string): Promise<CampusState> {
      return refusing(() =>
        db.transaction(async (tx) => {
          const { profiles, repo, profile } = await open(tx, profileId);
          const cost = checkSensor(await dataOf(tx, profileId), profile.diamonds);
          if (!(await profiles.spendDiamonds(profileId, cost))) throw conflict(`Il te faut ${cost} diamants.`);
          if (!(await repo.installSensor(profileId))) throw conflict('Le capteur de pH est déjà installé.');
          return state(tx, profileId);
        }),
      );
    },

    /** Lance une campagne (toujours gratuite : un échec ou un rejeu ne coûte jamais rien). */
    start(profileId: string, targetId: CampusTargetId): Promise<CampusRun> {
      return refusing(() =>
        db.transaction(async (tx) => {
          const { repo } = await open(tx, profileId);
          const data = await dataOf(tx, profileId);
          const level = checkRun(data, targetId);
          // 1re partie d'une cible à un niveau : scénario par défaut ; ensuite un nouveau tirage à chaque partie.
          const seed = isFirstRun(data, targetId, level) ? null : random.seed();
          await repo.startRun(profileId, { targetId, level, seed, ph: data.sensor });
          const row = await repo.runForUpdate(profileId);
          const run = row && runOf(row);
          const campaign = run && cardsOf(run);
          const first = campaign?.cards[0];
          if (!run || !campaign || !first) throw new Error('Campus : campagne non créée');
          return { card: cardView(first, run, 0, campaign.cards.length) };
        }),
      );
    },

    async answer(profileId: string, input: CampusAnswer): Promise<CampusAnswerResult> {
      const result = await refusing(() => db.transaction(async (tx) => answerIn(tx, profileId, input)));
      if (result === 'stale') throw conflict('Aucune campagne en cours.');
      return result;
    },

    /** Ignore l'événement en cours (il laisse la place au suivant) ; jamais d'expiration. */
    ignore(profileId: string, eventId: CampusEventId): Promise<CampusState> {
      return refusing(() =>
        db.transaction(async (tx) => {
          const { repo } = await open(tx, profileId);
          if (!(await repo.ignoreEvent(profileId, eventId))) throw conflict('Cet événement n’est pas en cours.');
          return state(tx, profileId);
        }),
      );
    },

    /** Achète un décor (pièces débitées en une transaction, une seule fois) ou le place sur un emplacement. */
    decor(profileId: string, action: CampusDecorAction): Promise<CampusState> {
      return refusing(() =>
        db.transaction(async (tx) => {
          const { profiles, repo, profile } = await open(tx, profileId);
          const data = await dataOf(tx, profileId);
          if (action.action === 'buy') {
            const cost = checkDecorBuy(data, profile.coins, action.decorId);
            if (!(await profiles.spend(profileId, cost))) throw conflict(`Il te faut ${cost} pièces.`);
            if (!(await repo.addDecor(profileId, action.decorId))) throw conflict('Tu as déjà ce décor.');
          } else {
            placeDecor(data, action.decorId, action.slot);
            await repo.placeDecor(profileId, action.decorId, action.slot);
          }
          return state(tx, profileId);
        }),
      );
    },

    async notebook(profileId: string): Promise<CampusNotebookEntry[]> {
      const rows = await campusRepo(db).notebook(profileId);
      return rows.map((r) => ({
        id: r.id,
        createdAt: r.createdAt.toISOString(),
        targetId: r.targetId,
        topic: targetName(r.targetId),
        level: Math.min(r.level, CAMPUS_MAX_LEVEL),
        score: r.score,
        total: r.total,
        stars: Math.min(Math.max(r.stars, 0), 3),
        journal: r.journal,
      }));
    },
  };
}

export type CampusService = ReturnType<typeof createCampusService>;
