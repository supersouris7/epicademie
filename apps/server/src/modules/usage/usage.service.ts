import type { IncomingHttpHeaders } from 'node:http';
import { SMALL_CELL, type AdminUsage, type UsagePeriod, type UsageRow, type UsageSetting } from '@epicademie/shared';
import type { Db } from '../../db/client.ts';
import type { Clock } from '../../core/clock.ts';
import { parseDevice, type DeviceCategory } from './device.ts';
import { usageRepo, type UsageAggregate, type UsageKey } from './usage.repo.ts';

/**
 * Statistiques d'usage (docs/adr/0046-statistiques-d-usage.md) : catégorie d'appareil d'une
 * nouvelle partie, agrégats de l'administration et opposition de la famille.
 */

const DAY_MS = 86_400_000;

/** Valeur affichable seulement si elle porte sur au moins `SMALL_CELL` parties. */
const unmasked = <T>(basis: number, value: () => T): T | null => (basis >= SMALL_CELL ? value() : null);

/** Ligne publiée : chaque chiffre est masqué selon le nombre de parties sur lequel il porte. */
export function toUsageRow(a: UsageAggregate): UsageRow {
  const { games } = a;
  const finished = unmasked(games, () => a.finished);
  const done = finished ?? 0;
  const answeredGames = games >= SMALL_CELL ? a.answeredGames : 0;
  return {
    key: a.key,
    games: unmasked(games, () => games),
    playSeconds: unmasked(done, () => Math.round(Number(a.playSeconds))),
    medianSeconds: unmasked(done, () => Math.round(Number(a.medianSeconds))),
    abandonRate: unmasked(games, () => (games - a.finished) / games),
    successRate: unmasked(answeredGames, () => Number(a.succeeded) / Number(a.answered)),
  };
}

export function createUsageService({ db, clock }: { db: Db; clock: Clock }) {
  const repo = usageRepo(db);
  return {
    /** Catégorie à enregistrer sur une nouvelle partie ; `null` si la famille s'y oppose. */
    async deviceFor(familyId: string, headers: IncomingHttpHeaders): Promise<DeviceCategory | null> {
      return (await repo.familyAccepts(familyId)) ? parseDevice(headers) : null;
    },

    async setting(familyId: string): Promise<UsageSetting> {
      return { enabled: await repo.familyAccepts(familyId) };
    },

    /** Un refus exclut les parties des statistiques et efface les catégories déjà enregistrées. */
    async setSetting(familyId: string, { enabled }: UsageSetting): Promise<UsageSetting> {
      await db.transaction(async (tx) => {
        await usageRepo(tx).setFamilyAccepts(familyId, enabled);
        if (!enabled) await usageRepo(tx).clearFamily(familyId);
      });
      return { enabled };
    },

    async report(days: UsagePeriod): Promise<AdminUsage> {
      const from = new Date(clock.now().getTime() - Number(days) * DAY_MS);
      const rows = async (key: UsageKey) => (await repo.breakdown(key, from)).map(toUsageRow);
      const [byDevice, bySystem, byInstall, byGrade, byMode, bySubject, cross] = await Promise.all([
        rows('device'),
        rows('system'),
        rows('install'),
        rows('grade'),
        rows('mode'),
        rows('subject'),
        repo.deviceByMode(from),
      ]);
      const deviceMode = cross.map((c) => ({
        device: c.device,
        mode: c.mode,
        games: unmasked(c.games, () => c.games),
      }));
      return { days, byDevice, bySystem, byInstall, byGrade, byMode, bySubject, deviceMode };
    },
  };
}

export type UsageService = ReturnType<typeof createUsageService>;
