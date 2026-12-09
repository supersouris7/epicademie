import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { relie } from './numerique-kit.ts';
import { association, associationNumerotee, formes, maj, notion, qcm, saisie } from './outils.ts';

// ——— Règles de sécurité d'un environnement numérique et respect de la propriété intellectuelle ———

interface Situation {
  readonly texte: string;
  readonly bonne: string;
  readonly fausses: readonly { label: string; why: string }[];
  readonly pourquoi: string;
}

const REFLEXES: readonly Situation[] = [
  {
    texte: 'Un logiciel de la tablette propose une mise à jour officielle.',
    bonne: 'installer la mise à jour',
    fausses: [
      { label: 'la refuser pour toujours', why: 'Sans mise à jour, le logiciel garde ses faiblesses connues.' },
      { label: 'supprimer tous ses fichiers', why: 'Supprimer des fichiers ne met pas le logiciel à jour.' },
    ],
    pourquoi: 'Souviens-toi : les mises à jour sont une règle de base de la sécurité.',
  },
  {
    texte: 'Un travail important n’existe qu’en un seul exemplaire, sur une clé USB.',
    bonne: 'faire une sauvegarde sur un autre support',
    fausses: [
      { label: 'renommer le fichier', why: 'Un nouveau nom ne crée pas de copie en cas de perte.' },
      {
        label: 'attendre que la clé soit pleine',
        why: 'Une perte peut arriver avant : il faut une copie dès maintenant.',
      },
    ],
    pourquoi: 'Pense à la panne : seule une copie ailleurs protège le travail.',
  },
  {
    texte: 'Un message inconnu demande de cliquer vite sur un lien pour « sauver son compte ».',
    bonne: 'ne pas cliquer et prévenir un adulte',
    fausses: [
      {
        label: 'cliquer pour vérifier ce qu’il y a derrière',
        why: 'Cliquer peut ouvrir une page qui vole des informations.',
      },
      {
        label: 'répondre en envoyant son mot de passe',
        why: 'Un mot de passe ne s’envoie jamais en réponse à un message.',
      },
    ],
    pourquoi: 'Repère le piège : l’hameçonnage presse pour obtenir des informations.',
  },
  {
    texte: 'Un camarade demande ton mot de passe pour se connecter à ta place.',
    bonne: 'refuser de le communiquer',
    fausses: [
      {
        label: 'le lui donner à voix basse',
        why: 'Même à voix basse, il pourrait se connecter en se faisant passer pour toi.',
      },
      { label: 'l’écrire sur la table', why: 'N’importe qui pourrait alors le lire et l’utiliser.' },
    ],
    pourquoi: 'Souviens-toi : avec ton mot de passe, un autre peut se faire passer pour toi.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(REFLEXES);
  return {
    prompt: `${s.texte} Quel est le bon réflexe ?`,
    ...qcm(rng, s.bonne, s.fausses),
    hint: 'Demande-toi quelle action protège le mieux tes données et ton compte.',
    steps: ['Cherche l’action qui protège les données et le compte.', s.pourquoi, `Choisis donc : **${s.bonne}**.`],
    targetSeconds: 30,
  };
};

type Notion = 'identification' | 'authentification' | 'sauvegarde' | 'trace numérique';
const TERMES: readonly Notion[] = ['identification', 'authentification', 'sauvegarde', 'trace numérique'];

const SENS: Record<Notion, string> = {
  identification: 'dire qui l’on est',
  authentification: 'confirmer l’identité annoncée',
  sauvegarde: 'copier des données pour ne pas les perdre',
  'trace numérique': 'une information laissée en utilisant un appareil',
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(TERMES).slice(0, 3);
    const paires = trois.map((t) => [t, SENS[t]] as const);
    return {
      prompt: `Associe chaque mot à ce qu’il désigne : ${trois.join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Distingue « dire qui l’on est » et « le prouver ».',
      steps: [
        'Distingue d’abord « dire qui l’on est » et « le confirmer ».',
        'Repère ensuite les idées de copie ou d’information laissée.',
        ...relie(paires),
      ],
      targetSeconds: 55,
    };
  }
  const t = rng.pick(TERMES);
  return {
    prompt: `Quel mot correspond à cette définition : « ${SENS[t]} » ?`,
    ...qcm(
      rng,
      t,
      TERMES.filter((x) => x !== t).map((x) => ({ label: x, why: `« ${maj(x)} » désigne : ${SENS[x]}.` })),
    ),
    hint: 'Se présenter, prouver, copier ou laisser une marque ?',
    steps: [
      'Lis la définition et repère l’action décrite.',
      `Retiens : ${t}, c’est ${SENS[t]}.`,
      `Choisis donc : **${t}**.`,
    ],
    targetSeconds: 35,
  };
};

const SAISIES: readonly { texte: string; mot: Notion; article: 'l’' | 'la' | 'une' }[] = [
  {
    texte: 'Pour ouvrir sa session, un élève saisit son mot de passe, qui confirme son identité.',
    mot: 'authentification',
    article: 'l’',
  },
  { texte: 'Un élève tape son nom d’utilisateur pour indiquer qui il est.', mot: 'identification', article: 'l’' },
  {
    texte: 'Chaque semaine, on copie les dossiers importants sur un disque externe pour ne pas les perdre.',
    mot: 'sauvegarde',
    article: 'la',
  },
  {
    texte:
      'Après un trajet, il reste dans le téléphone une information sur les lieux traversés, laissée simplement parce qu’on s’en est servi.',
    mot: 'trace numérique',
    article: 'une',
  },
  {
    texte: 'Avant de réparer sa tablette, une élève copie ses photos sur un disque pour ne pas les perdre.',
    mot: 'sauvegarde',
    article: 'la',
  },
  {
    texte: 'Après une recherche, le navigateur garde la liste des pages visitées sur l’ordinateur.',
    mot: 'trace numérique',
    article: 'une',
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SAISIES);
  const trace = s.mot === 'trace numérique';
  // « géolocalisation » ou « historique » ne sont que des exemples de traces : on demande le nom général.
  const consigne = trace
    ? 'Écris en deux mots le nom général de ce genre d’information.'
    : 'Écris le mot qui nomme cette action.';
  return {
    prompt: `${s.texte} ${consigne}`,
    ...saisie(
      [
        ...formes(s.mot, s.article),
        ...(s.mot === 'trace numérique'
          ? ['traces numériques', 'des traces numériques', 'la trace numérique']
          : [`une ${s.mot}`]),
      ],
      [
        ...TERMES.filter((x) => x !== s.mot).map((x) => [x, `« ${maj(x)} » désigne : ${SENS[x]}.`] as const),
        ...(trace
          ? ['géolocalisation', 'historique'].map(
              (x) => [x, 'C’est un exemple : écris en deux mots le nom général.'] as const,
            )
          : []),
      ],
    ),
    hint: 'Cette action sert-elle à se présenter, à le prouver, à conserver ou à laisser une marque ?',
    steps: [
      'Repère ce que fait l’action décrite.',
      `Retiens : ${s.mot}, c’est ${SENS[s.mot]}.`,
      `Écris la réponse : **${s.mot}**.`,
    ],
    targetSeconds: 40,
  };
};

const REGLES: readonly { texte: string; regle: string; pourquoi: string }[] = [
  {
    texte: 'Un élève recopie plusieurs pages d’un roman récent et les met en ligne sans l’accord de l’auteur.',
    regle: 'obtenir l’accord de l’auteur avant de diffuser son œuvre',
    pourquoi: 'Pense à l’auteur : copier son œuvre demande en principe son consentement.',
  },
  {
    texte: 'Un exposé reprend des phrases d’un site en les présentant comme les siennes.',
    regle: 'ne pas présenter comme sien le travail d’autrui',
    pourquoi: 'Repère le plagiat : l’élève fait croire qu’il a écrit ces phrases.',
  },
  {
    texte: 'Un élève utilise le mot de passe d’un camarade, trouvé par hasard, pour entrer dans son compte.',
    regle: 'pas d’accès frauduleux à un système',
    pourquoi: 'Retiens : un mot de passe trouvé ne donne aucun droit d’entrer.',
  },
  {
    texte:
      'Pour suivre la navigation, un site veut enregistrer sur l’appareil des témoins de connexion non indispensables.',
    regle: 'consentement avant d’enregistrer des informations',
    pourquoi: 'Vérifie l’accord : l’utilisateur est informé, puis il accepte cet enregistrement.',
  },
  {
    texte: 'Un travail de groupe n’existe qu’en un seul fichier sur un seul ordinateur.',
    regle: 'sauvegarde des données',
    pourquoi: 'Pense à la panne : sans copie ailleurs, tout peut être perdu.',
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const sorte = rng.int(0, 2);
  if (sorte === 0) {
    const paires = rng.shuffle(REGLES).map((r) => [r.texte.replace(/\.$/, ''), r.regle] as const);
    return {
      prompt: 'Lis les situations. Associe chacune à la règle concernée.',
      ...associationNumerotee(rng, 'Situation', paires),
      hint: 'Repère ce qui est en jeu : une œuvre, un compte, un appareil ou un fichier.',
      steps: [
        'Lis chaque situation et cherche ce qui est menacé.',
        'Distingue une œuvre, un compte, un appareil et un fichier.',
        ...relie(paires.map(([, regle], i) => [`Situation ${i + 1}`, regle] as const)),
      ],
      targetSeconds: 100,
    };
  }
  if (sorte === 1) {
    const accord = rng.shuffle(['consentement', 'nom', 'prix']);
    const qualite = rng.shuffle(['illicite', 'permise', 'gratuite']);
    return {
      prompt: 'Complète la règle du droit d’auteur (Code de la propriété intellectuelle).',
      answer: {
        kind: 'cloze',
        parts: ['Toute reproduction d’une œuvre faite sans le ', ' de l’auteur est ', '.'],
        blanks: [
          { mode: 'list', options: accord, correct: accord.indexOf('consentement') },
          { mode: 'list', options: qualite, correct: qualite.indexOf('illicite') },
        ],
      },
      hint: 'L’auteur doit-il donner son accord ? Que se passe-t-il sans cet accord ?',
      steps: [
        'Souviens-toi : l’auteur a des droits sur son œuvre dès qu’il la crée.',
        'Cherche ce qu’il doit donner avant toute copie : son accord.',
        'Complète : sans le **consentement** de l’auteur, la reproduction est **illicite**.',
      ],
      targetSeconds: 50,
    };
  }
  const r = rng.pick(REGLES);
  return {
    prompt: `${r.texte} Quelle règle est concernée ?`,
    ...qcm(
      rng,
      r.regle,
      REGLES.filter((x) => x !== r)
        .slice(0, 3)
        .map((x) => ({ label: x.regle, why: `« ${maj(x.regle)} » concerne une autre situation : ${x.texte}` })),
    ),
    hint: 'Qu’est-ce qui est menacé : le travail d’un auteur, un compte, un appareil ou des données ?',
    steps: ['Cherche ce qui est menacé dans la situation.', r.pourquoi, `Choisis donc : **${r.regle}**.`],
    targetSeconds: 45,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const sorte = rng.int(0, 1);
  if (sorte === 0) {
    const bonne = 'Ne pas cliquer et demander à un adulte de vérifier';
    const objet = rng.pick(['de la bibliothèque', 'de la cantine', 'de l’environnement numérique de travail']);
    return {
      prompt: `Lis ce message reçu au sujet du compte ${objet}. Quelle réaction respecte les règles de sécurité ?`,
      figure: {
        kind: 'document',
        title: 'Message reçu',
        lines: [
          'Expéditeur : adresse inconnue.',
          `« Votre compte ${objet} sera supprimé dans une heure. »`,
          '« Cliquez sur ce lien et saisissez votre mot de passe. »',
        ],
      },
      ...qcm(rng, bonne, [
        {
          label: 'Saisir vite son mot de passe pour sauver le compte',
          why: 'L’urgence est un piège : le mot de passe serait remis à un inconnu.',
        },
        {
          label: 'Transférer le message à tous les camarades pour les inviter à cliquer',
          why: 'Cela ferait courir le même risque à d’autres personnes.',
        },
        {
          label: 'Répondre à l’expéditeur en donnant son nom et sa classe',
          why: 'On donne alors des informations personnelles à un inconnu.',
        },
      ]),
      hint: 'Que cherche à obtenir cet expéditeur ?',
      steps: [
        'Repère les signes d’alerte : expéditeur inconnu, urgence, demande de mot de passe.',
        'Pense à l’hameçonnage : écarte le lien.',
        `Choisis donc : **${bonne}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const sujet = rng.pick(['les volcans', 'les ponts', 'les énergies', 'les robots']);
  const bonne =
    'Demander l’accord de l’auteur ou utiliser une image dont la réutilisation est autorisée, puis la créditer';
  return {
    prompt: `Un élève prépare un exposé sur ${sujet} destiné à être publié sur le site du collège. Il trouve en ligne une photo signée d’un photographe. Que doit-il faire ?`,
    ...qcm(rng, bonne, [
      {
        label: 'La publier puisqu’elle est visible par tout le monde',
        why: 'Être visible en ligne ne donne pas le droit de reproduire une œuvre.',
      },
      {
        label: 'Effacer la signature avant de la publier',
        why: 'Effacer la signature n’enlève pas les droits de l’auteur : la reproduction reste sans consentement.',
      },
      {
        label: 'La publier en indiquant que c’est lui qui l’a prise',
        why: 'S’attribuer le travail d’autrui est un plagiat.',
      },
    ]),
    hint: 'À qui appartient la photo, et qui peut autoriser sa reproduction ?',
    steps: [
      'Cherche qui a créé la photo : son auteur a des droits sur elle.',
      'Retiens : la copier sans son consentement est illicite.',
      `Choisis donc : **${bonne}**.`,
    ],
    targetSeconds: 60,
  };
};

const base = notion(
  {
    id: 't5-securite-numerique',
    title: 'Règles et sécurité du numérique',
    memo: [
      'Protège ton compte : **mises à jour**, mot de passe secret, **sauvegarde**, méfiance face à l’**hameçonnage**.',
      'L’**identification** dit qui tu es ; l’**authentification** le confirme.',
      'Reproduire une œuvre demande en principe l’accord de l’auteur (**propriété intellectuelle**) ; le **plagiat** s’approprie son travail.',
    ],
    sens: [
      {
        type: 'usage',
        text: 'Une sauvegarde, c’est copier tes données pour éviter qu’elles disparaissent.',
        source: 'academie-sauvegarde',
        citation:
          'Opération par laquelle on copie des données sur un support afin de prévenir leur disparition ou leur dégradation',
      },
    ],
    attendu:
      'Identifier des règles permettant de sécuriser un environnement numérique (bases de la cybersécurité) et des règles de respect de la propriété intellectuelle',
    sources: [
      'ue-cybersecurite-2019-881',
      'ue-nis2-2022-2555',
      'ue-eidas-910-2014',
      'academie-sauvegarde',
      'academie-plagiat',
      'cpi-l111-1',
      'cpi-l122-4',
      'code-penal-323-1',
      'loi-informatique-libertes-82',
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);

/** Version 2 : explications, énoncés et réponses repris. */
export const securite = { ...base, version: 2 };
