import { and, isNotNull, lt } from 'drizzle-orm';
import type { Executor } from '../../db/client.ts';
import { sessions } from '../../db/schema.ts';

/** Durée de conservation de la catégorie d'appareil d'une partie. */
const DEVICE_RETENTION_MONTHS = 13;

/** Valeurs qui effacent la catégorie d'appareil d'une partie. */
export const NO_CATEGORY = { deviceType: null, deviceSystem: null, deviceInstalled: null } as const;

/**
 * Efface la catégorie d'appareil des parties commencées il y a plus de 13 mois (les parties
 * elles-mêmes restent). Renvoie le nombre de parties modifiées.
 */
export async function purgeDeviceCategories(db: Executor, now: Date): Promise<number> {
  const cutoff = new Date(now);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - DEVICE_RETENTION_MONTHS);
  const cleared = await db
    .update(sessions)
    .set(NO_CATEGORY)
    .where(and(isNotNull(sessions.deviceType), lt(sessions.startedAt, cutoff)))
    .returning({ id: sessions.id });
  return cleared.length;
}
