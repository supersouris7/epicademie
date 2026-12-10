/**
 * Contenus des pages légales de la bêta (mentions, CGU, confidentialité, consentement parental),
 * rédigés par la fabrique et à faire relire par un professionnel du droit avant la bêta élargie.
 * Les faits juridiques cités viennent des textes officiels : règlement (UE) 2016/679 (RGPD),
 * loi n° 78-17 du 6 janvier 1978 modifiée (âge de 15 ans fixé par la loi n° 2018-493 du 20 juin 2018),
 * loi n° 2004-575 du 21 juin 2004 (LCEN, art. 6-I-5°).
 */

/** Version affichée en pied de chaque page légale. */
export const LEGAL_VERSION = 'Bêta privée — 10 décembre 2026';

/** Les quatre pages légales, pour les liens de navigation (« À propos », pieds de page). */
export const LEGAL_PAGES = [
  { to: '/legal/cgu', label: 'CGU de la bêta' },
  { to: '/legal/confidentialite', label: 'Confidentialité et données personnelles' },
  { to: '/legal/consentement-parental', label: 'Consentement parental (moins de 15 ans)' },
  { to: '/legal/mentions', label: 'Mentions légales' },
] as const;

/**
 * Éditeur du service. La structure juridique (forme, SIRET, adresse, e-mail de contact) est en cours
 * de constitution côté client : ces champs sont à compléter avant toute publication.
 */
export const EDITEUR = {
  nom: 'Academy Fighters',
  formeJuridique: 'Forme juridique, SIRET et adresse postale : à compléter avant publication',
  contact: 'Adresse e-mail de contact (données personnelles, signalements) : à compléter avant publication',
} as const;

/** Hébergeur : données hébergées en France (UE). */
export const HEBERGEUR = {
  nom: 'OVH SAS',
  adresse: '2 rue Kellermann, 59100 Roubaix, France',
} as const;

/** Une ligne du registre des traitements (affiché dans la page Confidentialité). */
export interface Traitement {
  readonly titre: string;
  readonly donnees: string;
  readonly finalite: string;
  readonly baseLegale: string;
  readonly duree: string;
}

/**
 * Registre des traitements (RGPD art. 30, version simplifiée pour les personnes concernées) :
 * chaque ligne décrit ce qui est réellement stocké (voir `apps/server/src/db/schema.ts`).
 */
export const REGISTRE: readonly Traitement[] = [
  {
    titre: 'Compte parent',
    donnees:
      'E-mail (stocké en minuscules), empreinte du mot de passe (scrypt, jamais le mot de passe), empreinte du code PIN parent',
    finalite: 'Connexion et sécurisation du compte familial',
    baseLegale: 'Exécution du contrat (art. 6.1 b RGPD)',
    duree: 'Durée du compte ; une inscription jamais validée par e-mail est supprimée après 7 jours',
  },
  {
    titre: 'Connexion « Continuer avec Google »',
    donnees: 'Identifiant stable du compte Google et e-mail vérifié par Google',
    finalite: 'Connexion alternative au compte familial',
    baseLegale: 'Exécution du contrat (art. 6.1 b RGPD)',
    duree: 'Durée du compte',
  },
  {
    titre: 'Sessions des appareils',
    donnees:
      'Un seul cookie technique de session (jeton aléatoire de 256 bits) ; seule son empreinte SHA-256 est en base',
    finalite: "Garder l'appareil connecté",
    baseLegale: 'Exécution du contrat (art. 6.1 b RGPD)',
    duree: '30 jours, renouvelée à chaque utilisation',
  },
  {
    titre: 'Profils des joueurs',
    donnees:
      'Pseudo, avatar, classe, genre et date de naissance (facultatifs), progression (parties, médailles, inventaire), code ami',
    finalite: 'Le jeu et le suivi par le parent',
    baseLegale: 'Exécution du contrat ; pour un enfant de moins de 15 ans, consentement du parent (art. 8 RGPD)',
    duree: 'Durée du compte ; supprimé en cascade avec le profil ou la famille',
  },
  {
    titre: 'Élève de moins de 15 ans sans parent rattaché',
    donnees:
      "Aucune donnée personnelle (ni nom, ni e-mail, ni date de naissance : l'âge demandé à l'inscription n'est jamais stocké) ; seules les empreintes des codes de récupération et d'invitation",
    finalite:
      'Permettre à un enfant de jouer sans collecter de donnée personnelle, en attendant le rattachement par un parent',
    baseLegale: 'Consentement du parent donné au rattachement (art. 8 RGPD)',
    duree:
      "Jusqu'au rattachement (la famille autonome est alors supprimée) ; les codes valent 24 h et sont à usage unique",
  },
  {
    titre: "Statistiques d'usage",
    donnees:
      "Par partie : catégorie d'appareil (téléphone, tablette, ordinateur, télévision), système et « installé comme application » ; l'en-tête brut n'est ni stocké ni journalisé",
    finalite:
      'Améliorer le service, uniquement sous forme de totaux (masqués sous 5 parties ou 3 profils) ; jamais de publicité',
    baseLegale: 'Intérêt légitime (art. 6.1 f RGPD) ; le parent peut s’y opposer à tout moment',
    duree: "La catégorie d'appareil est effacée après 13 mois ; l'opposition efface aussi les catégories déjà notées",
  },
  {
    titre: 'Erreurs techniques du navigateur',
    donnees: 'Empreinte du message d’erreur normalisé, première ligne de pile, version ; agrégées avec un compteur',
    finalite: 'Corriger les bugs',
    baseLegale: 'Intérêt légitime (art. 6.1 f RGPD)',
    duree: 'Agrégées, jamais liées à une famille ni à un profil',
  },
  {
    titre: 'Signalements de contenu',
    donnees: 'La question ou le message signalé, sa catégorie et son statut de traitement',
    finalite: 'Traiter les abus et améliorer le contenu pédagogique',
    baseLegale: 'Intérêt légitime (art. 6.1 f RGPD)',
    duree: 'Supprimés avec le compte de la famille',
  },
  {
    titre: 'Paiement',
    donnees:
      'Aucune donnée bancaire chez nous : le paiement est traité par Stripe, en mode test pendant toute la bêta (aucun paiement réel)',
    finalite: 'Gérer l’abonnement quand il sera ouvert',
    baseLegale: 'Exécution du contrat (art. 6.1 b RGPD)',
    duree: 'Celle prévue par Stripe pour ses propres traitements',
  },
  {
    titre: 'E-mails transactionnels',
    donnees: 'Adresse e-mail de destination, envoyée au prestataire Brevo',
    finalite: "Valider l'adresse à l'inscription, renvoyer un lien de mot de passe oublié",
    baseLegale: 'Exécution du contrat (art. 6.1 b RGPD)',
    duree: 'Le temps de l’envoi ; aucun lien secret n’est renvoyé dans une réponse de l’API',
  },
];

/** Sous-traitants qui voient des données, et pourquoi. */
export const SOUS_TRAITANTS: readonly { readonly nom: string; readonly role: string }[] = [
  { nom: 'OVH (France)', role: 'Hébergement des données, en France (UE)' },
  { nom: 'Brevo', role: 'Envoi des e-mails transactionnels (validation, mot de passe oublié)' },
  { nom: 'Stripe', role: 'Paiement, en mode test pendant la bêta' },
  { nom: 'Google', role: 'Connexion « Continuer avec Google », si elle est activée' },
];
