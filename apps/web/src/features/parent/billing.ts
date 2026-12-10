import { useCallback } from 'react';
import { useQuery, queryOptions } from '@tanstack/react-query';
import { isFreeChapter } from '@epicademie/content';
import { api } from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';
import { PARENT_GC_MS } from '../../shared/api/queryClient.ts';

/** Abonnement de la famille (accès premium, prix, historique). */
export const billingKey = ['billing'] as const;
export const useBilling = () =>
  useQuery({
    queryKey: billingKey,
    queryFn: () => request(api.billing),
    gcTime: PARENT_GC_MS,
    meta: { parentOnly: true },
  });

/** Facture d’un paiement (montant HT, TVA, TTC). */
export const invoiceQuery = (id: string) =>
  queryOptions({
    queryKey: ['billing-invoice', id] as const,
    queryFn: () => request(api.billingInvoice, { params: { id } }),
    meta: { parentOnly: true },
  });

/**
 * Le chapitre est-il jouable ? Gratuit (1er chapitre de chaque classe) ou abonnement en cours.
 * Tant que l'état n'est pas chargé, rien n'est verrouillé : le serveur fait foi de toute façon.
 */
export function useChapterAccess(): (chapterId: string) => boolean {
  const { data } = useBilling();
  return useCallback((chapterId) => data === undefined || data.premium || isFreeChapter(chapterId), [data]);
}

/** « 24,99 € » */
export const formatPrice = (cents: number, currency: string) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);

export { formatDay } from '../../shared/lib/dates.ts';
