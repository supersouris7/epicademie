import { z } from 'zod';
import { OFFERS, PAYMENT_PROVIDERS, SUBSCRIPTION_STATUSES } from './billing.ts';
import { REPORT_STATUSES } from './pedagogy.ts';
import { SUBJECT_IDS } from './subjects.ts';

/**
 * Pilotage (administration) : statistiques agrégées, erreurs récentes, anomalies de
 * récompenses (docs/adr/0022-pilotage.md). Aucune donnée personnelle : pas de nom, pas
 * d'e-mail, pas de date de naissance ; les profils n'apparaissent que par identifiant.
 */

const count = z.number().int().nonnegative();

export const AdminStatsSchema = z.object({
  /** Jour du calcul (AAAA-MM-JJ) ; « récents » = 7 derniers jours. */
  day: z.string(),
  families: count,
  profiles: count,
  activeProfiles7d: count,
  finishedSeries7d: count,
  /** Premières réponses individuelles des 7 derniers jours. */
  answers7d: count,
  /** Part de réussite sans aide sur ces réponses (null : aucune réponse). */
  autonomousRate7d: z.number().min(0).max(1).nullable(),
  answersBySubject7d: z.array(z.object({ subject: z.enum(SUBJECT_IDS), answers: count })),
  bossWins: count,
  /** `null` pour un rôle sans accès aux finances (comme `payments`). */
  premiumFamilies: count.nullable(),
  payments: z.array(z.object({ status: z.enum(SUBSCRIPTION_STATUSES), count, amountCents: count })).nullable(),
  /** Signalements à traiter (nouveaux et en cours). */
  openReports: count,
  /** Nombre de signalements dans chaque état. */
  reportCounts: z.record(z.enum(REPORT_STATUSES), count),
});
export type AdminStats = z.infer<typeof AdminStatsSchema>;

export const ERROR_SOURCES = ['server', 'client', 'realtime', 'process'] as const;

/** Erreurs récentes regroupées par message (depuis le démarrage du serveur). */
export const AdminErrorSchema = z.object({
  source: z.enum(ERROR_SOURCES),
  message: z.string(),
  route: z.string().nullable(),
  count,
  firstAt: z.string(),
  lastAt: z.string(),
});
export type AdminError = z.infer<typeof AdminErrorSchema>;

export const ANOMALY_RULES = ['gain-de-serie', 'series-par-jour', 'reponses-eclair', 'solde-hors-norme'] as const;
export type AnomalyRule = (typeof ANOMALY_RULES)[number];

export const ANOMALY_LABELS: Record<AnomalyRule, string> = {
  'gain-de-serie': 'Gain de pièces impossible pour une série',
  'series-par-jour': 'Trop de séries en un jour',
  'reponses-eclair': 'Réponses trop rapides pour être lues',
  'solde-hors-norme': 'Solde hors norme',
};

export const AnomalySchema = z.object({
  rule: z.enum(ANOMALY_RULES),
  profileId: z.uuid(),
  /** Explication chiffrée (« 412 pièces en une série ; maximum attendu 150 »). */
  detail: z.string(),
  at: z.string().nullable(),
});
export type Anomaly = z.infer<typeof AnomalySchema>;

/**
 * Points faibles (statistiques anonymes) : notions les plus ratées sur les 90 derniers jours,
 * premières réponses individuelles (entraînement, défis, combats). Aucun nom d'enfant.
 */
export const WeakSkillStatSchema = z.object({
  skillId: z.string(),
  answers: z.number().int().nonnegative(),
  errors: z.number().int().nonnegative(),
  /** Nombre d'élèves différents qui l'ont travaillée. */
  players: z.number().int().nonnegative(),
});
export type WeakSkillStat = z.infer<typeof WeakSkillStatSchema>;

/**
 * Courbes du pilotage : comptes créés et abonnements actifs jour par jour (30 derniers jours,
 * du plus ancien au jour courant), répartition des abonnements actifs par formule. Comptes
 * agrégés seulement.
 */
export const TREND_DAYS = 30;
export const AdminTrendsSchema = z.object({
  /** Jour du calcul (AAAA-MM-JJ). */
  day: z.string(),
  accountsByDay: z.array(z.object({ day: z.string(), count })),
  /** Les quatre champs suivants sont `null` pour un rôle sans accès aux finances. */
  activeSubscriptionsByDay: z.array(z.object({ day: z.string(), count })).nullable(),
  activeByOffer: z.array(z.object({ offer: z.enum(OFFERS), count })).nullable(),
  /** Total encaissé en mode test (paiements « payés »), en centimes. */
  revenueCents: count.nullable(),
  /** Prestataires des paiements encaissés (vide : aucun paiement). */
  paymentProviders: z.array(z.enum(PAYMENT_PROVIDERS)).nullable(),
});
export type AdminTrends = z.infer<typeof AdminTrendsSchema>;

/**
 * Tableau de bord commercial (alimente KPI.md) : inscriptions, activation, rétention,
 * conversion, revenus et coûts. Agrégats uniquement : aucun nom, aucun e-mail. Les montants
 * (revenus, coûts, marge, familles payantes) sont `null` pour un rôle sans `finances:lire`.
 */
export const AdminBusinessSchema = z.object({
  /** Jour du calcul (AAAA-MM-JJ) ; « mois courant » = mois de ce jour. */
  day: z.string(),
  /** Inscriptions : comptes (familles) créés. */
  accountsTotal: count,
  accounts7d: count,
  accounts30d: count,
  /** Activation : première partie dans les 48 h suivant la création du compte. */
  activation: z.object({
    /** Comptes créés il y a au moins 48 h (cohorte mesurable aujourd'hui). */
    measured: count,
    activated: count,
    /** `null` : aucune cohorte mesurable. */
    rate: z.number().min(0).max(1).nullable(),
  }),
  /** Rétention à 7 jours : une partie entre le 2e et le 7e jour suivant la création. */
  retention: z.object({
    /** Comptes créés il y a au moins 7 jours. */
    measured: count,
    retained: count,
    /** `null` : aucune cohorte mesurable. */
    rate: z.number().min(0).max(1).nullable(),
  }),
  /** Conversion gratuit → payant : familles avec un abonnement actif. */
  conversion: z.object({
    families: count,
    /** `null` sans accès aux finances. */
    paying: count.nullable(),
    /** `null` sans accès aux finances, ou sans famille. */
    rate: z.number().min(0).max(1).nullable(),
  }),
  /** Encaissements (paiements « payés »), en centimes : total, mois courant, remboursés. `null` sans finances. */
  revenueCents: count.nullable(),
  revenueMonthCents: count.nullable(),
  refundedCents: count.nullable(),
  /** Coûts d'exploitation saisis (table `operating_costs`) : mois courant, total, par mois. `null` sans finances. */
  costsMonthCents: count.nullable(),
  costsTotalCents: count.nullable(),
  /** 12 derniers mois renseignés, du plus récent au plus ancien. */
  costsByMonth: z.array(z.object({ month: z.string(), amountCents: count })).nullable(),
  /** Marge depuis le début : encaissements − coûts saisis (négative si les coûts dépassent). `null` sans finances. */
  marginCents: z.number().int().nullable(),
});
export type AdminBusiness = z.infer<typeof AdminBusinessSchema>;

/** Mois comptable (AAAA-MM). */
export const COST_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Coût d'exploitation saisi à la main (hébergement, outils…) : aucune donnée personnelle. */
export const OperatingCostSchema = z.object({
  id: z.uuid(),
  /** Mois comptable (AAAA-MM). */
  month: z.string().regex(COST_MONTH),
  /** Poste de dépense (ex. « hébergement »). */
  label: z.string().trim().min(1).max(80),
  amountCents: z.number().int().positive(),
  currency: z.string().trim().length(3).default('EUR'),
  createdAt: z.string(),
});
export type OperatingCost = z.infer<typeof OperatingCostSchema>;

/** Saisie d'un coût : même poste et même mois = montant mis à jour (idempotent). */
export const OperatingCostInputSchema = z.object({
  month: z.string().regex(COST_MONTH),
  label: z.string().trim().min(1).max(80),
  amountCents: z.number().int().positive(),
  currency: z.string().trim().length(3).default('EUR'),
});
export type OperatingCostInput = z.infer<typeof OperatingCostInputSchema>;
