import {
  FIRE_STEP_DAYS,
  ITEMS,
  MAX_ITEM_STOCK,
  type Chest,
  type FireStepDays,
  type Inventory,
  type ItemId,
  type Quest,
  type QuestId,
  type WeekDay,
} from '@epicademie/shared';
import { ECONOMY } from './economy.ts';
import { addDays } from './srs.ts';
import { fillChest } from './loot.ts';

/**
 * Rendez-vous du jour (docs/adr/0049, 0051, 0052, 0070) : tirage des quêtes, jours joués de la
 * semaine, coffre du jour, feu de la semaine et ses étapes. Fonctions pures ; le serveur fournit
 * les faits et le hasard.
 */

export const DAILY_QUESTS = 3;
/** Jours joués dans la semaine qui donnent le coffre de flamme (étape du milieu). */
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

/** Le coffre, plus un Indice qui s'ajoute à son contenu. */
function withHint(chest: Chest): Chest {
  return { ...chest, items: { ...chest.items, indice: (chest.items.indice ?? 0) + 1 } };
}

/** Coffre du jour : départ bronze, qui peut monter, et un Indice en plus du contenu de sa matière. */
export function dailyChest(random: () => number): Chest {
  return withHint(fillChest(ECONOMY.dailyChest, random));
}

/**
 * Premier lundi où le feu de la semaine existe : les semaines antérieures ne sont pas rattrapées
 * (aucune attribution rétroactive).
 */
export const FIRE_SINCE = '2026-11-30';

/** Lundi de la semaine qui contient `day` (AAAA-MM-JJ). */
export const weekStart = (day: string) => weekOf(day)[0] ?? day;

/** Jours joués d'une semaine (désignée par son lundi). */
export const weekLogs = (week: string, played: ReadonlySet<string>) => weekOf(week).filter((d) => played.has(d)).length;

/** Une étape du feu d'une semaine (désignée par son lundi). */
export interface DueFireStep {
  readonly week: string;
  readonly days: FireStepDays;
}

/** Clé d'une étape déjà attribuée. */
export const fireStepKey = ({ week, days }: { readonly week: string; readonly days: number }) => `${week}:${days}`;

/**
 * Étapes atteintes et pas encore attribuées, de la semaine la plus ancienne à celle de `today`
 * comprise : elles sont données dès qu'elles sont atteintes, et rattrapées ensuite (jamais perdues).
 * Rien avant `FIRE_SINCE`.
 */
export function dueFireSteps(today: string, played: ReadonlySet<string>, granted: ReadonlySet<string>): DueFireStep[] {
  const current = weekStart(today);
  const due: DueFireStep[] = [];
  for (let week = FIRE_SINCE; week <= current; week = addDays(week, 7)) {
    const logs = weekLogs(week, played);
    for (const days of FIRE_STEP_DAYS) {
      if (logs >= days && !granted.has(fireStepKey({ week, days }))) due.push({ week, days });
    }
  }
  return due;
}

/**
 * Semaines passées (désignées par leur lundi, de la plus ancienne à la plus récente) dont le feu a
 * été complet et dont le coffre de flamme n'a pas été ouvert : à ouvrir d'office. La semaine de
 * `today` n'en fait pas partie : son coffre attend le joueur jusqu'au dimanche soir.
 */
export function missedFireWeeks(today: string, played: ReadonlySet<string>, opened: ReadonlySet<string>): string[] {
  const current = weekStart(today);
  const missed: string[] = [];
  for (let monday = FIRE_SINCE; monday < current; monday = addDays(monday, 7)) {
    if (!opened.has(monday) && weekLogs(monday, played) >= FIRE_GOAL) missed.push(monday);
  }
  return missed;
}

/** Objet bonus : tiré parmi ceux qui ont encore une place au sac (null : sac plein, à donner plus tard). */
export function bonusItem(bag: Inventory, random: () => number): ItemId | null {
  const room = ITEMS.filter((i) => bag[i] < MAX_ITEM_STOCK);
  return room.at(Math.floor(random() * room.length)) ?? null;
}

/** Coffre de flamme (étape à 4 jours) : départ épique, qui peut monter, avec un Indice en plus. */
export function fireChest(random: () => number): Chest {
  return { ...withHint(fillChest(ECONOMY.fireChest, random)), from: 'Feu de la semaine' };
}

/** Récompense d'une étape automatique (2 jours → pièces, 7 jours → objet bonus). */
export function fireStepReward(days: 2 | 7, item: ItemId | null): Chest {
  const { coins, items } = ECONOMY.fireSteps[days];
  return {
    rarity: 'commun',
    startRarity: 'commun',
    from: 'Feu de la semaine',
    items: items > 0 && item ? { [item]: items } : {},
    coins,
    diamonds: 0,
    hero: null,
  };
}
