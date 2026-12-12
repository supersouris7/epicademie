import { getSkill } from '@epicademie/content';
import {
  addDays,
  bonusItem,
  dailyChest,
  drawQuests,
  dueFireSteps,
  type DueFireStep,
  FIRE_GOAL,
  FIRE_SINCE,
  fireChest,
  fireStepKey,
  fireStepReward,
  missedFireWeeks,
  questProgress,
  weekDays,
  weekLogs,
  weekOf,
  weekStart,
} from '@epicademie/engine';
import {
  FIRE_STEP_DAYS,
  playedGrade,
  type Chest,
  type Daily,
  type DailyChestResult,
  type FireCatchUp,
  type FireStep,
  type PlayedDays,
  type PlayedMonth,
  type Quest,
  type QuestId,
  type WeekFire,
} from '@epicademie/shared';
import type { Db, Executor } from '../../db/client.ts';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import { conflict, notFound } from '../../core/errors.ts';
import type { BillingService } from '../billing/index.ts';
import { grantChest, inventoryRepo } from '../inventory/index.ts';
import { disabledSkills } from '../pedagogy/index.ts';
import { PROFILE_NOT_FOUND, profilesRepo } from '../profiles/index.ts';
import { dailyRepo, type DayAnswer } from './daily.repo.ts';
import { playableSkills, situationOf } from './daily.situation.ts';

/**
 * Rendez-vous du jour (docs/adr/0049, 0051, 0052, 0070) : quêtes tirées par le serveur au premier
 * appel du jour, validées par les faits de jeu enregistrés (le client ne déclare rien), un seul
 * coffre par jour « famille », et le feu de la semaine : une étape à 2, 4 et 7 jours joués, chacune
 * attribuée une seule fois par semaine.
 */

export interface DailyDeps {
  readonly db: Db;
  readonly clock: Clock;
  readonly random: Random;
  /** Fuseau de la famille : il découpe les jours des profils. */
  readonly config: { readonly timeZone: string };
  /** Abonnement de la famille : les quêtes ne portent que sur ce qu'elle peut jouer. */
  readonly billing: Pick<BillingService, 'isPremium'>;
  /** Monnaie distribuée (métriques). */
  readonly onChest?: (rewards: { readonly coins: number; readonly diamonds: number }) => void;
}

const DAY_MS = 86_400_000;

const NO_FIRE = 'Le feu de la semaine n’est pas encore complet';

/** Instant à partir duquel lire les faits des jours depuis `from` (un jour de marge pour le fuseau). */
const sinceOf = (from: string) => new Date(Date.parse(`${from}T00:00:00Z`) - DAY_MS);

type Finished = Awaited<ReturnType<ReturnType<typeof dailyRepo>['finished']>>;

interface Facts {
  readonly answers: readonly DayAnswer[];
  readonly finished: Finished;
  readonly duelDays: readonly string[];
}

/** Jours joués : une réponse, une partie terminée ou un duel. */
const playedOf = ({ answers, finished, duelDays }: Facts) =>
  new Set([...answers.map((a) => a.day), ...finished.map((f) => f.day), ...duelDays]);

/** Faits de jeu des jours depuis `from`. */
async function readSince(db: Executor, timeZone: string, profileId: string, from: string) {
  const repo = dailyRepo(db, timeZone);
  // Le découpage en jours se fait dans le fuseau de la famille.
  const since = sinceOf(from);
  // L'une après l'autre : dans une transaction, une seule connexion.
  const answers = await repo.answers(profileId, since);
  const finished = await repo.finished(profileId, since);
  const duelDays = await repo.duelDays(profileId, from);
  return { since, facts: { answers, finished, duelDays } };
}

/** Jours joués depuis le début du feu de la semaine. */
const playedSinceFire = (repo: ReturnType<typeof dailyRepo>, profileId: string) =>
  repo.playedDaysSince(profileId, sinceOf(FIRE_SINCE), FIRE_SINCE);

/** Feu de la semaine en cours au jour `day`, avec ses étapes déjà attribuées. */
async function fireView(repo: ReturnType<typeof dailyRepo>, profileId: string, day: string): Promise<WeekFire> {
  const week = weekOf(day);
  const monday = week[0] ?? day;
  const played = await playedSinceFire(repo, profileId);
  const days = weekDays(week, played);
  const logs = weekLogs(monday, played);
  const stepRows = (await repo.fireSteps(profileId)).filter((s) => s.week === monday);
  const opened = new Set(await repo.fireWeeks(profileId));
  const steps: FireStep[] = FIRE_STEP_DAYS.map((stepDays) => {
    const row = stepRows.find((s) => s.days === stepDays);
    if (stepDays === FIRE_GOAL) {
      // Le coffre de flamme : gagné quand le feu est complet, ouvert une seule fois par semaine.
      return {
        days: stepDays,
        granted: row !== undefined || logs >= FIRE_GOAL,
        opened: opened.has(monday),
        item: null,
      };
    }
    return { days: stepDays, granted: row !== undefined, opened: true, item: row?.item ?? null };
  });
  return { week: monday, days, logs, steps };
}

export function createDailyService({ db, clock, random, config, billing, onChest }: DailyDeps) {
  const { timeZone } = config;
  /** Tire les quêtes du jour si ce n'est pas déjà fait. */
  async function draw(tx: Executor, premium: boolean, profileId: string, day: string): Promise<void> {
    const repo = dailyRepo(tx, timeZone);
    if (await repo.row(profileId, day)) return;
    const profile = await profilesRepo(tx).findForUpdate(profileId);
    if (!profile) throw notFound(PROFILE_NOT_FOUND);
    const grade = playedGrade(profile.grade);
    const access = { premium, disabled: new Set(await disabledSkills(tx)) };
    const states = await repo.skillStates(profileId);
    const tried = await repo.triedSkills(profileId, playableSkills(grade, access));
    const quests = drawQuests(situationOf({ grade, access, states, tried }), random.float);
    await repo.insert(profileId, day, quests);
  }

  /** Quêtes, coffre du jour et feu de la semaine, calculés sur les faits enregistrés. */
  async function view(tx: Executor, profileId: string, day: string): Promise<Daily> {
    const repo = dailyRepo(tx, timeZone);
    const row = await repo.row(profileId, day);
    if (!row) throw notFound('Quêtes du jour introuvables');
    const { since, facts } = await readSince(tx, timeZone, profileId, weekStart(day));
    const answers = facts.answers.filter((a) => a.day === day);
    const finished = facts.finished.filter((f) => f.day === day);
    // Découverte : une notion travaillée aujourd'hui, jamais essayée auparavant.
    const today = [...new Set(answers.filter((a) => !a.collective && getSkill(a.skillId)).map((a) => a.skillId))];
    const known = await repo.triedSkills(profileId, today, day);
    const medals = await repo.medalDays(profileId, since);
    const counts: Record<QuestId, () => number> = {
      medaille: () => medals.filter((d) => d === day).length,
      seul: () => answers.filter((a) => a.alone).length,
      boss: () => finished.filter((f) => f.boss).length,
      decouverte: () => today.length - known.size,
      serie: () => finished.filter((f) => f.practice).length,
    };
    const quests: Quest[] = row.quests.map((id) => questProgress(id, counts[id]()));
    return {
      day,
      quests,
      chest: { ready: quests.every((q) => q.done), opened: row.chestOpened },
      fire: await fireView(repo, profileId, day),
    };
  }

  /** Verrouille le profil : les demandes simultanées d'un même joueur passent l'une après l'autre. */
  async function lock(tx: Executor, profileId: string) {
    if (!(await profilesRepo(tx).findForUpdate(profileId))) throw notFound(PROFILE_NOT_FOUND);
  }

  /** Remet un coffre tiré : objets au sac, pièces et diamant au profil. */
  async function give(tx: Executor, profileId: string, drawn: Chest): Promise<Chest> {
    const chest = await grantChest(tx, profileId, drawn);
    await profilesRepo(tx).credit(profileId, { xp: 0, coins: chest.coins, diamonds: chest.diamonds });
    return chest;
  }

  return {
    async today(familyId: string, profileId: string): Promise<Daily> {
      // Lu avant la transaction : le service d'abonnement a sa propre connexion.
      const premium = await billing.isPremium(familyId);
      return db.transaction(async (tx) => {
        const day = clock.today();
        await draw(tx, premium, profileId, day);
        return view(tx, profileId, day);
      });
    },

    /** Coffre du jour : toutes les quêtes faites, une seule fois par jour (409 sinon). */
    async openChest(profileId: string): Promise<DailyChestResult> {
      const result = await db.transaction(async (tx) => {
        await lock(tx, profileId);
        const day = clock.today();
        const repo = dailyRepo(tx, timeZone);
        if (!(await repo.row(profileId, day))) throw conflict('Fais d’abord les quêtes du jour');
        const before = await view(tx, profileId, day);
        if (!before.chest.ready) throw conflict('Fais d’abord les quêtes du jour');
        if (!(await repo.openChest(profileId, day, clock.now()))) throw conflict('Coffre du jour déjà ouvert');
        const chest = await give(tx, profileId, dailyChest(random.float));
        return { chest, daily: { ...before, chest: { ready: true, opened: true } } };
      });
      onChest?.(result.chest);
      return result;
    },

    /** Coffre de flamme de la semaine en cours : feu complet, une seule fois par semaine (409 sinon). */
    async openFireChest(profileId: string): Promise<DailyChestResult> {
      const result = await db.transaction(async (tx) => {
        await lock(tx, profileId);
        const day = clock.today();
        const repo = dailyRepo(tx, timeZone);
        const before = await view(tx, profileId, day);
        const monday = before.fire.week;
        if (before.fire.logs < FIRE_GOAL) throw conflict(NO_FIRE);
        if (!(await repo.openFireChest(profileId, monday, clock.now()))) {
          throw conflict('Coffre de flamme déjà ouvert');
        }
        const chest = await give(tx, profileId, fireChest(random.float));
        return { chest, daily: await view(tx, profileId, day) };
      });
      onChest?.(result.chest);
      return result;
    },

    /**
     * Attribue les étapes du feu atteintes (semaine en cours et semaines passées), chacune une seule
     * fois par semaine : pièces et objet bonus crédités d'office. Ouvre d'office les coffres de flamme
     * des semaines passées au feu complet (jamais perdus) et rend tous ceux pas encore vus (une
     * réponse perdue se rattrape à la demande suivante).
     */
    async claimFire(profileId: string): Promise<FireCatchUp> {
      const { given, unseen, steps } = await db.transaction(async (tx) => {
        await lock(tx, profileId);
        const repo = dailyRepo(tx, timeZone);
        const played = await playedSinceFire(repo, profileId);
        const today = clock.today();
        // Semaines passées au feu complet, coffre pas encore ouvert : ouvert d'office.
        const given: Chest[] = [];
        for (const week of missedFireWeeks(today, played, new Set(await repo.fireWeeks(profileId)))) {
          if (!(await repo.openFireChest(profileId, week, clock.now()))) continue;
          const chest = await give(tx, profileId, fireChest(random.float));
          await repo.keepUnseen(profileId, week, chest);
          given.push(chest);
        }
        // Étapes atteintes (2, 4 et 7 jours joués), une seule fois par semaine.
        const granted = new Set((await repo.fireSteps(profileId)).map(fireStepKey));
        const steps: DueFireStep[] = [];
        for (const step of dueFireSteps(today, played, granted)) {
          if (step.days === FIRE_GOAL) {
            // Le coffre de flamme n'est pas un butin d'office : il attend l'appui du joueur.
            if (!(await repo.addFireStep(profileId, { ...step, item: null }, clock.now()))) continue;
            steps.push(step);
            continue;
          }
          // Objet bonus : sac plein, l'étape reste à attribuer, à la première place libre.
          const item = step.days === 7 ? bonusItem(await inventoryRepo(tx).read(profileId), random.float) : null;
          if (step.days === 7 && !item) continue;
          if (!(await repo.addFireStep(profileId, { ...step, item }, clock.now()))) continue;
          given.push(await give(tx, profileId, fireStepReward(step.days, item)));
          steps.push(step);
        }
        return { given, unseen: await repo.unseenFireChests(profileId), steps };
      });
      given.forEach((chest) => onChest?.(chest));
      return { chests: unseen.map((u) => u.chest), weeks: unseen.map((u) => u.week), steps };
    },

    /** Ces coffres de flamme ont été montrés. */
    async seeFireChests(profileId: string, weeks: readonly string[]): Promise<void> {
      await dailyRepo(db, timeZone).seeFireChests(profileId, weeks);
    },

    /** Calendrier des activités : jours joués d'un mois (`AAAA-MM`), lecture seule. */
    async playedMonth(profileId: string, month: string): Promise<PlayedMonth> {
      const from = `${month}-01`;
      const played = await dailyRepo(db, timeZone).playedDaysSince(profileId, sinceOf(from), from);
      return { today: clock.today(), month, days: [...played].filter((d) => d.startsWith(month)).toSorted() };
    },

    /** Espace parent : jours joués cette semaine et la précédente (lecture seule). */
    async playedDays(profileId: string): Promise<PlayedDays> {
      const today = clock.today();
      const previous = weekOf(addDays(today, -7));
      const { facts } = await readSince(db, timeZone, profileId, previous[0] ?? today);
      const played = playedOf(facts);
      return {
        today,
        week: weekDays(weekOf(today), played),
        previousWeek: weekDays(previous, played),
        goal: FIRE_GOAL,
      };
    },
  };
}
