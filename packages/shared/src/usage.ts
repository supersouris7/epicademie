import { z } from 'zod';

/**
 * Statistiques d'usage (docs/adr/0047-statistiques-d-usage.md) : catégorie grossière d'appareil
 * d'une partie, agrégats de l'administration (jamais de ligne par enfant) et opposition parentale.
 */

export const DEVICE_TYPES = ['telephone', 'tablette', 'ordinateur', 'tv', 'inconnu'] as const;
export type DeviceType = (typeof DEVICE_TYPES)[number];
export const DEVICE_SYSTEMS = ['ios', 'android', 'windows', 'macos', 'chromeos', 'linux', 'autre'] as const;
export type DeviceSystem = (typeof DEVICE_SYSTEMS)[number];

/** En-tête envoyé (valeur « 1 ») quand le jeu est ouvert comme application installée. */
export const INSTALLED_APP_HEADER = 'x-application-installee';

/** Valeur d'agrégat quand la partie n'a pas de catégorie (ancienne ou effacée). */
export const NO_DEVICE = 'non-renseigne';
/** Valeur d'agrégat quand le profil n'a pas de classe. */
export const NO_GRADE = 'sans-classe';
export const INSTALL_KEYS = ['installee', 'navigateur', NO_DEVICE] as const;

export const USAGE_PERIODS = ['7', '30', '90'] as const;
export type UsagePeriod = (typeof USAGE_PERIODS)[number];
export const UsageParamsSchema = z.object({ days: z.enum(USAGE_PERIODS) });

/** En dessous de ce nombre de parties ou de profils distincts, un chiffre est masqué. */
export const SMALL_CELL = 5;
export const SMALL_PROFILES = 3;
/** Ligne qui regroupe les valeurs trop petites pour être affichées seules. */
export const OTHERS_KEY = 'autres';
/** Durée comptée au plus pour une partie (écran laissé ouvert). */
export const MAX_GAME_SECONDS = 3600;

const count = z.number().int().nonnegative();
const rate = z.number().min(0).max(1).nullable();

/** Une ligne d'agrégat ; `null` : valeur masquée (sous le seuil, ou pour protéger une autre). */
export const UsageRowSchema = z.object({
  key: z.string(),
  games: count.nullable(),
  /** Temps de jeu cumulé et durée médiane des parties terminées. */
  playSeconds: count.nullable(),
  medianSeconds: count.nullable(),
  /** Part des parties non terminées. */
  abandonRate: rate,
  /** Part de réussite des premières réponses individuelles. */
  successRate: rate,
});
export type UsageRow = z.infer<typeof UsageRowSchema>;

const rows = z.array(UsageRowSchema);
export const AdminUsageSchema = z.object({
  days: z.enum(USAGE_PERIODS),
  byDevice: rows,
  bySystem: rows,
  byInstall: rows,
  byGrade: rows,
  byMode: rows,
  bySubject: rows,
  /** Croisé appareil × mode, mêmes regroupements ; une combinaison absente est nulle ou masquée. */
  deviceMode: z.array(z.object({ device: z.string(), mode: z.string(), games: count })),
});
export type AdminUsage = z.infer<typeof AdminUsageSchema>;

/** Réglage de l'Espace parent : « Compter nos parties dans les statistiques d'usage ». */
export const UsageSettingSchema = z.object({ enabled: z.boolean() });
export type UsageSetting = z.infer<typeof UsageSettingSchema>;
