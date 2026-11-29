import type { Skill } from '../types.ts';
import { notion, type Notion } from './kit.ts';

/**
 * CM1, « Faire société » (lot em-cm1-01, repris). Les faits citent le programme d'EMC du 13 juin 2024
 * (registre `emc-2024`), la Déclaration de 1789, la Charte des droits de l'Union européenne ou un
 * dictionnaire institutionnel, avec la citation exacte ; les textes à lire du niveau 5 sont écrits pour
 * l'exercice (personnages inventés) et se terminent par une saisie : le mot cherché n'est pas dans le texte. Les symboles de la République ne sont pas au programme de CM1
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
const HARCELEMENT_DEF = 'Le harcèlement scolaire constitue une agression répétée, délibérée';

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
const SENAT = { id: 'senat-rapport-harcelement', label: 'le rapport du Sénat' } as const;

/** Réponses acceptées, avec et sans accents. */
const ecritures = (...mots: readonly string[]): string[] => [
  ...new Set(mots.flatMap((m) => [m, m.normalize('NFD').replace(/\p{M}/gu, '')])),
];

// ——— Notion 1 : règles et lois ———

const reglesLois: Notion = {
  id: 'emcm1-regles-lois',
  title: 'Règles et lois',
  version: 2,
  guide: true,
  hint: 'Pense à ta classe. Qui décide, et comment ? Pour qui vaut la règle ?',
  memo: [
    'Le **civisme**, c’est agir pour le **bien public** en respectant les **règles**.',
    'En **démocratie**, les **citoyens** choisissent des représentants par le **vote**.',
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
      gap: [
        'Le civisme, c’est agir en fonction du ',
        ' et dans le respect des règles.',
        ['bien public', 'bien commun', 'bien de tous'],
      ],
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
        { label: 'de rivalité', why: 'La rivalité veut gagner contre les autres. Ici, tu les aides.' },
      ],
      gap: [
        'Agir pour le bien public en respectant les règles, c’est faire preuve de ',
        '.',
        ['civisme', 'de civisme'],
      ],
      quote: CIVISME,
      explain: 'Agir pour le bien public dans le respect des règles, c’est le civisme.',
      etapes: [
        'Pense à un geste qui aide toute la classe et suit les règles.',
        'Cherche le mot qui désigne cette façon d’agir pour tous.',
      ],
    },
    {
      q: 'Dans une démocratie, comment les citoyens choisissent-ils leurs représentants ?',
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
      gap: ['En démocratie, les citoyens choisissent leurs représentants par le ', '.', ['vote', 'suffrage']],
      quote: VOTE,
      explain: 'En démocratie, les citoyens choisissent des représentants par le vote.',
      etapes: [
        'Imagine ta classe qui choisit ses délégués.',
        'Trouve le moyen qui permet à chacun de donner son choix.',
      ],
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
      gap: ['Selon la Déclaration des ', ' et du citoyen, la loi doit être la même pour tous.', ['droits de l’homme']],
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
        'Pense à une loi qui vaut pareil pour chaque personne.',
        'Cherche l’idée qui veut dire : personne ne passe avant les autres.',
      ],
      avance: true,
    },
    {
      q: 'Quelle réunion d’élèves est un exemple de démocratie à l’école ?',
      a: 'le conseil d’élèves',
      wrong: [
        { label: 'le conseil municipal', why: 'Le conseil municipal réunit les élus de la commune, pas les élèves.' },
        { label: 'la réunion de parents', why: 'Cette réunion est celle des parents, pas celle des élèves.' },
        { label: 'la récréation', why: 'La récréation est un temps de jeu, pas une réunion d’élèves.' },
      ],
      gap: ['Leur réunion porte un autre nom des écoliers : c’est le conseil d’', '.', ['élèves', 'eleves']],
      quote: SCOLAIRE,
      explain: 'Le conseil d’élèves est un exemple de démocratie à l’école.',
      etapes: [
        'Pense à la réunion qui concerne les écoliers eux-mêmes.',
        'Cherche son nom : il commence par « conseil ».',
      ],
    },
    {
      q: 'Une championne et son voisin font la même faute. Que doit faire la loi ?',
      a: 'les traiter de la même façon',
      wrong: [
        {
          label: 'punir seulement le voisin',
          why: 'La loi vaut aussi pour une championne : elle est la même pour tous.',
        },
        { label: 'excuser la championne', why: 'Être connue ne permet pas d’échapper à la loi.' },
        { label: 'laisser le plus fort choisir', why: 'La loi du plus fort n’est pas la même pour tous.' },
      ],
      gap: ['La loi doit être la ', ' pour tous, soit qu’elle protège, soit qu’elle punisse.', ['même', 'meme']],
      quote: LOI_POUR_TOUS,
      from: DDHC,
      explain: 'La loi doit être la même pour tous, pour protéger comme pour punir.',
      etapes: [
        'Compare les deux personnes : leur faute est identique.',
        'Demande-toi si être connu doit changer la réponse de la loi.',
      ],
    },
    {
      q: 'Au parc, quel geste montre du civisme ?',
      a: 'jeter son papier à la poubelle',
      wrong: [
        { label: 'laisser son papier dans l’herbe', why: 'Ce geste salit le parc, qui sert à tout le monde.' },
        { label: 'abîmer un banc', why: 'Abîmer un banc prive les autres : le civisme pense à tous.' },
        { label: 'garder la balançoire pour soi', why: 'Penser seulement à soi n’aide pas les autres.' },
      ],
      gap: ['Au parc, jeter son papier à la poubelle, c’est agir pour le ', ' public.', ['bien']],
      quote: CIVISME,
      explain: 'Jeter son papier à la poubelle sert le bien de tous et respecte les règles.',
      etapes: [
        'Imagine le parc après le passage de nombreux enfants.',
        'Choisis le geste qui le laisse agréable pour tout le monde.',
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
      q: 'Des adultes glissent un bulletin dans une urne pour choisir leurs élus. Écris le nom de ce geste.',
      accepted: ['vote', 'le vote', 'suffrage'],
      traps: [
        { text: 'sondage', why: 'Un sondage demande un avis mais ne décide rien. Le vote, lui, décide.' },
        { text: 'tirage au sort', why: 'Le tirage au sort laisse le hasard décider. Ici, les citoyens choisissent.' },
      ],
      quote: VOTE,
      explain: 'Les citoyens participent aux décisions grâce au vote.',
      etapes: ['Imagine la classe qui lève la main pour choisir.', 'Écris le nom de cette façon de décider ensemble.'],
    },
    {
      q: 'Écris en quatre lettres le nom court de la Déclaration des droits de l’homme et du citoyen.',
      accepted: ['DDHC', 'D.D.H.C.', 'D.D.H.C', 'la DDHC'],
      traps: [
        { text: 'DDH', why: 'Il manque la première lettre de « citoyen ».' },
        { text: 'CIDE', why: 'CIDE désigne la Convention internationale des droits de l’enfant, un autre texte.' },
      ],
      quote: ARTICLES,
      explain: 'Pour écrire ce nom en court, on garde les premières lettres : DDHC.',
      etapes: [
        'Prends les mots Déclaration, droits, homme et citoyen.',
        'Écris la première lettre de chacun, dans cet ordre.',
      ],
    },
    {
      q: 'Des écoliers ont leur réunion, un exemple de démocratie à l’école. Écris son nom, qui commence par « conseil ».',
      accepted: ecritures(
        'conseil d’élèves',
        'le conseil d’élèves',
        'un conseil d’élèves',
        'conseil des élèves',
        'le conseil des élèves',
      ),
      traps: [
        { text: 'conseil municipal', why: 'Le conseil municipal réunit les élus de la commune, pas les écoliers.' },
        { text: 'récréation', why: 'La récréation est un temps de jeu, pas une réunion d’élèves.' },
      ],
      quote: SCOLAIRE,
      explain: 'Le conseil d’élèves est un exemple de démocratie à l’école.',
      etapes: ['Pense à la réunion qui concerne les écoliers eux-mêmes.', 'Écris les trois mots de son nom.'],
    },
    {
      q: 'Dans tout le pays, chacun doit suivre ce texte, qui protège et qui punit. Écris son nom, en trois lettres.',
      accepted: ecritures('loi', 'la loi', 'une loi'),
      traps: [
        { text: 'jeu', why: 'Un jeu a ses règles, mais elles ne valent pas pour tout le pays.' },
        { text: 'avis', why: 'Un avis dit ce que l’on pense. Il ne protège pas et ne punit pas.' },
      ],
      quote: LOI_POUR_TOUS,
      from: DDHC,
      explain: 'Le texte qui protège et punit, pour tout le pays, est la loi.',
      etapes: ['Pense à la grande règle qui vaut pour tout le pays.', 'Écris son nom en trois lettres.'],
    },
    {
      q: 'Un maire et un boulanger roulent trop vite : la même loi les punit. Complète : « l’… devant la loi ».',
      accepted: ecritures('égalité', 'l’égalité', 'une égalité'),
      traps: [
        { text: 'liberté', why: 'La liberté permet d’agir. Ici, les deux hommes sont traités pareil.' },
        { text: 'différence', why: 'La loi ne fait pas de différence entre les deux hommes.' },
      ],
      quote: LOI_POUR_TOUS,
      from: DDHC,
      explain: 'La loi punit les deux hommes pareil : c’est l’égalité devant la loi.',
      etapes: ['Remarque que les deux hommes sont traités pareil.', 'Écris le mot qui veut dire « traités pareil ».'],
    },
  ],
  docs: [
    {
      title: 'La salle de peinture',
      lines: [
        'Mila est déléguée. Ce matin, les élèves se réunissent avec elle.',
        'Il faut décider comment ranger la salle après la peinture.',
        'Chaque élève donne son idée, puis lève la main pour en choisir une.',
        'Tous suivent l’idée choisie par le plus grand nombre.',
      ],
      qs: [
        {
          q: 'Les élèves lèvent la main pour choisir. Écris le nom de ce geste.',
          accepted: ecritures(
            'vote',
            'le vote',
            'un vote',
            'vote à main levée',
            'un vote à main levée',
            'suffrage',
            'le suffrage',
          ),
          traps: [
            { text: 'sondage', why: 'Un sondage demande un avis mais ne décide rien. Ici, la classe décide.' },
            { text: 'tirage au sort', why: 'Le hasard ne choisit pas ici : les élèves lèvent la main.' },
          ],
          quote: VOTE,
          explain: 'Lever la main pour décider ensemble, c’est un vote.',
          etapes: ['Cherche ce que fait la classe après les idées.', 'Écris le nom de cette façon de choisir.'],
        },
        {
          q: 'La réunion de Mila est un exemple de démocratie à l’école. Écris son nom, qui commence par « conseil ».',
          accepted: ecritures(
            'conseil d’élèves',
            'le conseil d’élèves',
            'un conseil d’élèves',
            'conseil des élèves',
            'le conseil des élèves',
          ),
          traps: [
            { text: 'récréation', why: 'La récréation est un temps de jeu, pas une réunion d’élèves.' },
            { text: 'conseil municipal', why: 'Le conseil municipal réunit les élus de la commune.' },
          ],
          quote: SCOLAIRE,
          explain: 'Cette réunion d’élèves est un conseil d’élèves.',
          etapes: ['Pense à la démocratie à l’école.', 'Écris le nom de la réunion : il commence par « conseil ».'],
        },
      ],
    },
    {
      title: 'La règle du couloir',
      lines: [
        'Dans l’école de Noé, une règle dit : « On marche dans les couloirs. »',
        'Cette règle vaut pour les élèves, les maîtres et les visiteurs.',
        'Un grand de CM2 court. Un adulte lui rappelle la règle, comme à n’importe qui.',
      ],
      qs: [
        {
          q: 'La loi aussi vaut pour tous. Complète : « l’… devant la loi ».',
          accepted: ecritures('égalité', 'l’égalité', 'une égalité'),
          traps: [
            { text: 'liberté', why: 'La liberté permet d’agir. Ici, chacun suit la même règle.' },
            { text: 'différence', why: 'La règle ne fait pas de différence entre les personnes.' },
          ],
          quote: LOI_POUR_TOUS,
          from: DDHC,
          explain: 'Une loi identique pour tous, c’est l’égalité devant la loi.',
          etapes: ['Observe qui doit suivre la règle du couloir.', 'Écris le mot qui veut dire « traités pareil ».'],
        },
        {
          q: 'Quel texte de 1789 dit que la loi doit être la même pour tous ? Écris son nom court, en quatre lettres.',
          accepted: ecritures('DDHC', 'D.D.H.C.', 'D.D.H.C', 'la DDHC'),
          traps: [
            { text: 'DDH', why: 'Il manque la première lettre de « citoyen ».' },
            { text: 'CIDE', why: 'CIDE désigne la Convention des droits de l’enfant, un autre texte.' },
          ],
          quote: LOI_POUR_TOUS,
          from: DDHC,
          explain: 'La Déclaration des droits de l’homme et du citoyen le dit.',
          etapes: [
            'Retrouve le nom du grand document de 1789.',
            'Écris les premières lettres : Déclaration, droits, homme, citoyen.',
          ],
        },
      ],
    },
    {
      title: 'Le jardin de l’école',
      lines: [
        'Sami et Noa voient des papiers dans le jardin de l’école.',
        'Noa dit : « Ce n’est pas à moi », puis elle s’en va.',
        'Sami les met dans la bonne poubelle, comme le demande la règle.',
        'Il veut que le jardin reste agréable pour toutes les classes.',
      ],
      qs: [
        {
          q: 'Un seul des deux élèves pense à toutes les classes. Écris le nom de sa façon d’agir.',
          accepted: ecritures('civisme', 'le civisme', 'du civisme'),
          traps: [
            { text: 'égoïsme', why: 'L’égoïsme, c’est ne penser qu’à soi. Ici, on pense aux autres.' },
            { text: 'incivilité', why: 'Une incivilité gêne les autres. C’est le contraire.' },
          ],
          quote: CIVISME,
          explain: 'Agir pour tous en suivant les règles, c’est le civisme.',
          etapes: ['Regarde pour qui Sami agit et ce qu’il respecte.', 'Trouve le mot qui ressemble à « civique ».'],
        },
        {
          q: 'Sami agit pour tout le monde. Complète : « Il agit pour le bien… ».',
          accepted: ecritures('public', 'commun', 'de tous', 'bien public', 'bien commun', 'le bien commun'),
          traps: [
            { text: 'personnel', why: 'Un bien personnel sert à une seule personne. Sami pense à tous.' },
            { text: 'privé', why: 'Ce qui est privé sert à quelques personnes. Le jardin sert à tous.' },
          ],
          quote: CIVISME,
          explain: 'Le civisme vise le bien public.',
          etapes: [
            'Cherche le mot qui désigne ce qui sert à toute la société.',
            'Complète l’expression de la leçon : le bien…',
          ],
        },
      ],
    },
    {
      title: 'Les délégués de Jade',
      lines: [
        'Dans la classe de Jade, deux élèves veulent être délégués.',
        'Chacun présente ses idées. Puis chaque élève écrit un nom sur un papier.',
        'Les papiers vont dans une boîte. La maîtresse les compte devant tous.',
      ],
      qs: [
        {
          q: 'En glissant un nom dans la boîte, que fait chaque élève ? Écris le nom de ce geste.',
          accepted: ecritures(
            'vote',
            'le vote',
            'un vote',
            'vote à main levée',
            'un vote à main levée',
            'suffrage',
            'le suffrage',
          ),
          traps: [
            { text: 'sondage', why: 'Un sondage demande un avis mais ne décide rien.' },
            { text: 'tirage au sort', why: 'La maîtresse compte les papiers : le hasard ne décide pas.' },
          ],
          quote: VOTE,
          explain: 'Écrire un nom pour choisir, c’est un vote.',
          etapes: ['Observe comment les délégués sont choisis.', 'Écris le nom de ce geste.'],
        },
        {
          q: 'En France, les citoyens votent aussi. Quel mot en « -cratie » désigne ce système ? Écris-le.',
          accepted: ecritures('démocratie', 'la démocratie', 'une démocratie'),
          traps: [
            { text: 'aristocratie', why: 'Dans une aristocratie, un petit groupe a le pouvoir.' },
            { text: 'bureaucratie', why: 'La bureaucratie parle des bureaux et des papiers, pas du vote.' },
          ],
          quote: VOTE,
          explain: 'Un système où les citoyens votent est une démocratie.',
          etapes: ['Pense au système où les citoyens votent.', 'Écris le mot qui finit par « -cratie ».'],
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
        ecritures('diversité', 'différence', 'différences'),
      ],
      quote: DIVERSITE,
      explain: 'On respecte les autres dans leur diversité : croyances, idées, convictions.',
      etapes: [
        'Regarde ta classe : les élèves ne pensent pas tous pareil.',
        'Cherche le mot qui montre que chaque élève est unique.',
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
      etapes: [
        'Pense à un ami qui a choisi autre chose que toi.',
        'Cherche comment garder ton choix sans rabaisser le sien.',
      ],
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
      q: 'Dans le bus, Max met ses pieds sur le siège et gêne ses voisins. Écris le nom de ce geste.',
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
      etapes: ['Pense à un geste qui gêne quelqu’un dans le bus.', 'Écris le nom de ce genre de geste.'],
    },
    {
      q: 'Aya tient la porte et salue la gardienne. Écris le nom de ces bonnes manières, en un seul mot.',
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
      q: 'Au centre de loisirs, les enfants ont des croyances variées. Écris le mot de la leçon pour cette variété.',
      accepted: ecritures('diversité', 'la diversité'),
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
    {
      q: 'Un coup blesse un camarade. Écris le mot de la leçon qui veut dire : rester sans blessure ni atteinte.',
      accepted: ecritures('intégrité', 'intégrité personnelle'),
      traps: [
        { text: 'avis', why: 'Un avis dit ce que l’on pense. Ici, c’est le corps qui est blessé.' },
        { text: 'goûter', why: 'Le goûter n’a rien à voir avec un coup reçu.' },
      ],
      quote: DIVERSITE,
      explain: 'Rester sans blessure ni atteinte, c’est garder son intégrité.',
      etapes: ['Pense au mot qui veut dire : rester sans blessure.', 'Écris ce mot de la leçon.'],
    },
    {
      q: 'Nina trie ses déchets pour le bien de tous, en suivant les règles. Écris le nom de cette façon d’agir.',
      accepted: ecritures('civisme', 'le civisme', 'du civisme'),
      traps: [
        { text: 'égoïsme', why: 'L’égoïsme, c’est ne penser qu’à soi. Ici, on pense aux autres.' },
        { text: 'incivilité', why: 'Une incivilité gêne les autres. C’est le contraire.' },
      ],
      quote: CIVISME,
      explain: 'Agir pour le bien public en respectant les règles, c’est le civisme.',
      etapes: ['Regarde pour qui Nina fait ce geste.', 'Trouve le mot qui ressemble à « civique ».'],
    },
    {
      q: 'Yanis écoute Sofia, qui a une autre idée, sans se moquer. Complète : « Yanis a du… pour elle ».',
      accepted: ecritures('respect'),
      traps: [
        { text: 'mépris', why: 'Le mépris rabaisse l’autre. Yanis fait le contraire.' },
        { text: 'dégoût', why: 'Le dégoût repousse. Yanis, lui, écoute Sofia.' },
      ],
      quote: CHOIX,
      explain: 'Écouter sans se moquer, c’est montrer du respect.',
      etapes: ['Observe comment Yanis écoute Sofia.', 'Écris le mot qui montre qu’il tient compte d’elle.'],
    },
  ],
  docs: [
    {
      title: 'La file de la cantine',
      lines: [
        'À la cantine, Lina arrive en retard. Elle se glisse devant Hugo, sans rien dire.',
        'Hugo soupire. Un autre élève jette son emballage par terre.',
        'La surveillante dit : « Chacun attend son tour et laisse l’endroit propre. »',
      ],
      qs: [
        {
          q: 'Comment appelle-t-on ces deux gestes qui gênent les autres ? Écris le nom.',
          accepted: ecritures(
            'incivilité',
            'une incivilité',
            'l’incivilité',
            'incivilités',
            'des incivilités',
            'les incivilités',
            'impolitesse',
            'une impolitesse',
            'des impolitesses',
          ),
          traps: [
            { text: 'civisme', why: 'Le civisme sert le bien de tous. Ces gestes gênent.' },
            { text: 'politesse', why: 'La politesse respecte les autres. Ces gestes font le contraire.' },
          ],
          quote: INCIVILITE_DEF,
          from: TLFI_INCIVILITE,
          explain: 'Doubler et jeter un emballage sont des incivilités.',
          etapes: ['Repère les gestes qui gênent les autres élèves.', 'Écris le nom de ce genre de gestes.'],
        },
        {
          q: 'Un élève attend son tour et ramasse, pour le bien de tous. Écris le nom de cette façon d’agir.',
          accepted: ecritures('civisme', 'le civisme', 'du civisme'),
          traps: [
            { text: 'égoïsme', why: 'L’égoïsme, c’est ne penser qu’à soi. Ici, on pense aux autres.' },
            { text: 'incivilité', why: 'Une incivilité gêne les autres. C’est le contraire.' },
          ],
          quote: CIVISME,
          explain: 'Agir pour le bien public en respectant les règles, c’est le civisme.',
          etapes: ['Pense à l’élève qui attend son tour et ramasse.', 'Trouve le mot qui ressemble à « civique ».'],
        },
      ],
    },
    {
      title: 'Une idée pour la fête',
      lines: [
        'En classe, on prépare une fête. Nora propose un jeu. Sam préfère un goûter.',
        'Sam dit : « Ton idée est nulle ! » Nora baisse la tête.',
        'La maîtresse lui propose de dire : « Je préfère le goûter. Et toi, pourquoi ce jeu ? »',
      ],
      qs: [
        {
          q: 'Dans la classe, les idées ne sont pas toutes pareilles. Écris le mot de la leçon pour cette variété.',
          accepted: ecritures('diversité', 'la diversité'),
          traps: [
            { text: 'égalité', why: 'L’égalité parle de ce qui est pareil pour tous.' },
            { text: 'discrimination', why: 'La discrimination traite moins bien. Ici, on parle des idées variées.' },
          ],
          quote: DIVERSITE,
          explain: 'Les idées différentes forment la diversité.',
          etapes: ['Compare l’idée de Nora et celle de Sam.', 'Écris le nom qui rassemble ces différences.'],
        },
        {
          q: 'Avec la nouvelle phrase, Sam ne blesse plus Nora. Complète : « Il lui montre du… ».',
          accepted: ecritures('respect'),
          traps: [
            { text: 'mépris', why: 'Le mépris rabaisse. La nouvelle phrase fait le contraire.' },
            { text: 'dégoût', why: 'Le dégoût repousse. La nouvelle phrase pose une question.' },
          ],
          quote: CHOIX,
          explain: 'Sam garde son choix et respecte celui de Nora : il lui montre du respect.',
          etapes: ['Compare les deux façons de parler à Nora.', 'Écris ce que la seconde façon montre à Nora.'],
        },
      ],
    },
    {
      title: 'La voisine de Malo',
      lines: [
        'Malo et son cousin croisent la nouvelle voisine dans l’escalier.',
        'Le cousin passe devant elle sans la regarder.',
        'Malo lui dit bonjour et lui tient la porte.',
        'Elle lui rend son gant tombé, et il la remercie.',
      ],
      qs: [
        {
          q: 'Un seul des deux garçons a de bonnes manières. Écris le nom de ces bonnes manières, en un mot.',
          accepted: ecritures(
            'politesse',
            'la politesse',
            'de la politesse',
            'civilité',
            'la civilité',
            'savoir-vivre',
            'le savoir-vivre',
          ),
          traps: [
            { text: 'incivilité', why: 'Une incivilité gêne les autres. Malo, lui, les respecte.' },
            { text: 'timidité', why: 'La timidité gêne pour parler. Malo salue sa voisine.' },
          ],
          quote: POLITESSE_DEF,
          from: TLFI_POLITESSE,
          explain: 'Saluer, aider et remercier, c’est la politesse.',
          etapes: ['Repère les mots et les gestes de Malo.', 'Écris le nom de ces bonnes manières.'],
        },
        {
          q: 'Un autre jour, Malo claque exprès la porte au nez de sa voisine. Écris le nom de ce genre de geste.',
          accepted: ecritures(
            'incivilité',
            'une incivilité',
            'l’incivilité',
            'incivilités',
            'des incivilités',
            'les incivilités',
            'impolitesse',
            'une impolitesse',
            'des impolitesses',
          ),
          traps: [
            { text: 'politesse', why: 'La politesse respecte les autres. Ce geste fait le contraire.' },
            { text: 'civisme', why: 'Le civisme pense à tous. Ce geste gêne la voisine.' },
          ],
          quote: INCIVILITE_DEF,
          from: TLFI_INCIVILITE,
          explain: 'Un geste impoli qui gêne les autres est une incivilité.',
          etapes: ['Imagine ce que ressent la voisine.', 'Écris le nom de ce geste impoli.'],
        },
      ],
    },
    {
      title: 'Au centre de loisirs',
      lines: [
        'Inaya et Paul n’ont ni les mêmes idées ni les mêmes croyances.',
        'Un enfant veut pousser Inaya pour qu’elle change d’avis.',
        'L’animateur l’arrête : « Personne ne doit être blessé. »',
      ],
      qs: [
        {
          q: 'Imagine que tout le monde doive penser comme Paul. Qu’est-ce que le groupe perdrait ? Écris le mot de la leçon.',
          accepted: ecritures('diversité', 'la diversité'),
          traps: [
            { text: 'égalité', why: 'L’égalité donne les mêmes droits. Penser pareil n’est pas un droit en plus.' },
            { text: 'incivilité', why: 'Le groupe ne perdrait pas un geste impoli, mais ses idées variées.' },
          ],
          quote: DIVERSITE,
          explain: 'Si chacun devait penser pareil, le groupe perdrait sa diversité.',
          etapes: [
            'Compare un groupe où chacun pense pareil et le groupe d’Inaya.',
            'Écris le mot qui désigne des idées et des croyances variées.',
          ],
        },
        {
          q: 'L’animateur protège Inaya des coups. Écris le mot de la leçon qui veut dire : rester sans blessure.',
          accepted: ecritures('intégrité'),
          traps: [
            { text: 'affaire', why: 'Il ne s’agit pas d’un objet : l’animateur protège Inaya elle-même.' },
            { text: 'idée', why: 'Ici, on parle des coups, donc du corps d’Inaya.' },
          ],
          quote: DIVERSITE,
          explain: 'Protéger quelqu’un des coups, c’est respecter son intégrité.',
          etapes: ['Pense au mot qui veut dire : rester sans blessure.', 'Écris ce mot de la leçon.'],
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
      text: 'La Charte des droits fondamentaux de l’Union européenne commence par la dignité.',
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
        { label: 'l’égalité de réussite', why: 'La loi qui protège ne donne pas à chacun la même réussite.' },
        { label: 'l’égalité des opinions', why: 'On peut penser autrement. Ici, on parle de la protection de la loi.' },
      ],
      gap: ['La loi protège chacun de la même façon : c’est l’égalité en ', '.', ['droit', 'droits']],
      quote: EGAUX,
      from: DDHC,
      explain: 'Être égaux en droits, c’est avoir les mêmes droits.',
      etapes: [
        'Pense à deux enfants que la loi protège pareil.',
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
      q: 'Quel mot désigne le fait d’accepter chez les autres des idées différentes des tiennes ?',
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
        'Se moquer d’un camarade pour le rabaisser porte atteinte à la ',
        ' de la personne.',
        ['dignité', 'dignite'],
      ],
      quote: DISCRIMINATION,
      explain: 'Une moquerie rabaisse : elle porte atteinte à la personne et à sa dignité.',
      etapes: [
        'Imagine ce que tu ressens quand un geste te rabaisse.',
        'Demande-toi ce que ce geste ne respecte pas chez l’autre.',
      ],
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
      q: 'Un club refuse un enfant à cause de sa couleur de peau. Écris le mot de la leçon pour ce traitement.',
      accepted: ecritures(
        'discrimination',
        'une discrimination',
        'la discrimination',
        'discrimination raciale',
        'une discrimination raciale',
        'la discrimination raciale',
      ),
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
      q: 'Omar a un autre avis que toi, et tu l’admets sans te moquer. Écris le mot de la leçon pour cette attitude.',
      accepted: ecritures('tolérance', 'la tolérance', 'de la tolérance', 'respect', 'le respect', 'du respect'),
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
      q: 'Riche ou pauvre, chacun a la même protection de la loi. Complète : « l’égalité en… ».',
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
    {
      q: 'Enfant, adulte ou personne âgée : aucun ne vaut moins. Écris le nom de la valeur de chaque personne.',
      accepted: ecritures('dignité', 'la dignité', 'sa dignité'),
      traps: [
        { text: 'richesse', why: 'La richesse change d’une personne à l’autre. Ici, la valeur est la même.' },
        { text: 'force', why: 'La force change avec l’âge. Cette valeur, elle, ne change pas.' },
      ],
      quote: DIGNITE_DEF,
      from: ACADEMIE_DIGNITE,
      explain: 'La valeur de chaque personne, que tous doivent respecter, est sa dignité.',
      etapes: ['Pense à ce que personne n’a le droit de rabaisser.', 'Écris le nom de cette valeur.'],
    },
    {
      q: 'À l’école, une fille et un garçon doivent avoir les mêmes chances. Complète : « l’… entre filles et garçons ».',
      accepted: ecritures('égalité', 'l’égalité', 'une égalité'),
      traps: [
        { text: 'rivalité', why: 'La rivalité oppose. Ici, on veut la même chose pour chacun.' },
        { text: 'différence', why: 'On ne veut pas traiter les filles autrement que les garçons.' },
      ],
      quote: DISCRIMINATION,
      explain: 'Les mêmes chances pour les filles et les garçons, c’est l’égalité.',
      etapes: ['Remarque les mots « les mêmes chances ».', 'Écris le mot qui veut dire « traités pareil ».'],
    },
    {
      q: 'Un élève se moque sans cesse d’un camarade. Complète avec le mot de la leçon : « c’est une… à la personne ».',
      accepted: ecritures('atteinte'),
      traps: [
        { text: 'politesse', why: 'La politesse respecte l’autre. Une moquerie fait le contraire.' },
        { text: 'aide', why: 'Se moquer n’aide pas : cela blesse.' },
      ],
      quote: DISCRIMINATION,
      explain: 'Une moquerie blesse et rabaisse : c’est une atteinte à la personne.',
      etapes: [
        'Pense à un acte qui blesse ou rabaisse quelqu’un.',
        'Écris le mot de la leçon qui commence par « att ».',
      ],
    },
  ],
  docs: [
    {
      title: 'À la récré',
      lines: [
        'Un groupe refuse que Tom joue au ballon : il vient d’arriver et il a un accent.',
        'Tom reste seul. Plus tard, Inès dit : « Chacun peut jouer, Tom comme les autres. Viens ! »',
        'Le groupe comprend alors son erreur.',
      ],
      qs: [
        {
          q: 'Écris le mot de la leçon pour le refus fait à Tom.',
          accepted: ecritures('discrimination', 'une discrimination', 'la discrimination'),
          traps: [
            { text: 'tolérance', why: 'La tolérance accepte les différences. Le groupe fait le contraire.' },
            { text: 'égalité', why: 'L’égalité traite chacun aussi bien. Ici, Tom est écarté.' },
          ],
          quote: DISCRIMINATION_DEF,
          from: TLFI_DISCRIMINATION,
          explain: 'Écarter Tom à cause de son accent est une discrimination.',
          etapes: ['Cherche la raison donnée pour écarter Tom.', 'Écris le nom de ce traitement injuste.'],
        },
        {
          q: 'Inès veut que Tom soit traité comme les autres. Complète : « l’égalité en… ».',
          accepted: ecritures('droit', 'droits'),
          traps: [
            { text: 'taille', why: 'La taille ne compte pas pour être traité comme les autres.' },
            { text: 'richesse', why: 'Inès ne parle pas d’argent.' },
          ],
          quote: EGAUX,
          from: DDHC,
          explain: 'Traiter chacun pareil, c’est respecter l’égalité en droit.',
          etapes: ['Pense à ce qu’Inès demande pour Tom.', 'Écris le mot qui suit « égalité en » dans la leçon.'],
        },
      ],
    },
    {
      title: 'Les idées de chacun',
      lines: [
        'En classe, Chloé donne son idée. Léo et Hugo ne sont pas ses amis.',
        'Hugo rit de son idée et la rejette tout de suite.',
        'Léo, lui, écoute Chloé jusqu’au bout.',
        'Il dit : « Je ne pense pas comme toi, mais ton avis compte. »',
      ],
      qs: [
        {
          q: 'Léo accepte une idée qui n’est pas la sienne, Hugo non. Écris le mot de la leçon pour ce qui manque à Hugo.',
          accepted: ecritures('tolérance', 'la tolérance', 'de la tolérance'),
          traps: [
            { text: 'indifférence', why: 'Léo écoute Chloé : il s’intéresse à ce qu’elle dit.' },
            { text: 'discrimination', why: 'Léo ne traite pas Chloé moins bien.' },
          ],
          quote: TOLERANCE,
          explain: 'Accepter les idées d’une personne qui n’est pas son amie, c’est la tolérance.',
          etapes: ['Compare ce que font Hugo et Léo devant Chloé.', 'Écris le nom de ce que Léo montre et pas Hugo.'],
        },
        {
          q: 'Léo sait que Chloé vaut autant que lui. Quel nom porte la valeur de chaque personne ? Écris-le.',
          accepted: ecritures('dignité', 'la dignité', 'sa dignité'),
          traps: [
            { text: 'richesse', why: 'La richesse parle de l’argent, pas de la valeur d’une personne.' },
            { text: 'force', why: 'La force ne donne pas plus de valeur à une personne.' },
          ],
          quote: DIGNITE_DEF,
          from: ACADEMIE_DIGNITE,
          explain: 'La valeur de chaque personne est sa dignité.',
          etapes: ['Pense à ce que chaque personne possède, sans le gagner.', 'Écris le nom de cette valeur.'],
        },
      ],
    },
    {
      title: 'Le poème de Lou',
      lines: [
        'Lou lit son poème. Max l’imite avec une voix ridicule pour faire rire.',
        'Lou rougit et veut quitter la classe.',
        'Une camarade dit : « Arrête, tu la rabaisses devant tout le monde ! »',
      ],
      qs: [
        {
          q: 'Max n’écarte pas Lou, mais il la blesse. Écris le nom que la leçon donne à cet acte.',
          accepted: ecritures(
            'atteinte à la personne',
            'une atteinte à la personne',
            'l’atteinte à la personne',
            'atteinte à sa personne',
            'une atteinte à sa personne',
            'atteinte à la personne d’autrui',
            'une atteinte à la personne d’autrui',
            'atteinte',
            'une atteinte',
            'l’atteinte',
            'atteinte à la dignité',
            'une atteinte à la dignité',
          ),
          traps: [
            { text: 'discrimination', why: 'Max n’écarte pas Lou d’une activité : il la blesse par des moqueries.' },
            { text: 'aide', why: 'Max n’aide pas Lou : il la blesse.' },
          ],
          quote: DISCRIMINATION,
          explain: 'Rabaisser quelqu’un, c’est une atteinte à la personne.',
          etapes: ['Pense à ce que la moquerie fait à Lou.', 'Écris le mot de la leçon pour un acte qui blesse.'],
        },
        {
          q: 'Max doit respecter Lou, même s’il rit de son poème. Écris le nom de la valeur de chaque personne.',
          accepted: ecritures('dignité', 'la dignité', 'sa dignité'),
          traps: [
            { text: 'réussite', why: 'Cette valeur ne dépend pas de la réussite du poème.' },
            { text: 'richesse', why: 'La richesse n’a rien à voir avec le respect dû à Lou.' },
          ],
          quote: DIGNITE_DEF,
          from: ACADEMIE_DIGNITE,
          explain: 'Toute personne a une dignité que les autres respectent.',
          etapes: ['Pense à ce que personne n’a le droit de rabaisser.', 'Écris le nom de cette valeur.'],
        },
      ],
    },
    {
      title: 'L’atelier cuisine',
      lines: [
        'L’animateur dit : « Les garçons coupent les fruits, les filles rangent. »',
        'Alice veut couper aussi. Il refuse parce qu’elle est une fille.',
        'Sacha répond : « Elle peut le faire comme moi ! »',
      ],
      qs: [
        {
          q: 'Écris le mot de la leçon pour le traitement subi par Alice.',
          accepted: ecritures('discrimination', 'une discrimination', 'la discrimination'),
          traps: [
            { text: 'tolérance', why: 'La tolérance accepte les autres. Alice, elle, est écartée.' },
            { text: 'politesse', why: 'Écarter Alice ainsi n’est pas une politesse.' },
          ],
          quote: DISCRIMINATION_DEF,
          from: TLFI_DISCRIMINATION,
          explain: 'Traiter Alice moins bien parce qu’elle est une fille est une discrimination.',
          etapes: ['Cherche la seule raison du refus.', 'Écris le nom de ce traitement injuste.'],
        },
        {
          q: 'Les filles et les garçons ne sont pas traités pareil. Quelle idée n’est pas respectée ? Écris un mot.',
          accepted: ecritures('égalité', 'l’égalité', 'une égalité'),
          traps: [
            { text: 'rivalité', why: 'Sacha ne cherche pas à gagner contre Alice.' },
            { text: 'silence', why: 'Le silence n’est pas le sujet : Alice est traitée autrement.' },
          ],
          quote: DISCRIMINATION,
          explain: 'Les filles et les garçons ne sont pas traités pareil : l’égalité manque.',
          etapes: ['Compare ce que peuvent faire Sacha et Alice.', 'Écris le mot qui veut dire « traités pareil ».'],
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
  sources: ['cnrtl-fraternite'],
  faits: [
    {
      q: 'La fraternité est une valeur et un principe de quoi ?',
      a: 'de la République',
      wrong: [
        { label: 'd’une seule famille', why: 'La fraternité va bien plus loin qu’une famille.' },
        { label: 'de la classe seulement', why: 'La fraternité ne s’arrête pas aux élèves d’une classe.' },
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
      explain: 'L’empathie est la capacité de ressentir ce que l’autre ressent.',
      etapes: ['Imagine que tu te mets à la place de ton camarade.', 'Choisis le mot qui désigne cette capacité.'],
    },
    {
      q: 'Contre quoi l’empathie aide-t-elle à lutter ?',
      a: 'la violence et le harcèlement',
      wrong: [
        { label: 'les désaccords et les débats', why: 'On peut ne pas être d’accord et débattre calmement.' },
        {
          label: 'les différences entre les élèves',
          why: 'Les différences se respectent : on ne lutte pas contre elles.',
        },
        { label: 'les jeux où l’on veut gagner', why: 'Vouloir gagner un jeu n’est pas agresser quelqu’un.' },
      ],
      gap: ['L’empathie aide à lutter contre la violence et le ', '.', ['harcèlement', 'harcelement']],
      quote: MOTEUR,
      explain: 'L’empathie aide à lutter contre les discriminations, la violence et le harcèlement.',
      etapes: [
        'Pense à ce qui fait souffrir un élève à l’école.',
        'Choisis ce que l’on évite en comprenant les autres.',
      ],
    },
    {
      q: 'À l’école, comment appelle-t-on une agression répétée et faite exprès ?',
      a: 'le harcèlement',
      wrong: [
        { label: 'le débat', why: 'Dans un débat, chacun donne son avis sans agresser.' },
        { label: 'la timidité', why: 'La timidité, c’est être gêné devant les autres.' },
        { label: 'la rivalité', why: 'La rivalité veut gagner. Elle ne désigne pas des agressions répétées.' },
      ],
      gap: ['Une agression répétée et faite exprès à l’école, c’est le ', ' scolaire.', ['harcèlement', 'harcelement']],
      quote: HARCELEMENT_DEF,
      from: SENAT,
      explain: 'Une agression répétée et voulue à l’école est du harcèlement.',
      etapes: ['Repère les mots « répétée » et « exprès ».', 'Choisis le nom de ces agressions qui recommencent.'],
    },
    {
      q: 'En débat, comment donnes-tu ton avis en respectant les autres ?',
      a: 'je nuance mon propos',
      wrong: [
        { label: 'je crie plus fort', why: 'Crier ne tient pas compte de ce que ressentent les autres.' },
        { label: 'je coupe la parole', why: 'Couper la parole ne respecte pas celui qui parle.' },
        { label: 'je me tais toujours', why: 'Tu peux donner ton avis, avec des mots mesurés.' },
      ],
      gap: [
        'En débat, je ',
        ' mon propos : je ne juge pas tout d’un bloc.',
        ecritures('nuance', 'modère', 'tempère', 'mesure'),
      ],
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
      q: 'Tim garde tous les feutres pour son seul plaisir. Écris le mot de la leçon pour cette attitude.',
      accepted: ecritures('égoïsme', 'l’égoïsme', 'de l’égoïsme'),
      traps: [
        { text: 'altruisme', why: 'L’altruisme veut du bien aux autres : c’est le contraire.' },
        { text: 'empathie', why: 'L’empathie fait sentir ce que l’autre ressent.' },
      ],
      quote: EGOISME_DEF,
      from: TLFI_EGOISME,
      explain: 'Ne penser qu’à son propre intérêt, c’est de l’égoïsme.',
      etapes: ['Pense à un enfant qui garde tous les feutres pour lui.', 'Écris le nom de cette attitude.'],
    },
    {
      q: 'Sara porte les courses d’un voisin âgé, sans rien attendre. Écris le mot de la leçon pour cette attitude.',
      accepted: ecritures('altruisme', 'l’altruisme', 'de l’altruisme'),
      traps: [
        { text: 'égoïsme', why: 'L’égoïsme pense surtout à soi : c’est le contraire.' },
        { text: 'rivalité', why: 'La rivalité veut gagner contre les autres.' },
      ],
      quote: ALTRUISME_DEF,
      from: TLFI_ALTRUISME,
      explain: 'Vouloir du bien aux autres, c’est l’altruisme.',
      etapes: ['Pense à quelqu’un qui aide sans penser d’abord à lui.', 'Écris le contraire du mot « égoïsme ».'],
    },
    {
      q: 'Ton amie a peur, et tu ressens ce qu’elle vit. Écris le nom de cette capacité.',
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
    {
      q: 'Après une tempête, des habitants aident des voisins inconnus. Écris le nom de la valeur de la République qu’ils montrent.',
      accepted: ecritures('fraternité', 'la fraternité'),
      traps: [
        { text: 'rivalité', why: 'La rivalité veut gagner contre les autres. Ici, on les aide.' },
        { text: 'égoïsme', why: 'L’égoïsme pense surtout à soi. Ces habitants pensent aux autres.' },
      ],
      quote: FRATERNITE,
      explain: 'Penser aux autres et les aider illustre la fraternité.',
      etapes: ['Pense à la valeur qui invite à se soucier des autres.', 'Écris le nom de cette valeur.'],
    },
    {
      q: 'Hugo n’est pas ami avec Léna, mais il accepte qu’elle pense autrement. Écris le mot de la leçon pour cette attitude.',
      accepted: ecritures('tolérance', 'la tolérance', 'de la tolérance'),
      traps: [
        { text: 'rivalité', why: 'La rivalité veut gagner contre l’autre. Hugo accepte ses idées.' },
        { text: 'moquerie', why: 'La moquerie rabaisse. Hugo ne se moque pas.' },
      ],
      quote: TOLERANCE,
      explain: 'Accepter les idées d’une personne qui n’est pas son amie, c’est la tolérance.',
      etapes: ['Remarque que Hugo accepte une idée différente.', 'Écris le nom de cette attitude.'],
    },
    {
      q: 'Chaque jour, exprès, des élèves insultent le même camarade. Écris le nom de ces agressions répétées.',
      accepted: ecritures(
        'harcèlement',
        'le harcèlement',
        'du harcèlement',
        'harcèlement scolaire',
        'le harcèlement scolaire',
        'du harcèlement scolaire',
      ),
      traps: [
        { text: 'débat', why: 'Dans un débat, chacun donne son avis. Ici, on insulte.' },
        { text: 'jeu', why: 'Un jeu amuse tout le monde. Ici, un élève souffre.' },
      ],
      quote: HARCELEMENT_DEF,
      from: SENAT,
      explain: 'Une agression répétée et voulue à l’école est du harcèlement.',
      etapes: ['Remarque que les insultes reviennent chaque jour.', 'Écris le nom de ces agressions.'],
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
          q: 'Maya se met à la place d’Eliot. Écris le nom de cette capacité.',
          accepted: ecritures('empathie', 'l’empathie', 'de l’empathie'),
          traps: [
            { text: 'égoïsme', why: 'L’égoïsme pense surtout à soi. Maya pense à Eliot.' },
            { text: 'politesse', why: 'La politesse, ce sont les bonnes manières. Maya ressent avec Eliot.' },
          ],
          quote: EMPATHIE_DEF,
          from: ACADEMIE_EMPATHIE,
          explain: 'Se mettre à la place de l’autre, c’est de l’empathie.',
          etapes: ['Imagine la question que Maya se pose.', 'Écris le nom de cette capacité.'],
        },
        {
          q: 'Maya se soucie d’un camarade seul. Écris le nom de la valeur de la République qu’elle montre.',
          accepted: ecritures('fraternité', 'la fraternité'),
          traps: [
            { text: 'rivalité', why: 'Maya ne cherche pas à gagner contre Eliot.' },
            { text: 'égoïsme', why: 'Maya pense à un autre élève.' },
          ],
          quote: FRATERNITE,
          explain: 'Se soucier d’un camarade illustre la fraternité.',
          etapes: ['Pense à la valeur qui invite à penser aux autres.', 'Écris le nom de cette valeur.'],
        },
      ],
    },
    {
      title: 'Le débat de la récré',
      lines: [
        'La classe débat : faut-il un jeu de ballon ou un jeu de cartes à la récré ?',
        'Bastien crie : « Votre idée est stupide ! »',
        'Anaïs répond calmement : « Je vois que tu aimes le ballon, mais les cartes aident ceux qui n’aiment pas courir. »',
      ],
      qs: [
        {
          q: 'Anaïs accepte que Bastien aime un autre jeu, sans le juger. Écris le mot de la leçon pour cette attitude.',
          accepted: ecritures('tolérance', 'la tolérance', 'de la tolérance'),
          traps: [
            { text: 'rivalité', why: 'La rivalité veut gagner contre l’autre. Anaïs l’écoute.' },
            { text: 'moquerie', why: 'La moquerie rabaisse. Anaïs répond calmement.' },
          ],
          quote: TOLERANCE,
          explain: 'Accepter le goût d’un autre sans le juger, c’est de la tolérance.',
          etapes: ['Compare la réponse d’Anaïs au cri de Bastien.', 'Écris le nom de son attitude.'],
        },
        {
          q: 'Anaïs sent ce qui plaît à Bastien et en tient compte. Écris le nom de cette capacité.',
          accepted: ecritures('empathie', 'l’empathie', 'de l’empathie'),
          traps: [
            { text: 'rivalité', why: 'La rivalité veut gagner. Anaïs tient compte de Bastien.' },
            { text: 'égoïsme', why: 'L’égoïsme pense surtout à soi.' },
          ],
          quote: EMPATHIE_DEF,
          from: ACADEMIE_EMPATHIE,
          explain: 'Comprendre ce que l’autre ressent, c’est de l’empathie.',
          etapes: ['Observe ce qu’Anaïs comprend de Bastien.', 'Écris le nom de cette capacité.'],
        },
      ],
    },
    {
      title: 'Le puzzle',
      lines: [
        'Au centre, Jules cache les plus belles pièces pour les placer tout seul.',
        'Rose, elle, prête ses pièces et aide les petits.',
        'Elle ne demande rien en échange.',
      ],
      qs: [
        {
          q: 'Compare Jules et Rose. Écris le mot de la leçon pour l’attitude de Jules.',
          accepted: ecritures('égoïsme', 'l’égoïsme', 'de l’égoïsme'),
          traps: [
            { text: 'altruisme', why: 'L’altruisme veut du bien aux autres : c’est le contraire.' },
            { text: 'empathie', why: 'L’empathie fait sentir ce que l’autre ressent.' },
          ],
          quote: EGOISME_DEF,
          from: TLFI_EGOISME,
          explain: 'Ne penser qu’à son plaisir, c’est de l’égoïsme.',
          etapes: ['Regarde ce que Jules fait des pièces.', 'Écris le nom de cette attitude.'],
        },
        {
          q: 'Rose fait l’inverse de Jules. Écris le mot de la leçon pour son attitude envers les petits.',
          accepted: ecritures('altruisme', 'l’altruisme', 'de l’altruisme'),
          traps: [
            { text: 'égoïsme', why: 'C’est l’attitude de Jules. Rose fait le contraire.' },
            { text: 'rivalité', why: 'Rose ne cherche pas à gagner contre les autres.' },
          ],
          quote: ALTRUISME_DEF,
          from: TLFI_ALTRUISME,
          explain: 'Aider les autres par bienveillance, c’est de l’altruisme.',
          etapes: ['Observe ce que Rose fait pour les petits.', 'Écris le contraire du fait de penser surtout à soi.'],
        },
      ],
    },
    {
      title: 'Sacha à la récré',
      lines: [
        'Depuis des semaines, trois élèves se moquent exprès de Sacha à chaque récré.',
        'Sacha n’ose plus venir à l’école.',
        'Lina imagine sa peine et prévient un adulte.',
      ],
      qs: [
        {
          q: 'Comment appelle-t-on ces attaques voulues et répétées à l’école ? Écris le nom.',
          accepted: ecritures(
            'harcèlement',
            'le harcèlement',
            'du harcèlement',
            'harcèlement scolaire',
            'le harcèlement scolaire',
            'du harcèlement scolaire',
          ),
          traps: [
            { text: 'débat', why: 'Dans un débat, chacun donne son avis. Ici, on attaque un élève.' },
            { text: 'jeu', why: 'Un jeu amuse tout le monde. Sacha, lui, souffre.' },
          ],
          quote: HARCELEMENT_DEF,
          from: SENAT,
          explain: 'Des attaques voulues et répétées à l’école sont du harcèlement.',
          etapes: ['Remarque que les moqueries durent depuis des semaines.', 'Écris le nom de ces attaques.'],
        },
        {
          q: 'Lina comprend ce que Sacha ressent. Écris le nom de cette capacité.',
          accepted: ecritures('empathie', 'l’empathie', 'de l’empathie'),
          traps: [
            { text: 'égoïsme', why: 'L’égoïsme pense surtout à soi. Lina pense à Sacha.' },
            { text: 'timidité', why: 'La timidité gêne pour parler. Lina, elle, prévient un adulte.' },
          ],
          quote: EMPATHIE_DEF,
          from: ACADEMIE_EMPATHIE,
          explain: 'Imaginer la peine de l’autre, c’est de l’empathie.',
          etapes: ['Regarde ce que Lina imagine.', 'Écris le nom de cette capacité.'],
        },
      ],
    },
  ],
};

export const FAIRE_SOCIETE_SKILLS: readonly Skill[] = [reglesLois, respectAutrui, egaliteDignite, fraternite].map(
  notion,
);
