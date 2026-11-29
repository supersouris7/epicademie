import type { Skill } from '../types.ts';
import { notion, type Notion } from './kit.ts';

/**
 * CM2, « Vivre en République » (lot em-cm2-01, repris). Les faits citent le programme d'EMC du 13 juin 2024
 * (registre `emc-2024`), la Constitution, la Déclaration de 1789 ou une fiche de vie-publique.fr, avec la
 * citation exacte ; les textes à lire du niveau 5 sont écrits pour l'exercice (personnages inventés) et se
 * terminent par une saisie : le mot cherché n'est pas dans le texte. Les rôles du maire (élu local,
 * représentant de l'État, état civil, école, environnement) figurent dans le programme de CE2 : ils sont repris
 * comme rappel pour la notion « la commune et ses élus ».
 * Chaque explication tient en trois bulles qui disent quoi faire (docs/contenus/README.md §3) ; le texte à
 * trous a la sienne (`trou`) quand sa réponse diffère de celle du choix.
 */

const PROGRAMME = 'classe de CM2 : « Vivre en République »';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de CM2.';

// ——— Citations exactes du programme ———

const SYMBOLES =
  'connaître et comprendre les symboles républicains mentionnés par la Constitution : drapeau, hymne, devise, et d’autres coutumiers comme Marianne';
const FETE = 'connaître la fête nationale du 14 juillet (héritière de la Fête de la Fédération de 1790)';
const VISIBLE = 'La République est héritière d’une histoire, elle se rend visible par des symboles fédérateurs';
const EUROPE =
  'Connaître le drapeau européen, comprendre pourquoi il est associé au drapeau tricolore sur les bâtiments publics et reconnaitre l’hymne européen';

const NATIONALITE =
  'À partir de l’article 7 de la Convention internationale des droits de l’enfant, faire comprendre que tout enfant possède dès sa naissance des droits, dont celui d’acquérir une nationalité';
const DROITS_FRANCE =
  'Par des exemples choisis illustrant des droits, comprendre qu’en France, tout individu bénéficie de droits comme celui à l’éducation, d’être soigné, etc.';
const DDHC_PROGRAMME =
  'citer quelques droits individuels et collectifs comme le droit à la liberté d’expression (art. 11), d’opinion (art. 10), le droit à la sûreté (art. 2)';
const POLITIQUES =
  'les distinguer des droits politiques comme le droit de vote et d’éligibilité qui permettent de participer aux décisions de la vie publique';
const DEVOIRS =
  'connaître les devoirs du citoyen et de toute personne résidant sur le territoire national : respecter les lois, contribuer à financer les dépenses publiques';
const DROITS_AUTRES = 'Chaque citoyen doit respecter les droits des autres qui sont identiques aux siens';
const PREJUGES = 'La lutte contre les discriminations suppose la déconstruction des préjugés et des stéréotypes';
const CIVILS =
  'Un citoyen bénéficie de droits civils, puis politiques à sa majorité, et tout individu bénéficie de droits civils';

const MAIRE_ELU = 'savoir que le maire est un élu local, et le représentant de l’État dans la commune';
const MAIRE_ROLE = 'connaître son rôle à la tête de la collectivité (état civil, école, environnement)';
const ELUS_LOCAUX =
  'Une rencontre avec des élus locaux (maire de la commune, conseillers municipaux) peut être ainsi l’occasion pour les élèves d’appréhender l’engagement de citoyennes et de citoyens actifs';
const CANDIDATS =
  'citoyennes et de citoyens actifs qui se sont portés candidats à une élection municipale, et de comprendre les modalités d’exercice de leur mandat local';
const JUNIORS =
  'L’expérience des conseillers municipaux juniors est considérée en vue d’expliquer le rôle politique du citoyen qui, par le vote, participe à la vie de sa cité';
const DELEGUE =
  'À partir de l’organisation d’une élection (délégué de classe par exemple), comprendre les règles et le fonctionnement de l’élection présidentielle';

const CHEF = 'Savoir qu’en France le chef de l’État est le président de la République et qu’il est élu';
const ELECTEURS =
  'les électeurs et les électrices sont à l’origine des lois en vigueur par l’intermédiaire de leurs représentants démocratiquement élus';
const DEVOIR_CIVIQUE = 'Voter est un droit, c’est aussi un devoir civique';
const BON_FONCTIONNEMENT = 'par leur vote citoyennes et citoyens assurent le bon fonctionnement de la démocratie';

// ——— Citations exactes des autres textes ———

const EMBLEME = 'L’emblème national est le drapeau tricolore, bleu, blanc, rouge.';
const HYMNE = 'L’hymne national est la " Marseillaise ".';
const DEVISE = 'La devise de la République est " Liberté, Egalité, Fraternité ".';
const SOUVERAINETE =
  'La souveraineté nationale appartient au peuple qui l’exerce par ses représentants et par la voie du référendum.';
const MARIANNE =
  'Elle est aujourd’hui encore le symbole de la République, visible dans chaque mairie à côté du portrait du chef de l’État.';
const ROUGET = 'La "Marseillaise" a, pour sa part, été composée à Strasbourg en 1792 par Rouget de Lisle';
const ODE =
  'décident de faire de l’Ode à la joie, prélude du dernier mouvement de la 9ᵉ symphonie de Beethoven , l’hymne officiel de l’Union';
const ETOILES = 'Il est composé d’un cercle de 12 étoiles dorées sur fond bleu';
const ARTICLE_2 = 'Ces droits sont la liberté, la propriété, la sûreté, et la résistance à l’oppression.';
const SURETE =
  'La sûreté est un droit qui protège les individus contre les arrestations et les emprisonnements arbitraires.';
const CIVILS_VP =
  'des droits civils et des libertés fondamentales, qui peuvent être individuels ou collectifs : droit de se marier, d’être propriétaire, droit à la sûreté, à l’égalité devant la loi, devant la justice et dans l’accès aux emplois publics, liberté de pensée, d’opinion et d’expression';
const MAIRE_PARMI = 'Le maire est élu parmi les conseillers municipaux.';
const MAIRE_ACTES = 'Il est officier de l’état civil (naissances, mariages, décès)';
const SIX_ANS = 'Les conseillers municipaux sont élus pour six ans';
const HABITANTS = 'Les habitants sont appelés à élire leurs conseillers municipaux au suffrage universel direct';
const MAIRE_CONSEIL = 'Le maire est élu par et au sein du conseil municipal';

const CONSTITUTION = { id: 'constitution-1958', label: 'la Constitution' } as const;
const VP_SYMBOLES = { id: 'vie-publique-symboles', label: 'le site Vie publique' } as const;
const VP_EUROPE = { id: 'vie-publique-symboles-ue', label: 'le site Vie publique' } as const;
const UE_DRAPEAU = { id: 'ue-drapeau', label: 'le site de l’Union européenne' } as const;
const DDHC = { id: 'ddhc-1789', label: 'la Déclaration de 1789' } as const;
const VP_SURETE = { id: 'vie-publique-surete', label: 'le site Vie publique' } as const;
const VP_CITOYEN = { id: 'vie-publique-citoyen', label: 'le site Vie publique' } as const;
const VP_MAIRE = { id: 'vie-publique-maire', label: 'le site Vie publique' } as const;
const VP_MUNICIPALES = { id: 'vie-publique-municipales', label: 'le site Vie publique' } as const;

/** Réponses acceptées, avec et sans accents. */
const ecritures = (...mots: readonly string[]): string[] => [
  ...new Set(mots.flatMap((m) => [m, m.normalize('NFD').replace(/\p{M}/gu, '')])),
];

/** Explication guidée : l'indice, puis ce qu'il faut faire pour trouver. */
const guide = (indice: string, ensuite: string) => ({
  etapes: [indice, ensuite] as const,
  explain: ensuite,
});

// ——— Notion 1 : valeurs et symboles ———

const valeursSymboles: Notion = {
  id: 'emcm2-valeurs-symboles',
  title: 'Les valeurs et les symboles de la République',
  version: 2,
  guide: true,
  hint: 'Pense à ce qui représente la France : ce qu’on voit, chante ou lit.',
  programme: PROGRAMME,
  sources: [VP_EUROPE.id],
  credit: CREDIT,
  memo: [
    'La **Constitution** cite des **symboles** de la **République** : le **drapeau** **tricolore** bleu, blanc, rouge ; l’**hymne**, la Marseillaise ; la **devise** « Liberté, Égalité, Fraternité ».',
    '**Marianne** est aussi un symbole, à respecter ; le 14 juillet, fête nationale, rappelle la Fête de la Fédération de 1790.',
    'La France est dans l’**Union européenne** : son drapeau, à 12 étoiles, accompagne le nôtre ; son hymne est l’Ode à la joie.',
  ],
  sens: [
    {
      type: 'histoire',
      text: 'La Marseillaise a été composée à Strasbourg en 1792 par Rouget de Lisle.',
      source: VP_SYMBOLES.id,
      citation: ROUGET,
    },
  ],
  faits: [
    {
      q: 'Quelle est la devise de la République française ?',
      a: 'Liberté, Égalité, Fraternité',
      wrong: [
        { label: 'Unie dans la diversité', why: 'C’est la devise de l’Union européenne, pas celle de la France.' },
        { label: 'Courage, Force, Victoire', why: 'Ces trois mots ne sont pas la devise de la République.' },
        { label: 'Liberté, Égalité, Solidarité', why: 'Le troisième mot n’est pas le bon.' },
      ],
      gap: ['La devise de la République est « Liberté, Égalité, ', ' ».', ecritures('Fraternité')],
      quote: DEVISE,
      from: CONSTITUTION,
      ...guide(
        'Pense au troisième mot de la phrase.',
        'Retrouve les trois mots dans l’ordre. Le dernier vient de « frère » : par exemple, tu aides un camarade.',
      ),
    },
    {
      q: 'Quel jour célèbre-t-on la fête nationale en France ?',
      a: 'le 14 juillet',
      wrong: [
        { label: 'le 1er janvier', why: 'Le 1er janvier ouvre l’année : ce n’est pas la fête nationale.' },
        { label: 'le 11 novembre', why: 'Le 11 novembre est une commémoration, pas la fête nationale.' },
        { label: 'le 9 mai', why: 'Le 9 mai est la journée de l’Europe.' },
      ],
      gap: ['La fête nationale française a lieu le ', ' (jour et mois).', ['14 juillet', '14/07', 'quatorze juillet']],
      quote: FETE,
      ...guide(
        'Pense à la fête qui rappelle la Fête de la Fédération de 1790.',
        'Retiens : la fête nationale rappelle cette fête de 1790. Cherche un jour de tes vacances d’été, en juillet.',
      ),
    },
    {
      q: 'Quel est l’hymne national de la France ?',
      a: 'la Marseillaise',
      wrong: [
        { label: 'l’Ode à la joie', why: 'L’Ode à la joie est l’hymne de l’Union européenne.' },
        { label: 'Marianne', why: 'Marianne est un personnage, pas un chant.' },
        { label: 'la Fraternité', why: 'La fraternité est un mot de la devise, pas un chant.' },
      ],
      gap: ['L’hymne national de la France s’appelle la ', '.', ['Marseillaise']],
      quote: HYMNE,
      from: CONSTITUTION,
      ...guide(
        'Pense au chant officiel qui représente la France.',
        'Retiens : Rouget de Lisle a composé ce chant en 1792. Son nom ressemble à celui de la ville de Marseille.',
      ),
    },
    {
      q: 'Quel personnage représente la République, visible dans chaque mairie ?',
      a: 'Marianne',
      wrong: [
        { label: 'Rouget de Lisle', why: 'Rouget de Lisle a composé la Marseillaise.' },
        { label: 'la Marseillaise', why: 'La Marseillaise est un chant, pas un personnage.' },
        { label: 'la Fraternité', why: 'La fraternité est un mot de la devise, pas un personnage.' },
      ],
      gap: ['Le personnage qui représente la République s’appelle ', '.', ['Marianne']],
      quote: MARIANNE,
      from: VP_SYMBOLES,
      ...guide(
        'Pense au personnage dont on voit le buste à la mairie.',
        'Retiens : ce personnage est une femme qui représente la République. Son prénom commence comme « Marie ».',
      ),
    },
    {
      q: 'Quels sont les trois symboles cités ensemble par la Constitution ?',
      a: 'le drapeau, l’hymne et la devise',
      wrong: [
        {
          label: 'Marianne, le 14 juillet et la mairie',
          why: 'Marianne est un symbole coutumier. La mairie est un bâtiment.',
        },
        {
          label: 'la mairie, l’école et la commune',
          why: 'Ce sont des lieux de la vie de tous les jours, pas ces symboles.',
        },
        {
          label: 'le drapeau, Marianne et le 14 juillet',
          why: 'La Constitution cite le drapeau avec l’hymne et la devise.',
        },
      ],
      gap: ['La Constitution cite le drapeau, la devise et l’', '.', ['hymne', 'hymne national']],
      quote: SYMBOLES,
      ...guide(
        'Pense à une chose vue, une chantée, une lue.',
        'Compte trois symboles : un tissu bleu, blanc, rouge, un chant officiel et une phrase. La Constitution les cite ensemble.',
      ),
    },
    {
      q: 'Quel est l’hymne officiel de l’Union européenne ?',
      a: 'l’Ode à la joie',
      wrong: [
        { label: 'la Marseillaise', why: 'La Marseillaise est l’hymne de la France.' },
        { label: 'Unie dans la diversité', why: 'C’est une devise de l’Union, pas un chant.' },
        { label: 'la Fête de la Fédération', why: 'C’est une fête de 1790, pas un chant.' },
      ],
      gap: ['L’hymne officiel de l’Union européenne s’appelle l’Ode à la ', '.', ['joie']],
      quote: ODE,
      from: VP_EUROPE,
      ...guide(
        'Pense à une musique de Beethoven choisie pour toute l’Europe.',
        'Retiens : l’Union a choisi cet air de Beethoven. Son titre parle d’un sentiment heureux, comme quand tu ris.',
      ),
    },
    {
      q: 'Quel drapeau est associé au drapeau tricolore sur les bâtiments publics ?',
      a: 'le drapeau européen',
      wrong: [
        { label: 'le drapeau olympique', why: 'Le drapeau olympique représente les Jeux, pas la France.' },
        { label: 'le drapeau d’un pays voisin', why: 'Un pays voisin a son propre drapeau, sur ses bâtiments.' },
        { label: 'le drapeau d’une équipe de sport', why: 'Une équipe de sport ne représente pas le pays.' },
      ],
      gap: [
        'Sur les bâtiments publics, le drapeau tricolore est associé au drapeau ',
        '.',
        ecritures('européen', 'de l’Union européenne', 'de l’Europe', 'd’Europe', 'de l’UE'),
      ],
      quote: EUROPE,
      ...guide(
        'Pense au groupe de pays dont la France fait partie.',
        'Imagine une mairie : près du drapeau tricolore flotte souvent un drapeau bleu. Ses étoiles représentent l’Union européenne.',
      ),
    },
    {
      q: 'Comment la République se rend-elle visible ?',
      a: 'par des symboles',
      wrong: [
        {
          label: 'par des publicités',
          why: 'Une publicité vend quelque chose : elle ne représente pas la République.',
        },
        { label: 'par des secrets', why: 'Un secret reste caché : il ne rend rien visible.' },
        { label: 'par des jeux vidéo', why: 'Un jeu ne représente pas la République.' },
      ],
      gap: ['Le drapeau et l’hymne sont des ', ' de la République.', ['symboles', 'emblèmes', 'emblemes']],
      quote: VISIBLE,
      ...guide(
        'Regarde autour de toi : drapeau à la mairie, buste, phrase sur un mur.',
        'Remarque : chacun représente une idée sans longs discours. Par exemple, le drapeau fait penser à la France.',
      ),
    },
  ],
  paires3: [
    ['Hymne', 'La Marseillaise'],
    ['Devise', 'Liberté, Égalité, Fraternité'],
    ['Fête nationale', 'Le 14 juillet'],
  ],
  paires5: [
    ['Hymne', 'La Marseillaise'],
    ['Devise', 'Liberté, Égalité, Fraternité'],
    ['Fête nationale', 'Le 14 juillet'],
    ['Drapeau', 'Bleu, blanc et rouge'],
    ['Marianne', 'Personnage de la République'],
  ],
  libres: [
    {
      q: 'Une foule chante l’hymne de la France. Écris son nom.',
      accepted: ['Marseillaise', 'la Marseillaise'],
      traps: [
        { text: 'Ode à la joie', why: 'C’est l’hymne de l’Union européenne.' },
        { text: 'Marianne', why: 'Marianne est un personnage, pas un chant.' },
      ],
      quote: HYMNE,
      from: CONSTITUTION,
      ...guide(
        'Pense au chant officiel que la France a choisi.',
        'Retiens : la Constitution écrit que ce chant est l’hymne national. Rouget de Lisle l’a composé en 1792.',
      ),
    },
    {
      q: 'Quel personnage représente la République ? Écris son nom.',
      accepted: ['Marianne'],
      traps: [
        { text: 'Marseillaise', why: 'La Marseillaise est l’hymne, pas un personnage.' },
        { text: 'Liberté', why: 'La liberté est un mot de la devise.' },
      ],
      quote: MARIANNE,
      from: VP_SYMBOLES,
      ...guide(
        'Pense au personnage que l’on voit à la mairie.',
        'Retiens : son buste, une statue de la tête, représente la République. On le voit près du portrait du président.',
      ),
    },
    {
      q: 'Le drapeau français a trois couleurs. Écris le mot de la leçon qui le décrit.',
      accepted: ['tricolore', 'drapeau tricolore', 'le drapeau tricolore', 'un drapeau tricolore'],
      traps: [
        { text: 'européen', why: 'Le drapeau européen est un autre drapeau.' },
        { text: 'bleu', why: 'Le bleu est une seule des trois couleurs.' },
      ],
      quote: EMBLEME,
      from: CONSTITUTION,
      ...guide(
        'Compte les couleurs : bleu, blanc, rouge.',
        'Remarque : « tri » veut dire trois, comme dans « tricycle ». Cherche un mot en « tri » qui ressemble à « coloré ».',
      ),
    },
    {
      q: '« Liberté, Égalité, Fraternité » : écris le nom de ce genre de phrase.',
      accepted: ['devise', 'la devise', 'une devise'],
      traps: [
        { text: 'hymne', why: 'Un hymne se chante : ici, il s’agit d’une courte phrase.' },
        { text: 'loi', why: 'Une loi est une règle du pays, pas ces trois mots.' },
      ],
      quote: DEVISE,
      from: CONSTITUTION,
      ...guide(
        'Pense au mot pour une courte phrase qui résume des valeurs.',
        'Retiens : la Constitution donne un nom à ces trois mots. Par exemple, on lit souvent cette phrase sur les mairies.',
      ),
    },
    {
      q: 'La fête du 14 juillet vient d’une fête de 1790. Complète : la Fête de la …',
      accepted: ecritures('Fédération', 'la Fédération'),
      traps: [
        { text: 'Fraternité', why: 'La fraternité est un mot de la devise.' },
        { text: 'République', why: 'La fête de 1790 porte un autre nom.' },
      ],
      quote: FETE,
      ...guide(
        'Rappelle-toi la grande fête de 1790.',
        'Retiens : notre fête nationale hérite d’une grande fête de 1790. Le nom cherché commence par « Fé ».',
      ),
    },
    {
      q: 'Écris le nom du genre de chant officiel qui représente un pays.',
      accepted: ['hymne', 'un hymne', 'l’hymne', 'hymne national', 'l’hymne national'],
      traps: [
        { text: 'devise', why: 'La devise est une phrase, pas un chant.' },
        { text: 'Marseillaise', why: 'C’est le nom d’un chant précis : on veut le nom du genre.' },
      ],
      quote: HYMNE,
      from: CONSTITUTION,
      ...guide(
        'Pense à ce que la Marseillaise est pour la France.',
        'Remarque : chaque pays peut avoir un chant officiel. Par exemple, on l’écoute avant un match de l’équipe de France.',
      ),
    },
    {
      q: 'Écris le nom du texte le plus important, qui cite le drapeau, l’hymne et la devise.',
      accepted: ['Constitution', 'la Constitution'],
      traps: [
        { text: 'DDHC', why: 'La DDHC dit les droits : un autre texte cite ces symboles.' },
        { text: 'loi', why: 'Ce texte a un nom à lui, au-dessus des autres lois.' },
      ],
      quote: SYMBOLES,
      ...guide(
        'Pense au texte qui dit comment fonctionne la République.',
        'Retiens : ce grand texte date de 1958. Il dit par exemple que le drapeau est bleu, blanc, rouge.',
      ),
    },
  ],
  docs: [
    {
      title: 'Devant la mairie',
      lines: [
        'Devant la mairie, deux drapeaux flottent côte à côte.',
        'Le premier est bleu, blanc et rouge.',
        'Le second porte un cercle de 12 étoiles sur fond bleu.',
        'Léa les regarde avec sa maîtresse.',
      ],
      qs: [
        {
          q: 'Écris le nom du groupe de pays représenté par le second drapeau.',
          accepted: ecritures('Union européenne', 'l’Union européenne', 'UE', 'l’UE'),
          traps: [
            { text: 'Europe', why: 'L’Europe est un continent : on veut le nom du groupe de pays.' },
            { text: 'France', why: 'La France a le drapeau bleu, blanc et rouge.' },
          ],
          quote: ETOILES,
          from: UE_DRAPEAU,
          ...guide(
            'Observe les étoiles : elles désignent un groupe dont la France fait partie.',
            'Retiens : douze étoiles en cercle sur fond bleu forment un drapeau d’Europe. Des pays réunis, dont la France, l’utilisent.',
          ),
        },
        {
          q: 'Le premier drapeau est celui de la France. Écris le nom du grand texte qui le dit.',
          accepted: ['Constitution', 'la Constitution'],
          traps: [
            { text: 'DDHC', why: 'La DDHC parle des droits, pas du drapeau.' },
            { text: 'devise', why: 'La devise est une phrase, pas un texte qui présente le drapeau.' },
          ],
          quote: EMBLEME,
          from: CONSTITUTION,
          ...guide(
            'Pense au texte le plus important du pays.',
            'Retiens : ce texte écrit que l’emblème national est bleu, blanc, rouge. Un emblème est un signe qui représente.',
          ),
        },
      ],
    },
    {
      title: 'La fête sur la place',
      lines: [
        'Le 14 juillet, une fanfare joue sur la place du village.',
        'Elle joue d’abord le chant officiel de la France.',
        'Puis elle joue l’hymne officiel de l’Union européenne.',
        'Samir reconnaît les deux airs.',
      ],
      qs: [
        {
          q: 'Écris le nom du premier air que Samir reconnaît.',
          accepted: ['Marseillaise', 'la Marseillaise'],
          traps: [
            { text: 'Ode à la joie', why: 'C’est le second air, celui de l’Union européenne.' },
            { text: 'devise', why: 'La devise ne se chante pas.' },
          ],
          quote: HYMNE,
          from: CONSTITUTION,
          ...guide(
            'Repère le premier air : il représente la France.',
            'Retiens : la Constitution fait de ce chant l’hymne national. Rouget de Lisle l’a composé en 1792.',
          ),
        },
        {
          q: 'Écris le nom du second air que Samir reconnaît.',
          accepted: ecritures('Ode à la joie', 'l’Ode à la joie', 'Hymne à la joie', 'l’Hymne à la joie'),
          traps: [
            { text: 'Marseillaise', why: 'C’est le premier air, celui de la France.' },
            { text: 'Unie dans la diversité', why: 'C’est une devise de l’Union, pas un air.' },
          ],
          quote: ODE,
          from: VP_EUROPE,
          ...guide(
            'Pense à la musique de Beethoven choisie pour l’Union.',
            'Retiens : l’Union européenne a pris cet air comme hymne. Son titre parle d’un sentiment heureux.',
          ),
        },
      ],
    },
    {
      title: 'La visite à la mairie',
      lines: [
        'Zoé visite la mairie avec sa classe.',
        'Sur une étagère, un buste représente la République.',
        'Un buste est une statue de la tête et des épaules.',
        'Sur la façade, Zoé lit : « Liberté, Égalité, Fraternité ».',
      ],
      qs: [
        {
          q: 'Le personnage montré par le buste a un prénom. Écris-le.',
          accepted: ['Marianne'],
          traps: [
            { text: 'maire', why: 'Le buste ne montre pas le maire : il représente la République.' },
            { text: 'Liberté', why: 'La liberté est un mot lu sur la façade.' },
          ],
          quote: MARIANNE,
          from: VP_SYMBOLES,
          ...guide(
            'Cherche ce que le buste représente.',
            'Retiens : une femme représente la République, avec un prénom. Son buste est visible dans les mairies.',
          ),
        },
        {
          q: 'Écris le nom donné aux trois mots lus sur la façade.',
          accepted: ['devise', 'la devise', 'une devise', 'devise de la République', 'la devise de la République'],
          traps: [
            { text: 'hymne', why: 'L’hymne est un chant.' },
            { text: 'Constitution', why: 'La Constitution est un grand texte, pas ces trois mots.' },
          ],
          quote: DEVISE,
          from: CONSTITUTION,
          ...guide(
            'Pense à ces mots qui résument des valeurs.',
            'Retiens : la Constitution nomme ainsi cette courte phrase. Elle résume trois valeurs, comme la liberté.',
          ),
        },
      ],
    },
  ],
};

// ——— Notion 2 : droits de tous ———

const droitsDeTous: Notion = {
  id: 'emcm2-droits-de-tous',
  title: 'Les droits et les devoirs de tous',
  version: 2,
  guide: true,
  hint: 'Demande-toi : est-ce un droit qu’on a, ou une chose à faire ?',
  programme: PROGRAMME,
  sources: [VP_CITOYEN.id, VP_SURETE.id],
  credit: CREDIT,
  memo: [
    'Les **droits civils** protègent chacun : **opinion**, **liberté d’expression**, **sûreté** (**DDHC**) ; dès la naissance, une **nationalité** (**Convention des droits de l’enfant**, article 7).',
    'Les **droits sociaux** comptent l’éducation et les soins ; à la **majorité** viennent les **droits politiques** : voter, être **éligible**.',
    'Tes **devoirs** : respecter les lois et les droits des autres, payer l’**impôt** ; contre la **discrimination**, combats les **préjugés**.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Dès sa naissance, tout enfant a des droits, dont celui d’acquérir une nationalité.',
      source: 'emc-2024',
      citation: 'tout enfant possède dès sa naissance des droits, dont celui d’acquérir une nationalité',
    },
  ],
  faits: [
    {
      q: 'Quel droit as-tu déjà, en France, à ton âge ?',
      a: 'le droit à l’éducation',
      wrong: [
        { label: 'le droit de voter', why: 'On vote quand on est majeur, pas au CM2.' },
        { label: 'le droit de ne pas suivre la loi', why: 'Tout le monde doit respecter la loi.' },
        { label: 'le droit d’être élu maire', why: 'Pour être élu maire, il faut être majeur.' },
      ],
      gap: [
        'En France, chaque enfant a droit à l’',
        ' : il peut aller à l’école.',
        ecritures('éducation', 'instruction', 'enseignement'),
      ],
      quote: DROITS_FRANCE,
      ...guide(
        'Pense à ce que tu fais presque chaque jour, avec un cartable.',
        'Retiens : en France, chacun a le droit d’apprendre. Par exemple, tu vas en classe pour lire et compter.',
      ),
    },
    {
      q: 'Quel droit est un droit politique ?',
      a: 'le droit de vote',
      wrong: [
        { label: 'le droit d’être soigné', why: 'Ce droit protège ta santé : il ne sert pas à décider.' },
        { label: 'le droit d’aller à l’école', why: 'Ce droit permet d’apprendre : il ne sert pas à voter.' },
        { label: 'le droit de donner son avis', why: 'C’est un droit civil, que tout le monde a.' },
      ],
      gap: ['Voter permet de participer aux décisions : c’est un droit ', '.', ['politique', 'civique']],
      trou: [
        'Pense à la famille du droit qui sert à voter.',
        'Retiens : voter sert à décider pour la vie publique. Par exemple, élire des représentants est un tel droit.',
      ],
      quote: POLITIQUES,
      ...guide(
        'Pense au droit qui sert à décider pour la vie publique.',
        'Retiens : ce droit permet de choisir ceux qui décident. Par exemple, un adulte met son bulletin dans la boîte.',
      ),
    },
    {
      q: 'Quel droit fait partie des droits civils ?',
      a: 'le droit de donner son avis',
      wrong: [
        { label: 'le droit de vote', why: 'Le vote est un droit politique.' },
        { label: 'le droit d’être candidat à une élection', why: 'Être candidat est un droit politique.' },
        { label: 'le devoir de payer l’impôt', why: 'Payer l’impôt est un devoir, pas un droit.' },
      ],
      gap: ['Chacun a le droit de penser ce qu’il veut : c’est la liberté d’', '.', ['opinion', 'opinions']],
      trou: [
        'Cherche le mot pour l’avis de quelqu’un.',
        'Retiens : les droits civils protègent le droit d’avoir un avis. Par exemple, tu peux préférer le foot.',
      ],
      quote: CIVILS_VP,
      from: VP_CITOYEN,
      ...guide(
        'Cherche un droit que chacun a, sans attendre de voter.',
        'Retiens : les droits civils protègent la liberté de chaque personne. Par exemple, tu peux dire quel livre tu préfères.',
      ),
    },
    {
      q: 'Dès sa naissance, quel droit un enfant a-t-il ?',
      a: 'le droit d’avoir une nationalité',
      wrong: [
        { label: 'le droit de voter', why: 'Un bébé ne vote pas : il faut être majeur.' },
        { label: 'le droit d’être élu', why: 'Pour être élu, il faut être majeur.' },
        { label: 'le droit de ne jamais aller à l’école', why: 'Aller à l’école est un droit de l’enfant.' },
      ],
      gap: ['Dès sa naissance, tout enfant a le droit d’acquérir une ', '.', ecritures('nationalité')],
      quote: NATIONALITE,
      ...guide(
        'Pense à ce qui rattache une personne à un pays.',
        'Retiens : la Convention des droits de l’enfant donne ce droit dès la naissance. Par exemple, un bébé peut devenir français.',
      ),
    },
    {
      q: 'Quel est un devoir du citoyen ?',
      a: 'payer l’impôt',
      wrong: [
        { label: 'faire la loi tout seul', why: 'Personne ne fait la loi seul : des élus la votent.' },
        { label: 'juger les autres sur leur apparence', why: 'Juger sur l’apparence est un préjugé, pas un devoir.' },
        { label: 'choisir l’avis de ses voisins', why: 'Chacun est libre de son avis.' },
      ],
      gap: ['Pour financer les dépenses de tous, chaque citoyen paie l’', '.', ecritures('impôt')],
      trou: [
        'Pense à l’argent versé pour tout le monde.',
        'Retiens l’article 13 de la DDHC : chacun contribue aux dépenses communes. Par exemple, cet argent finance les écoles publiques.',
      ],
      quote: DEVOIRS,
      ...guide(
        'Pense à ce qu’un citoyen doit faire pour tous.',
        'Retiens : les dépenses de tous doivent être payées, comme une école publique. Les citoyens donnent une part d’argent.',
      ),
    },
    {
      q: 'Quels droits chaque citoyen doit-il respecter ?',
      a: 'les droits des autres',
      wrong: [
        { label: 'seulement les siens', why: 'Les autres ont les mêmes droits que toi.' },
        { label: 'seulement ceux de ses amis', why: 'Les droits sont les mêmes pour tous, amis ou non.' },
        { label: 'seulement ceux des adultes', why: 'Les enfants aussi ont des droits.' },
      ],
      gap: [
        'Chaque citoyen doit respecter les droits des ',
        ' : ils sont identiques aux siens.',
        ['autres', 'autres citoyens'],
      ],
      trou: [
        'Pense aux personnes qui vivent autour de toi.',
        'Compare : ton camarade a les mêmes droits que toi. Tu les respectes donc, comme il respecte les tiens.',
      ],
      quote: DROITS_AUTRES,
      ...guide(
        'Imagine un camarade qui a les mêmes droits que toi.',
        'Retiens : les droits des autres sont identiques aux tiens. Si tu peux parler, ton camarade le peut aussi.',
      ),
    },
  ],
  paires3: [
    ['Droit civil', 'Dire son avis'],
    ['Droit social', 'Aller à l’école, être soigné'],
    ['Droit politique', 'Voter, être candidat'],
  ],
  paires5: [
    ['Droit civil', 'Dire son avis, être en sûreté'],
    ['Droit social', 'Aller à l’école, être soigné'],
    ['Droit politique', 'Voter, être candidat'],
    ['Devoir', 'Respecter les lois'],
    ['Préjugé', 'Idée toute faite'],
  ],
  libres: [
    {
      q: 'Lina pense que les garçons cuisinent mal. Elle n’a rien vérifié. Écris le nom de cette idée toute faite.',
      accepted: ecritures(
        'préjugé',
        'un préjugé',
        'stéréotype',
        'un stéréotype',
        'cliché',
        'un cliché',
        'idée reçue',
        'une idée reçue',
      ),
      traps: [
        { text: 'droit', why: 'Un droit protège ou permet d’agir : ici, c’est une idée.' },
        { text: 'devoir', why: 'Un devoir est une chose à faire : ici, c’est une idée.' },
      ],
      quote: PREJUGES,
      ...guide(
        'Pense à une idée que l’on a avant même de vérifier.',
        'Remarque : « pré » veut dire avant. Lina juge avant de voir les garçons cuisiner.',
      ),
    },
    {
      q: 'L’article 2 de la DDHC cite la liberté, la propriété, la résistance à l’oppression et un autre droit. Écris-le.',
      accepted: ecritures('sûreté', 'la sûreté'),
      traps: [
        { text: 'sécurité', why: 'Le mot est proche, mais l’article 2 en emploie un autre.' },
        { text: 'égalité', why: 'L’égalité n’est pas dans cette liste de l’article 2.' },
      ],
      quote: ARTICLE_2,
      from: DDHC,
      ...guide(
        'Pense au droit qui protège contre une arrestation sans raison.',
        'Retiens l’article 2 : liberté, propriété, résistance à l’oppression et ce droit. Son nom commence comme « sûr ».',
      ),
    },
    {
      q: 'Devenue adulte, Nadia peut se présenter à une élection. Écris le nom de ce droit.',
      accepted: ecritures(
        'éligibilité',
        'l’éligibilité',
        'droit d’éligibilité',
        'le droit d’éligibilité',
        'droit d’être élu',
        'droit d’être élue',
        'le droit d’être élu',
        'le droit d’être élue',
      ),
      traps: [
        { text: 'droit de vote', why: 'Voter, c’est choisir. Se présenter porte un autre nom.' },
        { text: 'éducation', why: 'L’éducation est le droit d’apprendre.' },
      ],
      quote: POLITIQUES,
      ...guide(
        'Pense au droit qui va avec le droit de vote.',
        'Retiens : voter, c’est choisir, mais Nadia veut être choisie. Un adulte « éligible » possède ce droit.',
      ),
    },
    {
      q: 'Les citoyens versent de l’argent pour les dépenses de tous. Écris le mot de la leçon.',
      accepted: ecritures(
        'impôt',
        'impôts',
        'l’impôt',
        'les impôts',
        'contribution',
        'une contribution',
        'la contribution',
      ),
      traps: [
        { text: 'taxe', why: 'Pas encore : la leçon utilise un autre mot pour ce devoir.' },
        { text: 'salaire', why: 'Un salaire est l’argent reçu pour un travail.' },
      ],
      quote: DEVOIRS,
      ...guide(
        'Pense à ce que paie un citoyen pour tout le monde.',
        'Retiens l’article 13 de la DDHC : chacun contribue aux dépenses communes. Par exemple, cet argent finance des écoles publiques.',
      ),
    },
    {
      q: 'Un bébé a droit à un lien avec un pays, nommé d’après « nation ». Écris ce nom.',
      accepted: ecritures('nationalité', 'la nationalité', 'une nationalité'),
      traps: [
        { text: 'commune', why: 'La commune est la ville ou le village où tu vis.' },
        { text: 'majorité', why: 'La majorité est un âge.' },
      ],
      quote: NATIONALITE,
      ...guide(
        'Pense au droit qu’un enfant a dès sa naissance.',
        'Retiens : un bébé peut devenir français, italien ou d’un autre pays. Change la fin du mot « nation ».',
      ),
    },
    {
      q: 'Les droits politiques arrivent quand la loi te considère comme adulte. Écris le nom de ce moment.',
      accepted: ecritures('majorité', 'la majorité'),
      traps: [
        { text: 'éligibilité', why: 'L’éligibilité est un droit, pas un moment de la vie.' },
        { text: 'nationalité', why: 'La nationalité est un lien avec un pays.' },
      ],
      quote: CIVILS,
      ...guide(
        'Pense à l’anniversaire des 18 ans.',
        'Retiens : en France, on devient adulte à 18 ans. Ce jour-là, on est « majeur » et on peut voter.',
      ),
    },
    {
      q: 'Respecter les lois est une chose qu’on doit faire. Écris le mot de la leçon.',
      accepted: ['devoir', 'un devoir', 'le devoir'],
      traps: [
        { text: 'droit', why: 'Un droit permet d’agir : ici, c’est une chose à faire.' },
        { text: 'obligation', why: 'La leçon emploie un autre mot, qui s’oppose à « droit ».' },
      ],
      quote: DEVOIRS,
      ...guide(
        'Pense au contraire d’un droit.',
        'Compare : donner son avis est permis. Respecter les lois est obligatoire : la leçon nomme cela autrement.',
      ),
    },
  ],
  docs: [
    {
      title: 'La discussion de la classe',
      lines: [
        'La classe de Mina parle de la vie des enfants.',
        'Mina dit : « Chaque enfant peut aller à l’école. »',
        'Hugo ajoute : « Moi, je peux parler et écrire ce que je pense. »',
        'Leur maître répond : « Oui, sans blesser les autres. »',
      ],
      qs: [
        {
          q: 'Mina parle d’aller à l’école. Complète le nom de ce droit : le droit à l’…',
          accepted: ecritures('éducation', 'instruction', 'enseignement'),
          traps: [
            { text: 'expression', why: 'L’expression, c’est la liberté dont parle Hugo.' },
            { text: 'impôt', why: 'L’impôt est un devoir, pas ce droit.' },
          ],
          quote: DROITS_FRANCE,
          ...guide(
            'Pense à ce que Mina dit sur l’école.',
            'Retiens : en France, chacun a le droit d’apprendre. À l’école, par exemple, tu apprends à lire.',
          ),
        },
        {
          q: 'Hugo utilise une liberté de l’article 11. Complète son nom : la liberté d’…',
          accepted: ['expression', 'd’expression', 'liberté d’expression', 'la liberté d’expression'],
          traps: [
            { text: 'opinion', why: 'L’opinion est à l’article 10. Hugo parle et écrit.' },
            { text: 'éducation', why: 'L’éducation est le droit dont parle Mina.' },
          ],
          quote: DDHC_PROGRAMME,
          ...guide(
            'Observe ce que fait Hugo : il parle et il écrit.',
            'Retiens l’article 11 de la DDHC : on peut dire ses idées. Par exemple, tu écris ton avis dans un journal.',
          ),
        },
      ],
    },
    {
      title: 'Le match dans la cour',
      lines: [
        'Lucas dit : « Les filles ne savent pas jouer au foot. »',
        'Il ne les a jamais regardées jouer.',
        'Il refuse qu’Inès entre dans son équipe.',
        'Plus tard, Inès marque trois buts avec une autre équipe.',
      ],
      qs: [
        {
          q: 'Lucas écarte Inès parce qu’elle est une fille. Écris le mot de la leçon pour ce traitement.',
          accepted: [
            'discrimination',
            'une discrimination',
            'la discrimination',
            'sexisme',
            'le sexisme',
            'du sexisme',
          ],
          traps: [
            { text: 'préjugé', why: 'Le préjugé est l’idée. Ici, on veut le traitement injuste.' },
            { text: 'devoir', why: 'Un devoir est une chose à faire : ici, Inès est mal traitée.' },
          ],
          quote: PREJUGES,
          ...guide(
            'Repère ce que Lucas fait à Inès.',
            'Retiens : traiter moins bien quelqu’un pour ce qu’il est, c’est injuste. Ici, Inès est écartée car elle est une fille.',
          ),
        },
        {
          q: 'Complète avec un mot de la leçon : la loi garantit à Inès les mêmes … qu’à Lucas.',
          accepted: ['droits'],
          traps: [
            { text: 'préjugés', why: 'Un préjugé est une idée toute faite : il ne se partage pas ainsi.' },
            { text: 'goûts', why: 'Les goûts changent d’une personne à l’autre.' },
          ],
          quote: DROITS_AUTRES,
          ...guide(
            'Compare Inès et Lucas : ils ont la même valeur.',
            'Retiens : chacun doit respecter ce que la loi garantit aux autres. Par exemple, Inès peut aller à l’école comme Lucas.',
          ),
        },
      ],
    },
    {
      title: 'Les dix-huit ans de Sarah',
      lines: [
        'Sarah vient d’avoir 18 ans.',
        'Elle reçoit sa carte électorale.',
        'Elle pourra choisir ses représentants au bureau de vote.',
        'La loi dit aussi qu’on ne peut pas l’arrêter sans raison prévue.',
      ],
      qs: [
        {
          q: 'Voter fait partie d’une famille de droits. Complète : les droits …',
          accepted: ['politiques', 'civiques'],
          traps: [
            { text: 'sociaux', why: 'Les droits sociaux concernent l’école ou les soins.' },
            { text: 'civils', why: 'Les droits civils ne demandent pas d’être majeur.' },
          ],
          quote: POLITIQUES,
          ...guide(
            'Repère ce que Sarah pourra faire au bureau de vote.',
            'Retiens : voter permet de participer aux décisions pour le pays. La leçon nomme cette famille de droits.',
          ),
        },
        {
          q: 'La dernière ligne parle d’un droit de l’article 2 de la DDHC. Écris son nom.',
          accepted: ecritures('sûreté', 'la sûreté', 'droit à la sûreté', 'le droit à la sûreté'),
          traps: [
            { text: 'sécurité', why: 'Le mot est proche, mais l’article 2 en emploie un autre.' },
            { text: 'propriété', why: 'La propriété concerne ce qui t’appartient.' },
          ],
          quote: SURETE,
          from: VP_SURETE,
          ...guide(
            'Observe : la loi protège Sarah contre une arrestation.',
            'Retiens l’article 2 : liberté, propriété, résistance à l’oppression et un droit protecteur. Son nom commence comme « sûr ».',
          ),
        },
      ],
    },
  ],
};

// ——— Notion 3 : la commune et ses élus ———

const communeElus: Notion = {
  id: 'emcm2-commune-elus',
  title: 'La commune et ses élus',
  version: 2,
  guide: true,
  hint: 'Pense à ta mairie : qui la dirige ? Qui l’aide ?',
  programme: PROGRAMME,
  sources: [VP_MAIRE.id],
  credit: CREDIT,
  memo: [
    'La **commune**, ville ou village, a des **conseillers municipaux** ; les **électeurs** les élisent pour six ans.',
    'Ce **conseil municipal** élit le **maire**, un **élu** local ; il représente l’État ; il s’occupe de l’**état civil**, de l’école, de l’environnement.',
    'Un **candidat** se présente à l’élection pour un **mandat**, le temps de son rôle ; des conseillers municipaux juniors découvrent ce rôle.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Rencontrer ton maire peut t’aider à découvrir l’engagement de citoyens actifs.',
      source: 'emc-2024',
      citation: ELUS_LOCAUX,
    },
  ],
  faits: [
    {
      q: 'Qui est le maire ?',
      a: 'un élu local',
      wrong: [
        { label: 'un élève de la classe', why: 'Le maire est un adulte choisi par un vote.' },
        { label: 'le chef de la police du pays', why: 'Le maire dirige une commune, pas la police du pays.' },
        { label: 'un ministre', why: 'Un ministre travaille au Gouvernement, pas à la tête d’une commune.' },
      ],
      gap: [
        'Le maire est un élu ',
        ' et le représentant de l’État dans la commune.',
        ['local', 'municipal', 'communal'],
      ],
      trou: [
        'Pense à un mot qui veut dire « d’un lieu précis ».',
        'Retiens : le maire est élu pour un lieu, pas pour tout le pays. Cherche un mot proche de « localité ».',
      ],
      quote: MAIRE_ELU,
      ...guide(
        'Pense à la personne choisie par un vote pour ta commune.',
        'Retiens : le maire est choisi par un vote, près de chez toi. Par exemple, il dirige ta mairie.',
      ),
    },
    {
      q: 'Dans quels domaines le maire a-t-il un rôle ?',
      a: 'l’état civil, l’école et l’environnement',
      wrong: [
        { label: 'l’armée, la monnaie et les prisons', why: 'Ces domaines dépendent de l’État.' },
        { label: 'les lois du pays et la monnaie', why: 'Les lois du pays ne sont pas votées par le maire.' },
        { label: 'la météo, le cinéma et le football', why: 'La météo ne dépend de personne.' },
      ],
      gap: ['Le maire s’occupe de l’école. Pour protéger la nature, il agit pour l’', '.', ['environnement']],
      trou: [
        'Pense au mot pour la nature qui nous entoure.',
        'Retiens trois domaines du maire : état civil, école et nature. Un parc propre protège ce qui nous entoure.',
      ],
      quote: MAIRE_ROLE,
      ...guide(
        'Pense à ce qui concerne la vie proche : mairie, classes, nature.',
        'Retiens trois exemples : une naissance notée à la mairie, l’école du village et un parc à protéger.',
      ),
    },
    {
      q: 'Qui élit le maire ?',
      a: 'le conseil municipal',
      wrong: [
        {
          label: 'tous les habitants, directement',
          why: 'Les habitants élisent les conseillers, qui élisent le maire.',
        },
        { label: 'le président de la République', why: 'Le président ne choisit pas le maire.' },
        { label: 'les élèves de la commune', why: 'Les élèves ne votent pas à cette élection.' },
      ],
      gap: ['Le maire est élu par le conseil ', '.', ['municipal']],
      trou: [
        'Pense au conseil qui se réunit à la mairie.',
        'Retiens : ce conseil réunit les élus de la mairie. Son nom ressemble au mot « municipalité ».',
      ],
      quote: MAIRE_CONSEIL,
      from: VP_MUNICIPALES,
      ...guide(
        'Pense au groupe d’élus de la commune.',
        'Retiens les deux votes : les habitants élisent des conseillers. Puis ces conseillers, réunis, choisissent le maire parmi eux.',
      ),
    },
    {
      q: 'Qui élit les conseillers municipaux ?',
      a: 'les électeurs de la commune',
      wrong: [
        { label: 'le maire tout seul', why: 'Le maire ne choisit pas les conseillers.' },
        { label: 'les élèves de l’école', why: 'Les élèves ne sont pas encore électeurs.' },
        { label: 'le préfet', why: 'Le préfet ne choisit pas les conseillers.' },
      ],
      gap: [
        'Les ',
        ' de la commune élisent les conseillers municipaux.',
        ecritures('électeurs', 'électrices', 'citoyens', 'habitants'),
      ],
      trou: [
        'Pense à ceux qui ont le droit de voter.',
        'Retiens : ces personnes choisissent les conseillers par leur vote. Leur nom ressemble au mot « élection ».',
      ],
      quote: HABITANTS,
      from: VP_MUNICIPALES,
      ...guide(
        'Pense aux adultes de la commune qui ont le droit de voter.',
        'Retiens : les habitants qui votent choisissent les conseillers. Par exemple, une voisine majeure glisse son bulletin.',
      ),
    },
    {
      q: 'Pour combien de temps les conseillers municipaux sont-ils élus ?',
      a: 'six ans',
      wrong: [
        { label: 'un an', why: 'Un an est trop court pour ce rôle.' },
        { label: 'toute leur vie', why: 'Un élu a un rôle limité dans le temps.' },
        { label: 'dix ans', why: 'La durée est plus courte.' },
      ],
      gap: ['Les conseillers municipaux sont élus pour ', ' ans (en chiffres).', ['6', 'six']],
      trou: [
        'Pense à un nombre plus grand que cinq.',
        'Compte les classes : CP, CE1, CE2, CM1, CM2, 6e. Un conseiller reste élu autant d’années.',
      ],
      quote: SIX_ANS,
      from: VP_MUNICIPALES,
      ...guide(
        'Pense à un temps limité, plus long qu’un an.',
        'Compte les classes : CP, CE1, CE2, CM1, CM2, 6e. Les conseillers restent élus autant d’années.',
      ),
    },
    {
      q: 'Que fait une personne qui veut entrer au conseil municipal ?',
      a: 'elle se présente à l’élection',
      wrong: [
        { label: 'elle attend qu’on la nomme', why: 'Les conseillers sont choisis par un vote.' },
        { label: 'elle achète sa place', why: 'Une place d’élu ne s’achète pas.' },
        { label: 'elle tire au sort', why: 'Les électeurs votent : ce n’est pas le hasard.' },
      ],
      gap: ['Une personne qui se présente à une élection est un ', '.', ['candidat']],
      trou: [
        'Pense au nom d’une personne avant le vote.',
        'Retiens : elle n’est pas encore élue, elle demande des voix. Par exemple, un élève veut être délégué.',
      ],
      quote: CANDIDATS,
      ...guide(
        'Pense à ce que fait une personne avant le vote.',
        'Retiens : elle dit qu’elle veut être choisie, puis les habitants votent. Par exemple, madame Roux propose ses idées.',
      ),
    },
    {
      q: 'À quoi servent les conseillers municipaux juniors ?',
      a: 'à découvrir le rôle d’un citoyen dans sa commune',
      wrong: [
        { label: 'à remplacer le maire', why: 'Les juniors ne remplacent pas les élus.' },
        { label: 'à voter les lois du pays', why: 'Les lois du pays sont votées au Parlement.' },
        { label: 'à gagner de l’argent', why: 'Ce n’est pas un métier : c’est une expérience.' },
      ],
      gap: [
        'Des élèves découvrent la vie de la commune : ce sont des conseillers municipaux ',
        '.',
        ['juniors', 'jeunes', 'enfants'],
      ],
      trou: [
        'Pense au mot qui dit que ces élus ne sont pas adultes.',
        'Retiens : ces élèves découvrent le rôle d’élu avant d’être adultes. Leur nom veut dire « plus jeunes ».',
      ],
      quote: JUNIORS,
      ...guide(
        'Pense à des élèves qui s’entraînent à participer à la vie de la commune.',
        'Imagine des enfants élus qui proposent un nouveau banc. Ainsi, ils découvrent comment un citoyen participe.',
      ),
    },
  ],
  paires3: [
    ['Maire', 'Élu à la tête de la commune'],
    ['Électeur', 'Personne qui vote'],
    ['Candidat', 'Personne qui se présente'],
  ],
  paires5: [
    ['Maire', 'Élu à la tête de la commune'],
    ['Électeur', 'Personne qui vote'],
    ['Candidat', 'Personne qui se présente'],
    ['État civil', 'Naissances, mariages et décès'],
    ['Mandat', 'Durée du rôle d’un élu'],
  ],
  libres: [
    {
      q: 'Écris le nom du temps pendant lequel un élu exerce son rôle.',
      accepted: ['mandat', 'un mandat', 'le mandat'],
      traps: [
        { text: 'vote', why: 'Le vote sert à choisir : on veut le nom du temps dans le rôle.' },
        { text: 'métier', why: 'Pour un élu, ce temps porte un nom précis.' },
      ],
      quote: CANDIDATS,
      ...guide(
        'Pense à la durée confiée par les électeurs.',
        'Retiens : un élu garde son rôle un temps limité. Pour un conseiller municipal, ce temps dure six ans.',
      ),
    },
    {
      q: 'Quel élu représente l’État dans la commune ? Écris son nom.',
      accepted: ['maire', 'le maire', 'un maire'],
      traps: [
        { text: 'préfet', why: 'Le préfet n’est pas élu par la commune.' },
        { text: 'président', why: 'Le président de la République dirige le pays.' },
      ],
      quote: MAIRE_ELU,
      ...guide(
        'Pense à la personne choisie pour diriger ta commune.',
        'Retiens : cet élu dirige la mairie et représente l’État. Par exemple, il célèbre des mariages.',
      ),
    },
    {
      q: 'Des élèves découvrent le rôle d’élu. Complète : des conseillers municipaux …',
      accepted: ['juniors', 'jeunes', 'enfants'],
      traps: [
        { text: 'adultes', why: 'Il s’agit d’enfants, pas d’adultes.' },
        { text: 'candidats', why: 'Un candidat se présente à une élection d’adultes.' },
      ],
      quote: JUNIORS,
      ...guide(
        'Pense à l’expérience proposée avant l’âge adulte.',
        'Retiens : ces élèves s’entraînent à participer à la vie de la commune. Leur nom veut dire « plus jeunes ».',
      ),
    },
    {
      q: 'Les habitants ont voté. Écris le nom du groupe d’élus qui choisit ensuite le maire.',
      accepted: ['conseil municipal', 'le conseil municipal', 'conseil', 'le conseil'],
      traps: [
        { text: 'préfet', why: 'Le préfet n’élit pas le maire.' },
        { text: 'Parlement', why: 'Le Parlement travaille pour le pays, pas pour choisir un maire.' },
      ],
      quote: MAIRE_PARMI,
      from: VP_MAIRE,
      ...guide(
        'Pense aux élus réunis à la mairie.',
        'Retiens les deux votes : les habitants élisent ces élus. Réunis en groupe, ils choisissent ensuite le maire.',
      ),
    },
    {
      q: 'Madame Roux se présente à l’élection de sa commune. Écris ce qu’elle est avant le vote.',
      accepted: ['candidate', 'candidat', 'une candidate'],
      traps: [
        { text: 'élue', why: 'Le vote n’a pas encore eu lieu.' },
        { text: 'maire', why: 'On devient maire après les votes.' },
      ],
      quote: CANDIDATS,
      ...guide(
        'Pense à une personne qui demande des voix.',
        'Retiens : avant le vote, elle n’est pas encore élue. Comme un élève qui se présente, elle propose ses idées.',
      ),
    },
    {
      q: 'Quel mot désigne une ville ou un village qui a sa mairie ? Écris-le.',
      accepted: ecritures(
        'commune',
        'la commune',
        'une commune',
        'municipalité',
        'la municipalité',
        'une municipalité',
      ),
      traps: [
        { text: 'département', why: 'Un département réunit de nombreux villages et villes.' },
        { text: 'région', why: 'Une région est bien plus grande.' },
      ],
      quote: ELUS_LOCAUX,
      ...guide(
        'Pense au mot qui désigne ton village ou ta ville.',
        'Retiens : chaque village ou ville a un maire à sa tête. Cherche le mot écrit au début de la leçon.',
      ),
    },
  ],
  docs: [
    {
      title: 'La rencontre avec monsieur Bernard',
      lines: [
        'La classe de Zoé rencontre monsieur Bernard.',
        'Il raconte qu’il s’est présenté à une élection dans la commune.',
        'Les habitants ont voté pour des élus.',
        'Puis ces élus l’ont choisi pour diriger la commune.',
      ],
      qs: [
        {
          q: 'Les élus ont choisi monsieur Bernard pour diriger. Écris le nom de ce rôle.',
          accepted: ['maire', 'le maire', 'un maire'],
          traps: [
            { text: 'préfet', why: 'Le préfet n’est pas choisi par les élus de la commune.' },
            { text: 'conseiller', why: 'Il y a plusieurs conseillers : un seul dirige.' },
          ],
          quote: MAIRE_PARMI,
          from: VP_MAIRE,
          ...guide(
            'Observe qui a choisi monsieur Bernard.',
            'Retiens : le conseil municipal élit une personne parmi ses élus. Cette personne dirige la commune et la mairie.',
          ),
        },
        {
          q: 'Les habitants ont voté. Écris le mot de la leçon pour les personnes qui ont ce droit.',
          accepted: ecritures(
            'électeurs',
            'les électeurs',
            'électrices',
            'électeur',
            'votants',
            'citoyens',
            'les citoyens',
          ),
          traps: [
            { text: 'candidats', why: 'Les candidats se présentent : ici, on cherche ceux qui votent.' },
            { text: 'élus', why: 'Les élus sont choisis : on cherche ceux qui choisissent.' },
          ],
          quote: HABITANTS,
          from: VP_MUNICIPALES,
          ...guide(
            'Pense aux adultes qui glissent un bulletin.',
            'Retiens : ceux qui ont le droit de voter ont un nom. Il ressemble au mot « élection ».',
          ),
        },
      ],
    },
    {
      title: 'L’idée du composteur',
      lines: [
        'Karl et ses amis proposent d’installer un composteur près de l’école.',
        'Un composteur est un bac pour les restes de fruits et de légumes.',
        'Le maire écoute leur idée.',
        'Les élus de la commune en discutent ensemble.',
      ],
      qs: [
        {
          q: 'Cette idée aide la nature. Écris le nom du domaine du maire concerné.',
          accepted: ['environnement', 'l’environnement'],
          traps: [
            { text: 'état civil', why: 'L’état civil note les naissances et les mariages.' },
            { text: 'école', why: 'Le composteur est près de l’école, mais il aide la nature.' },
          ],
          quote: MAIRE_ROLE,
          ...guide(
            'Rappelle-toi les trois domaines du maire.',
            'Retiens : état civil, école et un domaine lié à la nature. Trier les restes de légumes la protège.',
          ),
        },
        {
          q: 'Les élus discutent ensemble. Écris le nom de leur groupe, dans la commune.',
          accepted: ['conseil municipal', 'le conseil municipal', 'conseil', 'le conseil'],
          traps: [
            { text: 'Parlement', why: 'Le Parlement travaille pour tout le pays.' },
            { text: 'état civil', why: 'L’état civil note les naissances et les mariages.' },
          ],
          quote: MAIRE_PARMI,
          from: VP_MAIRE,
          ...guide(
            'Pense aux élus réunis à la mairie.',
            'Retiens : les habitants élisent des conseillers. Ces élus discutent ensemble en groupe, par exemple d’un composteur.',
          ),
        },
      ],
    },
    {
      title: 'Une naissance',
      lines: [
        'Ce matin, le petit frère d’Aya est né.',
        'Son père va à la mairie pour déclarer la naissance.',
        'La naissance est écrite dans un registre, un cahier officiel.',
        'Le maire est responsable de ce registre.',
        'Le maire représente aussi quelque chose dans la commune.',
      ],
      qs: [
        {
          q: 'Ce registre de la mairie a un nom en deux mots. Écris-les.',
          accepted: ecritures('état civil', 'l’état civil', 'registre d’état civil'),
          traps: [
            { text: 'conseil municipal', why: 'Le conseil municipal réunit les élus.' },
            { text: 'liste électorale', why: 'La liste électorale sert à voter.' },
          ],
          quote: MAIRE_ACTES,
          from: VP_MAIRE,
          ...guide(
            'Pense au service qui note les naissances.',
            'Retiens : le maire est responsable des actes de naissance, de mariage et de décès. Ce registre porte un nom.',
          ),
        },
        {
          q: 'Dans sa commune, le maire représente aussi quoi ? Écris : il représente l’…',
          accepted: ecritures('État', 'l’État'),
          traps: [
            { text: 'école', why: 'Le maire s’occupe de l’école, mais il représente autre chose.' },
            { text: 'Europe', why: 'On cherche ce que le maire représente pour la France.' },
          ],
          quote: MAIRE_ELU,
          ...guide(
            'Pense au pays tout entier, présent dans la commune.',
            'Retiens : le maire agit pour sa commune et aussi pour le pays. Par exemple, il organise les élections.',
          ),
        },
      ],
    },
  ],
};

// ——— Notion 4 : le vote ———

const leVote: Notion = {
  id: 'emcm2-vote',
  title: 'Le vote',
  version: 2,
  guide: true,
  hint: 'Pense à ce que permet le vote : choisir et faire entendre sa voix.',
  programme: PROGRAMME,
  credit: CREDIT,
  memo: [
    'Voter est un **droit** et un **devoir civique**, dit la carte électorale ; un citoyen **éligible** peut être **candidat**.',
    'La **Constitution** donne la **souveraineté** au peuple ; les **électeurs** choisissent des **représentants**, qui font les lois ; ils participent ainsi aux décisions.',
    'Voter fait vivre la **démocratie** ; l’**élection** présidentielle choisit le chef de l’État, comme une classe élit son **délégué**.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'En votant, les citoyens aident la démocratie à bien fonctionner.',
      source: 'emc-2024',
      citation: BON_FONCTIONNEMENT,
    },
  ],
  faits: [
    {
      q: 'À qui appartient la souveraineté nationale ?',
      a: 'au peuple',
      wrong: [
        { label: 'au maire seul', why: 'Le pouvoir de décider pour le pays n’est pas à une seule personne.' },
        { label: 'au président seul', why: 'Le président est élu, mais la souveraineté n’est pas à lui seul.' },
        { label: 'au plus riche', why: 'La richesse ne donne pas ce pouvoir.' },
      ],
      gap: ['La souveraineté nationale appartient au ', '.', ['peuple']],
      trou: [
        'Pense à tous les citoyens réunis.',
        'Retiens la Constitution : ce pouvoir n’est pas à une seule personne. Il est à tout l’ensemble du pays.',
      ],
      quote: SOUVERAINETE,
      from: CONSTITUTION,
      ...guide(
        'Pense à l’ensemble des habitants d’un pays qui décident.',
        'Retiens la Constitution : ce pouvoir n’est pas à une seule personne. Tous les citoyens ensemble le possèdent.',
      ),
    },
    {
      q: 'Voter est un droit. Qu’est-ce que c’est aussi ?',
      a: 'un devoir civique',
      wrong: [
        { label: 'un jeu', why: 'Voter sert à décider pour tous : ce n’est pas un jeu.' },
        { label: 'une punition', why: 'Voter est un droit, pas une punition.' },
        { label: 'un métier', why: 'Voter n’est pas un travail payé.' },
      ],
      gap: ['Voter est un droit, c’est aussi un ', ' civique.', ['devoir']],
      trou: [
        'Pense à ce que la carte électorale ajoute au droit.',
        'Retiens : voter est permis, et c’est aussi à faire pour tous. La leçon oppose ce mot à « droit ».',
      ],
      quote: DEVOIR_CIVIQUE,
      ...guide(
        'Pense à la phrase écrite sur la carte électorale.',
        'Lis cette phrase : « Voter est un droit, c’est aussi un devoir civique. » Voter sert la vie en commun.',
      ),
    },
    {
      q: 'Qui est à l’origine des lois, grâce à ses représentants ?',
      a: 'les électeurs et les électrices',
      wrong: [
        { label: 'les élèves de la classe', why: 'Les élèves ne votent pas les lois du pays.' },
        { label: 'le maire tout seul', why: 'Le maire ne fait pas les lois du pays.' },
        { label: 'les commerçants seulement', why: 'Les commerçants votent comme les autres citoyens.' },
      ],
      gap: ['Les électeurs choisissent leurs ', ', qui font les lois.', ecritures('représentants', 'élus', 'députés')],
      trou: [
        'Pense à ceux qui décident à la place des électeurs.',
        'Retiens : on les élit pour parler au nom des autres. Par exemple, le délégué représente la classe.',
      ],
      quote: ELECTEURS,
      ...guide(
        'Pense aux personnes qui ont le droit de voter.',
        'Remarque : elles élisent des représentants, qui font les lois. Ainsi, les lois partent de leur vote.',
      ),
    },
    {
      q: 'Que permet le droit de vote ?',
      a: 'de participer aux décisions publiques',
      wrong: [
        { label: 'de ne plus suivre les lois', why: 'Tout le monde doit respecter les lois.' },
        { label: 'de décider seul pour tous', why: 'Chaque voix compte : personne ne décide seul.' },
        { label: 'de ne plus payer d’impôt', why: 'Payer l’impôt reste un devoir.' },
      ],
      gap: ['Le droit de vote permet de participer aux ', ' de la vie publique.', ecritures('décisions', 'choix')],
      trou: [
        'Pense à ce que l’on prend quand on tranche une question.',
        'Imagine : la classe vote pour une sortie et décide. Pour le pays, les adultes font de même.',
      ],
      quote: POLITIQUES,
      ...guide(
        'Pense à ce que ta voix change quand la classe vote.',
        'Imagine la classe qui vote pour une sortie. Chaque voix compte ; les adultes participent ainsi pour le pays.',
      ),
    },
    {
      q: 'Que font les citoyens en allant voter ?',
      a: 'ils font fonctionner la démocratie',
      wrong: [
        { label: 'ils arrêtent la démocratie', why: 'Le vote fait vivre la démocratie.' },
        { label: 'ils paient leurs impôts', why: 'Payer l’impôt est un autre devoir.' },
        { label: 'ils changent la devise', why: 'Voter ne change pas la devise.' },
      ],
      gap: ['Un pays où les citoyens participent aux décisions vit en ', '.', ecritures('démocratie', 'république')],
      trou: [
        'Pense à une façon de gouverner avec le vote.',
        'Retiens : par leur vote, les citoyens la font bien fonctionner. Son nom commence comme « démo ».',
      ],
      quote: BON_FONCTIONNEMENT,
      ...guide(
        'Pense à ce que le vote apporte à tout le pays.',
        'Retiens : par leur vote, les citoyens assurent le bon fonctionnement de la démocratie. Voter la fait vivre.',
      ),
    },
    {
      q: 'Quelle élection, à l’école, aide à comprendre l’élection présidentielle ?',
      a: 'l’élection des délégués de classe',
      wrong: [
        { label: 'le tirage au sort d’une équipe', why: 'Un tirage au sort laisse choisir le hasard.' },
        { label: 'la distribution des cahiers', why: 'Distribuer des cahiers n’est pas voter.' },
        { label: 'le choix de la maîtresse seule', why: 'Une élection fait voter les élèves.' },
      ],
      gap: ['À l’école, les élèves élisent leur ', ' de classe.', ecritures('délégué', 'déléguée')],
      trou: [
        'Pense à l’élève qui parle pour les autres.',
        'Imagine : la classe vote, puis un élève la représente. Par exemple, il porte une demande aux adultes.',
      ],
      quote: DELEGUE,
      ...guide(
        'Pense à un vote que les élèves organisent pour la classe.',
        'Imagine : des élèves se présentent, la classe vote, puis on compte les voix. Le président est aussi élu.',
      ),
    },
  ],
  paires3: [
    ['Électeur', 'Personne qui vote'],
    ['Candidat', 'Personne qui se présente'],
    ['Élu', 'Personne choisie par le vote'],
  ],
  paires5: [
    ['Électeur', 'Personne qui vote'],
    ['Candidat', 'Personne qui se présente'],
    ['Élu', 'Personne choisie par le vote'],
    ['Éligible', 'Qui a le droit d’être élu'],
    ['Souveraineté', 'Pouvoir qui appartient au peuple'],
  ],
  libres: [
    {
      q: 'Des personnes élues décident au nom des citoyens. Écris le mot de la leçon : leurs …',
      accepted: ecritures('représentants', 'élus'),
      traps: [
        { text: 'voisins', why: 'Les voisins ne sont pas élus pour décider.' },
        { text: 'candidats', why: 'Les candidats se présentent avant le vote.' },
      ],
      quote: ELECTEURS,
      ...guide(
        'Pense à ceux qui parlent à la place des autres.',
        'Retiens : les électeurs les choisissent par leur vote. Par exemple, des députés votent les lois à leur place.',
      ),
    },
    {
      q: 'Nadia a le droit de se présenter à une élection. Complète : elle est …',
      accepted: ecritures('éligible'),
      traps: [
        { text: 'élue', why: 'Elle n’est pas encore élue : elle peut seulement se présenter.' },
        { text: 'candidate', why: 'Avoir le droit ne suffit pas : candidate veut dire qu’on se présente.' },
      ],
      quote: POLITIQUES,
      ...guide(
        'Pense à une personne qui a le droit d’être choisie.',
        'Retiens : avoir ce droit ne veut pas dire se présenter. Cherche l’adjectif de la même famille qu’« élection ».',
      ),
    },
    {
      q: 'Trois élèves se présentent à une élection. Écris le nom qu’on leur donne.',
      accepted: ['candidats', 'candidat', 'candidates', 'des candidats'],
      traps: [
        { text: 'élus', why: 'Le vote n’a pas encore eu lieu.' },
        { text: 'électeurs', why: 'Les électeurs votent : ici, les élèves se présentent.' },
      ],
      quote: CANDIDATS,
      ...guide(
        'Pense à ce qu’ils font : ils se proposent.',
        'Retiens leur nom, avant le résultat du vote. Par exemple, trois élèves veulent être délégués.',
      ),
    },
    {
      q: 'La Constitution dit que ce pouvoir appartient au peuple. Complète : la … nationale.',
      accepted: ecritures('souveraineté'),
      traps: [
        { text: 'démocratie', why: 'La démocratie est une façon de gouverner.' },
        { text: 'devise', why: 'La devise est une phrase de trois mots.' },
      ],
      quote: SOUVERAINETE,
      from: CONSTITUTION,
      ...guide(
        'Pense au pouvoir de décider pour le pays.',
        'Retiens la Constitution : ce pouvoir appartient au peuple. Son nom vient du mot « souverain », celui qui décide.',
      ),
    },
    {
      q: 'Comment s’appelle l’élection qui choisit le président ? Écris : l’élection …',
      accepted: ecritures('présidentielle', 'l’élection présidentielle', 'élection présidentielle'),
      traps: [
        { text: 'municipale', why: 'L’élection municipale choisit les élus de la commune.' },
        { text: 'des délégués', why: 'Les délégués sont élus à l’école.' },
      ],
      quote: CHEF,
      ...guide(
        'Pense à l’élection du chef de l’État.',
        'Retiens : en France, le chef de l’État est le président, et il est élu. Forme un adjectif avec « président ».',
      ),
    },
    {
      q: 'En République, à qui appartient la souveraineté ? Écris : au …',
      accepted: ['peuple', 'au peuple'],
      traps: [
        { text: 'maire', why: 'Le maire est un élu : le pouvoir n’est pas à lui.' },
        { text: 'président', why: 'Le président est élu, mais le pouvoir n’est pas à lui seul.' },
      ],
      quote: SOUVERAINETE,
      from: CONSTITUTION,
      ...guide(
        'Pense à l’ensemble des citoyens d’un pays.',
        'Retiens la Constitution : aucune personne seule n’a ce pouvoir. Il appartient à tous les citoyens réunis.',
      ),
    },
  ],
  docs: [
    {
      title: 'La carte de la mère de Clara',
      lines: [
        'La mère de Clara montre à sa fille une carte officielle.',
        'Dessus, une phrase commence par « Voter est un droit ».',
        'Clara demande : « Pourquoi voter ? »',
        'Sa mère répond : « Pour choisir ceux qui décident pour tous. »',
      ],
      qs: [
        {
          q: 'Écris le nom de cette carte officielle.',
          accepted: ecritures('carte électorale', 'la carte électorale', 'carte d’électeur', 'carte d’électrice'),
          traps: [
            { text: 'carte d’identité', why: 'Elle prouve qui tu es : on veut la carte liée au vote.' },
            { text: 'bulletin', why: 'Le bulletin est le papier du choix, mis dans la boîte.' },
          ],
          quote: DEVOIR_CIVIQUE,
          ...guide(
            'Pense à la carte liée au droit de vote.',
            'Retiens : une carte officielle porte la phrase sur le droit et le devoir. Son nom ressemble à « électeur ».',
          ),
        },
        {
          q: 'En votant, la mère de Clara utilise un droit. Complète : un droit …',
          accepted: ['politique', 'civique'],
          traps: [
            { text: 'social', why: 'Un droit social concerne l’école ou les soins.' },
            { text: 'civil', why: 'Un droit civil ne demande pas de voter.' },
          ],
          quote: POLITIQUES,
          ...guide(
            'Pense aux familles de droits.',
            'Retiens : voter permet de participer aux décisions pour le pays. Ce n’est ni un droit à l’école, ni aux soins.',
          ),
        },
      ],
    },
    {
      title: 'Le vote de la classe',
      lines: [
        'La classe de Théo vote aujourd’hui.',
        'Trois élèves se sont présentés.',
        'Chaque élève écrit un nom sur un bulletin, un petit papier.',
        'Théo ne se présente pas. Il glisse son papier dans la boîte.',
        'La maîtresse compte les voix.',
      ],
      qs: [
        {
          q: 'Écris le nom du rôle de Théo : il choisit, sans se présenter.',
          accepted: ecritures('électeur', 'un électeur', 'votant', 'un votant'),
          traps: [
            { text: 'candidat', why: 'Théo ne se présente pas.' },
            { text: 'élu', why: 'Un élu a été choisi : Théo, lui, choisit.' },
          ],
          quote: ELECTEURS,
          ...guide(
            'Observe ce que fait Théo avec son papier.',
            'Retiens : celui qui vote choisit parmi les candidats. Son nom ressemble au mot « élection ».',
          ),
        },
        {
          q: 'Complète le titre : l’élève qui a le plus de voix devient … de classe.',
          accepted: ecritures('délégué', 'déléguée'),
          traps: [
            { text: 'maire', why: 'Un maire dirige une commune, pas une classe.' },
            { text: 'président', why: 'Un président dirige le pays, pas une classe.' },
          ],
          quote: DELEGUE,
          ...guide(
            'Pense à l’élève qui parle pour la classe.',
            'Retiens : la classe vote pour élire un élève. Il représente ses camarades, par exemple devant les adultes.',
          ),
        },
      ],
    },
    {
      title: 'La nouvelle règle',
      lines: [
        'Un pays veut une nouvelle règle pour tout le monde.',
        'Les habitants ne la votent pas tous eux-mêmes.',
        'Des personnes élues en discutent, puis la votent.',
        'Sam demande à sa mère s’il faudra vraiment voter, plus tard.',
        'Sa mère répond : « C’est un droit, et aussi autre chose. »',
      ],
      qs: [
        {
          q: 'Une fois votée, cette règle du pays porte un autre nom. Écris-le.',
          accepted: ['loi', 'la loi', 'une loi'],
          traps: [
            { text: 'devise', why: 'La devise est une phrase de trois mots.' },
            { text: 'hymne', why: 'Un hymne est un chant.' },
          ],
          quote: ELECTEURS,
          ...guide(
            'Pense à la règle que tout le pays doit respecter.',
            'Retiens : des élus la discutent, puis la votent. Par exemple, rouler à droite est une telle règle.',
          ),
        },
        {
          q: 'Écris les deux mots qui disent cette autre chose.',
          accepted: ['devoir civique', 'un devoir civique'],
          traps: [
            { text: 'droit politique', why: 'La mère parle d’une autre chose, en plus du droit.' },
            { text: 'jeu', why: 'Voter n’est pas un jeu.' },
          ],
          quote: DEVOIR_CIVIQUE,
          ...guide(
            'Pense à la phrase écrite sur la carte électorale.',
            'Lis cette phrase : « Voter est un droit, c’est aussi… » Ces mots parlent de ce qu’on doit faire pour tous.',
          ),
        },
      ],
    },
  ],
};

export const VIVRE_REPUBLIQUE_SKILLS: readonly Skill[] = [valeursSymboles, droitsDeTous, communeElus, leVote].map(
  notion,
);
