import type { IncomingHttpHeaders } from 'node:http';
import { OTHERS_KEY, type AdminUsage, type UsagePeriod, type UsageRow, type UsageSetting } from '@epicademie/shared';
import type { Db } from '../../db/client.ts';
import type { Clock } from '../../core/clock.ts';
import { parseDevice, type DeviceCategory } from './device.ts';
import { passes, publishable, publishableCross } from './masking.ts';
import { usageRepo, type UsageAggregate, type UsageKey } from './usage.repo.ts';

/**
 * Statistiques d'usage (docs/adr/0047-statistiques-d-usage.md) : catégorie d'appareil d'une
 * nouvelle partie, agrégats de l'administration et opposition de la famille.
 */

const DAY_MS = 86_400_000;

/** Valeur affichable seulement si sa base atteint le seuil. */
const unmasked = <T>(shown: boolean, value: () => T): T | null => (shown ? value() : null);

const finishedBasis = (a: UsageAggregate) => ({ games: a.finished, profiles: Number(a.finishedProfiles) });

/**
 * Lignes publiées d'un tableau. La durée et l'abandon (qui donnerait le nombre de parties
 * terminées) sont masqués ensemble.
 */
function toUsageRows(aggregates: readonly UsageAggregate[]): UsageRow[] {
  const bases = aggregates.map((a) => ({ a, ...finishedBasis(a) }));
  const timed = new Set([...publishable(bases.filter((b) => passes(b.a)))].map((b) => b.a));
  return aggregates.map((a) => {
    const shown = passes(a);
    const answered = shown && passes({ games: a.answeredGames, profiles: Number(a.answeredProfiles) });
    return {
      key: a.key,
      games: unmasked(shown, () => a.games),
      playSeconds: unmasked(timed.has(a), () => Math.round(Number(a.playSeconds))),
      medianSeconds: unmasked(timed.has(a), () => Math.round(Number(a.medianSeconds))),
      abandonRate: unmasked(timed.has(a), () => (a.games - a.finished) / a.games),
      successRate: unmasked(answered, () => Number(a.succeeded) / Number(a.answered)),
    };
  });
}

/**
 * Tableau d'un critère : les lignes sous le seuil forment la ligne « autres » ; tant qu'elle reste
 * elle-même sous le seuil, la plus petite ligne affichée la rejoint (la base recompte les profils).
 */
async function table(repo: ReturnType<typeof usageRepo>, key: UsageKey, from: Date) {
  const raw = await repo.breakdown(key, from);
  const merged = raw.filter((a) => !passes(a)).map((a) => a.key);
  if (merged.length === 0) return { merged, rows: toUsageRows(raw) };
  for (;;) {
    const aggregates = await repo.breakdown(key, from, merged);
    const others = aggregates.find((a) => a.key === OTHERS_KEY);
    // Lignes triées par nombre de parties décroissant : la plus petite affichée est la dernière.
    const next = aggregates.findLast((a) => a.key !== OTHERS_KEY);
    if (!next || !others || passes(others)) {
      const last = aggregates.filter((a) => a.key === OTHERS_KEY);
      return { merged, rows: toUsageRows([...aggregates.filter((a) => a.key !== OTHERS_KEY), ...last]) };
    }
    merged.push(next.key);
  }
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
      // Une seule vue de la base : des tableaux décalés entre eux fausseraient le masquage.
      return db.transaction(
        async (tx) => {
          const read = usageRepo(tx);
          const byDevice = await table(read, 'device', from);
          const bySystem = await table(read, 'system', from);
          const byInstall = await table(read, 'install', from);
          const byGrade = await table(read, 'grade', from);
          const byMode = await table(read, 'mode', from);
          const bySubject = await table(read, 'subject', from);
          const cross = await read.deviceByMode(from, byDevice.merged, byMode.merged);
          return {
            days,
            byDevice: byDevice.rows,
            bySystem: bySystem.rows,
            byInstall: byInstall.rows,
            byGrade: byGrade.rows,
            byMode: byMode.rows,
            bySubject: bySubject.rows,
            deviceMode: publishableCross(cross).map(({ device, mode, games }) => ({ device, mode, games })),
          };
        },
        { isolationLevel: 'repeatable read', accessMode: 'read only' },
      );
    },
  };
}

export type UsageService = ReturnType<typeof createUsageService>;
