import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { association, associationNumerotee, notion, qcm, saisie } from './outils.ts';

// ——— Cybersécurité : données personnelles, traces numériques, identification, authentification ———

const PERSONNELLES: readonly string[] = [
  'ton nom de famille',
  'ton adresse électronique',
  'ton numéro de téléphone',
  'ta position GPS',
  'ton identifiant sur un jeu en ligne',
  'ton adresse postale',
];

const IMPERSONNELLES: readonly string[] = [
  'la météo de demain',
  'la date du prochain jour férié',
  'la hauteur de la tour Eiffel',
  'le titre d’un livre',
  'le prix d’une baguette',
  'la couleur du thème d’une application',
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const sorte = rng.int(0, 3);
  if (sorte === 2) {
    const bonne = 'la géolocalisation';
    return {
      prompt:
        'Une application affiche ta position sur une carte grâce au téléphone. Comment appelle-t-on ce repérage ?',
      ...qcm(rng, bonne, [
        { label: 'une sauvegarde', why: 'Une sauvegarde est une copie de données : elle ne repère aucune position.' },
        { label: 'un mot de passe', why: 'Un mot de passe prouve qui tu es : il ne repère aucune position.' },
      ]),
      hint: 'Ce mot commence comme « géographie » : il parle d’un lieu.',
      steps: [
        'Repère ce que fait l’application : elle trouve où se trouve le téléphone.',
        'Retiens ceci : repérer la position d’un appareil a un nom.',
        `Choisis **${bonne}**.`,
      ],
      targetSeconds: 25,
    };
  }
  if (sorte === 3) {
    const bonne = 'l’authentification';
    return {
      prompt:
        'Un élève tape son mot de passe pour confirmer que le compte est bien le sien. Comment appelle-t-on cette étape ?',
      ...qcm(rng, bonne, [
        {
          label: 'une sauvegarde',
          why: 'Une sauvegarde est une copie de données : elle ne confirme pas une identité.',
        },
        {
          label: 'la géolocalisation',
          why: 'La géolocalisation repère une position : elle ne confirme pas une identité.',
        },
      ]),
      hint: 'Il s’agit de prouver que c’est bien la bonne personne.',
      steps: [
        'Repère ce que fait le mot de passe : il prouve que le compte est bien celui de l’élève.',
        'Retiens ceci : prouver son identité a un nom.',
        `Choisis **${bonne}**.`,
      ],
      targetSeconds: 25,
    };
  }
  if (sorte === 0) {
    const bonne = rng.pick(PERSONNELLES);
    return {
      prompt:
        'Une donnée personnelle est une information qui se rapporte à une personne identifiable. Laquelle est une donnée personnelle ?',
      ...qcm(
        rng,
        bonne,
        rng
          .shuffle(IMPERSONNELLES)
          .slice(0, 2)
          .map((x) => ({ label: x, why: 'Cette information ne se rapporte à aucune personne en particulier.' })),
      ),
      hint: 'Cherche l’information qui permet de savoir de qui on parle.',
      steps: [
        'Lis chaque proposition et demande-toi : à qui se rapporte cette information ?',
        'Écarte celles qui ne désignent personne en particulier.',
        `Choisis **${bonne}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const bonne = 'un témoin de connexion';
  return {
    prompt:
      'Un site enregistre un petit fichier sur ton appareil pour retenir la langue que tu as choisie. Comment s’appelle ce fichier ?',
    ...qcm(rng, bonne, [
      {
        label: 'une sauvegarde',
        why: 'Une sauvegarde est une copie de tes données pour ne pas les perdre : le site n’en fait pas ici.',
      },
      { label: 'un mot de passe', why: 'Un mot de passe sert à prouver qui tu es : il ne retient pas ta langue.' },
    ]),
    hint: 'Ce petit fichier garde des informations sur ta visite, pour que le site te reconnaisse.',
    steps: [
      'Repère ce que fait le fichier : il est enregistré par le site et retient une information sur ta visite.',
      'Retiens ceci : en anglais on l’appelle « cookie ».',
      `Choisis **${bonne}**.`,
    ],
    targetSeconds: 25,
  };
};

interface Scene {
  readonly texte: string;
  readonly bonne: string;
}

const SCENES: readonly Scene[] = [
  { texte: 'Un élève tape son identifiant en haut de la page de connexion.', bonne: 'l’identification' },
  {
    texte: 'Pour ouvrir sa messagerie, un élève tape son mot de passe, qui confirme que le compte est bien le sien.',
    bonne: 'l’authentification',
  },
  { texte: 'Une application de météo affiche la ville où se trouve ton téléphone.', bonne: 'la géolocalisation' },
  {
    texte: 'Un site de vente garde dans un petit fichier le contenu du panier d’un visiteur.',
    bonne: 'un témoin de connexion',
  },
];

const MOTS_2 = ['l’identification', 'l’authentification', 'la géolocalisation', 'un témoin de connexion'];

const DEFINITIONS: readonly (readonly [string, string])[] = [
  ['l’identification', 'indiquer qui l’on est'],
  ['l’authentification', 'confirmer que l’identité annoncée est la bonne'],
  ['la géolocalisation', 'repérer la position d’un appareil'],
  ['un témoin de connexion', 'un petit fichier enregistré par un site sur ton appareil'],
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const s = rng.pick(SCENES);
    return {
      prompt: `${s.texte} De quoi s’agit-il ?`,
      ...qcm(
        rng,
        s.bonne,
        MOTS_2.filter((m) => m !== s.bonne).map((m) => ({
          label: m,
          why: `${m[0]?.toUpperCase()}${m.slice(1)} désigne : ${DEFINITIONS.find(([a]) => a === m)?.[1]}.`,
        })),
      ),
      hint: 'Pose-toi la question : l’élève dit qui il est, le prouve, est repéré ou laisse un fichier ?',
      steps: [
        'Repère l’action décrite dans la situation.',
        'Compare avec les quatre définitions : dire qui on est, le prouver, repérer une position, garder un petit fichier.',
        `Choisis **${s.bonne}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const trois = rng.shuffle(DEFINITIONS).slice(0, 3);
  return {
    prompt: `Associe chaque mot à ce qu’il désigne : ${trois.map(([a]) => a).join(', ')}.`,
    answer: association(rng, trois),
    hint: 'Distingue bien « dire qui l’on est » et « le prouver ».',
    steps: [
      'Lis les trois définitions une par une.',
      'Commence par celle que tu reconnais le mieux, puis écarte-la.',
      `Associe : ${trois.map(([a, b]) => `**${a}** → ${b}`).join(' ; ')}.`,
    ],
    targetSeconds: 50,
  };
};

interface Saisie {
  readonly texte: string;
  readonly mots: readonly string[];
  readonly erreurs: readonly (readonly [string, string])[];
  readonly reponse: string;
}

const SAISIES: readonly Saisie[] = [
  {
    texte:
      'Une application de course affiche sur une carte la position du téléphone d’un élève. Écris le nom de ce repérage.',
    mots: ['géolocalisation', 'la géolocalisation', 'geolocalisation'],
    erreurs: [
      ['authentification', 'L’authentification confirme une identité : ici, c’est une position qui est repérée.'],
    ],
    reponse: 'la géolocalisation',
  },
  {
    texte:
      'Un site garde dans un petit fichier, sur ton ordinateur, les articles de ton panier. Écris le nom de ce petit fichier.',
    mots: [
      'témoin de connexion',
      'un témoin de connexion',
      'témoin',
      'cookie',
      'un cookie',
      'cookies',
      'témoins de connexion',
    ],
    erreurs: [
      [
        'sauvegarde',
        'Une sauvegarde est une copie de tes données : ce petit fichier sert au site pour te reconnaître.',
      ],
    ],
    reponse: 'un témoin de connexion',
  },
  {
    texte:
      'Pour ouvrir sa session, un élève tape son mot de passe, qui prouve que le compte est bien le sien. Écris le nom de cette étape.',
    mots: ['authentification', 'l’authentification', "l'authentification"],
    erreurs: [
      [
        'identification',
        'L’identification consiste à dire qui l’on est (l’identifiant) ; le mot de passe, lui, le prouve.',
      ],
    ],
    reponse: 'l’authentification',
  },
  {
    texte: 'Pour se connecter, un élève tape d’abord son identifiant, qui dit qui il est. Écris le nom de cette étape.',
    mots: ['identification', 'l’identification', "l'identification"],
    erreurs: [
      [
        'authentification',
        'L’authentification prouve l’identité (par exemple avec un mot de passe) ; l’identifiant, lui, dit seulement qui on est.',
      ],
    ],
    reponse: 'l’identification',
  },
  {
    texte:
      'Une application de livraison repère où se trouve le téléphone d’un client pour guider le livreur. Écris le nom de ce repérage.',
    mots: ['géolocalisation', 'la géolocalisation', 'geolocalisation'],
    erreurs: [
      ['identification', 'L’identification dit qui l’on est : ici, c’est la position de l’appareil qui est repérée.'],
    ],
    reponse: 'la géolocalisation',
  },
  {
    texte:
      'Un site de lecture retient dans un petit fichier, sur ton appareil, la dernière page que tu as ouverte. Écris le nom de ce petit fichier.',
    mots: [
      'témoin de connexion',
      'un témoin de connexion',
      'témoin',
      'cookie',
      'un cookie',
      'cookies',
      'témoins de connexion',
    ],
    erreurs: [
      ['mot de passe', 'Un mot de passe prouve qui tu es : ce petit fichier sert au site pour retenir ta visite.'],
    ],
    reponse: 'un témoin de connexion',
  },
  {
    texte:
      'Un élève prouve qu’il est bien le propriétaire du compte en saisissant le code reçu sur son téléphone. Écris le nom de cette étape.',
    mots: ['authentification', 'l’authentification', "l'authentification"],
    erreurs: [['identification', 'L’identification dit qui l’on est ; le code reçu, lui, prouve que c’est bien vrai.']],
    reponse: 'l’authentification',
  },
  {
    texte:
      'Pour accéder à son espace, une élève indique son adresse électronique, qui dit à quel compte elle veut accéder. Écris le nom de cette étape.',
    mots: ['identification', 'l’identification', "l'identification"],
    erreurs: [
      [
        'authentification',
        'L’authentification prouve l’identité ; l’adresse électronique, elle, indique seulement qui l’on est.',
      ],
    ],
    reponse: 'l’identification',
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SAISIES);
  return {
    prompt: s.texte,
    ...saisie(s.mots, s.erreurs),
    hint: 'Cherche le mot du cours qui correspond à l’action décrite.',
    steps: [
      'Repère ce qui est fait dans la situation : dire qui l’on est, le prouver, repérer une position ou garder un petit fichier.',
      'Cherche le mot du cours qui décrit cette action.',
      `Écris **${s.reponse}**.`,
    ],
    targetSeconds: 45,
  };
};

interface Regle {
  readonly situation: string;
  readonly regle: string;
}

const REGLES: readonly Regle[] = [
  { situation: 'Un logiciel signale qu’une mise à jour est disponible', regle: 'installer la mise à jour' },
  { situation: 'Un travail important n’existe qu’en un seul exemplaire', regle: 'en faire une sauvegarde' },
  { situation: 'Quelqu’un d’autre connaît ton mot de passe', regle: 'changer ton mot de passe' },
  { situation: 'Un message inconnu te demande de cliquer vite sur un lien', regle: 'ne pas cliquer (hameçonnage)' },
  { situation: 'Une application sans rapport avec la carte demande ta position', regle: 'refuser la géolocalisation' },
  {
    situation: 'Un site demande ton accord pour enregistrer des témoins de connexion',
    regle: 'donner ou refuser ton consentement',
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const cinq = rng.shuffle(REGLES).slice(0, 5);
    return {
      prompt: 'Lis les situations du document, puis associe chacune à la bonne protection.',
      ...associationNumerotee(
        rng,
        'Situation',
        cinq.map((x) => [x.situation, x.regle] as const),
      ),
      hint: 'Pour chaque situation, demande-toi quel risque elle crée, puis quelle action le réduit.',
      steps: [
        'Lis la situation et repère le risque : perdre des données, se faire voler un compte ou être suivi.',
        'Cherche l’action qui supprime ce risque.',
        'Associe chaque situation à **l’action qui supprime son risque**.',
      ],
      targetSeconds: 80,
    };
  }
  const k = rng.int(1, 4);
  const items = rng.shuffle([...rng.shuffle(PERSONNELLES).slice(0, k), ...rng.shuffle(IMPERSONNELLES).slice(0, 5 - k)]);
  return {
    prompt: 'Lis la liste d’informations, puis écris combien sont des données personnelles.',
    figure: { kind: 'document', title: 'Informations', lines: items.map((x, i) => `Information ${i + 1} : ${x}.`) },
    answer: num(k),
    traps: traps(r(k), [
      [5 - k, 'Tu as compté les informations qui ne se rapportent à personne : ce sont les autres.'],
      [
        k + 1,
        'Une information sur le monde (météo, date, prix, hauteur) ne désigne aucune personne : elle n’est pas personnelle.',
      ],
      [
        k - 1,
        'Relis chaque ligne : une information qui désigne une personne (nom, contact, position, identifiant) est personnelle.',
      ],
    ]),
    hint: 'Pour chaque ligne, demande-toi : cette information se rapporte-t-elle à une personne ?',
    steps: [
      'Lis les informations une par une.',
      'Garde celles qui se rapportent à une personne : nom, contact, position, identifiant.',
      `Compte celles que tu as gardées : **${k}**.`,
    ],
    targetSeconds: 65,
  };
};

interface Alerte {
  readonly lignes: readonly string[];
  readonly bonne: string;
  readonly fausses: readonly { label: string; why: string }[];
}

const ALERTES: readonly Alerte[] = [
  {
    lignes: [
      'Une alerte de ta messagerie t’informe d’une connexion à ton compte depuis un appareil inconnu.',
      'Tu n’es pas l’auteur de cette connexion.',
    ],
    bonne: 'changer ton mot de passe depuis le site officiel',
    fausses: [
      {
        label: 'ne rien faire et attendre',
        why: 'Quelqu’un a peut-être ton mot de passe : tant qu’il n’est pas changé, il peut revenir.',
      },
      {
        label: 'répondre à l’alerte en envoyant ton mot de passe',
        why: 'Un mot de passe ne s’envoie jamais en réponse à un message.',
      },
      {
        label: 'ouvrir le lien de l’alerte pour te connecter',
        why: 'Un lien reçu dans un message peut mener à une fausse page : va sur le site officiel.',
      },
    ],
  },
  {
    lignes: [
      'Une application de jeu de cartes demande l’accès à ta position en continu.',
      'Le jeu n’utilise aucune carte.',
    ],
    bonne: 'refuser l’accès à la position',
    fausses: [
      {
        label: 'accepter pour jouer plus vite',
        why: 'La position est une donnée personnelle : le jeu n’en a pas besoin pour fonctionner.',
      },
      {
        label: 'donner ton adresse postale en plus',
        why: 'Ce serait donner encore plus de données personnelles sans raison.',
      },
      {
        label: 'accepter, puis effacer ton compte',
        why: 'La position aurait déjà été enregistrée : il vaut mieux refuser dès le départ.',
      },
    ],
  },
  {
    lignes: [
      'Un site demande d’accepter tous ses témoins de connexion avant de lire un article.',
      'Un bouton permet de choisir ceux qu’on accepte.',
    ],
    bonne: 'choisir les témoins que tu acceptes',
    fausses: [
      {
        label: 'tout accepter sans lire',
        why: 'Un témoin de connexion ne peut être enregistré qu’avec ton consentement : tu as le droit de choisir.',
      },
      {
        label: 'changer le mot de passe de ton compte',
        why: 'Cela ne règle pas la question des témoins de connexion.',
      },
      {
        label: 'fermer ton ordinateur',
        why: 'Tu peux continuer à lire l’article en choisissant les témoins que tu acceptes.',
      },
    ],
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const a = rng.pick(ALERTES);
    return {
      prompt: 'Lis la situation, puis choisis la meilleure réaction pour protéger tes données.',
      figure: { kind: 'document', title: 'Situation', lines: a.lignes },
      ...qcm(rng, a.bonne, a.fausses),
      hint: 'Cherche l’action qui protège tes données sans donner d’informations de plus.',
      steps: [
        'Lis la situation : quelle donnée est en danger (compte, position, témoin de connexion) ?',
        'Écarte les réactions qui donnent plus d’informations ou qui laissent le risque en place.',
        `Choisis **${a.bonne}**.`,
      ],
      targetSeconds: 70,
    };
  }
  const k = rng.int(1, 4);
  const perso = rng
    .shuffle(['ton nom de famille', 'ton adresse électronique', 'ta position en continu', 'ton numéro de téléphone'])
    .slice(0, k);
  const autres = rng
    .shuffle(['la langue de l’application', 'la couleur du thème', 'le son des notifications', 'la taille du texte'])
    .slice(0, 4 - k);
  const demandes = rng.shuffle([...perso, ...autres]);
  return {
    prompt:
      'Un élève s’inscrit à une application. Lis les demandes de la page d’inscription, puis écris combien portent sur des données personnelles.',
    figure: {
      kind: 'document',
      title: 'Page d’inscription',
      lines: demandes.map((d, i) => `Demande ${i + 1} : ${d}.`),
    },
    answer: num(k),
    traps: traps(r(k), [
      [4 - k, 'Tu as compté les réglages de l’application : ce ne sont pas des informations sur une personne.'],
      [k + 1, 'Un réglage (langue, couleur, son, taille) ne dit rien sur la personne : il n’est pas personnel.'],
      [
        k - 1,
        'Il y a une demande de plus : relis chaque ligne et repère celles qui désignent la personne (nom, contact, position).',
      ],
    ]),
    hint: 'Un réglage de l’application ne dit rien sur toi ; ton nom, tes contacts et ta position, si.',
    steps: [
      'Lis les demandes une par une.',
      'Écarte les réglages de l’application : ils ne se rapportent à aucune personne.',
      `Compte les demandes qui restent : **${k}**.`,
    ],
    targetSeconds: 70,
  };
};

export const cybersecurite3e = notion(
  {
    id: 't3-cybersecurite',
    title: 'Cybersécurité et traces numériques',
    memo: [
      'Une **donnée personnelle** se rapporte à une personne identifiable (nom, contact, position) ; l’**identification** dit qui l’on est ; l’**authentification** le prouve, par exemple avec un mot de passe.',
      'Un **témoin de connexion** ou la **géolocalisation** laissent des **traces numériques** ; un site doit avoir ton consentement pour enregistrer un témoin.',
      'Protège-toi : mises à jour, sauvegardes, mot de passe changé s’il est connu, pas de clic sur un lien suspect (**hameçonnage**).',
    ],
    classe: '3e',
    attendu:
      'protection des données personnelles, traces numériques (témoins de connexion, géolocalisation), identification, authentification, respect de la propriété intellectuelle',
    sources: [
      'ue-eidas-910-2014',
      'rgpd-2016-679',
      'loi-informatique-libertes-82',
      'ue-nis2-2022-2555',
      'ue-cybersecurite-2019-881',
    ],
    sens: [
      {
        type: 'usage',
        text: 'Un mot de passe sert à confirmer que le compte est bien le tien : c’est l’authentification.',
        source: 'ue-eidas-910-2014',
        citation: 'un processus électronique qui permet de confirmer l’identification électronique d’une personne',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
