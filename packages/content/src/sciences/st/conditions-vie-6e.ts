import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { choisir, classerSuite, ecrire, notionTerre, relier, retenir, type Cas, type Mot } from './terre-6e-kit.ts';
import { compter, document, ecrit, qcm, type Faux } from './vivant-kit.ts';

// ——— Les conditions de la vie sur Terre, en lien avec sa place dans le système solaire (6e) ———

const DECOUVRIR: readonly Cas[] = [
  {
    q: 'Quelle planète du système solaire abrite la vie ?',
    bon: 'la Terre',
    faux: [
      ['Vénus', 'Sa surface est à environ +470 °C : c’est beaucoup trop chaud.'],
      ['Mars', 'Sa surface est à environ -60 °C en moyenne : c’est très froid.'],
    ],
    indice: 'Pense à la planète où tu vis.',
    pourquoi: ['Cherche la planète où l’on trouve des êtres vivants.', 'Pense à l’eau liquide et à l’atmosphère.'],
  },
  {
    q: 'Quel élément indispensable à la vie couvre une grande partie de la Terre ?',
    bon: 'l’eau',
    faux: [
      ['la lave', 'La lave sort des volcans : elle ne couvre pas la planète.'],
      ['le métal fondu', 'Le métal fondu est très loin sous nos pieds, pas en surface.'],
    ],
    indice: 'On la voit dans les océans et les rivières.',
    pourquoi: [
      'Pense à ce que tu vois sur une photo de la Terre.',
      'Repère la matière des océans : la Terre en est couverte à 71 %.',
    ],
  },
  {
    q: 'Comment appelle-t-on l’enveloppe de gaz qui entoure la Terre ?',
    bon: 'l’atmosphère',
    faux: [
      ['la croûte', 'La croûte est faite de roches : ce n’est pas du gaz.'],
      ['le noyau', 'Le noyau est au centre de la Terre : ce n’est pas du gaz.'],
    ],
    indice: 'Elle se trouve tout autour de la planète, au-dessus du sol.',
    pourquoi: [
      'Cherche le mot qui désigne une couche de gaz.',
      'Élimine les mots qui désignent l’intérieur de la Terre.',
    ],
  },
  {
    q: 'Sous quelles formes trouve-t-on l’eau sur la Terre ?',
    bon: 'liquide, solide et gazeuse',
    faux: [
      ['seulement solide', 'Les océans contiennent de l’eau liquide.'],
      ['seulement gazeuse', 'Les glaciers et les océans montrent d’autres formes.'],
    ],
    indice: 'Pense à la mer, à la glace et à la vapeur.',
    pourquoi: [
      'Pense à la mer, à un glacier et à la vapeur d’eau.',
      'Compte les formes différentes de l’eau que tu as trouvées.',
    ],
  },
  {
    q: 'Quelle température moyenne règne à la surface de la Terre ?',
    bon: 'environ 15 °C',
    faux: [
      ['environ +470 °C', 'C’est la température à la surface de Vénus.'],
      ['environ -60 °C', 'C’est la température moyenne à la surface de Mars.'],
    ],
    indice: 'Pense à une température où l’eau reste liquide.',
    pourquoi: [
      'Cherche une température où l’eau peut rester liquide.',
      'Élimine la température brûlante et la température glaciale.',
    ],
  },
  {
    q: 'De quoi l’atmosphère protège-t-elle en partie la Terre ?',
    bon: 'des rayons nocifs du Soleil',
    faux: [
      ['des tremblements de terre', 'Ces secousses viennent de l’intérieur de la Terre.'],
      ['de la nuit', 'La nuit vient de la rotation de la Terre.'],
    ],
    indice: 'Pense à ce qui arrive depuis l’espace.',
    pourquoi: ['Pense à ce qui vient de l’espace vers la planète.', 'Cherche ce que le Soleil envoie de dangereux.'],
  },
  {
    q: 'De quoi la vie telle qu’on la connaît a-t-elle besoin sur une planète ?',
    bon: 'de l’eau à l’état liquide',
    faux: [
      ['de l’eau seulement sous forme de glace', 'La glace est solide : la vie a besoin d’eau liquide.'],
      ['une surface sans aucune eau', 'Sans eau, la vie telle qu’on la connaît manque d’une condition.'],
    ],
    indice: 'Pense à l’état de l’eau que tu bois.',
    pourquoi: ['Pense à l’état de l’eau dans un verre.', 'Élimine la glace et l’absence d’eau.'],
  },
];

const niveau1 = (rng: Rng): QuestionDraft => choisir(rng, rng.pick(DECOUVRIR));

const REPERES: readonly (readonly [string, string])[] = [
  ['la Terre', 'environ 15 °C en moyenne en surface'],
  ['Vénus', 'environ +470 °C en surface'],
  ['Mars', 'environ -60 °C en moyenne en surface'],
  ['l’atmosphère', 'enveloppe de gaz autour de la planète'],
  ['l’effet de serre', 'retient une partie de la chaleur près du sol'],
  ['l’eau des océans', 'eau à l’état liquide'],
];

const COMPARER: readonly Cas[] = [
  {
    q: 'Pourquoi fait-il si chaud à la surface de Vénus ?',
    bon: 'elle est plus près du Soleil et subit un fort effet de serre',
    faux: [
      ['elle est plus loin du Soleil que la Terre', 'Vénus est à 108 millions de km, plus près que la Terre.'],
      ['elle n’a aucune atmosphère', 'Vénus a une atmosphère riche en dioxyde de carbone.'],
      ['elle est couverte d’océans', 'Des océans n’expliqueraient pas une telle chaleur.'],
    ],
    indice: 'Pense à sa distance au Soleil et à son atmosphère.',
    pourquoi: [
      'Compare les distances au Soleil : Vénus 108, la Terre 150 millions de km.',
      'Ajoute son atmosphère, riche en dioxyde de carbone : elle retient la chaleur.',
    ],
  },
  {
    q: 'Pourquoi fait-il si froid à la surface de Mars ?',
    bon: 'elle est loin du Soleil et son atmosphère est très fine',
    faux: [
      ['elle est plus près du Soleil que la Terre', 'Mars est plus loin : 228 millions de km.'],
      ['son atmosphère est très épaisse', 'Son atmosphère est très fine : elle retient mal la chaleur.'],
      ['elle ne reçoit aucune lumière du Soleil', 'Mars reçoit la lumière du Soleil, mais de plus loin.'],
    ],
    indice: 'Pense à sa distance au Soleil et à son atmosphère.',
    pourquoi: [
      'Compare les distances au Soleil : Mars 228, la Terre 150 millions de km.',
      'Regarde son atmosphère : très fine, elle retient mal la chaleur.',
    ],
  },
  {
    q: 'À quoi sert l’effet de serre de l’atmosphère pour la vie sur Terre ?',
    bon: 'à garder une température favorable aux êtres vivants',
    faux: [
      ['à fabriquer l’eau des océans', 'L’effet de serre concerne la chaleur, pas la fabrication d’eau.'],
      ['à éloigner la Terre du Soleil', 'Il ne change pas la distance au Soleil.'],
      ['à faire tomber des météorites', 'L’atmosphère protège au contraire des chutes de météorites.'],
    ],
    indice: 'Le mot « serre » fait penser à la chaleur.',
    pourquoi: [
      'Pense à une serre de jardinier, qui garde la chaleur.',
      'Cherche ce que cela change pour la température.',
    ],
  },
  {
    q: 'Quels gaz sont les principaux de l’atmosphère de la Terre ?',
    bon: 'le diazote et le dioxygène',
    faux: [
      ['le dioxyde de carbone et le dioxygène', 'Le dioxyde de carbone domine sur Vénus et Mars, pas sur Terre.'],
      ['le dioxyde de carbone et le diazote', 'Le dioxyde de carbone n’est pas un gaz principal de notre air.'],
      ['la vapeur d’eau et le dioxyde de carbone', 'Ces gaz sont présents, mais en petite quantité.'],
    ],
    indice: 'L’un des deux est utilisé pour respirer.',
    pourquoi: ['Rappelle-toi de quoi est fait l’air.', 'Retiens : le diazote domine, puis vient le dioxygène.'],
  },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0)
    return relier(rng, REPERES, 3, 'Associe chaque élément à sa description', 'Commence par la ligne dont tu es sûr.');
  return choisir(rng, rng.pick(COMPARER));
};

const DISTANCES = ['Vénus', 'la Terre', 'Mars'];
const CHALEUR = ['Mars', 'la Terre', 'Vénus'];

const ORDRES = [
  {
    suite: DISTANCES,
    consigne: 'Range ces planètes de la plus proche à la plus éloignée du Soleil',
    indice: 'La Terre est entre les deux autres.',
    pourquoi: [
      'Rappelle-toi les distances : Vénus 108, la Terre 150, Mars 228 millions de km.',
      'Place d’abord la plus petite distance.',
    ],
  },
  {
    suite: [...DISTANCES].reverse(),
    consigne: 'Range ces planètes de la plus éloignée à la plus proche du Soleil',
    indice: 'La Terre est entre les deux autres.',
    pourquoi: [
      'Rappelle-toi les distances : Vénus 108, la Terre 150, Mars 228 millions de km.',
      'Place d’abord la plus grande distance.',
    ],
  },
  {
    suite: CHALEUR,
    consigne: 'Range ces planètes de la surface la plus froide à la plus chaude',
    indice: 'La Terre a une température intermédiaire.',
    pourquoi: [
      'Rappelle-toi : Mars -60 °C, la Terre 15 °C, Vénus +470 °C.',
      'Place d’abord la température la plus basse.',
    ],
  },
  {
    suite: [...CHALEUR].reverse(),
    consigne: 'Range ces planètes de la surface la plus chaude à la plus froide',
    indice: 'La Terre a une température intermédiaire.',
    pourquoi: [
      'Rappelle-toi : Mars -60 °C, la Terre 15 °C, Vénus +470 °C.',
      'Place d’abord la température la plus haute.',
    ],
  },
] as const;

const MOTS: readonly Mot[] = [
  {
    q: 'La vie a besoin d’eau. Dans quel état doit-elle être présente ? Écris l’adjectif.',
    mots: ['liquide'],
    articles: ['état', 'l’état', 'à l’état'],
    faux: [
      ['solide', 'La glace est solide : l’eau doit pouvoir couler.'],
      ['gazeux', 'La vapeur ne suffit pas : on attend l’état de l’eau des océans.'],
    ],
    indice: 'C’est l’état de l’eau qui coule.',
    pourquoi: ['Pense à l’eau d’une rivière.', 'Nomme son état physique.'],
  },
  {
    q: 'Comment s’appelle l’enveloppe de gaz qui entoure la Terre ? Écris le nom.',
    mots: ['atmosphère'],
    articles: ['l’', 'une'],
    faux: [
      ['croûte', 'La croûte est la fine couche de roches en surface.'],
      ['manteau', 'Le manteau est une couche de roches à l’intérieur.'],
    ],
    indice: 'Les astronomes emploient ce mot pour la couche de gaz d’une planète.',
    pourquoi: ['Pense à la couche de gaz au-dessus de ta tête.', 'Écris son nom en un seul mot.'],
  },
  {
    q: 'Complète : l’atmosphère retient une partie de la chaleur, c’est l’effet de … Écris le mot.',
    mots: ['serre'],
    articles: ['de', 'effet de'],
    faux: [
      ['chaleur', 'On attend le mot qui vient du jardinage.'],
      ['soleil', 'Le Soleil fournit l’énergie, mais ce n’est pas le nom de l’effet.'],
    ],
    indice: 'Pense à l’abri vitré d’un jardinier.',
    pourquoi: ['Pense à un abri vitré qui garde la chaleur.', 'Écris le nom de cet abri.'],
  },
  {
    q: 'Écris le nom du gaz qui représente environ 78 % de l’atmosphère terrestre.',
    mots: ['diazote', 'azote', 'N2', 'N₂'],
    articles: ['le', 'du', 'l’', 'de l’'],
    faux: [
      ['dioxygène', 'Le dioxygène représente environ 21 %.'],
      ['dioxyde de carbone', 'Ce gaz domine sur Vénus et Mars, pas sur Terre.'],
    ],
    indice: 'Ce n’est pas le gaz que l’on utilise pour respirer.',
    pourquoi: [
      'Rappelle-toi les deux gaz principaux de l’air.',
      'Choisis le plus abondant : il fait environ 78 % de l’air.',
    ],
  },
  {
    q: 'Écris le nom du gaz qui représente environ 21 % de l’atmosphère terrestre.',
    mots: ['dioxygène', 'oxygène', 'O2', 'O₂'],
    articles: ['le', 'l’', 'du', 'de l’'],
    faux: [
      ['diazote', 'Le diazote représente environ 78 %.'],
      ['dioxyde de carbone', 'Ce gaz est présent en très petite quantité dans notre air.'],
    ],
    indice: 'Tu l’utilises quand tu respires.',
    pourquoi: [
      'Rappelle-toi les deux gaz principaux de l’air.',
      'Choisis le deuxième, environ 21 %, utile à la respiration.',
    ],
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const o = rng.pick(ORDRES);
    return classerSuite(rng, o.suite, 3, o);
  }
  return ecrire(rng.pick(MOTS));
};

const PLUS: readonly (readonly [string, string])[] = [
  ['Mars', 'plus loin du Soleil, atmosphère très fine'],
  ['Vénus', 'plus près du Soleil, fort effet de serre'],
  ['la Terre', 'eau sous trois formes et êtres vivants'],
  ['le diazote', 'environ 78 % de notre atmosphère'],
  ['le dioxygène', 'environ 21 % de notre atmosphère'],
  ['l’atmosphère', 'protège des rayons nocifs du Soleil'],
  ['l’effet de serre', 'garde de la chaleur près du sol'],
];

const ECARTS = [
  {
    q: 'Mars est à 228 millions de km du Soleil et la Terre à 150 millions. Calcule l’écart, en millions de km.',
    v: 228 - 150,
    faux: [
      [378, 'Pour un écart, on soustrait.'],
      [228, 'C’est la distance de Mars, pas l’écart.'],
    ],
    calcul: '228 − 150 = 78.',
  },
  {
    q: 'La Terre est à 150 millions de km du Soleil et Vénus à 108 millions. Calcule l’écart, en millions de km.',
    v: 150 - 108,
    faux: [
      [258, 'Pour un écart, on soustrait.'],
      [108, 'C’est la distance de Vénus, pas l’écart.'],
    ],
    calcul: '150 − 108 = 42.',
  },
  {
    q: 'Mars est à 228 millions de km du Soleil et Vénus à 108 millions. Calcule l’écart, en millions de km.',
    v: 228 - 108,
    faux: [
      [336, 'Pour un écart, on soustrait.'],
      [228, 'C’est la distance de Mars, pas l’écart.'],
    ],
    calcul: '228 − 108 = 120.',
  },
] as const;

const PIEGES: readonly Cas[] = [
  {
    q: 'Vénus possède une atmosphère. Est-ce suffisant pour que la vie telle qu’on la connaît y soit possible ?',
    bon: 'non : sa température de surface est bien trop élevée',
    faux: [
      ['oui : toute atmosphère suffit', 'Il faut aussi une température compatible et de l’eau liquide.'],
      ['oui : elle est plus proche du Soleil', 'La proximité du Soleil la rend ici beaucoup trop chaude.'],
      ['non : une atmosphère empêche toujours la vie', 'Sur Terre, l’atmosphère aide la vie.'],
    ],
    indice: 'Une seule condition ne suffit pas.',
    pourquoi: [
      'Compte les conditions nécessaires, pas une seule.',
      'Compare les températures : environ +470 °C sur Vénus, 15 °C sur Terre.',
    ],
  },
  {
    q: 'Mars contient de la glace. Peut-on conclure qu’on trouve aujourd’hui de l’eau liquide à sa surface ?',
    bon: 'non : l’eau y est seulement à l’état solide ou gazeux',
    faux: [
      ['oui : la glace est de l’eau liquide', 'La glace est de l’eau à l’état solide.'],
      ['oui : toute planète avec de l’eau a des océans', 'L’état de l’eau dépend de la température et de la pression.'],
      ['non : Mars ne contient aucune eau', 'Mars contient de la glace et de la vapeur d’eau.'],
    ],
    indice: 'Distingue la glace de l’eau qui coule.',
    pourquoi: ['Nomme l’état physique de la glace.', 'Distingue avoir de l’eau et avoir de l’eau liquide.'],
  },
  {
    q: 'Un élève écrit : « Seule la distance au Soleil fixe la température d’une planète. » Quelle remarque le corrige ?',
    bon: 'l’atmosphère joue aussi un rôle, par l’effet de serre',
    faux: [
      ['la distance au Soleil ne compte jamais', 'La distance compte, mais elle n’est pas seule.'],
      ['toutes les planètes ont la même température', 'Vénus, la Terre et Mars ont des températures très différentes.'],
      ['seule la taille de la planète compte', 'La taille ne suffit pas à expliquer la température.'],
    ],
    indice: 'Pense à ce qui entoure la planète.',
    pourquoi: ['Compare Vénus, la Terre et Mars.', 'Cherche ce qui, autour de la planète, retient la chaleur.'],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) return relier(rng, PLUS, 5, 'Associe chaque élément à sa description', 'Procède par élimination.');
  if (t === 1) {
    const e = rng.pick(ECARTS);
    return retenir(
      compter({
        prompt: e.q,
        valeur: e.v,
        faux: e.faux,
        hint: 'Soustrais la plus petite distance de la plus grande.',
        pourquoi: ['Repère les deux distances.', `Soustrais-les : ${e.calcul}`],
      }),
    );
  }
  return choisir(rng, rng.pick(PIEGES));
};

/** Planètes inventées : chaque profil remplit un nombre connu de conditions sur trois. */
export const PROFILS = [
  { nom: 'favorable', conditions: 3, air: 'a une atmosphère', temp: [8, 22], eau: 'de l’eau liquide' },
  { nom: 'sans-eau', conditions: 2, air: 'a une atmosphère', temp: [8, 22], eau: 'aucune eau' },
  { nom: 'brulante', conditions: 1, air: 'a une atmosphère', temp: [250, 450], eau: 'aucune eau liquide' },
  { nom: 'glacee', conditions: 0, air: 'n’a pas d’atmosphère', temp: [-90, -50], eau: 'de la glace seulement' },
] as const;

const LETTRES = ['K', 'M', 'N', 'P', 'R', 'S', 'T', 'V'];

const fiche = (lettre: string, p: (typeof PROFILS)[number], temp: number) =>
  `Planète ${lettre} : ${p.air} ; environ ${temp > 0 ? '+' : ''}${temp} °C en surface ; ${p.eau}.`;

const niveau5 = (rng: Rng): QuestionDraft => {
  const [favorable, sansEau, brulante, glacee] = PROFILS;
  const trois = rng.shuffle([favorable, sansEau, rng.pick([brulante, glacee])]);
  const lettres = rng.shuffle(LETTRES).slice(0, 3);
  const temps = trois.map((p) => rng.int(p.temp[0], p.temp[1]));
  const figure = document(
    'Fiches de trois planètes (inventées pour l’exercice)',
    trois.map((p, i) => fiche(lettres[i] ?? '', p, temps[i] ?? 0)),
  );
  const t = rng.int(0, 2);
  const i = rng.int(0, 2);
  const lettre = lettres[i] ?? '';
  if (t === 0) {
    const bonne = lettres[trois.indexOf(favorable)] ?? '';
    return retenir(
      ecrit({
        prompt: `Lis les fiches des planètes ${lettres.join(', ')}. Écris la lettre de celle qui réunit les trois conditions.`,
        figure,
        accepte: [bonne, `planète ${bonne}`, `la planète ${bonne}`],
        faux: lettres
          .filter((l) => l !== bonne)
          .map((l): Faux => [l, 'Il manque au moins une condition à cette planète.']),
        hint: 'Vérifie pour chaque planète l’air, la température et l’eau.',
        pourquoi: [
          'Vérifie l’atmosphère, la température et l’eau liquide.',
          'Écarte les planètes où une condition manque.',
        ],
      }),
    );
  }
  if (t === 1) {
    const p = trois[i] ?? favorable;
    return retenir(
      compter({
        prompt: `Lis les fiches. Combien des trois conditions la planète ${lettre} remplit-elle ?`,
        figure,
        valeur: p.conditions,
        faux: [0, 1, 2, 3]
          .filter((n) => n !== p.conditions)
          .map((n) => [n, 'Reprends une à une : atmosphère, température compatible, eau liquide.']),
        hint: 'Compte l’atmosphère, la température compatible et l’eau liquide.',
        pourquoi: [`Lis la fiche de la planète ${lettre}.`, 'Compte une à une les conditions présentes.'],
      }),
    );
  }
  const k = lettres[trois.indexOf(sansEau)] ?? '';
  return retenir(
    qcm(rng, {
      prompt: `Lis les fiches. Quelle donnée écarte la planète ${k} de la liste des planètes favorables à la vie ?`,
      figure,
      bon: 'elle n’a pas d’eau liquide',
      faux: [
        ['elle n’a pas d’atmosphère', 'La fiche indique qu’elle a une atmosphère.'],
        ['sa surface est trop chaude', 'Sa température reste proche de celle de la Terre.'],
        ['sa surface est trop froide', 'Sa température reste proche de celle de la Terre.'],
      ],
      hint: 'Compare sa fiche avec les trois conditions.',
      pourquoi: [`Lis la fiche de la planète ${k}.`, 'Cherche la condition qui manque.'],
    }),
  );
};

export const conditionsVie = notionTerre({
  id: 'v6-conditions-vie',
  title: 'Les conditions de la vie sur Terre',
  memo: [
    'La vie sur Terre demande une **atmosphère**, une température compatible et de l’eau liquide.',
    'La Terre est à 150 millions de km du Soleil, entre Vénus et Mars.',
    'Son **effet de serre** garde une température favorable aux êtres vivants.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'La Terre est la seule planète du Système solaire à abriter la vie.',
      source: 'cnes-planete-terre',
      citation:
        'La Terre est la seule planète du Système solaire à contenir de l’eau sous ses 3 formes (liquide, solide et gazeuse), et en grande quantité. Et la seule, également, à abriter la vie.',
    },
    {
      type: 'metier',
      text: 'Des missions spatiales s’intéressent aux planètes habitables.',
      source: 'cnes-exoplanetes',
      citation: 'Plusieurs missions spatiales s’intéressent ainsi aux planètes habitables',
    },
  ],
  faits: [
    'conditions-programme',
    'seule-vie',
    'temperature-terre',
    'atmosphere',
    'composition',
    'effet-serre-vie',
    'protection',
    'part-eau',
    'venus-temperature',
    'venus-distance',
    'venus-serre',
    'mars-temperature',
    'mars-distance',
    'mars-atmosphere',
    'mars-eau',
    'mars-glace',
    'mars-co2',
    'habitable',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
