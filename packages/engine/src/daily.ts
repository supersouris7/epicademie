import type { Chest, Fire, Quest, QuestId, WeekDay } from '@epicademie/shared';
import { ECONOMY } from './economy.ts';
import { addDays } from './srs.ts';
import { drawItems } from './loot.ts';

/**
 * Rendez-vous du jour (docs/adr/0048) : tirage des quêtes, feu de la semaine et coffre du jour.
 * Fonctions pures ; le serveur fournit les faits et le hasard.
 */

export const DAILY_QUESTS = 3;
/** Bûches qui font un feu complet (semaine de 7 jours). */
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

/** Coffre du jour : des pièces, un Indice garanti et un objet au hasard. */
export function dailyChest(random: () => number): Chest {
  const { rarity, coins, randomItems } = ECONOMY.dailyChest;
  const items = drawItems(randomItems, random);
  return { rarity, items: { ...items, indice: (items.indice ?? 0) + 1 }, coins, rubies: 0, hero: null };
}
