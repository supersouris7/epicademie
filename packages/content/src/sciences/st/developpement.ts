import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME_2026 } from './donnees.ts';
import { association, maj, ordre, saisie } from './outils.ts';

// ——— Développement et croissance : de la fécondation à la naissance, ovipare et vivipare (programme du CM1, 2026) ———

interface Mot {
  readonly mot: string;
  readonly accepte: readonly string[];
  readonly sens: string;
  /** Sens en quelques mots, pour le corrigé des associations. */
  readonly court: string;
  readonly scene: string;
  /** Aide qui ne donne pas le mot. */
  readonly indice: string;
}

const MOTS: readonly Mot[] = [
  {
    mot: 'la fécondation',
    accepte: ['fécondation', 'la fécondation', 'une fécondation', 'fecondation', 'la fecondation'],
    sens: 'l’union d’une cellule du mâle et d’une cellule de la femelle',
    court: 'union',
    scene: 'Une cellule du mâle et une cellule de la femelle s’unissent.',
    indice: 'Cela se passe au tout début, avec deux cellules.',
  },
  {
    mot: 'l’embryon',
    accepte: ['embryon', 'l’embryon', 'un embryon'],
    sens: 'le petit être qui se forme après la fécondation',
    court: 'petit qui se forme',
    scene: 'Après la fécondation, un tout petit être se forme peu à peu. Comment s’appelle ce petit être ?',
    indice: 'On cherche le nom d’un être, pas d’un moment.',
  },
  {
    mot: 'l’éclosion',
    accepte: ['éclosion', 'l’éclosion', 'une éclosion', 'eclosion', 'l’eclosion'],
    sens: 'le moment où le petit sort de son œuf',
    court: 'sortie de l’œuf',
    scene: 'La coquille se casse : le petit sort de l’œuf.',
    indice: 'Pense à ce qui arrive à la coquille.',
  },
  {
    mot: 'la naissance',
    accepte: ['naissance', 'la naissance', 'une naissance', 'mise bas', 'la mise bas'],
    sens: 'le moment où le petit sort du corps de sa mère',
    court: 'sortie de la mère',
    scene: 'Le petit sort du corps de sa mère.',
    indice: 'Ici, il n’y a pas de coquille à casser.',
  },
  {
    mot: 'la larve',
    accepte: ['larve', 'la larve', 'une larve'],
    sens: 'la première forme de certains animaux, avant l’adulte',
    court: 'forme avant l’adulte',
    scene: 'Qu’est-ce que le têtard, qui n’est pas encore une grenouille adulte ?',
    indice: 'C’est une forme que l’animal a avant d’être adulte.',
  },
  {
    mot: 'la croissance',
    accepte: ['croissance', 'la croissance', 'une croissance'],
    sens: 'le fait de grandir peu à peu',
    court: 'grandir',
    scene: 'Mois après mois, le jeune animal gagne des centimètres.',
    indice: 'Pense à la taille qui augmente.',
  },
  {
    mot: 'un ovipare',
    accepte: ['ovipare', 'un ovipare', 'une ovipare', 'ovipares'],
    sens: 'un animal qui pond des œufs',
    court: 'pond des œufs',
    scene: 'Le petit du pigeon se forme dans un œuf, hors de sa mère. Le pigeon est donc…',
    indice: 'Regarde où le petit se forme.',
  },
  {
    mot: 'un vivipare',
    accepte: ['vivipare', 'un vivipare', 'une vivipare', 'vivipares'],
    sens: 'un animal dont l’embryon grandit dans le corps de la mère',
    court: 'grandit dans la mère',
    scene: 'Les chatons se forment dans le corps de la chatte. Le chat est donc…',
    indice: 'Regarde où les petits se forment.',
  },
];

function motDe(nom: string): Mot {
  const m = MOTS.find((x) => x.accepte[0] === nom);
  if (!m) throw new Error(`Mot inconnu : ${nom}`);
  return m;
}

const estMode = (m: Mot) => m.mot.startsWith('un ');

const faux = (m: Mot) => ({ label: m.mot, why: `${maj(m.mot)}, c’est ${m.sens}. Relis la scène.` });

const niveau1 = (rng: Rng): QuestionDraft => {
  const m = rng.pick(MOTS);
  // Les deux modes de reproduction vont ensemble : la forme du mot ne trahit pas la réponse.
  const pair = estMode(m) ? MOTS.filter((x) => x !== m && estMode(x)) : [];
  const autres = rng.shuffle(MOTS.filter((x) => x !== m && !pair.includes(x)));
  const { answer, traps: tr } = choice(rng, m.mot, [...pair, ...autres].slice(0, 2).map(faux));
  return {
    prompt: `${m.scene} Choisis le mot qui convient.`,
    answer,
    traps: tr,
    hint: m.indice,
    steps: [
      'Cherche ce qui arrive, et à qui.',
      `Compare avec le mémo : ${m.mot}, c’est ${m.sens}.`,
      `Choisis : **${m.mot}**.`,
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(MOTS).slice(0, 3);
    return {
      prompt: `Associe chaque mot à son sens : ${trois.map((m) => m.mot).join(', ')}.`,
      answer: association(
        rng,
        trois.map((m) => [m.mot, maj(m.sens)] as const),
      ),
      hint: 'Commence par le mot que tu connais le mieux.',
      steps: [
        'Commence par le mot que tu connais le mieux.',
        'Cherche son sens, puis passe au mot suivant.',
        `Relie : ${trois.map((m) => `**${m.mot}** → ${m.court}`).join(' ; ')}.`,
      ],
      targetSeconds: 45,
    };
  }
  const m = rng.pick(MOTS);
  const { answer, traps: tr } = choice(
    rng,
    maj(m.sens),
    rng
      .shuffle(MOTS.filter((x) => x !== m))
      .slice(0, 3)
      .map((x) => ({ label: maj(x.sens), why: `Cela décrit ${x.mot}, pas ${m.mot}.` })),
  );
  return {
    prompt: `Choisis le sens de « ${m.mot} ».`,
    answer,
    traps: tr,
    hint: 'Pense au moment où l’on emploie ce mot.',
    steps: ['Relis le mot demandé.', 'Cherche le sens qui parle de la même chose.', `Choisis : **${m.sens}**.`],
    targetSeconds: 35,
  };
};

const CYCLES: readonly { de: string; etapes: readonly string[] }[] = [
  {
    de: 'un animal qui pond des œufs',
    etapes: ['fécondation', 'l’embryon se forme dans l’œuf', 'éclosion', 'le jeune grandit'],
  },
  {
    de: 'un animal vivipare',
    etapes: ['fécondation', 'l’embryon se forme dans le corps de la mère', 'naissance', 'le jeune grandit'],
  },
  {
    de: 'la grenouille',
    etapes: ['fécondation', 'l’embryon se forme dans l’œuf', 'éclosion du têtard', 'le têtard devient grenouille'],
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const c = rng.pick(CYCLES);
    return {
      prompt: `Range les étapes du développement pour ${c.de}.`,
      answer: ordre(rng, c.etapes),
      hint: 'Au tout début, il y a la rencontre de deux cellules.',
      steps: [
        'Cherche l’étape qui lance tout : l’union de deux cellules.',
        'Place ensuite le petit qui se forme, puis sa sortie.',
        `Vérifie : **${c.etapes.join(' → ')}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const m = rng.pick(MOTS);
  const { answer, traps: tr } = saisie(
    m.accepte,
    MOTS.filter((x) => x !== m).map((x) => [x.accepte[0] ?? '', faux(x).why] as const),
  );
  return {
    prompt: `${m.scene} Écris le mot qui convient.`,
    answer,
    traps: tr,
    hint: m.indice,
    steps: [
      'Cherche ce qui arrive, et à qui.',
      `Compare avec le mémo : ${m.mot}, c’est ${m.sens}.`,
      `Écris : **${m.mot}**.`,
    ],
    targetSeconds: 35,
  };
};

/** Fiches vraies : les oiseaux sont ovipares, les mammifères cités vivipares (CNRTL). */
const MODES: readonly { fiche: string; mode: 'ovipare' | 'vivipare' }[] = [
  { fiche: 'La femelle du pigeon pond des œufs.', mode: 'ovipare' },
  { fiche: 'La femelle du manchot pond des œufs.', mode: 'ovipare' },
  { fiche: 'Les petits du chat grandissent d’abord dans le corps de la mère.', mode: 'vivipare' },
  { fiche: 'Le petit de la baleine grandit d’abord dans le corps de sa mère.', mode: 'vivipare' },
  { fiche: 'Le petit de la chauve-souris grandit d’abord dans le corps de sa mère.', mode: 'vivipare' },
];

/** Étape à retrouver entre deux autres (le mot attendu ne figure pas dans l’énoncé). */
const MANQUES: readonly { texte: string; mot: string; pieges: readonly string[] }[] = [
  {
    texte: 'Deux cellules s’unissent, puis un embryon se forme. Comment s’appelle cette union ?',
    mot: 'fécondation',
    pieges: ['naissance', 'croissance'],
  },
  {
    texte: 'La fécondation a eu lieu. Quel être se forme alors, avant la sortie du petit ?',
    mot: 'embryon',
    pieges: ['larve', 'fécondation'],
  },
  {
    texte: 'Chez un ovipare, l’embryon est formé dans l’œuf. Quel moment suit, quand le petit sort ?',
    mot: 'éclosion',
    pieges: ['naissance', 'fécondation'],
  },
  {
    texte: 'Chez un vivipare, l’embryon est formé dans la mère. Quel moment suit, quand le petit sort ?',
    mot: 'naissance',
    pieges: ['éclosion', 'fécondation'],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const cinq = rng.shuffle(MOTS).slice(0, 5);
    return {
      prompt: `Relie chaque sens à son mot : ${cinq.map((m) => m.mot).join(', ')}.`,
      answer: association(
        rng,
        cinq.map((m) => [maj(m.sens), m.mot] as const),
      ),
      hint: 'Sépare les étapes et les sortes d’animaux.',
      steps: [
        'Lis un sens à la fois.',
        'Cherche d’abord les mots que tu connais le mieux.',
        `Vérifie : ${cinq.map((m) => `**${m.mot}** → ${m.court}`).join(' ; ')}.`,
      ],
      targetSeconds: 70,
    };
  }
  if (t === 1) {
    const c = rng.pick(MODES);
    const autre = c.mode === 'ovipare' ? 'vivipare' : 'ovipare';
    const { answer, traps: tr } = saisie(motDe(c.mode).accepte, [
      [autre, `Pas encore. ${maj(autre)}, c’est ${motDe(autre).sens}.`],
      ['larve', 'Une larve est une forme de l’animal. Elle ne dit pas où le petit se forme.'],
    ]);
    return {
      prompt: `${c.fiche} Cet animal est-il ovipare ou vivipare ? Écris le mot.`,
      answer,
      traps: tr,
      hint: 'Le petit se forme-t-il dans un œuf pondu ?',
      steps: [
        'Lis où le petit se forme.',
        'Demande-toi : dans un œuf pondu, ou dans la mère ?',
        `Écris : **${c.mode}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const c = rng.pick(MANQUES);
  const juste = motDe(c.mot);
  const { answer, traps: tr } = saisie(juste.accepte, [
    ...c.pieges.map((p) => [p, `${maj(motDe(p).mot)}, c’est ${motDe(p).sens}.`] as const),
    ...(c.mot === 'embryon'
      ? ['fœtus', 'le fœtus'].map(
          (f) => [f, 'Ici, on attend le mot du mémo pour le petit qui se forme juste après la fécondation.'] as const,
        )
      : []),
  ]);
  return {
    prompt: `${c.texte} Écris son nom.`,
    answer,
    traps: tr,
    hint: 'Récite les étapes dans l’ordre, sans en sauter.',
    steps: [
      'Redis les étapes : commence par le début.',
      'Repère celle que décrit la question.',
      `Écris : **${juste.mot}**.`,
    ],
    targetSeconds: 40,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(['Zibou', 'Lumo', 'Tipi']);
  const oeuf = rng.int(0, 1) === 0;
  const mode = oeuf ? 'ovipare' : 'vivipare';
  const debut = rng.pick([2, 3, 4]);
  const sortie = debut + rng.pick([15, 18, 21]);
  const t1 = rng.pick([4, 5, 6]);
  const t2 = t1 + rng.pick([3, 4, 5]);
  const t3 = t2 + rng.pick([6, 7, 8]);
  const figure = {
    kind: 'document' as const,
    title: `Carnet d’élevage de ${nom}, animal imaginaire`,
    lines: [
      `Jour ${debut} : fécondation.${oeuf ? ' La femelle pond ensuite un œuf.' : ' L’embryon grandit dans le corps de la mère.'}`,
      `Jour ${sortie} : le petit sort ${oeuf ? 'de l’œuf' : 'du corps de la mère'}. Il mesure ${t1} cm.`,
      `Jour ${sortie + 10} : le petit mesure ${t2} cm.`,
      `Jour ${sortie + 20} : le petit mesure ${t3} cm.`,
    ],
  };
  const sujet = `Lis le carnet de ${nom}.`;
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: `${sujet} Calcule la durée entre la fécondation et la sortie du petit, en jours.`,
      figure,
      answer: num(sortie - debut, 'jours'),
      traps: traps(r(sortie - debut), [
        [sortie, 'C’est le jour de la sortie. Enlève le jour de la fécondation.'],
        [sortie + debut, 'On cherche une durée : il faut soustraire.'],
      ]),
      hint: 'Repère les deux jours, puis soustrais.',
      steps: [
        'Repère le jour de la fécondation et celui de la sortie.',
        `Calcule ${sortie} − ${debut}.`,
        `Écris la durée : **${sortie - debut} jours**.`,
      ],
      targetSeconds: 60,
    };
  }
  if (t === 1) {
    return {
      prompt: `${sujet} De combien de centimètres le petit grandit-il, de sa sortie à la dernière mesure ?`,
      figure,
      answer: num(t3 - t1, 'cm'),
      traps: traps(r(t3 - t1), [
        [t3, 'C’est la taille au dernier jour. Enlève la taille de départ.'],
        [t3 - t2, 'Tu es parti de la deuxième mesure. Pars de la sortie.'],
        [t3 + t1, 'On cherche un écart : il faut soustraire.'],
      ]),
      hint: 'Prends la première et la dernière taille.',
      steps: [
        'Repère la taille à la sortie et la dernière taille.',
        `Calcule ${t3} − ${t1}.`,
        `Écris la croissance : **${t3 - t1} cm**.`,
      ],
      targetSeconds: 60,
    };
  }
  const autre = oeuf ? 'vivipare' : 'ovipare';
  const { answer, traps: tr } = saisie(motDe(mode).accepte, [
    [autre, `Pas encore. ${maj(autre)}, c’est ${motDe(autre).sens}.`],
  ]);
  return {
    prompt: `${sujet} Cet animal est-il ovipare ou vivipare ? Écris le mot.`,
    figure,
    answer,
    traps: tr,
    hint: 'Relis la première ligne : où le petit se forme-t-il ?',
    steps: [
      'Lis la première ligne du carnet.',
      'Cherche où le petit se forme : œuf pondu ou mère.',
      `Écris : **${mode}**.`,
    ],
    targetSeconds: 50,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const developpement: Skill = {
  id: 'vcm1-developpement',
  title: 'Développement et croissance',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Chez les animaux, tout commence par la **fécondation** : puis un **embryon** se forme.',
      'Un **ovipare**, comme le pigeon, pond des œufs ; chez un **vivipare**, comme le chat, l’embryon grandit dans la mère.',
      'Après l’**éclosion** ou la naissance, le jeune ou la **larve** grandit : c’est la **croissance**.',
    ],
    source: `${PROGRAMME_2026} : « Décrire les étapes du développement des animaux de la fécondation à la naissance » ; « fécondation, développement de l’embryon (dans l’œuf ou les voies génitales de la femelle), éclosion ou naissance de la larve ou du jeune » ; définitions : Trésor de la langue française (CNRTL).`,
    sources: [
      PROGRAMME_2026,
      'cnrtl-fecondation',
      'cnrtl-embryon',
      'cnrtl-ovipare',
      'cnrtl-vivipare',
      'cnrtl-larve',
      'cnrtl-tetard',
      'cnrtl-croissance',
      'cnrtl-oiseau',
      'cnrtl-mammifere',
      'cnrtl-chat',
      'cnrtl-baleine',
      'cnrtl-chauve-souris',
      'cnrtl-pigeon',
      'cnrtl-manchot',
    ],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Chez les vivipares, le petit se développe d’abord dans le corps de sa mère.',
      source: 'cnrtl-vivipare',
      citation: 'dont les petits accomplissent leur évolution embryonnaire dans le corps de la mère',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
