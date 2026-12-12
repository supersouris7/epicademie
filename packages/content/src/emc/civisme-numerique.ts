import type { Skill } from '../types.ts';
import { notion, type Citation, type DocQuestion, type Fait, type Libre, type Notion } from './kit.ts';

/**
 * CM1, « Civisme numérique » (lot em-cm1-02, repris). Les faits citent le programme d'EMC du 13 juin 2024
 * (registre `emc-2024`), le Code pénal ou un dictionnaire institutionnel, avec la citation exacte ; les textes
 * à lire du niveau 5 sont écrits pour l'exercice (personnages inventés) et se terminent par une saisie : le mot
 * cherché n'est pas dans le texte. « Protéger ses données » n'est pas au programme de CM1 (données personnelles
 * et traces numériques : sixième) ; « chercher une information » et « sobriété numérique » y sont, et remplacent
 * cette notion. « Signaler » prend ici la forme du programme de CM1 : reconnaître un danger, alerter, se mettre
 * en sécurité. Chaque explication tient en trois bulles qui disent quoi faire (docs/contenus/README.md §3).
 */

const CHARTE =
  'Afin de développer un civisme numérique, s’appuyer sur la charte pour l’éducation à la culture et à la citoyenneté numériques';
const ESPACES =
  'travailler sur les espaces de travail accessibles aux élèves (espace numérique de travail, blog de classe, d’école, etc.)';
const HORS_LIGNE =
  'penser cet apprentissage comme une déclinaison en ligne de ce qu’on leur demande de faire hors ligne';
const EN_LIGNE =
  'aborder des exemples de comportement civique dans la classe, l’école, dans la vie quotidienne, en ligne, et en faveur de l’environnement';
const SOURCE_INFO =
  'distinguer émetteur et récepteur, aborder la notion de « source », interroger la notion d’information';
const PRODUIRE = 'produire et diffuser de l’information en classe (initier à la pratique médiatique)';
const IMAGE_TEXTE = 'appréhender le lien entre image et texte';
const CYBER =
  'Aborder le phénomène des cyberviolences ; démontrer que ces actes peuvent entraîner du harcèlement en ligne ; rappeler la règle et le droit';
const MOTEUR =
  'développer l’empathie comme moteur pour lutter contre les discriminations, la violence physique ou verbale, le harcèlement, les cyberviolences';
const ALERTER = 'Reconnaitre des situations de danger, alerter et se mettre en sécurité (APS, APER)';
const SOBRIETE =
  'envisager les conséquences en matière environnementale des usages du numérique (par exemple la consommation énergétique des serveurs, des applications, etc.) et souligner l’importance d’une sobriété numérique';
const DECONNEXION =
  'aborder la question du droit à la déconnexion numérique et de son importance pour la santé mentale et physique';
const CHARTE_DEF = 'Ensemble des règles propres à un organisme officiel.';
const CIVILITE_DEF = 'Manière courtoise et polie de vivre et de se comporter en société.';
const SOURCE_DEF = 'Origine d’une information.';
const EMETTEUR_DEF = 'Personne qui produit un message selon les règles d’un code spécifique.';
const RECEPTEUR_DEF = 'Qui, dans le processus de la communication, reçoit un message.';
const ALERTER_DEF =
  'L’avertir d’un danger, d’une situation critique ou, p. ext., d’un phénomène anormal, d’une difficulté quelconque, pour que soient éventuellement prises des mesures de vigilance, d’aide ou d’intervention';
const SOBRIETE_DEF = 'Modération, mesure, discrétion.';
const PENAL_EN_LIGNE =
  'sont punis de deux ans d’emprisonnement et de 30 000 € d’amende : […] Lorsqu’ils ont été commis par l’utilisation d’un service de communication au public en ligne ou par le biais d’un support numérique ou électronique';

const ACADEMIE_CHARTE = { id: 'academie-charte', label: 'le dictionnaire' } as const;
const ACADEMIE_CIVILITE = { id: 'academie-civilite', label: 'le dictionnaire' } as const;
const TLFI_SOURCE = { id: 'cnrtl-source', label: 'le dictionnaire' } as const;
const TLFI_EMETTEUR = { id: 'cnrtl-emetteur', label: 'le dictionnaire' } as const;
const TLFI_RECEPTEUR = { id: 'cnrtl-recepteur', label: 'le dictionnaire' } as const;
const TLFI_ALERTER = { id: 'cnrtl-alerter', label: 'le dictionnaire' } as const;
const TLFI_SOBRIETE = { id: 'cnrtl-sobriete', label: 'le dictionnaire' } as const;
const PENAL = { id: 'code-penal-222-33-2-2', label: 'le Code pénal' } as const;

type Etapes = readonly [string, string];
type Faux = readonly [string, string];

/** Réponses acceptées, avec et sans accents. */
const ecritures = (...mots: readonly string[]): string[] => [
  ...new Set(mots.flatMap((m) => [m, m.normalize('NFD').replace(/\p{M}/gu, '')])),
];

/** Un nom accepté seul ou précédé d'un déterminant. */
const nom = (mot: string, ...determinants: readonly string[]): string[] => [
  mot,
  ...determinants.map((d) => (d.endsWith('’') ? `${d}${mot}` : `${d} ${mot}`)),
];

const pieges = (faux: readonly Faux[]) => faux.map(([label, why]) => ({ label, why }));

/** Explication d'une question : correction courte et deux bulles guidées. */
interface Guide {
  readonly explain: string;
  readonly etapes: Etapes;
  /** Fait exigeant : non proposé au niveau 1. */
  readonly avance?: true;
}

const fait = (
  source: Citation,
  [q, a]: readonly [string, string],
  faux: readonly Faux[],
  gap: Fait['gap'],
  guide: Guide,
): Fait => ({ ...source, q, a, wrong: pieges(faux), gap, ...guide });

const libre = (
  source: Citation,
  [q, accepted]: readonly [string, readonly string[]],
  traps: readonly Faux[],
  guide: Guide,
): Libre => ({ ...source, q, accepted, traps: traps.map(([text, why]) => ({ text, why })), ...guide });

const texte = (title: string, lines: readonly string[], qs: readonly (DocQuestion | Libre)[]) => ({ title, lines, qs });

const prog = (quote: string): Citation => ({ quote });
const cite = (from: NonNullable<Citation['from']>, quote: string): Citation => ({ quote, from });

// ——— Notion 1 : règles en ligne ———

const CHARTES = ecritures(...nom('charte', 'la', 'une'));
const BLOGS = ecritures(...nom('blog', 'le', 'un'));
const CIVILITES = ecritures(...nom('civilité', 'la', 'de la'));
const SIGLE_ENT = ['ENT', 'E.N.T.', 'E.N.T', 'l’ENT', 'un ENT'];

const reglesEnLigne: Notion = {
  id: 'emcm1-regles-en-ligne',
  title: 'Les règles en ligne',
  version: 3,
  guide: true,
  hint: 'Pense à ce qu’on te demande en classe.',
  memo: [
    'Le **civisme numérique**, c’est agir pour le bien de tous sur internet.',
    'Une **charte** rassemble des règles, par exemple pour le blog de la classe.',
    'Un comportement **civique** se montre en classe, à l’école et **en ligne**.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Tu t’en sers sur les espaces de travail de l’école, comme le blog de la classe.',
      source: 'emc-2024',
      citation: ESPACES,
    },
  ],
  faits: [
    fait(
      prog(CHARTE),
      ['Pour apprendre le civisme numérique, sur quel texte s’appuie-t-on ?', 'sur une charte'],
      [
        ['sur une publicité', 'Une publicité veut vendre. Elle ne dit pas comment bien se comporter.'],
        ['sur la notice d’un jeu', 'La notice explique un jeu. Elle ne parle pas de la vie en ligne à l’école.'],
        ['sur les messages d’un groupe d’amis', 'Des messages entre amis ne sont pas un texte de règles.'],
      ],
      ['En classe, le civisme numérique s’apprend avec une ', ' (mot qui commence par « ch »).', CHARTES],
      {
        explain: 'Une charte aide à apprendre les bons comportements en ligne.',
        etapes: [
          'Pense au texte de règles que l’on lit avant d’utiliser un outil.',
          'Cherche un mot qui commence par « ch ».',
        ],
      },
    ),
    fait(
      cite(ACADEMIE_CHARTE, CHARTE_DEF),
      ['D’après le dictionnaire, qu’est-ce qu’une charte officielle ?', 'un ensemble de règles'],
      [
        ['une publicité pour un site', 'Une publicité vend quelque chose : ce n’est pas un ensemble de règles.'],
        ['un mot de passe secret', 'Un mot de passe sert à entrer. Il ne dit pas comment se comporter.'],
        ['un message envoyé à un ami', 'Un message s’adresse à quelqu’un. Il ne rassemble pas des règles.'],
      ],
      ['Une charte est un ensemble de ', ' (mot qui commence par « r »).', ecritures('règles', 'des règles')],
      {
        explain: 'Une charte rassemble des règles.',
        etapes: [
          'Pense à ce qu’un tel texte demande à chacun.',
          'Cherche ce que contient ce texte, avec la lettre « r ».',
        ],
      },
    ),
    fait(
      prog(ESPACES),
      ['Où des élèves peuvent-ils travailler en ligne avec leur classe ?', 'sur le blog de la classe'],
      [
        ['sur un site de vente', 'Un site de vente sert à acheter, pas à travailler en classe.'],
        ['sur un jeu vidéo en réseau', 'Un jeu sert à s’amuser. Ce n’est pas un espace de travail de l’école.'],
        ['sur un salon ouvert à des inconnus', 'Un salon ouvert aux inconnus n’est pas un espace réservé aux élèves.'],
      ],
      ['La classe publie ses exposés sur son ', ' (mot qui commence par « bl »).', BLOGS],
      {
        explain: 'Le blog de la classe est un espace de travail pour les élèves.',
        etapes: [
          'Pense à la page où ta classe peut publier ses travaux.',
          'Cherche un espace de l’école, réservé au travail des élèves.',
        ],
      },
    ),
    fait(
      prog(HORS_LIGNE),
      ['Dans la cour, tu parles à un camarade sans écran. Comment dit-on ?', 'tu es hors ligne'],
      [
        ['tu es en ligne', '« En ligne » veut dire sur internet. Ici, il n’y a pas d’écran.'],
        ['tu es sur un blog', 'Un blog est une page en ligne. Dans la cour, tu parles sans écran.'],
        ['tu es en réseau', 'En réseau, des appareils sont reliés. Ici, aucun appareil ne sert.'],
      ],
      ['Sur le blog, tu es en ligne. Dans la cour, sans écran, tu es ', ' ligne.', ['hors']],
      {
        explain: 'Sans écran ni internet, on est hors ligne.',
        etapes: [
          'Compare ta classe et le blog de ta classe.',
          'Pense à la différence entre « avec écran » et « sans écran ».',
        ],
      },
    ),
    fait(
      prog(EN_LIGNE),
      ['Où peux-tu montrer un comportement civique ?', 'en classe, à l’école et en ligne'],
      [
        ['seulement en classe', 'Le civisme compte aussi dans l’école, la vie de tous les jours et en ligne.'],
        ['seulement quand un adulte te regarde', 'Un comportement civique ne dépend pas d’un adulte qui surveille.'],
        ['seulement sur internet', 'Le civisme compte aussi dans la classe et dans l’école.'],
      ],
      [
        'Agir pour tous, c’est avoir un comportement ',
        ' (mot qui commence par « civ » et finit par « que »).',
        ['civique'],
      ],
      {
        explain: 'Le comportement civique se montre partout, même en ligne.',
        etapes: ['Imagine ta journée : classe, école et écran.', 'Cherche comment agir pour tous, dans chaque lieu.'],
      },
    ),
    fait(
      cite(ACADEMIE_CIVILITE, CIVILITE_DEF),
      ['Quel mot désigne une manière polie de vivre en société ?', 'la civilité'],
      [
        ['la rivalité', 'La rivalité, c’est vouloir gagner contre l’autre.'],
        ['la publicité', 'La publicité sert à faire connaître un produit pour le vendre.'],
        ['la vitesse', 'La vitesse mesure la rapidité, pas la politesse.'],
      ],
      ['Une façon polie de vivre ensemble s’appelle la ', ' (mot qui finit par « ité »).', ecritures('civilité')],
      {
        explain: 'La civilité est une manière polie de vivre en société.',
        etapes: [
          'Pense à la façon de saluer et de remercier les autres.',
          'Trouve le mot de la même famille que « civil » qui parle de politesse.',
        ],
        avance: true,
      },
    ),
  ],
  paires3: [
    ['charte', 'un ensemble de règles'],
    ['blog', 'la page où la classe publie'],
    ['hors ligne', 'dans la vie sans écran'],
  ],
  paires5: [
    ['charte', 'un ensemble de règles'],
    ['blog', 'la page où la classe publie'],
    ['hors ligne', 'dans la vie sans écran'],
    ['civilité', 'une façon polie de vivre'],
    ['civisme numérique', 'agir pour tous sur internet'],
  ],
  libres: [
    libre(
      prog(CHARTE),
      ['Un texte réunit les règles du numérique à l’école. Écris son nom, qui commence par « ch ».', CHARTES],
      [
        ['blog', 'Un blog sert à publier. Il ne réunit pas les règles.'],
        ['mot de passe', 'Un mot de passe sert à entrer, pas à donner des règles.'],
      ],
      {
        explain: 'Le texte de règles est une charte.',
        etapes: ['Pense au texte que l’on lit avant de se connecter.', 'Écris un mot de six lettres.'],
      },
    ),
    libre(
      prog(ESPACES),
      [
        'La classe publie ses exposés sur une page en ligne. Écris son nom de quatre lettres, avec un « b » au début.',
        BLOGS,
      ],
      [
        ['site', 'Un site est un ensemble de pages. La page de la classe porte un nom plus précis.'],
        ['bureau', 'Un bureau n’est pas une page en ligne.'],
      ],
      {
        explain: 'La page de la classe est un blog.',
        etapes: ['Pense à la page où l’on raconte la vie de la classe.', 'Écris les quatre lettres de son nom.'],
      },
    ),
    libre(
      prog(HORS_LIGNE),
      [
        'Léa dit bonjour dans la cour, sans écran. Écris le mot qui manque : « … ligne ».',
        ['hors', 'hors ligne', 'hors-ligne'],
      ],
      [
        ['en', '« En ligne » veut dire sur internet. Ici, il n’y a pas d’écran.'],
        ['sur', 'On ne dit pas cela pour la vie sans écran.'],
      ],
      {
        explain: 'Sans écran, on est hors ligne.',
        etapes: ['Demande-toi si Léa utilise internet à ce moment.', 'Cherche le contraire de « en ligne ».'],
      },
    ),
    libre(
      prog(EN_LIGNE),
      [
        'Adam ramasse un papier pour que tous profitent de la cour. De quoi fait-il preuve ? Écris le mot qui commence par « civ » et finit par « isme ».',
        ecritures(...nom('civisme', 'le', 'du', 'de')),
      ],
      [
        ['égoïsme', 'L’égoïsme, c’est ne penser qu’à soi. Adam pense aux autres.'],
        ['incivilité', 'Une incivilité gêne les autres. Adam les aide.'],
      ],
      {
        explain: 'Agir pour tous, c’est du civisme.',
        etapes: ['Regarde pour qui Adam agit.', 'Cherche le nom qui ressemble à « civique ».'],
      },
    ),
    libre(
      cite(ACADEMIE_CIVILITE, CIVILITE_DEF),
      [
        'Sur le blog, Jade reste polie. Complète avec un mot qui commence par « civ » et finit par « ité » : « les règles de … ».',
        CIVILITES,
      ],
      [
        ['vie', 'Les règles de vie sont plus larges. Ici, on parle de politesse.'],
        ['jeu', 'Jade ne joue pas : elle est polie avec les autres.'],
        ['sécurité', 'Les règles de sécurité protègent du danger. Ici, il s’agit d’être poli.'],
      ],
      {
        explain: 'Saluer et remercier suit les règles de civilité.',
        etapes: ['Observe les deux gestes de Jade.', 'Cherche le mot qui parle de la façon polie de vivre ensemble.'],
      },
    ),
    libre(
      prog(ESPACES),
      ['Écris les trois initiales de « espace numérique de travail », sans compter le mot « de ».', SIGLE_ENT],
      [
        ['ENDT', 'Le petit mot « de » ne compte pas.'],
        ['ETN', 'Garde les mots dans leur ordre.'],
      ],
      {
        explain: 'Les initiales sont E, N et T.',
        etapes: [
          'Prends les mots « espace », « numérique » et « travail ».',
          'Écris la première lettre de chacun, dans l’ordre.',
        ],
      },
    ),
  ],
  docs: [
    texte(
      'La page de la classe',
      [
        'La classe de CM1 partage ses exposés sur une page web.',
        'Noé veut écrire une moquerie sous le travail d’un camarade.',
        'La maîtresse dit : « Tu ne le ferais pas en classe. Ici, c’est pareil ! »',
      ],
      [
        libre(
          prog(ESPACES),
          ['Quel nom porte ce genre de page tenue par la classe ? Écris-le.', BLOGS],
          [
            ['charte', 'La charte donne des règles. La page de la classe porte un autre nom.'],
            ['message', 'Un message s’envoie à quelqu’un. Ici, c’est une page entière.'],
          ],
          {
            explain: 'La page où la classe publie est un blog.',
            etapes: ['Repère ce que fait la classe avec ses exposés.', 'Trouve le nom court de cette sorte de page.'],
          },
        ),
        libre(
          prog(HORS_LIGNE),
          [
            'La maîtresse compare la page web à la classe. Complète : « En classe, on est … ligne ».',
            ['hors', 'hors ligne', 'hors-ligne'],
          ],
          [
            ['en', '« En ligne » veut dire sur internet. La classe est sans écran ici.'],
            ['sur', 'On ne dit pas cela pour la vie sans écran.'],
          ],
          {
            explain: 'La classe est un lieu hors ligne.',
            etapes: ['Compare les deux lieux : la classe et la page web.', 'Cherche le contraire de « en ligne ».'],
          },
        ),
      ],
    ),
    texte(
      'Avant de commencer',
      [
        'Inès ouvre pour la première fois l’espace numérique de travail.',
        'Un texte s’affiche : « Je reste poli. Je n’utilise que mon compte. »',
        'Elle lit ces règles, puis elle clique sur « J’accepte ».',
      ],
      [
        libre(
          prog(CHARTE),
          ['Quel nom porte ce texte de règles ? Il commence par « ch ».', CHARTES],
          [
            ['publicité', 'Une publicité veut vendre. Ce texte donne des règles.'],
            ['mot de passe', 'Un mot de passe sert à entrer. Ce texte donne des règles.'],
          ],
          {
            explain: 'Ce texte de règles est une charte.',
            etapes: ['Regarde ce que contient le texte affiché.', 'Écris le nom d’un texte qui réunit des règles.'],
          },
        ),
        libre(
          prog(ESPACES),
          ['Écris les trois initiales de l’espace qu’Inès ouvre, sans compter le mot « de ».', SIGLE_ENT],
          [
            ['ENDT', 'Le petit mot « de » ne compte pas.'],
            ['ETN', 'Garde les mots dans leur ordre.'],
          ],
          {
            explain: 'Les initiales sont E, N et T.',
            etapes: ['Relis le nom de l’espace dans le texte.', 'Note la première lettre de ses trois grands mots.'],
          },
        ),
      ],
    ),
    texte(
      'Le mot de Malo',
      [
        'Malo écrit à sa maîtresse sur la messagerie de l’école.',
        'Il commence par « Bonjour Madame » et finit par « Merci ».',
        'Il se relit pour ne blesser personne.',
      ],
      [
        libre(
          cite(ACADEMIE_CIVILITE, CIVILITE_DEF),
          [
            'Malo suit des règles pour parler poliment. Complète avec un mot qui commence par « civ » et finit par « ité » : « les règles de … ».',
            CIVILITES,
          ],
          [
            ['vie', 'Les règles de vie sont plus larges. Ici, on parle de politesse.'],
            ['jeu', 'Malo ne joue pas : il s’adresse poliment à quelqu’un.'],
            ['calcul', 'Les règles de calcul servent en mathématiques.'],
          ],
          {
            explain: 'Malo suit les règles de civilité.',
            etapes: ['Regarde les mots choisis par Malo.', 'Cherche le mot qui parle d’une façon polie de vivre.'],
          },
        ),
        libre(
          prog(EN_LIGNE),
          [
            'Malo agit bien en ligne. Quel adjectif en « ique », de la famille de « civisme », décrit son comportement ?',
            ['civique', 'un comportement civique'],
          ],
          [
            ['numérique', '« Numérique » parle des écrans, pas de la façon d’agir.'],
            ['égoïste', 'Malo pense aux autres : il n’est pas égoïste.'],
          ],
          {
            explain: 'Son comportement est civique.',
            etapes: ['Pense au mot « civisme ».', 'Cherche un mot de sa famille qui décrit un comportement.'],
          },
        ),
      ],
    ),
  ],
};

// ——— Notion 2 : chercher une information ———

const SOURCES_INFO = ecritures(
  ...nom('source', 'la', 'sa', 'une'),
  ...nom('provenance', 'la', 'sa'),
  'origine',
  'l’origine',
  'son origine',
);
const EMETTEURS = ecritures(
  ...nom('émetteur', 'l’', 'un'),
  'émettrice',
  'l’émettrice',
  ...nom('expéditeur', 'l’', 'un'),
  'expéditrice',
  'l’expéditrice',
  'envoyeur',
  'l’envoyeur',
  'auteur',
  'l’auteur',
  'autrice',
  'l’autrice',
);
const RECEPTEURS = ecritures(
  ...nom('récepteur', 'le', 'un'),
  'réceptrice',
  'la réceptrice',
  ...nom('destinataire', 'le', 'la', 'un'),
);
const RECEPTEURS_PLURIEL = ecritures(...nom('récepteurs', 'les', 'des'), ...nom('destinataires', 'les', 'des'));
const DIFFUSE = ['diffuse', 'elle diffuse'];

const chercherInformation: Notion = {
  id: 'emcm1-chercher-information',
  title: 'Chercher et partager une information en ligne',
  version: 3,
  guide: true,
  hint: 'Demande-toi qui envoie le message et qui le reçoit.',
  memo: [
    'La **source** d’une **information** dit d’où elle vient.',
    'L’**émetteur** envoie un message et le **récepteur** le reçoit.',
    'En classe, tu peux produire et diffuser une information.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Ça te sert à produire et diffuser une information en classe, pour t’initier aux médias.',
      source: 'emc-2024',
      citation: PRODUIRE,
    },
  ],
  faits: [
    fait(
      cite(TLFI_SOURCE, SOURCE_DEF),
      ['Comment appelle-t-on l’origine d’une information ?', 'sa source'],
      [
        ['son titre', 'Le titre annonce le sujet. Il ne dit pas d’où vient l’information.'],
        ['son image', 'Une image illustre. Elle ne dit pas toujours d’où vient l’information.'],
        ['son récepteur', 'Le récepteur reçoit l’information : il n’en est pas l’origine.'],
      ],
      ['Avant de croire une information, cherche d’où elle vient : sa ', '.', ecritures('source', 'provenance')],
      {
        explain: 'La source dit d’où vient une information.',
        etapes: ['Demande-toi d’où vient ce que tu lis.', 'Cherche le mot qui désigne ce point de départ.'],
      },
    ),
    fait(
      cite(TLFI_EMETTEUR, EMETTEUR_DEF),
      ['Comment appelle-t-on la personne qui produit un message ?', 'l’émetteur'],
      [
        ['le récepteur', 'Le récepteur reçoit le message. Il ne le produit pas.'],
        ['le titre', 'Le titre est un morceau de texte, pas une personne.'],
        ['l’écran', 'L’écran montre le message. Ce n’est pas une personne.'],
      ],
      [
        'La personne qui envoie un message est l’',
        ' (mot qui commence par « é »).',
        ecritures('émetteur', 'émettrice'),
      ],
      {
        explain: 'L’émetteur produit le message.',
        etapes: ['Repère le moment où le message part.', 'Cherche le nom de la personne qui l’émet.'],
      },
    ),
    fait(
      cite(TLFI_RECEPTEUR, RECEPTEUR_DEF),
      ['Quand tu reçois un message, quel est ton rôle ?', 'le récepteur'],
      [
        ['l’émetteur', 'L’émetteur envoie le message. Toi, tu le reçois.'],
        ['la source', 'La source est l’origine. Toi, tu es à l’arrivée.'],
        ['le titre', 'Le titre est un morceau de texte, pas un rôle.'],
      ],
      ['La personne qui reçoit un message est le ', '.', ecritures('récepteur', 'destinataire')],
      {
        explain: 'Celui qui reçoit le message est le récepteur.',
        etapes: ['Imagine le message qui arrive jusqu’à toi.', 'Trouve le mot de la famille de « recevoir ».'],
      },
    ),
    fait(
      prog(PRODUIRE),
      ['Que peut faire une classe avec une information ?', 'la produire et la diffuser'],
      [
        ['la copier sans la lire', 'Copier sans lire n’aide pas à comprendre ni à informer.'],
        ['la changer sans le dire', 'Changer une information en cachette trompe les lecteurs.'],
        ['la croire sans chercher sa source', 'Avant de croire, on cherche d’où vient l’information.'],
      ],
      [
        'En classe, tu peux produire une information, puis la ',
        ' pour que d’autres la connaissent (verbe qui commence par « dif »).',
        ['diffuser', 'la diffuser'],
      ],
      {
        explain: 'En classe, on apprend à produire et diffuser de l’information.',
        etapes: [
          'Pense à un journal de classe lu par les familles.',
          'Cherche comment faire connaître ce travail à d’autres.',
        ],
      },
    ),
    fait(
      prog(IMAGE_TEXTE),
      ['Une photo accompagne un article. Que dois-tu observer ?', 'le lien entre l’image et le texte'],
      [
        ['seulement la beauté de la photo', 'Une belle photo peut ne rien avoir à voir avec le texte.'],
        ['seulement la longueur du texte', 'La longueur ne dit pas si la photo va avec le texte.'],
        ['le nombre de couleurs de la photo', 'Compter les couleurs n’aide pas à comprendre l’article.'],
      ],
      ['Pour bien chercher, regarde le lien entre le texte et l’', '.', ecritures('image', 'illustration')],
      {
        explain: 'On regarde si l’image et le texte vont ensemble.',
        etapes: ['Regarde la photo, puis lis les mots à côté.', 'Demande-toi si les deux parlent de la même chose.'],
      },
    ),
    fait(
      prog(SOURCE_INFO),
      ['Dans la communication d’un message, quels sont les deux rôles à distinguer ?', 'l’émetteur et le récepteur'],
      [
        ['le titre et la photo', 'Ce sont des parties d’une page, pas des rôles.'],
        ['le clavier et l’écran', 'Ce sont des objets, pas des rôles.'],
        ['l’émetteur et le titre', 'Le titre n’est pas un rôle : il manque celui qui reçoit.'],
      ],
      ['Un message part de l’émetteur et arrive au ', '.', ecritures('récepteur', 'destinataire')],
      {
        explain: 'On distingue l’émetteur et le récepteur.',
        etapes: [
          'Imagine le trajet d’un message entre deux personnes.',
          'Nomme la personne au départ et celle à l’arrivée.',
        ],
      },
    ),
  ],
  paires3: [
    ['source', 'd’où vient l’information'],
    ['émetteur', 'la personne qui envoie'],
    ['récepteur', 'la personne qui reçoit'],
  ],
  paires5: [
    ['source', 'd’où vient l’information'],
    ['émetteur', 'la personne qui envoie'],
    ['récepteur', 'la personne qui reçoit'],
    ['information', 'ce qu’on apprend'],
    ['diffuser', 'faire connaître à d’autres'],
  ],
  libres: [
    libre(
      cite(TLFI_RECEPTEUR, RECEPTEUR_DEF),
      ['Une camarade t’envoie un message et tu le lis. Écris le nom de ton rôle.', RECEPTEURS],
      [
        ['émetteur', 'L’émetteur envoie. Toi, tu reçois.'],
        ['source', 'La source est l’origine du message, pas son arrivée.'],
      ],
      {
        explain: 'Tu reçois le message : tu es le récepteur.',
        etapes: ['Demande-toi si tu envoies ou si tu reçois.', 'Écris le nom de la personne à l’arrivée.'],
      },
    ),
    libre(
      cite(TLFI_EMETTEUR, EMETTEUR_DEF),
      ['Tu écris un message à ta classe. Écris le nom de ton rôle.', EMETTEURS],
      [
        ['récepteur', 'Le récepteur reçoit. Toi, tu envoies.'],
        ['destinataire', 'Le destinataire est celui à qui l’on écrit.'],
      ],
      {
        explain: 'Tu produis le message : tu es l’émetteur.',
        etapes: ['Demande-toi si le message part de toi.', 'Écris le nom de la personne au départ.'],
      },
    ),
    libre(
      cite(TLFI_SOURCE, SOURCE_DEF),
      ['Tom veut savoir d’où vient un chiffre. Écris le nom de ce qu’il cherche.', SOURCES_INFO],
      [
        ['titre', 'Le titre annonce le sujet. Tom cherche l’origine.'],
        ['photo', 'Une photo ne dit pas d’où vient le chiffre.'],
      ],
      {
        explain: 'Tom cherche la source du chiffre.',
        etapes: ['Repère la question « d’où ? » dans la phrase.', 'Écris le mot qui désigne ce point de départ.'],
      },
    ),
    libre(
      prog(IMAGE_TEXTE),
      [
        'Sur une page, tu compares ce que tu vois et ce que tu lis. Complète : « le lien entre l’… et le texte ».',
        ecritures('image', 'illustration'),
      ],
      [
        ['auteur', 'L’auteur écrit le texte. Ici, tu regardes ce que montre la page.'],
        ['écran', 'L’écran est l’objet. Tu compares ce qu’il montre avec les mots.'],
      ],
      {
        explain: 'On observe le lien entre l’image et le texte.',
        etapes: ['Pense au mot général pour une photo ou un dessin.', 'Choisis un mot qui peut suivre « l’ ».'],
      },
    ),
    libre(
      prog(PRODUIRE),
      [
        'La classe fait lire son journal aux familles. Complète avec un verbe en « dif » : « Elle … le journal. »',
        DIFFUSE,
      ],
      [
        ['cache', 'La classe fait lire le journal : elle ne le cache pas.'],
        ['efface', 'Un journal effacé ne peut plus être lu.'],
      ],
      {
        explain: 'La classe diffuse son journal.',
        etapes: [
          'Regarde qui pourra lire le travail de la classe.',
          'Trouve un verbe qui veut dire « faire connaître ».',
        ],
      },
    ),
    libre(
      cite(TLFI_SOURCE, SOURCE_DEF),
      [
        'Le nom d’un site montre d’où vient un chiffre. Écris le mot de six lettres qui désigne cette origine.',
        ecritures('source', 'la source'),
      ],
      [
        ['titre', 'Le titre annonce le sujet, pas l’origine.'],
        ['légende', 'Une légende explique une image.'],
      ],
      {
        explain: 'Le mot de six lettres est « source ».',
        etapes: [
          'Compte les lettres du mot que tu proposes.',
          'Pense au mot utilisé aussi pour l’eau qui sort de terre.',
        ],
      },
    ),
  ],
  docs: [
    texte(
      'Le journal de la classe',
      [
        'La classe de CM1 prépare un petit journal.',
        'Zoé trouve un chiffre sur le site de la mairie.',
        'Sous le chiffre, elle note le nom du site et la date.',
        'Le journal est ensuite envoyé aux familles.',
      ],
      [
        libre(
          cite(TLFI_SOURCE, SOURCE_DEF),
          ['Zoé montre d’où vient le chiffre. Écris le nom de ce qu’elle indique ainsi.', SOURCES_INFO],
          [
            ['titre', 'Zoé n’écrit pas un titre : elle montre l’origine.'],
            ['date', 'La date dit quand. Le nom du site dit d’où.'],
          ],
          {
            explain: 'Zoé indique sa source.',
            etapes: ['Repère ce que Zoé écrit sous le chiffre.', 'Demande-toi à quoi sert le nom du site.'],
          },
        ),
        libre(
          cite(TLFI_RECEPTEUR, RECEPTEUR_DEF),
          [
            'Les familles lisent le journal. Écris leur rôle dans la communication : « Elles sont les … ».',
            RECEPTEURS_PLURIEL,
          ],
          [
            ['émetteur', 'La classe envoie le journal. Les familles le reçoivent.'],
            ['source', 'La source est l’origine d’une information.'],
          ],
          {
            explain: 'Les familles reçoivent le journal : elles sont les récepteurs.',
            etapes: ['Regarde si les familles envoient ou reçoivent.', 'Écris le nom de ceux qui sont à l’arrivée.'],
          },
        ),
      ],
    ),
    texte(
      'Une photo et un titre',
      [
        'Léo voit un titre : « La neige arrive demain ».',
        'Au-dessus, une photo montre une plage en plein soleil.',
        'Avant de répéter la nouvelle, il regarde qui a écrit la page.',
      ],
      [
        libre(
          cite(TLFI_EMETTEUR, EMETTEUR_DEF),
          ['La personne qui a écrit la page envoie le message. Écris le nom de son rôle.', EMETTEURS],
          [
            ['récepteur', 'Le récepteur reçoit le message. Ici, la personne l’envoie.'],
            ['lecteur', 'Le lecteur lit la page. Il ne l’a pas écrite.'],
          ],
          {
            explain: 'La personne qui écrit la page est l’émetteur.',
            etapes: ['Cherche de qui part le message.', 'Écris le nom de la personne au départ.'],
          },
        ),
        libre(
          cite(TLFI_SOURCE, SOURCE_DEF),
          ['Léo veut savoir d’où vient la nouvelle. Écris le nom de ce qu’il cherche.', SOURCES_INFO],
          [
            ['photo', 'La photo ne dit pas d’où vient la nouvelle.'],
            ['soleil', 'Léo cherche l’origine, pas la météo de la plage.'],
          ],
          {
            explain: 'Léo cherche la source.',
            etapes: ['Regarde ce que Léo vérifie à la fin.', 'Trouve le mot qui dit d’où elle vient.'],
          },
        ),
      ],
    ),
    texte(
      'La vidéo de Sara',
      [
        'Sara filme les plantes du jardin de l’école avec sa classe.',
        'La classe explique ce qu’elle voit, puis met la vidéo sur son blog.',
        'Un parent la regarde le soir.',
      ],
      [
        libre(
          prog(PRODUIRE),
          ['La classe fait connaître sa vidéo. Complète avec un verbe en « dif » : « Elle … son travail. »', DIFFUSE],
          [
            ['cache', 'La vidéo est mise sur le blog : elle n’est pas cachée.'],
            ['efface', 'La vidéo effacée ne pourrait plus être regardée.'],
          ],
          {
            explain: 'La classe diffuse son travail.',
            etapes: ['Repère où la classe met sa vidéo.', 'Trouve un verbe qui veut dire « faire connaître ».'],
          },
        ),
        libre(
          cite(TLFI_RECEPTEUR, RECEPTEUR_DEF),
          ['Le parent regarde la vidéo. Écris le nom de son rôle dans la communication.', RECEPTEURS],
          [
            ['émetteur', 'La classe envoie la vidéo. Le parent la reçoit.'],
            ['auteur', 'Le parent n’a pas fait la vidéo : il la regarde.'],
          ],
          {
            explain: 'Le parent reçoit le message : il est le récepteur.',
            etapes: ['Observe ce que fait le parent le soir.', 'Écris le nom de la personne à l’arrivée.'],
          },
        ),
      ],
    ),
  ],
};

// ——— Notion 3 : respect en ligne ———

// Les énoncés portent déjà l’article (« C’est du … ») : pas de forme avec article.
const HARCELEMENTS = ecritures('harcèlement', 'cyberharcèlement');
const CYBERVIOLENCES = ecritures(...nom('cyberviolence', 'la', 'une', 'de la'), 'cyber-violence', 'cyber violence');
const EMPATHIES = ecritures(...nom('empathie', 'l’', 'de l’'));

const respectEnLigne: Notion = {
  id: 'emcm1-respect-en-ligne',
  title: 'Le respect en ligne',
  version: 7,
  guide: true,
  hint: 'Imagine ce que tu ressentirais en recevant le message.',
  memo: [
    'Une **cyberviolence** est une violence faite avec un écran, comme une insulte envoyée.',
    'Ces actes peuvent entraîner du **harcèlement en ligne**, que la loi punit.',
    'La **civilité** et l’**empathie** aident à respecter les autres sur internet.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'La loi punit le harcèlement commis par le biais d’un support numérique ou électronique.',
      source: 'code-penal-222-33-2-2',
      citation: PENAL_EN_LIGNE,
    },
  ],
  faits: [
    fait(
      prog(CYBER),
      ['Comment appelle-t-on des violences faites avec un écran ?', 'des cyberviolences'],
      [
        ['des désaccords polis', 'Un désaccord poli ne fait pas violence à l’autre.'],
        ['des règles de civilité', 'Les règles de civilité protègent les autres : c’est le contraire.'],
        ['des conseils d’élèves', 'Un conseil d’élèves est une réunion pour discuter et décider.'],
      ],
      [
        'Une violence faite avec un écran est une ',
        ' (mot qui commence par « cyber »).',
        ecritures('cyberviolence', 'cyber-violence', 'cyber violence'),
      ],
      {
        explain: 'Avec un écran, on parle de cyberviolence.',
        etapes: ['Pense à un message qui fait du mal.', 'Cherche le mot qui réunit « cyber » et le mal causé.'],
      },
    ),
    fait(
      prog(CYBER),
      ['Que peuvent entraîner des cyberviolences ?', 'du harcèlement en ligne'],
      [
        ['un débat poli et calme', 'La violence ne rend pas un débat poli.'],
        ['une dispute qui s’arrête toujours seule', 'Les violences peuvent continuer : il ne faut pas attendre.'],
        ['une nouvelle charte de classe', 'Les violences ne fabriquent pas des règles.'],
      ],
      ['Des cyberviolences peuvent entraîner du ', ' en ligne.', ecritures('harcèlement', 'cyberharcèlement')],
      {
        explain: 'Elles peuvent entraîner du harcèlement en ligne.',
        etapes: [
          'Imagine des moqueries qui reviennent encore et encore.',
          'Trouve ce que subit alors la personne visée.',
        ],
      },
    ),
    fait(
      prog(CYBER),
      ['Face aux cyberviolences, que rappelle-t-on ?', 'la règle et le droit'],
      [
        ['l’avis du plus fort', 'Le plus fort ne décide pas de ce qui est permis.'],
        ['les goûts de chacun', 'Les goûts ne disent pas ce qui est interdit.'],
        ['qu’en ligne tout est permis', 'C’est faux : en ligne aussi, il y a des interdits.'],
      ],
      ['Face aux cyberviolences, on rappelle la règle et le ', '.', ['droit']],
      {
        explain: 'On rappelle la règle et le droit.',
        etapes: ['Cherche ce qui fixe les interdits pour tous.', 'Pense au mot de la famille des lois.'],
      },
    ),
    fait(
      cite(ACADEMIE_CIVILITE, CIVILITE_DEF),
      ['Tu restes poli et aimable dans un message. De quoi fais-tu preuve ?', 'de civilité'],
      [
        ['de moquerie', 'Se moquer blesse : ce n’est pas être poli.'],
        ['d’indifférence', 'L’indifférence, c’est ne pas s’intéresser aux autres.'],
        ['de violence', 'La violence fait du mal : c’est le contraire.'],
      ],
      [
        'Rester poli et aimable avec les autres, c’est faire preuve de ',
        ' (mot qui commence par « civ » et finit par « ité »).',
        ecritures('civilité'),
      ],
      {
        explain: 'La politesse envers les autres est de la civilité.',
        etapes: ['Relis les mots « poli » et « aimable ».', 'Cherche le nom de cette façon de se comporter.'],
      },
    ),
    fait(
      prog(MOTEUR),
      ['Qu’est-ce qui peut aider à lutter contre les cyberviolences ?', 'l’empathie'],
      [
        ['l’indifférence', 'Ne pas s’intéresser à l’autre le laisse seul face à la violence.'],
        ['la moquerie', 'La moquerie blesse : elle ajoute de la violence.'],
        ['la rivalité', 'Vouloir battre les autres n’aide pas la personne visée.'],
      ],
      ['Pour lutter contre les cyberviolences, on développe l’', ' (mot qui commence par « em »).', ['empathie']],
      {
        explain: 'L’empathie aide à lutter contre les cyberviolences.',
        etapes: ['Mets-toi à la place de la personne visée.', 'Cherche ce qui aide à comprendre ce qu’elle ressent.'],
      },
    ),
    fait(
      cite(PENAL, PENAL_EN_LIGNE),
      ['Du harcèlement passe par internet. Que dit le Code pénal ?', 'il est puni'],
      [
        ['il est permis car il n’y a pas de coups', 'Le harcèlement peut être puni même sans coups.'],
        ['il ne concerne aucun texte', 'Le Code pénal parle du harcèlement commis en ligne.'],
        ['il dépend des règles d’un jeu', 'Les règles d’un jeu ne remplacent pas la loi.'],
      ],
      ['Le harcèlement en ligne est puni par la ', '.', ['loi', 'justice']],
      {
        explain: 'La loi punit le harcèlement commis en ligne.',
        etapes: [
          'Rappelle-toi qu’internet n’efface pas les interdits.',
          'Pense à ce qui fixe les interdits et les peines.',
        ],
        avance: true,
      },
    ),
  ],
  paires3: [
    ['cyberviolence', 'violence faite avec un écran'],
    ['civilité', 'façon polie de vivre ensemble'],
    ['empathie', 'comprendre ce que l’autre ressent'],
  ],
  paires5: [
    ['cyberviolence', 'violence faite avec un écran'],
    ['civilité', 'façon polie de vivre ensemble'],
    ['empathie', 'comprendre ce que l’autre ressent'],
    ['harcèlement en ligne', 'violences répétées par écran'],
    ['droit', 'ce que la loi garantit'],
  ],
  libres: [
    libre(
      prog(CYBER),
      ['Chaque jour, des élèves envoient des moqueries à Alex. Complète : « C’est du … en ligne. »', HARCELEMENTS],
      [
        ['jeu', 'Alex en souffre : ce n’est pas un jeu.'],
        ['débat', 'Un débat échange des idées. Ici, on vise une personne.'],
        ['violence', 'C’est bien une violence. Ici, elle se répète : il existe un nom plus précis.'],
      ],
      {
        explain: 'Des violences répétées en ligne sont du harcèlement.',
        etapes: ['Remarque que les moqueries reviennent chaque jour.', 'Trouve le nom de cette violence répétée.'],
      },
    ),
    libre(
      prog(CYBER),
      [
        'Un message méchant arrive sur un écran. Dans la leçon, quel nom porte une violence faite avec un écran ?',
        CYBERVIOLENCES,
      ],
      [
        ['information', 'Une information fait connaître quelque chose. Ce message, lui, fait du mal.'],
        ['cyberharcèlement', 'Le harcèlement se répète. Ici, on parle d’un seul message.'],
      ],
      {
        explain: 'C’est une cyberviolence.',
        etapes: ['Pense à une violence qui passe par un écran.', 'Retrouve dans la leçon le nom de cette violence.'],
      },
    ),
    libre(
      cite(ACADEMIE_CIVILITE, CIVILITE_DEF),
      [
        'Nina critique un dessin avec des mots polis. Écris le nom de son attitude : il commence par « civ » et finit par « ité ».',
        CIVILITES,
      ],
      [
        ['rivalité', 'Nina ne cherche pas à battre l’autre : elle reste polie.'],
        ['méchanceté', 'Nina choisit des mots polis : elle n’est pas méchante.'],
      ],
      {
        explain: 'Des mots polis montrent de la civilité.',
        etapes: ['Observe la façon dont Nina parle du dessin.', 'Cherche un mot de la famille de « civil ».'],
      },
    ),
    libre(
      prog(MOTEUR),
      ['Paul se met à la place de Zoé, visée par des moqueries. Écris le nom de cette capacité.', EMPATHIES],
      [
        ['égoïsme', 'L’égoïsme, c’est ne penser qu’à soi. Paul pense à Zoé.'],
        ['indifférence', 'Paul s’intéresse à Zoé : il n’est pas indifférent.'],
      ],
      {
        explain: 'Paul fait preuve d’empathie.',
        etapes: ['Regarde à qui Paul pense.', 'Trouve le mot qui commence par « em ».'],
      },
    ),
    libre(
      prog(CYBER),
      ['Face à des insultes en ligne, on rappelle la règle et le… quoi ? Écris le mot.', ['droit']],
      [
        ['jeu', 'Les insultes ne sont pas un jeu.'],
        ['silence', 'On ne rappelle pas le silence : on dit ce qui est interdit.'],
      ],
      {
        explain: 'On rappelle la règle et le droit.',
        etapes: ['Pense à ce qui dit ce qui est permis.', 'Écris un mot de la famille des lois.'],
      },
    ),
    libre(
      cite(PENAL, PENAL_EN_LIGNE),
      ['Un élève harcèle un autre avec son téléphone. Complète : « La … punit cet acte. »', ['loi', 'justice']],
      [
        ['charte', 'La charte rappelle des règles. Elle ne donne pas de peine.'],
        ['classe', 'La classe peut aider, mais ce n’est pas elle qui punit.'],
      ],
      {
        explain: 'La loi punit le harcèlement en ligne.',
        etapes: ['Pense à la grande règle qui vaut dans tout le pays.', 'Écris le mot qui peut suivre « La ».'],
      },
    ),
  ],
  docs: [
    texte(
      'Le groupe de messages',
      [
        'Un groupe de messages réunit des élèves de la classe.',
        'Chaque soir, plusieurs élèves y envoient des moqueries à Sacha.',
        'Sacha n’ose plus ouvrir son écran.',
      ],
      [
        libre(
          prog(CYBER),
          ['Les moqueries se répètent contre Sacha. Complète : « C’est du … en ligne. »', HARCELEMENTS],
          [
            ['travail', 'Un travail de groupe aide à apprendre. Ici, on blesse Sacha.'],
            ['jeu', 'Sacha en souffre : ce n’est pas un jeu.'],
          ],
          {
            explain: 'Des moqueries répétées en ligne sont du harcèlement.',
            etapes: ['Repère le rythme des messages et leur cible.', 'Trouve le nom de cette violence répétée.'],
          },
        ),
        libre(
          prog(CYBER),
          [
            'Un seul message blessant passe par un écran. Dans la leçon, quel nom porte une violence faite avec un écran ?',
            CYBERVIOLENCES,
          ],
          [
            ['civilité', 'La civilité est polie. Ces messages blessent.'],
            ['cyberharcèlement', 'Le harcèlement se répète. Ici, on parle d’un seul message.'],
          ],
          {
            explain: 'Ce message est une cyberviolence.',
            etapes: ['Observe par où passe ce message.', 'Retrouve dans la leçon le nom de cette violence.'],
          },
        ),
      ],
    ),
    texte(
      'Deux commentaires',
      [
        'Sous un dessin, Yanis écrit : « Nul ! Tu ne sais rien faire ! »',
        'Lina écrit : « J’aime les couleurs. Le fond me plaît moins. »',
        'La maîtresse demande à Yanis ce que ressent le dessinateur.',
      ],
      [
        libre(
          cite(ACADEMIE_CIVILITE, CIVILITE_DEF),
          [
            'La leçon cite deux aides pour respecter les autres : l’empathie et une autre. Lina montre cette autre aide. Écris ce mot de la leçon, qui commence par « civ » et finit par « ité ».',
            CIVILITES,
          ],
          [
            ['empathie', 'L’empathie est déjà citée. Il faut trouver la deuxième aide.'],
            ['politesse', 'Lina est polie, c’est vrai. La leçon donne un autre nom à cette aide.'],
          ],
          {
            explain: 'Lina fait preuve de civilité.',
            etapes: ['Compare les mots de Lina et ceux de Yanis.', 'Retrouve les deux aides citées dans la leçon.'],
          },
        ),
        libre(
          prog(MOTEUR),
          ['Yanis doit comprendre ce que ressent l’autre. Écris le nom de cette capacité.', EMPATHIES],
          [
            ['égoïsme', 'L’égoïsme, c’est ne penser qu’à soi.'],
            ['moquerie', 'La moquerie ne cherche pas à comprendre l’autre.'],
          ],
          {
            explain: 'Comprendre ce que l’autre ressent, c’est l’empathie.',
            etapes: ['Relis la question de la maîtresse.', 'Trouve le mot qui commence par « em ».'],
          },
        ),
      ],
    ),
    texte(
      'La photo transformée',
      [
        'Un élève transforme la photo de Théo pour faire rire.',
        'Il l’envoie à tout un groupe, avec des mots blessants.',
        'Théo est très triste. La maîtresse réunit les élèves.',
      ],
      [
        libre(
          prog(CYBER),
          [
            'La maîtresse rappelle la règle. Que rappelle-t-elle aussi ? Complète : « le … » (le mot pour ce que la loi permet).',
            ['droit'],
          ],
          [
            ['jeu', 'Ce geste blesse Théo : la maîtresse ne parle pas de jeu.'],
            ['dessin', 'Le problème n’est pas le dessin, mais ce qui est interdit.'],
          ],
          {
            explain: 'Elle rappelle le droit.',
            etapes: ['Pense à ce que la loi permet et garantit.', 'Écris un mot de la famille des lois.'],
          },
        ),
        libre(
          prog(CYBER),
          [
            'Le geste de l’élève passe par un écran et blesse. Écris le nom de cette violence, en un mot.',
            CYBERVIOLENCES,
          ],
          [
            ['civilité', 'La civilité respecte les autres : ce geste fait l’inverse.'],
            ['information', 'Cette photo ne sert pas à informer : elle blesse.'],
            ['harcèlement', 'Le harcèlement se répète. Ici, un seul geste est décrit.'],
            ['cyberharcèlement', 'Le cyberharcèlement se répète. Ici, un seul message est envoyé.'],
          ],
          {
            explain: 'Ce geste est une cyberviolence.',
            etapes: ['Observe comment la photo circule.', 'Écris le nom de cette violence, en un seul mot.'],
          },
        ),
      ],
    ),
  ],
};

// ——— Notion 4 : alerter (signaler un danger) ———

const SECURITES = ecritures(...nom('sécurité', 'la', 'en'), 'sûreté', 'lieu sûr', 'en lieu sûr');
const DANGERS = ecritures(
  ...nom('danger', 'le', 'un'),
  'risque',
  'le risque',
  'un risque',
  'menace',
  'la menace',
  'une menace',
);

const alerter: Notion = {
  id: 'emcm1-signaler',
  title: 'Alerter et se mettre en sécurité',
  version: 3,
  guide: true,
  hint: 'Pense aux trois gestes face à un danger.',
  memo: [
    'Face à un **danger**, reconnais-le : **alerter** fait ensuite venir de l’aide.',
    'Mets-toi aussi en **sécurité**, par exemple en fermant une page qui fait peur.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Si tu vois un danger, alerter sert à avertir une personne pour qu’une aide puisse arriver.',
      source: 'cnrtl-alerter',
      citation: ALERTER_DEF,
    },
  ],
  faits: [
    fait(
      cite(TLFI_ALERTER, ALERTER_DEF),
      ['Que veut dire « alerter » une personne ?', 'l’avertir d’un danger'],
      [
        ['la laisser sans nouvelles', 'Sans nouvelles, la personne ne peut pas aider.'],
        ['lui cacher le problème', 'Cacher le problème empêche d’agir.'],
        ['se moquer de sa peur', 'Se moquer n’apporte aucune aide.'],
      ],
      ['Alerter une personne, c’est l’', ' d’un danger.', ecritures('avertir', 'informer')],
      {
        explain: 'Alerter, c’est avertir d’un danger.',
        etapes: [
          'Imagine que tu vois un problème et qu’un adulte l’ignore.',
          'Trouve ce qui lui fait connaître le problème.',
        ],
      },
    ),
    fait(
      prog(ALERTER),
      ['Devant un danger, que faut-il d’abord savoir faire ?', 'le reconnaître'],
      [
        ['le filmer', 'Filmer n’aide pas. D’abord, on comprend qu’il y a un danger.'],
        ['le cacher', 'Un danger caché reste un danger.'],
        ['l’oublier', 'Oublier ne protège personne.'],
      ],
      [
        'Pour réagir à temps, il faut d’abord savoir ',
        ' le danger (verbe qui commence par « rec »).',
        ecritures('reconnaître', 'le reconnaître'),
      ],
      {
        explain: 'On commence par reconnaître le danger.',
        etapes: [
          'Pense au tout premier moment, avant d’agir.',
          'Cherche ce qui permet de comprendre qu’il y a un problème.',
        ],
      },
    ),
    fait(
      prog(ALERTER),
      ['Tu as reconnu un danger. Quel geste fait venir de l’aide ?', 'alerter'],
      [
        ['attendre que ça passe', 'Attendre laisse le danger continuer.'],
        ['garder le secret', 'Un secret empêche les autres de t’aider.'],
        ['répondre par des insultes', 'Les insultes aggravent le problème.'],
      ],
      [
        'Face à un danger, on le reconnaît, on ',
        ' (verbe qui commence par « al ») et on se met en sécurité.',
        ['alerte'],
      ],
      {
        explain: 'Le geste qui fait venir de l’aide est d’alerter.',
        etapes: [
          'Demande-toi comment une autre personne peut savoir.',
          'Trouve le geste qui fait connaître le problème.',
        ],
      },
    ),
    fait(
      prog(ALERTER),
      ['Que fais-tu aussi pour te protéger d’un danger ?', 'je me mets en sécurité'],
      [
        ['je reste tout près pour regarder', 'Rester près du danger ne protège pas.'],
        ['je donne mon mot de passe', 'Donner son mot de passe crée un nouveau risque.'],
        ['je garde tout pour moi', 'Se taire laisse seul face au danger.'],
      ],
      ['Face à un danger, on se met en ', '.', ecritures('sécurité', 'sûreté', 'lieu sûr')],
      {
        explain: 'On se met en sécurité.',
        etapes: ['Pense à ce que tu fais quand tu t’éloignes.', 'Cherche ce qui te met à l’abri.'],
      },
    ),
    fait(
      cite(TLFI_ALERTER, ALERTER_DEF),
      ['Pourquoi avertit-on une personne d’un danger ?', 'pour qu’une aide puisse arriver'],
      [
        ['pour gagner un point', 'Alerter n’est pas un jeu avec des points.'],
        ['pour faire peur à tout le monde', 'Le but est d’aider, pas d’effrayer.'],
        ['pour garder le secret à deux', 'Un secret ne fait pas venir d’aide.'],
      ],
      ['On alerte une personne pour qu’elle puisse apporter de l’', '.', ['aide']],
      {
        explain: 'On alerte pour que l’aide arrive.',
        etapes: ['Pense à ce que peut faire la personne avertie.', 'Cherche le but utile de ce geste.'],
      },
    ),
    fait(
      prog(ALERTER),
      [
        'D’après le programme, quelles situations faut-il savoir reconnaître avant d’alerter ?',
        'les situations de danger',
      ],
      [
        ['les situations de jeu', 'Un jeu calme ne demande pas d’alerter.'],
        ['les situations de désaccord poli', 'Un désaccord poli n’est pas forcément un danger.'],
        ['les situations de travail terminé', 'Un travail fini ne demande pas d’alerter.'],
      ],
      ['On reconnaît une situation de ', ', puis on alerte.', ecritures('danger', 'risque', 'détresse', 'crise')],
      {
        explain: 'Il faut reconnaître les situations de danger.',
        etapes: ['Demande-toi dans quel cas on appelle à l’aide.', 'Cherche la situation qui peut faire du mal.'],
        avance: true,
      },
    ),
  ],
  paires3: [
    ['alerter', 'avertir d’un danger'],
    ['danger', 'ce qui peut faire du mal'],
    ['sécurité', 'être à l’abri'],
  ],
  paires5: [
    ['alerter', 'avertir d’un danger'],
    ['danger', 'ce qui peut faire du mal'],
    ['sécurité', 'être à l’abri'],
    ['signaler', 'dire que quelque chose n’est pas normal'],
    ['reconnaître', 'comprendre qu’il y a un problème'],
  ],
  libres: [
    libre(
      cite(TLFI_ALERTER, ALERTER_DEF),
      [
        'Zoé voit un camarade en danger et prévient un adulte. Écris le verbe de son geste, qui commence par « al ».',
        ['alerter', 'alerte', 'elle alerte'],
      ],
      [
        ['aller', 'Aller voir ne dit pas que Zoé avertit quelqu’un.'],
        ['attendre', 'Zoé n’attend pas : elle prévient.'],
      ],
      {
        explain: 'Zoé alerte un adulte.',
        etapes: ['Regarde ce que Zoé fait savoir à l’adulte.', 'Écris un verbe de la famille de « alarme ».'],
      },
    ),
    libre(
      prog(ALERTER),
      ['Sam ferme une page qui fait peur et va près d’un adulte. Complète : « Il se met en … ».', SECURITES],
      [
        ['colère', 'La colère ne protège pas.'],
        ['retard', 'Sam ne parle pas d’horaire : il se protège.'],
      ],
      {
        explain: 'Sam se met en sécurité.',
        etapes: ['Observe pourquoi Sam s’éloigne de la page.', 'Écris le mot qui veut dire « à l’abri ».'],
      },
    ),
    libre(
      prog(ALERTER),
      ['Quel nom donne-t-on à ce qui peut te faire du mal ? Écris-le.', DANGERS],
      [
        ['jeu', 'Un jeu sert à s’amuser.'],
        ['règle', 'Une règle protège, elle ne menace pas.'],
      ],
      {
        explain: 'C’est un danger.',
        etapes: ['Pense à une situation où il faut appeler à l’aide.', 'Écris le nom de cette chose à éviter.'],
      },
    ),
    libre(
      cite(TLFI_ALERTER, ALERTER_DEF),
      [
        'Une image te fait peur. Complète avec un verbe qui commence par « al » : « J’… un adulte. »',
        ['alerte', 'j’alerte'],
      ],
      [
        ['ignore', 'Ignorer l’adulte te laisse seul.'],
        ['évite', 'Éviter l’adulte ne fait pas venir d’aide.'],
      ],
      {
        explain: 'J’alerte un adulte.',
        etapes: ['Demande-toi comment faire savoir ton problème.', 'Trouve un verbe qui peut suivre « J’ ».'],
      },
    ),
    libre(
      prog(ALERTER),
      [
        'Écris le premier verbe, qui commence par « rec » : « … le danger, alerter, se mettre en sécurité ».',
        ecritures('reconnaître'),
      ],
      [
        ['ignorer', 'Ignorer le danger empêche d’agir.'],
        ['filmer', 'Filmer ne permet pas de se protéger.'],
      ],
      {
        explain: 'Le premier geste est de reconnaître le danger.',
        etapes: [
          'Pense à ce qu’il faut faire avant de prévenir.',
          'Écris un verbe qui veut dire « comprendre qu’il est là ».',
        ],
      },
    ),
    libre(
      cite(TLFI_ALERTER, ALERTER_DEF),
      [
        'Lou parle à son maître d’un message anormal. Complète avec un verbe en « sig » : « Elle … ce message. »',
        ['signale', 'elle signale'],
      ],
      [
        ['cache', 'Lou montre le message : elle ne le cache pas.'],
        ['efface', 'Si elle l’efface, le maître ne peut pas le voir.'],
      ],
      {
        explain: 'Lou signale ce message.',
        etapes: ['Regarde ce que Lou fait avec le message.', 'Trouve un verbe qui veut dire « faire remarquer ».'],
      },
    ),
  ],
  docs: [
    texte(
      'Un message qui fait peur',
      [
        'Sur la page de la classe, Ilan lit un message adressé à Tess.',
        'Le message dit : « Je vais te faire du mal ! »',
        'Ilan montre tout de suite l’écran à son enseignante.',
      ],
      [
        libre(
          cite(TLFI_ALERTER, ALERTER_DEF),
          [
            'Ilan prévient un adulte. Écris le verbe de son geste, qui commence par « al ».',
            ['alerter', 'alerte', 'il alerte'],
          ],
          [
            ['attendre', 'Ilan agit tout de suite.'],
            ['aller', 'Ilan ne se déplace pas seulement : il fait savoir le problème.'],
          ],
          {
            explain: 'Ilan alerte son enseignante.',
            etapes: ['Repère à qui Ilan montre l’écran.', 'Écris un verbe de la famille de « alarme ».'],
          },
        ),
        libre(
          prog(ALERTER),
          [
            'Tess pourrait subir du mal. Complète : « C’est une situation de … ».',
            ecritures('danger', 'risque', 'détresse', 'crise'),
          ],
          [
            ['jeu', 'La menace n’est pas un jeu.'],
            ['travail', 'Le message ne parle pas d’un travail.'],
          ],
          {
            explain: 'C’est une situation de danger.',
            etapes: ['Relis les mots du message.', 'Trouve le nom de ce qui menace Tess.'],
          },
        ),
      ],
    ),
    texte(
      'Une page inconnue',
      [
        'En cherchant un exposé, Mina ouvre une page inconnue.',
        'Une image lui fait très peur.',
        'Elle ferme la page, puis elle va voir son père.',
      ],
      [
        libre(
          prog(ALERTER),
          ['Mina s’éloigne de ce qui lui fait peur. Complète : « Elle se met en … ».', SECURITES],
          [
            ['colère', 'La colère ne protège pas.'],
            ['route', 'Mina ne part pas en voyage : elle se protège.'],
          ],
          {
            explain: 'Mina se met en sécurité.',
            etapes: ['Observe le premier geste de Mina avec la page.', 'Écris le mot qui veut dire « à l’abri ».'],
          },
        ),
        libre(
          cite(TLFI_ALERTER, ALERTER_DEF),
          [
            'Mina fait venir de l’aide. Complète avec un verbe qui commence par « al » : « Elle … son père. »',
            ['alerte', 'elle alerte'],
          ],
          [
            ['évite', 'Mina va vers son père : elle ne l’évite pas.'],
            ['oublie', 'Elle pense justement à lui.'],
          ],
          {
            explain: 'Mina alerte son père.',
            etapes: ['Repère vers qui Mina se tourne.', 'Trouve un verbe qui veut dire « faire savoir un problème ».'],
          },
        ),
      ],
    ),
    texte(
      'À la sortie',
      [
        'Devant l’école, Karim voit un petit enfant qui court vers la route.',
        'Il crie : « Attention ! » et appelle la dame qui fait traverser.',
        'Puis il reste sur le trottoir.',
      ],
      [
        libre(
          prog(ALERTER),
          ['Karim comprend vite. Complète avec un mot qui commence par « rec » : « Il a … le danger. »', ['reconnu']],
          [
            ['ignoré', 'Karim réagit : il n’a pas ignoré le danger.'],
            ['créé', 'Karim ne provoque pas le danger.'],
          ],
          {
            explain: 'Karim a reconnu le danger.',
            etapes: ['Regarde ce que Karim comprend avant de crier.', 'Écris le participe passé du premier geste.'],
          },
        ),
        libre(
          prog(ALERTER),
          ['Karim reste loin des voitures, sur le trottoir. Complète : « Il se met en … ».', SECURITES],
          [
            ['retard', 'Karim ne parle pas d’horaire : il se protège.'],
            ['colère', 'La colère ne protège pas.'],
          ],
          {
            explain: 'Karim se met en sécurité.',
            etapes: ['Observe où Karim reste à la fin.', 'Écris le mot qui veut dire « à l’abri ».'],
          },
        ),
      ],
    ),
  ],
};

// ——— Notion 5 : sobriété numérique et déconnexion ———

const SOBRIETES = ecritures(...nom('sobriété', 'la', 'une'), 'sobriété numérique', 'la sobriété numérique');
const ENERGIES = ecritures(...nom('énergie', 'l’', 'd’', 'de l’'));
const ENVIRONNEMENTS = ecritures(...nom('environnement', 'l’'));

const sobriete: Notion = {
  id: 'emcm1-sobriete-numerique',
  title: 'La sobriété numérique et la déconnexion',
  version: 3,
  guide: true,
  hint: 'Pense à ce que consomment les appareils et à tes pauses.',
  memo: [
    'La **sobriété numérique**, c’est utiliser le numérique avec mesure pour consommer moins.',
    'Un **serveur** consomme de l’énergie pour envoyer des pages, comme des vidéos.',
    'La **déconnexion** est une pause importante pour ta santé.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Les serveurs et les applications consomment de l’énergie.',
      source: 'emc-2024',
      citation: SOBRIETE,
    },
  ],
  faits: [
    fait(
      prog(SOBRIETE),
      ['Sur quoi les usages du numérique ont-ils aussi des conséquences ?', 'sur l’environnement'],
      [
        ['seulement sur la couleur des écrans', 'Les effets du numérique vont bien plus loin que l’écran.'],
        ['sur rien du tout', 'Les appareils et les serveurs consomment de l’énergie.'],
        ['seulement sur les notes de la classe', 'Le programme parle d’effets sur la nature autour de nous.'],
      ],
      ['Nos usages du numérique ont des effets sur l’', ' (mot qui commence par « env »).', ecritures('environnement')],
      {
        explain: 'Le numérique a des effets sur l’environnement.',
        etapes: [
          'Pense à la nature autour de nous.',
          'Cherche ce qui peut être touché par la consommation des appareils.',
        ],
      },
    ),
    fait(
      prog(SOBRIETE),
      ['Que consomment les serveurs et les applications ?', 'de l’énergie'],
      [
        ['seulement du papier', 'Un serveur ne fonctionne pas avec du papier.'],
        ['rien, car on ne les voit pas', 'Même cachés, ils consomment.'],
        ['seulement de la place sur la table', 'La question porte sur ce qu’ils utilisent pour fonctionner.'],
      ],
      ['Les serveurs et les applications consomment de l’', ' (mot qui commence par « én »).', ecritures('énergie')],
      {
        explain: 'Ils consomment de l’énergie.',
        etapes: ['Demande-toi ce qu’il faut pour faire marcher une machine.', 'Cherche ce qu’une machine utilise.'],
      },
    ),
    fait(
      prog(SOBRIETE),
      ['Comment appelle-t-on un usage mesuré du numérique, pour consommer moins ?', 'la sobriété numérique'],
      [
        ['la déconnexion numérique', 'La déconnexion est une coupure. Ici, on utilise, mais avec mesure.'],
        ['le civisme numérique', 'Le civisme numérique vise le bien de tous : le mot est plus large.'],
        ['la mémoire numérique', 'La mémoire garde des fichiers. Elle ne parle pas de mesure.'],
      ],
      [
        'Utiliser le numérique avec mesure, c’est la ',
        ' numérique (mot qui commence par « so »).',
        ecritures('sobriété'),
      ],
      {
        explain: 'C’est la sobriété numérique.',
        etapes: ['Pense à éteindre ce que tu n’utilises pas.', 'Cherche le nom de cet usage mesuré.'],
      },
    ),
    fait(
      cite(TLFI_SOBRIETE, SOBRIETE_DEF),
      ['Quel sens peut avoir le mot « sobriété » ?', 'la mesure'],
      [
        ['la vitesse', 'La vitesse parle de rapidité.'],
        ['l’excès', 'L’excès est le contraire : il y en a trop.'],
        ['le bruit', 'Le bruit est un son gênant.'],
      ],
      ['La sobriété, c’est faire les choses avec ', ' (le contraire de « excès »).', ecritures('mesure', 'modération')],
      {
        explain: 'La sobriété est une forme de mesure.',
        etapes: ['Imagine quelqu’un qui ne prend que ce qu’il faut.', 'Cherche le mot qui veut dire « sans trop ».'],
        avance: true,
      },
    ),
    fait(
      prog(DECONNEXION),
      ['Quel droit parle de couper le lien avec le numérique ?', 'le droit à la déconnexion'],
      [
        ['le droit de vote', 'Le droit de vote sert à choisir des représentants.'],
        ['le droit à l’image', 'Le droit à l’image protège les photos d’une personne.'],
        ['le droit à l’instruction', 'Le droit à l’instruction permet d’apprendre.'],
      ],
      [
        'Le droit à la ',
        ' numérique est important pour la santé (le contraire de « connexion »).',
        ecritures('déconnexion'),
      ],
      {
        explain: 'C’est le droit à la déconnexion.',
        etapes: ['Pense au moment où l’on éteint et où l’on fait autre chose.', 'Trouve le nom de cette coupure.'],
      },
    ),
    fait(
      prog(DECONNEXION),
      ['Pourquoi la déconnexion est-elle importante ?', 'pour la santé mentale et physique'],
      [
        ['pour consommer plus d’énergie', 'Couper le numérique ne demande pas plus d’énergie.'],
        ['pour recevoir plus de messages', 'Pendant une coupure, on ne cherche pas plus de messages.'],
        ['seulement pour la batterie', 'Le programme parle d’abord de la santé des personnes.'],
      ],
      ['La déconnexion est importante pour la santé mentale et ', '.', ['physique', 'corporelle']],
      {
        explain: 'La déconnexion est importante pour la santé de la tête et du corps.',
        etapes: [
          'Pense à ta tête et à ton corps après un long moment d’écran.',
          'Cherche ce qui concerne à la fois la tête et le corps.',
        ],
      },
    ),
  ],
  paires3: [
    ['sobriété numérique', 'utiliser avec mesure'],
    ['déconnexion', 'pause sans numérique'],
    ['serveur', 'ordinateur qui envoie des pages'],
  ],
  paires5: [
    ['sobriété numérique', 'utiliser avec mesure'],
    ['déconnexion', 'pause sans numérique'],
    ['serveur', 'ordinateur qui envoie des pages'],
    ['énergie', 'ce que consomment les appareils'],
    ['environnement', 'la nature autour de nous'],
  ],
  libres: [
    libre(
      prog(SOBRIETE),
      [
        'Léa utilise sa tablette avec mesure pour moins consommer. Écris le nom de ce choix, qui commence par « so ».',
        SOBRIETES,
      ],
      [
        ['solitude', 'La solitude, c’est être seul.'],
        ['solidarité', 'La solidarité, c’est s’entraider.'],
      ],
      {
        explain: 'Léa choisit la sobriété.',
        etapes: ['Regarde pourquoi Léa limite son usage.', 'Écris un nom qui veut dire « avec mesure ».'],
      },
    ),
    libre(
      prog(DECONNEXION),
      [
        'Tom veut couper avec le numérique pour se reposer. Complète : « le droit à la … ».',
        ecritures('déconnexion', 'déconnexion numérique'),
      ],
      [
        ['connexion', 'La connexion relie au numérique : Tom veut le contraire.'],
        ['consommation', 'La consommation parle de ce qu’on utilise.'],
      ],
      {
        explain: 'Tom pense au droit à la déconnexion.',
        etapes: ['Observe ce que Tom veut couper.', 'Écris le contraire de « connexion ».'],
      },
    ),
    libre(
      prog(SOBRIETE),
      ['Les serveurs consomment quelque chose pour fonctionner. Écris ce mot, qui commence par « én ».', ENERGIES],
      [
        ['papier', 'Un serveur ne fonctionne pas avec du papier.'],
        ['nourriture', 'Un serveur est une machine : il ne mange pas.'],
      ],
      {
        explain: 'Les serveurs consomment de l’énergie.',
        etapes: ['Pense à ce qu’il faut à une machine branchée.', 'Écris le nom de ce qu’elle utilise.'],
      },
    ),
    libre(
      prog(SOBRIETE),
      [
        'Quel nom porte le gros ordinateur qui garde et envoie des pages web ? Écris-le.',
        ecritures(...nom('serveur', 'le', 'un')),
      ],
      [
        ['clavier', 'Le clavier sert à écrire.'],
        ['navigateur', 'Le navigateur affiche les pages sur ton appareil.'],
      ],
      {
        explain: 'C’est un serveur.',
        etapes: ['Rappelle-toi la machine qui « sert » les pages.', 'Écris son nom, de la famille de « servir ».'],
      },
    ),
    libre(
      prog(SOBRIETE),
      [
        'La nature autour de nous subit aussi les effets du numérique. Écris son autre nom, qui commence par « env ».',
        ENVIRONNEMENTS,
      ],
      [
        ['enveloppe', 'Une enveloppe sert à envoyer une lettre.'],
        ['envie', 'Une envie est un désir.'],
      ],
      {
        explain: 'C’est l’environnement.',
        etapes: ['Pense à tout ce qui nous entoure dehors.', 'Écris un mot long de la famille de « environ ».'],
      },
    ),
    libre(
      prog(DECONNEXION),
      [
        'La déconnexion compte pour la tête et le corps. Complète : « la santé mentale et … ».',
        ['physique', 'corporelle'],
      ],
      [
        ['numérique', '« Numérique » parle des écrans, pas du corps.'],
        ['scolaire', '« Scolaire » parle de l’école, pas du corps.'],
      ],
      {
        explain: 'Elle compte pour la santé de la tête et du corps.',
        etapes: ['Repère le mot « corps » dans la phrase.', 'Écris l’adjectif qui parle du corps.'],
      },
    ),
  ],
  docs: [
    texte(
      'La tablette de Rose',
      [
        'Rose laisse sa tablette allumée toute la nuit.',
        'Des vidéos continuent de défiler pour personne.',
        'Son frère lui propose de l’éteindre avant de dormir.',
      ],
      [
        libre(
          prog(SOBRIETE),
          [
            'Le frère veut un usage avec mesure, pour moins consommer. Écris son nom, qui commence par « so ».',
            SOBRIETES,
          ],
          [
            ['solitude', 'La solitude, c’est être seul.'],
            ['sommeil', 'Rose va dormir, mais le nom cherché parle de mesure.'],
          ],
          {
            explain: 'Le frère propose la sobriété.',
            etapes: ['Regarde ce que le frère veut éviter.', 'Écris un nom qui veut dire « avec mesure ».'],
          },
        ),
        libre(
          prog(SOBRIETE),
          [
            'Les vidéos viennent de gros ordinateurs qui gardent et envoient. Écris leur nom.',
            ecritures(...nom('serveurs', 'les', 'des'), 'serveur', 'un serveur', 'le serveur'),
          ],
          [
            ['claviers', 'Les claviers servent à écrire.'],
            ['écrans', 'Les écrans montrent les images. Ils ne les envoient pas.'],
          ],
          {
            explain: 'Les vidéos viennent de serveurs.',
            etapes: [
              'Imagine le trajet d’une vidéo jusqu’à la tablette.',
              'Écris le nom des machines qui « servent » les vidéos.',
            ],
          },
        ),
      ],
    ),
    texte(
      'La pause de Karim',
      [
        'Après l’école, Karim joue trois heures sur sa console.',
        'Il a mal à la tête et ne veut plus bouger.',
        'Sa mère lui propose d’aller jouer dehors, sans écran.',
      ],
      [
        libre(
          prog(DECONNEXION),
          ['Karim peut couper avec le numérique. Complète : « le droit à la … numérique ».', ecritures('déconnexion')],
          [
            ['connexion', 'La connexion relie au numérique : c’est le contraire.'],
            ['console', 'La console est l’appareil, pas la coupure.'],
          ],
          {
            explain: 'C’est le droit à la déconnexion.',
            etapes: ['Compare le jeu sur console et le jeu dehors.', 'Écris le contraire de « connexion ».'],
          },
        ),
        libre(
          prog(DECONNEXION),
          ['Cette pause aide sa tête et son corps. Complète : « la santé mentale et … ».', ['physique', 'corporelle']],
          [
            ['numérique', '« Numérique » parle des écrans, pas du corps.'],
            ['scolaire', '« Scolaire » parle de l’école, pas du corps.'],
          ],
          {
            explain: 'La pause aide la tête et le corps.',
            etapes: ['Repère le mot « corps » dans la question.', 'Écris l’adjectif qui parle du corps.'],
          },
        ),
      ],
    ),
    texte(
      'L’exposé de Jade',
      [
        'Pour son exposé, Jade veut revoir dix fois la même vidéo en ligne.',
        'La maîtresse conseille de noter les idées dès la première fois.',
        'Ainsi, les appareils travaillent moins.',
      ],
      [
        libre(
          prog(SOBRIETE),
          [
            'Les appareils travaillent moins. Que consomment-ils moins ? Écris le mot qui commence par « én ».',
            ENERGIES,
          ],
          [
            ['papier', 'Les vidéos en ligne ne demandent pas de papier.'],
            ['temps', 'La question porte sur ce qu’une machine consomme pour marcher.'],
          ],
          {
            explain: 'Ils consomment moins d’énergie.',
            etapes: ['Pense à ce qu’il faut à une machine branchée.', 'Écris le nom de ce qu’elle utilise.'],
          },
        ),
        libre(
          prog(SOBRIETE),
          [
            'Moins consommer ménage la nature autour de nous. Écris son autre nom, qui commence par « env ».',
            ENVIRONNEMENTS,
          ],
          [
            ['enveloppe', 'Une enveloppe sert à envoyer une lettre.'],
            ['envie', 'Une envie est un désir.'],
          ],
          {
            explain: 'La nature autour de nous est l’environnement.',
            etapes: ['Pense à tout ce qui nous entoure dehors.', 'Écris un mot long de la famille de « environ ».'],
          },
        ),
      ],
    ),
  ],
};

export const CIVISME_NUMERIQUE_SKILLS: readonly Skill[] = [
  reglesEnLigne,
  chercherInformation,
  respectEnLigne,
  alerter,
  sobriete,
].map(notion);
