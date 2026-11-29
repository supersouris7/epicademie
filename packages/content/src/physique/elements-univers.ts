import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import { saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citation, elementDe, references } from './donnees-constitution.ts';

// ——— Les éléments sur Terre et dans l’Univers (3e) ———

export const MILIEUX = ['univers', 'terre', 'vivants'] as const;
export type Milieu = (typeof MILIEUX)[number];

/** Éléments principaux de chaque milieu (programme d’enseignement scientifique de première, fait « abondance »). */
export const COMPOSITION: Readonly<Record<Milieu, readonly string[]>> = {
  univers: ['H', 'He'],
  terre: ['O', 'H', 'Fe', 'Si', 'Mg'],
  vivants: ['C', 'H', 'O', 'N'],
};

const NOM: Readonly<Record<Milieu, string>> = {
  univers: 'La matière connue de l’Univers',
  terre: 'La Terre',
  vivants: 'Les êtres vivants',
};

const liste = (noms: readonly string[]) => `${noms.slice(0, -1).join(', ')} et ${noms.at(-1) ?? ''}`;
const nomsDe = (symboles: readonly string[]) => symboles.map((s) => elementDe(s).nom);

interface Qcm {
  readonly question: string;
  readonly bon: string;
  readonly faux: readonly (readonly [string, string])[];
  readonly repere: string;
}

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis l’élément le plus abondant de l’Univers.',
    bon: 'L’hydrogène',
    faux: [
      ['L’oxygène', 'L’oxygène compte beaucoup sur Terre, mais pas autant dans tout l’Univers.'],
      ['Le fer', 'Le fer est un constituant important de la Terre, pas de tout l’Univers.'],
    ],
    repere: 'L’hydrogène est le plus abondant des éléments de l’Univers.',
  },
  {
    question: 'Choisis les deux éléments qui forment surtout la matière connue de l’Univers.',
    bon: 'Hydrogène et hélium',
    faux: [
      ['Oxygène et fer', 'Ces éléments comptent dans la Terre : pense à l’Univers entier.'],
      ['Carbone et azote', 'Ces éléments comptent chez les êtres vivants : pense à l’Univers entier.'],
    ],
    repere: 'La matière connue de l’Univers est surtout faite d’hydrogène et d’hélium.',
  },
  {
    question: 'Choisis le lieu où naissent les noyaux des éléments, à partir de l’hydrogène.',
    bon: 'Au cœur des étoiles',
    faux: [
      ['Dans l’eau des océans', 'L’eau contient des éléments déjà formés : elle n’en fabrique pas les noyaux.'],
      ['Dans les êtres vivants', 'Les êtres vivants utilisent des éléments déjà formés.'],
    ],
    repere: 'Des réactions nucléaires au sein des étoiles produisent les noyaux.',
  },
  {
    question: 'Choisis le métal le plus abondant de la croûte terrestre.',
    bon: 'L’aluminium',
    faux: [
      ['Le cuivre', 'Le cuivre est un métal utile, mais ce n’est pas le plus abondant de la croûte.'],
      ['Le calcium', 'Le calcium n’est pas le premier métal de la croûte terrestre.'],
    ],
    repere: 'L’aluminium est le métal le plus abondant de la croûte terrestre.',
  },
  {
    question: 'Choisis le gaz abondant dans les étoiles, de numéro atomique 2.',
    bon: 'L’hélium',
    faux: [
      ['L’azote', 'L’azote a pour numéro atomique 7.'],
      ['L’oxygène', 'L’oxygène a pour numéro atomique 8.'],
    ],
    repere: 'L’hélium, de numéro atomique 2, abonde dans les étoiles.',
  },
  {
    question: 'Choisis la phrase juste sur la matière des étoiles et celle de la Terre.',
    bon: 'La matière est partout de même nature',
    faux: [
      ['Les étoiles sont faites sans atomes', 'La matière observable est partout de même nature.'],
      ['Les atomes des étoiles suivent d’autres lois', 'La matière observable obéit partout aux mêmes lois.'],
    ],
    repere: 'La matière observable est partout de même nature et obéit aux mêmes lois.',
  },
  {
    question: 'Choisis ce que désigne l’expression « terres rares ».',
    bon: 'Des minerais qui contiennent certains éléments',
    faux: [
      ['Des sols où rien ne pousse', 'Ce nom ne désigne pas des champs, mais des minerais.'],
      ['Des planètes très lointaines', 'Ce nom ne désigne pas des planètes, mais des minerais.'],
    ],
    repere: 'Les « terres rares » sont des minerais qui contiennent des éléments appelés lanthanides.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(DECOUVRIR);
  const { answer, traps: t } = choice(
    rng,
    q.bon,
    q.faux.map(([label, why]) => ({ label, why })),
  );
  return {
    prompt: q.question,
    answer,
    traps: t,
    hint: 'Demande-toi de quel milieu parle la question : étoiles, Terre ou Univers.',
    steps: [
      'Repère d’abord de quel milieu parle la question.',
      `Rappelle-toi : ${q.repere}`,
      `Choisis donc : **${q.bon}**.`,
    ],
    targetSeconds: 30,
  };
};

const POURQUOI_MILIEU: Readonly<Record<Milieu, string>> = {
  univers: 'La matière connue de l’Univers est surtout faite d’hydrogène et d’hélium.',
  terre: 'La Terre est riche en oxygène, fer, silicium et magnésium, avec aussi de l’hydrogène.',
  vivants: 'Les êtres vivants sont surtout faits de carbone, d’hydrogène, d’oxygène et d’azote.',
};

const MILIEU_COURT: Readonly<Record<Milieu, string>> = {
  univers: 'l’Univers',
  terre: 'la Terre',
  vivants: 'les êtres vivants',
};

/** Groupe voisin mais faux : il mélange deux milieux. */
const MELANGE = ['He', 'C', 'Fe', 'N'];

const niveau2 = (rng: Rng): QuestionDraft => {
  const m = rng.pick(MILIEUX);
  const groupe = (symboles: readonly string[]) => liste(rng.shuffle(nomsDe(symboles)));
  if (rng.int(0, 1) === 0) {
    const bon = groupe(COMPOSITION[m]);
    const { answer, traps: t } = choice(rng, bon, [
      ...MILIEUX.filter((x) => x !== m).map((x) => ({ label: groupe(COMPOSITION[x]), why: POURQUOI_MILIEU[m] })),
      { label: groupe(MELANGE), why: POURQUOI_MILIEU[m] },
    ]);
    return {
      prompt: `${NOM[m]} : choisis le groupe des principaux éléments.`,
      answer,
      traps: t,
      hint: 'Chaque milieu a sa liste. Cherche l’élément qui la distingue.',
      steps: [
        `Pense au milieu demandé : ${MILIEU_COURT[m]}.`,
        `Rappelle-toi : ${POURQUOI_MILIEU[m]}`,
        `Choisis le groupe : **${bon}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const noms = groupe(COMPOSITION[m]);
  const { answer, traps: t } = choice(rng, NOM[m], [
    ...MILIEUX.filter((x) => x !== m).map((x) => ({ label: NOM[x], why: POURQUOI_MILIEU[x] })),
    { label: 'Aucun de ces trois milieux', why: 'Cette liste est bien celle de l’un des trois milieux.' },
  ]);
  return {
    prompt: `Un milieu est surtout formé de : ${noms}. Choisis ce milieu.`,
    answer,
    traps: t,
    hint: 'Cherche dans la liste un élément qui désigne un seul milieu.',
    steps: [`Observe la liste : ${noms}.`, `Rappelle-toi : ${POURQUOI_MILIEU[m]}`, `Choisis donc : **${NOM[m]}**.`],
    targetSeconds: 40,
  };
};

interface Ecrire {
  readonly question: string;
  readonly symbole: string;
  readonly repere: string;
}

const autresDe = (m: Milieu, symbole: string) => liste(nomsDe(COMPOSITION[m].filter((s) => s !== symbole)));

const dernier = (m: 'terre' | 'vivants', symbole: string): Ecrire => {
  const [total, rang, cites] = m === 'terre' ? ['cinq', 'cinquième', 'quatre'] : ['quatre', 'quatrième', 'trois'];
  return {
    question: `${NOM[m]} : ${total} éléments principaux. En voici ${cites} : ${autresDe(m, symbole)}. Écris le nom du ${rang}.`,
    symbole,
    repere: POURQUOI_MILIEU[m],
  };
};

const ECRIRE: readonly Ecrire[] = [
  {
    question: 'Écris le nom de l’élément le plus abondant de l’Univers.',
    symbole: 'H',
    repere: 'Le plus abondant est aussi le plus simple : un seul proton.',
  },
  {
    question: 'La matière connue de l’Univers est surtout faite d’hydrogène et d’un autre élément. Écris son nom.',
    symbole: 'He',
    repere: POURQUOI_MILIEU.univers,
  },
  {
    question: 'Écris le nom du métal le plus abondant de la croûte terrestre.',
    symbole: 'Al',
    repere: 'Ce métal léger a le numéro atomique 13.',
  },
  dernier('terre', 'Fe'),
  dernier('terre', 'Si'),
  dernier('terre', 'Mg'),
  dernier('terre', 'O'),
  dernier('vivants', 'C'),
  dernier('vivants', 'N'),
  dernier('vivants', 'O'),
];

const reponseElement = (symbole: string, erreurs: readonly string[]) => {
  const e = elementDe(symbole);
  const article = /^[aeiouyhé]/.test(e.nom) ? `l’${e.nom}` : `le ${e.nom}`;
  return saisie(
    [...new Set([e.nom, e.symbole, article, article.replace('’', "'"), e.nom.normalize('NFD').replace(/\p{M}/gu, '')])],
    erreurs
      .filter((s) => s !== symbole)
      .map((s) => [elementDe(s).nom, 'Ce n’est pas l’élément cherché : relis la liste du milieu demandé.'] as const),
  );
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(ECRIRE);
  const e = elementDe(q.symbole);
  const { answer, traps: t } = reponseElement(q.symbole, ['H', 'He', 'O', 'C']);
  return {
    prompt: q.question,
    answer,
    traps: t,
    hint: 'Redis dans ta tête la liste des éléments de ce milieu.',
    steps: [
      'Repère le milieu dont parle la question.',
      'Cherche la liste de ses principaux éléments.',
      `Écris : **${e.nom}** (${e.symbole}).`,
    ],
    targetSeconds: 45,
  };
};

interface Commun {
  readonly question: string;
  readonly symbole: string;
  readonly methode: string;
}

const COMMUNS: readonly Commun[] = [
  {
    question: 'Un seul élément est principal dans l’Univers, sur Terre et chez les êtres vivants. Écris son nom.',
    symbole: 'H',
    methode: 'Compare les trois listes et garde le nom présent partout.',
  },
  {
    question: 'En plus de l’hydrogène, un élément est principal sur Terre et chez les êtres vivants. Écris son nom.',
    symbole: 'O',
    methode: 'Compare la liste de la Terre avec celle des êtres vivants.',
  },
  {
    question: 'Un élément principal de l’Univers n’est cité ni pour la Terre ni pour les êtres vivants. Écris son nom.',
    symbole: 'He',
    methode: 'Élimine de la liste de l’Univers les noms cités ailleurs.',
  },
];

const niveau4Commun = (rng: Rng): QuestionDraft => {
  const q = rng.pick(COMMUNS);
  const e = elementDe(q.symbole);
  const { answer, traps: t } = reponseElement(q.symbole, ['H', 'He', 'O', 'C', 'Fe']);
  return {
    prompt: q.question,
    answer,
    traps: t,
    hint: 'Écris au brouillon les listes des milieux, puis compare-les.',
    steps: ['Écris au brouillon la liste de chaque milieu.', q.methode, `Écris : **${e.nom}** (${e.symbole}).`],
    targetSeconds: 60,
  };
};

const ORIGINE: readonly { readonly mot: string; readonly accepte: readonly string[] }[] = [
  { mot: 'nucléaires', accepte: ['nucléaires', 'nucleaires', 'nucléaire', 'nucleaire'] },
  { mot: 'étoiles', accepte: ['étoiles', 'etoiles', 'étoile', 'etoile'] },
  { mot: 'hydrogène', accepte: ['hydrogène', 'hydrogene', 'H'] },
];
const SEGMENTS = [
  'Les noyaux des éléments viennent de réactions ',
  ' qui se produisent au cœur des ',
  ', à partir de l’élément de départ : l’',
  '.',
] as const;

/** Deux des trois mots à retrouver : le troisième reste écrit dans la phrase. */
const niveau4Origine = (rng: Rng): QuestionDraft => {
  const cache = rng.int(0, 2);
  const parts: string[] = [SEGMENTS[0]];
  const trous: (typeof ORIGINE)[number][] = [];
  ORIGINE.forEach((o, k) => {
    const suite = SEGMENTS[k + 1] ?? '';
    if (k === cache) parts.push(`${parts.pop() ?? ''}${o.mot}${suite}`);
    else {
      trous.push(o);
      parts.push(suite);
    }
  });
  return {
    prompt: `Complète la phrase sur l’origine des éléments. Un mot est déjà écrit : « ${ORIGINE[cache]?.mot ?? ''} ».`,
    answer: { kind: 'cloze', parts, blanks: trous.map((o) => ({ mode: 'text', accepted: o.accepte })) },
    hint: 'Pense à l’endroit, au type de réaction et à l’élément le plus simple.',
    steps: [
      'Rappelle-toi l’histoire : à partir d’un élément de départ, d’autres noyaux se forment.',
      'Cherche ce qui manque : le lieu, le type de réaction ou l’élément de départ.',
      `Complète avec : ${trous.map((o) => `**${o.mot}**`).join(' et ')}.`,
    ],
    targetSeconds: 60,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau4Commun(rng) : niveau4Origine(rng));

const LETTRES = ['A', 'B', 'C'] as const;

interface Comparaison {
  readonly symbole: string;
  /** Milieux comparés, désignés par leur lettre. */
  readonly phrase: (lettres: Readonly<Record<Milieu, string>>) => string;
  readonly methode: string;
}

const trier = (...lettres: string[]) => lettres.sort().join(' et ');

const COMPARAISONS: readonly Comparaison[] = [
  {
    symbole: 'O',
    phrase: (l) => `Hormis H, l’élément commun aux milieux ${trier(l.terre, l.vivants)} a pour symbole `,
    methode: 'Compare ces deux listes et écarte H.',
  },
  {
    symbole: 'He',
    phrase: (l) => `L’élément du milieu ${l.univers} absent des milieux ${trier(l.terre, l.vivants)} a pour symbole `,
    methode: 'Élimine les symboles présents dans les deux autres listes.',
  },
  {
    symbole: 'H',
    phrase: () => 'L’élément présent dans les trois milieux a pour symbole ',
    methode: 'Cherche le symbole écrit dans les trois listes.',
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const ordreMilieux = rng.shuffle(MILIEUX);
  const lettreDe = (m: Milieu) => LETTRES[ordreMilieux.indexOf(m)] ?? 'A';
  const lettres = { univers: lettreDe('univers'), terre: lettreDe('terre'), vivants: lettreDe('vivants') };
  const cherche = rng.pick(MILIEUX);
  const comparaison = rng.pick(COMPARAISONS);
  const e = elementDe(rng.pick(['C', 'N', 'O', 'Mg', 'Si', 'Fe'] as const));
  return {
    prompt: 'Lis le document sur trois milieux inconnus. Complète les phrases.',
    figure: {
      kind: 'document',
      title: 'Principaux éléments de trois milieux',
      lines: [
        ...ordreMilieux.map((m) => `Milieu ${lettreDe(m)} : ${rng.shuffle(COMPOSITION[m]).join(', ')}.`),
        'Numéros atomiques : C, 6 ; N, 7 ; O, 8 ; Mg, 12 ; Si, 14 ; Fe, 26.',
        'Les milieux sont : la matière connue de l’Univers, la Terre, les êtres vivants.',
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        `${NOM[cherche]} : c’est le milieu `,
        `. ${comparaison.phrase(lettres)}`,
        `. Un atome ${e.de} possède `,
        ' électrons.',
      ],
      blanks: [
        { mode: 'list', options: [...LETTRES], correct: ordreMilieux.indexOf(cherche) },
        { mode: 'text', accepted: [comparaison.symbole] },
        { mode: 'text', accepted: [String(e.z)] },
      ],
    },
    hint: 'Identifie chaque liste, compare les symboles, puis pense à l’atome neutre.',
    steps: [
      `Repère la liste demandée : c’est le milieu **${lettreDe(cherche)}**.`,
      `${comparaison.methode} Tu trouves **${comparaison.symbole}**.`,
      `Lis le numéro atomique : ${e.z}. L’atome neutre a donc **${e.z}** électrons.`,
    ],
    targetSeconds: 110,
  };
};

export const elementsUnivers: Skill = {
  id: 'p3-elements-univers',
  title: 'Les éléments dans l’Univers',
  levels: 5,
  version: 1,
  advice: 'brouillon',
  sens: [
    {
      type: 'savais-tu',
      text: 'Les noyaux des éléments se forment dans les étoiles, à partir de l’hydrogène.',
      ...citation('nucleosynthese'),
    },
    {
      type: 'histoire',
      text: 'Le nom de l’hélium vient d’un mot grec qui veut dire « soleil ».',
      source: 'cnrtl-helium',
      citation: 'Lat. sc. créé à partir du mot gr. ἥλιος « soleil »',
    },
  ],
  lesson: {
    memo: [
      'La matière connue de l’Univers est surtout faite d’hydrogène (le plus **abondant**) et d’hélium.',
      'La Terre : surtout oxygène, hydrogène, fer, silicium, magnésium ; les êtres vivants : carbone, hydrogène, oxygène, azote.',
      'Les noyaux des éléments naissent dans les étoiles, par des **réactions nucléaires** à partir de l’hydrogène.',
    ],
    ...references(
      'univers-programme',
      'meme-matiere',
      'abondance',
      'nucleosynthese',
      'hydrogene-univers',
      'helium-etoiles',
      'aluminium-croute',
      'silicium-croute',
      'terres-rares',
      ...['H', 'He', 'C', 'N', 'O', 'Mg', 'Al', 'Si', 'Fe'].map((x) => `element-${x}`),
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
