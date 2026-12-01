import {
  FIRE_STEP_DAYS,
  ITEMS,
  MAX_ITEM_STOCK,
  type Chest,
  type Fire,
  type FireStepDays,
  type Inventory,
  type ItemId,
  type Quest,
  type QuestId,
  type WeekDay,
} from '@epicademie/shared';
import { ECONOMY } from './economy.ts';
import { addDays } from './srs.ts';
import { drawItems } from './loot.ts';

/**
 * Rendez-vous du jour (docs/adr/0049, 0051, 0052) : tirage des quêtes, feu de la semaine et ses
 * étapes, coffre du jour et coffre de flamme.
 * Fonctions pures ; le serveur fournit les faits et le hasard.
 */

export const DAILY_QUESTS = 3;
/** Jours joués qui font un feu complet (semaine de 7 jours). */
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

export function fireOf(week: readonly WeekDay[]): Fire {
  const logs = week.filter((d) => d.played).length;
  return { logs, goal: FIRE_GOAL, complete: logs >= FIRE_GOAL };
}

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

/**
 * Premier lundi où le coffre de flamme existe : les semaines antérieures ne sont pas rattrapées.
 */
export const FIRE_CHEST_SINCE = '2026-11-30';

/**
 * Semaines passées (désignées par leur lundi, de la plus ancienne à la plus récente) dont le feu a
 * été complet et dont le coffre n'a pas été ouvert : à ouvrir d'office. La semaine de `today` n'en
 * fait pas partie : son coffre attend le joueur jusqu'au dimanche soir.
 */
export function missedFireWeeks(today: string, played: ReadonlySet<string>, opened: ReadonlySet<string>): string[] {
  const current = weekOf(today)[0] ?? today;
  const missed: string[] = [];
  for (let monday = FIRE_CHEST_SINCE; monday < current; monday = addDays(monday, 7)) {
    if (!opened.has(monday) && fireOf(weekDays(weekOf(monday), played)).complete) missed.push(monday);
  }
  return missed;
}

/** Une étape du feu d'une semaine (désignée par son lundi). */
export interface DueFireStep {
  readonly week: string;
  readonly days: FireStepDays;
}

/** Clé d'une étape déjà attribuée. */
export const fireStepKey = ({ week, days }: { readonly week: string; readonly days: number }) => `${week}:${days}`;

/**
 * Étapes atteintes et pas encore attribuées, de la semaine la plus ancienne à celle de `today`
 * comprise : elles sont données dès qu'elles sont atteintes, et rattrapées ensuite. Rien avant
 * `FIRE_CHEST_SINCE` (aucune attribution rétroactive).
 */
export function dueFireSteps(today: string, played: ReadonlySet<string>, granted: ReadonlySet<string>): DueFireStep[] {
  const current = weekOf(today)[0] ?? today;
  const due: DueFireStep[] = [];
  for (let week = FIRE_CHEST_SINCE; week <= current; week = addDays(week, 7)) {
    const { logs } = fireOf(weekDays(weekOf(week), played));
    for (const days of FIRE_STEP_DAYS) {
      if (logs >= days && !granted.has(fireStepKey({ week, days }))) due.push({ week, days });
    }
  }
  return due;
}

/** Objet bonus : tiré parmi ceux qui ont encore une place au sac (null : sac plein, à donner plus tard). */
export function bonusItem(bag: Inventory, random: () => number): ItemId | null {
  const room = ITEMS.filter((i) => bag[i] < MAX_ITEM_STOCK);
  return room[Math.floor(random() * room.length)] ?? null;
}

/** Coffre de flamme : des pièces, un Indice garanti et deux objets au hasard. */
export function fireChest(random: () => number): Chest {
  const { rarity, coins, randomItems } = ECONOMY.fireChest;
  const items = hintAndRandom(randomItems, random);
  return { rarity, from: 'Flamme de la semaine', items, coins, rubies: 0, hero: null };
}
