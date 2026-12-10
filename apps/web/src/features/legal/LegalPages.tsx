import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { GamePanel } from '../../shared/ui/game/GamePanel.tsx';
import { EDITEUR, HEBERGEUR, LEGAL_PAGES, LEGAL_VERSION, REGISTRE, SOUS_TRAITANTS } from './legal.ts';

/**
 * Pages légales de la bêta, publiques (accessibles sans compte) : mentions légales, CGU de la bêta,
 * confidentialité (avec le registre des traitements) et consentement parental pour les moins de
 * 15 ans. Textes rédigés par la fabrique, à faire relire par un professionnel du droit avant la
 * bêta élargie. Renvoyées depuis « À propos », l'inscription et l'espace élève sans parent.
 */

/** En-tête commun : titre, retour vers « À propos », version affichée en bas de page. */
function LegalPage({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  const here = useLocation().pathname;
  return (
    <PageShell title={title} back="/a-propos">
      {children}
      <GamePanel title="Voir aussi" className="flex flex-col gap-2">
        <ul className="flex flex-col gap-2">
          {LEGAL_PAGES.filter((p) => p.to !== here).map((p) => (
            <li key={p.to}>
              <Link to={p.to} className="font-bold underline">
                {p.label}
              </Link>
            </li>
          ))}
        </ul>
      </GamePanel>
      <p className="text-muted text-center text-sm">Épicadémie — {LEGAL_VERSION}</p>
    </PageShell>
  );
}

/** Mentions légales : éditeur, hébergeur, propriété intellectuelle, signalement (LCEN art. 6-I-5°). */
export function MentionsLegalesPage() {
  return (
    <LegalPage title="Mentions légales">
      <GamePanel title="Éditeur du service" className="flex flex-col gap-2">
        <p>
          <strong>Épicadémie</strong> est édité par <strong>{EDITEUR.nom}</strong>.
        </p>
        <p className="text-muted text-sm">{EDITEUR.formeJuridique}.</p>
        <p className="text-muted text-sm">Contact : {EDITEUR.contact}.</p>
        <p className="text-muted text-sm">Directeur de la publication : le représentant légal de l’éditeur.</p>
      </GamePanel>
      <GamePanel title="Hébergeur" className="flex flex-col gap-2">
        <p>
          Le service est hébergé par <strong>{HEBERGEUR.nom}</strong>, {HEBERGEUR.adresse}. Les données sont hébergées
          en France (Union européenne) : aucun transfert hors UE n’est nécessaire pour le fonctionnement du service.
        </p>
      </GamePanel>
      <GamePanel title="Propriété intellectuelle" className="flex flex-col gap-2">
        <p>
          Le nom Épicadémie, les personnages (dont Questy), les textes, les visuels et le code du jeu sont la propriété
          de l’éditeur : tous droits réservés. Les sons, polices et illustrations réutilisés sont crédités avec leur
          licence dans la page « À propos ».
        </p>
      </GamePanel>
      <GamePanel title="Signaler un contenu" className="flex flex-col gap-2">
        <p>
          Un contenu du jeu vous paraît illicite ou dangereux ? Utilisez le bouton « Signaler » dans le jeu (il arrive
          directement à l’équipe) ou écrivez à l’adresse de contact de l’éditeur, en indiquant où se trouve le contenu
          (matière, chapitre, question). Conformément à l’article 6-I-5° de la loi n° 2004-575 du 21 juin 2004 (LCEN),
          l’hébergeur retire promptement tout contenu manifestement illicite qui lui est signalé.
        </p>
      </GamePanel>
    </LegalPage>
  );
}

/** CGU de la bêta : accès gratuit sur invitation, comptes, loyauté, disponibilité, paiement test. */
export function CguBetaPage() {
  return (
    <LegalPage title="CGU de la bêta">
      <GamePanel title="Objet" className="flex flex-col gap-2">
        <p>
          Les présentes conditions générales d’utilisation (CGU) règlent l’accès à la <strong>bêta privée</strong>{' '}
          d’Épicadémie : un service expérimental, gratuit et réservé aux familles invitées. En créant un compte ou en
          jouant, vous acceptez ces CGU et la{' '}
          <Link to="/legal/confidentialite" className="font-bold underline">
            politique de confidentialité
          </Link>
          .
        </p>
      </GamePanel>
      <GamePanel title="Les comptes" className="flex flex-col gap-2">
        <p>
          Un <strong>parent</strong> crée le compte de la famille (e-mail + mot de passe) et y ajoute le profil de
          chaque enfant. Un <strong>élève de 15 ans et plus</strong> peut créer son propre compte. Un{' '}
          <strong>élève de moins de 15 ans</strong> joue avec un compte sans aucune donnée personnelle ; le consentement
          d’un parent intervient quand celui-ci rattache le compte (voir{' '}
          <Link to="/legal/consentement-parental" className="font-bold underline">
            consentement parental
          </Link>
          ). Un compte par famille, des informations exactes, et chaque code (récupération, invitation) reste secret.
        </p>
      </GamePanel>
      <GamePanel title="Utilisation loyale" className="flex flex-col gap-2">
        <p>
          Pas d’attaque contre le service, pas de création de comptes automatisés, pas de tentative pour deviner les
          codes d’invitation, pas de contournement des limites (les tentatives sont bloquées temporairement). Les
          réponses sont calculées par le serveur : toute triche fait perdre les gains de la partie.
        </p>
      </GamePanel>
      <GamePanel title="Disponibilité et contenu" className="flex flex-col gap-2">
        <p>
          Une bêta peut tomber en panne, changer ou être arrêtée, sans préavis ni dédommagement. Le contenu pédagogique
          est sourcé sur des textes officiels (programmes de l’Éducation nationale) et vérifié par des tests, mais une
          relecture complète est encore en cours pendant la bêta : signalez toute erreur avec le bouton « Signaler ».
        </p>
      </GamePanel>
      <GamePanel title="Paiement" className="flex flex-col gap-2">
        <p>
          Pendant la bêta, le paiement passe par <strong>Stripe en mode test</strong> : aucun paiement réel n’est
          prélevé et aucune donnée bancaire n’est conservée par nos soins. L’abonnement payant n’ouvre qu’avec la
          version définitive.
        </p>
      </GamePanel>
      <GamePanel title="Vos données" className="flex flex-col gap-2">
        <p>
          Nous appliquons la minimisation : voir la{' '}
          <Link to="/legal/confidentialite" className="font-bold underline">
            politique de confidentialité et le registre des traitements
          </Link>
          . Vous pouvez exporter vos données (JSON) puis supprimer le compte à tout moment depuis l’Espace parent : la
          suppression efface tout en cascade.
        </p>
      </GamePanel>
      <GamePanel title="Évolution et résiliation" className="flex flex-col gap-2">
        <p>
          Ces CGU peuvent évoluer pendant la bêta ; la version en ligne à l’adresse de cette page fait foi, avec sa
          date. Vous pouvez résilier à tout moment en supprimant le compte. Le service peut aussi suspendre un compte
          qui enfreint ces CGU.
        </p>
      </GamePanel>
      <GamePanel title="Droit applicable" className="flex flex-col gap-2">
        <p>
          Les présentes CGU sont soumises au <strong>droit français</strong>. Pour les données personnelles, vous pouvez
          aussi saisir la CNIL (voir la page Confidentialité). En cas de litige, les tribunaux compétents sont ceux du
          ressort du domicile de l’éditeur.
        </p>
      </GamePanel>
    </LegalPage>
  );
}

/**
 * Confidentialité : minimisation, registre des traitements (données, finalités, bases légales, durées),
 * cookies, sous-traitants, sécurité, droits (RGPD art. 15-22) et réclamation CNIL (art. 77).
 */
export function ConfidentialitePage() {
  return (
    <LegalPage title="Confidentialité et données personnelles">
      <GamePanel title="Notre principe : la minimisation" className="flex flex-col gap-2">
        <p>
          Nous ne collectons que ce qui sert au jeu.{' '}
          <strong>Aucun nom réel, aucune adresse, aucun numéro de téléphone</strong> n’est demandé aux enfants ; pas de
          publicité, pas de revente de données, aucun suivi d’enfant. Les données des familles sont isolées les unes des
          autres : personne d’autre famille ne peut y accéder. Rien n’est envoyé à des tiers en dehors des
          sous-traitants listés ci-dessous.
        </p>
        <p>
          Un enfant de <strong>moins de 15 ans</strong> joue sans aucune donnée personnelle (voir{' '}
          <Link to="/legal/consentement-parental" className="font-bold underline">
            consentement parental
          </Link>
          ). L’âge demandé à l’inscription oriente le parcours et <strong>n’est jamais stocké</strong>.
        </p>
      </GamePanel>
      <GamePanel title="Registre des traitements" className="flex flex-col gap-2">
        <p className="text-muted text-sm">
          Conformément au RGPD (art. 13 et 30), voici chaque traitement : quelles données, pourquoi (finalité), sur
          quelle base légale (art. 6), et combien de temps elles sont gardées.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="text-muted text-left">Registre des traitements d’Épicadémie (bêta)</caption>
            <thead>
              <tr>
                {['Traitement', 'Données', 'Finalité', 'Base légale', 'Durée'].map((h) => (
                  <th key={h} scope="col" className="border-outline border-b-2 p-2 text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {REGISTRE.map((t) => (
                <tr key={t.titre} className="align-top">
                  <th scope="row" className="p-2 text-left">
                    {t.titre}
                  </th>
                  <td className="p-2">{t.donnees}</td>
                  <td className="p-2">{t.finalite}</td>
                  <td className="p-2">{t.baseLegale}</td>
                  <td className="p-2">{t.duree}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GamePanel>
      <GamePanel title="Cookies et traceurs" className="flex flex-col gap-2">
        <p>
          <strong>Un seul cookie</strong>, technique : celui de votre session (un jeton aléatoire ; seule son empreinte
          est gardée chez nous, une fuite de la base ne permettrait pas de se connecter). Aucun cookie tiers, aucun
          traceur publicitaire, aucune empreinte d’appareil. Les statistiques d’usage ne lisent que la catégorie
          grossière de l’appareil, jamais l’en-tête brut.
        </p>
      </GamePanel>
      <GamePanel title="Sous-traitants et transferts hors UE" className="flex flex-col gap-2">
        <ul className="flex flex-col gap-2">
          {SOUS_TRAITANTS.map((s) => (
            <li key={s.nom}>
              <strong>{s.nom}</strong> : {s.role}.
            </li>
          ))}
        </ul>
        <p className="text-muted text-sm">
          L’hébergement est en France. Lorsqu’un sous-traitant (Stripe, Google) peut traiter des données hors de l’UE,
          des garanties appropriées sont exigées (clauses contractuelles types, art. 46 RGPD).
        </p>
      </GamePanel>
      <GamePanel title="Sécurité" className="flex flex-col gap-2">
        <p>
          Connexion chiffrée (HTTPS), mots de passe hachés (scrypt salé, jamais en clair), codes et jetons stockés
          uniquement sous forme d’empreinte (SHA-256), isolation stricte par famille, limites de débit contre les abus,
          en-têtes de sécurité du navigateur (CSP). Voir la documentation interne « Sécurité ».
        </p>
      </GamePanel>
      <GamePanel title="Vos droits (RGPD art. 15 à 22)" className="flex flex-col gap-2">
        <p>
          Vous pouvez demander <strong>l’accès</strong>, la <strong>rectification</strong>,{' '}
          <strong>l’effacement</strong>, la <strong>limitation</strong>, l’<strong>opposition</strong> et la{' '}
          <strong>portabilité</strong> de vos données. Concrètement, depuis l’Espace parent : exporter toutes les
          données de la famille (JSON), vous opposer aux statistiques d’usage (Réglages), supprimer un profil ou tout le
          compte (les données partent en cascade). Sinon, écrivez à l’adresse de contact de l’éditeur (voir{' '}
          <Link to="/legal/mentions" className="font-bold underline">
            mentions légales
          </Link>
          ). Nous répondons dans un mois. Vous pouvez aussi saisir la <strong>CNIL</strong> (art. 77 RGPD) si vous
          estimez vos droits non respectés.
        </p>
      </GamePanel>
    </LegalPage>
  );
}

/**
 * Consentement parental : moins de 15 ans (RGPD art. 8 ; la France fixe l’âge à 15 ans), mécanisme de
 * minimisation + rattachement par un parent via un code d'invitation, révocation à tout moment.
 */
export function ConsentementParentalPage() {
  return (
    <LegalPage title="Consentement parental (moins de 15 ans)">
      <GamePanel title="La règle" className="flex flex-col gap-2">
        <p>
          Le RGPD (article 8) exige le <strong>consentement d’un parent</strong> pour traiter les données d’un enfant
          qui utilise un service en ligne ; chaque pays fixe l’âge entre 13 et 16 ans, et{' '}
          <strong>la France l’a fixé à 15 ans</strong> (loi n° 2018-493 du 20 juin 2018, qui modifie la loi Informatique
          et Libertés du 6 janvier 1978).
        </p>
      </GamePanel>
      <GamePanel title="Notre choix : ne rien collecter plutôt que demander" className="flex flex-col gap-2">
        <p>
          Plutôt que de collecter les données d’un enfant puis de les faire valider, Épicadémie ne collecte{' '}
          <strong>aucune donnée personnelle avant 15 ans</strong> : pas de nom, pas d’e-mail, pas de date de naissance
          (l’âge saisi à l’inscription sert à choisir le parcours et n’est jamais conservé). Le compte contient
          seulement un <strong>pseudo, un avatar et une classe</strong>, plus la progression de jeu. Les codes de
          récupération et d’invitation ne sont stockés que sous forme d’empreinte : personne ne peut les relire.
        </p>
      </GamePanel>
      <GamePanel title="Où intervient le parent" className="flex flex-col gap-2">
        <p>
          Tant qu’aucun parent n’est rattaché, le compte de l’élève reste limité :{' '}
          <strong>contenu gratuit jouable, mais ni paiement, ni Espace parent, ni création de profil</strong> (« Demande
          à un parent »). Le <strong>consentement du parent</strong> est donné au moment du{' '}
          <strong>rattachement</strong> : l’élève affiche un code d’invitation (valable 24 heures, à usage unique) et le
          parent le saisit dans son Espace parent. Le profil rejoint alors la famille du parent, avec toute sa
          progression.
        </p>
        <p>
          À <strong>15 ans et plus</strong>, l’élève crée lui-même son compte complet (e-mail + mot de passe) : son
          propre consentement suffit.
        </p>
      </GamePanel>
      <GamePanel title="Révoquer à tout moment" className="flex flex-col gap-2">
        <p>
          Le parent peut supprimer le compte de la famille ou d’un profil à tout moment depuis l’Espace parent : toutes
          les données partent en cascade, sans laisser de trace. L’élève peut aussi demander à un parent de supprimer
          son profil. Voir les{' '}
          <Link to="/legal/confidentialite" className="font-bold underline">
            droits sur les données
          </Link>
          .
        </p>
      </GamePanel>
    </LegalPage>
  );
}
