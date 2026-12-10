import { getSkill } from '@epicademie/content';
import {
  addDays,
  dailyChest,
  drawQuests,
  dueStreakChests,
  FIRE_GOAL,
  questProgress,
  STREAK_SINCE,
  streakChest,
  streakChestKey,
  streakOf,
  weekDays,
  weekOf,
} from '@epicademie/engine';
import {
  playedGrade,
  STREAK_CHEST_DAYS,
  type Chest,
  type Daily,
  type DailyChestResult,
  type PlayedDays,
  type PlayedMonth,
  type Quest,
  type QuestId,
  type Streak,
  type StreakCatchUp,
  StreakChestKeySchema,
  type StreakChestDays,
  type StreakChestKey,
} from '@epicademie/shared';
import type { Db, Executor } from '../../db/client.ts';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import { conflict, notFound } from '../../core/errors.ts';
import type { BillingService } from '../billing/index.ts';
import { grantChest } from '../inventory/index.ts';
import { disabledSkills } from '../pedagogy/index.ts';
import { PROFILE_NOT_FOUND, profilesRepo } from '../profiles/index.ts';
import { dailyRepo, type DayAnswer } from './daily.repo.ts';
import { playableSkills, situationOf } from './daily.situation.ts';

/**
 * Rendez-vous du jour (docs/adr/0049, 0054) : quêtes tirées par le serveur au premier appel du jour,
 * validées par les faits de jeu enregistrés (le client ne déclare rien), un seul coffre par jour
 * « famille », série de feu et un seul coffre par cycle et par rang.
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

/** Jours joués depuis le début des séries. */
const streakDays = (repo: ReturnType<typeof dailyRepo>, profileId: string) =>
  repo.playedDaysSince(profileId, sinceOf(STREAK_SINCE), STREAK_SINCE);

/** Série en cours au jour `day`, avec les coffres de son cycle déjà attribués. */
async function streakView(repo: ReturnType<typeof dailyRepo>, profileId: string, day: string): Promise<Streak> {
  const { days, cycle } = streakOf(day, await streakDays(repo, profileId));
  const rows = await repo.streakChests(profileId);
  const granted = new Map(rows.map((r) => [streakChestKey(r), r.opened]));
  return {
    days,
    chests: STREAK_CHEST_DAYS.map((rank) => {
      const opened = cycle === null ? undefined : granted.get(streakChestKey({ cycle, days: rank }));
      return { days: rank, granted: opened !== undefined, opened: opened === true };
    }),
  };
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

  /** Quêtes, coffre du jour et série, calculés sur les faits enregistrés. */
  async function view(tx: Executor, profileId: string, day: string): Promise<Daily> {
    const repo = dailyRepo(tx, timeZone);
    const row = await repo.row(profileId, day);
    if (!row) throw notFound('Quêtes du jour introuvables');
    const { since, facts } = await readSince(tx, timeZone, profileId, day);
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
      streak: await streakView(repo, profileId, day),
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

    /**
     * Attribue les coffres de la série gagnés (aujourd'hui comme les jours passés), chacun une seule
     * fois, sans butin : celui du cycle en cours attend d'être ouvert sur la barre. Un coffre d'un cycle
     * terminé s'ouvre d'office ici (il ne serait plus sur la barre). Rend les coffres ouverts d'office
     * pas encore vus (une réponse perdue se rattrape à la demande suivante).
     */
    async claimStreakChests(profileId: string): Promise<StreakCatchUp> {
      const { given, unseen } = await db.transaction(async (tx) => {
        await lock(tx, profileId);
        const repo = dailyRepo(tx, timeZone);
        const played = await streakDays(repo, profileId);
        const known = await repo.streakChests(profileId);
        const due = dueStreakChests(clock.today(), played, new Set(known.map(streakChestKey)));
        for (const key of due) await repo.addStreakChest(profileId, key, clock.now());
        const { cycle } = streakOf(clock.today(), played);
        const stale = [...known.filter((r) => !r.opened), ...due.map((k) => ({ ...k, opened: false }))]
          .filter((r) => r.cycle !== cycle)
          .map(({ cycle: c, days }) => StreakChestKeySchema.parse({ cycle: c, days }));
        const given: Chest[] = [];
        for (const key of stale) {
          if (!(await repo.openStreakChest(profileId, key, clock.now()))) continue;
          const chest = await give(tx, profileId, streakChest(key.days, random.float));
          await repo.keepUnseen(profileId, key, chest);
          given.push(chest);
        }
        return { given, unseen: await repo.unseenStreakChests(profileId) };
      });
      given.forEach((chest) => onChest?.(chest));
      return { chests: unseen.map((u) => u.chest), keys: unseen.map((u) => u.key) };
    },

    /** Ouvre un coffre de la série gagné (cycle en cours) : butin crédité ici, une seule fois (409 sinon). */
    async openStreakChest(profileId: string, days: StreakChestDays): Promise<DailyChestResult> {
      const result = await db.transaction(async (tx) => {
        await lock(tx, profileId);
        const day = clock.today();
        const repo = dailyRepo(tx, timeZone);
        const { cycle } = streakOf(day, await streakDays(repo, profileId));
        if (cycle === null) throw conflict('Ce coffre n’est pas gagné');
        if (!(await repo.openStreakChest(profileId, { cycle, days }, clock.now()))) {
          throw conflict('Ce coffre n’est pas gagné ou déjà ouvert');
        }
        const chest = await give(tx, profileId, streakChest(days, random.float));
        return { chest, daily: await view(tx, profileId, day) };
      });
      onChest?.(result.chest);
      return result;
    },

    /** Ces coffres de la série ont été montrés. */
    async seeStreakChests(profileId: string, keys: readonly StreakChestKey[]): Promise<void> {
      await dailyRepo(db, timeZone).seeStreakChests(profileId, keys);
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
