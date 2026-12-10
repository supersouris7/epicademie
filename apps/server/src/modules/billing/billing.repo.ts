import { and, desc, eq, gte, sql } from 'drizzle-orm';
import type { Executor } from '../../db/client.ts';
import { accounts, invoiceCounters, subscriptions } from '../../db/schema.ts';

/** Accès aux paiements de l'abonnement familial. */
export function billingRepo(db: Executor) {
  return {
    history: (familyId: string) =>
      db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.familyId, familyId))
        .orderBy(desc(subscriptions.createdAt)),

    /** Fin d'accès payé la plus lointaine encore valable aujourd'hui (AAAA-MM-JJ), ou undefined. */
    async activeUntil(familyId: string, today: string): Promise<string | undefined> {
      const [row] = await db
        .select({ end: subscriptions.periodEnd })
        .from(subscriptions)
        .where(
          and(
            eq(subscriptions.familyId, familyId),
            eq(subscriptions.status, 'payee'),
            gte(subscriptions.periodEnd, today),
          ),
        )
        .orderBy(desc(subscriptions.periodEnd))
        .limit(1);
      return row?.end;
    },

    /** Références Stripe des paiements encore en attente d'une famille. */
    async pendingStripeRefs(familyId: string): Promise<string[]> {
      const rows = await db
        .select({ ref: subscriptions.providerRef })
        .from(subscriptions)
        .where(
          and(
            eq(subscriptions.familyId, familyId),
            eq(subscriptions.status, 'en-attente'),
            eq(subscriptions.provider, 'stripe'),
          ),
        );
      return rows.flatMap((r) => (r.ref ? [r.ref] : []));
    },

    async create(s: typeof subscriptions.$inferInsert): Promise<string> {
      const [row] = await db.insert(subscriptions).values(s).returning({ id: subscriptions.id });
      if (!row) throw new Error('paiement sans retour');
      return row.id;
    },

    async setProviderRef(id: string, providerRef: string): Promise<void> {
      await db.update(subscriptions).set({ providerRef }).where(eq(subscriptions.id, id));
    },

    /** Identifiant du paiement chez le prestataire (PaymentIntent), pour le remboursement. */
    async setPaymentRef(id: string, paymentRef: string): Promise<void> {
      await db.update(subscriptions).set({ paymentRef }).where(eq(subscriptions.id, id));
    },

    async findByPaymentRef(paymentRef: string) {
      const [row] = await db.select().from(subscriptions).where(eq(subscriptions.paymentRef, paymentRef));
      return row;
    },

    /** E-mail du compte parent de la famille (acheteur sur la facture), ou null (famille autonome). */
    async familyEmail(familyId: string): Promise<string | null> {
      const [row] = await db
        .select({ email: accounts.email })
        .from(accounts)
        .where(eq(accounts.familyId, familyId))
        .limit(1);
      return row?.email ?? null;
    },

    /**
     * Attribue le prochain numéro de facture de l’année (« FAC-2026-0001 »…) : compteur verrouillé
     * par la ligne (insert/update atomique), donc séquentiel même à deux paiements simultanés.
     */
    async allocateInvoiceNumber(year: string): Promise<string> {
      const [row] = await db
        .insert(invoiceCounters)
        .values({ year, seq: 1 })
        .onConflictDoUpdate({ target: invoiceCounters.year, set: { seq: sql`${invoiceCounters.seq} + 1` } })
        .returning({ seq: invoiceCounters.seq });
      return `FAC-${year}-${String(row?.seq ?? 1).padStart(4, '0')}`;
    },

    async setInvoiceNumber(id: string, invoiceNumber: string): Promise<void> {
      await db.update(subscriptions).set({ invoiceNumber }).where(eq(subscriptions.id, id));
    },

    /** Paiement verrouillé jusqu'à la fin de la transaction (deux notifications simultanées). */
    async findForUpdate(id: string) {
      const [row] = await db.select().from(subscriptions).where(eq(subscriptions.id, id)).for('update');
      return row;
    },

    async settle(id: string, status: 'payee' | 'echouee' | 'remboursee', at: Date): Promise<void> {
      await db
        .update(subscriptions)
        .set({
          status,
          paidAt: status === 'payee' ? at : undefined,
          refundedAt: status === 'remboursee' ? at : null,
        })
        .where(eq(subscriptions.id, id));
    },
  };
}
