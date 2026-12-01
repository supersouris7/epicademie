import { z } from 'zod';
import { ChestSchema } from './items.ts';

/**
 * Rendez-vous du jour : trois quêtes tirées par le serveur, un coffre quand elles sont faites, et
 * le feu de la semaine (une bûche par jour joué, remis à zéro le lundi), avec son coffre de flamme.
 * Aucune quête de durée.
 */

export const QUEST_IDS = ['medaille', 'seul', 'boss', 'decouverte', 'serie'] as const;
export const QuestIdSchema = z.enum(QUEST_IDS);
export type QuestId = z.infer<typeof QuestIdSchema>;

export const QuestSchema = z.object({
  id: QuestIdSchema,
  count: z.number().int().nonnegative(),
  target: z.number().int().positive(),
  done: z.boolean(),
});
export type Quest = z.infer<typeof QuestSchema>;

/** Un jour de la semaine : joué ou non (un jour joué allume une bûche). */
export const WeekDaySchema = z.object({ day: z.string(), played: z.boolean() });
export type WeekDay = z.infer<typeof WeekDaySchema>;

export const FireSchema = z.object({
  /** Bûches allumées depuis lundi. */
  logs: z.number().int().min(0).max(7),
  goal: z.number().int().positive(),
  complete: z.boolean(),
});
export type Fire = z.infer<typeof FireSchema>;

export const DailySchema = z.object({
  /** Jour dans le fuseau de la famille. */
  day: z.string(),
  quests: z.array(QuestSchema),
  /** `ready` : toutes les quêtes sont faites ; `opened` : coffre du jour déjà pris. */
  chest: z.object({ ready: z.boolean(), opened: z.boolean() }),
  fire: FireSchema,
  /** Coffre de flamme de la semaine ; `ready` : feu complet. */
  fireChest: z.object({ ready: z.boolean(), opened: z.boolean() }),
  /** Du lundi au dimanche de la semaine en cours. */
  week: z.array(WeekDaySchema),
});
export type Daily = z.infer<typeof DailySchema>;

export const DailyChestResultSchema = z.object({ chest: ChestSchema, daily: DailySchema });
export type DailyChestResult = z.infer<typeof DailyChestResultSchema>;

/** Coffres de flamme des semaines passées, ouverts d'office (vide le plus souvent). */
export const FireChestCatchUpSchema = z.object({ chests: z.array(ChestSchema) });
export type FireChestCatchUp = z.infer<typeof FireChestCatchUpSchema>;

/** Espace parent : jours joués cette semaine et la semaine d'avant. */
export const PlayedDaysSchema = z.object({
  today: z.string(),
  week: z.array(WeekDaySchema),
  previousWeek: z.array(WeekDaySchema),
  goal: z.number().int().positive(),
});
export type PlayedDays = z.infer<typeof PlayedDaysSchema>;
