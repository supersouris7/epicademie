import { num, traps } from '../build.ts';
import { div, fmt, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association, maj } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationSignaux3e, referencesSignaux3e } from './donnees-signaux-3e.ts';
import { ecrituresNombre } from './outils-energie.ts';
import { qcm, type Qcm } from './outils-gravitation.ts';

// ——— Ondes lumineuses et ondes sonores : milieu, vitesses, d = v × t (3e) ———
// Les vitesses (340 m/s, 300 000 km/s), durées et distances des exercices sont des données de l’énoncé.

const VITESSE_SON = 340;
const VITESSE_LUMIERE = 300_000;
const DONNEE = `Prends ${VITESSE_SON} m/s pour la vitesse du son dans l’air et considère la lumière comme instantanée.`;

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis l’onde qui peut se propager dans le vide.',
    bon: 'La lumière',
    faux: [
      ['Le son', 'Le son se propage par vibrations de la matière : sans matière, il ne passe pas.'],
      ['Les deux', 'Seule la lumière se propage sans support matériel.'],
    ],
    repere: 'la lumière se propage même sans matière, pas le son.',
    demarche: 'Pense au vide : il ne contient aucune matière.',
    hint: 'Une seule des deux ondes a besoin de matière pour se propager.',
  },
  {
    question: 'Choisis l’onde la plus rapide.',
    bon: 'La lumière',
    faux: [
      ['Le son', 'Le son va à environ 340 m/s dans l’air, la lumière à environ 300 000 km/s.'],
      ['Les deux vont aussi vite', 'La lumière est des centaines de milliers de fois plus rapide que le son.'],
    ],
    repere: 'la lumière va à environ 300 000 km/s, le son dans l’air à environ 340 m/s.',
    demarche: 'Compare les deux vitesses que tu connais.',
    hint: 'Un éclair se voit bien avant que le tonnerre s’entende.',
  },
  {
    question: 'Choisis l’onde qui a besoin d’un milieu matériel pour se propager.',
    bon: 'Le son',
    faux: [
      ['La lumière', 'La lumière traverse le vide : elle n’a pas besoin de matière.'],
      ['Aucune des deux', 'Le son est une vibration de la matière : sans matière, il ne se propage pas.'],
    ],
    repere: 'le son se propage par vibrations de la matière (air, eau, solide).',
    demarche: 'Pense à ce qui vibre quand un son se propage.',
    hint: 'Une des deux ondes est une vibration de la matière.',
  },
  {
    question: 'Choisis le milieu matériel qui transporte le bruit d’un orage jusqu’à ton oreille.',
    bon: 'L’air',
    faux: [
      ['Le vide', 'Le vide ne contient pas de matière : le son n’y passe pas.'],
      ['Un rayon lumineux', 'Un rayon lumineux n’est pas un milieu matériel et ne transporte pas le son.'],
    ],
    repere: 'le son se propage dans un milieu matériel, ici l’air.',
    demarche: 'Cherche ce qui se trouve entre l’orage et toi et qui contient de la matière.',
    hint: 'Ce milieu est un gaz que tu respires.',
  },
  {
    question: 'Choisis la valeur proche de la vitesse de la lumière dans le vide.',
    bon: '300 000 km/s',
    faux: [
      ['340 m/s', 'C’est la vitesse du son dans l’air, pas celle de la lumière.'],
      ['300 km/s', 'Beaucoup trop lent : la lumière va environ mille fois plus vite.'],
    ],
    repere: 'la lumière voyage dans le vide à environ 300 000 km/s.',
    demarche: 'Cherche la valeur la plus grande, adaptée à la lumière.',
    hint: 'La lumière du Soleil arrive sur Terre en quelques minutes.',
  },
  {
    question: 'Choisis ce que mesure l’année-lumière.',
    bon: 'Une distance',
    faux: [
      ['Une durée', 'Malgré le mot « année », c’est une distance : celle que la lumière parcourt en un an.'],
      ['Une vitesse', 'La vitesse de la lumière est une autre notion : l’année-lumière est une longueur.'],
    ],
    repere: 'l’année-lumière est la distance parcourue par la lumière dans le vide en une année.',
    demarche: 'Cherche la grandeur qu’on exprime en kilomètres ou en mètres.',
    hint: 'Pense à ce que la lumière fait pendant une année : elle voyage.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

interface Scene {
  readonly debut: string;
  readonly premier: string;
  readonly second: string;
}

const SCENES: readonly Scene[] = [
  { debut: 'Un orage éclate au loin.', premier: 'l’éclair', second: 'le tonnerre' },
  {
    debut: 'Un feu d’artifice explose loin de toi.',
    premier: 'la lumière de l’explosion',
    second: 'le bruit de l’explosion',
  },
  {
    debut: 'Un joueur frappe un ballon à l’autre bout du stade.',
    premier: 'l’image du coup',
    second: 'le bruit du coup',
  },
];

const niveau2Premier = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SCENES);
  return qcm(
    rng,
    {
      question: `${s.debut} Choisis ce qui arrive en premier jusqu’à toi.`,
      bon: maj(s.premier),
      faux: [
        [maj(s.second), 'Le son est bien plus lent que la lumière : il arrive après.'],
        ['Les deux en même temps', 'La lumière est des centaines de milliers de fois plus rapide que le son.'],
        ['Cela change à chaque fois', 'La lumière arrive toujours avant le son.'],
      ],
      repere: 'la lumière va bien plus vite que le son : on la voit avant de l’entendre.',
      demarche: 'Compare la vitesse de la lumière et celle du son.',
      hint: 'Pense à l’onde la plus rapide.',
    },
    35,
  );
};

const VIDES: readonly { q: string; bon: string; faux: readonly [string, string][] }[] = [
  {
    q: 'Une sonde dans le vide de l’espace filme une explosion. Choisis ce qu’elle enregistre.',
    bon: 'Des images, mais aucun son.',
    faux: [
      ['Des sons, mais aucune image.', 'La lumière traverse le vide, pas le son : c’est l’image qui arrive.'],
      ['Des images et des sons.', 'Sans matière autour de la sonde, le son ne se propage pas.'],
      ['Ni images ni sons.', 'La lumière se propage dans le vide : l’image arrive.'],
    ],
  },
  {
    q: 'Dans le vide de l’espace, une lampe s’allume près d’un haut-parleur qui vibre. Choisis ce qu’un observateur lointain reçoit.',
    bon: 'La lumière, mais pas le son.',
    faux: [
      ['Le son, mais pas la lumière.', 'La lumière traverse le vide, pas le son.'],
      ['La lumière et le son.', 'Le son a besoin de matière pour se propager.'],
      ['Ni la lumière ni le son.', 'La lumière se propage dans le vide.'],
    ],
  },
];

const niveau2Vide = (rng: Rng): QuestionDraft => {
  const v = rng.pick(VIDES);
  return qcm(
    rng,
    {
      question: v.q,
      bon: v.bon,
      faux: v.faux,
      repere: 'la lumière se propage dans le vide, le son non, car il lui faut de la matière.',
      demarche: 'Cherche ce qu’il y a autour de la sonde : de la matière ou du vide ?',
      hint: 'Une des deux ondes a besoin de matière pour se propager.',
    },
    40,
  );
};

interface Jeu {
  readonly prompt: string;
  readonly pairs: readonly (readonly [string, string])[];
}

const JEUX: readonly Jeu[] = [
  {
    prompt: 'Associe chaque mot à ce qui le décrit.',
    pairs: [
      ['Le son', 'a besoin d’un milieu matériel'],
      ['La lumière', 'traverse le vide'],
      ['Le vide', 'ne contient aucune matière'],
    ],
  },
  {
    prompt: 'Associe chaque notion à ce qui la décrit.',
    pairs: [
      ['La lumière dans le vide', 'va à environ 300 000 km/s'],
      ['Le son dans l’air', 'va à environ 340 m/s'],
      ['L’année-lumière', 'est une unité de distance'],
    ],
  },
];

const niveau2Association = (rng: Rng): QuestionDraft => {
  const jeu = rng.pick(JEUX);
  return {
    prompt: jeu.prompt,
    answer: association(rng, jeu.pairs),
    hint: 'Cherche ce qui distingue le son de la lumière : le milieu et la vitesse.',
    steps: [
      'Lis chaque description et repère son mot-clé : matière, vide ou vitesse.',
      'Rappelle-toi : le son a besoin de matière, la lumière non, et elle est bien plus rapide.',
      '**Associe chaque élément à la description qui lui correspond**.',
    ],
    targetSeconds: 50,
  };
};

const niveau2 = (rng: Rng): QuestionDraft =>
  [niveau2Premier, niveau2Vide, niveau2Association][rng.int(0, 2)]?.(rng) ?? niveau2Premier(rng);

interface Distance {
  readonly scene: (t: number) => string;
  readonly cible: string;
}

const DISTANCES: readonly Distance[] = [
  { scene: (t) => `Tu vois un éclair, puis tu entends le tonnerre ${t} s plus tard.`, cible: 'de l’orage' },
  {
    scene: (t) => `Tu vois un feu d’artifice exploser, puis tu entends le bruit ${t} s plus tard.`,
    cible: 'du feu d’artifice',
  },
  {
    scene: (t) => `Tu vois la fumée d’un coup de canon, puis tu entends la détonation ${t} s plus tard.`,
    cible: 'du canon',
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(DISTANCES);
  const t = rng.int(2, 12);
  const d = VITESSE_SON * t;
  return {
    prompt: `${s.scene(t)} ${DONNEE} Calcule la distance ${s.cible}, en m.`,
    answer: num(d, 'm'),
    traps: traps(r(d), [
      [div(r(VITESSE_SON), r(t)), 'On ne divise pas : d = v × t, c’est un produit.'],
      [VITESSE_SON + t, 'On n’additionne pas : d = v × t, c’est un produit.'],
    ]),
    hint: 'Écris la relation d = v × t, puis remplace v et t par leurs valeurs.',
    steps: [
      'Repère la vitesse du son v et la durée t dans l’énoncé.',
      'Écris la relation : d = v × t.',
      `Remplace : d = ${VITESSE_SON} × ${t} = **${fmt(r(d))} m**.`,
    ],
    targetSeconds: 50,
  };
};

/** Durée à partir d’une distance en mètres. */
const niveau4Metres = (rng: Rng): QuestionDraft => {
  const t = rng.int(2, 9);
  const d = VITESSE_SON * t;
  return {
    prompt: `Un éclair frappe à ${fmt(r(d))} m de toi. ${DONNEE} Calcule la durée entre l’éclair vu et le tonnerre entendu, en s.`,
    answer: num(t, 's'),
    traps: traps(r(t), [
      [d * VITESSE_SON, 'On ne multiplie pas : t = d ÷ v.'],
      [d - VITESSE_SON, 'On ne soustrait pas : t est le nombre qui, multiplié par v, donne d.'],
    ]),
    hint: 'Dans d = v × t, la durée est le nombre qui, multiplié par v, donne d.',
    steps: [
      'Repère la distance d et la vitesse du son v.',
      'Déduis la durée : t = d ÷ v.',
      `Remplace : t = ${fmt(r(d))} ÷ ${VITESSE_SON} = **${t} s**.`,
    ],
    targetSeconds: 65,
  };
};

/** Distance donnée en kilomètres : la convertir en mètres. */
const niveau4Km = (rng: Rng): QuestionDraft => {
  const t = rng.int(3, 8);
  const dm = VITESSE_SON * t;
  const km = fmt(r(dm, 1000));
  return {
    prompt: `Un orage est à ${km} km de toi. ${DONNEE} Calcule la durée entre l’éclair vu et le tonnerre entendu, en s.`,
    answer: num(t, 's'),
    traps: traps(r(t), [
      [r(dm, 1000), 'Tu as repris la distance en kilomètres : on cherche une durée, en secondes.'],
      [r(t, 10), 'Un kilomètre vaut 1 000 mètres, pas 100.'],
    ]),
    hint: 'La vitesse est en m/s : convertis d’abord la distance en mètres.',
    steps: [
      `Convertis la distance : ${km} km = ${fmt(r(dm))} m.`,
      'Écris la relation : t = d ÷ v.',
      `Remplace : t = ${fmt(r(dm))} ÷ ${VITESSE_SON} = **${t} s**.`,
    ],
    targetSeconds: 75,
  };
};

/** Lumière : durée du trajet sur une grande distance, la vitesse étant en km/s. */
const niveau4Lumiere = (rng: Rng): QuestionDraft => {
  const t = rng.pick([2, 3, 4, 5, 6, 8, 10]);
  const d = VITESSE_LUMIERE * t;
  return {
    prompt: `Une sonde est à ${fmt(r(d))} km de la Terre. Un signal lumineux voyage à ${fmt(r(VITESSE_LUMIERE))} km/s. Calcule la durée du trajet, en s.`,
    answer: num(t, 's'),
    traps: traps(r(t), [
      [d * VITESSE_LUMIERE, 'On ne multiplie pas : t = d ÷ v.'],
      [d - VITESSE_LUMIERE, 'On ne soustrait pas : t est le nombre qui, multiplié par v, donne d.'],
    ]),
    hint: 'Dans d = v × t, la durée est le nombre qui, multiplié par v, donne d.',
    steps: [
      'Repère la distance d et la vitesse v : elles sont toutes deux en kilomètres.',
      'Déduis la durée : t = d ÷ v.',
      `Remplace : t = ${fmt(r(d))} ÷ ${fmt(r(VITESSE_LUMIERE))} = **${t} s**.`,
    ],
    targetSeconds: 65,
  };
};

const niveau4 = (rng: Rng): QuestionDraft =>
  [niveau4Metres, niveau4Km, niveau4Lumiere][rng.int(0, 2)]?.(rng) ?? niveau4Metres(rng);

const SCENES5 = ['un orage', 'un feu d’artifice', 'un coup de canon'] as const;

/** Format brevet : document, distance en m puis en km, onde la plus rapide. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(SCENES5);
  const t = rng.int(3, 12);
  const d = VITESSE_SON * t;
  return {
    prompt: 'Lis le document. Complète les phrases.',
    figure: {
      kind: 'document',
      title: 'Mesurer la distance d’une source',
      lines: [
        `Un élève observe ${nom}. Il voit la lumière, puis entend le bruit ${t} s plus tard.`,
        `Vitesse du son dans l’air : ${VITESSE_SON} m/s. La lumière est considérée comme instantanée.`,
        'Relation : d = v × t.',
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        'La source est à ',
        ' m, soit ',
        ' km. L’élève voit la lumière avant d’entendre le bruit, car ',
        ' est plus rapide.',
      ],
      blanks: [
        { mode: 'text', accepted: ecrituresNombre(d, 'm') },
        { mode: 'text', accepted: ecrituresNombre(r(d, 1000), 'km') },
        { mode: 'list', options: ['le son', 'la lumière'], correct: 1 },
      ],
    },
    hint: 'Calcule d’abord la distance en mètres, puis convertis-la en kilomètres.',
    steps: [
      `Calcule la distance : d = ${VITESSE_SON} × ${t} = ${fmt(r(d))} m.`,
      `Convertis en kilomètres : ${fmt(r(d))} ÷ 1 000 = ${fmt(r(d, 1000))} km.`,
      'Compare les vitesses : **la lumière** va bien plus vite que le son.',
    ],
    targetSeconds: 110,
  };
};

export const ondesLumineusesSonores: Skill = {
  id: 'p3-ondes',
  title: 'Ondes lumineuses et ondes sonores',
  levels: 5,
  version: 1,
  advice: 'calculatrice',
  sens: [
    {
      type: 'usage',
      text: 'Le temps entre l’éclair et le tonnerre permet d’estimer la distance d’un orage.',
      ...citationSignaux3e('orage'),
    },
    {
      type: 'savais-tu',
      text: 'Dans le vide, la lumière se propage à environ 300 000 km/s.',
      ...citationSignaux3e('lumiere-vide'),
    },
  ],
  lesson: {
    memo: [
      'Le son est une vibration de la matière : il lui faut un **milieu matériel**, alors que la lumière traverse aussi le **vide**.',
      'La lumière va à environ 300 000 km/s et le son dans l’air à environ 340 m/s, donc d = v × t donne la distance d’un orage.',
      'Un tonnerre entendu 1 s après l’éclair vient d’un orage situé à 340 × 1 = 340 m.',
    ],
    ...referencesSignaux3e(
      'signaux-attendus',
      'ondes-matiere',
      'ondes-lumiere',
      'vitesse-son',
      'lumiere-vide',
      'vitesse-lumiere',
      'orage',
      'son-distance',
      'relation-programme',
      'annee-lumiere',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
