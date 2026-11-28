import type { Skill } from '../types.ts';
import { notion, type Notion } from './kit.ts';

/**
 * CM1, « Faire société » (lot em-cm1-01, repris). Les faits citent le programme d'EMC du 13 juin 2024
 * (registre `emc-2024`), la Déclaration de 1789, la Charte des droits de l'Union européenne ou un
 * dictionnaire institutionnel, avec la citation exacte ; les textes à lire du niveau 5 sont écrits pour
 * l'exercice (personnages inventés). Les symboles de la République ne sont pas au programme de CM1
 * (CE1 et CM2) : la notion « fraternité et empathie », au programme de CM1, les remplace.
 * Chaque explication tient en trois bulles qui disent quoi faire (docs/contenus/README.md §3).
 */

const CIVISME =
  'Définir le civisme comme l’action d’un individu en fonction du bien public et dans le respect des règles';
const NUANCE =
  'exprimer ses opinions personnelles tout en tenant compte de la sensibilité des autres (nuancer son propos, modérer son attitude)';
const DISCRIMINATION =
  'identifier des situations dans lesquelles l’égalité n’est pas respectée et des situations de discrimination ou d’atteintes à la personne d’autrui';
const TOLERANCE = 'tolérance envers autrui et ses idées en dehors de la camaraderie et de l’amitié';
const VOTE =
  'Exposer les principes généraux de la démocratie en France en abordant les notions de citoyenneté, de vote et de participation aux décisions';
const ARTICLES = 'Expliciter les articles 3, 6 et 16 de la Déclaration des droits de l’homme et du citoyen (DDHC)';
const SCOLAIRE = 'articuler une réflexion sur la démocratie scolaire (conseils d’élèves, conseils de classe, etc.)';
const LOI_POUR_TOUS = 'Elle doit être la même pour tous, soit qu’elle protège, soit qu’elle punisse.';
const EGAUX = 'Les hommes naissent et demeurent libres et égaux en droits.';
const NUIRE = 'identifier les incivilités et comprendre pourquoi elles nuisent à la vie en commun';
const POLITESSE_CIVISME =
  'Montrer comment la politesse fait partie du civisme par la connaissance volontaire des règles et le respect des autres qu’elle implique';
const DIVERSITE =
  'développer chez l’élève le respect de son intégrité personnelle et de celle des autres, dans leur diversité (croyances, convictions, etc.)';
const CHOIX = 'permettant à chacun d’assumer ses choix et de respecter ceux des autres';
const FRATERNITE = 'Comprendre la notion de fraternité, valeur et principe de la République';
const MOTEUR =
  'développer l’empathie comme moteur pour lutter contre les discriminations, la violence physique ou verbale, le harcèlement, les cyberviolences';
const INCIVILITE_DEF = 'Paroles, actions dénotant une absence de courtoisie, de politesse.';
const POLITESSE_DEF = 'Respect des bonnes manières, des règles de la bienséance; bonne éducation.';
const CIVILITE_DEF = 'Observation des règles du savoir-vivre, respect des convenances qui régissent la vie en société.';
const DISCRIMINATION_DEF =
  'Traitement différencié, inégalitaire, appliqué à des personnes sur la base de critères variables.';
const DIGNITE_DEF = 'Valeur éminente, excellence qui doit commander le respect. La dignité de la personne humaine.';
const CHARTE_ARTICLE_1 = 'Article 1 Dignité humaine La dignité humaine est inviolable.';
const TOLERANCE_DEF =
  'disposition à admettre chez les autres une manière d’être, de penser, d’agir différente de la sienne';
const EMPATHIE_DEF = 'Capacité de s’identifier à autrui, d’éprouver ce qu’il éprouve.';
const EGOISME_DEF =
  'Attitude ou conduite de celui qui, le plus souvent consciemment, ne se préoccupe que de son intérêt ou de son plaisir propre au détriment ou au mépris de celui d’autrui.';
const ALTRUISME_DEF = 'Disposition bienveillante à l’égard des autres, fondée sur la sympathie.';

const DDHC = { id: 'ddhc-1789', label: 'la Déclaration de 1789' } as const;
const TLFI_INCIVILITE = { id: 'cnrtl-incivilite', label: 'le dictionnaire' } as const;
const TLFI_POLITESSE = { id: 'cnrtl-politesse', label: 'le dictionnaire' } as const;
const TLFI_CIVILITE = { id: 'cnrtl-civilite', label: 'le dictionnaire' } as const;
const TLFI_DISCRIMINATION = { id: 'cnrtl-discrimination', label: 'le dictionnaire' } as const;
const ACADEMIE_DIGNITE = { id: 'academie-dignite', label: 'le dictionnaire' } as const;
const TLFI_TOLERANCE = { id: 'cnrtl-tolerance', label: 'le dictionnaire' } as const;
const ACADEMIE_EMPATHIE = { id: 'academie-empathie', label: 'le dictionnaire' } as const;
const TLFI_EGOISME = { id: 'cnrtl-egoisme', label: 'le dictionnaire' } as const;
const TLFI_ALTRUISME = { id: 'cnrtl-altruisme', label: 'le dictionnaire' } as const;

// ——— Notion 1 : règles et lois ———

const reglesLois: Notion = {
  id: 'emcm1-regles-lois',
  title: 'Règles et lois',
  version: 2,
  guide: true,
  hint: 'Pense à ta classe. Qui décide, et comment ? Pour qui vaut la règle ?',
  memo: [
    'Le **civisme**, c’est agir pour le **bien public** en respectant les **règles**.',
    'En **démocratie**, les **citoyens** décident par le **vote**, comme au **conseil d’élèves**.',
    'La **loi** est la même pour tous : c’est l’**égalité devant la loi**.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'La Déclaration des droits de l’homme et du citoyen dit que la loi doit être la même pour tous.',
      source: 'ddhc-1789',
      citation: LOI_POUR_TOUS,
    },
  ],
  sources: [],
  faits: [
    {
      q: 'Le civisme, c’est agir en fonction de quoi ?',
      a: 'du bien public',
      wrong: [
        { label: 'de son seul plaisir', why: 'Le civisme pense à tout le monde, pas seulement à soi.' },
        { label: 'de l’avis du plus fort', why: 'Le civisme ne dépend pas du plus fort : il vise le bien de tous.' },
        { label: 'de ce que font ses amis', why: 'Imiter ses amis ne suffit pas. Le civisme vise le bien public.' },
      ],
      gap: ['Le civisme, c’est agir en fonction du ', ' et dans le respect des règles.', ['bien public']],
      quote: CIVISME,
      explain: 'Être civique, c’est agir pour le bien de tous, en respectant les règles.',
      etapes: [
        'Pense à une personne qui ramasse un papier dans la cour.',
        'Demande-toi pour qui elle agit : pour elle seule, ou pour tous ?',
      ],
    },
    {
      q: 'Tu ranges la salle pour toute la classe, en respectant les règles. De quoi fais-tu preuve ?',
      a: 'de civisme',
      wrong: [
        { label: 'd’égoïsme', why: 'L’égoïsme, c’est ne penser qu’à soi. Ici, tu penses à tous.' },
        { label: 'd’incivilité', why: 'Une incivilité gêne les autres. Ici, tu les aides : c’est le contraire.' },
        { label: 'de timidité', why: 'La timidité n’a rien à voir avec le bien de tous.' },
      ],
      gap: [
        'Agir pour le bien public en respectant les règles, c’est faire preuve de ',
        '.',
        ['civisme', 'de civisme'],
      ],
      quote: CIVISME,
      explain: 'Agir pour le bien public dans le respect des règles, c’est le civisme.',
      etapes: [
        'Regarde le geste : il aide toute la classe et suit les règles.',
        'Cherche le mot qui désigne cette façon d’agir pour tous.',
      ],
    },
    {
      q: 'Dans une démocratie, comment les citoyens participent-ils aux décisions ?',
      a: 'par le vote',
      wrong: [
        {
          label: 'en obéissant sans rien dire',
          why: 'Dans une démocratie, les citoyens ne font pas qu’obéir : ils votent.',
        },
        { label: 'en laissant le plus fort décider', why: 'La loi du plus fort n’est pas une démocratie.' },
        {
          label: 'en tirant une carte au hasard',
          why: 'Le hasard ne remplace pas le choix des citoyens : ils votent.',
        },
      ],
      gap: ['En démocratie, les citoyens choisissent et décident par le ', '.', ['vote', 'suffrage']],
      quote: VOTE,
      explain: 'La démocratie, c’est la citoyenneté, le vote et la participation aux décisions.',
      etapes: ['Imagine ta classe qui choisit un projet.', 'Trouve le moyen qui permet à chacun de donner son choix.'],
    },
    {
      q: 'Quel texte de 1789 dit que la loi doit être la même pour tous ?',
      a: 'la Déclaration des droits de l’homme et du citoyen',
      wrong: [
        { label: 'le règlement de la cantine', why: 'Le règlement de la cantine vaut seulement à la cantine.' },
        {
          label: 'la charte numérique de l’école',
          why: 'La charte de l’école parle des outils numériques, pas des lois du pays.',
        },
        {
          label: 'la Convention internationale des droits de l’enfant',
          why: 'Ce texte existe, mais il n’a pas été écrit en 1789.',
        },
      ],
      gap: ['La loi doit être la même pour tous, dit la Déclaration des ', ' et du citoyen.', ['droits de l’homme']],
      quote: LOI_POUR_TOUS,
      from: DDHC,
      explain: 'La Déclaration des droits de l’homme et du citoyen dit que la loi doit être la même pour tous.',
      etapes: [
        'Retiens la date : le texte a été écrit en 1789.',
        'Choisis le grand texte qui parle de l’homme et du citoyen.',
      ],
      avance: true,
    },
    {
      q: 'La loi s’applique de la même façon à tous. Comment appelle-t-on cette idée ?',
      a: 'l’égalité devant la loi',
      wrong: [
        {
          label: 'la séparation des pouvoirs',
          why: 'La séparation des pouvoirs partage le pouvoir entre plusieurs institutions.',
        },
        {
          label: 'la souveraineté populaire',
          why: 'La souveraineté populaire veut dire que le pouvoir vient du peuple.',
        },
        {
          label: 'la loi du plus fort',
          why: 'La loi du plus fort, c’est l’inverse : la loi n’est plus la même pour tous.',
        },
      ],
      gap: ['La loi est la même pour tous : c’est l’', ' devant la loi.', ['égalité', 'egalite']],
      quote: LOI_POUR_TOUS,
      from: DDHC,
      explain: 'Une loi qui s’applique de la même façon à tous, c’est l’égalité devant la loi.',
      etapes: [
        'Observe les mots « de la même façon à tous ».',
        'Cherche l’idée qui veut dire : personne ne passe avant les autres.',
      ],
      avance: true,
    },
    {
      q: 'Dans quelle réunion de l’école les élèves peuvent-ils discuter et voter ensemble ?',
      a: 'au conseil d’élèves',
      wrong: [
        { label: 'à la récréation', why: 'À la récréation, on joue : ce n’est pas une réunion pour décider.' },
        { label: 'à la cantine', why: 'À la cantine, on mange : ce n’est pas une réunion pour voter.' },
        { label: 'pendant la dictée', why: 'Pendant la dictée, chacun écrit seul : personne ne vote.' },
      ],
      gap: [
        'Quand les écoliers votent ensemble, ils se réunissent en conseil d’',
        '.',
        ['élèves', 'eleves', 'élève', 'eleve'],
      ],
      quote: SCOLAIRE,
      explain: 'Le conseil d’élèves est un exemple de démocratie à l’école.',
      etapes: [
        'Pense au moment où les élèves parlent de la vie de la classe.',
        'Repère la réunion où l’on donne son avis puis où l’on vote.',
      ],
    },
  ],
  paires3: [
    ['civisme', 'agir pour le bien public'],
    ['vote', 'choisir ou décider avec les autres'],
    ['loi', 'règle pour tout le pays'],
  ],
  paires5: [
    ['civisme', 'agir pour tous en respectant les règles'],
    ['vote', 'participer à une décision'],
    ['conseil d’élèves', 'la démocratie à l’école'],
    ['égalité devant la loi', 'la loi est la même pour tous'],
    ['DDHC', 'un texte de 1789 sur les droits'],
  ],
  libres: [
    {
      q: 'Léo ramasse les déchets du parc pour tous et respecte les règles. Écris le nom de cette attitude.',
      accepted: ['civisme', 'le civisme'],
      traps: [
        { text: 'incivilité', why: 'Une incivilité nuit à la vie en commun : c’est le contraire du civisme.' },
        { text: 'égoïsme', why: 'L’égoïsme, c’est ne penser qu’à soi. Ici, on pense au bien public.' },
      ],
      quote: CIVISME,
      explain: 'Agir pour le bien public, dans le respect des règles, s’appelle le civisme.',
      etapes: [
        'Pense à un élève qui prend soin de la cour pour tous.',
        'Trouve le mot qui commence comme « civique ».',
      ],
    },
    {
      q: 'des adultes glissent un bulletin dans une urne pour choisir leurs élus. Écris le nom de ce geste.',
      accepted: [
        'vote',
        'le vote',
        'voter',
        'élection',
        'une élection',
        'élire',
        'suffrage',
        'election',
        'une election',
        'elire',
      ],
      traps: [
        { text: 'sondage', why: 'Un sondage demande un avis mais ne décide rien. Le vote, lui, décide.' },
        { text: 'tirage au sort', why: 'Le tirage au sort laisse le hasard décider. Ici, les citoyens choisissent.' },
      ],
      quote: VOTE,
      explain: 'Les citoyens participent aux décisions grâce au vote.',
      etapes: ['Imagine la classe qui lève la main pour choisir.', 'Écris le nom de cette façon de décider ensemble.'],
    },
    {
      q: 'écris les initiales de la Déclaration des droits de l’homme et du citoyen.',
      accepted: ['DDHC', 'D.D.H.C.', 'D.D.H.C', 'la DDHC'],
      traps: [
        { text: 'DDH', why: 'Il manque la première lettre de « citoyen ».' },
        { text: 'CIDE', why: 'CIDE désigne la Convention internationale des droits de l’enfant, un autre texte.' },
      ],
      quote: ARTICLES,
      explain: 'La Déclaration des droits de l’homme et du citoyen s’écrit aussi avec quatre lettres.',
      etapes: [
        'Prends les mots Déclaration, droits, homme et citoyen.',
        'Écris la première lettre de chacun, dans cet ordre.',
      ],
    },
  ],
  docs: [
    {
      title: 'Le conseil d’élèves de Mila',
      lines: [
        'Mila est déléguée de classe. Ce matin, le conseil d’élèves se réunit.',
        'Il faut décider comment ranger la salle après la peinture.',
        'Chaque élève donne son idée, puis la classe vote à main levée.',
        'Tout le monde respecte le résultat, même ceux qui voulaient autre chose.',
      ],
      qs: [
        {
          q: 'Comment la classe prend-elle sa décision ?',
          a: 'par un vote',
          wrong: [
            {
              label: 'Mila décide seule',
              why: 'Le texte dit que chaque élève donne son idée, puis que la classe vote.',
            },
            { label: 'le plus rapide gagne', why: 'Dans le texte, personne ne gagne en allant vite.' },
            { label: 'on tire au sort', why: 'Le texte ne parle pas de hasard : la classe lève la main.' },
          ],
          quote: VOTE,
          explain: 'Chacun donne son idée, puis la classe vote : c’est la démocratie à l’école.',
          etapes: ['Relis la troisième ligne du texte.', 'Repère ce que fait la classe après les idées.'],
        },
        {
          q: 'Quel geste de civisme voit-on à la fin du texte ?',
          a: 'respecter le résultat du vote',
          wrong: [
            { label: 'bouder quand on perd', why: 'Bouder ne respecte pas la décision prise ensemble.' },
            {
              label: 'refaire le vote jusqu’à gagner',
              why: 'Refaire le vote sans fin ne respecte pas la règle commune.',
            },
            { label: 'quitter la salle', why: 'Quitter la salle ne respecte pas la décision de la classe.' },
          ],
          quote: CIVISME,
          explain: 'Respecter le résultat du vote, c’est agir pour le bien public dans le respect des règles.',
          etapes: ['Lis la dernière ligne du texte.', 'Observe ce que font ceux qui voulaient autre chose.'],
        },
      ],
    },
    {
      title: 'La règle du couloir',
      lines: [
        'Dans l’école de Noé, une règle dit : « On marche dans les couloirs. »',
        'Cette règle est la même pour tous : élèves, maîtres et visiteurs.',
        'Un jour, un grand de CM2 court quand même. Un adulte lui rappelle la règle, comme à n’importe qui.',
      ],
      qs: [
        {
          q: 'Cette règle vaut pour tout le monde. À quelle idée sur la loi ressemble-t-elle ?',
          a: 'l’égalité devant la loi',
          wrong: [
            {
              label: 'la séparation des pouvoirs',
              why: 'La séparation des pouvoirs partage le pouvoir. Ici, la règle est la même pour tous.',
            },
            { label: 'la souveraineté populaire', why: 'La souveraineté populaire parle du pouvoir du peuple.' },
            {
              label: 'la loi du plus fort',
              why: 'Ici, même le plus grand doit obéir : ce n’est pas la loi du plus fort.',
            },
          ],
          quote: LOI_POUR_TOUS,
          from: DDHC,
          explain: 'Une règle identique pour tous ressemble à l’égalité devant la loi.',
          etapes: ['Relis la deuxième ligne du texte.', 'Pense à l’idée où personne ne passe avant les autres.'],
        },
        {
          q: 'Pourquoi l’adulte rappelle-t-il la règle au grand de CM2 ?',
          a: 'parce que la règle s’applique à tous',
          wrong: [
            {
              label: 'parce qu’il est le plus grand',
              why: 'La taille ne compte pas : la règle est la même pour tous.',
            },
            { label: 'parce que les CM2 n’ont pas de règles', why: 'Les CM2 ont la même règle que les autres.' },
            {
              label: 'pour le punir sans raison',
              why: 'Il y a une raison : la règle des couloirs, valable pour tous.',
            },
          ],
          quote: LOI_POUR_TOUS,
          from: DDHC,
          explain: 'Les règles valent pour tout le monde, même pour les grands.',
          etapes: ['Lis la deuxième et la dernière ligne.', 'Cherche qui doit suivre la règle des couloirs.'],
        },
      ],
    },
  ],
};

// ——— Notion 2 : respect d’autrui ———

const respectAutrui: Notion = {
  id: 'emcm1-respect-autrui',
  title: 'Respect d’autrui',
  version: 2,
  guide: true,
  hint: 'Imagine que ce geste te touche. Que ressentent les autres ?',
  memo: [
    'Une **incivilité** est un geste impoli qui gêne les autres.',
    'La **politesse** montre du respect : dis bonjour, merci, s’il te plaît.',
    'Respecte la **diversité** de chacun et son **intégrité** : personne ne doit être blessé.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'En classe, être poli montre ton respect pour les autres : cela fait partie du civisme.',
      source: 'emc-2024',
      citation: POLITESSE_CIVISME,
    },
  ],
  sources: ['cnrtl-integrite'],
  faits: [
    {
      q: 'Doubler dans une file, jeter un papier par terre : comment appelle-t-on ces gestes ?',
      a: 'des incivilités',
      wrong: [
        { label: 'des disputes', why: 'Une dispute oppose des personnes. Ici, des gestes impolis gênent les autres.' },
        { label: 'des politesses', why: 'La politesse montre du respect. Ces gestes font le contraire.' },
        { label: 'des discriminations', why: 'Discriminer, c’est traiter moins bien quelqu’un pour ce qu’il est.' },
      ],
      gap: [
        'Doubler dans une file est une ',
        ' : ce geste impoli gêne les autres.',
        ['incivilité', 'incivilite', 'impolitesse'],
      ],
      quote: INCIVILITE_DEF,
      from: TLFI_INCIVILITE,
      explain: 'Un geste qui manque de politesse et gêne les autres est une incivilité.',
      etapes: ['Imagine que quelqu’un te passe devant dans la file.', 'Cherche le mot pour un geste impoli qui gêne.'],
    },
    {
      q: 'Pourquoi les incivilités posent-elles un problème ?',
      a: 'elles abîment la vie en commun',
      wrong: [
        { label: 'elles gênent seulement les adultes', why: 'Les enfants aussi sont gênés par ces gestes.' },
        {
          label: 'elles gênent seulement si on est vu',
          why: 'Le geste gêne les autres, même quand personne ne regarde.',
        },
        {
          label: 'elles font du tort à leur auteur seul',
          why: 'Ce sont les autres et la vie en commun qui en souffrent.',
        },
      ],
      gap: [
        'Les gestes impolis qui abîment la vie en commun sont des ',
        '.',
        ['incivilités', 'incivilites', 'impolitesses'],
      ],
      quote: NUIRE,
      explain: 'Les incivilités nuisent à la vie en commun : elles la rendent plus difficile.',
      etapes: [
        'Observe la cour quand chacun jette ses papiers.',
        'Demande-toi si vivre ensemble devient plus facile ou plus difficile.',
      ],
    },
    {
      q: 'Quand tu dis « merci » poliment, que montres-tu aux autres ?',
      a: 'du respect',
      wrong: [
        { label: 'de la jalousie', why: 'La jalousie envie les autres. Dire merci les remercie.' },
        { label: 'du mépris', why: 'Le mépris rabaisse les autres. La politesse fait le contraire.' },
        { label: 'de l’indifférence', why: 'L’indifférence ignore les autres. Dire merci les remarque.' },
      ],
      gap: ['La politesse montre qu’on a du ', ' pour les autres.', ['respect']],
      quote: POLITESSE_CIVISME,
      explain: 'La politesse montre le respect que l’on a pour les autres.',
      etapes: ['Pense à ce que tu ressens quand on te dit merci.', 'Choisis ce que ce petit mot montre à la personne.'],
    },
    {
      q: 'Dire bonjour, merci, s’il te plaît : quelles règles suis-tu ainsi ?',
      a: 'les règles de civilité',
      wrong: [
        { label: 'les règles d’un jeu', why: 'Un jeu a ses règles, mais dire bonjour sert dans toute la société.' },
        { label: 'les règles réservées à l’école', why: 'Ces mots servent aussi dans la rue et à la maison.' },
        { label: 'les règles entre amis seulement', why: 'On salue aussi les personnes qui ne sont pas des amis.' },
      ],
      gap: [
        'Dire bonjour et merci, c’est suivre les règles de ',
        ' en société.',
        ['civilité', 'civilite', 'politesse', 'savoir-vivre', 'bienséance', 'bienseance'],
      ],
      quote: CIVILITE_DEF,
      from: TLFI_CIVILITE,
      explain: 'Les règles de civilité sont les règles de savoir-vivre en société.',
      etapes: [
        'Remarque que ces mots servent avec tout le monde.',
        'Trouve les règles qui aident à bien vivre en société.',
      ],
    },
    {
      q: 'Dans un groupe, chacun a ses croyances et ses idées. Que doit-on respecter ?',
      a: 'la diversité',
      wrong: [
        { label: 'la ressemblance parfaite', why: 'On n’est pas tous pareils : on respecte les différences.' },
        {
          label: 'l’avis du plus grand nombre seulement',
          why: 'Les personnes moins nombreuses ont droit au respect aussi.',
        },
        { label: 'les idées de ses amis seulement', why: 'Le respect vaut aussi pour ceux qui ne sont pas tes amis.' },
      ],
      gap: [
        'Dans un groupe, on respecte les autres dans leur ',
        '.',
        ['diversité', 'diversite', 'différence', 'difference'],
      ],
      quote: DIVERSITE,
      explain: 'On respecte les autres dans leur diversité : croyances, idées, convictions.',
      etapes: [
        'Regarde ta classe : les élèves ne pensent pas tous pareil.',
        'Cherche le mot qui parle de toutes ces différences.',
      ],
    },
    {
      q: 'Zoé aime le judo, ses amis la danse. Comment Zoé respecte-t-elle les choix de chacun ?',
      a: 'elle garde son choix et respecte le leur',
      wrong: [
        { label: 'elle oblige ses amis à faire du judo', why: 'Imposer son choix ne respecte pas celui des autres.' },
        { label: 'elle se moque de la danse', why: 'Se moquer ne respecte pas le choix des autres.' },
        { label: 'elle fait semblant d’aimer la danse', why: 'Assumer, c’est reconnaître son vrai choix.' },
      ],
      gap: ['Chacun assume ses choix et a du ', ' pour ceux des autres, sans s’en moquer.', ['respect']],
      quote: CHOIX,
      explain: 'Chacun peut assumer ses choix et respecter ceux des autres.',
      etapes: ['Observe ce que Zoé fait de son propre choix.', 'Vérifie aussi ce qu’elle fait du choix de ses amis.'],
    },
  ],
  paires3: [
    ['incivilité', 'un geste qui gêne les autres'],
    ['politesse', 'des bonnes manières envers les autres'],
    ['civisme', 'agir pour le bien public'],
  ],
  paires5: [
    ['incivilité', 'un geste qui gêne les autres'],
    ['politesse', 'des bonnes manières envers les autres'],
    ['civisme', 'agir pour le bien public'],
    ['diversité', 'les différences entre les personnes'],
    ['intégrité', 'rester sans blessure ni atteinte'],
  ],
  libres: [
    {
      q: 'dans le bus, Max met ses pieds sur le siège et gêne ses voisins. Écris le nom de ce geste.',
      accepted: [
        'incivilité',
        'une incivilité',
        'incivilités',
        'des incivilités',
        'impolitesse',
        'une impolitesse',
        'incivilite',
        'une incivilite',
        'incivilites',
      ],
      traps: [
        { text: 'civisme', why: 'Le civisme, c’est le contraire : agir pour le bien public.' },
        { text: 'politesse', why: 'La politesse respecte les autres. Ici, le geste les gêne.' },
      ],
      quote: INCIVILITE_DEF,
      from: TLFI_INCIVILITE,
      explain: 'Un geste impoli qui gêne les autres est une incivilité.',
      etapes: ['Pense à un papier jeté par terre dans la cour.', 'Écris le nom de ce genre de geste.'],
    },
    {
      q: 'Aya tient la porte et salue la gardienne. Écris le nom de ces bonnes manières, en un mot.',
      accepted: [
        'politesse',
        'la politesse',
        'civilité',
        'la civilité',
        'civilite',
        'la civilite',
        'savoir-vivre',
        'le savoir-vivre',
      ],
      traps: [
        { text: 'violence', why: 'La violence est le contraire du respect.' },
        { text: 'incivilité', why: 'Une incivilité gêne les autres. Ici, on cherche ce qui les respecte.' },
      ],
      quote: POLITESSE_DEF,
      from: TLFI_POLITESSE,
      explain: 'La politesse, ou la civilité, ce sont les bonnes manières envers les autres.',
      etapes: ['Pense aux mots magiques que l’on dit aux autres.', 'Écris le nom de ces bonnes manières.'],
    },
    {
      q: 'au centre de loisirs, les enfants ont des croyances variées. Écris le nom de cette variété.',
      accepted: ['diversité', 'la diversité', 'diversite', 'la diversite', 'différence', 'la différence', 'difference'],
      traps: [
        {
          text: 'discrimination',
          why: 'La discrimination traite moins bien. Ici, on parle de ce qui distingue chacun.',
        },
        { text: 'égalité', why: 'L’égalité parle de ce qui est pareil pour tous.' },
      ],
      quote: DIVERSITE,
      explain: 'Les différences entre les personnes forment la diversité.',
      etapes: ['Pense à une classe où chacun a ses idées.', 'Écris le nom qui rassemble toutes ces différences.'],
    },
  ],
  docs: [
    {
      title: 'La file de la cantine',
      lines: [
        'À la cantine, Lina arrive en retard. Elle se glisse devant Hugo dans la file, sans rien dire.',
        'Hugo soupire. Un autre élève jette son emballage par terre.',
        'La surveillante rappelle : « Chacun attend son tour et laisse l’endroit propre. »',
      ],
      qs: [
        {
          q: 'Comment appelle-t-on le geste de Lina et celui de l’élève qui jette son emballage ?',
          a: 'des incivilités',
          wrong: [
            { label: 'des actes de civisme', why: 'Ces gestes ne servent pas le bien public : ils gênent les autres.' },
            { label: 'des votes', why: 'Personne ne vote dans ce texte.' },
            { label: 'des politesses', why: 'La politesse respecte les autres. Ces gestes les gênent.' },
          ],
          quote: INCIVILITE_DEF,
          from: TLFI_INCIVILITE,
          explain: 'Doubler dans la file et jeter un emballage gênent les autres : ce sont des incivilités.',
          etapes: ['Relis les deux premières lignes.', 'Repère les gestes qui gênent les autres élèves.'],
        },
        {
          q: 'Pourquoi la surveillante rappelle-t-elle la règle ?',
          a: 'parce que ces gestes nuisent à la vie en commun',
          wrong: [
            { label: 'parce que la cantine est chère', why: 'Le prix n’est pas le sujet du texte.' },
            { label: 'pour faire gagner le plus rapide', why: 'Au contraire : chacun doit attendre son tour.' },
            { label: 'parce que Hugo l’a demandé', why: 'Le texte dit que Hugo soupire, pas qu’il demande.' },
          ],
          quote: NUIRE,
          explain: 'Les incivilités nuisent à la collectivité : c’est pour cela qu’on rappelle la règle.',
          etapes: ['Lis la phrase de la surveillante.', 'Demande-toi qui est gêné par ces gestes.'],
        },
      ],
    },
    {
      title: 'Une idée différente',
      lines: [
        'En classe, on prépare une fête. Nora propose un jeu. Sam préfère un goûter.',
        'Sam dit : « Ton idée est nulle ! » Nora baisse la tête.',
        'La maîtresse l’invite à dire : « Je préfère le goûter, et toi, pourquoi ce jeu ? »',
      ],
      qs: [
        {
          q: 'Que montre la phrase proposée par la maîtresse ?',
          a: 'une façon polie de donner son avis',
          wrong: [
            { label: 'une façon de se moquer', why: 'La phrase de la maîtresse ne se moque de personne.' },
            { label: 'une façon d’éviter de choisir', why: 'La phrase dit bien le choix : le goûter.' },
            { label: 'une façon d’imposer son choix', why: 'Elle demande l’avis de Nora : ce n’est pas imposer.' },
          ],
          quote: NUANCE,
          explain: 'On peut donner son avis en tenant compte de ce que l’autre ressent.',
          etapes: ['Relis la dernière ligne.', 'Observe comment la phrase parle à Nora.'],
        },
        {
          q: 'Qu’est-ce qui n’est pas respectueux dans la réaction de Sam ?',
          a: 'il juge l’idée de Nora de façon blessante',
          wrong: [
            { label: 'il a donné son avis', why: 'Donner son avis est permis. C’est la façon de le dire qui blesse.' },
            { label: 'il a parlé en classe', why: 'Parler en classe est permis. Ses mots posent problème.' },
            { label: 'il a préféré un goûter', why: 'Préférer un goûter est permis. Ce sont ses mots qui blessent.' },
          ],
          quote: NUANCE,
          explain: 'On peut donner son opinion, mais sans blesser l’autre.',
          etapes: ['Relis les mots exacts de Sam.', 'Regarde la réaction de Nora juste après.'],
        },
      ],
    },
  ],
};

// ——— Notion 3 : égalité dans la dignité ———

const egaliteDignite: Notion = {
  id: 'emcm1-egalite-dignite',
  title: 'Égalité dans la dignité',
  version: 2,
  guide: true,
  hint: 'Compare les personnes. Chacune est-elle traitée aussi bien que les autres ?',
  memo: [
    'L’**égalité en droit** donne à chacun les mêmes droits.',
    'La **dignité** est la valeur de chaque personne : personne ne doit être rabaissé.',
    'La **discrimination** traite moins bien certains ; la **tolérance** accepte les différences.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Dans la Charte des droits de l’Union européenne, le tout premier article parle de la dignité.',
      source: 'ue-charte-droits',
      citation: CHARTE_ARTICLE_1,
    },
  ],
  sources: [],
  faits: [
    {
      q: 'La loi protège Léa et Sami de la même façon. Quelle égalité est-ce ?',
      a: 'l’égalité en droit',
      wrong: [
        { label: 'l’égalité de richesse', why: 'La loi qui protège ne donne pas à chacun le même argent.' },
        { label: 'l’égalité des goûts', why: 'Être égaux ne veut pas dire aimer les mêmes choses.' },
        { label: 'l’égalité des opinions', why: 'On peut penser autrement. Ici, on parle de la protection de la loi.' },
      ],
      gap: ['La loi protège chacun de la même façon : c’est l’égalité en ', '.', ['droit', 'droits']],
      quote: EGAUX,
      from: DDHC,
      explain: 'Être égaux en droits, c’est avoir les mêmes droits.',
      etapes: [
        'Observe que la loi traite les deux enfants pareil.',
        'Choisis l’égalité qui parle de ce que la loi garantit.',
      ],
    },
    {
      q: 'Qui a droit au respect de sa dignité ?',
      a: 'toute personne humaine',
      wrong: [
        { label: 'seulement les adultes', why: 'La dignité concerne aussi les enfants.' },
        { label: 'seulement les élèves sages', why: 'La dignité ne se gagne pas : elle est à chacun.' },
        { label: 'seulement nos amis', why: 'La dignité ne dépend pas de l’amitié.' },
      ],
      gap: ['La valeur de chaque personne, que tous doivent respecter, c’est sa ', '.', ['dignité', 'dignite']],
      quote: DIGNITE_DEF,
      from: ACADEMIE_DIGNITE,
      explain: 'La dignité est une valeur qui commande le respect de toute personne.',
      etapes: ['Pense à un bébé, à un élève et à une personne âgée.', 'Demande-toi lesquels méritent le respect.'],
    },
    {
      q: 'Quel mot désigne le fait de traiter moins bien certaines personnes pour ce qu’elles sont ?',
      a: 'la discrimination',
      wrong: [
        { label: 'la dispute', why: 'Dans une dispute, on s’oppose. Ici, des personnes sont moins bien traitées.' },
        { label: 'l’incivilité', why: 'Une incivilité est un geste impoli. Ici, on vise ce que sont les personnes.' },
        { label: 'la tolérance', why: 'La tolérance accepte les différences : c’est le contraire.' },
      ],
      gap: ['Traiter moins bien quelqu’un pour ce qu’il est, c’est une ', '.', ['discrimination']],
      quote: DISCRIMINATION_DEF,
      from: TLFI_DISCRIMINATION,
      explain: 'Un traitement inégal envers des personnes est une discrimination.',
      etapes: ['Imagine un enfant écarté à cause de son accent.', 'Trouve le nom de ce traitement injuste.'],
    },
    {
      q: 'Au club, on refuse Nina parce qu’elle est une fille. Quelle égalité n’est pas respectée ?',
      a: 'l’égalité entre filles et garçons',
      wrong: [
        { label: 'l’égalité entre grands et petits', why: 'Nina n’est pas refusée à cause de sa taille.' },
        { label: 'l’égalité entre anciens et nouveaux', why: 'La seule raison donnée : Nina est une fille.' },
        { label: 'l’égalité entre forts et débutants', why: 'Personne n’a regardé comment Nina joue.' },
      ],
      gap: ['Écarter une élève parce qu’elle est une fille : l’', ' n’est pas respectée.', ['égalité', 'egalite']],
      quote: DISCRIMINATION,
      explain: 'Refuser quelqu’un pour ce qu’il est ne respecte pas l’égalité.',
      etapes: ['Regarde la seule raison du refus.', 'Demande-toi si un garçon aurait été traité pareil.'],
    },
    {
      q: 'Quel mot désigne le fait d’admettre chez les autres des idées différentes des tiennes ?',
      a: 'la tolérance',
      wrong: [
        {
          label: 'l’indifférence',
          why: 'Être indifférent, c’est ne pas s’intéresser. Ici, on accepte les idées de l’autre.',
        },
        { label: 'la rivalité', why: 'La rivalité, c’est vouloir gagner contre l’autre.' },
        { label: 'la moquerie', why: 'Se moquer, c’est rabaisser l’autre.' },
      ],
      gap: ['Accepter qu’un camarade pense autrement, c’est la ', '.', ['tolérance', 'tolerance']],
      quote: TOLERANCE_DEF,
      from: TLFI_TOLERANCE,
      explain: 'Admettre des idées différentes des siennes, c’est la tolérance.',
      etapes: ['Pense à un camarade qui n’a pas ton avis.', 'Choisis le mot qui veut dire que tu l’acceptes.'],
    },
    {
      q: 'Lequel de ces gestes porte atteinte à un camarade ?',
      a: 'se moquer de son corps',
      wrong: [
        { label: 'l’inviter à jouer', why: 'Inviter quelqu’un le respecte : ce n’est pas une atteinte.' },
        { label: 'l’écouter jusqu’au bout', why: 'Écouter montre du respect.' },
        { label: 'lui prêter un crayon', why: 'Prêter un crayon aide : ce n’est pas une atteinte.' },
      ],
      gap: [
        'Rabaisser un camarade par des moqueries porte atteinte à sa ',
        ' : sa valeur de personne.',
        ['dignité', 'dignite'],
      ],
      quote: DISCRIMINATION,
      explain: 'Une moquerie rabaisse : elle porte atteinte à la personne.',
      etapes: ['Imagine chaque geste fait envers toi.', 'Repère celui qui blesse ou qui rabaisse.'],
    },
  ],
  paires3: [
    ['égalité en droit', 'les mêmes droits pour tous'],
    ['dignité', 'la valeur de chaque personne'],
    ['discrimination', 'un traitement inégal'],
  ],
  paires5: [
    ['égalité en droit', 'les mêmes droits pour tous'],
    ['dignité', 'la valeur de chaque personne'],
    ['discrimination', 'un traitement inégal'],
    ['tolérance', 'accepter des idées différentes'],
    ['atteinte à la personne', 'un acte qui blesse ou rabaisse'],
  ],
  libres: [
    {
      q: 'un club refuse un enfant à cause de sa couleur de peau. Écris le nom de ce traitement.',
      accepted: ['discrimination', 'une discrimination', 'la discrimination'],
      traps: [
        { text: 'tolérance', why: 'La tolérance accepte les autres. C’est le contraire.' },
        { text: 'égalité', why: 'L’égalité traite chacun aussi bien. Ici, c’est l’inverse.' },
      ],
      quote: DISCRIMINATION_DEF,
      from: TLFI_DISCRIMINATION,
      explain: 'Traiter moins bien quelqu’un pour ce qu’il est, c’est une discrimination.',
      etapes: ['Pense à un enfant écarté d’un jeu sans bonne raison.', 'Écris le nom de ce traitement injuste.'],
    },
    {
      q: 'Omar a un autre avis que toi, et tu l’admets sans te moquer. Écris le nom de cette attitude.',
      accepted: ['tolérance', 'la tolérance', 'tolerance', 'la tolerance'],
      traps: [
        { text: 'indifférence', why: 'L’indifférence ignore l’autre.' },
        { text: 'discrimination', why: 'La discrimination rejette l’autre. C’est le contraire.' },
      ],
      quote: TOLERANCE_DEF,
      from: TLFI_TOLERANCE,
      explain: 'Accepter des idées différentes des siennes, c’est la tolérance.',
      etapes: ['Imagine que tu écoutes un avis opposé sans te moquer.', 'Écris le nom de cette attitude.'],
    },
    {
      q: 'riche ou pauvre, chacun a la même protection de la loi. Complète : « l’égalité en… ».',
      accepted: ['droit', 'droits'],
      traps: [
        { text: 'richesse', why: 'On peut être riche ou pauvre. Ici, on parle de ce que la loi garantit.' },
        { text: 'dignité', why: 'La dignité est la valeur de chaque personne. Ici, on parle de la loi.' },
      ],
      quote: EGAUX,
      from: DDHC,
      explain: 'Quand la loi traite chacun pareil, on parle d’égalité en droit.',
      etapes: ['Pense à ce que la loi garantit à chacun.', 'Écris le mot qui suit « égalité en ».'],
    },
  ],
  docs: [
    {
      title: 'À la récré',
      lines: [
        'Sur le terrain, un groupe refuse que Tom joue au ballon : il est arrivé en cours d’année et il a un accent.',
        'Tom reste seul. Plus tard, Inès dit : « Tout le monde a le droit de jouer. Viens ! »',
        'Le groupe comprend alors son erreur.',
      ],
      qs: [
        {
          q: 'Que montre le refus fait à Tom ?',
          a: 'une situation de discrimination',
          wrong: [
            { label: 'un jeu avec des règles', why: 'Tom est écarté pour son accent : ce n’est pas une règle de jeu.' },
            { label: 'un vote de classe', why: 'Personne ne vote : un groupe écarte Tom.' },
            { label: 'une marque de politesse', why: 'Refuser Tom ainsi n’est pas poli.' },
          ],
          quote: DISCRIMINATION_DEF,
          from: TLFI_DISCRIMINATION,
          explain: 'Tom est écarté pour ce qu’il est : c’est une discrimination.',
          etapes: ['Relis la première ligne.', 'Cherche la raison donnée pour écarter Tom.'],
        },
        {
          q: 'Quelle idée Inès défend-elle ?',
          a: 'les mêmes droits pour tous',
          wrong: [
            { label: 'la loi du plus fort', why: 'Inès dit le contraire : tout le monde peut jouer.' },
            { label: 'chacun pour soi', why: 'Inès invite Tom : elle pense aux autres.' },
            { label: 'la victoire avant tout', why: 'Inès ne parle pas de gagner.' },
          ],
          quote: EGAUX,
          from: DDHC,
          explain: 'Quand Inès dit que tout le monde a le droit de jouer, elle défend l’égalité en droit.',
          etapes: ['Relis les paroles d’Inès.', 'Repère les mots « tout le monde ».'],
        },
      ],
    },
    {
      title: 'Les idées de chacun',
      lines: [
        'En classe, Léo n’est pas d’accord avec Chloé sur un projet. Ils ne sont pas amis.',
        'Pourtant Léo l’écoute jusqu’au bout et ne se moque pas de ses idées.',
        'Il dit : « Je ne pense pas comme toi, mais ton avis compte. »',
      ],
      qs: [
        {
          q: 'Léo et Chloé ne sont pas amis. Que montre Léo ?',
          a: 'de la tolérance',
          wrong: [
            { label: 'de l’indifférence', why: 'Léo écoute Chloé : il n’est pas indifférent.' },
            { label: 'de la rivalité', why: 'Léo ne cherche pas à gagner contre Chloé.' },
            { label: 'de la discrimination', why: 'Léo ne traite pas Chloé moins bien.' },
          ],
          quote: TOLERANCE,
          explain: 'Léo accepte les idées de Chloé même sans être son ami : c’est de la tolérance.',
          etapes: ['Lis la deuxième ligne.', 'Observe comment Léo réagit à une idée différente.'],
        },
        {
          q: 'Que montre la phrase « ton avis compte » ?',
          a: 'Léo respecte la dignité de Chloé',
          wrong: [
            { label: 'Léo pense que Chloé a raison', why: 'Léo dit qu’il ne pense pas comme elle.' },
            { label: 'Léo veut arrêter la discussion', why: 'La phrase invite au contraire à échanger.' },
            { label: 'Léo donne un ordre à Chloé', why: 'Ce n’est pas un ordre : c’est un signe de respect.' },
          ],
          quote: DIGNITE_DEF,
          from: ACADEMIE_DIGNITE,
          explain: 'Dire à Chloé que son avis compte, c’est respecter sa valeur de personne.',
          etapes: ['Relis la dernière ligne.', 'Demande-toi comment Léo considère Chloé.'],
        },
      ],
    },
  ],
};

// ——— Notion 4 : fraternité et empathie ———

const fraternite: Notion = {
  id: 'emcm1-fraternite-empathie',
  title: 'Fraternité et empathie',
  version: 2,
  guide: true,
  hint: 'Pense à ce que ressent l’autre. Que peux-tu faire pour lui ?',
  memo: [
    'La **fraternité**, valeur de la République, invite à penser aux autres.',
    'L’**empathie** aide à sentir ce que l’autre ressent.',
    'L’**égoïsme** pense surtout à soi ; l’**altruisme** veut du bien aux autres.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Quand un camarade est insulté ou harcelé, l’empathie t’aide à lutter contre cette violence.',
      source: 'emc-2024',
      citation: MOTEUR,
    },
  ],
  sources: ['cnrtl-fraternite', 'senat-rapport-harcelement'],
  faits: [
    {
      q: 'La fraternité est une valeur et un principe de quoi ?',
      a: 'de la République',
      wrong: [
        { label: 'd’une seule famille', why: 'La fraternité va bien plus loin qu’une famille.' },
        { label: 'd’un club de sport', why: 'La fraternité ne concerne pas seulement un club.' },
        { label: 'd’une bande d’amis', why: 'La fraternité dépasse le groupe des amis.' },
      ],
      gap: ['La fraternité est une valeur et un principe de la ', '.', ['République', 'Republique']],
      quote: FRATERNITE,
      explain: 'La fraternité est une valeur et un principe de la République.',
      etapes: [
        'Pense aux grandes valeurs qui unissent les habitants de la France.',
        'Choisis le nom de notre façon d’organiser le pays.',
      ],
    },
    {
      q: 'Tu essaies de sentir ce qu’un camarade ressent. De quoi fais-tu preuve ?',
      a: 'd’empathie',
      wrong: [
        { label: 'd’égoïsme', why: 'L’égoïsme pense surtout à soi. Ici, tu penses à l’autre.' },
        { label: 'de rivalité', why: 'La rivalité veut gagner contre l’autre.' },
        { label: 'de timidité', why: 'La timidité, c’est être gêné devant les autres.' },
      ],
      gap: ['Sentir ce que l’autre ressent, c’est avoir de l’', '.', ['empathie']],
      quote: EMPATHIE_DEF,
      from: ACADEMIE_EMPATHIE,
      explain: 'L’empathie est la capacité d’éprouver ce que l’autre ressent.',
      etapes: ['Imagine que tu te mets à la place de ton camarade.', 'Choisis le mot qui désigne cette capacité.'],
    },
    {
      q: 'Contre quoi l’empathie aide-t-elle à lutter ?',
      a: 'la violence et le harcèlement',
      wrong: [
        { label: 'les désaccords et les débats', why: 'On peut ne pas être d’accord et débattre calmement.' },
        { label: 'la fatigue et le trac', why: 'L’empathie ne soigne ni la fatigue ni le trac.' },
        { label: 'les règles et les lois', why: 'Les règles protègent chacun : l’empathie ne les combat pas.' },
      ],
      // « agression répétée » : rapport du Sénat (registre `senat-rapport-harcelement`) :
      // « Le harcèlement scolaire constitue une agression répétée, délibérée ».
      gap: [
        'L’empathie aide à lutter contre une agression répétée à l’école : le ',
        ' scolaire.',
        ['harcèlement', 'harcelement', 'cyberharcèlement', 'cyberharcelement'],
      ],
      quote: MOTEUR,
      explain: 'L’empathie aide à lutter contre les discriminations, la violence et le harcèlement.',
      etapes: [
        'Pense à ce qui fait souffrir un élève à l’école.',
        'Choisis ce que l’on évite en comprenant les autres.',
      ],
    },
    {
      q: 'En débat, comment donnes-tu ton avis en respectant les autres ?',
      a: 'je nuance mon propos',
      wrong: [
        { label: 'je crie plus fort', why: 'Crier ne tient pas compte de ce que ressentent les autres.' },
        { label: 'je coupe la parole', why: 'Couper la parole ne respecte pas celui qui parle.' },
        { label: 'je me tais toujours', why: 'Tu peux donner ton avis, avec des mots mesurés.' },
      ],
      gap: ['En débat, je ', ' mon propos et je modère mon attitude.', ['nuance']],
      quote: NUANCE,
      explain: 'On donne son avis en nuançant son propos et en modérant son attitude.',
      etapes: ['Imagine que ton voisin pense autrement que toi.', 'Choisis la façon de parler qui ne le blesse pas.'],
    },
    {
      q: 'Quel mot désigne une attitude bienveillante envers les autres, à l’opposé de l’égoïsme ?',
      a: 'l’altruisme',
      wrong: [
        { label: 'la jalousie', why: 'La jalousie envie ce que les autres ont.' },
        { label: 'la rivalité', why: 'La rivalité veut gagner contre les autres.' },
        { label: 'la timidité', why: 'La timidité, c’est être gêné, pas vouloir du bien.' },
      ],
      gap: ['Vouloir du bien aux autres, à l’opposé de l’égoïsme, c’est l’', '.', ['altruisme']],
      quote: ALTRUISME_DEF,
      from: TLFI_ALTRUISME,
      explain: 'L’altruisme est une attitude bienveillante envers les autres.',
      etapes: ['Pense à un élève qui aide sans rien demander.', 'Trouve le contraire du fait de penser surtout à soi.'],
    },
    {
      q: 'Entre élèves, à qui doit-on de la tolérance ?',
      a: 'à tous les élèves, amis ou non',
      wrong: [
        { label: 'seulement à ses amis', why: 'La tolérance vaut aussi en dehors de l’amitié.' },
        {
          label: 'seulement à ceux qui pensent comme nous',
          why: 'Être tolérant, c’est accepter aussi ceux qui pensent autrement.',
        },
        { label: 'seulement aux plus grands', why: 'La tolérance vaut pour les élèves de tous les âges.' },
      ],
      gap: ['La tolérance vaut pour tous les élèves, même en dehors de l’', '.', ['amitié', 'amitie']],
      quote: TOLERANCE,
      explain: 'Entre élèves, la tolérance vaut pour tous, pas seulement pour les amis.',
      etapes: [
        'Imagine un élève qui n’est pas ton ami.',
        'Demande-toi si tu dois accepter ses idées, même sans être son ami.',
      ],
    },
  ],
  paires3: [
    ['fraternité', 'une valeur de la République'],
    ['empathie', 'sentir ce que l’autre ressent'],
    ['égoïsme', 'penser surtout à soi'],
  ],
  paires5: [
    ['fraternité', 'une valeur de la République'],
    ['empathie', 'sentir ce que l’autre ressent'],
    ['égoïsme', 'penser surtout à soi'],
    ['altruisme', 'vouloir du bien aux autres'],
    ['tolérance', 'accepter des idées différentes'],
  ],
  libres: [
    {
      q: 'Tim garde tous les feutres pour son seul plaisir. Écris le nom de cette attitude.',
      accepted: ['égoïsme', 'l’égoïsme', 'egoisme', 'l’egoisme', 'individualisme', 'l’individualisme'],
      traps: [
        { text: 'altruisme', why: 'L’altruisme veut du bien aux autres : c’est le contraire.' },
        { text: 'empathie', why: 'L’empathie fait sentir ce que l’autre ressent.' },
      ],
      quote: EGOISME_DEF,
      from: TLFI_EGOISME,
      explain: 'Ne penser qu’à son propre intérêt, c’est de l’égoïsme.',
      etapes: ['Pense à un enfant qui garde tous les ballons pour lui.', 'Écris le nom de cette attitude.'],
    },
    {
      q: 'Sara aide un voisin âgé parce qu’elle lui veut du bien. Écris le nom de cette attitude.',
      accepted: ['altruisme', 'l’altruisme'],
      traps: [
        { text: 'égoïsme', why: 'L’égoïsme pense surtout à soi : c’est le contraire.' },
        { text: 'rivalité', why: 'La rivalité veut gagner contre les autres.' },
      ],
      quote: ALTRUISME_DEF,
      from: TLFI_ALTRUISME,
      explain: 'Vouloir du bien aux autres, c’est l’altruisme.',
      etapes: ['Pense à quelqu’un qui aide les autres avec gentillesse.', 'Écris le contraire du mot « égoïsme ».'],
    },
    {
      q: 'ton amie a peur, et tu ressens ce qu’elle vit. Écris le nom de cette capacité.',
      accepted: ['empathie', 'l’empathie'],
      traps: [
        { text: 'égoïsme', why: 'L’égoïsme pense surtout à soi.' },
        { text: 'politesse', why: 'La politesse, ce sont les bonnes manières. Ici, on ressent avec l’autre.' },
      ],
      quote: EMPATHIE_DEF,
      from: ACADEMIE_EMPATHIE,
      explain: 'Pouvoir ressentir ce que l’autre ressent, c’est l’empathie.',
      etapes: ['Imagine que la tristesse d’un ami te touche aussi.', 'Écris le nom de cette capacité.'],
    },
  ],
  docs: [
    {
      title: 'Un camarade triste',
      lines: [
        'Ce matin, Eliot est triste : sa trottinette est cassée.',
        'Maya le voit seul. Elle se demande : « Et moi, qu’est-ce que je ressentirais ? »',
        'Elle s’assoit près de lui et lui propose de jouer avec elle.',
      ],
      qs: [
        {
          q: 'Que fait Maya quand elle se demande ce qu’elle ressentirait à sa place ?',
          a: 'elle fait preuve d’empathie',
          wrong: [
            { label: 'elle fait preuve d’égoïsme', why: 'Maya pense à Eliot : ce n’est pas de l’égoïsme.' },
            { label: 'elle organise un vote', why: 'Personne ne vote dans ce texte.' },
            { label: 'elle se moque de lui', why: 'Maya s’assoit près de lui pour l’aider.' },
          ],
          quote: EMPATHIE_DEF,
          from: ACADEMIE_EMPATHIE,
          explain: 'Maya cherche à ressentir ce qu’Eliot ressent : c’est de l’empathie.',
          etapes: ['Relis la question que se pose Maya.', 'Remarque qu’elle se met à la place d’Eliot.'],
        },
        {
          q: 'Maya vient en aide à Eliot. Quelle valeur de la République cela illustre-t-il ?',
          a: 'la fraternité',
          wrong: [
            { label: 'la rivalité', why: 'Maya ne cherche pas à gagner contre Eliot.' },
            { label: 'l’égoïsme', why: 'Maya pense à un autre élève.' },
            { label: 'le hasard', why: 'Maya choisit d’aider : ce n’est pas un hasard.' },
          ],
          quote: FRATERNITE,
          explain: 'Se soucier d’un camarade illustre la fraternité, valeur de la République.',
          etapes: ['Lis la dernière ligne.', 'Pense à la valeur qui invite à se soucier des autres.'],
        },
      ],
    },
    {
      title: 'Le débat de la récré',
      lines: [
        'La classe débat : faut-il un jeu de ballon ou un jeu de cartes à la récré ?',
        'Bastien crie : « Votre idée est stupide ! »',
        'Anaïs répond calmement : « Je comprends que le ballon te plaise, mais les cartes aident ceux qui n’aiment pas courir. »',
      ],
      qs: [
        {
          q: 'Que fait Anaïs pour donner son opinion ?',
          a: 'elle nuance son propos et tient compte des autres',
          wrong: [
            { label: 'elle crie plus fort', why: 'Anaïs répond calmement : elle ne crie pas.' },
            { label: 'elle change d’avis pour faire plaisir', why: 'Anaïs garde son avis et l’explique avec respect.' },
            { label: 'elle refuse de répondre', why: 'Anaïs répond bel et bien à Bastien.' },
          ],
          quote: NUANCE,
          explain: 'Anaïs nuance son propos : elle reconnaît le goût de Bastien avant de donner son avis.',
          etapes: ['Relis la réponse d’Anaïs.', 'Observe les mots « je comprends ».'],
        },
        {
          q: 'Qui tient compte de ce que ressentent les autres dans ce débat ?',
          a: 'Anaïs',
          wrong: [
            { label: 'Bastien', why: 'Bastien crie et juge l’idée des autres : il n’en tient pas compte.' },
            { label: 'aucun des deux', why: 'Anaïs répond calmement en disant « je comprends ».' },
            { label: 'les deux autant', why: 'Bastien crie « stupide » : il blesse, contrairement à Anaïs.' },
          ],
          quote: NUANCE,
          explain: 'Anaïs parle calmement et reconnaît ce qui plaît à Bastien.',
          etapes: ['Compare la façon de parler des deux enfants.', 'Cherche qui parle sans blesser.'],
        },
      ],
    },
  ],
};

export const FAIRE_SOCIETE_SKILLS: readonly Skill[] = [reglesLois, respectAutrui, egaliteDignite, fraternite].map(
  notion,
);
