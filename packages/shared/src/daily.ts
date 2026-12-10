import { z } from 'zod';
import { ChestSchema } from './items.ts';

/**
 * Rendez-vous du jour : trois quêtes tirées par le serveur, un coffre quand elles sont faites, et
 * la Série de feu (jours joués d'affilée, par cycles de 7, avec un coffre au 4e et au 7e jour).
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

/** Un jour de la semaine : joué ou non (un jour joué allume sa station). */
export const WeekDaySchema = z.object({ day: z.string(), played: z.boolean() });
export type WeekDay = z.infer<typeof WeekDaySchema>;

/** Longueur d'un cycle de la série : une pastille par jour. */
export const STREAK_CYCLE = 7;
/** Jours d'un cycle qui donnent un coffre : le petit au 4e, le coffre d'or au 7e. */
export const STREAK_CHEST_DAYS = [4, 7] as const;
const StreakChestDaysSchema = z.literal(STREAK_CHEST_DAYS);
export type StreakChestDays = z.infer<typeof StreakChestDaysSchema>;

export const StreakSchema = z.object({
  /** Jours joués d'affilée, jusqu'à aujourd'hui ou hier ; 0 après un jour sans partie. */
  days: z.number().int().nonnegative(),
  /** Coffres du cycle en cours ; `granted` : gagné ; `opened` : ouvert (gagné et pas ouvert : à ouvrir). */
  chests: z.array(z.object({ days: StreakChestDaysSchema, granted: z.boolean(), opened: z.boolean() })),
});
export type Streak = z.infer<typeof StreakSchema>;

export const DailySchema = z.object({
  /** Jour dans le fuseau de la famille. */
  day: z.string(),
  quests: z.array(QuestSchema),
  /** `ready` : toutes les quêtes sont faites ; `opened` : coffre du jour déjà pris. */
  chest: z.object({ ready: z.boolean(), opened: z.boolean() }),
  streak: StreakSchema,
});
export type Daily = z.infer<typeof DailySchema>;

export const DailyChestResultSchema = z.object({ chest: ChestSchema, daily: DailySchema });
export type DailyChestResult = z.infer<typeof DailyChestResultSchema>;

/** Coffre de la série : le premier jour de son cycle et son rang dans le cycle. */
export const StreakChestKeySchema = z.object({ cycle: z.iso.date(), days: StreakChestDaysSchema });
export type StreakChestKey = z.infer<typeof StreakChestKeySchema>;

/**
 * Coffres de la série attribués et pas encore vus (vide le plus souvent).
 * `keys` : le cycle et le rang de chaque coffre, dans le même ordre.
 */
export const StreakCatchUpSchema = z.object({ chests: z.array(ChestSchema), keys: z.array(StreakChestKeySchema) });
export type StreakCatchUp = z.infer<typeof StreakCatchUpSchema>;

/** Coffres montrés à l'écran : ils ne le seront plus. */
export const StreakSeenSchema = z.object({ keys: z.array(StreakChestKeySchema).min(1).max(520) });

/** Coffre de la série à ouvrir : son rang dans le cycle en cours. */
export const StreakOpenSchema = z.object({ days: StreakChestDaysSchema });

/** Espace parent : jours joués cette semaine et la semaine d'avant. */
export const PlayedDaysSchema = z.object({
  today: z.string(),
  week: z.array(WeekDaySchema),
  previousWeek: z.array(WeekDaySchema),
  goal: z.number().int().positive(),
});
export type PlayedDays = z.infer<typeof PlayedDaysSchema>;

/** Mois du calendrier des activités : `AAAA-MM`. */
export const CalendarMonthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

/** Calendrier des activités : les jours joués d'un mois (jour du fuseau de la famille, `AAAA-MM-JJ`). */
export const PlayedMonthSchema = z.object({
  today: z.string(),
  month: CalendarMonthSchema,
  days: z.array(z.string()),
});
export type PlayedMonth = z.infer<typeof PlayedMonthSchema>;
