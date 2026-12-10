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
  /** Ce que la question demande d’écrire, sans nommer le mot. */
  readonly quest: string;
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
    quest: 'nom de cette union',
    indice: 'Cela se passe au tout début, avec deux cellules.',
  },
  {
    mot: 'l’embryon',
    accepte: ['embryon', 'l’embryon', 'un embryon'],
    sens: 'le petit être qui se forme avant de sortir',
    court: 'petit pas encore sorti',
    scene: 'Après la fécondation, un tout petit être se forme peu à peu.',
    quest: 'nom de ce petit être',
    indice: 'On cherche le nom d’un être, pas d’un moment.',
  },
  {
    mot: 'l’éclosion',
    accepte: ['éclosion', 'l’éclosion', 'une éclosion', 'eclosion', 'l’eclosion', 'une eclosion'],
    sens: 'le moment où le petit sort de son œuf',
    court: 'sortie de l’œuf',
    scene: 'La coquille se casse : le petit sort de l’œuf.',
    quest: 'nom de ce moment',
    indice: 'Pense à ce qui arrive à la coquille.',
  },
  {
    mot: 'la naissance',
    accepte: ['naissance', 'la naissance', 'une naissance', 'mise bas', 'la mise bas'],
    sens: 'le moment où le petit sort du corps de sa mère',
    court: 'sortie de la mère',
    scene: 'Le petit sort du corps de sa mère.',
    quest: 'nom de ce moment',
    indice: 'Ici, il n’y a pas de coquille à casser.',
  },
  {
    mot: 'la larve',
    accepte: ['larve', 'la larve', 'une larve'],
    sens: 'la première forme de certains animaux, avant l’adulte',
    court: 'forme avant l’adulte',
    scene: 'La chenille n’est pas encore un papillon adulte.',
    quest: 'nom de cette première forme',
    indice: 'C’est une forme que l’animal a avant d’être adulte.',
  },
  {
    mot: 'la croissance',
    accepte: ['croissance', 'la croissance', 'une croissance'],
    sens: 'le fait de grandir peu à peu',
    court: 'grandir',
    scene: 'Mois après mois, le jeune animal gagne des centimètres.',
    quest: 'nom de ce fait de grandir',
    indice: 'Pense à la taille qui augmente.',
  },
  {
    mot: 'un ovipare',
    accepte: ['ovipare', 'un ovipare', 'ovipares'],
    sens: 'un animal qui pond des œufs',
    court: 'pond des œufs',
    scene: 'Le petit du pigeon se forme dans un œuf, hors du corps de sa mère.',
    quest: 'mot du mémo qui désigne ce genre d’animal',
    indice: 'Regarde où le petit se forme.',
  },
  {
    mot: 'un vivipare',
    accepte: ['vivipare', 'un vivipare', 'vivipares'],
    sens: 'un animal dont l’embryon grandit dans le corps de la mère',
    court: 'grandit dans la mère',
    scene: 'Les chatons se forment dans le corps de la chatte.',
    quest: 'mot du mémo qui désigne ce genre d’animal',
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

/** Mot proche mais hors du mémo, expliqué. */
const horsMemo = (mot: string) =>
  mot === 'naissance'
    ? ['accouchement', 'l’accouchement', 'un accouchement'].map(
        (a) => [a, 'Ce mot parle surtout de la mère. Écris le mot du mémo pour la sortie du petit.'] as const,
      )
    : mot === 'embryon'
      ? ['fœtus', 'le fœtus', 'un fœtus'].map(
          (f) => [f, 'Ici, on attend le mot du mémo pour le petit qui se forme juste après la fécondation.'] as const,
        )
      : [];

const niveau1 = (rng: Rng): QuestionDraft => {
  const m = rng.pick(MOTS);
  // Les deux modes de reproduction vont ensemble : la forme du mot ne trahit pas la réponse.
  const pair = estMode(m) ? MOTS.filter((x) => x !== m && estMode(x)) : [];
  const autres = rng.shuffle(MOTS.filter((x) => x !== m && !pair.includes(x)));
  const { answer, traps: tr } = choice(rng, m.mot, [...pair, ...autres].slice(0, 2).map(faux));
  return {
    prompt: `${m.scene} Choisis le ${m.quest}.`,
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
    etapes: ['fécondation', 'l’embryon se forme dans l’œuf', 'éclosion du têtard', 'le têtard grandit'],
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
  const { answer, traps: tr } = saisie(m.accepte, [
    ...MOTS.filter((x) => x !== m).map((x) => [x.accepte[0] ?? '', faux(x).why] as const),
    ...horsMemo(m.accepte[0] ?? ''),
  ]);
  return {
    prompt: `${m.scene} Écris le ${m.quest}.`,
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

/** Indices vrais, sans la définition : les oiseaux sont ovipares, les mammifères cités vivipares (CNRTL). */
const MODES: readonly { fiche: string; mode: 'ovipare' | 'vivipare' }[] = [
  { fiche: 'Un petit pigeon casse sa coquille pour sortir.', mode: 'ovipare' },
  { fiche: 'Un petit manchot casse sa coquille pour sortir.', mode: 'ovipare' },
  { fiche: 'Les chatons sortent du corps de la chatte, déjà formés.', mode: 'vivipare' },
  { fiche: 'Le petit de la baleine sort du corps de sa mère, déjà formé.', mode: 'vivipare' },
  { fiche: 'Le petit de la chauve-souris sort du corps de sa mère, déjà formé.', mode: 'vivipare' },
];

/** Étape à retrouver entre deux autres (le mot attendu ne figure pas dans l’énoncé). */
const MANQUES: readonly { texte: string; mot: string; pieges: readonly string[] }[] = [
  {
    texte: 'Deux cellules s’unissent, puis un embryon se forme. Écris le nom de cette union.',
    mot: 'fécondation',
    pieges: ['naissance', 'croissance'],
  },
  {
    texte: 'La fécondation a eu lieu. Écris le nom de l’être qui se forme alors, avant la sortie du petit.',
    mot: 'embryon',
    pieges: ['larve', 'fécondation'],
  },
  {
    texte: 'Chez un ovipare, l’embryon est formé dans l’œuf. Écris le nom du moment où le petit sort.',
    mot: 'éclosion',
    pieges: ['naissance', 'fécondation'],
  },
  {
    texte: 'Chez un vivipare, l’embryon est formé dans la mère. Écris le nom du moment où le petit sort.',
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
      prompt: `${c.fiche} Écris le mot du mémo qui désigne ce genre d’animal.`,
      answer,
      traps: tr,
      hint: 'Devine d’abord où le petit s’est formé.',
      steps: [
        'Cherche d’où sort le petit.',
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
    ...horsMemo(c.mot),
  ]);
  return {
    prompt: c.texte,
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
  const duree = rng.pick([24, 27, 30]);
  const sortie = debut + duree;
  const suivi = rng.pick([10, 12, 14]);
  const t1 = rng.pick([4, 5, 6]);
  const t2 = t1 + rng.pick([3, 4, 5]);
  const t3 = t2 + rng.pick([6, 7, 8]);
  // Aucune ligne ne nomme l’étape ni le mode : il faut rapprocher les indices.
  const figure = {
    kind: 'document' as const,
    title: `Carnet d’élevage de ${nom}, animal imaginaire`,
    lines: [
      `Jour ${debut} : une cellule du mâle et une cellule de la femelle s’unissent.`,
      oeuf
        ? `Jour ${debut + 6} : la femelle pond un œuf.`
        : `Jour ${debut + 6} : le ventre de la femelle grossit, on sent le petit à l’intérieur.`,
      `Jour ${sortie} : on voit le petit pour la première fois. Il mesure ${t1} cm.`,
      `Jour ${sortie + suivi / 2} : le petit mesure ${t2} cm.`,
      `Jour ${sortie + suivi} : le petit mesure ${t3} cm.`,
    ],
  };
  const sujet = `Lis le carnet de ${nom}.`;
  const t = rng.int(0, 3);
  if (t === 0) {
    const ecart = duree - suivi;
    return {
      prompt: `${sujet} Le développement avant la sortie dure combien de jours de plus que le suivi du petit après sa sortie ?`,
      figure,
      answer: num(ecart, 'jours'),
      traps: traps(r(ecart), [
        [duree, 'C’est la durée avant la sortie. Compare-la avec la durée du suivi.'],
        [suivi, 'C’est la durée du suivi. Compare-la avec la durée avant la sortie.'],
        [duree + suivi, 'On compare deux durées : il faut soustraire à la fin.'],
      ]),
      hint: 'Calcule deux durées, puis compare-les.',
      steps: [
        `Calcule avant la sortie : ${sortie} − ${debut} = ${duree} jours.`,
        `Calcule après la sortie : ${sortie + suivi} − ${sortie} = ${suivi} jours.`,
        `Compare : ${duree} − ${suivi} = **${ecart} jours**.`,
      ],
      targetSeconds: 90,
    };
  }
  if (t === 1) {
    const avant = t2 - t1;
    const apres = t3 - t2;
    const ecart = apres - avant;
    return {
      prompt: `${sujet} Le petit grandit en deux périodes, entre ses trois mesures. De combien de centimètres grandit-il de plus dans la seconde ?`,
      figure,
      answer: num(ecart, 'cm'),
      traps: traps(r(ecart), [
        [apres, 'C’est la croissance de la seconde période. Compare-la avec la première.'],
        [t3 - t1, 'C’est la croissance totale. On compare les deux périodes.'],
        [avant, 'C’est la croissance de la première période. Compare-la avec la seconde.'],
      ]),
      hint: 'Calcule la croissance de chaque période, puis compare.',
      steps: [
        `Calcule la première période : ${t2} − ${t1} = ${avant} cm.`,
        `Calcule la seconde période : ${t3} − ${t2} = ${apres} cm.`,
        `Compare : ${apres} − ${avant} = **${ecart} cm**.`,
      ],
      targetSeconds: 90,
    };
  }
  const moment = t === 2;
  const juste = motDe(moment ? (oeuf ? 'éclosion' : 'naissance') : mode);
  const autre = motDe(moment ? (oeuf ? 'naissance' : 'éclosion') : oeuf ? 'vivipare' : 'ovipare');
  const { answer, traps: tr } = saisie(juste.accepte, [
    [autre.accepte[0] ?? '', `Pas encore. ${maj(autre.mot)}, c’est ${autre.sens}.`],
    ...(moment ? horsMemo(juste.accepte[0] ?? '') : []),
  ]);
  return {
    prompt: moment
      ? `${sujet} Écris le nom de ce qui arrive le jour ${sortie}.`
      : `${sujet} Écris le mot du mémo qui désigne ce genre d’animal.`,
    figure,
    answer,
    traps: tr,
    hint: `Relis la ligne du jour ${debut + 6} : où le petit se forme-t-il ?`,
    steps: [
      `Lis la ligne du jour ${debut + 6}.`,
      oeuf ? 'Repère que le petit se forme dans un œuf pondu.' : 'Repère que le petit se forme dans la mère.',
      `Écris : **${juste.mot}**.`,
    ],
    targetSeconds: 60,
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
      'Chez les animaux, tout commence par la **fécondation**, puis un **embryon** se forme.',
      'Un **ovipare**, comme le pigeon, pond des œufs ; chez un **vivipare**, comme le chat, l’embryon grandit dans la mère.',
      'Après l’**éclosion** ou la naissance, le petit ou la **larve** grandit : c’est la **croissance**.',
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
