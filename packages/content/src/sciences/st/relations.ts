import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, maj, saisie } from './outils.ts';

// ——— Les relations dans un écosystème : milieu de vie, êtres vivants, prédation, coopération ———

interface Chasse {
  readonly predateur: string;
  readonly proie: string;
}

/** Scènes inventées : la capture est donnée par l'énoncé. */
const CHASSES: readonly Chasse[] = [
  { predateur: 'la mésange', proie: 'la chenille' },
  { predateur: 'le héron', proie: 'la grenouille' },
  { predateur: 'la coccinelle', proie: 'le puceron' },
  { predateur: 'la chouette', proie: 'le mulot' },
  { predateur: 'le brochet', proie: 'le gardon' },
  { predateur: 'l’araignée', proie: 'la mouche' },
];

interface Entraide {
  readonly qui: string;
  readonly texte: string;
}

/** Exemples de coopération sourcés : pollinisation (programme), anémone et bernard-l'hermite (Académie), lichen (TLFi). */
const ENTRAIDES: readonly Entraide[] = [
  {
    qui: 'L’abeille et la fleur',
    texte: 'L’abeille visite les fleurs et transporte leur pollen. Les deux y gagnent.',
  },
  {
    qui: 'L’anémone de mer et le bernard-l’hermite',
    texte: 'L’anémone de mer et le bernard-l’hermite vivent ensemble. Chacun tire profit de l’autre sans lui nuire.',
  },
  {
    qui: 'L’algue et le champignon du lichen',
    texte: 'Dans un lichen, une algue et un champignon vivent ensemble, et chacun en profite.',
  },
];

const PREDATION = 'la prédation';
const COOPERATION = 'la coopération';

const ENTRAIDE_ACCEPTEE = [
  'coopération',
  'la coopération',
  'une coopération',
  'cooperation',
  'la cooperation',
  'une cooperation',
  'mutualisme',
  'le mutualisme',
  'entraide',
  'l’entraide',
  'une entraide',
  'symbiose',
  'la symbiose',
  'une symbiose',
  'collaboration',
  'la collaboration',
  'une collaboration',
  'interaction mutualiste',
  'une interaction mutualiste',
  'l’interaction mutualiste',
];

const chasse = (c: Chasse) => `${maj(c.predateur)} attrape ${c.proie} pour s’en nourrir.`;

const niveau1 = (rng: Rng): QuestionDraft => {
  const entraide = rng.int(0, 1) === 0;
  const texte = entraide ? rng.pick(ENTRAIDES).texte : chasse(rng.pick(CHASSES));
  const bon = entraide ? COOPERATION : PREDATION;
  const { answer, traps: tr } = choice(rng, bon, [
    entraide
      ? { label: PREDATION, why: 'Personne ne mange personne ici : les deux y gagnent.' }
      : { label: COOPERATION, why: 'L’un mange l’autre : la proie n’y gagne rien.' },
    { label: 'la germination', why: 'La germination, c’est une graine qui commence à pousser, pas une relation.' },
  ]);
  return {
    prompt: `${texte} Comment s’appelle cette relation ?`,
    answer,
    traps: tr,
    hint: 'Demande-toi : est-ce que l’un mange l’autre, ou est-ce que les deux y gagnent ?',
    steps: [
      'Cherche qui fait quoi dans la phrase.',
      entraide ? 'Remarque que les deux y gagnent.' : 'Remarque qu’un animal en capture un autre.',
      `Choisis **${bon}**.`,
    ],
    targetSeconds: 25,
  };
};

const COMPOSANTS = ['Le milieu de vie', 'Un être vivant', 'Une interaction'] as const;
const EXEMPLES: readonly (readonly [string, string, string])[] = [
  ['L’eau et la vase de la mare', 'La grenouille', 'Le héron mange la grenouille'],
  ['La terre et les pierres du talus', 'Le lézard', 'La mésange mange la chenille'],
  ['Le tronc mort et l’air de la forêt', 'Le mulot', 'La chouette mange le mulot'],
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const e = rng.pick(EXEMPLES);
    return {
      prompt: `Un écosystème a trois parties. Associe : ${e.join(' ; ')}.`,
      answer: association(
        rng,
        e.map((x, i) => [x, COMPOSANTS[i] ?? ''] as const),
      ),
      hint: 'Un être vivant est seul. Une interaction met deux vivants en relation.',
      steps: [
        `Cherche le lieu : **${e[0]} → milieu de vie**.`,
        `Cherche l’être seul : **${e[1]} → être vivant**.`,
        `Relie l’action : **${e[2]} → interaction**.`,
      ],
      targetSeconds: 50,
    };
  }
  const c = rng.pick(CHASSES);
  const demande = rng.pick(['proie', 'prédateur'] as const);
  const bon = demande === 'proie' ? c.proie : c.predateur;
  const autre = demande === 'proie' ? c.predateur : c.proie;
  const tiers = rng.pick(CHASSES.filter((x) => x !== c));
  const { answer, traps: tr } = choice(rng, bon, [
    {
      label: autre,
      why: demande === 'proie' ? 'C’est celui qui capture : le prédateur.' : 'C’est celui qui est mangé : la proie.',
    },
    { label: tiers.predateur, why: 'Cet animal n’apparaît pas dans la scène.' },
    { label: tiers.proie, why: 'Cet animal n’apparaît pas dans la scène.' },
  ]);
  return {
    prompt: `${chasse(c)} Dans cette scène, qui est ${demande === 'proie' ? 'la proie' : 'le prédateur'} ?`,
    answer,
    traps: tr,
    hint: 'Le prédateur capture. La proie est capturée.',
    steps: [
      'Cherche qui capture : c’est le prédateur.',
      'Cherche qui est capturé : c’est la proie.',
      `Choisis **${bon}**.`,
    ],
    targetSeconds: 35,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  const c = rng.pick(CHASSES);
  if (t === 0) {
    return {
      prompt: `${chasse(c)} Complète avec les mots de la leçon.`,
      answer: {
        kind: 'cloze',
        parts: [`Dans cette scène, ${c.predateur} a le rôle de `, ` et ${c.proie} a le rôle de `, '.'],
        blanks: [
          { mode: 'text', accepted: ['prédateur', 'predateur', 'prédatrice', 'predatrice'] },
          { mode: 'text', accepted: ['proie', 'la proie'] },
        ],
      },
      hint: 'L’un chasse, l’autre est chassé.',
      steps: [
        'Cherche qui capture : c’est le prédateur.',
        'Cherche qui est mangé : c’est la proie.',
        'Écris **prédateur**, puis **proie**.',
      ],
      targetSeconds: 40,
    };
  }
  if (t === 1) {
    const demande = rng.pick(['proie', 'prédateur'] as const);
    const accepte =
      demande === 'proie'
        ? ['proie', 'la proie', 'une proie']
        : [
            'prédateur',
            'le prédateur',
            'un prédateur',
            'predateur',
            'le predateur',
            'un predateur',
            'prédatrice',
            'la prédatrice',
            'une prédatrice',
            'predatrice',
          ];
    const { answer, traps: tr } = saisie(accepte, [
      demande === 'proie'
        ? ['prédateur', 'Le prédateur capture ; ici on cherche celui qui est mangé.']
        : ['proie', 'La proie est capturée ; ici on cherche celui qui capture.'],
      ['végétal', 'Le mot cherché décrit le rôle dans une chasse.'],
      ...(demande === 'prédateur'
        ? [['chasseur', 'C’est l’idée ! Écris maintenant le mot de la leçon.'] as const]
        : []),
    ]);
    return {
      prompt: `${chasse(c)} Comment appelle-t-on ${demande === 'proie' ? c.proie : c.predateur} dans cette relation ? Écris le mot de la leçon.`,
      answer,
      traps: tr,
      hint: 'Les deux mots du mémo : l’un chasse, l’autre est chassé.',
      steps: [
        'Cherche qui capture et qui est capturé.',
        `Retrouve le rôle de : ${demande === 'proie' ? c.proie : c.predateur}.`,
        `Écris **${demande}**.`,
      ],
      targetSeconds: 35,
    };
  }
  const e = rng.pick(ENTRAIDES);
  const { answer, traps: tr } = saisie(ENTRAIDE_ACCEPTEE, [
    ['prédation', 'Personne ne mange personne : les deux y gagnent.'],
    ['compétition', 'Ils ne se disputent rien ici : les deux y gagnent.'],
    ['pollinisation', 'La pollinisation transporte le pollen. Nomme la relation où les deux gagnent.'],
  ]);
  return {
    prompt: `${e.texte} Écris le nom de ce type de relation.`,
    answer,
    traps: tr,
    hint: 'Demande-toi qui y gagne dans cette scène.',
    steps: ['Cherche si l’un mange l’autre.', 'Remarque que les deux y gagnent.', 'Écris **coopération**.'],
    targetSeconds: 35,
  };
};

const MOTS: readonly (readonly [string, string])[] = [
  ['L’ensemble d’un milieu, de ses êtres vivants et de leurs liens', 'Écosystème'],
  ['Celui qui capture un animal pour s’en nourrir', 'Prédateur'],
  ['L’être vivant capturé pour servir de nourriture', 'Proie'],
  ['Une relation où les deux y gagnent', 'Coopération'],
  ['L’endroit où vivent des êtres vivants', 'Milieu de vie'],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0) {
    const m = rng.shuffle(MOTS);
    return {
      prompt: 'Associe chaque description à son mot.',
      answer: association(rng, m),
      hint: 'Commence par les mots que tu connais le mieux.',
      steps: [
        'Commence par les mots que tu connais.',
        'Relie : **l’ensemble → écosystème** ; **l’endroit → milieu de vie**.',
        'Relie : **capture → prédateur** ; **capturé → proie** ; **deux gagnants → coopération**.',
      ],
      targetSeconds: 70,
    };
  }
  const entraide = rng.int(0, 1) === 0;
  const scene = entraide ? rng.pick(ENTRAIDES).texte : chasse(rng.pick(CHASSES));
  const accepte = entraide
    ? ENTRAIDE_ACCEPTEE
    : ['prédation', 'la prédation', 'une prédation', 'predation', 'la predation', 'une predation'];
  const { answer, traps: tr } = saisie(accepte, [
    entraide
      ? ['prédation', 'Aucun des deux ne mange l’autre.']
      : ['coopération', 'La proie n’y gagne rien : ce n’est pas une coopération.'],
    ['écosystème', 'L’écosystème est l’ensemble ; on demande le nom de la relation.'],
  ]);
  return {
    prompt: `${scene} Écris le mot de la leçon qui nomme précisément cette relation.`,
    answer,
    traps: tr,
    hint: 'Qui y gagne dans cette scène ?',
    steps: [
      'Cherche si l’un mange l’autre.',
      entraide ? 'Remarque que les deux y gagnent.' : 'Remarque que la proie n’y gagne rien.',
      `Écris **${entraide ? 'coopération' : 'prédation'}**.`,
    ],
    targetSeconds: 45,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const nb = rng.int(2, 3);
  const choisies = rng.shuffle(CHASSES).slice(0, nb);
  const entraides = rng.shuffle(ENTRAIDES).slice(0, 3 - nb + 1);
  const lignes = rng.shuffle([...choisies.map(chasse), ...entraides.map((e) => e.texte)]);
  const figure = { kind: 'document' as const, title: 'Carnet d’un naturaliste (exemple inventé)', lines: lignes };
  const sujet = `Lis le carnet (${lignes.length} observations).`;
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: `${sujet} Combien d’observations décrivent une prédation ?`,
      figure,
      answer: num(nb),
      traps: traps(r(nb), [
        [lignes.length, 'Toutes les lignes ne sont pas des chasses : certaines montrent une coopération.'],
        [entraides.length, 'Tu as compté les coopérations. Compte les chasses.'],
      ]),
      hint: 'Repère les lignes où un animal en attrape un autre pour le manger.',
      steps: [
        'Lis les observations une par une.',
        'Garde celles où un animal en capture un autre.',
        `Compte-les et écris **${nb}**.`,
      ],
      targetSeconds: 60,
    };
  }
  if (t === 1) {
    const c = rng.pick(choisies);
    const { answer, traps: tr } = saisie(
      ['prédation', 'la prédation', 'une prédation', 'predation', 'la predation', 'une predation'],
      [['coopération', 'La proie n’y gagne rien.']],
    );
    return {
      prompt: `${sujet} Quel nom donne-t-on à la relation entre ${c.predateur} et ${c.proie} ?`,
      figure,
      answer,
      traps: tr,
      hint: 'Relis la ligne qui parle de ces deux animaux.',
      steps: [`Retrouve la ligne qui parle de : ${c.proie}.`, 'Regarde qui capture qui.', 'Écris **prédation**.'],
      targetSeconds: 50,
    };
  }
  const bon = 'Le milieu de vie, les êtres vivants et les interactions';
  const { answer, traps: tr } = choice(rng, bon, [
    { label: 'Seulement les animaux', why: 'Il manque les végétaux, les autres vivants et le milieu.' },
    { label: 'Seulement le milieu de vie', why: 'Un écosystème contient aussi des êtres vivants et leurs relations.' },
    { label: 'Les animaux et les objets fabriqués', why: 'Les objets fabriqués ne définissent pas un écosystème.' },
  ]);
  return {
    prompt: `${sujet} Pour décrire entièrement un écosystème, que faut-il présenter ?`,
    figure,
    answer,
    traps: tr,
    hint: 'Il y a trois parties à ne pas oublier.',
    steps: [
      'Rappelle-toi les trois parties d’un écosystème.',
      'Élimine les réponses où il en manque une.',
      `Choisis : **${bon}**.`,
    ],
    targetSeconds: 60,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const relations: Skill = {
  id: 'vcm2-relations',
  title: 'Les relations dans un écosystème',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'savais-tu',
      text: 'Un lichen, c’est l’association d’une algue et d’un champignon.',
      source: 'cnrtl-symbiose',
      citation: "Un lichen est la symbiose d'une algue et d'un champignon",
    },
  ],
  lesson: {
    memo: [
      'Un **écosystème** réunit un milieu de vie, des êtres vivants et leurs **interactions**.',
      'Dans la **prédation**, un **prédateur** capture une **proie** et la mange.',
      'Dans la **coopération**, les deux y gagnent, comme l’abeille et la fleur !',
    ],
    source: `${PROGRAMME} : « Caractériser, à partir d’un exemple, un écosystème par son milieu de vie, l’ensemble des êtres vivants et les interactions en son sein » ; « Décrire plusieurs types de relations entre espèces au sein d’un écosystème (coopérations, prédation, etc.) » ; pollinisation, exemple de coopération ; proie, prédateur, mutualisme : Académie française.`,
    sources: [
      PROGRAMME,
      'academie-ecosysteme',
      'academie-proie',
      'academie-predateur',
      'academie-mutualisme',
      'cnrtl-symbiose',
    ],
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
