import { chapterOfAnySkill, getChapter, isFreeChapter } from '@epicademie/content';
import { premiumEndFor, REVIEW_CHAPTER, splitVat, type Billing, type Invoice } from '@epicademie/shared';
import type { Db } from '../../db/client.ts';
import type { Clock } from '../../core/clock.ts';
import type { BillingConfig, LegalConfig } from '../../config.ts';
import { AppError, conflict, notFound, premiumRequired } from '../../core/errors.ts';
import { billingRepo } from './billing.repo.ts';
import { stripeClient, type StripeEvent } from './stripe.ts';

/**
 * Abonnement familial (docs/adr/0020-abonnement.md, facturation et remboursement : 0072) : paiement
 * unique par année scolaire, sans renouvellement automatique. L'accès premium se déduit des
 * paiements réussis ; les progrès restent accessibles après expiration (seul le jeu sur les
 * chapitres payants s'arrête). Chaque paiement payé reçoit une facture (HT/TVA/TTC) et peut être
 * remboursé dans la fenêtre prévue (statut « remboursé » : l'accès premium est révoqué).
 */

export interface BillingDeps {
  readonly db: Db;
  readonly clock: Clock;
  readonly config: BillingConfig;
  /** Identité légale de l’éditeur (factures, CGV). */
  readonly legal: LegalConfig;
  /** Adresse publique du site (retours de paiement). */
  readonly appUrl: () => string;
  /** Appels HTTP vers le prestataire (remplaçable en test). */
  readonly fetcher?: typeof fetch;
  /** Paiement clos (métriques). */
  readonly onSettled?: (status: 'payee' | 'echouee' | 'remboursee') => void;
  /** Démarrage d’un paiement (entonnoir de conversion, métriques). */
  readonly onCheckout?: () => void;
  /** Chapitre payant refusé faute d’abonnement (entonnoir gratuit → payant, métriques). */
  readonly onPremiumBlock?: () => void;
}

const OFFER = 'famille-annee' as const;

export function createBillingService({
  db,
  clock,
  config,
  legal,
  appUrl,
  fetcher,
  onSettled,
  onCheckout,
  onPremiumBlock,
}: BillingDeps) {
  const repo = billingRepo(db);
  const today = () => clock.today();
  const wouldEnd = () => premiumEndFor(today(), config.schoolYearEnd, config.minDays);

  const status = async (familyId: string): Promise<Billing> => {
    const [history, active] = await Promise.all([repo.history(familyId), repo.activeUntil(familyId, today())]);
    const lastPaid = history
      .filter((h) => h.status === 'payee' || h.status === 'remboursee')
      .map((h) => h.periodEnd)
      .sort()
      .at(-1);
    return {
      premium: active !== undefined,
      until: active ?? lastPaid ?? null,
      priceCents: config.priceCents,
      currency: config.currency,
      vatRateBps: config.vatRateBps,
      refundWindowDays: config.refundWindowDays,
      wouldEnd: wouldEnd(),
      available: config.provider !== 'aucun',
      simulated: config.provider === 'simulateur',
      history: history.map((h) => ({
        id: h.id,
        offer: h.offer,
        status: h.status,
        amountCents: h.amountCents,
        currency: h.currency,
        periodEnd: h.periodEnd,
        createdAt: h.createdAt.toISOString(),
        paidAt: h.paidAt?.toISOString() ?? null,
        invoiceNumber: h.invoiceNumber,
        refundedAt: h.refundedAt?.toISOString() ?? null,
      })),
    };
  };

  /**
   * Clôt un paiement (une seule fois, quel que soit le nombre de notifications) : en attente →
   * payé/refusé, ou payé → remboursé. Un paiement payé reçoit son numéro de facture.
   */
  const settle = async (id: string, outcome: 'payee' | 'echouee' | 'remboursee') => {
    const changed = await db.transaction(async (tx) => {
      const r = billingRepo(tx);
      const sub = await r.findForUpdate(id);
      const expected = outcome === 'remboursee' ? 'payee' : 'en-attente';
      if (sub?.status !== expected) return false;
      await r.settle(id, outcome, clock.now());
      if (outcome === 'payee' && !sub.invoiceNumber) {
        const year = clock.now().toISOString().slice(0, 4);
        await r.setInvoiceNumber(id, await r.allocateInvoiceNumber(year));
      }
      return true;
    });
    if (changed) onSettled?.(outcome);
  };

  const isPremium = async (familyId: string) => (await repo.activeUntil(familyId, today())) !== undefined;

  return {
    status,
    isPremium,

    /**
     * Un chapitre payant demande l'abonnement (le 1er chapitre de chaque classe est gratuit).
     * Le pseudo-chapitre « revisions » (série de révision) mélange plusieurs chapitres : aucune
     * règle au niveau chapitre, le contrôle se fait notion par notion (requireSkill), à la
     * création de la série comme à chaque réponse.
     */
    async requireChapter(familyId: string, chapterId: string): Promise<void> {
      if (chapterId === REVIEW_CHAPTER) return;
      if (!getChapter(chapterId) || isFreeChapter(chapterId)) return;
      if (!(await isPremium(familyId))) {
        onPremiumBlock?.();
        throw premiumRequired();
      }
    },

    /** Même règle pour une notion (révisions, séances ciblées : plusieurs chapitres). */
    async requireSkill(familyId: string, skillId: string): Promise<void> {
      const chapter = chapterOfAnySkill(skillId);
      if (!chapter || isFreeChapter(chapter.id)) return;
      if (!(await isPremium(familyId))) {
        onPremiumBlock?.();
        throw premiumRequired();
      }
    },

    /** Commence le paiement de l'année scolaire ; renvoie la page de paiement. */
    async checkout(familyId: string): Promise<{ url: string }> {
      if (config.provider === 'aucun') {
        throw new AppError('UNAVAILABLE', 'Le paiement en ligne n’est pas encore ouvert.');
      }
      const end = wouldEnd();
      const active = await repo.activeUntil(familyId, today());
      if (active !== undefined && active >= end) throw conflict('L’abonnement couvre déjà cette année scolaire.');
      onCheckout?.();
      const id = await repo.create({
        familyId,
        offer: OFFER,
        amountCents: config.priceCents,
        currency: config.currency,
        periodEnd: end,
        provider: config.provider,
      });
      if (config.provider === 'simulateur') return { url: `/parent/abonnement/simulateur?paiement=${id}` };
      const stripe = stripeClient(config.stripeSecretKey ?? '', fetcher);
      const session = await stripe.createCheckout({
        subscriptionId: id,
        amountCents: config.priceCents,
        currency: config.currency,
        label: `Épicadémie — abonnement familial jusqu’au ${end}`,
        successUrl: `${appUrl()}/parent/abonnement?paiement=ok`,
        cancelUrl: `${appUrl()}/parent/abonnement?paiement=annule`,
      });
      await repo.setProviderRef(id, session.id);
      return { url: session.url };
    },

    /**
     * Avant l'effacement d'une famille : ferme les sessions de paiement Stripe encore ouvertes.
     * Le paiement est unique (aucun renouvellement à résilier). Une erreur du prestataire
     * interrompt la suppression : mieux vaut réessayer que laisser un paiement possible.
     */
    async cancelPending(familyId: string): Promise<void> {
      if (config.provider !== 'stripe') return;
      const stripe = stripeClient(config.stripeSecretKey ?? '', fetcher);
      for (const ref of await repo.pendingStripeRefs(familyId)) await stripe.expireCheckout(ref);
    },

    /** Simulateur (hors production) : le parent choisit l'issue du paiement. */
    async simulate(familyId: string, id: string, outcome: 'succes' | 'echec'): Promise<Billing> {
      if (config.provider !== 'simulateur') throw notFound('Simulateur indisponible');
      const sub = (await repo.history(familyId)).find((h) => h.id === id);
      if (!sub) throw notFound('Paiement introuvable');
      await settle(id, outcome === 'succes' ? 'payee' : 'echouee');
      return status(familyId);
    },

    /**
     * Facture d’un paiement de la famille (HT, TVA, TTC, éditeur légal). Réservée au parent ;
     * une facture d’une autre famille est introuvable.
     */
    async invoice(familyId: string, id: string): Promise<Invoice> {
      const sub = (await repo.history(familyId)).find((h) => h.id === id);
      if (!sub?.invoiceNumber || (sub.status !== 'payee' && sub.status !== 'remboursee'))
        throw notFound('Facture introuvable');
      const { netCents, vatCents } = splitVat(sub.amountCents, config.vatRateBps);
      return {
        number: sub.invoiceNumber,
        date: (sub.paidAt ?? sub.createdAt).toISOString().slice(0, 10),
        offer: sub.offer,
        periodEnd: sub.periodEnd,
        currency: sub.currency,
        amountCents: sub.amountCents,
        vatRateBps: config.vatRateBps,
        netCents,
        vatCents,
        provider: sub.provider,
        sellerName: legal.sellerName,
        sellerAddress: legal.sellerAddress,
        sellerSiret: legal.sellerSiret,
        sellerVatNumber: legal.sellerVatNumber,
        buyerEmail: await repo.familyEmail(familyId),
      };
    },

    /**
     * Rembourse un paiement payé, intégralement, dans la fenêtre prévue après le paiement
     * (droit de rétractation, PREMIUM_REFUND_WINDOW_DAYS). Le statut passe à « remboursé » :
     * l’accès premium est révoqué (seuls les paiements « payé » comptent), la facture reste
     * disponible. Idempotent : un paiement déjà remboursé est refusé (409), pas re-remboursé.
     */
    async refund(familyId: string, id: string): Promise<Billing> {
      const sub = (await repo.history(familyId)).find((h) => h.id === id);
      if (!sub) throw notFound('Paiement introuvable');
      if (sub.status === 'remboursee') throw conflict('Ce paiement est déjà remboursé.');
      if (sub.status !== 'payee' || !sub.paidAt) throw conflict('Seul un paiement payé peut être remboursé.');
      const days = (Date.parse(`${today()}T00:00:00Z`) - sub.paidAt.getTime()) / 86_400_000;
      if (days > config.refundWindowDays)
        throw new AppError(
          'FORBIDDEN',
          `Le délai de remboursement (${config.refundWindowDays} jours après le paiement) est dépassé. Écris-nous${legal.supportEmail ? ` : ${legal.supportEmail}` : ''}.`,
        );
      if (sub.provider === 'stripe') {
        if (!sub.paymentRef)
          throw new AppError('UNAVAILABLE', 'Remboursement indisponible pour ce paiement ; contacte le support.');
        const stripe = stripeClient(config.stripeSecretKey ?? '', fetcher);
        await stripe.createRefund(sub.paymentRef);
      }
      await settle(id, 'remboursee');
      return status(familyId);
    },

    /** Notification Stripe (déjà vérifiée) : paiement réussi ou échoué, remboursement ; idempotente. */
    async stripeEvent(event: StripeEvent): Promise<void> {
      const object = event.data.object;
      const metadata = object.metadata as Record<string, string> | undefined;
      const id = metadata?.subscription_id;
      if (event.type === 'checkout.session.completed' && object.payment_status === 'paid' && id) {
        const paymentIntent = typeof object.payment_intent === 'string' ? object.payment_intent : null;
        if (paymentIntent) await repo.setPaymentRef(id, paymentIntent);
        await settle(id, 'payee');
      }
      if (event.type === 'checkout.session.async_payment_succeeded' && id) await settle(id, 'payee');
      if ((event.type === 'checkout.session.async_payment_failed' || event.type === 'checkout.session.expired') && id) {
        await settle(id, 'echouee');
      }
      // Remboursement déclenché depuis le tableau de bord Stripe : on retrouve le paiement par son PaymentIntent.
      if (event.type === 'charge.refunded') {
        const paymentIntent = typeof object.payment_intent === 'string' ? object.payment_intent : null;
        const sub = paymentIntent ? await repo.findByPaymentRef(paymentIntent) : undefined;
        if (sub) await settle(sub.id, 'remboursee');
      }
    },
  };
}

export type BillingService = ReturnType<typeof createBillingService>;
