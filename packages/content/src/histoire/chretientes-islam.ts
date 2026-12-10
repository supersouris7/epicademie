import type { Sens, Skill } from '../types.ts';
import { notionGuidee, type FaitGuide, type LibreGuide, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './chretientes-islam-sources.ts';

/**
 * 5e, thème 1 « Chrétientés et islam (VIe-XIIIe siècles), des mondes en contact » (lot hi-5e-01, repassé par
 * rp-hi-5e-01). Chaque fait cite le programme du cycle 4 ou la ressource d'accompagnement Éduscol du thème ; les textes
 * à lire du niveau 5 sont écrits pour l'exercice. Chaque explication tient en 3 bulles qui disent quoi faire ; la
 * dernière donne la réponse en gras.
 */
export const SOURCE = 'cycle4-2020';

const PROG = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de cinquième';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de cinquième.';

type Paires = readonly (readonly [string, string])[];
type Etapes = readonly [string, string];

const wrong = (...w: Paires) => w.map(([label, why]) => ({ label, why }));

/** Fait cité : question à choix et texte à trou. */
const fait = (preuve: Preuve, f: Omit<FaitGuide, keyof Preuve>): FaitGuide => ({ ...preuve, ...f });

/** Réponse à écrire (niveaux 4 et 5). */
const libre = (
  preuve: Preuve,
  { erreurs, ...l }: Omit<LibreGuide, keyof Preuve | 'traps'> & { readonly erreurs: Paires },
): LibreGuide => ({
  ...preuve,
  ...l,
  traps: erreurs.map(([text, why]) => ({ text, why })),
});

/** Chaque écriture avec et sans article : `avec('calife', 'le')`. */
const avec = (mot: string, ...articles: readonly string[]) => [mot, ...articles.map((a) => `${a} ${mot}`)];

/** Les écritures d'une année. */
const annee = (n: string) => [n, `en ${n}`, `l’an ${n}`, `en l’an ${n}`];

/** Repère daté d'une remise en ordre : la date sert de contrôle (test de cohérence de la frise). */
export interface Repere extends Preuve {
  readonly label: string;
  readonly date: string;
}

const ordre = (reperes: readonly Repere[], reponse: string, indice: string, etapes: Etapes) => ({
  reperes: reperes.map((r) => r.label),
  reponse,
  indice,
  etapes,
});

const CONSIGNE_SIECLES = 'Compare d’abord les siècles, puis les années.';

// ——— Notion 1 : Byzance et l'Europe carolingienne ———

export const REPERES_BYZANCE: readonly Repere[] = [
  { ...P.justinien, label: 'Règne de Justinien (527-565)', date: '527-565' },
  { ...P.couronnement, label: 'Couronnement impérial de Charlemagne (800)', date: '800' },
  { ...P.verdun, label: 'Traité de Verdun (843)', date: '843' },
  { ...P.otton, label: 'Otton Ier restaure la dignité impériale (962)', date: '962' },
];

const SENS_BYZANCE: Sens = {
  type: 'savais-tu',
  text: 'En 800, Charlemagne reprend le titre « d’Auguste » en se faisant couronner empereur.',
  source: P.couronnement.source,
  citation: P.couronnement.quote,
};

const byzance: NotionGuidee = {
  id: 'h5-byzance-carolingiens',
  title: 'Byzance et l’Europe carolingienne',
  sens: SENS_BYZANCE,
  memo: [
    'À Constantinople, l’empereur de l’**empire byzantin** porte le titre de **basileus** et nomme le **patriarche**.',
    'En 800, **Charlemagne** est couronné empereur ; son empire **carolingien** est partagé en 843 à Verdun.',
    'En 962, Otton Ier restaure la dignité impériale : c’est le début du **Saint-Empire romain germanique**.',
  ],
  faits: [
    fait(P.couronnement, {
      q: 'En quelle année Charlemagne est-il couronné empereur ?',
      a: '800',
      wrong: wrong(
        ['1258', '1258 est l’année de la prise de Bagdad par les Mongols, qui clôt la période.'],
        ['622', '622 est l’année de l’Hégire, début de l’ère musulmane.'],
        ['843', 'En 843, le traité de Verdun partage l’empire : c’est après le règne de Charlemagne.'],
      ),
      gap: ['Charlemagne est couronné empereur en ', ' : il reprend le titre d’Auguste.', ['800', 'l’an 800']],
      indice: 'Cette année précède le partage de l’empire carolingien.',
      etapes: [
        'Repère le titre : Charlemagne reprend celui d’Auguste, porté par les empereurs romains.',
        'Rappelle-toi que ce couronnement a lieu avant le traité de Verdun (843).',
      ],
    }),
    fait(P.basileus, {
      q: 'Quel titre porte l’empereur à Constantinople ?',
      a: 'basileus',
      wrong: wrong(
        ['calife', 'Le calife est le « successeur » de Muhammad, dans le monde musulman.'],
        ['pape', 'Le pape est le chef de l’Église d’Occident, à Rome : ce n’est pas un empereur.'],
        ['patriarche', 'Le patriarche est le chef religieux de Constantinople ; l’empereur le nomme.'],
      ),
      gap: ['À Constantinople, l’empereur porte le titre de ', '.', ['basileus', 'basiléus']],
      indice: 'Ce titre grec vient de celui d’Auguste, repris à Constantinople.',
      etapes: [
        'Repère la question : il s’agit de l’Orient, pas de l’Occident de Charlemagne.',
        'Rappelle-toi que le titre d’Auguste devient à Constantinople celui de basileus.',
      ],
    }),
    fait(P.justinien, {
      q: 'Quel empereur, au VIe siècle, tente une dernière fois de reconstituer l’unité de l’empire romain ?',
      a: 'Justinien',
      wrong: wrong(
        ['Haroun al-Rachid', 'Haroun al-Rachid est un calife abbasside de Bagdad, pas un empereur.'],
        ['Otton Ier', 'Otton Ier restaure la dignité impériale en Occident en 962, bien après le VIe siècle.'],
        ['Charlemagne', 'Charlemagne est couronné en 800, en Occident : il ne règne pas au VIe siècle.'],
      ),
      gap: ['Au VIe siècle, l’empereur ', ' tente de reconstituer l’unité de l’empire romain.', ['Justinien']],
      indice: 'Cherche l’empereur qui ouvre la période étudiée, entre 527 et 565.',
      etapes: [
        'Repère le siècle : le VIe siècle est le plus ancien de la liste.',
        'Cherche l’empereur de Constantinople qui règne de 527 à 565.',
      ],
    }),
    fait(P.verdun, {
      q: 'Quel traité partage l’empire carolingien en 843 ?',
      a: 'le traité de Verdun',
      wrong: wrong(
        ['l’édit de Nantes', 'L’édit de Nantes est associé à Henri IV, à la fin du XVIe siècle.'],
        ['le concile de Nicée', 'Le concile de Nicée (325) réunit des évêques : ce n’est pas un traité.'],
        ['le traité d’Aix-la-Chapelle', 'Aix-la-Chapelle est la ville du palais de Charlemagne, pas celle du partage.'],
      ),
      gap: ['En 843, le traité de ', ' partage l’empire carolingien.', ['Verdun']],
      indice: 'Le nom du traité est celui d’une ville de l’est de la France actuelle.',
      etapes: [
        'Repère la date : 843 vient après la mort de Charlemagne.',
        'Rappelle-toi que le morcellement de l’empire est effectif à cette date, au traité de Verdun.',
      ],
    }),
    fait(P.aix, {
      q: 'Dans quelle ville se trouve le palais de Charlemagne, qui montre le lien entre religion et pouvoir ?',
      a: 'Aix-la-Chapelle',
      wrong: wrong(
        ['Bagdad', 'Bagdad est la capitale des califes abbassides.'],
        ['Constantinople', 'Constantinople est la ville du basileus, l’empereur byzantin.'],
        ['Damas', 'Damas est la capitale des califes omeyyades.'],
      ),
      gap: ['Charlemagne gouverne depuis son palais d’', '.', ['Aix-la-Chapelle', 'Aix la Chapelle', 'Aix']],
      indice: 'Cette ville est la résidence de l’empereur des Francs.',
      etapes: [
        'Repère la question : il s’agit de l’Occident, celui des Francs.',
        'Cherche la ville du palais de Charlemagne, où religion et pouvoir sont liés.',
      ],
    }),
    fait(P.patriarche, {
      q: 'Dans l’empire byzantin, qui nomme le patriarche de Constantinople ?',
      a: 'l’empereur byzantin',
      wrong: wrong(
        ['le calife', 'Le calife gouverne le monde musulman, pas l’Église de Constantinople.'],
        ['le pape', 'Le pape est le chef de l’Église d’Occident ; à Constantinople, l’empereur nomme le patriarche.'],
        ['les évêques d’Occident', 'Les évêques d’Occident sont liés au pape, à Rome, pas à Constantinople.'],
      ),
      gap: ['Le patriarche de Constantinople, soumis au pouvoir, est nommé par l’', ' byzantin.', ['empereur']],
      indice: 'À Constantinople, le chef de l’État est aussi le vrai chef religieux.',
      etapes: [
        'Repère la question : il s’agit de l’Orient, avec son empereur et son patriarche.',
        'Rappelle-toi que l’empereur est le vrai chef religieux : le patriarche lui est soumis.',
      ],
    }),
    fait(P.otton, {
      q: 'Qui restaure la dignité impériale en Occident en 962 ?',
      a: 'Otton Ier',
      wrong: wrong(
        ['Justinien', 'Justinien règne à Constantinople au VIe siècle.'],
        ['Héraclius', 'Héraclius est un empereur byzantin : il prend le titre de basileus, en Orient.'],
        ['Louis le Pieux', 'Louis le Pieux est l’héritier de Charlemagne, au IXe siècle, avant le partage.'],
      ),
      gap: [
        'En 962, ',
        ' restaure la dignité impériale : c’est le début du Saint-Empire romain germanique.',
        ['Otton Ier', 'Otton 1er', 'Otton I', 'Otton'],
      ],
      indice: 'Le Saint-Empire romain germanique commence avec lui.',
      etapes: [
        'Repère la date : 962 vient après le partage de l’empire carolingien.',
        'Cherche qui restaure alors la dignité impériale : c’est le début du Saint-Empire.',
      ],
    }),
    fait(P.pertes, {
      q: 'Au VIIᵉ siècle, les Arabes conquièrent une partie de l’Empire byzantin. Quelles régions les Byzantins perdent-ils ?',
      a: 'la Syrie, l’Égypte et toute l’Afrique',
      wrong: wrong(
        ['la Chine et l’Inde', 'La Chine et l’Inde n’ont jamais fait partie de l’empire byzantin.'],
        ['la Gaule et la Germanie', 'La Gaule et la Germanie appartiennent à l’Occident, celui des Francs.'],
        ['Constantinople et ses environs', 'Constantinople reste la capitale de l’empire byzantin.'],
      ),
      gap: [
        'La conquête arabe fait perdre à l’empire byzantin la Syrie, l’',
        ' et toute l’Afrique.',
        ['Égypte', 'Egypte'],
      ],
      indice: 'Ces terres sont à l’est et au sud de la Méditerranée.',
      etapes: [
        'Repère l’événement : la conquête arabe frappe l’empire byzantin.',
        'Retiens que l’empire perd trois ensembles : la Syrie, l’Égypte et l’Afrique.',
      ],
    }),
  ],
  paires3: [
    ['Le basileus', 'Titre de l’empereur à Constantinople'],
    ['Aix-la-Chapelle', 'Ville du palais de Charlemagne'],
    ['Le traité de Verdun', 'Partage de l’empire carolingien'],
  ],
  paires5: [
    ['Justinien', 'Empereur à Constantinople de 527 à 565'],
    ['Charlemagne', 'Couronné empereur en 800'],
    ['La conquête arabe', 'Fait perdre à Byzance la Syrie et l’Égypte'],
    ['Otton Ier', 'Restaure la dignité impériale en 962'],
    ['Le patriarche', 'Chef religieux nommé par l’empereur byzantin'],
  ],
  ordre: ordre(REPERES_BYZANCE, 'Justinien, Charlemagne, Verdun, puis Otton Ier', CONSIGNE_SIECLES, [
    'Place d’abord le VIe siècle, le plus ancien.',
    'Compare ensuite 800, 843 et 962.',
  ]),
  libres: [
    libre(P.basileus, {
      q: 'Quel titre l’empereur porte-t-il à Constantinople ? (un mot)',
      accepted: [...avec('basileus', 'le'), ...avec('basiléus', 'le')],
      erreurs: [
        ['calife', 'Le calife est le « successeur » de Muhammad, dans le monde musulman.'],
        ['Auguste', 'Auguste est le titre romain ; à Constantinople, il devient celui de basileus.'],
      ],
      indice: 'Ce titre vient du grec ; il succède à celui d’Auguste.',
      etapes: [
        'Repère la question : il s’agit de l’empereur de l’Orient.',
        'Rappelle-toi que le titre d’Auguste devient, à Constantinople, celui de basileus.',
      ],
    }),
    libre(P.couronnement, {
      q: 'En quelle année a lieu le couronnement impérial de Charlemagne ?',
      accepted: annee('800'),
      erreurs: [
        ['843', '843 est l’année du traité de Verdun, qui partage l’empire.'],
        ['962', '962 est l’année où Otton Ier restaure la dignité impériale.'],
      ],
      indice: 'Charlemagne reprend le titre d’Auguste cette année-là.',
      etapes: [
        'Repère que le couronnement vient avant le partage de 843.',
        'Cherche une année ronde, à la charnière de deux siècles.',
      ],
    }),
    libre(P.verdun, {
      q: 'Dans quelle ville est signé le traité qui partage l’empire carolingien en 843 ? (un nom)',
      accepted: avec('Verdun', 'à'),
      erreurs: [
        ['Aix-la-Chapelle', 'Aix-la-Chapelle est la ville du palais de Charlemagne.'],
        ['Constantinople', 'Constantinople est la capitale de l’empire byzantin.'],
      ],
      indice: 'Le traité porte le nom de cette ville.',
      etapes: [
        'Repère la date : 843, après la mort de Charlemagne.',
        'Rappelle-toi le nom du traité : il donne celui de la ville.',
      ],
    }),
    libre(P.justinien, {
      q: 'Quel empereur ouvre la période étudiée, au VIe siècle ? (un nom)',
      accepted: ['Justinien', 'l’empereur Justinien', 'Justinien Ier', 'Justinien 1er'],
      erreurs: [
        ['Charlemagne', 'Charlemagne est couronné en 800 : il règne à la fin du VIIIe siècle et au IXe.'],
        ['Otton', 'Otton Ier restaure la dignité impériale en 962, au Xe siècle.'],
      ],
      indice: 'Son règne dure de 527 à 565.',
      etapes: [
        'Repère le siècle : le VIe est le plus ancien de la période.',
        'Cherche l’empereur de Constantinople qui règne alors.',
      ],
    }),
  ],
  docs: [
    {
      title: 'Charlemagne, empereur en Occident',
      lines: [
        'En 800, Charlemagne, roi des Francs, est couronné empereur.',
        'Il reprend le titre d’Auguste, porté autrefois par les empereurs romains.',
        'Depuis son palais d’Aix-la-Chapelle, il gouverne un vaste empire chrétien.',
        'Pour contrôler ce territoire, il s’appuie sur des représentants du pouvoir central.',
        'Après lui, l’empire est partagé : le partage devient effectif en 843.',
      ],
      qs: [
        libre(P.couronnement, {
          q: 'Quel titre romain Charlemagne reprend-il, à la ligne 2 ? (un mot)',
          accepted: [...avec('Auguste', 'd’', 'le titre d’'), 'Augustus'],
          erreurs: [
            ['basileus', 'Le basileus est le titre de l’empereur à Constantinople, pas celui que reprend Charlemagne.'],
            ['calife', 'Le calife est le successeur de Muhammad, pas un titre romain.'],
          ],
          indice: 'Relis la ligne 2 : le titre était porté par les empereurs romains.',
          etapes: [
            'Relis la ligne 2 : elle nomme le titre repris.',
            'Cherche le titre des empereurs romains, que Charlemagne reprend.',
          ],
        }),
        libre(P.representants, {
          q: 'Sur qui Charlemagne s’appuie-t-il pour contrôler son territoire ? (ligne 4)',
          accepted: [
            'des représentants du pouvoir central',
            'les représentants du pouvoir central',
            'représentants du pouvoir central',
            'ses représentants',
            'des représentants',
            'représentants',
          ],
          erreurs: [
            ['le basileus', 'Le basileus règne en Orient, pas sur l’empire de Charlemagne.'],
            ['le calife', 'Le texte ne parle pas de calife : relis la ligne 4.'],
          ],
          indice: 'Relis la ligne 4 : ils agissent au nom de l’empereur.',
          etapes: [
            'Relis la ligne 4 : elle dit comment gouverner un si vaste territoire.',
            'Repère le groupe qui relaie le pouvoir central.',
          ],
        }),
        libre(P.verdun, {
          q: 'En quelle année le partage de l’empire devient-il effectif ? (ligne 5)',
          accepted: annee('843'),
          erreurs: [
            ['800', '800 est l’année du couronnement de Charlemagne, pas celle du partage.'],
            ['962', '962 est l’année où Otton Ier restaure la dignité impériale.'],
          ],
          indice: 'Relis la ligne 5 : la date est celle du traité de Verdun.',
          etapes: [
            'Relis la ligne 5 : elle parle du partage de l’empire.',
            'Repère la date donnée à la fin de la ligne.',
          ],
        }),
      ],
    },
    {
      title: 'Constantinople, ville du basileus',
      lines: [
        'À Constantinople, l’empereur porte le titre de basileus.',
        'Son palais se dresse près d’une grande basilique.',
        'Le basileus nomme le patriarche de Constantinople, qui lui est soumis.',
        'Avec la conquête arabe, l’empire perd la Syrie, l’Égypte et toute l’Afrique.',
      ],
      qs: [
        libre(P.basileus, {
          q: 'Quel titre porte l’empereur, à la ligne 1 ? (un mot)',
          accepted: [...avec('basileus', 'le'), ...avec('basiléus', 'le')],
          erreurs: [
            ['calife', 'Le calife est le successeur de Muhammad, dans le monde musulman.'],
            ['patriarche', 'Le patriarche est nommé par l’empereur : ce n’est pas son titre.'],
          ],
          indice: 'Relis la ligne 1 : le titre est un mot grec.',
          etapes: ['Relis la ligne 1 : elle nomme le titre de l’empereur.', 'Repère le mot qui suit « le titre de ».'],
        }),
        libre(P.patriarche, {
          q: 'D’après la ligne 3, qui nomme le patriarche de Constantinople ?',
          accepted: [...avec('basileus', 'le'), ...avec('empereur', 'l’', 'le'), 'l’empereur byzantin', 'le basiléus'],
          erreurs: [
            ['le pape', 'Le pape est à Rome ; ligne 3, c’est le basileus qui nomme le patriarche.'],
            ['le calife', 'Le calife gouverne le monde musulman, pas l’Église de Constantinople.'],
          ],
          indice: 'Relis la ligne 3 : celui qui nomme est aussi celui qui porte la couronne.',
          etapes: [
            'Relis la ligne 3 : elle dit qui nomme le patriarche.',
            'Repère la personne dont le patriarche dépend.',
          ],
        }),
        libre(P.pouvoirReligion, {
          q: 'Le palais est près de la basilique : le pouvoir est lié à quoi ? (un mot)',
          accepted: [
            'religion',
            'la religion',
            'l’Église',
            'Église',
            'l’église',
            'église',
            'culte',
            'le culte',
            'foi',
            'la foi',
          ],
          erreurs: [
            ['commerce', 'Le texte ne parle pas du commerce : une basilique est un lieu de culte chrétien.'],
            ['armée', 'Le texte ne parle pas de l’armée : la basilique est liée au culte.'],
          ],
          indice: 'Pense à ce qu’on fait dans une basilique.',
          etapes: [
            'Relis la ligne 2 : le palais est tout près d’une basilique.',
            'Cherche ce que la basilique représente : un lieu de culte, donc la religion.',
          ],
        }),
      ],
    },
  ],
};

// ——— Notion 2 : de la naissance de l'islam à la prise de Bagdad ———

export const REPERES_ISLAM: readonly Repere[] = [
  { ...P.hegire, label: 'L’Hégire, début de l’ère musulmane (622)', date: '622' },
  { ...P.omeyyades, label: 'Fin de la domination des Omeyyades (750)', date: '750' },
  { ...P.couronnement, label: 'Couronnement impérial de Charlemagne (800)', date: '800' },
  { ...P.bagdad, label: 'Prise de Bagdad par les Mongols (1258)', date: '1258' },
];

const SENS_ISLAM: Sens = {
  type: 'savais-tu',
  text: 'Le mot « calife » veut dire « successeur » : celui qui se réclame de l’héritage de Muhammad.',
  source: P.calife.source,
  citation: P.calife.quote,
};

const islam: NotionGuidee = {
  id: 'h5-islam-bagdad',
  title: 'De la naissance de l’islam à la prise de Bagdad',
  sens: SENS_ISLAM,
  memo: [
    'En 622, l’**Hégire** ouvre l’ère musulmane ; le **calife** (« successeur ») se réclame de l’héritage de Muhammad.',
    'À propos d’Ali naît l’opposition entre **sunnites** et **chiites** ; les **Omeyyades** règnent depuis Damas, puis les **Abbassides** depuis Bagdad.',
    'En 1258, les **Mongols** prennent Bagdad et mettent fin à la puissance du **califat** abbasside.',
  ],
  faits: [
    fait(P.hegire, {
      q: 'Quelle année marque l’Hégire et le début de l’ère musulmane ?',
      a: '622',
      wrong: wrong(
        ['1258', '1258 est l’année de la prise de Bagdad par les Mongols.'],
        ['800', '800 est l’année du couronnement impérial de Charlemagne.'],
        ['750', 'En 750, les Abbassides remplacent les Omeyyades : c’est plus tard.'],
      ),
      gap: ['En ', ', l’Hégire marque le début de l’ère musulmane.', ['622']],
      indice: 'C’est la plus ancienne des dates de ce thème, après Justinien.',
      etapes: [
        'Repère le mot « début » : l’Hégire ouvre l’ère musulmane.',
        'Cherche la date la plus ancienne parmi les propositions.',
      ],
    }),
    fait(P.calife, {
      q: 'Que signifie le mot « calife » ?',
      a: 'successeur',
      wrong: wrong(
        ['empereur', 'L’empereur à Constantinople s’appelle basileus ; calife veut dire « successeur ».'],
        ['marchand', 'Le calife n’est pas un marchand : c’est le successeur de Muhammad.'],
        ['traducteur', 'Les traducteurs transmettent des textes ; calife veut dire « successeur ».'],
      ),
      gap: ['Le mot « calife » signifie « ', ' » : le calife se réclame de l’héritage de Muhammad.', ['successeur']],
      indice: 'Le calife vient après Muhammad.',
      etapes: [
        'Relis la phrase : le calife se réclame de l’héritage de Muhammad.',
        'Cherche le mot qui dit « celui qui vient après lui ».',
      ],
    }),
    fait(P.ali, {
      q: 'À propos de quel calife naissent les divisions entre musulmans ?',
      a: 'Ali',
      wrong: wrong(
        ['Justinien', 'Justinien est un empereur byzantin du VIe siècle, pas un calife.'],
        ['Saladin', 'Saladin échange des lettres avec Richard Cœur de Lion, bien plus tard que les débuts de l’islam.'],
        ['Haroun al-Rachid', 'Haroun al-Rachid est un calife abbasside, contemporain de Charlemagne : bien plus tard.'],
      ),
      gap: [
        'Les divisions entre musulmans naissent à propos du quatrième calife, ',
        ', cousin et gendre de Muhammad.',
        ['Ali'],
      ],
      indice: 'Il est le cousin et le gendre de Muhammad.',
      etapes: [
        'Repère le rang : on cherche le quatrième calife.',
        'Retiens qu’il est le cousin et le gendre de Muhammad ; sunnites et chiites s’opposent à son sujet.',
      ],
    }),
    fait(P.omeyyades, {
      q: 'Quelle est la capitale de la dynastie des Omeyyades ?',
      a: 'Damas',
      wrong: wrong(
        ['Aix-la-Chapelle', 'Aix-la-Chapelle est la ville du palais de Charlemagne.'],
        ['Constantinople', 'Constantinople est la capitale de l’empire byzantin.'],
        ['Bagdad', 'Bagdad est la capitale des Abbassides, qui succèdent aux Omeyyades.'],
      ),
      gap: ['Les Omeyyades dominent le monde musulman jusqu’en 750 depuis leur capitale, ', '.', ['Damas']],
      indice: 'Retiens le couple : les Omeyyades d’abord, les Abbassides ensuite.',
      etapes: [
        'Repère la période : les Omeyyades dominent jusqu’en 750.',
        'Rappelle-toi que leur capitale est Damas ; Bagdad vient après, avec les Abbassides.',
      ],
    }),
    fait(P.abbassides, {
      q: 'Quelle dynastie s’impose après les Omeyyades et reste au pouvoir jusqu’en 1258 ?',
      a: 'les Abbassides',
      wrong: wrong(
        ['les Carolingiens', 'Les Carolingiens sont la dynastie de Charlemagne, en Occident.'],
        ['les Mongols', 'Les Mongols prennent Bagdad en 1258 : ils mettent fin à la puissance abbasside.'],
        ['les Omeyyades', 'Les Omeyyades dominent jusqu’en 750 : ce sont eux que les Abbassides remplacent.'],
      ),
      gap: [
        'Après 750, la dynastie des ',
        ' s’impose ; elle reste au pouvoir jusqu’en 1258.',
        ['Abbassides', 'Abbasides'],
      ],
      indice: 'Leur capitale est Bagdad.',
      etapes: [
        'Repère les deux dates : 750 marque le changement, 1258 la fin.',
        'Cherche la dynastie qui gouverne depuis Bagdad entre ces deux dates.',
      ],
    }),
    fait(P.bagdad, {
      q: 'Qui prend Bagdad en 1258 ?',
      a: 'les Mongols',
      wrong: wrong(
        ['les Francs', 'Les Francs sont le peuple de Charlemagne, en Occident.'],
        ['les Byzantins', 'Les Byzantins ne prennent pas Bagdad : ce sont les Mongols.'],
        ['les Omeyyades de Cordoue', 'Les Omeyyades de Cordoue gouvernent la péninsule Ibérique, loin de Bagdad.'],
      ),
      gap: ['En 1258, les ', ' prennent Bagdad.', ['Mongols']],
      indice: 'Cette prise de ville ferme la période étudiée.',
      etapes: [
        'Repère la date : 1258 est la dernière du thème.',
        'Retiens que cette prise de Bagdad met fin à la puissance du califat abbasside.',
      ],
    }),
    fait(P.cordoue, {
      q: 'Où un Omeyyade rescapé fonde-t-il un nouvel État ?',
      a: 'à Cordoue',
      wrong: wrong(
        ['à Constantinople', 'Constantinople est la capitale de l’empire byzantin.'],
        ['à Aix-la-Chapelle', 'Aix-la-Chapelle est la ville du palais de Charlemagne.'],
        ['à Bagdad', 'Bagdad est la capitale des Abbassides, les vainqueurs des Omeyyades.'],
      ),
      gap: ['Un Omeyyade rescapé fonde un nouvel État à ', '.', ['Cordoue']],
      indice: 'Cette ville se trouve dans la péninsule Ibérique.',
      etapes: [
        'Repère l’événement : les Omeyyades sont vaincus en 750.',
        'Cherche la ville où un rescapé de cette défaite fonde un nouvel État.',
      ],
    }),
    fait(P.territoire, {
      q: 'Jusqu’où s’étend le territoire dominé par les Omeyyades ?',
      a: 'de l’Indus à la péninsule Ibérique',
      wrong: wrong(
        ['de la Chine au Japon', 'La Chine et le Japon sont hors du monde musulman étudié.'],
        ['de la Gaule à la Germanie', 'La Gaule et la Germanie forment l’empire de Charlemagne.'],
        ['de Damas à Bagdad seulement', 'Ce territoire est immense : il va bien au-delà de Damas et de Bagdad.'],
      ),
      gap: ['Le territoire omeyyade va de l’', ' à la péninsule Ibérique.', ['Indus']],
      indice: 'Ce territoire est immense : il va d’un fleuve de l’est jusqu’à l’ouest de l’Europe.',
      etapes: [
        'Repère l’adjectif « immense » : le territoire est très étendu.',
        'Cherche son point de départ à l’est (un fleuve) et son arrivée à l’ouest.',
      ],
    }),
  ],
  paires3: [
    ['Le calife', 'Successeur de Muhammad'],
    ['Damas', 'Capitale des Omeyyades'],
    ['Bagdad', 'Capitale des Abbassides'],
  ],
  paires5: [
    ['L’Hégire', 'Début de l’ère musulmane (622)'],
    ['Ali', 'Quatrième calife, cousin et gendre de Muhammad'],
    ['Les Omeyyades', 'Dynastie qui domine jusqu’en 750'],
    ['Les Abbassides', 'Dynastie au pouvoir jusqu’en 1258'],
    ['Les Mongols', 'Prennent Bagdad en 1258'],
  ],
  ordre: ordre(REPERES_ISLAM, 'l’Hégire, 750, Charlemagne, puis la prise de Bagdad', CONSIGNE_SIECLES, [
    'Place d’abord 622, la plus ancienne, puis 750.',
    'Compare ensuite 800 et 1258.',
  ]),
  libres: [
    libre(P.calife, {
      q: 'Quel titre, qui signifie « successeur », porte celui qui se réclame de l’héritage de Muhammad ? (un mot)',
      accepted: [...avec('calife', 'le', 'un'), ...avec('khalife', 'le', 'un')],
      erreurs: [
        ['basileus', 'Le basileus est l’empereur à Constantinople.'],
        ['imam', 'Pour les chiites, Ali est le premier imam ; le titre qui veut dire « successeur » est calife.'],
      ],
      indice: 'Ce mot est aussi celui du chef du califat.',
      etapes: [
        'Relis la définition : « successeur » de Muhammad.',
        'Cherche le titre porté par ce successeur dans le monde musulman.',
      ],
    }),
    libre(P.bagdad, {
      q: 'En quelle année les Mongols prennent-ils Bagdad ?',
      accepted: annee('1258'),
      erreurs: [
        ['750', 'En 750, les Abbassides remplacent les Omeyyades.'],
        ['622', '622 est l’année de l’Hégire.'],
      ],
      indice: 'C’est la date qui clôt la période étudiée.',
      etapes: [
        'Repère la place de l’événement : il met fin au califat abbasside.',
        'Cherche la date la plus récente du thème.',
      ],
    }),
    libre(P.capitaleAbbassides, {
      q: 'Quelle ville est la capitale des Abbassides ? (un nom)',
      accepted: avec('Bagdad', 'à').concat(['Baghdad']),
      erreurs: [
        ['Damas', 'Damas est la capitale des Omeyyades, avant 750.'],
        ['Cordoue', 'Cordoue est la ville où un Omeyyade rescapé fonde un nouvel État.'],
      ],
      indice: 'C’est aussi la ville prise par les Mongols en 1258.',
      etapes: [
        'Repère la dynastie : les Abbassides succèdent aux Omeyyades.',
        'Rappelle-toi leur capitale : celle que les Mongols prennent en 1258.',
      ],
    }),
    libre(P.chiites, {
      q: 'Pour quel groupe de musulmans Ali est-il le premier imam ? (un mot)',
      accepted: [...avec('chiites', 'les'), 'chiite'],
      erreurs: [
        ['sunnites', 'Sunnites et chiites s’opposent à propos d’Ali ; les chiites voient en lui le premier imam.'],
        ['Omeyyades', 'Les Omeyyades sont une dynastie de califes, pas un courant de l’islam.'],
      ],
      indice: 'Il y a deux groupes : sunnites et un autre.',
      etapes: [
        'Repère les deux groupes qui naissent à propos d’Ali.',
        'Retiens celui pour lequel Ali est le premier imam.',
      ],
    }),
  ],
  docs: [
    {
      title: 'La Grande mosquée de Damas',
      lines: [
        'À Damas, capitale des Omeyyades, s’élève la Grande mosquée.',
        'Elle est construite à l’emplacement d’une ancienne église chrétienne.',
        'Cette église avait elle-même remplacé un temple romain.',
        'Tout près se dresse la citadelle, lieu du pouvoir.',
      ],
      qs: [
        libre(P.mosquee, {
          q: 'Au même endroit se succèdent un temple romain, une église, une mosquée : c’est la succession des… (un mot)',
          accepted: [
            'religions',
            'les religions',
            'des religions',
            'religion',
            'cultes',
            'les cultes',
            'des cultes',
            'culte',
          ],
          erreurs: [
            ['dynasties', 'Les Omeyyades sont une dynastie, mais le texte parle de lieux de culte.'],
            ['empereurs', 'Le texte ne cite aucun empereur : il décrit des lieux de culte.'],
          ],
          indice: 'Un temple, une église et une mosquée sont trois lieux de culte.',
          etapes: [
            'Relis les lignes 2 et 3 : trois bâtiments se succèdent.',
            'Cherche ce qu’ils ont en commun : ce sont des lieux de culte, donc de religions.',
          ],
        }),
        libre(P.omeyyades, {
          q: 'De quelle dynastie Damas est-elle la capitale ? (ligne 1)',
          accepted: [...avec('Omeyyades', 'les', 'des'), 'Omeyyade'],
          erreurs: [
            ['Abbassides', 'Les Abbassides gouvernent depuis Bagdad.'],
            ['Carolingiens', 'Les Carolingiens gouvernent en Occident, depuis Aix-la-Chapelle.'],
          ],
          indice: 'Relis la ligne 1 : la dynastie est nommée avant la mosquée.',
          etapes: [
            'Relis la ligne 1 : elle nomme la capitale et la dynastie.',
            'Repère le mot après « capitale des ».',
          ],
        }),
        libre(P.pouvoirReligion, {
          q: 'La mosquée est près de la citadelle, lieu du pouvoir : le pouvoir est lié à quoi ? (un mot)',
          accepted: ['religion', 'la religion', 'culte', 'le culte', 'foi', 'la foi'],
          erreurs: [
            ['commerce', 'Le texte ne parle pas du commerce : il rapproche une mosquée et une citadelle.'],
            ['armée', 'La citadelle est le lieu du pouvoir, mais la mosquée est un lieu de culte.'],
          ],
          indice: 'Pense à ce qu’on fait dans une mosquée.',
          etapes: [
            'Relis les lignes 1 et 4 : la mosquée et la citadelle sont voisines.',
            'Cherche ce que la mosquée représente : la religion, liée au pouvoir.',
          ],
        }),
      ],
    },
    {
      title: 'Un monde musulman divisé',
      lines: [
        'Le calife se présente comme le successeur de Muhammad.',
        'À propos du quatrième calife, Ali, les musulmans se divisent : sunnites d’un côté, chiites de l’autre.',
        'En 750, les Abbassides remplacent les Omeyyades ; ils gouvernent depuis Bagdad.',
        'Un Omeyyade rescapé fonde un nouvel État à Cordoue.',
        'En 1258, les Mongols prennent Bagdad : la puissance du califat abbasside s’effondre.',
      ],
      qs: [
        libre(P.ali, {
          q: 'À propos de quel calife les musulmans se divisent-ils ? (ligne 2)',
          accepted: ['Ali', 'le calife Ali'],
          erreurs: [
            ['Muhammad', 'Muhammad est celui dont le calife est le successeur ; la division naît à propos d’Ali.'],
            ['Haroun', 'Haroun al-Rachid n’est pas cité dans ce texte.'],
          ],
          indice: 'Relis la ligne 2 : son nom suit « quatrième calife ».',
          etapes: ['Relis la ligne 2 : elle parle d’une division.', 'Repère le nom placé après « quatrième calife ».'],
        }),
        libre(P.cordoue, {
          q: 'Qui fonde un nouvel État à Cordoue ? (ligne 4)',
          accepted: [
            'un Omeyyade',
            'un Omeyyade rescapé',
            'un rescapé omeyyade',
            'Omeyyade',
            ...avec('Omeyyades', 'les'),
          ],
          erreurs: [
            ['un Abbasside', 'Les Abbassides gouvernent depuis Bagdad : ligne 4, c’est un Omeyyade rescapé.'],
            ['un Mongol', 'Les Mongols prennent Bagdad, ligne 5 : ils ne fondent pas d’État à Cordoue.'],
          ],
          indice: 'Relis la ligne 4 : il a échappé à la défaite de sa dynastie.',
          etapes: [
            'Relis la ligne 4 : elle parle d’un rescapé.',
            'Repère de quelle dynastie vaincue il vient (ligne 3).',
          ],
        }),
        libre(P.bagdad, {
          q: 'Qui met fin à la puissance du califat abbasside ? (ligne 5)',
          accepted: [
            ...avec('Mongols', 'les', 'des'),
            'la prise de Bagdad',
            'la prise de Bagdad par les Mongols',
            'prise de Bagdad',
          ],
          erreurs: [
            ['les Omeyyades', 'Les Omeyyades sont remplacés en 750 : ils ne prennent pas Bagdad.'],
            ['les Francs', 'Les Francs ne sont pas cités dans ce texte.'],
          ],
          indice: 'Relis la ligne 5 : un peuple prend Bagdad en 1258.',
          etapes: ['Relis la ligne 5 : elle donne la date 1258.', 'Repère le peuple qui prend Bagdad à cette date.'],
        }),
      ],
    },
  ],
};

// ——— Notion 3 : des mondes en contact ———

export const REPERES_CONTACTS: readonly Repere[] = [
  { ...P.poitiers, label: 'Bataille dite de Poitiers (732 ou 733)', date: '732 ou 733' },
  { ...P.schisme, label: 'Excommunication mutuelle du pape et du patriarche (1054)', date: '1054' },
  { ...P.jerusalem, label: 'Prise de Jérusalem (1099)', date: '1099' },
  { ...P.sac, label: 'Sac de Constantinople par les croisés (1204)', date: '1204' },
];

const SENS_CONTACTS: Sens = {
  type: 'savais-tu',
  text: 'Charlemagne a noué des relations diplomatiques avec le calife de Bagdad, Haroun al-Rachid.',
  source: P.haroun.source,
  citation: P.haroun.quote,
};

const contacts: NotionGuidee = {
  id: 'h5-mondes-contact',
  title: 'Des mondes en contact',
  sens: SENS_CONTACTS,
  memo: [
    'Autour de la Méditerranée, chrétiens et musulmans ont des contacts **diplomatiques**, commerciaux et savants, mais aussi guerriers.',
    'Les **croisades** prennent Jérusalem en 1099 ; en 1054, le pape et le patriarche de Constantinople s’excommunient : c’est une **excommunication** mutuelle.',
    'En 1204, les croisés pillent Constantinople (le **sac**) : les deux **chrétientés** se séparent.',
  ],
  faits: [
    fait(P.schisme, {
      q: 'Que se passe-t-il en 1054 entre le pape et le patriarche de Constantinople ?',
      a: 'une excommunication mutuelle',
      wrong: wrong(
        ['une alliance contre les Mongols', 'Les Mongols prennent Bagdad en 1258 ; en 1054, c’est une rupture.'],
        ['le couronnement de Charlemagne', 'Charlemagne est couronné en 800.'],
        ['le sac de Constantinople', 'Le sac de Constantinople par les croisés date de 1204, pas de 1054.'],
      ),
      gap: ['En ', ', le pape et le patriarche de Constantinople s’excommunient mutuellement.', ['1054', 'l’an 1054']],
      indice: 'Les deux chefs religieux se rejettent l’un l’autre.',
      etapes: [
        'Repère les deux personnes : le pape, à Rome, et le patriarche, à Constantinople.',
        'Retiens ce qui se passe entre eux en 1054 : une rupture, l’excommunication mutuelle.',
      ],
    }),
    fait(P.sac, {
      q: 'Quel événement de 1204 marque la rupture définitive entre chrétientés d’Occident et d’Orient ?',
      a: 'le sac de Constantinople par les croisés',
      wrong: wrong(
        ['l’Hégire', 'L’Hégire date de 622 : c’est le début de l’ère musulmane.'],
        ['le traité de Verdun', 'Le traité de Verdun (843) partage l’empire carolingien.'],
        ['la prise de Bagdad par les Mongols', 'Bagdad est prise en 1258, par les Mongols.'],
      ),
      gap: [
        'En 1204, les croisés pillent ',
        ' : c’est la rupture définitive entre chrétientés d’Occident et d’Orient.',
        ['Constantinople'],
      ],
      indice: 'Des croisés pillent la capitale de l’empire byzantin.',
      etapes: [
        'Repère la date : 1204 vient après l’excommunication de 1054.',
        'Retiens l’événement : les croisés pillent Constantinople, c’est le sac de la ville.',
      ],
    }),
    fait(P.haroun, {
      q: 'Avec quel calife abbasside Charlemagne noue-t-il des relations diplomatiques ?',
      a: 'Haroun al-Rachid',
      wrong: wrong(
        ['Justinien', 'Justinien est un empereur byzantin du VIe siècle, pas un calife.'],
        ['Otton Ier', 'Otton Ier est un empereur d’Occident, en 962.'],
        ['Ali', 'Ali est le quatrième calife, bien avant Charlemagne ; il n’est pas abbasside.'],
      ),
      gap: [
        'Charlemagne noue des relations diplomatiques avec le calife abbasside ',
        ', à Bagdad.',
        ['Haroun al-Rachid', 'Haroun al Rachid', 'Haroun al-Rashid', 'Haroun ar-Rachid', 'Harun al-Rashid', 'Haroun'],
      ],
      indice: 'Ce calife règne à Bagdad, au temps de Charlemagne.',
      etapes: [
        'Repère l’époque : Charlemagne règne vers l’an 800.',
        'Cherche le calife abbasside de Bagdad avec lequel il correspond.',
      ],
    }),
    fait(P.mediterranee, {
      q: 'Quel espace, sillonné par des marins, des guerriers et des marchands, est un lieu d’échanges scientifiques et culturels ?',
      a: 'la Méditerranée',
      wrong: wrong(
        ['l’océan Pacifique', 'L’océan Pacifique est très loin des mondes chrétien et musulman étudiés.'],
        ['la mer Baltique', 'La mer Baltique, au nord de l’Europe, n’est pas l’espace de ces contacts.'],
        ['l’océan Atlantique', 'L’espace qui relie Byzance, l’Occident et le monde musulman est la Méditerranée.'],
      ),
      gap: [
        'La ',
        ', sillonnée par des marins, des guerriers et des marchands, relie le monde chrétien et le monde musulman.',
        ['Méditerranée', 'mer Méditerranée', 'Mediterranee', 'mer Mediterranee'],
      ],
      indice: 'C’est la mer qui borde Constantinople, Damas et l’Italie.',
      etapes: [
        'Repère les trois mondes : Byzance, l’Occident et le monde musulman.',
        'Cherche l’espace qui les relie : on y fait la guerre, du commerce et des échanges de savoirs.',
      ],
    }),
    fait(P.tolede, {
      q: 'Dans quelle ville des traducteurs aident-ils au partage de l’héritage antique entre les mondes ?',
      a: 'Tolède',
      wrong: wrong(
        ['Verdun', 'Verdun est la ville du traité de 843, qui partage l’empire carolingien.'],
        ['Poitiers', 'Poitiers évoque une bataille (732 ou 733), pas des traducteurs.'],
        ['Aix-la-Chapelle', 'Aix-la-Chapelle est la ville du palais de Charlemagne, pas celle des traducteurs.'],
      ),
      gap: ['Les traducteurs de ', ' participent au partage de l’héritage antique.', ['Tolède', 'Tolede']],
      indice: 'Cette ville est en péninsule Ibérique, comme Cordoue.',
      etapes: [
        'Repère le rôle des traducteurs : ils font passer des textes antiques d’une langue à l’autre.',
        'Cherche la ville citée avec l’école d’astronomie de Cordoue.',
      ],
    }),
    fait(P.commerce, {
      q: 'Qui domine les échanges commerciaux en Méditerranée ?',
      a: 'd’abord l’empire byzantin, puis les cités italiennes',
      wrong: wrong(
        ['les Mongols seulement', 'Les Mongols viennent d’Asie et ne dominent pas la Méditerranée.'],
        ['les Carolingiens seulement', 'L’empire carolingien n’est pas une grande puissance maritime.'],
        ['d’abord les cités italiennes, puis l’empire byzantin', 'C’est l’inverse : Byzance domine d’abord.'],
      ),
      gap: [
        'Le commerce méditerranéen est d’abord dominé par l’empire byzantin, puis par les cités ',
        '.',
        ['italiennes', 'd’Italie'],
      ],
      indice: 'Fais attention à l’ordre : il y a deux étapes.',
      etapes: [
        'Repère les deux étapes du commerce : « d’abord », puis « ensuite ».',
        'Place l’empire byzantin en premier, puis les cités italiennes.',
      ],
    }),
    fait(P.croisadesByzantins, {
      q: 'Les premières croisades ont aussi pour objet de soutenir quel peuple face aux Turcs ?',
      a: 'les Byzantins',
      wrong: wrong(
        ['les Mongols', 'Les Mongols arrivent plus tard et prennent Bagdad en 1258.'],
        ['les Omeyyades', 'Les Omeyyades sont une dynastie de califes, pas des alliés des croisés.'],
        ['les Abbassides', 'Les Abbassides sont des califes musulmans ; les croisades soutiennent des chrétiens.'],
      ),
      gap: ['Les premières croisades ont aussi pour objet de soutenir les ', ' face aux Turcs.', ['Byzantins']],
      indice: 'Ce peuple chrétien vit autour de Constantinople.',
      etapes: [
        'Repère le mot « soutenir » : les croisés viennent en aide à un peuple.',
        'Cherche le peuple chrétien d’Orient dont Constantinople est la capitale.',
      ],
    }),
    fait(P.jerusalem, {
      q: 'Quelle ville est prise en 1099 ?',
      a: 'Jérusalem',
      wrong: wrong(
        ['Bagdad', 'Bagdad est prise par les Mongols en 1258.'],
        ['Cordoue', 'Cordoue est la ville d’un nouvel État omeyyade, en péninsule Ibérique.'],
        ['Constantinople', 'Constantinople est prise et pillée par les croisés en 1204, pas en 1099.'],
      ),
      gap: ['En 1099 a lieu la prise de ', '.', ['Jérusalem', 'Jerusalem']],
      indice: 'Cette prise de ville est un épisode de la première croisade.',
      etapes: [
        'Repère la date : 1099 est celle de la première croisade.',
        'Retiens la ville prise par les croisés : Jérusalem.',
      ],
    }),
  ],
  paires3: [
    ['1054', 'Excommunication mutuelle du pape et du patriarche'],
    ['1099', 'Prise de Jérusalem'],
    ['1204', 'Sac de Constantinople par les croisés'],
  ],
  paires5: [
    ['Haroun al-Rachid', 'Calife en relation avec Charlemagne'],
    ['Tolède', 'Ville de traducteurs'],
    ['La Méditerranée', 'Mer des marins, des guerriers et des marchands'],
    ['Les cités italiennes', 'Dominent le commerce après l’empire byzantin'],
    ['Les croisés', 'Prennent Jérusalem en 1099'],
  ],
  ordre: ordre(REPERES_CONTACTS, 'Poitiers, 1054, 1099, puis 1204', CONSIGNE_SIECLES, [
    'Place d’abord la bataille dite de Poitiers, au VIIIe siècle.',
    'Compare ensuite 1054, 1099 et 1204.',
  ]),
  libres: [
    libre(P.sac, {
      q: 'En quelle année les croisés pillent-ils Constantinople ?',
      accepted: annee('1204'),
      erreurs: [
        ['1054', '1054 est l’année de l’excommunication mutuelle du pape et du patriarche.'],
        ['1099', '1099 est l’année de la prise de Jérusalem.'],
      ],
      indice: 'C’est la plus récente des trois dates de la rupture entre chrétientés.',
      etapes: [
        'Repère l’événement : le sac de Constantinople est la rupture définitive.',
        'Cherche la date la plus récente : elle vient après 1099.',
      ],
    }),
    libre(P.schisme, {
      q: 'En quelle année le pape et le patriarche de Constantinople s’excommunient-ils mutuellement ?',
      accepted: annee('1054'),
      erreurs: [
        ['1204', '1204 est l’année du sac de Constantinople, la rupture définitive.'],
        ['800', '800 est l’année du couronnement de Charlemagne.'],
      ],
      indice: 'Cette rupture précède la première croisade.',
      etapes: [
        'Repère l’ordre des événements : l’excommunication vient avant la première croisade.',
        'Cherche une année du XIe siècle, avant 1099.',
      ],
    }),
    libre(P.mediterranee, {
      q: 'Quelle mer, sillonnée par des marins, des guerriers et des marchands, relie le monde chrétien et le monde musulman ? (un nom)',
      accepted: [...avec('Méditerranée', 'la', 'mer'), 'la mer Méditerranée', ...avec('Mediterranee', 'la')],
      erreurs: [
        ['Atlantique', 'L’espace de contact étudié est la Méditerranée, pas l’Atlantique.'],
        ['mer du Nord', 'La mer du Nord est loin de Byzance et du monde musulman.'],
      ],
      indice: 'Elle borde Constantinople, Damas et l’Italie.',
      etapes: [
        'Repère les lieux cités : Byzance, l’Occident et le monde musulman.',
        'Cherche la mer qui les relie tous.',
      ],
    }),
    libre(P.haroun, {
      q: 'Quel calife abbasside entretient des relations diplomatiques avec Charlemagne ? (un nom)',
      accepted: [
        'Haroun al-Rachid',
        'Haroun al Rachid',
        'Haroun al-Rashid',
        'Haroun ar-Rachid',
        'Harun al-Rashid',
        'Haroun',
      ],
      erreurs: [
        ['Saladin', 'Saladin échange des lettres avec Richard Cœur de Lion, bien après Charlemagne.'],
        ['Ali', 'Ali est le quatrième calife, bien avant Charlemagne.'],
      ],
      indice: 'Il gouverne à Bagdad vers l’an 800.',
      etapes: [
        'Repère la ville et l’époque : Bagdad, vers l’an 800.',
        'Cherche le calife abbasside contemporain de Charlemagne.',
      ],
    }),
  ],
  docs: [
    {
      title: 'Charlemagne et le calife',
      lines: [
        'Vers l’an 800, Charlemagne règne à Aix-la-Chapelle ; Haroun al-Rachid est calife à Bagdad.',
        'Les deux souverains nouent des relations diplomatiques.',
        'Ils ont un adversaire commun : les Omeyyades d’Al-Andalus, en péninsule Ibérique.',
        'Dans la mémoire collective, on retient surtout la bataille dite de Poitiers (732 ou 733).',
        'Pourtant, à l’époque, elle n’est pas perçue comme un affrontement décisif.',
      ],
      qs: [
        libre(P.haroun, {
          q: 'Qui est l’adversaire commun de Charlemagne et du calife ? (ligne 3)',
          accepted: [
            ...avec('Omeyyades', 'les'),
            'les Omeyyades d’Al-Andalus',
            'les Omeyyades d’Al-Andalous',
            'Omeyyades d’Al-Andalus',
          ],
          erreurs: [
            ['les Mongols', 'Les Mongols ne sont pas cités dans ce texte : relis la ligne 3.'],
            ['les Byzantins', 'Le texte ne parle pas des Byzantins : relis la ligne 3.'],
          ],
          indice: 'Relis la ligne 3 : ils règnent en péninsule Ibérique.',
          etapes: ['Relis la ligne 3 : elle nomme un adversaire.', 'Repère la dynastie d’Al-Andalus.'],
        }),
        libre(P.rapports, {
          q: 'Quelles relations les deux souverains nouent-ils ? (ligne 2, un mot)',
          accepted: ['diplomatiques', 'relations diplomatiques', 'des relations diplomatiques', 'diplomatique'],
          erreurs: [
            ['guerrières', 'Les deux souverains ne se font pas la guerre : ils ont un adversaire commun.'],
            ['commerciales', 'Le texte parle de diplomatie, pas de commerce : relis la ligne 2.'],
          ],
          indice: 'Relis la ligne 2 : le mot décrit des échanges entre États.',
          etapes: [
            'Relis la ligne 2 : elle dit quelles relations existent.',
            'Repère l’adjectif qui qualifie ces relations.',
          ],
        }),
        libre(P.poitiers, {
          q: 'À quelle date la bataille dite de Poitiers a-t-elle lieu ? (ligne 4)',
          accepted: ['732', '733', '732 ou 733', 'en 732', 'en 733', 'en 732 ou 733'],
          erreurs: [
            ['800', '800 est l’année où Charlemagne règne à Aix-la-Chapelle (ligne 1).'],
            ['1099', '1099 est la prise de Jérusalem : elle n’est pas dans ce texte.'],
          ],
          indice: 'Relis la ligne 4 : la date est entre parenthèses.',
          etapes: ['Relis la ligne 4 : elle nomme la bataille.', 'Repère la date placée entre parenthèses.'],
        }),
      ],
    },
    {
      title: 'Une mer de contacts',
      lines: [
        'Sur la Méditerranée se croisent des marins, des guerriers et des marchands.',
        'Le commerce y est d’abord dominé par l’empire byzantin, puis par les cités italiennes.',
        'À Tolède, des traducteurs font passer des textes antiques d’une langue à l’autre.',
        'En 1204, des croisés pillent Constantinople : les chrétientés d’Occident et d’Orient se séparent.',
      ],
      qs: [
        libre(P.pacifiques, {
          q: 'Le pillage de Constantinople est un contact pacifique ou… ? (ligne 4, un mot)',
          accepted: [
            'guerrier',
            'guerrière',
            'guerriers',
            'un contact guerrier',
            'militaire',
            'violent',
            'armé',
            'belliqueux',
          ],
          erreurs: [
            ['pacifique', 'Le pillage d’une ville est un acte de guerre : il n’est pas pacifique.'],
            ['commercial', 'Le commerce est un contact pacifique ; un pillage n’en est pas un.'],
          ],
          indice: 'Pense aux guerriers qui pillent une ville.',
          etapes: ['Relis la ligne 4 : des croisés pillent une ville.', 'Cherche l’adjectif opposé à « pacifique ».'],
        }),
        libre(P.commerce, {
          q: 'Qui domine d’abord le commerce méditerranéen ? (ligne 2)',
          accepted: [
            'l’empire byzantin',
            'empire byzantin',
            'les Byzantins',
            'Byzance',
            'byzantin',
            'l’empire de Byzance',
          ],
          erreurs: [
            ['les cités italiennes', 'Ligne 2 : les cités italiennes dominent ensuite, pas d’abord.'],
            ['les Mongols', 'Les Mongols ne sont pas cités : ils ne dominent pas la Méditerranée.'],
          ],
          indice: 'Relis la ligne 2 : fais attention au mot « d’abord ».',
          etapes: ['Relis la ligne 2 : elle donne deux étapes.', 'Repère celle qui suit le mot « d’abord ».'],
        }),
        libre(P.tolede, {
          q: 'Quelle ville est citée pour ses traducteurs ? (ligne 3)',
          accepted: avec('Tolède', 'à').concat(avec('Tolede', 'à')),
          erreurs: [
            ['Cordoue', 'Cordoue est connue pour son école d’astronomie, pas citée dans ce texte.'],
            ['Verdun', 'Verdun est la ville du traité de 843, qui n’est pas dans ce texte.'],
          ],
          indice: 'Relis la ligne 3 : le nom de la ville est le premier mot après « À ».',
          etapes: ['Relis la ligne 3 : elle parle de traducteurs.', 'Repère la ville où ils travaillent.'],
        }),
      ],
    },
  ],
};

export const NOTIONS: readonly NotionGuidee[] = [byzance, islam, contacts];
/** Repères des remises en ordre, dans l'ordre des notions : leurs sources s'ajoutent à celles de la notion. */
export const REPERES: readonly (readonly Repere[])[] = [REPERES_BYZANCE, REPERES_ISLAM, REPERES_CONTACTS];

export const SKILLS: readonly Skill[] = NOTIONS.map((n, i) => {
  const skill = notionGuidee(n, SOURCE, CREDIT, { source: PROG, version: 2 });
  const reperes = (REPERES[i] ?? []).flatMap((r) => (r.source ? [r.source] : []));
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...reperes])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
