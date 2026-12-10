import { z } from 'zod';
import { ChestSchema, ItemIdSchema } from './items.ts';

/**
 * Rendez-vous du jour : trois quêtes tirées par le serveur, un coffre quand elles sont faites, et
 * le feu de la semaine (un jour joué allume sa station de la ligne, remis à zéro le lundi) avec ses
 * trois étapes. Aucune quête de durée.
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

/**
 * Étapes du feu de la semaine, en jours joués : 2 → 10 pièces, 4 → coffre de flamme,
 * 7 → objet bonus. Chacune une seule fois par semaine.
 */
export const FIRE_STEP_DAYS = [2, 4, 7] as const;
const FireStepDaysSchema = z.literal(FIRE_STEP_DAYS);
export type FireStepDays = z.infer<typeof FireStepDaysSchema>;

/** Une étape du feu de la semaine en cours. */
export const FireStepSchema = z.object({
  days: FireStepDaysSchema,
  /** Atteinte et attribuée par le serveur (les étapes 2 et 7 sont créditées d'office). */
  granted: z.boolean(),
  /** Étape coffre (4 jours) : ouverte ou non ; toujours `true` pour les étapes 2 et 7. */
  opened: z.boolean(),
  /** Objet bonus reçu (étape 7 attribuée), sinon null. */
  item: ItemIdSchema.nullable(),
});
export type FireStep = z.infer<typeof FireStepSchema>;

/** Le feu de la semaine en cours, affiché en « plan de métro » (une station par jour). */
export const WeekFireSchema = z.object({
  /** Lundi de la semaine en cours (fuseau de la famille). */
  week: z.iso.date(),
  /** Les sept jours, du lundi au dimanche, joués ou non. */
  days: z.array(WeekDaySchema),
  /** Jours joués cette semaine. */
  logs: z.number().int().min(0).max(7),
  /** Les trois étapes de la semaine. */
  steps: z.array(FireStepSchema),
});
export type WeekFire = z.infer<typeof WeekFireSchema>;

export const DailySchema = z.object({
  /** Jour dans le fuseau de la famille. */
  day: z.string(),
  quests: z.array(QuestSchema),
  /** `ready` : toutes les quêtes sont faites ; `opened` : coffre du jour déjà pris. */
  chest: z.object({ ready: z.boolean(), opened: z.boolean() }),
  fire: WeekFireSchema,
});
export type Daily = z.infer<typeof DailySchema>;

export const DailyChestResultSchema = z.object({ chest: ChestSchema, daily: DailySchema });
export type DailyChestResult = z.infer<typeof DailyChestResultSchema>;

/** Semaines désignées par leur lundi (AAAA-MM-JJ). */
const weeks = z.array(z.iso.date());

/**
 * Rattrapage du feu de la semaine : étapes attribuées par cette demande (semaine en cours comprise)
 * et coffres de flamme des semaines passées ouverts d'office, pas encore vus (vide le plus souvent).
 * `weeks` : la semaine de chaque coffre, dans le même ordre.
 */
export const FireCatchUpSchema = z.object({
  chests: z.array(ChestSchema),
  weeks,
  steps: z.array(z.object({ week: z.iso.date(), days: FireStepDaysSchema })),
});
export type FireCatchUp = z.infer<typeof FireCatchUpSchema>;

/** Coffres montrés à l'écran : ils ne le seront plus. */
export const FireSeenSchema = z.object({ weeks: weeks.min(1).max(520) });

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
