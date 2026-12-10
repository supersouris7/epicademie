import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { GamePanel } from '../../shared/ui/game/GamePanel.tsx';
import { BlockSkeleton } from '../../shared/ui/Skeleton.tsx';
import { formatDay } from '../../shared/lib/dates.ts';
import { legalQuery } from '../../shared/api/queries.ts';

/**
 * Conditions générales de vente de l’abonnement (page publique /cgv) : éditeur, prix TTC avec
 * TVA, paiement unique, exécution immédiate du contenu numérique, remboursement dans la fenêtre
 * prévue et contact du support. Le texte est relu par la relecture juridique (#58) avant la mise
 * en vente réelle.
 */
export function Cgv() {
  const { data: legal, isPending } = useQuery(legalQuery());
  return (
    <PageShell title="Conditions générales de vente" back="/a-propos">
      {isPending && <BlockSkeleton />}
      {legal && (
        <>
          <p className="text-muted text-sm">
            Version {legal.cgvVersion} du {formatDay(legal.cgvUpdatedAt)}.
          </p>
          <GamePanel title="Éditeur" className="flex flex-col gap-1">
            <p>
              <strong>{legal.sellerName}</strong>
              {legal.sellerAddress && <>, {legal.sellerAddress}</>}
              {legal.sellerSiret && <>, SIRET {legal.sellerSiret}</>}
              {legal.sellerVatNumber && <>, TVA intracommunautaire {legal.sellerVatNumber}</>}
            </p>
            {legal.supportEmail && (
              <p>
                Contact :{' '}
                <a href={`mailto:${legal.supportEmail}`} className="underline">
                  {legal.supportEmail}
                </a>
              </p>
            )}
          </GamePanel>
          <GamePanel title="Objet" className="flex flex-col gap-2">
            <p>
              Les présentes conditions régissent la vente de l’abonnement familial Épicadémie : un paiement unique ouvre
              tous les chapitres, entraînements et combats de boss pour tous les profils de la famille, jusqu’à la fin
              de l’année scolaire (31 août par défaut). Le premier chapitre de chaque classe et de chaque matière reste
              gratuit sans abonnement. Aucun renouvellement automatique : pas de carte enregistrée, aucun prélèvement
              ultérieur.
            </p>
          </GamePanel>
          <GamePanel title="Prix et TVA" className="flex flex-col gap-2">
            <p>
              Le prix affiché est toutes taxes comprises (TTC), en euros, TVA au taux en vigueur incluse (20 % par
              défaut). La facture éditée après chaque paiement détaille le montant hors taxes, la TVA et le total TTC.
            </p>
          </GamePanel>
          <GamePanel title="Commande et paiement" className="flex flex-col gap-2">
            <p>
              La commande est passée par le parent depuis l’Espace parent, après saisie de son mot de passe. Le paiement
              est traité par notre prestataire de paiement (Stripe) sur sa page sécurisée ; nous ne voyons jamais les
              coordonnées bancaires. Un paiement réussi vaut acceptation des présentes conditions. Une facture est
              disponible dans l’historique des paiements.
            </p>
          </GamePanel>
          <GamePanel title="Exécution et droit de rétractation" className="flex flex-col gap-2">
            <p>
              L’abonnement est un contenu numérique fourni immédiatement après le paiement, avec l’accord exprès du
              parent et sa renonciation au droit de rétractation (article L. 221-28, 13° du code de la consommation),
              comme le prévoit la loi pour les contenus numériques exécutés avant la fin du délai de rétractation.
            </p>
          </GamePanel>
          <GamePanel title="Remboursement" className="flex flex-col gap-2">
            <p>
              Indépendamment de ce qui précède, tout paiement peut être remboursé intégralement, sur simple demande dans
              l’Espace parent, dans les 14 jours suivant le paiement. Passé ce délai, contacte-nous : nous étudions
              chaque demande (paiement en double, difficulté rencontrée…).
            </p>
          </GamePanel>
          <GamePanel title="Données personnelles" className="flex flex-col gap-2">
            <p>
              Les données des enfants sont minimisées et jamais envoyées à des tiers ; voir la rubrique « Données
              personnelles » de la page{' '}
              <Link to="/a-propos" className="underline">
                À propos
              </Link>
              .
            </p>
          </GamePanel>
          <GamePanel title="Droit applicable" className="flex flex-col gap-2">
            <p>Droit français. En cas de litige, les tribunaux français sont seuls compétents.</p>
          </GamePanel>
        </>
      )}
    </PageShell>
  );
}
