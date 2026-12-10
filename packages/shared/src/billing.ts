import { z } from 'zod';

/**
 * Abonnement familial (docs/adr/0020-abonnement.md) : paiement unique par année scolaire, sans
 * renouvellement automatique ; droits d'accès séparés du moteur de jeu.
 */

export const SUBSCRIPTION_STATUSES = ['en-attente', 'payee', 'echouee', 'remboursee'] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  'en-attente': 'Paiement en attente',
  payee: 'Payé',
  echouee: 'Paiement refusé',
  remboursee: 'Remboursé',
};

/** Offres (une seule pour l'instant ; le champ permet d'en ajouter sans migration). */
export const OFFERS = ['famille-annee'] as const;
export type Offer = (typeof OFFERS)[number];
export const OFFER_LABELS: Record<Offer, string> = { 'famille-annee': 'Famille, année scolaire' };

/** Prestataire d'un paiement enregistré (le simulateur sert au développement et aux tests). */
export const PAYMENT_PROVIDERS = ['simulateur', 'stripe'] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];
export const PAYMENT_PROVIDER_LABELS: Record<PaymentProvider, string> = {
  simulateur: 'simulateur de paiement',
  stripe: 'Stripe',
};

/** Taux de TVA en points de base (2000 = 20 %, taux normal français des services numériques). */
export const DEFAULT_VAT_RATE_BPS = 2000;

/** Fenêtre de remboursement d’un paiement (droit de rétractation / geste commercial), en jours. */
export const DEFAULT_REFUND_WINDOW_DAYS = 14;

/** Version des CGV de vente affichées publiquement (page /cgv, endpoint /legal). */
export const CGV_VERSION = '1.0';
export const CGV_UPDATED_AT = '2026-12-10';

/**
 * Décompose un montant TTC en HT et TVA (arrondi au centime le plus proche, TVA = différence,
 * donc HT + TVA = TTC exactement).
 */
export function splitVat(
  grossCents: number,
  vatRateBps: number,
): {
  netCents: number;
  vatCents: number;
  grossCents: number;
} {
  const netCents = Math.round((grossCents * 10_000) / (10_000 + vatRateBps));
  return { netCents, vatCents: grossCents - netCents, grossCents };
}

/**
 * Fin de l'accès payé : la première fin d'année scolaire (`schoolYearEnd`, MM-JJ) tombant au
 * moins `minDays` jours après le paiement. Payer en juillet donne donc l'année suivante entière.
 */
export function premiumEndFor(paidOn: string, schoolYearEnd: string, minDays: number): string {
  const paid = Date.parse(`${paidOn}T00:00:00Z`);
  for (let year = Number(paidOn.slice(0, 4)); ; year++) {
    const end = `${year}-${schoolYearEnd}`;
    if ((Date.parse(`${end}T00:00:00Z`) - paid) / 86_400_000 >= minDays) return end;
  }
}

export const SubscriptionSchema = z.object({
  id: z.uuid(),
  offer: z.enum(OFFERS),
  status: z.enum(SUBSCRIPTION_STATUSES),
  amountCents: z.number().int().nonnegative(),
  currency: z.string(),
  /** Fin de l'accès payé (AAAA-MM-JJ). */
  periodEnd: z.string(),
  createdAt: z.string(),
  paidAt: z.string().nullable(),
  /** Numéro de facture attribué à la clôture du paiement (« FAC-AAAA-NNNN »), ou null. */
  invoiceNumber: z.string().nullable(),
  refundedAt: z.string().nullable(),
});
export type Subscription = z.infer<typeof SubscriptionSchema>;

export const BillingSchema = z.object({
  /** Accès complet aujourd'hui. */
  premium: z.boolean(),
  /** Fin de l'accès payé en cours (ou du dernier, expiré), ou null. */
  until: z.string().nullable(),
  /** Prix TTC de l’offre, en centimes. */
  priceCents: z.number().int().positive(),
  currency: z.string(),
  /** Taux de TVA appliqué au prix, en points de base (2000 = 20 %). */
  vatRateBps: z.number().int().nonnegative(),
  /** Fenêtre de remboursement après un paiement, en jours. */
  refundWindowDays: z.number().int().min(0),
  /** Fin de l'accès si l'on payait aujourd'hui. */
  wouldEnd: z.string(),
  /** Le paiement en ligne est-il ouvert (prestataire configuré) ? */
  available: z.boolean(),
  /** Simulateur de paiement (développement et tests uniquement). */
  simulated: z.boolean(),
  history: z.array(SubscriptionSchema),
});
export type Billing = z.infer<typeof BillingSchema>;

/** Facture d’un paiement (vente de contenu numérique : TVA, mentions de l’éditeur). */
export const InvoiceSchema = z.object({
  /** « FAC-AAAA-NNNN », unique et séquentiel par année de paiement. */
  number: z.string(),
  /** Date du paiement (AAAA-MM-JJ). */
  date: z.string(),
  offer: z.enum(OFFERS),
  periodEnd: z.string(),
  currency: z.string(),
  /** Montant TTC payé, en centimes. */
  amountCents: z.number().int().positive(),
  vatRateBps: z.number().int().nonnegative(),
  /** Montant hors taxes, en centimes. */
  netCents: z.number().int().nonnegative(),
  /** TVA, en centimes (netCents + vatCents = amountCents). */
  vatCents: z.number().int().nonnegative(),
  provider: z.enum(PAYMENT_PROVIDERS),
  sellerName: z.string(),
  sellerAddress: z.string().nullable(),
  sellerSiret: z.string().nullable(),
  /** Numéro de TVA intracommunautaire de l’éditeur, s’il est assujetti. */
  sellerVatNumber: z.string().nullable(),
  /** E-mail du compte parent acheteur (null pour une famille autonome, sans e-mail). */
  buyerEmail: z.string().nullable(),
});
export type Invoice = z.infer<typeof InvoiceSchema>;

/** Mentions légales publiques (page /cgv) : éditeur, CGV, contact du support. */
export const LegalSchema = z.object({
  sellerName: z.string(),
  sellerAddress: z.string().nullable(),
  sellerSiret: z.string().nullable(),
  sellerVatNumber: z.string().nullable(),
  supportEmail: z.string().nullable(),
  cgvVersion: z.string(),
  cgvUpdatedAt: z.string(),
});
export type Legal = z.infer<typeof LegalSchema>;

export const CheckoutSchema = z.object({ url: z.string() });
export const SimulatePaymentSchema = z.object({ outcome: z.enum(['succes', 'echec']) });
