import type { Sens, Skill } from '../types.ts';
import { notionGuidee, type FaitGuide, type LibreGuide, type NotionGuidee } from './avant-la-france-guide.ts';
import { PREUVES as P } from './empire-romain-sources.ts';
import type { Preuve } from './kit.ts';

/**
 * 6e, thème 3 « L'empire romain dans le monde antique » (lot hi-6e-03, repassé par rp-hi-6e-03). Chaque fait cite le
 * programme du cycle 3 ou la ressource d'accompagnement Éduscol du thème ; les textes à lire du niveau 5 sont écrits
 * pour l'exercice. Chaque explication tient en 3 bulles qui disent quoi faire ; la dernière donne la réponse en gras.
 * Les croyances sont présentées comme telles.
 */
export const SOURCE = 'cycle3-2020';

const PROG = 'Programme du cycle 3 (BOEN n° 31 du 30 juillet 2020, version 2023), histoire, classe de sixième';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de sixième.';

type Paires = readonly (readonly [string, string])[];
type Etapes = readonly [string, string];

const wrong = (...w: Paires) => w.map(([label, why]) => ({ label, why }));

/** Fait cité : question à choix et texte à trou. */
const fait = (preuve: Preuve, f: Omit<FaitGuide, keyof Preuve>): FaitGuide => ({ ...preuve, ...f });

/** « J.-C. » en fin de réponse s’écrit aussi sans son point final. */
const sansPointFinal = (reponse: string) => (reponse.endsWith('J.-C.') ? [reponse, reponse.slice(0, -1)] : [reponse]);

/** Réponse à écrire (niveaux 4 et 5). */
const libre = (
  preuve: Preuve,
  { erreurs, ...l }: Omit<LibreGuide, keyof Preuve | 'traps'> & { readonly erreurs: Paires },
): LibreGuide => ({
  ...preuve,
  ...l,
  accepted: l.accepted.flatMap(sansPointFinal),
  traps: erreurs.map(([text, why]) => ({ text, why })),
});

/** Les écritures d’une année après J.-C. */
const annee = (n: string) =>
  [n, `en ${n}`, `l’an ${n}`, `en l’an ${n}`].flatMap((s) => [
    s,
    ...sansPointFinal(`${s} après J.-C.`),
    `${s} ap. J.-C.`,
  ]);

/** Chaque écriture avec et sans « le », « la »… : `avec('forum', 'le', 'au')`. */
const avec = (mot: string, ...articles: readonly string[]) => [mot, ...articles.map((a) => `${a} ${mot}`)];

/** Toutes les écritures d'un rang de siècle (« IIIe », « 3e », « troisième », « au IIIe siècle »…). */
const siecle = (romain: string, rang: number, lettres: string) =>
  [`${romain}e`, `${romain}ème`, `${rang}e`, `${rang}ème`, lettres, romain, `${rang}`].flatMap((s) => [
    ...avec(s, 'le', 'au'),
    ...avec(`${s} siècle`, 'le', 'au'),
    ...avec(`${s} siècle après J.-C.`, 'le', 'au'),
    ...avec(`${s} siècle ap. J.-C.`, 'le', 'au'),
  ]);

/** Repère daté d'une remise en ordre : `annee` négative avant J.-C. (début de la période citée), vérifiée par un test. */
export interface Repere extends Preuve {
  readonly label: string;
  readonly annee: number;
}

const ordre = (reperes: readonly Repere[], reponse: string, indice: string, etapes: Etapes) => ({
  reperes: reperes.map((r) => r.label),
  reponse,
  indice,
  etapes,
});

const AVANT_JC = 'Avant J.-C., le plus grand nombre désigne la date la plus ancienne.';

// ——— Notion 1 : conquêtes, paix romaine et romanisation ———

export const REPERES_ROMANISATION: readonly Repere[] = [
  { ...P.conquetes, label: 'Conquêtes romaines du IIe siècle avant J.-C.', annee: -200 },
  { ...P.auguste, label: 'Octave reçoit le nom d’Auguste (27 av. J.-C.)', annee: -27 },
  { ...P.pax, label: 'Paix romaine (Ier-IIe siècles après J.-C.)', annee: 1 },
  { ...P.caracalla, label: 'Édit de Caracalla (212)', annee: 212 },
];

const SENS_ROMANISATION: Sens = {
  type: 'histoire',
  text: 'Rome nous a légué le mot « empire » : il parle d’un territoire et d’un pouvoir.',
  source: 'eduscol-6e-empire-romain',
  citation: P.legue.quote,
};

const romanisation: NotionGuidee = {
  id: 'h6-romanisation',
  title: 'Conquêtes, paix romaine et romanisation',
  sens: SENS_ROMANISATION,
  memo: [
    'Rome conquiert un vaste **empire** ; en 27 avant J.-C., Octave devient Auguste, le premier **empereur**.',
    'Aux Ier et IIe siècles, c’est la **paix romaine** : l’armée, Rome et le **culte impérial** unissent l’empire.',
    'La **romanisation** diffuse le mode de vie romain ; en 212, la **citoyenneté** s’étend à tous les hommes libres.',
  ],
  faits: [
    fait(P.auguste, {
      q: 'Quel nom Octave reçoit-il du Sénat en 27 avant J.-C. ?',
      a: 'Auguste',
      wrong: wrong(
        ['Constantin', 'Constantin est un empereur du IVe siècle, qui favorise le christianisme.'],
        ['Wudi', 'Wudi est un empereur de la Chine des Han, pas un empereur romain.'],
        ['Jules César', 'Jules César est le père adoptif d’Octave : Octave, lui, reçoit un autre nom.'],
      ),
      gap: [
        'En 27 avant J.-C., le Sénat donne à Octave le nom d’',
        '. Il devient le premier empereur.',
        ['Auguste', 'Augustus'],
      ],
      indice: 'Pense au premier empereur romain.',
      etapes: [
        'Repère la date : en 27 avant J.-C., Octave domine Rome.',
        'Rappelle-toi que le Sénat lui donne un nouveau nom, porté ensuite comme empereur.',
      ],
    }),
    fait(P.caracalla, {
      q: 'Quel édit de 212 accorde la citoyenneté romaine à tous les hommes libres de l’empire ?',
      a: 'l’édit de Caracalla',
      wrong: wrong(
        ['l’édit de Nantes', 'L’édit de Nantes est associé à Henri IV, bien plus tard.'],
        ['le concile de Nicée', 'Le concile de Nicée (325) réunit des évêques : il ne parle pas de citoyenneté.'],
        [
          'l’édit de Thessalonique',
          'L’édit de Thessalonique (380) concerne la religion : il rend le christianisme officiel.',
        ],
      ),
      gap: ['En 212, l’édit de ', ' accorde la citoyenneté romaine à tous les hommes libres.', ['Caracalla']],
      indice: 'Il porte le nom d’un empereur du début du IIIe siècle.',
      etapes: [
        'Repère la date : en 212, la citoyenneté s’étend encore.',
        'Cherche l’édit qui l’accorde à tous les hommes libres de l’empire.',
      ],
    }),
    fait(P.armee, {
      q: 'Sur quoi le pouvoir impérial s’appuie-t-il pour maintenir l’ordre dans l’empire et le protéger ?',
      a: 'sur l’armée',
      wrong: wrong(
        ['sur les mandarins', 'Les mandarins sont les fonctionnaires de la Chine des Han.'],
        [
          'sur l’assemblée des citoyens d’Athènes',
          'Cette assemblée appartient à la démocratie athénienne, pas à l’empire romain.',
        ],
        ['sur les évêques', 'Les évêques dirigent les communautés chrétiennes ; ils ne protègent pas les frontières.'],
      ),
      gap: [
        'Pour maintenir l’ordre et protéger l’empire, le pouvoir impérial s’appuie sur l’',
        '.',
        ['armée', 'armee', 'armée romaine', 'armee romaine'],
      ],
      indice: 'Pense à ceux qui gardent les frontières.',
      etapes: [
        'Imagine un territoire immense avec de longues frontières à surveiller.',
        'Cherche la force qui maintient l’ordre et protège l’empire.',
      ],
    }),
    fait(P.romanisation, {
      q: 'Comment appelle-t-on la diffusion du mode de vie et du modèle civique romains dans l’empire ?',
      a: 'la romanisation',
      wrong: wrong(
        ['la sédentarisation', 'La sédentarisation date du néolithique : des groupes humains se fixent en un lieu.'],
        ['la démocratie', 'La démocratie est un régime politique, né à Athènes.'],
        ['la christianisation', 'La christianisation est la diffusion du christianisme, pas celle du modèle romain.'],
      ),
      gap: ['La diffusion du modèle romain dans les provinces s’appelle la ', '.', ['romanisation']],
      indice: 'Le mot est formé sur le nom de la ville de l’empereur.',
      etapes: [
        'Pense aux villes des provinces qui adoptent des monuments et des usages venus de Rome.',
        'Cherche le mot formé sur « romain » qui nomme cette diffusion.',
      ],
    }),
    fait(P.monuments, {
      q: 'Quels monuments caractérisent une cité romanisée ?',
      a: 'le forum, les thermes et le théâtre',
      wrong: wrong(
        ['des châteaux forts', 'Les châteaux forts appartiennent au Moyen Âge.'],
        ['des pyramides', 'Les pyramides évoquent l’Égypte ancienne, bien avant l’empire romain.'],
        ['des cathédrales gothiques', 'Les cathédrales gothiques sont construites au Moyen Âge.'],
      ),
      gap: ['La grande place d’une ville romaine, où l’on traite les affaires, s’appelle le ', '.', ['forum']],
      indice: 'Pense à la place, aux bains et aux spectacles d’une ville romaine.',
      etapes: [
        'Imagine une visite : une grande place, des bains publics, une salle de spectacle.',
        'Cherche les noms romains de ces lieux, présents jusque dans les provinces.',
      ],
    }),
    fait(P.rome, {
      q: 'Quelle cité est la plus peuplée de l’empire, siège du pouvoir et ville de l’empereur ?',
      a: 'Rome',
      wrong: wrong(
        ['Athènes', 'Athènes est une cité grecque, célèbre pour sa démocratie.'],
        ['Jérusalem', 'Jérusalem est la ville du Temple, prise par Titus en 70.'],
        ['Arles', 'Arles est une cité de province romanisée, pas la ville de l’empereur.'],
      ),
      gap: ['La ville de l’empereur, appelée l’Urbs, est la cité de ', '.', ['Rome', 'rome']],
      indice: 'Les Romains la nomment l’Urbs, « la Ville ».',
      etapes: [
        'Rappelle-toi que l’empereur et le pouvoir ont leur siège dans une seule cité.',
        'Cherche la ville qui donne son nom à tout l’empire.',
      ],
    }),
    fait(P.pax, {
      q: 'À quelle période parle-t-on de « paix romaine » (pax romana) ?',
      a: 'aux Ier et IIe siècles',
      wrong: wrong(
        ['au XIIIe siècle', 'Le XIIIe siècle est le siècle de Louis IX, au Moyen Âge.'],
        ['au Ve siècle', 'À la fin du Ve siècle, l’empire romain d’Occident s’effondre.'],
        ['au IIe siècle avant J.-C.', 'Au IIe siècle avant J.-C., Rome mène de grandes conquêtes.'],
      ),
      gap: [
        'La paix romaine correspond aux Ier et ',
        ' siècles après J.-C.',
        ['IIe', '2e', 'IIème', 'IIè', '2ème', '2è', '2nd', 'deuxième', 'deuxieme', 'second', 'II', '2'],
      ],
      indice: 'Elle suit le moment où Auguste devient empereur.',
      etapes: [
        'Place d’abord Auguste : il devient empereur juste avant notre ère.',
        'Cherche les deux premiers siècles qui suivent : l’empire vit alors en paix à l’intérieur.',
      ],
    }),
  ],
  paires3: [
    ['Auguste', 'premier empereur'],
    ['Caracalla', 'citoyenneté étendue en 212'],
    ['Rome', 'ville de l’empereur'],
  ],
  paires5: [
    ['Auguste', 'premier empereur'],
    ['Caracalla', 'citoyenneté étendue en 212'],
    ['Rome', 'ville de l’empereur'],
    ['Trajan', 'premier empereur non italien'],
    ['armée', 'ordre et protection'],
  ],
  ordre: ordre(REPERES_ROMANISATION, 'les conquêtes, Auguste, la paix romaine, puis l’édit de 212', AVANT_JC, [
    'Sépare les dates avant J.-C. des dates après J.-C.',
    'Range : conquêtes du IIe siècle avant J.-C., an 27, puis les dates après J.-C.',
  ]),
  libres: [
    libre(P.caracalla, {
      q: 'En quelle année l’édit de Caracalla accorde-t-il la citoyenneté romaine à tous les hommes libres ?',
      accepted: annee('212'),
      erreurs: [
        ['380', '380 est l’année de l’édit de Thessalonique, sur la religion.'],
        ['325', '325 est l’année du concile de Nicée.'],
      ],
      indice: 'Cette année appartient au début du IIIe siècle.',
      etapes: ['Rappelle-toi que cet édit vient après la paix romaine.', 'Cherche une année juste après l’an 200.'],
    }),
    libre(P.auguste, {
      q: 'Quel nouveau nom Octave reçoit-il en 27 avant J.-C. ?',
      accepted: ['Auguste', 'Augustus', 'Octave Auguste', 'l’empereur Auguste', 'César Auguste', 'Cesar Auguste'],
      erreurs: [
        ['César', 'Jules César est son père adoptif ; Octave reçoit un autre nom.'],
        ['Trajan', 'Trajan règne plus tard : il est le premier empereur non italien.'],
      ],
      indice: 'Ce nom évoque une autorité sacrée.',
      etapes: [
        'Repère la date : le Sénat honore Octave en 27 avant J.-C.',
        'Cherche le nom que porte ensuite le premier empereur.',
      ],
    }),
    libre(P.romanisation, {
      q: 'Comment appelle-t-on la diffusion du modèle civique romain dans les provinces ?',
      accepted: avec('romanisation', 'la', 'une'),
      erreurs: [
        ['colonisation', 'La colonisation, c’est s’installer sur un territoire pour le contrôler.'],
        ['christianisation', 'La christianisation est la diffusion du christianisme.'],
      ],
      indice: 'Le mot commence comme « romain ».',
      etapes: [
        'Pense aux habitants des provinces qui adoptent des usages venus de Rome.',
        'Écris le mot qui nomme cette diffusion.',
      ],
    }),
    libre(P.armee, {
      q: 'Sur quelle force le pouvoir impérial s’appuie-t-il pour maintenir l’ordre et protéger l’empire ?',
      accepted: [
        ...avec('armée', 'l’', 'une', 'son', 'sur son'),
        'l’armée',
        'sur l’armée',
        'armée romaine',
        'l’armée romaine',
        'sur l’armée romaine',
        'armee',
        'l’armee',
        'sur l’armee',
        'les soldats',
        'soldats',
        'les légions',
        'les legions',
        'légions',
        'les armées',
        'sur les soldats',
        'sur les légions',
      ],
      erreurs: [
        ['le Sénat', 'Le Sénat est une assemblée : il ne garde pas les frontières.'],
        ['les mandarins', 'Les mandarins sont les fonctionnaires de la Chine des Han.'],
      ],
      indice: 'Pense à ceux qui gardent les frontières.',
      etapes: ['Imagine les longues frontières d’un empire immense.', 'Cherche la force organisée qui les surveille.'],
    }),
    libre(P.trajan, {
      q: 'Quel empereur est le premier non italien à parvenir au pouvoir impérial ?',
      accepted: avec('Trajan', 'l’empereur'),
      erreurs: [
        ['Auguste', 'Auguste est le premier empereur, mais pas le premier non italien.'],
        ['Constantin', 'Constantin règne plus tard, au IVe siècle.'],
      ],
      indice: 'Il est aussi le dernier empereur conquérant.',
      etapes: [
        'Rappelle-toi qu’il vient après Auguste, parmi ses successeurs.',
        'Cherche l’empereur conquérant qui n’est pas né en Italie.',
      ],
    }),
  ],
  docs: [
    {
      title: 'Un habitant d’une cité de province',
      lines: [
        'Ma cité est loin de la capitale, dans une province de l’empire.',
        'Le matin, je règle mes affaires sur la grande place de la ville.',
        'L’après-midi, je vais me laver et me détendre dans des bains publics.',
        'Au temple, nous honorons la capitale et celui qui dirige l’empire.',
        'Peu à peu, nous vivons à la manière de Rome.',
      ],
      qs: [
        libre(P.romanisation, {
          q: 'Quel mot nomme le changement décrit à la ligne 5 ?',
          accepted: avec('romanisation', 'la', 'une'),
          erreurs: [
            ['colonisation', 'La colonisation, c’est s’installer sur un territoire pour le contrôler.'],
            ['christianisation', 'Le texte ne parle pas du christianisme.'],
          ],
          indice: 'Pense au mot formé sur « romain ».',
          etapes: [
            'Relis la ligne 5 : la façon de vivre change.',
            'Cherche le mot qui nomme la diffusion du modèle romain.',
          ],
        }),
        libre(P.monuments, {
          q: 'Quel nom les Romains donnent-ils à la place de la ligne 2 ?',
          accepted: avec('forum', 'le', 'un', 'au'),
          erreurs: [
            ['thermes', 'Les thermes sont les bains publics de la ligne 3.'],
            ['théâtre', 'Le théâtre accueille des spectacles, pas les affaires.'],
          ],
          indice: 'Le mot commence par la lettre F.',
          etapes: [
            'Relis la ligne 2 : on y règle ses affaires.',
            'Rappelle-toi le nom de la grande place d’une ville romaine.',
          ],
        }),
        libre(P.culte, {
          q: 'Comment nomme-t-on les honneurs religieux décrits à la ligne 4 ?',
          accepted: [
            'culte impérial',
            'le culte impérial',
            'un culte impérial',
            'culte imperial',
            'le culte imperial',
            'culte de l’empereur',
            'le culte de l’empereur',
            'culte de Rome et de l’empereur',
            'le culte de Rome et de l’empereur',
            'culte de l’empereur et de Rome',
            'le culte de l’empereur et de Rome',
          ],
          erreurs: [
            ['christianisme', 'Les chrétiens refusent justement ces honneurs religieux.'],
            ['judaïsme', 'Les Juifs refusent eux aussi ces honneurs religieux.'],
          ],
          indice: 'La réponse contient deux mots et commence par « culte ».',
          etapes: [
            'Relis la ligne 4 : on honore Rome et le chef de l’empire.',
            'Associe « culte » à l’adjectif qui désigne l’empereur.',
          ],
        }),
      ],
    },
    {
      title: 'Un nouveau titre',
      lines: [
        'En 27 avant J.-C., le Sénat accorde un nouveau titre à Octave.',
        'Dans ce titre écrit en latin, on lit le mot Caesar.',
        'Ce mot rappelle l’héritage de son père adoptif.',
      ],
      qs: [
        libre(P.titre, {
          q: 'Qui est le père adoptif dont parle la ligne 3 ?',
          accepted: [...avec('Jules César', 'c’est'), 'Jules Cesar', 'César', 'Cesar'],
          erreurs: [
            ['Octave', 'Octave est le fils adoptif, pas le père.'],
            ['Trajan', 'Trajan est un empereur plus tardif.'],
          ],
          indice: 'Son nom ressemble au mot latin de la ligne 2.',
          etapes: [
            'Repère le mot latin cité à la ligne 2.',
            'Cherche le Romain célèbre dont Octave est le fils adoptif.',
          ],
        }),
        libre(P.auguste, {
          q: 'Sous quel nom français connaît-on Octave après cette décision ?',
          accepted: [...avec('Auguste', 'l’empereur'), 'Octave Auguste', 'César Auguste', 'Cesar Auguste'],
          erreurs: [
            ['César', 'C’est le nom hérité de son père adoptif, pas son nouveau nom.'],
            ['Octave', 'Octave est son nom avant cette décision du Sénat.'],
          ],
          indice: 'Ce nom évoque une autorité sacrée.',
          etapes: [
            'Relis la ligne 1 : repère la date et le Sénat.',
            'Pense au nom porté ensuite par le premier empereur.',
          ],
        }),
      ],
    },
    {
      title: 'Une décision pour les hommes libres',
      lines: [
        'Nous sommes en 212.',
        'Un édit accorde la citoyenneté romaine à tous les hommes libres de l’empire.',
        'Un habitant libre d’une province devient ainsi citoyen.',
      ],
      qs: [
        libre(P.caracalla, {
          q: 'Quel empereur donne son nom à cet édit ?',
          accepted: avec('Caracalla', 'l’empereur', 'c’est'),
          erreurs: [
            ['Constantin', 'Constantin réunit le concile de Nicée, en 325.'],
            ['Auguste', 'Auguste est le premier empereur, bien avant 212.'],
          ],
          indice: 'Le nom commence par la lettre C.',
          etapes: [
            'Repère la date à la ligne 1 et le contenu de la décision.',
            'Rappelle-toi le nom de l’édit de 212.',
          ],
        }),
        libre(P.caracalla, {
          q: 'En quel siècle cette décision est-elle prise ? Écris par exemple « Ve siècle ».',
          accepted: siecle('III', 3, 'troisième'),
          erreurs: [
            ['IIe siècle', 'Le IIe siècle va de 101 à 200 : 212 vient après.'],
            ['212', '212 est l’année : on te demande le siècle.'],
          ],
          indice: 'Compte les centaines, puis ajoute un.',
          etapes: ['Rappelle-toi : le Ier siècle va de l’an 1 à l’an 100.', 'Compte : 212 est entre 201 et 300.'],
        }),
      ],
    },
  ],
};

// ——— Notion 2 : des chrétiens dans l’empire ———

export const REPERES_CHRETIENS: readonly Repere[] = [
  { ...P.jerusalem, label: 'Prise de Jérusalem par Titus (70)', annee: 70 },
  { ...P.nouveauTestament, label: 'Formation du Nouveau Testament (IIe siècle)', annee: 101 },
  { ...P.nicee, label: 'Concile de Nicée (325)', annee: 325 },
  { ...P.thessalonique, label: 'Édit de Thessalonique (380)', annee: 380 },
];

const SENS_CHRETIENS: Sens = {
  type: 'usage',
  text: 'Ça sert à réfléchir : des religions différentes peuvent-elles vivre ensemble, et comment ?',
  source: 'eduscol-6e-empire-romain',
  citation: P.coexister.quote,
};

const chretiens: NotionGuidee = {
  id: 'h6-chretiens-empire',
  title: 'Des chrétiens dans l’empire',
  sens: SENS_CHRETIENS,
  memo: [
    'Le **christianisme** est issu du **judaïsme** ; ce **monothéisme** se réclame de Jésus, appelé Christ.',
    'Les chrétiens refusent le **culte impérial**, une **idolâtrie** pour eux ; ils subissent des **persécutions**.',
    'En 325, un **concile** réunit des **évêques** ; en 380, un **édit** rend cette religion officielle en Orient.',
  ],
  faits: [
    fait(P.issu, {
      q: 'De quelle religion le christianisme est-il issu ?',
      a: 'du judaïsme',
      wrong: wrong(
        ['du culte impérial', 'Les chrétiens refusent le culte impérial : ils n’en sont pas issus.'],
        ['du polythéisme grec', 'Le polythéisme honore plusieurs dieux ; le christianisme est un monothéisme.'],
        ['de la religion des Han', 'La Chine des Han est un autre monde ancien, lointain.'],
      ),
      gap: [
        'Le christianisme, qui se développe dans le monde grec et romain, est issu du ',
        '.',
        ['judaïsme', 'judaisme'],
      ],
      indice: 'Pense à une religion plus ancienne, qui croit aussi en un seul dieu.',
      etapes: [
        'Rappelle-toi que le christianisme est un monothéisme.',
        'Cherche la religion à un seul dieu étudiée au thème précédent.',
      ],
    }),
    fait(P.idolatrie, {
      q: 'Pourquoi les chrétiens refusent-ils le culte impérial ?',
      a: 'ils y voient une idolâtrie',
      wrong: wrong(
        ['ils vivent hors de l’empire', 'Les communautés chrétiennes vivent dans l’empire.'],
        ['l’empereur le leur interdit', 'Au contraire, l’empire attend ce culte de ses habitants.'],
        ['ils ne sont pas citoyens romains', 'Certains, comme Paul, sont citoyens : la raison est religieuse.'],
      ),
      gap: ['Les chrétiens refusent le culte impérial, qu’ils perçoivent comme une ', '.', ['idolâtrie', 'idolatrie']],
      indice: 'La raison est religieuse : qui mérite un culte à leurs yeux ?',
      etapes: [
        'Pense à ce que demande le culte impérial : honorer l’empereur comme un être sacré.',
        'Cherche le mot qui désigne l’adoration d’un autre que leur dieu.',
      ],
    }),
    fait(P.persecutions, {
      q: 'Sous quels empereurs les chrétiens subissent-ils des persécutions ?',
      a: 'Néron et Dioclétien',
      wrong: wrong(
        ['Clovis et Charlemagne', 'Ce sont des rois francs chrétiens, bien plus tardifs.'],
        ['Wudi et Auguste', 'Wudi règne en Chine, et Auguste précède les débuts du christianisme.'],
        [
          'Constantin et Théodose Ier',
          'Constantin favorise le christianisme et Théodose Ier le rend religion officielle.',
        ],
      ),
      gap: [
        'Des persécutions ont lieu sous Néron et, bien plus tard, sous l’empereur ',
        '.',
        ['Dioclétien', 'Diocletien'],
      ],
      indice: 'Écarte les empereurs qui soutiennent le christianisme.',
      etapes: [
        'Rappelle-toi qu’une persécution frappe des gens à cause de leur religion.',
        'Cherche les empereurs romains qui s’attaquent aux chrétiens avant Constantin.',
      ],
    }),
    fait(P.nicee, {
      q: 'Quel empereur convoque le concile de Nicée en 325 ?',
      a: 'Constantin',
      wrong: wrong(
        ['Néron', 'Néron persécute les chrétiens : il ne réunit pas de concile.'],
        ['Auguste', 'Auguste devient empereur en 27 avant J.-C., avant les débuts du christianisme.'],
        ['Théodose Ier', 'Théodose Ier est l’empereur de l’édit de Thessalonique (380).'],
      ),
      gap: [
        'En 325, l’empereur ',
        ' convoque le concile de Nicée.',
        ['Constantin', 'Constantin Ier', 'Constantin 1er'],
      ],
      indice: 'Il favorise le christianisme au début du IVe siècle.',
      etapes: [
        'Repère la date : 325, au début du IVe siècle.',
        'Cherche l’empereur qui favorise alors les chrétiens et réunit les évêques.',
      ],
    }),
    fait(P.thessalonique, {
      q: 'Que décide l’édit de Thessalonique en 380 ?',
      a: 'le christianisme devient la religion officielle en Orient',
      wrong: wrong(
        ['les chrétiens doivent être persécutés', 'Les persécutions ont lieu avant, sous Néron et Dioclétien.'],
        ['tous les hommes libres deviennent citoyens', 'C’est l’édit de Caracalla, en 212.'],
        ['le Temple de Jérusalem doit être détruit', 'Le Temple est détruit bien avant, en 70.'],
      ),
      gap: [
        'En 380, l’édit de Thessalonique fait du christianisme la religion ',
        ' de l’empire d’Orient.',
        ['officielle', 'unique', 'officielle et unique', 'd’État', 'd’Etat'],
      ],
      indice: 'Pense à la place du christianisme à la fin du IVe siècle.',
      etapes: [
        'Retiens l’ordre : les persécutions, puis Constantin, puis Théodose Ier.',
        'Cherche ce que change l’édit de 380 pour la religion de l’empire d’Orient.',
      ],
    }),
    fait(P.eveques, {
      q: 'Qui dirige les communautés chrétiennes au IVe siècle ?',
      a: 'des évêques',
      wrong: wrong(
        ['des mandarins', 'Les mandarins sont les fonctionnaires de la Chine des Han.'],
        ['des généraux', 'Les généraux commandent l’armée, pas les communautés chrétiennes.'],
        ['un conseil d’anciens', 'C’est l’organisation des toutes premières communautés, avant le IVe siècle.'],
      ),
      gap: [
        'Au IVe siècle, les communautés chrétiennes sont dirigées par des ',
        '.',
        ['évêques', 'eveques', 'évèques'],
      ],
      indice: 'Ambroise de Milan porte ce titre.',
      etapes: [
        'Rappelle-toi qu’au début, un conseil d’anciens dirige chaque communauté.',
        'Cherche le titre des chefs réunis au concile de Nicée.',
      ],
    }),
    fait(P.paul, {
      q: 'Quels sont les plus anciens écrits sur les communautés qui se réfèrent à Jésus ?',
      a: 'les lettres de Paul',
      wrong: wrong(
        ['l’édit de Thessalonique', 'L’édit de Thessalonique date de 380, bien plus tard.'],
        ['les décisions du concile de Nicée', 'Le concile de Nicée a lieu en 325, bien plus tard.'],
        ['le Nouveau Testament terminé', 'Le Nouveau Testament se forme au IIe siècle, après Paul.'],
      ),
      gap: [
        'Les plus anciens écrits sur les communautés qui suivent Jésus sont les ',
        ' de Paul.',
        ['lettres', 'épîtres', 'epitres'],
      ],
      indice: 'Un voyageur envoie ces textes aux communautés.',
      etapes: [
        'Pense à Paul, un Juif de culture grecque, au Ier siècle.',
        'Cherche ce qu’il envoie aux communautés éloignées.',
      ],
    }),
    fait(P.jerusalem, {
      q: 'Quel Romain assiège et prend Jérusalem en 70 ?',
      a: 'Titus',
      wrong: wrong(
        ['Constantin', 'Constantin règne au IVe siècle.'],
        ['Théodose Ier', 'Théodose Ier règne à la fin du IVe siècle.'],
        ['Auguste', 'Auguste devient empereur en 27 avant J.-C., bien avant ce siège.'],
      ),
      gap: ['En 70, ', ' prend Jérusalem et le Temple est détruit.', ['Titus']],
      indice: 'Son nom court commence par la lettre T.',
      etapes: ['Repère la date : 70, après la révolte juive de 66.', 'Cherche le chef romain qui mène ce siège.'],
    }),
  ],
  paires3: [
    ['Néron', 'persécution'],
    ['Constantin', 'concile de Nicée'],
    ['Théodose Ier', 'édit de Thessalonique'],
  ],
  paires5: [
    ['Néron', 'persécution'],
    ['Constantin', 'concile de Nicée'],
    ['Théodose Ier', 'édit de Thessalonique'],
    ['Paul', 'lettres aux communautés'],
    ['Titus', 'prise de Jérusalem'],
  ],
  ordre: ordre(
    REPERES_CHRETIENS,
    'Jérusalem, le Nouveau Testament, Nicée, puis Thessalonique',
    'Compare les siècles, puis les années.',
    ['Place le Ier siècle, puis le IIe, puis le IVe.', 'Compare les deux années du IVe siècle : 325 puis 380.'],
  ),
  libres: [
    libre(P.thessalonique, {
      q: 'En quelle année le christianisme devient-il la religion officielle de l’empire d’Orient ?',
      accepted: annee('380'),
      erreurs: [
        ['325', '325 est l’année du concile de Nicée.'],
        ['212', '212 est l’année de l’édit de Caracalla, sur la citoyenneté.'],
      ],
      indice: 'C’est l’année de l’édit de Thessalonique, à la fin du IVe siècle.',
      etapes: [
        'Rappelle-toi que cet édit vient après le concile de Nicée.',
        'Cherche une année de la fin du IVe siècle.',
      ],
    }),
    libre(P.nicee, {
      q: 'Dans quelle ville se tient le concile que Constantin convoque en 325 ?',
      accepted: [...avec('Nicée', 'à', 'a'), 'Nicee', 'à Nicee', 'a Nicee'],
      erreurs: [
        ['Thessalonique', 'Thessalonique donne son nom à l’édit de 380.'],
        ['Jérusalem', 'Jérusalem est prise par Titus en 70.'],
      ],
      indice: 'Le nom de la ville commence par la lettre N.',
      etapes: [
        'Repère la date : le concile se réunit en 325.',
        'Rappelle-toi le nom de ce concile : il vient de la ville.',
      ],
    }),
    libre(P.issu, {
      q: 'De quelle religion le christianisme est-il issu ?',
      accepted: [
        'judaïsme',
        'le judaïsme',
        'du judaïsme',
        'judaisme',
        'le judaisme',
        'du judaisme',
        'juive',
        'la religion juive',
        'religion juive',
        'de la religion juive',
        'la religion des Juifs',
      ],
      erreurs: [
        ['polythéisme', 'Le christianisme est un monothéisme : il n’est pas issu du polythéisme.'],
        ['islam', 'L’islam apparaît plus tard que le christianisme.'],
      ],
      indice: 'Cette religion croit aussi en un seul dieu.',
      etapes: [
        'Pense aux premières communautés : elles ne quittent pas tout de suite leur religion d’origine.',
        'Cherche la religion de Paul avant qu’il suive Jésus.',
      ],
    }),
    libre(P.eveques, {
      q: 'Quel titre portent les chefs des communautés chrétiennes au IVe siècle ?',
      accepted: [
        ...avec('évêque', 'un', 'le'),
        ...avec('évêques', 'les', 'des'),
        ...avec('eveque', 'un'),
        ...avec('eveques', 'les', 'des'),
        'l’évêque',
      ],
      erreurs: [
        ['anciens', 'Un conseil d’anciens dirige les toutes premières communautés.'],
        ['mandarins', 'Les mandarins sont les fonctionnaires de la Chine des Han.'],
      ],
      indice: 'Ambroise porte ce titre à Milan.',
      etapes: [
        'Pense aux hommes réunis au concile de Nicée.',
        'Écris le titre du chef d’une communauté au IVe siècle.',
      ],
    }),
  ],
  docs: [
    {
      title: 'Un voyageur de la Méditerranée',
      lines: [
        'Au Ier siècle, un Juif de culture grecque voyage autour de la Méditerranée.',
        'Il écrit aux communautés qui suivent Jésus, appelé Christ.',
        'Il parle aussi à des personnes qui ne sont pas juives.',
        'Il n’hésite pas à utiliser les droits que Rome lui reconnaît.',
      ],
      qs: [
        libre(P.paul, {
          q: 'Quel est le nom de ce voyageur ?',
          accepted: [...avec('Paul', 'saint', 'c’est'), 'Paul de Tarse'],
          erreurs: [
            ['Ambroise', 'Ambroise est évêque de Milan au IVe siècle.'],
            ['Constantin', 'Constantin est un empereur du IVe siècle.'],
          ],
          indice: 'Ses lettres sont les plus anciens écrits sur ces communautés.',
          etapes: [
            'Relis les lignes 1 et 2 : il voyage et il écrit.',
            'Rappelle-toi l’auteur des plus anciennes lettres sur ces communautés.',
          ],
        }),
        libre(P.paulCitoyen, {
          q: 'Quel statut romain lui donne les droits de la ligne 4 ?',
          accepted: [
            ...avec('citoyen', 'un'),
            'citoyen romain',
            'un citoyen romain',
            'citoyenneté',
            'la citoyenneté',
            'citoyenneté romaine',
            'la citoyenneté romaine',
            'citoyennete',
            'citoyennete romaine',
            'la citoyennete romaine',
            'citoyen de Rome',
            'un citoyen de Rome',
          ],
          erreurs: [
            ['empereur', 'Cet homme ne dirige pas l’empire.'],
            ['évêque', 'Un évêque dirige une communauté : ce n’est pas un statut romain.'],
          ],
          indice: 'En 212, ce statut est accordé à tous les hommes libres.',
          etapes: [
            'Relis la ligne 4 : ses droits viennent de Rome.',
            'Cherche le statut qui donne des droits dans l’empire.',
          ],
        }),
      ],
    },
    {
      title: 'L’empereur et l’évêque',
      lines: [
        'À Thessalonique, une émeute est durement réprimée (écrasée) sur ordre de Théodose Ier.',
        'L’empereur est ensuite contraint de faire pénitence devant le chef des chrétiens de Milan.',
        'Ce même empereur avait fait du christianisme la religion officielle en Orient.',
      ],
      qs: [
        libre(P.ambroise, {
          q: 'Comment s’appelle l’évêque de la ligne 2 ?',
          accepted: [...avec('Ambroise', 'saint', 'c’est', 'l’évêque'), 'Ambroise de Milan'],
          erreurs: [
            ['Paul', 'Paul vit au Ier siècle, bien avant Théodose Ier.'],
            ['Constantin', 'Constantin est un empereur, pas un évêque.'],
          ],
          indice: 'Son nom commence par la lettre A.',
          etapes: [
            'Repère la ville citée à la ligne 2 : Milan.',
            'Rappelle-toi l’évêque de Milan face à Théodose Ier.',
          ],
        }),
        libre(P.thessalonique, {
          q: 'En quelle année l’empereur prend-il la décision de la ligne 3 ?',
          accepted: annee('380'),
          erreurs: [
            ['325', '325 est l’année du concile de Nicée, sous Constantin.'],
            ['70', '70 est l’année de la prise de Jérusalem.'],
          ],
          indice: 'Pense à l’édit de Thessalonique.',
          etapes: [
            'Relis la ligne 3 : la religion devient officielle.',
            'Rappelle-toi l’année de l’édit qui prend cette décision.',
          ],
        }),
      ],
    },
    {
      title: 'Une grande réunion',
      lines: [
        'En 325, à la demande de l’empereur, des évêques se réunissent à Nicée.',
        'Ils règlent des désaccords sur la nature du Christ.',
        'Ils définissent les croyances à suivre.',
      ],
      qs: [
        libre(P.nicee, {
          q: 'Quel empereur a convoqué cette réunion ?',
          accepted: [...avec('Constantin', 'l’empereur', 'c’est'), 'Constantin Ier', 'Constantin 1er'],
          erreurs: [
            ['Théodose Ier', 'Théodose Ier règne plus tard : son édit date de 380.'],
            ['Dioclétien', 'Dioclétien persécute les chrétiens.'],
          ],
          indice: 'Il favorise le christianisme.',
          etapes: ['Repère la date à la ligne 1 : 325.', 'Cherche l’empereur qui soutient alors les chrétiens.'],
        }),
        libre(P.polemiques, {
          q: 'Comment appelle-t-on une telle réunion d’évêques ?',
          accepted: [...avec('concile', 'un', 'le'), 'concile de Nicée', 'le concile de Nicée', 'un concile de Nicée'],
          erreurs: [
            ['Sénat', 'Le Sénat est une assemblée de Rome, pas une réunion d’évêques.'],
            ['édit', 'Un édit est une décision d’empereur, pas une réunion.'],
          ],
          indice: 'Le mot commence par la lettre C.',
          etapes: [
            'Relis le texte : des évêques décident ensemble des croyances.',
            'Écris le nom de cette grande assemblée de chrétiens.',
          ],
        }),
      ],
    },
  ],
};

// ——— Notion 3 : la route de la soie et la Chine des Han ———

export const REPERES_SOIE: readonly Repere[] = [
  { ...P.dynastie, label: 'Début de la dynastie des Han (202 av. J.-C.)', annee: -202 },
  { ...P.wudi, label: 'Fin du règne de l’empereur Wudi (87 av. J.-C.)', annee: -87 },
  { ...P.dynastie, label: 'Début de l’interruption des Han (5 av. J.-C.)', annee: -5 },
  { ...P.dynastie, label: 'Fin de la dynastie des Han (220)', annee: 220 },
];

const SENS_SOIE: Sens = {
  type: 'savais-tu',
  text: 'C’est le développement du grand commerce qui a mis en contact l’empire romain et la Chine.',
  source: 'eduscol-6e-empire-romain',
  citation: P.grandCommerce.quote,
};

const soie: NotionGuidee = {
  id: 'h6-route-soie-han',
  title: 'La route de la soie et la Chine des Han',
  sens: SENS_SOIE,
  memo: [
    'En Chine, la **dynastie** des Han règne de 202 avant notre ère à 220, avec une interruption.',
    'Son État centralisé emploie des **mandarins** ; l’empereur Wudi contrôle la **route de la soie**.',
    'La soie chinoise et les verreries romaines circulent ; des peuples **intermédiaires** relaient les échanges.',
  ],
  faits: [
    fait(P.dynastie, {
      q: 'Quelle dynastie règne sur la Chine de 202 avant J.-C. à 220 ?',
      a: 'les Han',
      wrong: wrong(
        ['les Carolingiens', 'Les Carolingiens sont une dynastie franque, celle de Charlemagne.'],
        ['les Mérovingiens', 'Les Mérovingiens sont la dynastie franque de Clovis.'],
        ['les Qin', 'Les Qin précèdent les Han : les Han héritent de leur État.'],
      ),
      gap: ['De 202 avant J.-C. à 220, la Chine est gouvernée par la dynastie des ', '.', ['Han']],
      indice: 'Son nom tient en trois lettres.',
      etapes: [
        'Repère les dates : elles couvrent environ quatre siècles.',
        'Cherche la dynastie chinoise qui vit au temps de Rome.',
      ],
    }),
    fait(P.echanges, {
      q: 'Quels produits de l’empire romain circulent dans les échanges avec la Chine ?',
      a: 'des verreries, des tissus et des tapis',
      wrong: wrong(
        ['du papier et de la soie', 'Le papier et la soie sont liés à la Chine.'],
        ['du blé d’Égypte', 'Le blé des provinces est envoyé vers Rome pour nourrir ses habitants.'],
        ['des fauves pour les jeux', 'Les fauves sont transportés vers Rome pour les jeux.'],
      ),
      gap: [
        'Dans les échanges avec la Chine, l’empire romain fournit des tissus, des tapis et des ',
        ', des objets en verre.',
        ['verreries', 'verrerie', 'verres'],
      ],
      indice: 'Pense à des objets fabriqués par des artisans romains.',
      etapes: [
        'Imagine la marchandise qui part vers l’Orient, en sens inverse de la soie.',
        'Cherche les objets et les étoffes venus de l’empire romain.',
      ],
    }),
    fait(P.commerce, {
      q: 'Depuis quand un commerce régulier existe-t-il entre Rome et la Chine ?',
      a: 'depuis le IIe siècle avant J.-C.',
      wrong: wrong(
        ['depuis le XIIIe siècle', 'Le XIIIe siècle est le temps de Louis IX, au Moyen Âge.'],
        ['depuis l’année 380', '380 est l’année de l’édit de Thessalonique.'],
        ['depuis le IIe siècle après J.-C.', 'Le commerce commence avant J.-C. : attention au sens du temps.'],
      ),
      gap: [
        'Un commerce régulier entre Rome et la Chine existe depuis le ',
        ' siècle avant J.-C.',
        ['IIe', '2e', 'IIème', 'IIè', '2ème', '2è', '2nd', 'deuxième', 'deuxieme', 'second', 'II', '2'],
      ],
      indice: 'Il commence avant l’époque d’Auguste.',
      etapes: [
        'Rappelle-toi que ces échanges sont plus anciens que l’empire romain.',
        'Compte à rebours : cherche un siècle avant J.-C.',
      ],
    }),
    fait(P.papier, {
      q: 'Grâce à quel support la culture se diffuse-t-elle mieux dans la Chine des Han ?',
      a: 'le papier',
      wrong: wrong(
        ['la tablette d’argile', 'La tablette d’argile sert à écrire en Mésopotamie.'],
        ['le parchemin', 'Le parchemin est fait avec une peau d’animal : ce n’est pas le support cité ici.'],
        ['le papyrus', 'Le papyrus est un support utilisé en Égypte.'],
      ),
      gap: ['Dans la Chine des Han, la culture se diffuse mieux grâce au ', '.', ['papier']],
      indice: 'Tu en utilises tous les jours pour écrire.',
      etapes: [
        'Pense à un support léger, sur lequel on écrit facilement.',
        'Cherche celui qui aide la culture à circuler en Chine.',
      ],
    }),
    fait(P.wudi, {
      q: 'Quel empereur han renforce le pouvoir impérial et assure aux Chinois le contrôle de la route de la soie ?',
      a: 'Wudi',
      wrong: wrong(
        ['Auguste', 'Auguste est le premier empereur romain, pas un empereur chinois.'],
        ['Constantin', 'Constantin est un empereur romain du IVe siècle.'],
        ['Trajan', 'Trajan est un empereur romain, le premier non italien.'],
      ),
      gap: [
        'L’empereur ',
        ' agrandit le territoire chinois et contrôle la route de la soie.',
        ['Wudi', 'Wu-Ti', 'Wu Ti', 'Wuti'],
      ],
      indice: 'Son nom commence par la lettre W.',
      etapes: [
        'Écarte les empereurs romains : celui-ci règne en Chine.',
        'Cherche le grand empereur han qui agrandit le territoire.',
      ],
    }),
    fait(P.etat, {
      q: 'De quelle dynastie l’État centralisé des Han hérite-t-il ?',
      a: 'de la dynastie Qin',
      wrong: wrong(
        ['de la dynastie des Carolingiens', 'Les Carolingiens règnent chez les Francs, bien plus tard.'],
        ['de la dynastie des Capétiens', 'Les Capétiens sont des rois de France, au Moyen Âge.'],
        ['de la dynastie des Mérovingiens', 'Les Mérovingiens sont la dynastie franque de Clovis.'],
      ),
      gap: ['Les Han héritent de l’État centralisé de la dynastie ', ', qui règne avant eux.', ['Qin']],
      indice: 'Elle règne en Chine juste avant les Han.',
      etapes: [
        'Pense à la dynastie chinoise qui précède les Han.',
        'Cherche son nom court, qui commence par la lettre Q.',
      ],
    }),
    fait(P.etat, {
      q: 'Comment appelle-t-on les fonctionnaires qui administrent l’empire des Han ?',
      a: 'les mandarins',
      wrong: wrong(
        ['les évêques', 'Les évêques dirigent des communautés chrétiennes, dans l’empire romain.'],
        ['les sénateurs', 'Les sénateurs siègent au Sénat, à Rome.'],
        ['les scribes d’Égypte', 'Ces scribes écrivent pour le pharaon, pas pour les Han.'],
      ),
      gap: ['Dans l’empire des Han, des fonctionnaires, les ', ', administrent le pays.', ['mandarins', 'Mandarins']],
      indice: 'Le mot commence par la lettre M.',
      etapes: [
        'Imagine un grand empire : des fonctionnaires y appliquent les ordres.',
        'Cherche le nom de ces fonctionnaires chinois.',
      ],
    }),
    fait(P.contacts, {
      q: 'Comment sont les contacts directs entre l’empire romain et la Chine ?',
      a: 'peu nombreux',
      wrong: wrong(
        ['quotidiens', 'Les deux empires sont très éloignés : les contacts directs sont rares.'],
        ['interdits par une loi', 'Aucune interdiction n’est citée : le commerce existe.'],
        ['totalement absents', 'Il existe quelques contacts directs, même s’ils sont rares.'],
      ),
      gap: [
        'Les contacts directs entre l’empire romain et la Chine sont peu ',
        '.',
        ['nombreux', 'fréquents', 'frequents', 'courants'],
      ],
      indice: 'Pense à la distance entre les deux empires.',
      etapes: [
        'Regarde la distance : Rome et la Chine sont très éloignées.',
        'Rappelle-toi que d’autres peuples servent de relais.',
      ],
    }),
  ],
  paires3: [
    ['Han', 'dynastie chinoise'],
    ['Wudi', 'empereur de Chine'],
    ['verreries', 'produits romains'],
  ],
  paires5: [
    ['Han', 'dynastie de 202 av. J.-C. à 220'],
    ['Wudi', 'contrôle de la route de la soie'],
    ['papier', 'diffusion de la culture'],
    ['mandarins', 'administration de l’empire'],
    ['Qin', 'dynastie précédente'],
  ],
  ordre: ordre(REPERES_SOIE, 'le début des Han, la fin de Wudi, l’interruption, puis la fin des Han', AVANT_JC, [
    'Place d’abord les trois dates avant J.-C., de la plus grande à la plus petite.',
    'Range : 202, 87 et 5 avant J.-C., puis 220.',
  ]),
  libres: [
    libre(P.wudi, {
      q: 'Quel empereur han, au pouvoir au IIe siècle avant J.-C., agrandit le territoire chinois ?',
      accepted: [...avec('Wudi', 'l’empereur'), 'Wu-Ti', 'Wu Ti', 'Wuti'],
      erreurs: [
        ['Trajan', 'Trajan est un empereur romain conquérant, pas un empereur chinois.'],
        ['Auguste', 'Auguste est le premier empereur romain.'],
      ],
      indice: 'Son nom commence par la lettre W.',
      etapes: [
        'Pense à la Chine et à son expansion au temps des Han.',
        'Cherche l’empereur qui prend le contrôle de la grande route commerciale.',
      ],
    }),
    libre(P.etat, {
      q: 'De quelle dynastie les Han héritent-ils leur État centralisé ?',
      accepted: [...avec('Qin', 'les', 'des', 'la dynastie', 'dynastie', 'de la dynastie', 'la dynastie des')],
      erreurs: [
        ['Carolingiens', 'Les Carolingiens sont une dynastie franque, bien plus tardive.'],
        ['Capétiens', 'Les Capétiens sont des rois de France, au Moyen Âge.'],
      ],
      indice: 'Son nom commence par la lettre Q.',
      etapes: ['Pense à la dynastie qui règne juste avant les Han.', 'Écris son nom court.'],
    }),
    libre(P.etat, {
      q: 'Comment appelle-t-on les fonctionnaires qui administrent l’empire des Han ?',
      accepted: [...avec('mandarins', 'les', 'des'), ...avec('mandarin', 'un', 'le')],
      erreurs: [
        ['évêques', 'Les évêques dirigent des communautés chrétiennes.'],
        ['sénateurs', 'Les sénateurs siègent à Rome.'],
      ],
      indice: 'Le mot commence par la lettre M.',
      etapes: ['Pense à l’État centralisé des Han et à ceux qui le servent.', 'Écris le nom de ces fonctionnaires.'],
    }),
    libre(P.papier, {
      q: 'Quel support permet de mieux diffuser la culture dans la Chine des Han ?',
      accepted: avec('papier', 'le', 'du', 'au'),
      erreurs: [
        ['soie', 'La soie est le tissu échangé sur la route.'],
        ['parchemin', 'Le parchemin n’est pas le support cité pour la Chine des Han.'],
      ],
      indice: 'Tu en utilises tous les jours pour écrire.',
      etapes: ['Pense à un support léger sur lequel on écrit.', 'Écris son nom, cité pour la Chine des Han.'],
    }),
    libre(P.dynastie, {
      q: 'En quelle année se termine la dynastie des Han ?',
      accepted: annee('220'),
      erreurs: [
        ['202', '202 avant J.-C. est le début de la dynastie, pas sa fin.'],
        ['212', '212 est l’année de l’édit de Caracalla, à Rome.'],
      ],
      indice: 'C’est au début du IIIe siècle après J.-C.',
      etapes: [
        'Rappelle-toi que la dynastie commence en 202 avant J.-C.',
        'Cherche une année après J.-C., un peu après 200.',
      ],
    }),
  ],
  docs: [
    {
      title: 'Une marchandise en voyage',
      lines: [
        'Un marchand quitte la Chine avec un chargement de tissu précieux.',
        'Des marchands d’autres peuples achètent ce tissu et le transportent plus loin.',
        'En sens inverse, des verreries et des tapis partent vers la Chine.',
      ],
      qs: [
        libre(P.intermediaires, {
          q: 'Les peuples de la ligne 2 relient deux mondes. Quel nom leur donne le cours ?',
          accepted: [
            ...avec('intermédiaires', 'les', 'des', 'd’'),
            ...avec('intermédiaire', 'un', 'le'),
            'intermediaires',
            'les intermediaires',
            'des intermediaires',
            'intermediaire',
            'relais',
            'un relais',
          ],
          erreurs: [
            ['mandarins', 'Les mandarins administrent l’empire des Han.'],
            ['conquérants', 'Ces peuples font du commerce : le texte ne parle pas de guerre.'],
          ],
          indice: 'Le mot dit qu’ils sont placés entre deux autres.',
          etapes: [
            'Relis la ligne 2 : ils achètent, puis transportent plus loin.',
            'Cherche le mot pour ceux qui font le lien entre deux mondes.',
          ],
        }),
        libre(P.echanges, {
          q: 'De quel empire viennent les objets de la ligne 3 ?',
          accepted: [
            'romain',
            'l’empire romain',
            'empire romain',
            'de l’empire romain',
            'Rome',
            'de Rome',
            'l’empire de Rome',
            'des Romains',
          ],
          erreurs: [
            ['des Han', 'Les Han règnent en Chine, là où vont ces objets.'],
            ['Qin', 'Les Qin sont une dynastie chinoise.'],
          ],
          indice: 'Cet empire s’étend autour de la Méditerranée.',
          etapes: [
            'Relis la ligne 3 : ces objets vont vers la Chine.',
            'Rappelle-toi quel empire échange ces produits contre la soie.',
          ],
        }),
      ],
    },
    {
      title: 'Un État puissant',
      lines: [
        'Une dynastie gouverne la Chine de 202 avant J.-C. à 220, avec une interruption.',
        'Elle hérite de l’État centralisé de la dynastie précédente.',
        'Des fonctionnaires administrent l’empire.',
      ],
      qs: [
        libre(P.etat, {
          q: 'Quel nom portent les fonctionnaires de la ligne 3 ?',
          accepted: [...avec('mandarins', 'les', 'des'), ...avec('mandarin', 'un', 'le')],
          erreurs: [
            ['évêques', 'Les évêques dirigent des communautés chrétiennes.'],
            ['sénateurs', 'Les sénateurs siègent à Rome.'],
          ],
          indice: 'Le mot commence par la lettre M.',
          etapes: [
            'Relis la ligne 3 : ces hommes administrent un empire en Chine.',
            'Rappelle-toi le nom des fonctionnaires chinois.',
          ],
        }),
        libre(P.etat, {
          q: 'Quel est le nom de la dynastie précédente, citée à la ligne 2 ?',
          accepted: ['Qin', 'les Qin', 'des Qin', 'dynastie Qin', 'la dynastie Qin', 'la dynastie des Qin'],
          erreurs: [
            ['Han', 'Les Han sont la dynastie qui hérite, pas la précédente.'],
            ['Carolingiens', 'Les Carolingiens sont une dynastie franque.'],
          ],
          indice: 'Son nom commence par la lettre Q.',
          etapes: [
            'Relis la ligne 2 : les nouveaux souverains héritent d’un État.',
            'Cherche la dynastie qui a organisé cet État avant eux.',
          ],
        }),
      ],
    },
    {
      title: 'Un empereur conquérant',
      lines: [
        'Un empereur chinois règne jusqu’en 87 avant J.-C.',
        'Il renforce son pouvoir et agrandit le territoire.',
        'Grâce à lui, les Chinois contrôlent la voie des échanges vers l’Occident.',
      ],
      qs: [
        libre(P.wudi, {
          q: 'Qui est cet empereur ?',
          accepted: [...avec('Wudi', 'l’empereur', 'c’est'), 'Wu-Ti', 'Wu Ti', 'Wuti'],
          erreurs: [
            ['Trajan', 'Trajan est un empereur romain conquérant, pas un empereur chinois.'],
            ['Auguste', 'Auguste est le premier empereur romain.'],
          ],
          indice: 'Son nom commence par la lettre W.',
          etapes: ['Repère le pays et la date à la ligne 1.', 'Rappelle-toi le grand empereur han de ce temps.'],
        }),
        libre(P.wudi, {
          q: 'En quel siècle avant J.-C. ce règne se termine-t-il ? Écris par exemple « Ve siècle ».',
          accepted: ['Ier', 'I', '1', '1er', 'premier'].flatMap((rang) =>
            [rang, `${rang} siècle`, `le ${rang} siècle`, `au ${rang} siècle`].flatMap((s) => [
              s,
              `${s} avant J.-C.`,
              `${s} av. J.-C.`,
              `${s} avant JC`,
              `${s} av JC`,
            ]),
          ),
          erreurs: [
            ['IIe siècle', 'Le IIe siècle avant J.-C. va de 200 à 101 : 87 vient après.'],
            ['87', '87 est l’année : on te demande le siècle.'],
          ],
          indice: 'Avant J.-C., les années se comptent à rebours.',
          etapes: ['Repère l’année à la ligne 1.', 'Rappelle-toi : de 100 à 1 avant J.-C., c’est un seul siècle.'],
        }),
      ],
    },
  ],
};

export const NOTIONS: readonly NotionGuidee[] = [romanisation, chretiens, soie];
/** Repères des remises en ordre, dans l'ordre des notions : leurs sources s'ajoutent à celles de la notion. */
const REPERES = [REPERES_ROMANISATION, REPERES_CHRETIENS, REPERES_SOIE];

export const SKILLS: readonly Skill[] = NOTIONS.map((n, i) => {
  const skill = notionGuidee(n, SOURCE, CREDIT, { source: PROG, version: 2 });
  const reperes = (REPERES[i] ?? []).flatMap((r) => (r.source ? [r.source] : []));
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...reperes])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
