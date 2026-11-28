import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import { PREUVES as P } from './republique-repensee-sources.ts';

/**
 * 3e, « Une République repensée » (lot hi-3e-04) : thème 3 du programme du cycle 4. Chaque fait cite sa source et la
 * citation exacte (`republique-repensee-sources.ts`) ; les textes à lire du niveau 5 sont écrits pour l’exercice.
 * Explications guidées : deux bulles qui disent quoi faire, puis la réponse.
 */
export const SOURCE = 'cycle4-2020';

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de troisième';
const CREDIT = 'Texte écrit pour l’exercice, d’après les sources de la leçon.';

const w = (label: string, why: string) => ({ label, why });
const t = (text: string, why: string) => ({ text, why });

/** Écritures acceptées d'un mot, avec ou sans article. */
const avec = (articles: readonly string[], ...mots: string[]) => [
  ...mots,
  ...articles.flatMap((a) => mots.map((m) => a + m)),
];

/** Une année seule ou précédée de « en ». */
const annee = (a: string) => [a, `en ${a}`, `l’an ${a}`, `l’année ${a}`];

const GPRF = [
  ...avec(['le '], 'GPRF', 'G.P.R.F.', 'G.P.R.F', 'Gouvernement provisoire de la République française'),
  ...avec(['le '], 'Gouvernement provisoire'),
  ...avec(['le '], 'Gouvernement provisoire de la Republique francaise'),
];
const CNR = [
  ...avec(['le '], 'CNR', 'C.N.R.', 'C.N.R', 'Conseil national de la Résistance', 'Conseil national de la Resistance'),
];
const SECU = [...avec(['la '], 'Sécurité sociale', 'sécurité sociale', 'securite sociale', 'Sécu'), 'secu', 'la secu'];
const QUATRIEME = [
  ...avec(['la '], 'IVe République', 'IVème République', '4e République', '4ème République', 'Quatrième République'),
  'IVe',
  'la IVe',
  'IVème',
  'IV',
  '4',
  '4e',
  '4ème',
  'quatrième',
  'quatrieme',
  'la quatrième',
  'IVe Republique',
  'quatrieme republique',
  'la quatrieme republique',
];
const CINQUIEME = [
  ...avec(['la '], 'Ve République', 'Vème République', '5e République', '5ème République', 'Cinquième République'),
  'Ve',
  'la Ve',
  'Vème',
  'V',
  '5',
  '5e',
  '5ème',
  'cinquième',
  'cinquieme',
  'la cinquième',
  'Ve Republique',
  'cinquieme republique',
  'la cinquieme republique',
];
const DE_GAULLE = [
  'de Gaulle',
  'Charles de Gaulle',
  'le général de Gaulle',
  'général de Gaulle',
  'le general de Gaulle',
  'general de Gaulle',
  'Gaulle',
  'le général Charles de Gaulle',
];
const MITTERRAND = ['Mitterrand', 'François Mitterrand', 'Francois Mitterrand', 'F. Mitterrand'];
const CHIRAC = ['Chirac', 'Jacques Chirac', 'J. Chirac'];
const ALTERNANCE = avec(['l’', 'une ', 'la première '], 'alternance').concat(
  'alternance politique',
  'l’alternance politique',
);
const COHABITATION = avec(['la ', 'une ', 'la première '], 'cohabitation');
const CONTRACEPTION = avec(['la ', 'une '], 'contraception');
const AUTORITE = avec(['l’', 'une '], 'autorité parentale', 'autorite parentale').concat('autorité parentale commune');
const VEIL = ['Veil', 'Simone Veil', 'la loi Veil', 'loi Veil', 'Mme Veil', 'Madame Veil', 'S. Veil'];
const NEUWIRTH = ['Neuwirth', 'la loi Neuwirth', 'loi Neuwirth', 'Lucien Neuwirth'];
const MLF = [
  ...avec(
    ['le '],
    'MLF',
    'M.L.F.',
    'M.L.F',
    'Mouvement de libération des femmes',
    'Mouvement de liberation des femmes',
  ),
];
const IMMIGRATION = avec(['l’', 'une '], 'immigration').concat('immigration de travail', 'l’immigration de travail');
const CHOMAGE = avec(['le ', 'un ', 'du '], 'chômage', 'chomage');
const DIX_HUIT = ['18', '18 ans', 'à 18 ans', 'dix-huit', 'dix-huit ans', 'dix huit', 'dix huit ans'];
const MUNICIPALES = [
  'municipales',
  'les municipales',
  'élections municipales',
  'les élections municipales',
  'des élections municipales',
  'elections municipales',
  'les elections municipales',
  'municipale',
];

// ——— Notion 1 : refonder la République ———

const refonder: NotionGuidee = {
  id: 'h3-refonder-republique',
  title: 'Refonder la République (1944-1947)',
  memo: [
    'À la Libération, le **GPRF** du général de Gaulle rétablit la **légalité républicaine**.',
    'En 1944, les femmes obtiennent le droit de vote ; en 1945 naît la **sécurité sociale**.',
    'Repère brevet : le programme du **CNR** inspire des réformes, puis la IVe République naît en 1946.',
  ],
  sens: {
    type: 'histoire',
    text: 'Les Françaises ont voté pour la première fois le 29 avril 1945.',
    source: P.premierVote.source,
    citation: P.premierVote.quote,
  },
  faits: [
    {
      ...P.gprf,
      q: 'Quel gouvernement prépare le retour de la République en 1944 ?',
      a: 'le Gouvernement provisoire de la République française',
      wrong: [
        w('le gouvernement de Vichy', 'Vichy est le régime que la Libération remplace.'),
        w('le gouvernement du Front populaire', 'Le Front populaire gouverne avant la guerre, en 1936.'),
        w('le gouvernement de la Ve République', 'La Ve République naît seulement en 1958.'),
      ],
      gap: [
        'Le Gouvernement provisoire de la République française a pour sigle ',
        '.',
        ['GPRF', 'G.P.R.F.', 'G.P.R.F'],
      ],
      indice: 'C’est un gouvernement installé en attendant de nouvelles institutions.',
      etapes: [
        'Pense au moment de la Libération, en 1944.',
        'Cherche un gouvernement qui attend de nouvelles institutions.',
      ],
    },
    {
      ...P.ordonnance9aout,
      q: 'Que proclame le Gouvernement provisoire le 9 août 1944 ?',
      a: 'le rétablissement de la légalité républicaine',
      wrong: [
        w('le maintien du régime de Vichy', 'Au contraire, la Libération met fin au régime de Vichy.'),
        w('la naissance de la Ve République', 'La Ve République naît en 1958.'),
        w('l’élection directe du président', 'Cette élection par le peuple est décidée en 1962.'),
      ],
      gap: ['Le 9 août 1944, le gouvernement provisoire rétablit la légalité ', '.', ['républicaine', 'republicaine']],
      indice: 'Il s’agit de revenir à des lois d’un certain régime.',
      etapes: ['Retiens que la France sort de l’Occupation.', 'Cherche le retour des lois de la République.'],
    },
    {
      ...P.ordonnanceVote,
      q: 'En quelle année les Françaises obtiennent-elles le droit de vote ?',
      a: 'en 1944',
      wrong: [
        w('en 1936', 'En 1936 arrive le Front populaire, sans droit de vote des femmes.'),
        w('en 1958', '1958 est la naissance de la Ve République.'),
        w('en 1968', '1968 est l’année d’une grande mobilisation, bien plus tard.'),
      ],
      gap: ['Le droit de vote est accordé aux femmes par un texte du 21 avril ', '.', annee('1944')],
      indice: 'C’est l’année de la Libération de Paris.',
      etapes: ['Pense à l’année de la Libération.', 'Relie le droit de vote des femmes à un texte du 21 avril.'],
    },
    {
      ...P.premierVote,
      q: 'À quelle occasion les Françaises votent-elles pour la première fois ?',
      a: 'aux élections municipales d’avril-mai 1945',
      wrong: [
        w('à l’élection présidentielle de 1965', 'Les femmes votent déjà vingt ans avant.'),
        w('au référendum de 1958', 'Les femmes votent bien avant la Ve République.'),
        w('aux élections législatives de 1936', 'En 1936, les femmes ne peuvent pas voter.'),
      ],
      gap: ['En 1945, les femmes votent pour la première fois, aux élections ', '.', MUNICIPALES],
      indice: 'Ce premier vote a lieu au printemps, juste après le texte de 1944.',
      etapes: ['Pense au printemps qui suit la Libération.', 'Cherche l’élection des conseils de chaque commune.'],
    },
    {
      ...P.programmeCnr,
      q: 'Quel programme du 15 mars 1944 veut refonder la République ?',
      a: 'le programme du Conseil national de la Résistance',
      wrong: [
        w('le programme du Front populaire', 'Le Front populaire date de 1936.'),
        w('la Charte des Nations unies', 'La Charte de l’ONU est signée en 1945 et concerne le monde.'),
        w('la Constitution de la Ve République', 'Elle date de 1958.'),
      ],
      gap: ['Le programme du CNR est celui du Conseil national de la ', '.', ['Résistance', 'Resistance']],
      indice: 'Ses auteurs luttent contre l’occupant.',
      etapes: ['Pense aux Français qui luttent en secret.', 'Cherche le conseil qui les réunit.'],
    },
    {
      ...P.reformesCnr,
      q: 'Dans quel sens les réformes du CNR élargissent-elles la démocratie ?',
      a: 'dans un sens social',
      wrong: [
        w('dans un sens militaire', 'Les réformes visent la vie des habitants, pas l’armée.'),
        w('dans un sens monarchique', 'La République refuse le retour d’un roi.'),
        w('dans un sens colonial', 'Le programme ne parle pas d’agrandir les colonies.'),
      ],
      gap: ['Le programme du CNR élargit la démocratie dans un sens ', '.', ['social']],
      indice: 'Pense à la protection des personnes.',
      etapes: ['Pense aux protections accordées aux habitants.', 'Cherche l’adjectif qui parle de la société.'],
    },
    {
      ...P.securite,
      q: 'Quelle institution, créée le 4 octobre 1945, veut étendre la protection sociale à tous ?',
      a: 'la sécurité sociale',
      wrong: [
        w('le Conseil constitutionnel', 'Le Conseil constitutionnel apparaît avec la Ve République.'),
        w('l’Organisation des Nations unies', 'L’ONU est une organisation internationale.'),
        w('la Communauté économique européenne', 'Elle naît en 1957 et concerne l’Europe.'),
      ],
      gap: ['La ', ' sociale est créée le 4 octobre 1945.', ['sécurité', 'securite']],
      indice: 'Elle protège les personnes face à la maladie ou à la vieillesse.',
      etapes: [
        'Pense à la protection face aux risques de la vie.',
        'Cherche l’institution qui protège la santé et la famille.',
      ],
    },
    {
      ...P.adoption1946,
      q: 'Comment la Constitution de la IVe République est-elle adoptée en 1946 ?',
      a: 'par référendum',
      wrong: [
        w('par un décret du maréchal Pétain', 'Le régime de Vichy a disparu à la Libération.'),
        w('par un vote du seul gouvernement', 'Le texte est soumis au vote des électeurs.'),
        w('par tirage au sort', 'Une Constitution ne se choisit pas au hasard.'),
      ],
      gap: ['En 1946, les électeurs adoptent la Constitution lors d’un ', '.', ['référendum', 'referendum']],
      indice: 'Les électeurs répondent directement par oui ou par non.',
      etapes: ['Pense à un vote où l’on répond oui ou non.', 'Cherche le mot qui nomme ce vote direct.'],
    },
    {
      ...P.preambule,
      q: 'Que garantit à la femme le préambule de la Constitution de 1946 ?',
      a: 'des droits égaux à ceux de l’homme, dans tous les domaines',
      wrong: [
        w('le droit de vote aux seules élections municipales', 'Le droit de vote des femmes est complet depuis 1944.'),
        w('des droits réservés aux femmes mariées', 'La garantie vise la femme, sans cette limite.'),
        w('des droits inférieurs à ceux de l’homme', 'Le texte affirme au contraire l’égalité des droits.'),
      ],
      gap: ['En 1946, la loi garantit à la femme des droits ', ' à ceux de l’homme.', ['égaux', 'egaux', 'identiques']],
      indice: 'Pense au principe d’égalité.',
      etapes: [
        'Pense au principe qui compare les droits des femmes et des hommes.',
        'Cherche l’idée d’une même mesure pour les deux.',
      ],
    },
    {
      ...P.fin1947,
      q: 'Quel événement de 1947 met fin à l’union de la Résistance ?',
      a: 'l’entrée dans la guerre froide',
      wrong: [
        w('le début de la guerre d’Algérie', 'La guerre d’Algérie commence en 1954.'),
        w('le retour de De Gaulle au pouvoir', 'Ce retour a lieu en 1958.'),
        w('la chute du mur de Berlin', 'Elle se produit en 1989.'),
      ],
      gap: ['En 1947, la France entre dans la guerre ', '.', ['froide']],
      indice: 'Il oppose deux blocs dans le monde.',
      etapes: ['Pense au monde divisé en deux blocs après 1945.', 'Cherche le conflit entre ces deux blocs.'],
    },
  ],
  paires3: [
    ['GPRF', 'Gouverne à la Libération'],
    ['CNR', 'Programme de réformes'],
    ['Sécurité sociale', 'Protection des habitants'],
  ],
  paires5: [
    ['15 mars 1944', 'Programme du CNR'],
    ['21 avril 1944', 'Droit de vote des femmes'],
    ['29 avril 1945', 'Premier vote des femmes'],
    ['4 octobre 1945', 'Sécurité sociale'],
    ['1946', 'Naissance de la IVe République'],
  ],
  ordre: {
    reperes: [
      'Adoption du programme du CNR',
      'Premier vote des Françaises',
      'Création de la sécurité sociale',
      'Adoption de la Constitution de la IVe République',
    ],
    reponse: 'CNR, premier vote, sécurité sociale, Constitution',
    indice: 'Commence par le texte préparé pendant l’Occupation.',
    etapes: [
      'Place en premier le programme écrit pendant l’Occupation.',
      'Range ensuite avril 1945, octobre 1945, puis 1946.',
    ],
  },
  libres: [
    {
      ...P.gprf,
      q: 'Écris le sigle du gouvernement qui prépare le retour de la République en 1944.',
      accepted: GPRF,
      traps: [
        t('CNR', 'Le CNR réunit la Résistance : ce n’est pas le gouvernement.'),
        t('ONU', 'L’ONU est une organisation internationale.'),
      ],
      indice: 'Il est « provisoire » : il attend de nouvelles institutions.',
      etapes: [
        'Pense au nom complet de ce gouvernement provisoire.',
        'Garde la première lettre de chaque mot important.',
      ],
    },
    {
      ...P.programmeCnr,
      q: 'Quel conseil de résistants publie un programme de réformes en mars 1944 ? Écris son sigle.',
      accepted: CNR,
      traps: [
        t('GPRF', 'Le GPRF est le gouvernement qui applique les réformes.'),
        t('FLN', 'Le FLN est un mouvement de la guerre d’Algérie.'),
      ],
      indice: 'Son nom parle de la Résistance.',
      etapes: ['Pense au Conseil qui réunit la Résistance.', 'Garde les initiales de son nom.'],
    },
    {
      ...P.ordonnanceVote,
      q: 'En quelle année les femmes deviennent-elles électrices et éligibles en France ?',
      accepted: annee('1944'),
      traps: [
        t('1945', '1945 est l’année de leur premier vote : le droit est accordé avant.'),
        t('1936', 'En 1936, les femmes ne peuvent pas encore voter.'),
      ],
      indice: 'C’est avant le premier vote, au moment de la Libération.',
      etapes: ['Distingue le droit accordé et le premier vote.', 'Retiens l’année de la Libération de Paris.'],
    },
    {
      ...P.premierVote,
      q: 'En quelle année les Françaises votent-elles pour la première fois ?',
      accepted: annee('1945'),
      traps: [
        t('1944', '1944 est l’année où le droit de vote est accordé.'),
        t('1946', 'En 1946, les femmes votent déjà depuis un an.'),
      ],
      indice: 'C’est un an après le texte qui leur donne ce droit.',
      etapes: [
        'Retiens l’année du texte : le droit date de la Libération.',
        'Ajoute un an pour trouver le premier vote.',
      ],
    },
    {
      ...P.securite,
      q: 'Quelle institution, créée en 1945, protège les habitants face aux risques comme la maladie ?',
      accepted: SECU,
      traps: [t('ONU', 'L’ONU maintient la paix entre les États.'), t('GPRF', 'Le GPRF est un gouvernement.')],
      indice: 'Son nom contient l’idée d’être à l’abri.',
      etapes: ['Pense à l’aide reçue quand on est malade.', 'Écris le nom complet de cette institution.'],
    },
    {
      ...P.quatrieme,
      q: 'Quelle République naît en 1946 ? Écris son numéro.',
      accepted: QUATRIEME,
      traps: [t('IIIe', 'La IIIe République disparaît en 1940.'), t('Ve', 'La Ve République naît en 1958.')],
      indice: 'Elle vient après la IIIe République.',
      etapes: ['Pense à la République d’avant 1940 : la IIIe.', 'Avance d’un numéro.'],
    },
  ],
  docs: [
    {
      title: 'La France libérée',
      lines: [
        'En août 1944, la République est réinstallée à Paris.',
        'Un gouvernement qui attend de nouvelles institutions rétablit les libertés.',
        'Il met en œuvre un programme de réformes écrit par des résistants.',
        'En octobre 1945, une institution nouvelle élargit la protection des habitants.',
      ],
      qs: [
        {
          ...P.libertes,
          q: 'Écris le sigle du gouvernement de la ligne 2.',
          accepted: GPRF,
          traps: [
            t('CNR', 'Le CNR écrit le programme : il n’est pas le gouvernement.'),
            t('Vichy', 'Vichy est le régime remplacé à la Libération.'),
          ],
          indice: 'Ce gouvernement est provisoire.',
          etapes: [
            'Relis la ligne 2 : le gouvernement attend de nouvelles institutions.',
            'Écris les initiales de son nom.',
          ],
        },
        {
          ...P.repere1944,
          q: 'D’après tes connaissances, quel conseil a écrit le programme de la ligne 3 ?',
          accepted: CNR,
          traps: [
            t('GPRF', 'Le GPRF applique le programme : il ne l’a pas écrit.'),
            t('ONU', 'L’ONU n’écrit pas le programme français.'),
          ],
          indice: 'Pense aux résistants réunis.',
          etapes: [
            'Relis la ligne 3 : repère les auteurs du programme.',
            'Écris le conseil qui réunit ces résistants.',
          ],
        },
        {
          ...P.securite,
          q: 'Quelle est l’institution de la ligne 4 ?',
          accepted: SECU,
          traps: [
            t('Conseil constitutionnel', 'Il contrôle les lois sous la Ve République.'),
            t('ONU', 'L’ONU s’occupe de la paix dans le monde.'),
          ],
          indice: 'Elle protège contre la maladie et la vieillesse.',
          etapes: [
            'Relis la ligne 4 : repère le mot « protection ».',
            'Cherche l’institution créée le 4 octobre 1945.',
          ],
        },
      ],
    },
    {
      title: 'Les femmes deviennent citoyennes',
      lines: [
        'Un texte signé avant la Libération de Paris accorde le droit de vote aux femmes.',
        'Au printemps suivant, des Françaises votent pour élire les conseils des communes.',
        'Une nouvelle République inscrit ensuite l’égalité des droits dans sa Constitution.',
      ],
      qs: [
        {
          ...P.ordonnanceVote,
          q: 'Écris l’année du texte de la ligne 1.',
          accepted: annee('1944'),
          traps: [
            t('1945', '1945 est l’année du premier vote.'),
            t('1946', '1946 est l’année de la nouvelle Constitution.'),
          ],
          indice: 'Paris est libéré en août de cette année.',
          etapes: ['Pense à l’année où Paris est libéré.', 'Vérifie que le texte précède cette Libération.'],
        },
        {
          ...P.premierVote,
          q: 'Comment nomme-t-on les élections de la ligne 2 ?',
          accepted: MUNICIPALES,
          traps: [
            t('législatives', 'Les législatives élisent les députés.'),
            t('présidentielles', 'La présidentielle élit le président.'),
          ],
          indice: 'Le mot vient du conseil d’une commune.',
          etapes: [
            'Relis la ligne 2 : repère « conseils des communes ».',
            'Cherche l’adjectif qui désigne ce vote local.',
          ],
        },
        {
          ...P.quatrieme,
          q: 'Écris le numéro de la République de la ligne 3.',
          accepted: QUATRIEME,
          traps: [t('IIIe', 'La IIIe République est celle d’avant 1940.'), t('Ve', 'La Ve République naît en 1958.')],
          indice: 'Sa Constitution date de 1946.',
          etapes: ['Pense à la Constitution adoptée en 1946.', 'Cherche le numéro qui suit la IIIe République.'],
        },
      ],
    },
  ],
};

// ——— Notion 2 : la Ve République ———

const cinquieme: NotionGuidee = {
  id: 'h3-ve-republique',
  title: 'La Ve République, de de Gaulle à l’alternance',
  memo: [
    'En 1958, de Gaulle fonde la Ve République, qui renforce le **pouvoir exécutif**.',
    'Depuis 1962, le peuple élit le président au **suffrage universel direct**.',
    'En 1981, c’est l’**alternance** ; en 1986, la **cohabitation** oppose le président et le Premier ministre.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Depuis 1962, les Français élisent eux-mêmes le président de la République.',
    source: P.suffrageDirect.source,
    citation: P.suffrageDirect.quote,
  },
  faits: [
    {
      ...P.crise,
      q: 'Quelle crise ramène de Gaulle au pouvoir en 1958 ?',
      a: 'la crise algérienne',
      wrong: [
        w('la crise de mai 1968', 'Mai 1968 arrive dix ans après le retour de De Gaulle.'),
        w('la crise de Cuba', 'La crise de Cuba de 1962 concerne la guerre froide.'),
        w('la crise économique de 1929', 'Elle date de l’entre-deux-guerres.'),
      ],
      gap: ['La crise ', ' amène le retour au pouvoir de De Gaulle.', ['algérienne', 'algerienne']],
      indice: 'Pense à un territoire où une guerre est en cours.',
      etapes: ['Pense à la guerre qui dure de 1954 à 1962.', 'Cherche le nom du pays concerné.'],
    },
    {
      ...P.instabilite,
      q: 'Quel défaut de la IVe République la nouvelle Constitution veut-elle corriger ?',
      a: 'des gouvernements qui changent très souvent',
      wrong: [
        w('un président élu directement par le peuple', 'Sous la IVe République, le peuple n’élit pas le président.'),
        w('l’absence de Parlement', 'La IVe République a un Parlement très puissant.'),
        w('un roi trop puissant', 'La France est alors une République.'),
      ],
      gap: [
        'La IVe République connaît une grande ',
        ' : ses gouvernements durent peu.',
        ['instabilité', 'instabilite'],
      ],
      indice: 'Compte les gouvernements : ils se succèdent vite.',
      etapes: ['Pense aux 24 gouvernements comptés entre 1947 et 1958.', 'Cherche le défaut lié à ces changements.'],
    },
    {
      ...P.promulgation,
      q: 'Quelle Constitution est promulguée le 4 octobre 1958 ?',
      a: 'celle de la Ve République',
      wrong: [
        w('celle de la IVe République', 'La IVe République naît en 1946.'),
        w('celle de la IIIe République', 'La IIIe République disparaît en 1940.'),
        w('celle de l’Union européenne', 'L’Union européenne n’est pas fondée en 1958.'),
      ],
      gap: ['La Constitution de la Ve République est promulguée le 4 octobre ', '.', annee('1958')],
      indice: 'C’est la République dans laquelle nous vivons.',
      etapes: ['Pense à la République qui remplace la IVe.', 'Avance d’un numéro à partir de la IVe.'],
    },
    {
      ...P.executif,
      q: 'Quel pouvoir la Constitution de 1958 renforce-t-elle ?',
      a: 'le pouvoir exécutif',
      wrong: [
        w('le pouvoir législatif', 'Le Parlement est au contraire plus encadré.'),
        w('le pouvoir judiciaire', 'La réforme vise le président et le gouvernement.'),
        w('le pouvoir des communes', 'La réforme concerne le sommet de l’État.'),
      ],
      gap: [
        'La Constitution de 1958 renforce le pouvoir ',
        ', exercé par le président et le gouvernement.',
        ['exécutif', 'executif'],
      ],
      indice: 'C’est le pouvoir du président et du gouvernement.',
      etapes: [
        'Pense aux acteurs qui font appliquer les lois.',
        'Cherche le nom du pouvoir du président et du gouvernement.',
      ],
    },
    {
      ...P.debre,
      q: 'À qui de Gaulle confie-t-il la préparation de la nouvelle Constitution ?',
      a: 'à Michel Debré',
      wrong: [
        w('à François Mitterrand', 'Mitterrand devient président en 1981.'),
        w('à Georges Pompidou', 'Pompidou préside la République de 1969 à 1974.'),
        w('à Jacques Chirac', 'Chirac est Premier ministre en 1986.'),
      ],
      gap: ['De Gaulle confie la préparation de la Constitution à Michel ', '.', ['Debré', 'Debre']],
      indice: 'Il est alors garde des Sceaux, c’est-à-dire ministre de la Justice.',
      etapes: ['Pense au ministre de la Justice de 1958.', 'Écarte les présidents des années suivantes.'],
    },
    {
      ...P.suffrageDirect,
      q: 'Depuis 1962, comment le président de la République est-il élu ?',
      a: 'au suffrage universel direct',
      wrong: [
        w('par les seuls députés', 'Le président n’est pas choisi par les députés seuls.'),
        w('par un collège de grands électeurs', 'Ce système est celui du texte de 1958, avant la réforme.'),
        w('par le Premier ministre', 'Le Premier ministre est au contraire nommé par le président.'),
      ],
      gap: ['Depuis 1962, le président est élu au suffrage universel ', '.', ['direct']],
      indice: 'Ce sont les citoyens eux-mêmes qui votent.',
      etapes: ['Pense au référendum de 1962.', 'Cherche le vote où le peuple choisit sans intermédiaire.'],
    },
    {
      ...P.deuxTours,
      q: 'Quel scrutin sert à élire le président de la République ?',
      a: 'un scrutin majoritaire à deux tours',
      wrong: [
        w('un scrutin proportionnel à un tour', 'L’élection présidentielle désigne une seule personne, en deux tours.'),
        w('un tirage au sort', 'Le président est choisi par un vote.'),
        w('un vote des seuls sénateurs', 'Le président est élu par l’ensemble des électeurs.'),
      ],
      gap: ['Le président est élu au scrutin majoritaire à ', ' tours.', ['deux', '2']],
      indice: 'Un second vote peut départager les candidats.',
      etapes: ['Imagine une première série de votes puis un duel final.', 'Compte le nombre de tours possibles.'],
    },
    {
      ...P.desaveu,
      q: 'Quel vote de 1969 entraîne le départ de De Gaulle ?',
      a: 'un référendum où les Français refusent sa proposition',
      wrong: [
        w('une élection présidentielle perdue', 'De Gaulle ne perd pas une élection présidentielle en 1969.'),
        w('un vote du Sénat seul', 'Ce sont les électeurs qui votent en 1969.'),
        w('des élections municipales', 'La consultation de 1969 pose une question à tous les électeurs.'),
      ],
      gap: [
        'En 1969, de Gaulle perd un ',
        ', un vote par oui ou par non, puis démissionne.',
        ['référendum', 'referendum'],
      ],
      indice: 'Les électeurs répondent directement à une question.',
      etapes: ['Pense au vote où l’on répond oui ou non.', 'Retiens que le « non » l’emporte en 1969.'],
    },
    {
      ...P.dix,
      q: 'Qui est élu président de la République le 10 mai 1981 ?',
      a: 'François Mitterrand',
      wrong: [
        w('Valéry Giscard d’Estaing', 'Il est le président sortant, battu en 1981.'),
        w('Georges Pompidou', 'Il préside de 1969 à 1974.'),
        w('Jacques Chirac', 'Il devient Premier ministre en 1986.'),
      ],
      gap: ['Le 10 mai 1981, François ', ' est élu président.', ['Mitterrand']],
      indice: 'C’est le premier président de gauche de la Ve République.',
      etapes: ['Pense au président élu par la gauche.', 'Écarte les anciens présidents de droite.'],
    },
    {
      ...P.alternance,
      q: 'Comment appelle-t-on le passage du pouvoir d’un camp politique à l’autre, comme en 1981 ?',
      a: 'l’alternance',
      wrong: [
        w('la cohabitation', 'La cohabitation réunit deux camps en même temps au sommet.'),
        w('la dissolution', 'La dissolution met fin à une assemblée avant la date prévue.'),
        w('la décentralisation', 'La décentralisation donne des pouvoirs aux collectivités locales.'),
      ],
      gap: ['En 1981, le pouvoir change de camp : c’est la première ', '.', ['alternance']],
      indice: 'Chacun son tour au pouvoir.',
      etapes: ['Imagine un camp qui remplace l’autre au pouvoir.', 'Cherche le mot qui vient du verbe « alterner ».'],
    },
    {
      ...P.camps,
      q: 'Comment appelle-t-on la situation de 1986, quand président et Premier ministre sont opposés ?',
      a: 'la cohabitation',
      wrong: [
        w('l’alternance', 'L’alternance est le remplacement d’un camp par un autre.'),
        w('la coalition', 'Une coalition réunit des alliés, ce qui n’est pas le cas ici.'),
        w('l’abstention', 'L’abstention est le fait de ne pas voter.'),
      ],
      gap: ['De 1986 à 1988, Mitterrand et Chirac gouvernent ensemble : c’est la ', '.', ['cohabitation']],
      indice: 'Deux camps opposés doivent « habiter » ensemble au pouvoir.',
      etapes: ['Pense à deux adversaires au sommet de l’État.', 'Cherche le mot proche d’« habiter ensemble ».'],
    },
    {
      ...P.peine,
      q: 'Quelle peine est supprimée par la loi du 9 octobre 1981 ?',
      a: 'la peine de mort',
      wrong: [
        w('la peine de prison', 'La prison existe toujours.'),
        w('l’amende', 'L’amende existe toujours.'),
        w('le travail d’intérêt général', 'Cette loi ne vise pas ce type de peine.'),
      ],
      gap: ['La loi du 9 octobre 1981 abolit la peine de ', '.', ['mort']],
      indice: 'C’est la sanction la plus lourde, retirée par la loi Badinter.',
      etapes: ['Pense à la sanction la plus grave.', 'Retiens que la loi Badinter l’abolit.'],
    },
  ],
  paires3: [
    ['Pouvoir exécutif', 'Renforcé en 1958'],
    ['Alternance', 'Un camp remplace l’autre'],
    ['Cohabitation', 'Camps opposés au sommet'],
  ],
  paires5: [
    ['1958', 'Naissance de la Ve République'],
    ['1962', 'Président élu par le peuple'],
    ['1969', 'Départ de De Gaulle'],
    ['1981', 'Élection de Mitterrand'],
    ['1986', 'Première cohabitation'],
  ],
  ordre: {
    reperes: [
      'De Gaulle fonde la Ve République',
      'Les Français approuvent l’élection directe du président',
      'De Gaulle quitte le pouvoir',
      'La gauche remporte l’élection présidentielle',
      'Début de la première cohabitation',
    ],
    reponse: 'Ve République, élection directe, départ, gauche, cohabitation',
    indice: 'Commence par la naissance du régime.',
    etapes: ['Place en premier la naissance du régime, en 1958.', 'Range ensuite 1962, 1969, 1981 puis 1986.'],
  },
  libres: [
    {
      ...P.naissanceVe,
      q: 'En quelle année naît la Ve République ?',
      accepted: annee('1958'),
      traps: [
        t('1946', '1946 est la naissance de la IVe République.'),
        t('1962', '1962 est la réforme de l’élection du président.'),
      ],
      indice: 'De Gaulle revient au pouvoir cette année-là.',
      etapes: ['Pense au retour de De Gaulle.', 'Retiens l’année de la nouvelle Constitution.'],
    },
    {
      ...P.suffrageDirect,
      q: 'En quelle année est décidée l’élection du président au suffrage universel direct ?',
      accepted: annee('1962'),
      traps: [
        t('1958', 'En 1958, le président est élu par des grands électeurs.'),
        t('1965', '1965 est la première élection ainsi organisée, après la décision.'),
      ],
      indice: 'La décision précède la première élection de ce type.',
      etapes: [
        'Pense au référendum qui change l’élection.',
        'Distingue ce référendum de la première élection de 1965.',
      ],
    },
    {
      ...P.dix,
      q: 'Écris le nom du premier président de gauche de la Ve République.',
      accepted: MITTERRAND,
      traps: [
        t('de Gaulle', 'De Gaulle est le fondateur de la Ve République, pas un président de gauche.'),
        t('Chirac', 'Chirac est un homme politique de droite.'),
      ],
      indice: 'Il est élu en mai 1981.',
      etapes: ['Pense à l’élection du 10 mai 1981.', 'Écris le nom du vainqueur.'],
    },
    {
      ...P.investiture,
      q: 'Écris le nom du général qui revient au pouvoir en 1958.',
      accepted: DE_GAULLE,
      traps: [
        t('Pétain', 'Pétain dirige le régime de Vichy, de 1940 à 1944.'),
        t('Debré', 'Debré prépare la Constitution à la demande du général.'),
      ],
      indice: 'Il a appelé à la résistance en juin 1940.',
      etapes: ['Pense à l’homme de l’appel du 18 juin 1940.', 'Écris son nom.'],
    },
    {
      ...P.alternance,
      q: 'Quel mot désigne le changement de camp au pouvoir, comme en 1981 ?',
      accepted: ALTERNANCE,
      traps: [
        t('cohabitation', 'La cohabitation réunit deux camps en même temps.'),
        t('dissolution', 'La dissolution met fin à une assemblée.'),
      ],
      indice: 'Un camp, puis l’autre.',
      etapes: ['Pense au verbe « alterner ».', 'Écris le nom qui en vient.'],
    },
    {
      ...P.cohabitation,
      q: 'Quel mot désigne la période où le président et la majorité des députés sont opposés ?',
      accepted: COHABITATION,
      traps: [
        t('alternance', 'L’alternance remplace un camp par un autre.'),
        t('abstention', 'L’abstention consiste à ne pas voter.'),
      ],
      indice: 'Deux adversaires partagent le pouvoir.',
      etapes: ['Pense à la situation de 1986.', 'Cherche le mot qui évoque « habiter ensemble ».'],
    },
  ],
  docs: [
    {
      title: 'Un nouveau régime',
      lines: [
        'La IVe République change souvent de gouvernement.',
        'La crise en Algérie ramène un général au pouvoir.',
        'Une nouvelle Constitution renforce le chef de l’État.',
        'Quatre ans plus tard, les Français choisissent d’élire eux-mêmes le président.',
      ],
      qs: [
        {
          ...P.crise,
          q: 'Écris le nom du général de la ligne 2.',
          accepted: DE_GAULLE,
          traps: [
            t('Pétain', 'Pétain dirige Vichy pendant la guerre.'),
            t('Mitterrand', 'Mitterrand est élu en 1981.'),
          ],
          indice: 'Il a lancé l’appel du 18 juin 1940.',
          etapes: ['Relis la ligne 2 : repère la crise en Algérie.', 'Écris le nom du général appelé alors.'],
        },
        {
          ...P.executif,
          q: 'Quel est le numéro de la République fondée par la Constitution de la ligne 3 ?',
          accepted: CINQUIEME,
          traps: [
            t('IVe', 'La ligne 1 dit que la IVe est celle qui change souvent de gouvernement.'),
            t('IIIe', 'La IIIe République précède la guerre.'),
          ],
          indice: 'Elle suit la IVe République.',
          etapes: ['Relis la ligne 1 : repère la IVe République.', 'Avance d’un numéro.'],
        },
        {
          ...P.suffrageDirect,
          q: 'En quelle année se passe le choix de la ligne 4 ?',
          accepted: annee('1962'),
          traps: [
            t('1958', '1958 est l’année de la nouvelle Constitution.'),
            t('1965', '1965 est la première élection présidentielle de ce type.'),
          ],
          indice: 'Pars de l’année de la nouvelle Constitution.',
          etapes: ['Retrouve l’année de la Constitution de la ligne 3.', 'Ajoute quatre ans.'],
        },
      ],
    },
    {
      title: 'Le pouvoir change de mains',
      lines: [
        'En mai, un candidat de gauche remporte l’élection présidentielle.',
        'C’est la première fois que ce camp gagne depuis la naissance du régime.',
        'Cinq ans plus tard, la droite gagne les élections des députés.',
        'Le président nomme alors un Premier ministre du camp opposé.',
      ],
      qs: [
        {
          ...P.gauche,
          q: 'Écris le nom du président des lignes 1 et 4.',
          accepted: MITTERRAND,
          traps: [
            t('Giscard d’Estaing', 'Il est le président sortant, battu à cette élection.'),
            t('de Gaulle', 'De Gaulle a quitté le pouvoir en 1969.'),
          ],
          indice: 'Il est élu en 1981.',
          etapes: ['Relis la ligne 2 : c’est la première victoire de la gauche.', 'Écris le nom de ce président.'],
        },
        {
          ...P.camps,
          q: 'Comment appelle-t-on la situation de la ligne 4 ?',
          accepted: COHABITATION,
          traps: [
            t('alternance', 'L’alternance est le changement de camp de la ligne 1.'),
            t('dissolution', 'La dissolution met fin à une assemblée.'),
          ],
          indice: 'Deux camps opposés dirigent en même temps.',
          etapes: [
            'Relis la ligne 4 : les deux dirigeants sont opposés.',
            'Cherche le mot pour cette vie à deux au pouvoir.',
          ],
        },
        {
          ...P.nominations,
          q: 'Écris le nom du Premier ministre nommé à la ligne 4.',
          accepted: CHIRAC,
          traps: [
            t('Balladur', 'Balladur est nommé en 1993, lors de la cohabitation suivante.'),
            t('Debré', 'Debré prépare la Constitution de 1958.'),
          ],
          indice: 'Cette nomination a lieu en 1986.',
          etapes: ['Calcule l’année : 1981 plus cinq ans.', 'Retrouve le chef du gouvernement nommé cette année-là.'],
        },
      ],
    },
  ],
};

// ——— Notion 3 : femmes et hommes dans la société ———

const societe: NotionGuidee = {
  id: 'h3-femmes-hommes',
  title: 'Femmes et hommes dans la société (1950-1980)',
  memo: [
    'Les femmes gagnent des droits : travail libre en 1965, **contraception** en 1967.',
    'Retiens l’**autorité parentale** (1970), la **majorité civile** à 18 ans (1974) et la loi Veil (1975).',
    'La société change aussi : jeunesse, **immigration**, puis montée du chômage.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Depuis 1965, une femme mariée peut ouvrir un compte en banque sans demander à son mari.',
    source: P.loi1965.source,
    citation: P.loi1965.quote,
  },
  faits: [
    {
      ...P.loi1965,
      q: 'Que permet la loi de 1965 à une femme mariée ?',
      a: 'travailler et ouvrir un compte sans l’autorisation de son mari',
      wrong: [
        w('voter pour la première fois', 'Les femmes votent depuis 1945.'),
        w('divorcer par consentement mutuel', 'Ce divorce est autorisé en 1975.'),
        w('devenir majeure à 18 ans', 'La majorité à 18 ans date de 1974.'),
      ],
      gap: ['Depuis 1965, la femme mariée travaille sans l’', ' de son mari.', ['autorisation', 'accord']],
      indice: 'Pense à la liberté de la femme mariée.',
      etapes: ['Pense aux femmes mariées avant cette loi.', 'Cherche ce qu’elles peuvent désormais faire seules.'],
    },
    {
      ...P.neuwirth,
      q: 'Qu’autorise la loi Neuwirth de 1967 ?',
      a: 'la contraception',
      wrong: [
        w('le droit de vote', 'Le droit de vote date de 1944.'),
        w('le divorce par consentement mutuel', 'Il date de 1975.'),
        w('la majorité à 18 ans', 'Elle date de 1974.'),
      ],
      gap: ['La loi de 1967 autorise la ', ', c’est-à-dire les moyens d’éviter une grossesse.', ['contraception']],
      indice: 'Il s’agit de choisir le moment d’avoir un enfant.',
      etapes: ['Pense à la maîtrise des naissances.', 'Cherche le mot qui désigne les moyens d’éviter une grossesse.'],
    },
    {
      ...P.autoriteParentale,
      q: 'Que change la loi de 1970 dans la famille ?',
      a: 'le père et la mère partagent l’autorité parentale',
      wrong: [
        w('le père devient le seul chef de famille', 'La loi supprime au contraire ce statut.'),
        w('la mère devient électrice', 'Elle vote déjà depuis 1945.'),
        w('l’école devient obligatoire jusqu’à 16 ans', 'Cette règle date de 1959.'),
      ],
      gap: ['En 1970, l’autorité ', ' remplace la puissance paternelle.', ['parentale']],
      indice: 'Les deux parents sont concernés.',
      etapes: ['Pense au statut de « chef de famille » qui disparaît.', 'Cherche qui exerce désormais l’autorité.'],
    },
    {
      ...P.salaire,
      q: 'Quel principe la loi du 22 décembre 1972 pose-t-elle ?',
      a: 'l’égalité de rémunération entre les femmes et les hommes',
      wrong: [
        w('un salaire plus élevé réservé aux hommes', 'La loi affirme au contraire l’égalité.'),
        w('le droit de vote à 18 ans', 'La majorité à 18 ans date de 1974.'),
        w('l’interdiction du travail des femmes', 'Les femmes travaillent librement depuis 1965.'),
      ],
      gap: [
        'La loi de 1972 pose le principe de l’égalité de ',
        ' entre les femmes et les hommes.',
        ['rémunération', 'remuneration', 'salaire', 'salaires', 'paie', 'paye'],
      ],
      indice: 'Il s’agit de ce que l’on reçoit pour son travail.',
      etapes: ['Pense à l’argent gagné par le travail.', 'Cherche le principe qui vaut pour les femmes et les hommes.'],
    },
    {
      ...P.majorite,
      q: 'À quel âge la majorité est-elle fixée en 1974 ?',
      a: 'à 18 ans',
      wrong: [
        w('à 16 ans', '16 ans est la fin de la scolarité obligatoire.'),
        w('à 21 ans', '21 ans est l’ancien âge de la majorité.'),
        w('à 25 ans', 'La majorité n’a pas été fixée à 25 ans en 1974.'),
      ],
      gap: ['En 1974, la majorité passe de 21 à ', ' ans.', ['18', 'dix-huit', 'dix huit']],
      indice: 'Cet âge est inférieur à 21 ans.',
      etapes: ['Pense à l’âge où l’on devient adulte aujourd’hui.', 'Compare-le à l’ancien âge de 21 ans.'],
    },
    {
      ...P.veil,
      q: 'Que fait la loi Veil de 1975 ?',
      a: 'elle dépénalise l’interruption volontaire de grossesse (IVG)',
      wrong: [
        w('elle accorde le droit de vote aux femmes', 'Ce droit date de 1944.'),
        w('elle abolit la peine de mort', 'La peine de mort est abolie en 1981.'),
        w('elle rend le divorce impossible', 'Une autre loi de 1975 facilite au contraire le divorce.'),
      ],
      gap: ['La loi de 1975 sur l’IVG porte le nom de la ministre Simone ', '.', ['Veil']],
      indice: 'Cette loi porte le nom d’une ministre de la Santé.',
      etapes: ['Pense à la ministre de la Santé de 1974.', 'Cherche le sujet de santé que traite sa loi.'],
    },
    {
      ...P.divorce,
      q: 'Quelle forme de divorce la loi de juillet 1975 autorise-t-elle ?',
      a: 'le divorce par consentement mutuel',
      wrong: [
        w('le divorce réservé au mari', 'La loi ne réserve rien au mari.'),
        w('le divorce décidé par référendum', 'Un divorce ne dépend pas d’un vote.'),
        w('le divorce avec l’accord des seuls grands-parents', 'Les époux sont les seuls concernés.'),
      ],
      gap: ['En 1975, la loi autorise le divorce par consentement ', '.', ['mutuel']],
      indice: 'Les deux époux sont d’accord.',
      etapes: ['Pense à deux époux d’accord pour se séparer.', 'Cherche le mot qui veut dire « des deux côtés ».'],
    },
    {
      ...P.scolarite,
      q: 'Jusqu’à quel âge l’école devient-elle obligatoire avec la réforme de 1959 ?',
      a: 'jusqu’à 16 ans',
      wrong: [
        w('jusqu’à 12 ans', 'La limite est plus élevée.'),
        w('jusqu’à 14 ans', 'La réforme repousse la limite au-delà de 14 ans.'),
        w('jusqu’à 21 ans', '21 ans est l’ancien âge de la majorité.'),
      ],
      gap: ['Depuis 1959, la scolarité obligatoire va jusqu’à ', ' ans.', ['16', 'seize']],
      indice: 'Cet âge est celui d’un élève de lycée.',
      etapes: ['Pense aux jeunes qui restent plus longtemps à l’école.', 'Cherche un âge situé avant la majorité.'],
    },
    {
      ...P.reconstruction,
      q: 'Pourquoi la France a-t-elle besoin de travailleurs immigrés après 1945 ?',
      a: 'pour la reconstruction puis la croissance des Trente Glorieuses',
      wrong: [
        w('pour remplacer les élèves', 'Les travailleurs ne remplacent pas des élèves.'),
        w('parce que la guerre continue en France', 'La guerre est terminée en 1945.'),
        w('pour réduire le nombre de travailleurs', 'On fait au contraire appel à plus de main-d’œuvre.'),
      ],
      gap: ['L’immigration répond aux besoins des Trente ', '.', ['Glorieuses']],
      indice: 'Le pays est à reconstruire et la croissance est forte.',
      etapes: ['Pense aux villes détruites après la guerre.', 'Cherche la période de forte croissance qui suit.'],
    },
    {
      ...P.restriction,
      q: 'Que devient l’immigration de travail en 1974, quand l’économie va mal ?',
      a: 'elle est ralentie',
      wrong: [
        w('elle est multipliée par dix', 'La crise conduit au contraire à la freiner.'),
        w('elle devient obligatoire', 'Aucune règle ne la rend obligatoire.'),
        w('elle commence pour la première fois', 'L’immigration existe bien avant 1974.'),
      ],
      gap: ['En 1974, la montée du ', ' conduit à freiner l’immigration de travail.', ['chômage', 'chomage']],
      indice: 'La crise touche l’emploi.',
      etapes: ['Pense à la crise économique de 1974.', 'Cherche l’effet sur les arrivées de travailleurs.'],
    },
    {
      ...P.transformations,
      q: 'Comment appelle-t-on la hausse de la part des personnes âgées dans la population ?',
      a: 'le vieillissement de la population',
      wrong: [
        w('le baby-boom', 'Le baby-boom est une période où les naissances sont nombreuses.'),
        w('l’immigration', 'L’immigration désigne l’arrivée de personnes venues d’autres pays.'),
        w('le chômage', 'Le chômage concerne les personnes qui cherchent un emploi.'),
      ],
      gap: ['La part des personnes âgées augmente : c’est le ', ' de la population.', ['vieillissement']],
      indice: 'Le mot parle de l’âge.',
      etapes: [
        'Pense à une population où les personnes âgées sont plus nombreuses.',
        'Cherche le mot formé sur « vieux ».',
      ],
    },
    {
      ...P.babyboom,
      q: 'Quelle période de nombreuses naissances est terminée en 1974 ?',
      a: 'le baby-boom',
      wrong: [
        w('les Trente Glorieuses', 'Les Trente Glorieuses désignent une période de croissance économique.'),
        w('la guerre froide', 'La guerre froide oppose deux blocs.'),
        w('la Libération', 'La Libération a lieu en 1944.'),
      ],
      gap: ['En 1974, le ', ' est terminé : les naissances ont baissé.', ['baby-boom', 'baby boom', 'babyboom']],
      indice: 'Le mot anglais commence par « bébé ».',
      etapes: ['Pense à la baisse de la natalité depuis 1965.', 'Cherche le nom de la période précédente.'],
    },
    {
      ...P.mobilisations,
      q: 'Quel groupe de la société se mobilise en partie en 1968 ?',
      a: 'la jeunesse',
      wrong: [
        w('les seuls retraités', 'Le mouvement de 1968 est surtout lié aux jeunes.'),
        w('les seuls députés', 'Il s’agit d’une mobilisation dans la société.'),
        w('les rois d’Europe', 'La mobilisation concerne la société française.'),
      ],
      gap: ['En 1968, une partie de la ', ' se mobilise.', ['jeunesse']],
      indice: 'Ce groupe réunit les élèves et les étudiants.',
      etapes: ['Pense aux élèves et aux étudiants de 1968.', 'Cherche le nom qui désigne leur âge.'],
    },
    {
      ...P.mlf,
      q: 'Quel mouvement pour les femmes naît en 1970 ?',
      a: 'le Mouvement de libération des femmes (MLF)',
      wrong: [
        w('le Front de libération nationale (FLN)', 'Le FLN est un mouvement de la guerre d’Algérie.'),
        w('le Conseil national de la Résistance (CNR)', 'Le CNR date de la Seconde Guerre mondiale.'),
        w('le Rassemblement pour la République (RPR)', 'Le RPR est un parti politique.'),
      ],
      gap: ['Le MLF est le Mouvement de ', ' des femmes.', ['libération', 'liberation']],
      indice: 'Son nom parle de liberté.',
      etapes: ['Pense aux femmes qui se mobilisent après 1968.', 'Cherche le sigle qui parle des femmes.'],
    },
  ],
  paires3: [
    ['Loi Neuwirth', 'Contraception autorisée'],
    ['Loi Veil', 'IVG dépénalisée'],
    ['MLF', 'Mouvement de femmes'],
  ],
  paires5: [
    ['1965', 'Femme mariée libre de travailler'],
    ['1967', 'Loi Neuwirth'],
    ['1970', 'Autorité parentale'],
    ['1972', 'Égalité des salaires'],
    ['1974', 'Majorité à 18 ans'],
  ],
  ordre: {
    reperes: [
      'La femme mariée travaille sans l’accord de son mari',
      'La contraception est autorisée',
      'La majorité passe à 18 ans',
      'L’IVG est dépénalisée',
    ],
    reponse: 'travail, contraception, majorité, IVG',
    indice: 'Commence par la loi sur le travail des femmes mariées.',
    etapes: ['Place en premier la loi de 1965.', 'Range ensuite 1967, 1974 puis 1975.'],
  },
  libres: [
    {
      ...P.majorite,
      q: 'En quelle année la majorité passe-t-elle à 18 ans ?',
      accepted: annee('1974'),
      traps: [
        t('1968', '1968 est une année de mobilisation de la jeunesse.'),
        t('1981', '1981 est l’année de l’alternance.'),
      ],
      indice: 'C’est un an avant la loi Veil.',
      etapes: ['Pense à la loi Veil, votée en 1975.', 'Recule d’une année.'],
    },
    {
      ...P.neuwirth,
      q: 'Écris le nom de la loi de 1967 qui autorise la contraception.',
      accepted: NEUWIRTH,
      traps: [
        t('Veil', 'La loi Veil de 1975 concerne l’IVG.'),
        t('Roudy', 'La loi Roudy de 1983 concerne l’égalité au travail.'),
      ],
      indice: 'Elle est votée huit ans avant la loi sur l’IVG.',
      etapes: ['Distingue la loi de 1967 et celle de 1975.', 'Écris le nom de la plus ancienne.'],
    },
    {
      ...P.veil,
      q: 'Écris le nom de la ministre dont la loi de 1975 dépénalise l’IVG.',
      accepted: VEIL,
      traps: [
        t('Neuwirth', 'Neuwirth est le nom de la loi de 1967.'),
        t('Roudy', 'Roudy est ministre des droits de la femme après 1981.'),
      ],
      indice: 'Elle est ministre de la Santé en 1974.',
      etapes: ['Pense à la ministre de la Santé de 1974.', 'Écris son nom de famille.'],
    },
    {
      ...P.autoriteParentale,
      q: 'Quelle expression remplace la « puissance paternelle » en 1970 ?',
      accepted: AUTORITE,
      traps: [
        t('chef de famille', 'La loi de 1970 supprime justement ce statut.'),
        t('majorité civile', 'La majorité civile est l’âge adulte.'),
      ],
      indice: 'Elle appartient aux deux parents.',
      etapes: ['Pense au rôle commun du père et de la mère.', 'Écris les deux mots : un nom puis un adjectif.'],
    },
    {
      ...P.loi1965,
      q: 'En quelle année la femme mariée peut-elle travailler sans l’autorisation de son mari ?',
      accepted: annee('1965'),
      traps: [
        t('1944', '1944 est l’année du droit de vote des femmes.'),
        t('1975', '1975 est l’année de la loi Veil.'),
      ],
      indice: 'La loi réforme les règles du mariage, avant 1970.',
      etapes: ['Range les grandes lois : 1965, 1970, 1975.', 'Choisis la plus ancienne des trois.'],
    },
    {
      ...P.mlf,
      q: 'Écris le sigle du mouvement de femmes né en 1970.',
      accepted: MLF,
      traps: [t('FLN', 'Le FLN combat en Algérie.'), t('CNR', 'Le CNR date de la Résistance.')],
      indice: 'Ce mouvement naît en août 1970, avec un nom lié à la liberté.',
      etapes: ['Pense au nom complet du mouvement.', 'Garde les initiales des mots principaux.'],
    },
  ],
  docs: [
    {
      title: 'Des droits nouveaux dans la famille',
      lines: [
        'En 1965, une loi permet à la femme mariée de travailler sans l’accord de son mari.',
        'En 1967, une loi autorise un moyen d’éviter une grossesse non voulue.',
        'En 1970, le père n’est plus le seul à diriger la famille.',
        'En 1975, une ministre défend la loi qui dépénalise l’IVG.',
      ],
      qs: [
        {
          ...P.neuwirth,
          q: 'Quel mot regroupe tous les moyens du type cité à la ligne 2 ?',
          accepted: CONTRACEPTION,
          traps: [
            t('IVG', 'L’IVG interrompt une grossesse : la ligne 2 parle de l’éviter.'),
            t('divorce', 'Le divorce met fin à un mariage.'),
          ],
          indice: 'La loi Neuwirth l’autorise.',
          etapes: ['Relis la ligne 2 : il s’agit d’éviter une grossesse.', 'Cherche le mot lié à la loi Neuwirth.'],
        },
        {
          ...P.autoriteParentale,
          q: 'Comment appelle-t-on le pouvoir partagé de la ligne 3 ?',
          accepted: AUTORITE,
          traps: [
            t('puissance paternelle', 'C’est l’ancien nom, supprimé en 1970.'),
            t('majorité civile', 'La majorité civile est l’âge adulte.'),
          ],
          indice: 'Le père et la mère l’exercent ensemble.',
          etapes: ['Relis la ligne 3 : le père n’est plus seul.', 'Écris le nom du pouvoir des deux parents.'],
        },
        {
          ...P.veil,
          q: 'Écris le nom de la ministre de la ligne 4.',
          accepted: VEIL,
          traps: [
            t('Neuwirth', 'Neuwirth est lié à la loi de 1967.'),
            t('Debré', 'Debré prépare la Constitution de 1958.'),
          ],
          indice: 'La loi porte son nom.',
          etapes: ['Relis la ligne 4 : il s’agit de la loi sur l’IVG.', 'Écris le nom de la ministre de la Santé.'],
        },
      ],
    },
    {
      title: 'Une société qui change',
      lines: [
        'Après 1945, la reconstruction demande des travailleurs venus d’autres pays.',
        'Les jeunes restent plus longtemps à l’école.',
        'En 1968, une partie de la jeunesse se mobilise.',
        'En 1974, l’économie va mal et de plus en plus de gens cherchent un emploi.',
      ],
      qs: [
        {
          ...P.immigration60,
          q: 'Quel mot désigne l’arrivée de personnes venues d’autres pays, comme à la ligne 1 ?',
          accepted: IMMIGRATION,
          traps: [
            t('émigration', 'L’émigration est le départ d’un pays : ici, on arrive en France.'),
            t('reconstruction', 'La reconstruction est la cause de ces arrivées.'),
          ],
          indice: 'Le mot commence par « im », comme « importer ».',
          etapes: ['Relis la ligne 1 : des travailleurs arrivent.', 'Cherche le mot des arrivées, et non des départs.'],
        },
        {
          ...P.babyboom,
          q: 'Comment appelle-t-on la situation des gens de la ligne 4 qui cherchent un emploi ?',
          accepted: CHOMAGE,
          traps: [
            t('immigration', 'L’immigration désigne des arrivées de personnes.'),
            t('vieillissement', 'Le vieillissement concerne l’âge de la population.'),
          ],
          indice: 'Ce mot désigne le manque d’emploi.',
          etapes: ['Relis la ligne 4 : repère les gens sans emploi.', 'Écris le nom de cette situation.'],
        },
        {
          ...P.majorite,
          q: 'La même année que la ligne 4, à quel âge devient-on majeur ?',
          accepted: DIX_HUIT,
          traps: [
            t('21', '21 ans est l’ancien âge de la majorité.'),
            t('16', '16 ans est la fin de la scolarité obligatoire.'),
          ],
          indice: 'Cet âge est resté le même depuis.',
          etapes: ['Repère l’année de la ligne 4.', 'Souviens-toi de la loi sur la majorité de cette année.'],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionGuidee[] = [refonder, cinquieme, societe];

export const SKILLS: readonly Skill[] = NOTIONS.map((n) =>
  notionGuidee(n, SOURCE, CREDIT, { source: PROGRAMME, version: 1 }),
);
