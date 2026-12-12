import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './france-xixe-sources.ts';

/**
 * 4e, thème 3 « Société, culture et politique dans la France du XIXe siècle » (lot hi-4e-03, repassé par rp-hi-4e-03).
 * Les faits sont dans `france-xixe-sources.ts` avec leur citation exacte ; les textes à lire du niveau 5 sont écrits
 * pour l'exercice.
 */
export const SOURCE_PROGRAMME = 'cycle4-2020';
export const SOURCE_RESSOURCE = 'eduscol-4e-france-xixe';

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de quatrième';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de quatrième.';

/** Repère daté de la remise en ordre (niveau 3), du plus ancien au plus récent. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionFrance extends NotionGuidee {
  readonly frise: readonly Repere[];
}

/** Écritures acceptées d'un mot, avec ou sans article ou préposition. */
const avec = (articles: readonly string[], ...mots: string[]) => [
  ...mots,
  ...articles.flatMap((a) => mots.map((m) => a + m)),
];

/** Écritures acceptées d'une année. */
const an = (annee: string) => avec(['en ', 'l’an ', 'l’année '], annee);

// ——— Notion 1 : voter de 1815 à 1870 ———

const FRISE_VOTE: readonly Repere[] = [
  { ...P.glorieuses, label: 'Les Trois Glorieuses font tomber Charles X', date: '1830' },
  { ...P.loi1831, label: 'Une loi abaisse le cens', date: '1831' },
  { ...P.rupture, label: 'Le suffrage universel remplace le vote censitaire', date: '1848' },
  { ...P.restriction1850, label: 'Une loi réduit le nombre d’électeurs', date: '1850' },
  { ...P.coupDEtat, label: 'Louis-Napoléon Bonaparte fait un coup d’État', date: '1851' },
];

const vote: NotionFrance = {
  id: 'h4-voter-1815-1870',
  title: 'Une difficile conquête : voter de 1815 à 1870',
  memo: [
    'Avant 1848, le **suffrage censitaire** réserve le vote aux hommes payant assez d’impôt.',
    'En 1848, le **suffrage universel masculin** ouvre le vote aux hommes, sans condition de fortune.',
    'Sous le Second Empire, les hommes votent, mais le pouvoir encadre fortement les élections.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Le droit de vote a pu reculer : des députés ont fait passer les votants de près de 10 à moins de 7 millions.',
    source: P.restriction1850.source,
    citation: P.restriction1850.quote,
  },
  frise: FRISE_VOTE,
  faits: [
    {
      ...P.censitaire,
      q: 'Dans le suffrage censitaire, qui a le droit de voter ?',
      a: 'les hommes qui paient le cens',
      wrong: [
        {
          label: 'tous les adultes, hommes et femmes',
          why: 'Ce suffrage réserve le vote à ceux qui paient assez d’impôt.',
        },
        { label: 'les soldats seulement', why: 'La condition porte sur l’impôt payé, pas sur l’armée.' },
        {
          label: 'tous les hommes d’au moins 21 ans',
          why: 'Cette règle est celle de 1848, sans condition de fortune.',
        },
      ],
      gap: ['Le montant d’impôt exigé pour voter s’appelle le ', '.', ['cens', 'cens électoral']],
      indice: 'Pense à la condition d’argent pour être électeur.',
      etapes: [
        'Observe le mot « censitaire » : il cache le nom d’un impôt exigé.',
        'Compare : un riche propriétaire vote, un artisan pauvre ne vote pas.',
      ],
    },
    {
      ...P.restauration,
      q: 'Sous la Restauration, environ combien y a-t-il d’électeurs ?',
      a: 'environ 100 000',
      wrong: [
        { label: 'environ 10 millions', why: 'Ce nombre approche celui des électeurs après 1848.' },
        { label: 'aucun', why: 'On vote sous la Restauration, mais seule une minorité le peut.' },
        { label: 'environ 1 million', why: 'Le corps électoral est bien plus réduit.' },
      ],
      gap: [
        'Sous la Restauration, la France compte environ ',
        ' électeurs.',
        ['100 000', '100000', '100.000', '100 mille', 'cent mille'],
      ],
      indice: 'Pense à un tout petit groupe de gens riches.',
      etapes: [
        'Pense aux électeurs : de grands propriétaires, des bourgeois, des paysans riches.',
        'Retiens que ce groupe se compte en milliers, pas en millions.',
      ],
    },
    {
      ...P.glorieuses,
      q: 'Quel soulèvement de juillet 1830 force Charles X à abdiquer ?',
      a: 'les Trois Glorieuses',
      wrong: [
        { label: 'les journées de juin', why: 'Les journées de juin ont lieu en 1848.' },
        { label: 'la Commune de Paris', why: 'La Commune de Paris date de 1871.' },
        { label: 'le coup d’État de Louis-Napoléon Bonaparte', why: 'Ce coup d’État date de 1851.' },
      ],
      gap: ['Les 27, 28 et 29 juillet 1830, le peuple de Paris se soulève : ce sont les Trois ', '.', ['Glorieuses']],
      indice: 'Son nom indique un nombre de jours.',
      etapes: [
        'Compte les jours de combat : les 27, 28 et 29 juillet.',
        'Retiens que ce soulèvement du peuple de Paris fait partir le roi.',
      ],
    },
    {
      ...P.loi1831,
      q: 'En 1831, que devient le cens pour élire les députés ?',
      a: 'il baisse de 300 à 200 francs',
      wrong: [
        { label: 'il est supprimé', why: 'Le suffrage reste censitaire jusqu’en 1848.' },
        { label: 'il monte à 1 000 francs', why: 'La loi de 1831 abaisse le cens au lieu de le relever.' },
        { label: 'il passe de 200 à 300 francs', why: 'C’est l’inverse : le montant diminue.' },
      ],
      gap: [
        'En 1831, le cens des électeurs des députés passe de 300 à ',
        ' francs.',
        ['200', 'deux cents', 'deux cent'],
      ],
      indice: 'Le montant baisse, mais il ne disparaît pas.',
      etapes: [
        'Pense au sens de la réforme : un peu plus d’hommes peuvent voter.',
        'Compare : l’ancien montant était de 300 francs, le nouveau est plus bas.',
      ],
    },
    {
      ...P.guizot,
      q: 'Face à une extension du droit de vote, que fait Guizot, principal ministre ?',
      a: 'il la refuse catégoriquement',
      wrong: [
        {
          label: 'il instaure le suffrage universel',
          why: 'Le suffrage universel arrive en 1848, avec la République.',
        },
        { label: 'il donne le vote aux femmes', why: 'Les femmes restent exclues du vote.' },
        { label: 'il l’accepte avec enthousiasme', why: 'Guizot oppose un non absolu à toute extension.' },
      ],
      gap: [
        'Sous la monarchie de Juillet, le principal ministre qui refuse d’élargir le vote s’appelle ',
        '.',
        ['Guizot', 'François Guizot'],
      ],
      indice: 'Ce ministre veut garder les règles en place.',
      etapes: [
        'Repère l’époque : la monarchie de Juillet, avant 1848.',
        'Retiens que ce blocage mécontente ceux qui réclament une réforme.',
      ],
    },
    {
      ...P.decretUniversel,
      q: 'Quel suffrage le décret de 1848 instaure-t-il ?',
      a: 'un suffrage universel et direct',
      wrong: [
        { label: 'un suffrage censitaire', why: 'Le décret met fin au vote réservé à ceux qui paient le cens.' },
        { label: 'un tirage au sort', why: 'Les électeurs votent pour choisir leurs représentants.' },
        { label: 'un suffrage réservé aux notables', why: 'Le décret ouvre au contraire le vote à beaucoup d’hommes.' },
      ],
      gap: ['Le décret de 1848 annonce : « le suffrage sera universel et ', ' ».', ['direct']],
      indice: 'Les électeurs choisissent eux-mêmes, sans intermédiaire.',
      etapes: [
        'Imagine un électeur qui désigne lui-même son député.',
        'Cherche le mot qui dit qu’il n’y a aucun intermédiaire.',
      ],
    },
    {
      ...P.masculin,
      q: 'En 1848, qui est concerné par le « suffrage universel » ?',
      a: 'les hommes seulement',
      wrong: [
        { label: 'les femmes seulement', why: 'Ce sont au contraire les femmes qui sont écartées.' },
        { label: 'les hommes et les femmes', why: 'En 1848, les femmes ne votent pas.' },
        { label: 'les propriétaires seulement', why: 'La condition de fortune disparaît en 1848.' },
      ],
      gap: ['En 1848, les femmes ne votent pas : le suffrage « universel » est seulement ', '.', ['masculin']],
      indice: 'Demande-toi qui reste à l’écart.',
      etapes: [
        'Pense à une famille de 1848 : le père vote, la mère non.',
        'Remarque que le mot « universel » ne couvre pas tout le monde.',
      ],
    },
    {
      ...P.conditions1848,
      q: 'En 1848, à partir de quel âge les Français sont-ils électeurs ?',
      a: '21 ans',
      wrong: [
        { label: '18 ans', why: 'Le décret fixe un âge plus élevé.' },
        { label: '30 ans', why: 'Le décret fixe un âge plus bas.' },
        { label: '25 ans', why: '25 ans est l’âge exigé par la loi de 1831.' },
      ],
      gap: ['En 1848, sont électeurs les Français âgés d’au moins ', ' ans.', ['21', 'vingt et un', 'vingt-et-un']],
      indice: 'L’âge est plus bas que sous la monarchie de Juillet.',
      etapes: [
        'Compare avec 1831 : il fallait alors avoir plus de 25 ans.',
        'Retiens aussi la durée de résidence demandée : six mois dans la commune.',
      ],
    },
    {
      ...P.president,
      q: 'Qui est élu président de la République en décembre 1848 ?',
      a: 'Louis-Napoléon Bonaparte',
      wrong: [
        { label: 'Louis-Philippe', why: 'Louis-Philippe est le roi qui abdique en février 1848.' },
        { label: 'Napoléon Ier', why: 'Le président élu en 1848 est son neveu.' },
        { label: 'Guizot', why: 'Guizot est un ministre de la monarchie de Juillet.' },
      ],
      gap: ['En décembre 1848, Louis-Napoléon ', ' est élu président de la République.', ['Bonaparte']],
      indice: 'C’est le neveu d’un empereur.',
      etapes: ['Pense à la famille de Napoléon Ier.', 'Cherche le neveu, qui deviendra plus tard empereur.'],
    },
    {
      ...P.ouvriers1850,
      q: 'La loi de 1850 exige trois ans au même endroit. Qui écarte-t-elle surtout ?',
      a: 'une bonne partie des ouvriers',
      wrong: [
        { label: 'les grands propriétaires', why: 'La condition de résidence ne vise pas la grande propriété.' },
        { label: 'les femmes, jusque-là électrices', why: 'Les femmes ne votaient pas avant 1850.' },
        {
          label: 'les paysans propriétaires',
          why: 'Installés sur leur terre, ils prouvent facilement trois ans au même endroit.',
        },
      ],
      gap: [
        'En 1850, les salariés des usines, appelés les ',
        ', sont nombreux à perdre le droit de vote.',
        ['ouvriers', 'ouvrier', 'prolétaires'],
      ],
      indice: 'Pense à ceux qui déménagent pour trouver du travail.',
      etapes: [
        'Imagine un travailleur qui change souvent de ville.',
        'Vérifie s’il peut prouver trois ans au même endroit.',
      ],
    },
    {
      ...P.candidats,
      q: 'Sous le Second Empire, comment le gouvernement pèse-t-il sur l’élection des députés ?',
      a: 'en soutenant des candidats officiels',
      wrong: [
        { label: 'en rétablissant le cens', why: 'Le suffrage universel masculin est maintenu.' },
        { label: 'en supprimant toutes les élections', why: 'On continue d’élire des députés.' },
        { label: 'en donnant le vote aux femmes', why: 'Les femmes ne votent pas sous le Second Empire.' },
      ],
      gap: [
        'Les préfets soutiennent ouvertement les candidats du gouvernement, appelés candidats ',
        '.',
        ['officiels'],
      ],
      indice: 'Le pouvoir désigne ses favoris.',
      etapes: [
        'Imagine une affiche du préfet qui recommande un nom.',
        'Retiens que les adversaires partent avec un désavantage.',
      ],
    },
    {
      ...P.plebiscite,
      q: 'Comment Napoléon III établit-il un lien direct avec le peuple ?',
      a: 'par le plébiscite',
      wrong: [
        { label: 'par le cens', why: 'Le cens limite le nombre d’électeurs, il ne consulte personne.' },
        { label: 'par les Trois Glorieuses', why: 'Il s’agit du soulèvement de 1830.' },
        { label: 'par la Commune de Paris', why: 'La Commune apparaît en 1871, après l’Empire.' },
      ],
      gap: [
        'Quand Napoléon III pose directement une question aux électeurs, il organise un ',
        '.',
        ['plébiscite', 'plebiscite'],
      ],
      indice: 'Le mot commence par la lettre P.',
      etapes: [
        'Imagine l’empereur qui pose une question à tous les électeurs.',
        'Remarque qu’il s’adresse au peuple sans passer par les assemblées.',
      ],
    },
    {
      ...P.fevrier1848,
      q: 'Quel roi abdique en février 1848 ?',
      a: 'Louis-Philippe',
      wrong: [
        { label: 'Charles X', why: 'Charles X abdique en 1830.' },
        { label: 'Louis XVI', why: 'Louis XVI est le roi de la Révolution française.' },
        { label: 'Napoléon III', why: 'Napoléon III arrive au pouvoir après 1848.' },
      ],
      gap: ['En février 1848, le roi Louis-', ' abdique.', ['Philippe', 'Philippe Ier']],
      indice: 'C’est le roi de la monarchie de Juillet.',
      etapes: [
        'Repère le régime qui s’achève : la monarchie de Juillet.',
        'Cherche le roi arrivé après les Trois Glorieuses.',
      ],
    },
  ],
  paires3: [
    ['Suffrage censitaire', 'vote réservé selon l’impôt'],
    ['Suffrage universel masculin', 'vote de tous les hommes'],
    ['Plébiscite', 'question posée au peuple'],
  ],
  paires5: [
    ['Restauration', 'environ 100 000 électeurs'],
    ['Monarchie de Juillet', 'cens à 200 francs'],
    ['Deuxième République', 'arrivée du suffrage universel'],
    ['Second Empire', 'candidats officiels'],
    ['Loi de 1850', 'moins d’électeurs'],
  ],
  ordre: {
    reperes: FRISE_VOTE.map((r) => r.label),
    reponse: '1830, 1831, 1848, 1850, puis 1851',
    indice: 'Commence par la chute de Charles X.',
    etapes: [
      'Place d’abord les Trois Glorieuses, puis la baisse du cens.',
      'Mets ensuite le suffrage universel, sa limitation et le coup d’État.',
    ],
  },
  libres: [
    {
      ...P.censitaire,
      q: 'Écris le nom du suffrage qui réserve le vote à ceux qui paient assez d’impôt.',
      accepted: avec(['le ', 'un '], 'suffrage censitaire', 'censitaire', 'vote censitaire'),
      traps: [
        { text: 'suffrage universel', why: 'Le suffrage universel ne demande pas de condition de fortune.' },
        { text: 'universel', why: 'Le suffrage universel ne demande pas de condition de fortune.' },
      ],
      indice: 'Le mot vient du nom d’un impôt.',
      etapes: [
        'Pense au montant d’impôt exigé avant 1848.',
        'Trouve l’adjectif de la même famille que le nom de cet impôt.',
      ],
    },
    {
      ...P.cens,
      q: 'Écris le nom du montant d’impôt exigé pour voter avant 1848.',
      accepted: avec(['le ', 'un '], 'cens', 'cens électoral'),
      traps: [
        { text: 'dîme', why: 'La dîme est un ancien impôt versé à l’Église.' },
        { text: 'plébiscite', why: 'Le plébiscite est une consultation, pas un impôt.' },
      ],
      indice: 'Ce mot court commence par la lettre C.',
      etapes: ['Pense à la Restauration et à la monarchie de Juillet.', 'Cherche le mot caché dans « censitaire ».'],
    },
    {
      ...P.rupture,
      q: 'Écris l’année où la France passe du vote censitaire au suffrage universel.',
      accepted: an('1848'),
      traps: [
        { text: '1830', why: 'En 1830, le suffrage reste censitaire.' },
        { text: '1852', why: '1852 est l’année où le Second Empire est proclamé.' },
      ],
      indice: 'Cette année-là, un roi abdique et la République revient.',
      etapes: ['Pense à la chute de Louis-Philippe.', 'Retrouve l’année de la Deuxième République.'],
    },
    {
      ...P.plebiscite,
      q: 'Écris le nom de la consultation directe du peuple utilisée par Napoléon III.',
      accepted: avec(['le ', 'un '], 'plébiscite', 'plebiscite'),
      traps: [
        { text: 'cens', why: 'Le cens est un montant d’impôt.' },
        { text: 'ordonnance', why: 'Une ordonnance est un texte décidé sans consulter le peuple.' },
      ],
      indice: 'Le mot commence par la lettre P.',
      etapes: ['Pense à une question posée à tous les électeurs.', 'Cherche le terme d’histoire pour ce vote.'],
    },
  ],
  docs: [
    {
      title: 'Le registre d’un maire en 1840',
      lines: [
        'Texte imaginé : un maire décrit son village.',
        'Seuls le notaire et deux gros propriétaires voteront pour le député.',
        'Le menuisier paie trop peu d’impôt : il ne votera pas.',
      ],
      qs: [
        {
          ...P.censitaire,
          q: 'Écris le nom du suffrage décrit dans ce village.',
          accepted: avec(['le ', 'un '], 'suffrage censitaire', 'censitaire', 'vote censitaire'),
          traps: [
            { text: 'suffrage universel', why: 'Avec lui, le menuisier voterait.' },
            { text: 'plébiscite', why: 'Il s’agit ici d’élire un député.' },
          ],
          indice: 'Observe ce qui empêche le menuisier de voter.',
          etapes: ['Relis la ligne 3 : tout dépend de l’impôt.', 'Nomme le suffrage lié à cet impôt.'],
        },
        {
          ...P.cens,
          q: 'Écris le nom du montant d’impôt que le menuisier n’atteint pas.',
          accepted: avec(['le ', 'un '], 'cens', 'cens électoral'),
          traps: [
            { text: 'salaire', why: 'Le salaire est une paie, pas un impôt.' },
            { text: 'dîme', why: 'La dîme est versée à l’Église.' },
          ],
          indice: 'Ce mot court commence par la lettre C.',
          etapes: ['Relis la ligne 3 : un seuil bloque le menuisier.', 'Donne le nom historique de ce seuil.'],
        },
      ],
    },
    {
      title: 'La lettre d’un ouvrier',
      lines: [
        'Lettre imaginée d’un ouvrier français de 30 ans, en mai 1848.',
        'En avril, j’ai voté pour la première fois, avec les hommes de ma rue.',
        'Ma sœur n’a pas ce droit.',
      ],
      qs: [
        {
          ...P.masculin,
          q: 'Complète : ce suffrage « universel » est en réalité seulement… Écris l’adjectif.',
          accepted: ['masculin'],
          traps: [
            { text: 'censitaire', why: 'L’ouvrier vote sans condition d’impôt.' },
            { text: 'universel', why: 'Ce mot est déjà dans la question : sa sœur reste exclue.' },
          ],
          indice: 'Compare le frère et la sœur.',
          etapes: [
            'Relis la ligne 3 : qui reste sans droit de vote ?',
            'Cherche l’adjectif qui désigne ce qui concerne les hommes.',
          ],
        },
        {
          ...P.conditions1848,
          q: 'Écris l’âge minimal que cet homme devait avoir pour voter.',
          accepted: avec([], '21', '21 ans', 'vingt et un', 'vingt et un ans', 'vingt-et-un', 'vingt-et-un ans'),
          traps: [
            { text: '25', why: '25 ans était l’âge fixé en 1831.' },
            { text: '30', why: '30 ans est l’âge de cet ouvrier, pas le minimum.' },
          ],
          indice: 'Pense au décret de 1848.',
          etapes: ['Écarte l’âge donné à la ligne 1.', 'Retrouve l’âge exigé de tous les électeurs en 1848.'],
        },
      ],
    },
    {
      title: 'Une élection en 1857',
      lines: [
        'Récit imaginé d’un électeur en 1857.',
        'L’affiche du préfet désigne le candidat que le gouvernement soutient.',
        'Son adversaire a bien du mal à se faire entendre.',
      ],
      qs: [
        {
          ...P.candidats,
          q: 'Comment appelle-t-on ce candidat du pouvoir ? Complète : « candidat… ».',
          accepted: ['officiel', 'officiels', 'gouvernemental'],
          traps: [
            { text: 'libre', why: 'Ce candidat est justement appuyé par le pouvoir.' },
            { text: 'censitaire', why: 'L’affiche ne parle pas d’impôt.' },
          ],
          indice: 'Pense à ce qui vient du gouvernement lui-même.',
          etapes: [
            'Relis la ligne 2 : le pouvoir choisit son favori.',
            'Cherche l’adjectif qui veut dire « reconnu par le pouvoir ».',
          ],
        },
        {
          ...P.empire1852,
          q: 'Écris le titre que porte alors le chef de l’État.',
          accepted: ['empereur', 'l’empereur', 'Empereur', 'Napoléon III', 'l’empereur Napoléon III'],
          traps: [
            { text: 'président', why: 'Louis-Napoléon est président avant 1852.' },
            { text: 'roi', why: 'Le dernier roi a abdiqué en 1848.' },
          ],
          indice: 'Regarde la date du récit.',
          etapes: ['Relis la ligne 1 : 1857 est après 1852.', 'Rappelle-toi quel régime est proclamé en 1852.'],
        },
      ],
    },
  ],
};

// ——— Notion 2 : la Troisième République ———

const FRISE_REPUBLIQUE: readonly Repere[] = [
  { ...P.septembre1870, label: 'La République est proclamée', date: '1870' },
  { ...P.crise1877, label: 'Mac-Mahon s’oppose aux républicains', date: '1877' },
  { ...P.maires, label: 'Les conseils municipaux élisent leur maire', date: '1884' },
  { ...P.condamnation, label: 'Le capitaine Dreyfus est condamné', date: '1894' },
  { ...P.separation, label: 'La loi sépare les Églises et l’État', date: '1905' },
];

const republique: NotionFrance = {
  id: 'h4-troisieme-republique',
  title: 'La Troisième République',
  memo: [
    'La Troisième République, proclamée en 1870, doit s’imposer face à des opposants.',
    'L’école, la mairie et la caserne diffusent une culture républicaine.',
    'L’affaire Dreyfus la secoue, puis la **Séparation des Églises et de l’État** avance la **laïcité**.',
  ],
  sens: {
    type: 'histoire',
    text: 'La Marseillaise devient l’hymne national en 1879.',
    source: P.marseillaise.source,
    citation: P.marseillaise.quote,
  },
  frise: FRISE_REPUBLIQUE,
  faits: [
    {
      ...P.septembre1870,
      q: 'Quand la République est-elle proclamée, après la défaite de Sedan ?',
      a: 'le 4 septembre 1870',
      wrong: [
        { label: 'le 2 décembre 1852', why: 'Ce jour-là, le Second Empire est proclamé.' },
        { label: 'le 9 décembre 1905', why: 'C’est la date de la loi de Séparation.' },
        { label: 'le 24 février 1848', why: 'Ce jour-là, Louis-Philippe abdique.' },
      ],
      gap: ['La République est proclamée le 4 septembre ', ', deux jours après Sedan.', ['1870']],
      indice: 'Pense à la fin du Second Empire.',
      etapes: [
        'Repère l’événement : la défaite de Sedan, qui fait tomber l’Empire.',
        'Retiens que la République naît deux jours après cette défaite.',
      ],
    },
    {
      ...P.commune,
      q: 'Quelle révolte secoue Paris de mars à mai 1871 ?',
      a: 'la Commune de Paris',
      wrong: [
        { label: 'les Trois Glorieuses', why: 'Elles ont lieu en juillet 1830.' },
        { label: 'les journées de juin', why: 'Elles datent de 1848.' },
        { label: 'l’affaire Dreyfus', why: 'Cette affaire commence en 1894.' },
      ],
      gap: ['De mars à mai 1871, Paris connaît l’insurrection de la ', ' de Paris.', ['Commune']],
      indice: 'Son nom désigne aussi une ville et son territoire.',
      etapes: [
        'Repère le lieu et le moment : Paris, au printemps 1871.',
        'Retiens que le gouvernement de Thiers réprime ce mouvement.',
      ],
    },
    {
      ...P.lois1875,
      q: 'Quels textes de 1875 affirment la Troisième République ?',
      a: 'les trois lois constitutionnelles',
      wrong: [
        { label: 'le Code civil', why: 'Le Code civil date de 1804.' },
        { label: 'les lois Ferry', why: 'Elles concernent l’école, en 1881 et 1882.' },
        { label: 'la loi de Séparation', why: 'Elle date de 1905.' },
      ],
      gap: ['En 1875, la République s’affirme grâce à trois lois ', '.', ['constitutionnelles']],
      indice: 'Ces lois organisent les pouvoirs.',
      etapes: [
        'Pense à des lois qui fixent les règles du régime.',
        'Trouve l’adjectif de la même famille que « Constitution ».',
      ],
    },
    {
      ...P.crise1877,
      q: 'En 1877, à qui le président Mac-Mahon s’oppose-t-il ?',
      a: 'à la majorité républicaine de la Chambre',
      wrong: [
        { label: 'à la Commune de Paris', why: 'La Commune est réprimée en 1871.' },
        { label: 'à Louis-Philippe', why: 'Louis-Philippe a quitté le pouvoir en 1848.' },
        { label: 'à Émile Zola', why: 'Zola intervient en 1898, dans l’affaire Dreyfus.' },
      ],
      gap: ['En 1877, Mac-Mahon s’oppose à la majorité ', ' de la Chambre.', ['républicaine', 'republicaine']],
      indice: 'Pense au camp qui défend le régime sans roi.',
      etapes: [
        'Repère les deux adversaires : le président et la Chambre des députés.',
        'Cherche quel camp domine cette Chambre.',
      ],
    },
    {
      ...P.marseillaise,
      q: 'Quel chant devient l’hymne national en 1879 ?',
      a: 'la Marseillaise',
      wrong: [
        { label: 'le Chant du départ', why: 'Ce n’est pas le chant choisi en 1879 : pense au nom d’une ville.' },
        { label: 'la Carmagnole', why: 'Ce n’est pas le chant choisi en 1879 : pense au nom d’une ville.' },
        { label: 'L’Internationale', why: 'Ce n’est pas le chant choisi en 1879 : pense au nom d’une ville.' },
      ],
      gap: ['En 1879, la ', ' devient l’hymne national.', ['Marseillaise']],
      indice: 'Son nom rappelle une grande ville du sud.',
      etapes: [
        'Pense à un chant capable de rassembler tout un pays.',
        'Retiens que la République choisit des symboles pour unir la nation.',
      ],
    },
    {
      ...P.ecole,
      q: 'Que prévoient les lois de Jules Ferry de 1881 et 1882 ?',
      a: 'l’école gratuite, obligatoire et laïque',
      wrong: [
        {
          label: 'une école réservée aux garçons',
          why: 'L’obligation scolaire concerne les enfants des deux sexes.',
        },
        { label: 'une école payante et religieuse', why: 'Les lois instaurent la gratuité et la laïcité.' },
        { label: 'la fermeture des écoles publiques', why: 'La République développe au contraire l’école.' },
      ],
      gap: ['Les lois Ferry rendent l’école gratuite, obligatoire et ', '.', ['laïque', 'laique']],
      indice: 'Le mot concerne la place de la religion.',
      etapes: [
        'Cherche trois principes : le prix, la présence et la religion.',
        'Retiens que la gratuité vient en 1881, les deux autres en 1882.',
      ],
    },
    {
      ...P.maires,
      q: 'Depuis la loi de 1884, qui élit le maire ?',
      a: 'le conseil municipal',
      wrong: [
        { label: 'le préfet', why: 'La loi confie ce choix à des élus de la commune.' },
        { label: 'le président de la République', why: 'Le président ne choisit pas les maires.' },
        { label: 'les sénateurs', why: 'Les sénateurs siègent au Parlement.' },
      ],
      gap: ['Depuis 1884, les conseils ', ' élisent leur maire.', ['municipaux']],
      indice: 'Ces conseils siègent à la mairie.',
      etapes: ['Pense aux élus qui gèrent une commune.', 'Cherche l’adjectif de la même famille que « municipalité ».'],
    },
    {
      ...P.conscription,
      q: 'Quelle mesure la loi de 1889 concerne-t-elle ?',
      a: 'la conscription obligatoire',
      wrong: [
        { label: 'la liberté de la presse', why: 'Cette loi date de 1881.' },
        { label: 'l’autorisation des syndicats', why: 'Elle date de 1884.' },
        { label: 'la liberté d’association', why: 'Elle date de 1901.' },
      ],
      gap: ['Le recrutement obligatoire des jeunes hommes dans l’armée s’appelle la ', '.', ['conscription']],
      indice: 'La mesure concerne la caserne.',
      etapes: [
        'Imagine un jeune homme appelé à faire son service militaire.',
        'Retiens que la caserne diffuse aussi les valeurs de la République.',
      ],
    },
    {
      ...P.injustement,
      q: 'De quoi le capitaine Alfred Dreyfus est-il injustement accusé ?',
      a: 'de trahison',
      wrong: [
        { label: 'de vol', why: 'L’accusation est plus grave et touche à la nation.' },
        { label: 'd’avoir publié un journal', why: 'C’est Zola qui publie un article, pour le défendre.' },
        { label: 'de fraude électorale', why: 'L’affaire ne porte pas sur le vote.' },
      ],
      gap: ['Dreyfus, officier, est injustement accusé de ', '.', ['trahison', 'haute trahison']],
      indice: 'On l’accuse d’avoir agi contre son propre pays.',
      etapes: ['Imagine un officier accusé d’avoir agi contre son pays.', 'Retiens que cette accusation est fausse.'],
    },
    {
      ...P.jaccuse,
      q: 'Qui défend Dreyfus en publiant « J’accuse…! » en 1898 ?',
      a: 'Émile Zola',
      wrong: [
        { label: 'Jules Ferry', why: 'Jules Ferry est connu pour ses lois scolaires.' },
        { label: 'Adolphe Thiers', why: 'Thiers réprime la Commune en 1871.' },
        { label: 'Mac-Mahon', why: 'Mac-Mahon est le président de la crise de 1877.' },
      ],
      gap: ['« J’accuse…! » est publié dans L’Aurore par Émile ', ' en 1898.', ['Zola']],
      indice: 'C’est un écrivain célèbre.',
      etapes: [
        'Cherche un auteur de romans, pas un homme du gouvernement.',
        'Retiens que son article crée un scandale dans tout le pays.',
      ],
    },
    {
      ...P.separation,
      q: 'Que dit la loi de 1905 au sujet des cultes ?',
      a: 'la République ne salarie aucun culte',
      wrong: [
        {
          label: 'la République choisit une religion d’État',
          why: 'La loi sépare au contraire les Églises et l’État.',
        },
        { label: 'toute religion est interdite', why: 'La loi assure la liberté de conscience.' },
        { label: 'l’État paie les prêtres', why: 'La loi dit que la République ne salarie aucun culte.' },
      ],
      gap: ['La loi de 1905 sépare les Églises et l’', '.', ['État', 'Etat']],
      indice: 'La loi concerne la religion et le pouvoir politique.',
      etapes: [
        'Repère les deux côtés séparés : les religions et le pouvoir public.',
        'Retiens que chacun reste libre de croire ou non.',
      ],
    },
  ],
  paires3: [
    ['Commune de Paris', 'insurrection de 1871'],
    ['Affaire Dreyfus', 'erreur judiciaire'],
    ['Loi de 1905', 'Églises et État séparés'],
  ],
  paires5: [
    ['1879', 'la Marseillaise, hymne national'],
    ['1880', 'le 14 juillet, fête nationale'],
    ['1881', 'liberté de la presse'],
    ['1884', 'syndicats autorisés'],
    ['1901', 'liberté d’association'],
  ],
  ordre: {
    reperes: FRISE_REPUBLIQUE.map((r) => r.label),
    reponse: '1870, 1877, 1884, 1894, puis 1905',
    indice: 'Commence par la naissance de la République.',
    etapes: [
      'Place d’abord la proclamation, puis la crise avec Mac-Mahon.',
      'Mets ensuite les maires, la condamnation de Dreyfus et la Séparation.',
    ],
  },
  libres: [
    {
      ...P.jaccuse,
      q: 'Écris le nom de l’écrivain qui défend Dreyfus dans le journal L’Aurore.',
      accepted: ['Zola', 'Émile Zola', 'Emile Zola'],
      traps: [
        { text: 'Dreyfus', why: 'Dreyfus est le capitaine accusé, pas l’auteur de l’article.' },
        { text: 'Jules Ferry', why: 'Jules Ferry est connu pour ses lois sur l’école.' },
      ],
      indice: 'Son article commence par « J’accuse ».',
      etapes: ['Pense à un romancier de la fin du siècle.', 'Retrouve le nom de l’auteur de cet article de 1898.'],
    },
    {
      ...P.separation,
      q: 'Écris l’année de la loi de Séparation des Églises et de l’État.',
      accepted: an('1905'),
      traps: [
        { text: '1882', why: '1882 est l’année de l’école obligatoire et laïque.' },
        { text: '1901', why: '1901 est l’année de la liberté d’association.' },
      ],
      indice: 'Elle date du début du XXe siècle.',
      etapes: [
        'Place cette loi après l’affaire Dreyfus commencée en 1894.',
        'Choisis l’année placée juste avant la réhabilitation de Dreyfus.',
      ],
    },
    {
      ...P.commune,
      q: 'Écris le nom de l’insurrection parisienne réprimée au printemps 1871.',
      accepted: avec(['la '], 'Commune', 'Commune de Paris'),
      traps: [
        { text: 'Trois Glorieuses', why: 'Elles datent de juillet 1830.' },
        { text: 'journées de juin', why: 'Elles datent de 1848.' },
      ],
      indice: 'Le nom commence par la lettre C.',
      etapes: ['Pense à Paris, quelques mois après la défaite de Sedan.', 'Retrouve le nom que prend ce mouvement.'],
    },
    {
      ...P.laicite,
      q: 'Écris le nom du principe de neutralité de l’État envers les religions.',
      accepted: avec(['la '], 'laïcité', 'laicite'),
      traps: [
        { text: 'conscription', why: 'La conscription concerne l’armée.' },
        { text: 'plébiscite', why: 'Le plébiscite est une consultation du peuple.' },
      ],
      indice: 'L’adjectif de ce principe qualifie l’école de Jules Ferry.',
      etapes: ['Pense à l’école qui n’enseigne aucune religion.', 'Transforme cet adjectif en nom.'],
    },
  ],
  docs: [
    {
      title: 'Le journal d’une institutrice',
      lines: [
        'Texte imaginé, daté de 1883.',
        'Les familles ne paient plus, et les enfants doivent suivre une instruction.',
        'Ma classe publique n’enseigne aucune religion.',
      ],
      qs: [
        {
          ...P.ecole,
          q: 'La ligne 3 correspond à un principe des lois Ferry. Écris l’adjectif.',
          accepted: ['laïque', 'laique'],
          traps: [
            { text: 'gratuite', why: 'La gratuité apparaît à la ligne 2.' },
            { text: 'obligatoire', why: 'L’obligation apparaît à la ligne 2.' },
          ],
          indice: 'La ligne 3 parle de religion.',
          etapes: ['Relis la ligne 3 : la classe reste neutre.', 'Cherche l’adjectif choisi par les lois Ferry.'],
        },
        {
          ...P.ecole,
          q: 'Écris le nom de l’homme politique dont les lois organisent cette école.',
          accepted: ['Ferry', 'Jules Ferry'],
          traps: [
            { text: 'Zola', why: 'Zola est l’écrivain qui défend Dreyfus.' },
            { text: 'Guizot', why: 'Guizot est un ministre de la monarchie de Juillet.' },
          ],
          indice: 'Ses lois datent de 1881 et 1882.',
          etapes: ['Repère la date du texte, à la ligne 1.', 'Pense à celui qui a donné son nom à ces lois.'],
        },
      ],
    },
    {
      title: 'Une famille divisée',
      lines: [
        'Récit imaginé de 1898.',
        'À table, mon oncle assure que le capitaine est coupable.',
        'Ma tante soutient l’écrivain qui vient de publier un article.',
      ],
      qs: [
        {
          ...P.dreyfus,
          q: 'Écris le nom du capitaine dont cette famille parle.',
          accepted: ['Dreyfus', 'Alfred Dreyfus', 'le capitaine Dreyfus', 'capitaine Dreyfus'],
          traps: [
            { text: 'Zola', why: 'Zola est l’écrivain, pas le capitaine.' },
            { text: 'Mac-Mahon', why: 'Mac-Mahon est le président de la crise de 1877.' },
          ],
          indice: 'Une célèbre affaire porte son nom.',
          etapes: ['Repère la date du récit et le grade de l’accusé.', 'Pense à l’affaire qui divise alors la France.'],
        },
        {
          ...P.jaccuse,
          q: 'Écris le nom de l’écrivain que soutient la tante.',
          accepted: ['Zola', 'Émile Zola', 'Emile Zola'],
          traps: [
            { text: 'Dreyfus', why: 'Dreyfus est le capitaine accusé.' },
            { text: 'Jules Ferry', why: 'Jules Ferry n’est pas l’auteur de cet article.' },
          ],
          indice: 'Son article est paru dans L’Aurore.',
          etapes: ['Relis la ligne 3 : un écrivain prend position.', 'Cherche l’auteur de « J’accuse ».'],
        },
      ],
    },
    {
      title: 'Le débat à la mairie',
      lines: [
        'Résumé imaginé d’une discussion de décembre 1905.',
        'Chacun pourra croire ou ne pas croire librement.',
        'L’argent public ne paiera plus les ministres des cultes.',
      ],
      qs: [
        {
          ...P.conscience,
          q: 'La ligne 2 décrit une liberté. Écris le nom qui complète : « liberté de… ».',
          accepted: [
            'conscience',
            'la liberté de conscience',
            'liberté de conscience',
            'de conscience',
            'croyance',
            'culte',
            'de culte',
            'religion',
            'pensée',
          ],
          traps: [
            { text: 'la presse', why: 'La presse concerne les journaux.' },
            { text: 'association', why: 'La liberté d’association date de 1901.' },
          ],
          indice: 'Il s’agit de ce que chacun pense au fond de soi.',
          etapes: ['Relis la ligne 2 : chacun choisit sa croyance.', 'Retrouve le mot employé par la loi de 1905.'],
        },
        {
          ...P.separation,
          q: 'La loi de 1905 sépare les Églises et une institution. Écris son nom.',
          accepted: avec(['l’'], 'État', 'Etat'),
          traps: [
            { text: 'école', why: 'La loi de 1905 sépare les Églises du pouvoir public.' },
            { text: 'armée', why: 'La loi ne porte pas sur l’armée.' },
          ],
          indice: 'Elle représente le pouvoir public.',
          etapes: ['Relis la ligne 3 : qui gère l’argent public ?', 'Nomme en un mot le pouvoir public du pays.'],
        },
      ],
    },
  ],
};

// ——— Notion 3 : conditions féminines ———

const FRISE_FEMMES: readonly Repere[] = [
  { ...P.codeCivil, label: 'Le Code civil est publié', date: '1804' },
  { ...P.bacheliere, label: 'La première bachelière est diplômée', date: '1861' },
  { ...P.auclert, label: 'Hubertine Auclert lance La Citoyenne', date: '1881' },
  { ...P.avocates, label: 'Les femmes peuvent plaider comme avocates', date: '1900' },
  { ...P.salaire, label: 'Les femmes disposent librement de leur salaire', date: '1907' },
];

const femmes: NotionFrance = {
  id: 'h4-conditions-feminines',
  title: 'Conditions féminines dans une société en mutation',
  memo: [
    'Depuis le Code civil de 1804, la femme mariée subit une **incapacité juridique**.',
    'Exclues de la vie politique, les femmes travaillent pourtant en grand nombre.',
    'Des droits s’ajoutent peu à peu, et le **féminisme** réclame le droit de vote.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'En France, la première bachelière n’a été diplômée qu’en 1861.',
    source: P.bacheliere.source,
    citation: P.bacheliere.quote,
  },
  frise: FRISE_FEMMES,
  faits: [
    {
      ...P.codeCivil,
      q: 'Quel texte de 1804 consacre l’infériorité juridique de la femme mariée ?',
      a: 'le Code civil',
      wrong: [
        { label: 'la loi de 1905', why: 'La loi de 1905 sépare les Églises et l’État.' },
        { label: 'le décret de 1848', why: 'Ce décret porte sur le suffrage.' },
        { label: 'les lois Ferry', why: 'Elles organisent l’école.' },
      ],
      gap: ['En 1804, le ', ' civil place la femme dans une position d’infériorité.', ['Code', 'code']],
      indice: 'On l’appelle aussi du nom de Napoléon.',
      etapes: [
        'Repère la date : 1804, au temps de Napoléon.',
        'Cherche le recueil de lois qui règle la vie des familles.',
      ],
    },
    {
      ...P.autorite,
      q: 'D’après le Code civil, à l’autorité de qui la femme mariée est-elle soumise ?',
      a: 'de son mari',
      wrong: [
        { label: 'de son fils aîné', why: 'Le Code place la femme mariée sous l’autorité de l’époux.' },
        { label: 'du maire', why: 'La dépendance est d’abord familiale.' },
        { label: 'de personne', why: 'La femme mariée est juridiquement dépendante.' },
      ],
      gap: ['La femme mariée est soumise à l’autorité de son ', '.', ['mari', 'époux', 'epoux', 'conjoint']],
      indice: 'Pense à la personne qu’elle a épousée.',
      etapes: [
        'Imagine une femme mariée qui veut gérer ses affaires.',
        'Cherche dans le couple qui doit donner son accord.',
      ],
    },
    {
      ...P.exclues,
      q: 'Quelle est la situation politique des femmes au XIXe siècle ?',
      a: 'elles sont exclues de la vie politique',
      wrong: [
        { label: 'elles votent à toutes les élections', why: 'Le suffrage « universel » est masculin.' },
        { label: 'elles dirigent les communes', why: 'Elles ne sont pas élues aux élections politiques.' },
        { label: 'elles votent depuis 1848', why: 'En 1848, seuls les hommes obtiennent le vote.' },
      ],
      gap: [
        'Au XIXe siècle, les femmes restent ',
        ' de la vie politique.',
        ['exclues', 'écartées', 'ecartees', 'éloignées', 'absentes', 'privées'],
      ],
      indice: 'Le contraire serait « associées ».',
      etapes: [
        'Pense au jour d’une élection : qui entre dans le bureau de vote ?',
        'Retiens que les femmes restent à la porte.',
      ],
    },
    {
      ...P.actives,
      q: 'En 1866, quelle part de la population active les femmes forment-elles ?',
      a: 'un tiers',
      wrong: [
        { label: 'un dixième', why: 'La part est bien plus grande.' },
        { label: 'les neuf dixièmes', why: 'Cette part est bien trop grande.' },
        { label: 'la moitié', why: 'Les femmes sont nombreuses, mais moins que cela.' },
      ],
      gap: ['En 1866, environ une personne active sur ', ' est une femme.', ['trois', '3']],
      indice: 'Les femmes sont nombreuses, mais minoritaires.',
      etapes: [
        'Observe le chiffre officiel : 6,2 millions de femmes actives.',
        'Imagine un petit groupe d’actifs et compte les femmes.',
      ],
    },
    {
      ...P.textile,
      q: 'Dans quel secteur, où les femmes sont nombreuses, des grèves se produisent-elles ?',
      a: 'le textile',
      wrong: [
        { label: 'l’armée', why: 'L’armée n’est pas un secteur d’ouvrières.' },
        { label: 'les mines', why: 'Le travail féminin ne domine pas dans les mines.' },
        { label: 'la métallurgie', why: 'Le travail féminin ne domine pas dans le travail des métaux.' },
      ],
      gap: ['Des grèves touchent l’industrie des tissus, appelée le ', '.', ['textile']],
      indice: 'Pense aux filatures.',
      etapes: ['Imagine un atelier où l’on file et tisse.', 'Cherche le nom de ce secteur.'],
    },
    {
      ...P.salaire,
      q: 'Quel droit les femmes obtiennent-elles en 1907 ?',
      a: 'la libre disposition de leur salaire',
      wrong: [
        { label: 'le droit de vote aux législatives', why: 'Ce droit n’est pas obtenu en 1907.' },
        { label: 'l’égalité complète avec les hommes', why: 'Des inégalités demeurent.' },
        { label: 'le droit de plaider', why: 'Ce droit date de 1900.' },
      ],
      gap: [
        'En 1907, les femmes peuvent gérer librement l’argent gagné par leur travail, leur ',
        '.',
        ['salaire', 'paie', 'paye'],
      ],
      indice: 'Il s’agit de l’argent de leur travail.',
      etapes: ['Imagine une ouvrière le jour de la paie.', 'Demande-toi ce qu’elle peut désormais gérer elle-même.'],
    },
    {
      ...P.prudhommes,
      q: 'En 1907, à quel tribunal les femmes deviennent-elles électrices et éligibles ?',
      a: 'le conseil de prud’hommes',
      wrong: [
        { label: 'la cour d’assises', why: 'La mesure de 1907 concerne les conflits du travail.' },
        { label: 'la Chambre des députés', why: 'La Chambre n’est pas un tribunal, et les hommes l’élisent.' },
        { label: 'le Sénat', why: 'Le Sénat n’est pas un tribunal du travail.' },
      ],
      gap: ['En 1907, les femmes votent aux tribunaux des ', '.', ['prud’hommes', "prud'hommes", 'prudhommes']],
      indice: 'Ce tribunal règle les conflits du travail.',
      etapes: ['Imagine un désaccord entre une ouvrière et son patron.', 'Cherche le tribunal qui le juge.'],
    },
    {
      ...P.bacheliere,
      q: 'En quelle année la première bachelière est-elle diplômée ?',
      a: '1861',
      wrong: [
        { label: '1804', why: '1804 est l’année du Code civil.' },
        { label: '1907', why: '1907 est l’année du droit au salaire.' },
        { label: '1881', why: '1881 est l’année de La Citoyenne.' },
      ],
      gap: ['La première bachelière est diplômée en ', '.', ['1861']],
      indice: 'C’est avant les lois Ferry.',
      etapes: ['Place cet événement au milieu du siècle.', 'Compare : c’est vingt ans avant le journal La Citoyenne.'],
    },
    {
      ...P.avocates,
      q: 'En 1900, quel métier de la justice s’ouvre aux femmes, avec le droit de plaider ?',
      a: 'celui d’avocate',
      wrong: [
        { label: 'celui de députée', why: 'Les femmes restent exclues de la vie politique.' },
        { label: 'celui de préfète', why: 'Un préfet représente le gouvernement.' },
        { label: 'celui d’officier', why: 'Un officier sert dans l’armée.' },
      ],
      gap: ['En 1900, les femmes ont le droit de plaider comme ', '.', ['avocates', 'avocate', 'avocats']],
      indice: 'Ce métier consiste à défendre quelqu’un.',
      etapes: [
        'Imagine un procès : une personne parle pour défendre l’accusé.',
        'Donne le nom de ce métier au féminin.',
      ],
    },
    {
      ...P.vote,
      q: 'Quelle revendication, présente dès 1848, reste sans résultat au XIXe siècle ?',
      a: 'le droit de vote',
      wrong: [
        { label: 'le droit de travailler', why: 'Les femmes travaillent déjà en grand nombre.' },
        { label: 'le droit de passer le baccalauréat', why: 'La première bachelière date de 1861.' },
        { label: 'le droit de plaider', why: 'Les femmes l’obtiennent en 1900.' },
      ],
      gap: [
        'Dès 1848, des femmes veulent choisir les députés : elles réclament le droit de ',
        ', sans l’obtenir.',
        ['vote', 'voter', 'suffrage'],
      ],
      indice: 'C’est un droit politique.',
      etapes: ['Pense à ce que les hommes obtiennent en 1848.', 'Retiens que les femmes demandent la même chose.'],
    },
    {
      ...P.fronde,
      q: 'Quel journal quotidien Marguerite Durand fonde-t-elle en 1897 ?',
      a: 'La Fronde',
      wrong: [
        { label: 'L’Aurore', why: 'L’Aurore publie « J’accuse…! » en 1898.' },
        { label: 'La voix des femmes', why: 'Ce journal est lié à Eugénie Niboyet, en 1848.' },
        { label: 'La Citoyenne', why: 'Hubertine Auclert lance ce journal en 1881.' },
      ],
      gap: ['En 1897, Marguerite Durand fonde le quotidien La ', '.', ['Fronde']],
      indice: 'Ce n’est ni le journal d’Auclert ni celui de Niboyet.',
      etapes: ['Écarte les journaux d’Auclert et de Niboyet.', 'Garde le titre qui n’appartient à aucune des deux.'],
    },
    {
      ...P.niboyet,
      q: 'Quel journal Eugénie Niboyet crée-t-elle en 1848 ?',
      a: 'La voix des femmes',
      wrong: [
        { label: 'L’Aurore', why: 'L’Aurore publie « J’accuse…! » en 1898.' },
        { label: 'La Fronde', why: 'Marguerite Durand fonde La Fronde en 1897.' },
        { label: 'La Citoyenne', why: 'Hubertine Auclert lance La Citoyenne en 1881.' },
      ],
      gap: ['En 1848, Eugénie Niboyet crée « La voix des ', ' ».', ['femmes']],
      indice: 'Le titre dit à qui le journal donne la parole.',
      etapes: [
        'Pense au but du journal : faire entendre des exclues.',
        'Termine le titre avec le nom de ces personnes.',
      ],
    },
    {
      ...P.ufsf,
      q: 'Quelle association créée en 1909 porte la cause du suffrage féminin ?',
      a: 'l’Union française pour le suffrage des femmes',
      wrong: [
        { label: 'la Commune de Paris', why: 'La Commune est une insurrection de 1871.' },
        { label: 'le conseil de prud’hommes', why: 'Ce tribunal juge les conflits du travail.' },
        { label: 'le Sénat', why: 'Le Sénat est une assemblée.' },
      ],
      gap: ['En 1909 naît l’Union française pour le ', ' (le mot savant pour « vote ») des femmes.', ['suffrage']],
      indice: 'Ce mot désigne le fait de voter.',
      etapes: ['Pense au mot employé dans l’expression de 1848.', 'Cherche le terme savant pour le vote.'],
    },
    {
      ...P.ouvrieres,
      q: 'Au XIXe siècle, quelle part des ouvriers les femmes représentent-elles en France ?',
      a: 'le tiers',
      wrong: [
        { label: 'un centième', why: 'La part est bien plus importante.' },
        { label: 'la totalité', why: 'Il y a aussi des hommes dans les usines.' },
        { label: 'les trois quarts', why: 'Les femmes ne sont pas majoritaires.' },
      ],
      gap: ['En France, au XIXe siècle, environ un ouvrier sur ', ' est une femme.', ['trois', '3']],
      indice: 'Les femmes sont nombreuses, mais minoritaires.',
      etapes: ['Imagine un atelier français de cette époque.', 'Compte les femmes dans un groupe d’ouvriers.'],
    },
    {
      ...P.bourgeoises,
      q: 'Que font certaines femmes aisées pour les femmes qui travaillent ?',
      a: 'elles agissent dans des associations',
      wrong: [
        { label: 'elles siègent à la Chambre', why: 'Les femmes sont exclues de la vie politique.' },
        { label: 'elles votent à leur place', why: 'Aucune femme ne vote aux élections politiques.' },
        { label: 'elles leur interdisent de s’instruire', why: 'Ces femmes veulent au contraire améliorer leur sort.' },
      ],
      gap: [
        'Des femmes aisées fondent des ',
        ' pour aider les femmes qui travaillent.',
        ['associations', 'association'],
      ],
      indice: 'Il s’agit de groupes organisés.',
      etapes: ['Imagine des femmes qui se réunissent pour agir ensemble.', 'Cherche le nom de ces groupes.'],
    },
  ],
  paires3: [
    ['Code civil', 'femme mariée sous autorité'],
    ['Loi de 1907', 'salaire librement géré'],
    ['Féminisme', 'lutte pour les droits'],
  ],
  paires5: [
    ['Eugénie Niboyet', 'La voix des femmes'],
    ['Hubertine Auclert', 'La Citoyenne'],
    ['Marguerite Durand', 'La Fronde'],
    ['1861', 'première bachelière'],
    ['1909', 'congé de maternité'],
  ],
  ordre: {
    reperes: FRISE_FEMMES.map((r) => r.label),
    reponse: '1804, 1861, 1881, 1900, puis 1907',
    indice: 'Commence par le texte voulu sous Napoléon.',
    etapes: [
      'Place d’abord le Code civil, puis la première bachelière.',
      'Mets ensuite La Citoyenne, les avocates et le salaire.',
    ],
  },
  libres: [
    {
      ...P.codeCivil,
      q: 'Écris le nom du texte de 1804 qui place la femme mariée en situation d’infériorité.',
      accepted: avec(['le '], 'Code civil', 'Code civil de 1804', 'code napoléonien', 'code Napoléon'),
      traps: [
        { text: 'Constitution', why: 'Une Constitution organise les pouvoirs.' },
        { text: 'loi de 1905', why: 'Cette loi concerne les cultes.' },
      ],
      indice: 'Il date du temps de Napoléon.',
      etapes: ['Pense au grand recueil de lois sur les familles.', 'Retrouve son nom en deux mots.'],
    },
    {
      ...P.auclert,
      q: 'Écris le nom de la militante qui lance La Citoyenne en 1881.',
      accepted: ['Hubertine Auclert', 'Auclert'],
      traps: [
        { text: 'Marguerite Durand', why: 'Elle fonde La Fronde en 1897.' },
        { text: 'Eugénie Niboyet', why: 'Elle crée La voix des femmes en 1848.' },
      ],
      indice: 'Son prénom commence par la lettre H.',
      etapes: ['Écarte les fondatrices des deux autres journaux.', 'Retrouve la militante du droit de vote.'],
    },
    {
      ...P.feminisme,
      q: 'Écris le nom du mouvement qui réclame des droits pour les femmes.',
      accepted: avec(['le '], 'féminisme', 'feminisme'),
      traps: [
        { text: 'socialisme', why: 'Le socialisme critique d’abord le capitalisme.' },
        { text: 'laïcité', why: 'La laïcité concerne les religions et l’État.' },
      ],
      indice: 'Le mot finit par « -isme ».',
      etapes: [
        'Pense aux journaux et aux associations de femmes.',
        'Trouve un nom de la même famille que « féminin ».',
      ],
    },
    {
      ...P.salaire,
      q: 'Écris l’année où les femmes obtiennent la libre disposition de leur salaire.',
      accepted: an('1907'),
      traps: [
        { text: '1804', why: '1804 est l’année du Code civil.' },
        { text: '1909', why: '1909 est l’année du congé de maternité.' },
      ],
      indice: 'C’est au début du XXe siècle.',
      etapes: ['Place cette loi après le droit de plaider, en 1900.', 'Choisis l’année du vote aux prud’hommes.'],
    },
  ],
  docs: [
    {
      title: 'Le récit d’une commerçante',
      lines: [
        'Récit imaginé de 1866.',
        'Je tiens la boutique du matin au soir.',
        'Mariée, je dois obtenir l’accord de mon époux pour gérer mes affaires.',
      ],
      qs: [
        {
          ...P.codeCivil,
          q: 'Écris le nom du texte de 1804 qui explique la ligne 3.',
          accepted: avec(['le '], 'Code civil', 'Code civil de 1804', 'code napoléonien', 'code Napoléon'),
          traps: [
            { text: 'Constitution', why: 'Une Constitution organise les pouvoirs.' },
            { text: 'loi de 1907', why: 'Cette loi vient après le récit.' },
          ],
          indice: 'Il date du temps de Napoléon.',
          etapes: ['Relis la ligne 3 : l’épouse dépend de son mari.', 'Nomme le recueil de lois qui l’impose.'],
        },
        {
          ...P.codeCivil,
          q: 'Complète : la ligne 3 montre son « incapacité… ». Écris l’adjectif.',
          accepted: ['juridique', 'civile', 'légale', 'legale'],
          traps: [
            { text: 'politique', why: 'La ligne 3 parle de ses affaires, pas du vote.' },
            { text: 'physique', why: 'Il ne s’agit pas de sa santé, mais de ses droits.' },
          ],
          indice: 'L’adjectif concerne le droit et les lois.',
          etapes: [
            'Relis la ligne 3 : elle ne peut pas décider seule.',
            'Cherche l’adjectif qui veut dire « en droit ».',
          ],
        },
      ],
    },
    {
      title: 'Un jour d’élection',
      lines: [
        'Récit imaginé de 1885.',
        'Les hommes de la rue votent ; nous restons sur le trottoir.',
        'Une amie me tend le journal lancé par Hubertine Auclert.',
      ],
      qs: [
        {
          ...P.auclert,
          q: 'Écris le titre du journal de la ligne 3.',
          accepted: ['La Citoyenne', 'Citoyenne'],
          traps: [
            { text: 'La Fronde', why: 'La Fronde naît en 1897, après ce récit.' },
            { text: 'La voix des femmes', why: 'Ce journal date de 1848 et d’Eugénie Niboyet.' },
          ],
          indice: 'Le titre désigne une femme membre de la nation.',
          etapes: [
            'Relis la ligne 3 : repère qui a lancé ce journal.',
            'Rappelle-toi le journal d’Auclert, créé en 1881.',
          ],
        },
        {
          ...P.feminisme,
          q: 'Écris le nom du mouvement auquel ce journal appartient.',
          accepted: avec(['le '], 'féminisme', 'feminisme'),
          traps: [
            { text: 'socialisme', why: 'Le journal défend ici les droits des femmes.' },
            { text: 'syndicalisme', why: 'Le syndicalisme défend les travailleurs.' },
          ],
          indice: 'Le mot finit par « -isme ».',
          etapes: ['Relis la ligne 2 : des femmes sont exclues.', 'Nomme le mouvement qui réclame leurs droits.'],
        },
      ],
    },
    {
      title: 'La filature',
      lines: [
        'Récit imaginé de 1908.',
        'Dans notre filature, les ouvrières ont toutes cessé le travail.',
        'Nous réclamons une meilleure paie, que nous gérerons nous-mêmes.',
      ],
      qs: [
        {
          ...P.greves,
          q: 'Écris le nom de l’action décrite à la ligne 2.',
          accepted: [
            ...avec(['la ', 'une '], 'grève', 'greve', 'cessation du travail'),
            ...avec(['le ', 'un '], 'débrayage', 'arrêt de travail'),
            'l’arrêt de travail',
          ],
          traps: [
            { text: 'émeute', why: 'Les ouvrières arrêtent le travail, sans violence décrite.' },
            { text: 'élection', why: 'Il n’y a aucun vote dans ce récit.' },
          ],
          indice: 'Le travail s’arrête pour obtenir quelque chose.',
          etapes: ['Relis la ligne 2 : les machines restent sans ouvrières.', 'Donne le nom de cet arrêt collectif.'],
        },
        {
          ...P.salaire,
          q: 'La ligne 3 évoque un droit. Écris l’année où les femmes l’ont obtenu.',
          accepted: an('1907'),
          traps: [
            { text: '1908', why: '1908 est la date du récit : le droit existe déjà.' },
            { text: '1900', why: '1900 est l’année du droit de plaider.' },
          ],
          indice: 'La loi précède de peu le récit.',
          etapes: [
            'Relis la ligne 3 : elles gèrent leur paie.',
            'Rappelle-toi la loi du début du XXe siècle sur ce droit.',
          ],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionFrance[] = [vote, republique, femmes];

export const SKILLS: readonly Skill[] = NOTIONS.map((n) => {
  const skill = notionGuidee(n, SOURCE_PROGRAMME, CREDIT, { source: PROGRAMME, version: 2 });
  const reperes = n.frise.flatMap((r) => (r.source ? [r.source] : []));
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...reperes, SOURCE_RESSOURCE])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
