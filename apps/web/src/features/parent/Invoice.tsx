import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { OFFER_LABELS, PAYMENT_PROVIDER_LABELS } from '@epicademie/shared';
import { BlockSkeleton } from '../../shared/ui/Skeleton.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { ParentPage } from './ParentShell.tsx';
import { formatDay, formatPrice, invoiceQuery } from './billing.ts';

/**
 * Facture d’un paiement de la famille (réservée au parent) : éditeur légal, acheteur, montant
 * hors taxes, TVA et TTC. Imprimable (bouton « Imprimer » → PDF via le navigateur).
 */
export function InvoicePage() {
  const { id } = useParams<{ id: string }>();
  const { data: invoice, isPending } = useQuery(invoiceQuery(id ?? ''));
  return (
    <ParentPage title="Facture" back={{ to: '/parent/abonnement', label: 'Abonnement' }}>
      {isPending && <BlockSkeleton />}
      {invoice && (
        <section className="cartoon bg-surface flex flex-col gap-3 p-4 text-sm">
          <h2 className="font-display text-2xl tracking-wide">Facture {invoice.number}</h2>
          <dl className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            <div>
              <dt className="font-bold">Éditeur</dt>
              <dd>
                {invoice.sellerName}
                {invoice.sellerAddress && <>, {invoice.sellerAddress}</>}
                {invoice.sellerSiret && <>, SIRET {invoice.sellerSiret}</>}
                {invoice.sellerVatNumber && <>, TVA intracommunautaire {invoice.sellerVatNumber}</>}
              </dd>
            </div>
            <div>
              <dt className="font-bold">Acheteur</dt>
              <dd>{invoice.buyerEmail ?? 'Famille Épicadémie'}</dd>
            </div>
            <div>
              <dt className="font-bold">Date</dt>
              <dd>{formatDay(invoice.date)}</dd>
            </div>
            <div>
              <dt className="font-bold">Objet</dt>
              <dd>
                {OFFER_LABELS[invoice.offer]} — accès jusqu’au {formatDay(invoice.periodEnd)} (
                {PAYMENT_PROVIDER_LABELS[invoice.provider]})
              </dd>
            </div>
          </dl>
          <table className="w-full border-collapse text-left">
            <tbody>
              <tr>
                <th className="border-b border-black/10 py-1 pr-2">Montant hors taxes</th>
                <td className="border-b border-black/10 py-1 text-right">
                  {formatPrice(invoice.netCents, invoice.currency)}
                </td>
              </tr>
              <tr>
                <th className="border-b border-black/10 py-1 pr-2">TVA ({invoice.vatRateBps / 100} %)</th>
                <td className="border-b border-black/10 py-1 text-right">
                  {formatPrice(invoice.vatCents, invoice.currency)}
                </td>
              </tr>
              <tr>
                <th className="py-1 pr-2">Total TTC payé</th>
                <td className="py-1 text-right font-bold">{formatPrice(invoice.amountCents, invoice.currency)}</td>
              </tr>
            </tbody>
          </table>
          <div>
            <GameButton onClick={() => window.print()}>Imprimer la facture</GameButton>
          </div>
        </section>
      )}
    </ParentPage>
  );
}
