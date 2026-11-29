import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { ecrituresForme } from './energie-formes.ts';
import { association, ordre, saisie } from './outils.ts';

// ——— Énergie et vie quotidienne : conversions simples et usages (programme du cycle 3) ———

type Forme = 'pesanteur' | 'cinétique' | 'électrique';
const NOM: Record<Forme, string> = {
  pesanteur: 'énergie de pesanteur',
  cinétique: 'énergie cinétique',
  électrique: 'énergie électrique',
};
const FORMES = Object.keys(NOM) as Forme[];

interface Conversion {
  readonly de: Forme;
  readonly vers: Forme;
  readonly scene: string;
  readonly phrase: string;
}

const CONVERSIONS: readonly Conversion[] = [
  {
    de: 'pesanteur',
    vers: 'cinétique',
    scene: 'Une bille tombe du haut d’une table.',
    phrase: 'Observe la chute : la bille descend et prend de la vitesse.',
  },
  {
    de: 'pesanteur',
    vers: 'cinétique',
    scene: 'L’eau d’une chute tombe sur la roue d’un moulin et la fait tourner.',
    phrase: 'Suis l’eau : elle descend et met la roue en mouvement.',
  },
  {
    de: 'pesanteur',
    vers: 'cinétique',
    scene: 'Un enfant se laisse glisser du haut d’un toboggan.',
    phrase: 'Observe l’enfant : il descend et va plus vite.',
  },
  {
    de: 'cinétique',
    vers: 'électrique',
    scene: 'Le vent fait tourner une éolienne qui produit du courant.',
    phrase: 'Suis les pales : leur mouvement permet de produire du courant.',
  },
  {
    de: 'cinétique',
    vers: 'électrique',
    scene: 'La roue d’une dynamo de vélo tourne et produit du courant.',
    phrase: 'Suis la roue : son mouvement permet de produire du courant.',
  },
];

const texteConv = (c: Conversion) => `${NOM[c.de]} → ${NOM[c.vers]}`;
const TOUTES: readonly string[] = [
  'énergie de pesanteur → énergie cinétique',
  'énergie cinétique → énergie électrique',
  'énergie cinétique → énergie de pesanteur',
  'énergie électrique → énergie de pesanteur',
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONVERSIONS);
  const { answer, traps } = choice(
    rng,
    NOM[c.vers],
    FORMES.filter((f) => f !== c.vers).map((f) => ({
      label: NOM[f],
      why: f === c.de ? 'Pas encore : c’est la forme du départ. Cherche la forme à la fin.' : `Pas encore. ${c.phrase}`,
    })),
  );
  return {
    prompt: `${c.scene} Au départ, il y a de l’${NOM[c.de]}. Choisis la forme obtenue.`,
    answer,
    traps,
    hint: 'Regarde ce qui se passe à la fin de la scène.',
    steps: [
      'Cherche la nouvelle forme : convertir, c’est changer de forme.',
      c.phrase,
      `Choisis la forme obtenue : **${NOM[c.vers]}**.`,
    ],
    targetSeconds: 25,
  };
};

const USAGES = [
  ['le chauffage', ['Un radiateur chauffe la chambre', 'Un poêle chauffe le salon']],
  ['les transports', ['Un bus emmène les élèves', 'Un train relie deux villes']],
  ['la production d’électricité', ['Une éolienne fabrique du courant', 'Une centrale de barrage fabrique du courant']],
] as const;

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = USAGES.map(([u, e]) => [u, rng.pick(e)] as const);
    const objets = paires.map(([, e]) => e.split(' ').slice(0, 2).join(' ').toLowerCase());
    return {
      prompt: `Associe chaque usage à son exemple : ${objets.join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Pour chaque exemple, demande-toi : chauffer, déplacer ou faire du courant ?',
      steps: [
        'Lis chaque exemple et regarde ce qu’il fait.',
        'Relie : chauffer, se déplacer ou produire du courant.',
        'Termine en reliant chaque usage à **son** exemple.',
      ],
      targetSeconds: 40,
    };
  }
  const c = rng.pick(CONVERSIONS);
  const bonne = texteConv(c);
  const { answer, traps } = choice(
    rng,
    bonne,
    TOUTES.filter((x) => x !== bonne).map((x) => ({ label: x, why: `Pas encore. ${c.phrase}` })),
  );
  return {
    prompt: `${c.scene} Choisis la conversion d’énergie.`,
    answer,
    traps,
    hint: 'Cherche la forme du départ, puis la forme de l’arrivée.',
    steps: ['Lis chaque choix dans le sens « départ → arrivée ».', c.phrase, `Choisis la conversion : **${bonne}**.`],
    targetSeconds: 30,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const objet = rng.pick(['une pomme', 'une balle', 'un caillou', 'une bille']);
    return {
      prompt: `Pense à la chute d’${objet}. Complète la phrase.`,
      answer: {
        kind: 'cloze',
        parts: ['Pendant la chute, l’énergie de ', ' est convertie en énergie ', '.'],
        blanks: [
          { mode: 'list', options: ['pesanteur', 'cinétique', 'électrique'], correct: 0 },
          { mode: 'list', options: ['pesanteur', 'cinétique', 'électrique'], correct: 1 },
        ],
      },
      hint: 'Pendant une chute, l’objet descend et va plus vite.',
      steps: [
        'Regarde le départ : l’objet est haut.',
        'Observe la suite : il bouge de plus en plus vite.',
        'Choisis **pesanteur**, puis **cinétique**.',
      ],
      targetSeconds: 30,
    };
  }
  if (t === 1) {
    const juste = [
      'Le vent fait tourner les pales d’une éolienne',
      'L’éolienne produit de l’électricité',
      'Le courant circule dans les fils',
      'Une lampe s’allume dans la maison',
    ];
    return {
      prompt: 'Range les étapes, du vent jusqu’à la lampe.',
      answer: ordre(rng, juste),
      hint: 'Pars du vent et finis par la lampe.',
      steps: [
        'Cherche le début : le vent agit sur les pales.',
        'Suis ensuite le courant produit par l’éolienne.',
        'Termine par la lampe : chaque étape est à **sa** place.',
      ],
      targetSeconds: 40,
    };
  }
  const c = rng.pick(CONVERSIONS);
  const { answer, traps } = saisie(
    ecrituresForme(c.vers),
    FORMES.filter((f) => f !== c.vers).flatMap((f) => [f, NOM[f]].map((x) => [x, `Pas encore. ${c.phrase}`] as const)),
  );
  return {
    prompt: `${c.scene} Quelle forme d’énergie obtient-on ? Écris son nom.`,
    answer,
    traps,
    hint: 'Regarde la fin de la scène : du mouvement ou du courant ?',
    steps: ['Cherche ce qu’on obtient à la fin de la scène.', c.phrase, `Écris la forme : **${NOM[c.vers]}**.`],
    targetSeconds: 30,
  };
};

const CHUTES = [
  'Une bille tombe du haut d’une table.',
  'Une pomme tombe d’une branche.',
  'Un caillou tombe du haut d’un pont.',
] as const;

const COURANTS = [
  'Au pied d’un barrage, l’eau fait tourner une turbine reliée aux maisons.',
  'Sur une colline, le vent fait tourner une éolienne reliée au village.',
] as const;

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0) {
    const scene = rng.pick(COURANTS);
    const { answer, traps } = saisie(
      ecrituresForme('électrique'),
      (['cinétique', 'pesanteur'] as const).flatMap((f) =>
        [f, NOM[f]].map((x) => [x, 'Pas encore : cherche ce qui voyage dans les fils jusqu’aux habitants.'] as const),
      ),
    );
    return {
      prompt: `${scene} Quelle forme d’énergie voyage dans les fils ? Écris son nom.`,
      answer,
      traps,
      hint: 'Pense à ce qui circule dans les fils.',
      steps: [
        'Suis la machine : elle tourne et permet de produire un courant.',
        'Regarde les fils : le courant y circule.',
        'Écris la forme : **énergie électrique**.',
      ],
      targetSeconds: 35,
    };
  }
  const scene = rng.pick(CHUTES);
  const pesanteur = rng.int(0, 1) === 0;
  const bonne = pesanteur ? 'diminue' : 'augmente';
  const autre = pesanteur ? 'augmente' : 'diminue';
  const why = pesanteur
    ? 'Pas encore : regarde l’altitude. Elle baisse pendant la chute.'
    : 'Pas encore : regarde la vitesse. L’objet va de plus en plus vite.';
  const forme = pesanteur ? NOM.pesanteur : NOM['cinétique'];
  const { answer, traps } = saisie(
    [bonne, `elle ${bonne}`],
    [autre, `elle ${autre}`].map((x) => [x, why] as const),
  );
  return {
    prompt: `${scene} Pendant la chute, son ${forme} augmente ou diminue ?`,
    answer,
    traps,
    hint: 'Demande-toi ce qui change : la hauteur ou la vitesse ?',
    steps: [
      pesanteur
        ? 'Retiens que la pesanteur dépend de l’altitude.'
        : 'Retiens que la forme cinétique suit le mouvement.',
      pesanteur ? 'Observe l’objet : il perd de l’altitude.' : 'Observe l’objet : il prend de la vitesse.',
      `Écris qu’elle **${bonne}**.`,
    ],
    targetSeconds: 35,
  };
};

const BARRAGE = [
  'Un lac est retenu en haut d’un barrage.',
  'L’eau dévale un tuyau et prend de la vitesse.',
  'Elle fait tourner une turbine qui permet de produire du courant.',
] as const;

const DOCS: readonly { titre: string; lignes: readonly string[]; q: string; de: Forme; vers: Forme; why: string }[] = [
  {
    titre: 'Un moulin à eau',
    lignes: [
      'Un ruisseau descend d’une colline et tombe sur la roue d’un vieux moulin.',
      'La roue tourne et fait avancer la grosse pierre qui écrase le blé.',
    ],
    q: 'quand l’eau tombe et prend de la vitesse',
    de: 'pesanteur',
    vers: 'cinétique',
    why: 'Suis l’eau : elle perd de l’altitude et bouge plus vite.',
  },
  {
    titre: 'Une éolienne',
    lignes: [
      'Dans la plaine, le vent fait tourner les pales d’une éolienne.',
      'Un câble emporte le courant jusqu’au village.',
    ],
    q: 'dans l’éolienne',
    de: 'cinétique',
    vers: 'électrique',
    why: 'Suis les pales : leur mouvement permet de produire du courant.',
  },
  {
    titre: 'De l’eau du lac au courant',
    lignes: BARRAGE,
    q: 'dans le tuyau',
    de: 'pesanteur',
    vers: 'cinétique',
    why: 'Relis la deuxième ligne : l’eau descend et prend de la vitesse.',
  },
  {
    titre: 'De l’eau du lac au courant',
    lignes: BARRAGE,
    q: 'dans la turbine',
    de: 'cinétique',
    vers: 'électrique',
    why: 'Relis la dernière ligne : le mouvement permet de produire du courant.',
  },
  {
    titre: 'Au parc',
    lignes: ['Lina attend en haut du toboggan.', 'Elle se lance et file vers le bas.'],
    q: 'pendant la glissade',
    de: 'pesanteur',
    vers: 'cinétique',
    why: 'Observe Lina : elle descend et va de plus en plus vite.',
  },
];

/** Ce qu'on écrit après « énergie » : « de pesanteur » (ou « pesanteur »), « cinétique », « électrique ». */
const apresEnergie = (f: Forme) =>
  f === 'pesanteur' ? ['de pesanteur', 'pesanteur'] : [f, f.normalize('NFD').replace(/\p{M}/gu, '')];

const niveau5 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0) {
    const juste = ['énergie de pesanteur', 'énergie cinétique', 'énergie électrique'];
    return {
      prompt: 'Lis le texte. Range les formes d’énergie, du lac jusqu’au courant.',
      figure: { kind: 'document', title: 'De l’eau du lac au courant', lines: BARRAGE },
      answer: ordre(rng, juste),
      hint: 'Cherche une forme pour chaque ligne du texte.',
      steps: [
        'Commence par le lac en hauteur : énergie de pesanteur.',
        'Suis l’eau qui bouge : énergie cinétique.',
        'Termine par le courant : énergie **électrique**.',
      ],
      targetSeconds: 50,
    };
  }
  const d = rng.pick(DOCS);
  return {
    prompt: `Lis le texte. Complète la conversion qui a lieu ${d.q}.`,
    figure: { kind: 'document', title: d.titre, lines: d.lignes },
    answer: {
      kind: 'cloze',
      parts: ['L’énergie ', ' est convertie en énergie ', '.'],
      blanks: [
        { mode: 'text', accepted: apresEnergie(d.de) },
        { mode: 'text', accepted: apresEnergie(d.vers) },
      ],
    },
    hint: 'Écris d’abord la forme du départ, puis celle de l’arrivée.',
    steps: [
      'Cherche la forme au départ, puis la forme à l’arrivée.',
      d.why,
      `Écris la conversion : **${NOM[d.de]} → ${NOM[d.vers]}**.`,
    ],
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const energieQuotidien: Skill = {
  id: 'pcm1-energie-quotidien',
  title: 'L’énergie dans la vie quotidienne',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'L’énergie sert à se chauffer, à se déplacer et à produire de l’électricité.',
      'Une **conversion d’énergie**, c’est le passage d’une forme d’énergie à une autre.',
      'Quand une bille tombe, l’**énergie de pesanteur** devient de l’**énergie cinétique**.',
    ],
    source: `${PROGRAMME} : « au cours de la chute d’un objet, son énergie de pesanteur est convertie en énergie cinétique » ; « conversion d’énergie potentielle en énergie cinétique dans un dispositif mécanique (moulin à eau par exemple) » ; « (chauffage, moyens de transport, production d’électricité, etc.) » ; « Réaliser expérimentalement un dispositif de conversion d’énergie ».`,
    sources: [PROGRAMME],
  },
  sens: [
    {
      type: 'usage',
      text: 'L’énergie sert au chauffage, aux moyens de transport et à la production d’électricité.',
      source: PROGRAMME,
      citation: 'leur utilisation (chauffage, moyens de transport, production d’électricité, etc.)',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
