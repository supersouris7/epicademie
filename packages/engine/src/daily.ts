import {
  STREAK_CHEST_DAYS,
  STREAK_CYCLE,
  type Chest,
  type Quest,
  type QuestId,
  type StreakChestDays,
  type StreakChestKey,
  type WeekDay,
} from '@epicademie/shared';
import { ECONOMY } from './economy.ts';
import { addDays } from './srs.ts';
import { drawItems } from './loot.ts';

/**
 * Rendez-vous du jour (docs/adr/0049, 0054) : tirage des quêtes, jours joués de la semaine, coffre du
 * jour, série de feu et ses coffres. Fonctions pures ; le serveur fournit les faits et le hasard.
 */

export const DAILY_QUESTS = 3;
/** Jours joués dans la semaine visés (Espace parent). */
export const FIRE_GOAL = 4;

/** Objectif chiffré de chaque quête : toujours des actions d'apprentissage, jamais une durée. */
export const QUEST_TARGETS: Readonly<Record<QuestId, number>> = {
  medaille: 1,
  seul: 5,
  boss: 1,
  decouverte: 1,
  serie: 1,
};

/** Ce que la situation du joueur permet de demander aujourd'hui. */
export interface QuestSituation {
  /** Une médaille de notion reste à gagner. */
  readonly medalAvailable: boolean;
  /** Une notion jamais essayée est jouable. */
  readonly newSkillAvailable: boolean;
  /** Un boss est jouable. */
  readonly bossAvailable: boolean;
}

/**
 * Les quêtes du jour : un tirage parmi les quêtes faisables ; « Termine une série » ne sert qu'à
 * compléter. Aucune ne demande de réviser (aucun rappel de révision côté enfant, docs/adr/0017).
 */
export function drawQuests(s: QuestSituation, random: () => number): QuestId[] {
  const picked: QuestId[] = [];
  const pool: QuestId[] = [
    'seul',
    ...(s.medalAvailable ? (['medaille'] as const) : []),
    ...(s.bossAvailable ? (['boss'] as const) : []),
    ...(s.newSkillAvailable ? (['decouverte'] as const) : []),
  ];
  while (picked.length < DAILY_QUESTS && pool.length > 0) {
    picked.push(...pool.splice(Math.floor(random() * pool.length), 1));
  }
  if (picked.length < DAILY_QUESTS) picked.push('serie');
  return picked;
}

export function questProgress(id: QuestId, count: number): Quest {
  const target = QUEST_TARGETS[id];
  return { id, target, count: Math.min(count, target), done: count >= target };
}

/** Les sept jours (lundi → dimanche) de la semaine qui contient `day` (AAAA-MM-JJ). */
export function weekOf(day: string): string[] {
  // 0 = lundi ; calcul en UTC sur un jour civil, sans effet de fuseau ni d'heure d'été.
  const offset = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => addDays(day, i - offset));
}

export const weekDays = (days: readonly string[], played: ReadonlySet<string>): WeekDay[] =>
  days.map((day) => ({ day, played: played.has(day) }));

/** Un Indice garanti, plus `count` objets au hasard. */
function hintAndRandom(count: number, random: () => number) {
  const items = drawItems(count, random);
  return { ...items, indice: (items.indice ?? 0) + 1 };
}

/** Coffre du jour : des pièces, un Indice garanti et un objet au hasard. */
export function dailyChest(random: () => number): Chest {
  const { rarity, coins, randomItems } = ECONOMY.dailyChest;
  return { rarity, items: hintAndRandom(randomItems, random), coins, rubies: 0, hero: null };
}

/** Premier jour qui compte dans la série : aucun coffre n'est attribué pour les jours antérieurs. */
export const STREAK_SINCE = '2026-11-30';

/** Rang (1 à 7) du `days`-ième jour d'affilée dans son cycle ; 0 sans série. */
export const cyclePosition = (days: number) => (days === 0 ? 0 : ((days - 1) % STREAK_CYCLE) + 1);

/** Jours joués d'affilée qui finissent le jour `last` (inclus). */
function runEndingOn(last: string, played: ReadonlySet<string>): number {
  let days = 0;
  for (let day = last; day >= STREAK_SINCE && played.has(day); day = addDays(day, -1)) days += 1;
  return days;
}

/**
 * Série en cours au jour `today` : jours joués d'affilée jusqu'à aujourd'hui, ou jusqu'à hier tant
 * qu'aujourd'hui n'est pas joué (0 sinon), et premier jour de son cycle (null sans série).
 */
export function streakOf(today: string, played: ReadonlySet<string>): { days: number; cycle: string | null } {
  const last = played.has(today) ? today : addDays(today, -1);
  const days = runEndingOn(last, played);
  return { days, cycle: days === 0 ? null : addDays(last, 1 - cyclePosition(days)) };
}

/** Clé d'un coffre de la série. */
export const streakChestKey = ({ cycle, days }: { readonly cycle: string; readonly days: number }) =>
  `${cycle}:${days}`;

/**
 * Coffres gagnés et pas encore attribués, du plus ancien au plus récent jusqu'à `today` compris :
 * toutes les séries passées sont relues, un coffre gagné n'est donc jamais perdu.
 */
export function dueStreakChests(
  today: string,
  played: ReadonlySet<string>,
  granted: ReadonlySet<string>,
): StreakChestKey[] {
  const due: StreakChestKey[] = [];
  const days = [...played].filter((d) => d >= STREAK_SINCE && d <= today).toSorted();
  let run = 0;
  let previous = '';
  for (const day of days) {
    run = previous && addDays(previous, 1) === day ? run + 1 : 1;
    previous = day;
    const position = cyclePosition(run);
    const reached = STREAK_CHEST_DAYS.find((d) => d === position);
    if (!reached) continue;
    const key = { cycle: addDays(day, 1 - reached), days: reached };
    if (!granted.has(streakChestKey(key))) due.push(key);
  }
  return due;
}

/** Coffre de la série (petit au 4e jour, d'or au 7e) : des pièces, un Indice garanti et des objets. */
export function streakChest(days: StreakChestDays, random: () => number): Chest {
  const { randomItems, ...content } = ECONOMY.streakChests[days];
  return { ...content, from: 'Série de feu', items: hintAndRandom(randomItems, random), rubies: 0, hero: null };
}
