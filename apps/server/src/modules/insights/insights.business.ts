import { and, count, desc, eq, gte, lte, sql, sum } from 'drizzle-orm';
import type { AdminBusiness, OperatingCost, OperatingCostInput } from '@epicademie/shared';
import type { Db } from '../../db/client.ts';
import type { Clock } from '../../core/clock.ts';
import { AppError } from '../../core/errors.ts';
import { accounts, families, operatingCosts, subscriptions } from '../../db/schema.ts';

/**
 * Tableau de bord commercial (ticket pilotage #35, alimente KPI.md) : inscriptions, activation,
 * rétention, conversion, revenus et coûts d'exploitation. Agrégats uniquement : aucune donnée
 * personnelle ne sort d'ici.
 */

/** Activation : première partie dans les 48 h suivant la création du compte. */
export const ACTIVATION_HOURS = 48;
/** Rétention : une partie entre le 2e et le 7e jour suivant la création du compte. */
export const RETENTION_DAYS = 7;
/** Nombre de mois de coûts renvoyés. */
export const COSTS_MONTHS = 12;

const DAY_MS = 86_400_000;

/**
 * La famille du compte a joué dans la fenêtre [fromHours, toHours] après la création du compte
 * (sous-requête corrélée sur `accounts`, d'où les noms qualifiés écrits en dur).
 */
function playedInWindow(fromHours: number, toHours: number) {
  return sql.raw(`exists (
    select 1
    from profiles p
    inner join sessions s on s.profile_id = p.id
    where p.family_id = accounts.family_id
      and s.started_at >= accounts.created_at + interval '${fromHours} hours'
      and s.started_at <= accounts.created_at + interval '${toHours} hours'
  )`);
}

const toCost = (r: typeof operatingCosts.$inferSelect): OperatingCost => ({
  id: r.id,
  month: r.month,
  label: r.label,
  amountCents: r.amountCents,
  currency: r.currency,
  createdAt: r.createdAt.toISOString(),
});

export function createBusinessReader({ db, clock }: { db: Db; clock: Clock }) {
  const since = (days: number) => new Date(clock.now().getTime() - days * DAY_MS);
  const num = (v: unknown) => Number(v ?? 0);
  const rate = (measured: number, value: number) => (measured === 0 ? null : value / measured);

  return {
    /**
     * Cohorte « mesurable » : compte créé il y a au moins la fenêtre (48 h pour l'activation,
     * 7 jours pour la rétention). Taux `null` tant qu'aucune cohorte n'est mesurable.
     */
    async business(): Promise<AdminBusiness> {
      const now = clock.now();
      const today = clock.today();
      const month = today.slice(0, 7);
      const [totals, fam, activation, retention, paying, revenue, costRows] = await Promise.all([
        db
          .select({
            total: count(),
            d7: sql<number>`count(*) filter (where ${accounts.createdAt} >= ${since(7)})`,
            d30: sql<number>`count(*) filter (where ${accounts.createdAt} >= ${since(30)})`,
          })
          .from(accounts),
        db.select({ n: count() }).from(families),
        db
          .select({
            measured: count(),
            activated: sql<number>`count(*) filter (where ${playedInWindow(0, ACTIVATION_HOURS)})`,
          })
          .from(accounts)
          .where(lte(accounts.createdAt, new Date(now.getTime() - ACTIVATION_HOURS * 3_600_000))),
        db
          .select({
            measured: count(),
            retained: sql<number>`count(*) filter (where ${playedInWindow(24, RETENTION_DAYS * 24)})`,
          })
          .from(accounts)
          .where(lte(accounts.createdAt, new Date(now.getTime() - RETENTION_DAYS * DAY_MS))),
        db
          .select({ n: sql<number>`count(distinct ${subscriptions.familyId})` })
          .from(subscriptions)
          .where(and(eq(subscriptions.status, 'payee'), gte(subscriptions.periodEnd, today))),
        db
          .select({
            revenue: sql<number>`coalesce(sum(${subscriptions.amountCents}) filter (where ${subscriptions.status} = 'payee'), 0)`,
            revenueMonth: sql<number>`coalesce(sum(${subscriptions.amountCents}) filter (where ${subscriptions.status} = 'payee' and to_char(${subscriptions.paidAt}, 'YYYY-MM') = ${month}), 0)`,
            refunded: sql<number>`coalesce(sum(${subscriptions.amountCents}) filter (where ${subscriptions.status} = 'remboursee'), 0)`,
          })
          .from(subscriptions),
        db
          .select({ month: operatingCosts.month, amountCents: sum(operatingCosts.amountCents) })
          .from(operatingCosts)
          .groupBy(operatingCosts.month)
          .orderBy(desc(operatingCosts.month)),
      ]);
      const familiesN = num(fam[0]?.n);
      const payingN = num(paying[0]?.n);
      const costsByMonth = costRows.map((r) => ({ month: r.month, amountCents: num(r.amountCents) }));
      const costsTotal = costsByMonth.reduce((total, c) => total + c.amountCents, 0);
      const revenueCents = num(revenue[0]?.revenue);
      return {
        day: today,
        accountsTotal: num(totals[0]?.total),
        accounts7d: num(totals[0]?.d7),
        accounts30d: num(totals[0]?.d30),
        activation: {
          measured: num(activation[0]?.measured),
          activated: num(activation[0]?.activated),
          rate: rate(num(activation[0]?.measured), num(activation[0]?.activated)),
        },
        retention: {
          measured: num(retention[0]?.measured),
          retained: num(retention[0]?.retained),
          rate: rate(num(retention[0]?.measured), num(retention[0]?.retained)),
        },
        conversion: {
          families: familiesN,
          paying: payingN,
          rate: familiesN === 0 ? null : payingN / familiesN,
        },
        revenueCents,
        revenueMonthCents: num(revenue[0]?.revenueMonth),
        refundedCents: num(revenue[0]?.refunded),
        costsMonthCents: costsByMonth.find((c) => c.month === month)?.amountCents ?? 0,
        costsTotalCents: costsTotal,
        costsByMonth: costsByMonth.slice(0, COSTS_MONTHS),
        marginCents: revenueCents - costsTotal,
      };
    },

    /** Coûts d'exploitation saisis, du plus récent au plus ancien. */
    async listCosts(): Promise<OperatingCost[]> {
      const rows = await db
        .select()
        .from(operatingCosts)
        .orderBy(desc(operatingCosts.month), desc(operatingCosts.createdAt));
      return rows.map(toCost);
    },

    /** Saisie d'un coût : même mois et même poste = montant mis à jour (idempotent). */
    async addCost(input: OperatingCostInput): Promise<OperatingCost> {
      const rows = await db
        .insert(operatingCosts)
        .values({
          month: input.month,
          label: input.label,
          amountCents: input.amountCents,
          currency: input.currency,
        })
        .onConflictDoUpdate({
          target: [operatingCosts.month, operatingCosts.label],
          set: { amountCents: input.amountCents, currency: input.currency },
        })
        .returning();
      const row = rows.at(0);
      if (!row) throw new AppError('INTERNAL', 'Coût non enregistré');
      return toCost(row);
    },
  };
}
