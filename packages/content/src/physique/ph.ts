import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import { association, ordre, saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { references } from './donnees-constitution.ts';
import { formulesAcceptees } from './formules-ions.ts';

// ——— pH, acides et bases (3e) ———

export type Nature = 'acide' | 'neutre' | 'basique';

export const natureDe = (ph: number): Nature => (ph < 7 ? 'acide' : ph > 7 ? 'basique' : 'neutre');

/** Échantillons et pH mesurés : des données de l’exercice. */
export const ECHANTILLONS: readonly (readonly [string, number])[] = [
  ['de jus de citron', 2.4],
  ['de soda au cola', 2.6],
  ['de vinaigre', 2.9],
  ['de jus d’orange', 3.5],
  ['de café', 5.1],
  ['d’eau de pluie', 5.6],
  ['de lait', 6.6],
  ['d’eau pure', 7],
  ['d’eau salée', 7],
  ['d’eau de mer', 8.1],
  ['d’eau savonneuse', 9.7],
  ['de lessive diluée', 10.4],
  ['d’eau de Javel diluée', 11.3],
  ['de déboucheur de canalisation', 13.2],
];

const fr = (ph: number) => String(ph).replace('.', ',');

/** pH au dixième entre deux bornes (incluses), en dixièmes. */
const tirePh = (rng: Rng, min: number, max: number) => rng.int(min, max) / 10;
const phDe = (rng: Rng, nature: Nature, proche = false) =>
  nature === 'neutre' ? 7 : nature === 'acide' ? tirePh(rng, proche ? 61 : 12, 69) : tirePh(rng, 71, proche ? 79 : 128);

const NATURES: readonly Nature[] = ['acide', 'neutre', 'basique'];
const LIBELLE: Readonly<Record<Nature, string>> = {
  acide: 'Solution acide',
  neutre: 'Solution neutre',
  basique: 'Solution basique',
};
const COMPARAISON: Readonly<Record<Nature, string>> = {
  acide: 'plus petit que 7',
  neutre: 'égal à 7',
  basique: 'plus grand que 7',
};
const POURQUOI: Readonly<Record<Nature, string>> = {
  acide: 'Une solution acide a un pH plus petit que 7.',
  neutre: 'Une solution neutre a un pH égal à 7.',
  basique: 'Une solution basique a un pH plus grand que 7.',
};

const niveau1 = (rng: Rng): QuestionDraft => {
  const nature = rng.pick(NATURES);
  const ph = phDe(rng, nature);
  const { answer, traps: t } = choice(
    rng,
    LIBELLE[nature],
    NATURES.filter((n) => n !== nature).map((n) => ({ label: LIBELLE[n], why: POURQUOI[n] })),
    true,
  );
  return {
    prompt: `Une mesure sur une solution donne pH = ${fr(ph)}. Choisis son caractère.`,
    answer,
    traps: t,
    hint: 'Compare le nombre mesuré avec 7.',
    steps: [
      `Compare le pH avec 7 : ${fr(ph)} est ${COMPARAISON[nature]}.`,
      `Rappelle-toi : ${POURQUOI[nature]}`,
      `Conclus : **${LIBELLE[nature]}**.`,
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const paires = rng.shuffle(NATURES).map((n) => [`pH = ${fr(phDe(rng, n, true))}`, LIBELLE[n]] as const);
  const lignes = paires.map(([gauche]) => gauche);
  return {
    prompt: `Associe chaque mesure à un caractère : ${lignes.join(' ; ')}.`,
    answer: association(rng, paires),
    hint: 'Les valeurs sont proches : regarde de quel côté de 7 elles se placent.',
    steps: [
      'Compare chaque pH avec 7, même quand l’écart est petit.',
      'Rappelle-toi : sous 7, acide ; à 7, neutre ; au-dessus, basique.',
      `Associe : ${paires.map(([g, d]) => `**${g}** → ${d}`).join(' ; ')}.`,
    ],
    targetSeconds: 45,
  };
};

const ACCEPTEES: Readonly<Record<Nature, readonly string[]>> = {
  acide: ['acide', 'solution acide', 'une solution acide', 'elle est acide'],
  neutre: ['neutre', 'solution neutre', 'une solution neutre', 'elle est neutre'],
  basique: [
    'basique',
    'solution basique',
    'une solution basique',
    'elle est basique',
    'alcalin',
    'alcaline',
    'solution alcaline',
  ],
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const [nom, ph] = rng.pick(ECHANTILLONS);
  const nature = natureDe(ph);
  const { answer, traps: t } = saisie(
    ACCEPTEES[nature],
    NATURES.filter((n) => n !== nature).map((n) => [n, POURQUOI[n]] as const),
  );
  return {
    prompt: `Pour un échantillon ${nom}, on mesure pH = ${fr(ph)}. Écris en un mot le caractère de cette solution.`,
    answer,
    traps: t,
    hint: 'Place la valeur par rapport à 7, puis nomme le caractère.',
    steps: [
      `Compare le pH avec 7 : ${fr(ph)} est ${COMPARAISON[nature]}.`,
      `Rappelle-toi : ${POURQUOI[nature]}`,
      `Écris donc : **${nature}**.`,
    ],
    targetSeconds: 35,
  };
};

const CARACTERES = ECHANTILLONS.filter(([, ph]) => ph !== 7);

const niveau4Ion = (rng: Rng): QuestionDraft => {
  const [nom, ph] = rng.pick(CARACTERES);
  const acide = ph < 7;
  const bonnes = acide
    ? formulesAcceptees('H', 1, '+')
    : [...formulesAcceptees('OH', 1, '-'), ...formulesAcceptees('HO', 1, '-')];
  const { answer, traps: t } = saisie(bonnes, [
    [acide ? 'OH-' : 'H+', `Cet ion est associé au caractère ${acide ? 'basique' : 'acide'}.`],
    [acide ? 'H' : 'OH', 'Il manque la charge : un ion porte un signe.'],
    [acide ? 'H-' : 'OH+', 'Le signe de la charge est inversé.'],
  ]);
  return {
    prompt: `Un échantillon ${nom} a un pH de ${fr(ph)}. Écris la formule de l’ion associé à son caractère.`,
    answer,
    traps: t,
    hint: 'Trouve d’abord le caractère, puis pense à l’ion qui lui correspond.',
    steps: [
      `Compare avec 7 : la solution est ${acide ? 'acide' : 'basique'}.`,
      'Rappelle-toi : H⁺ va avec le caractère acide, OH⁻ avec le caractère basique.',
      `Écris la formule : **${acide ? 'H⁺' : 'OH⁻'}**.`,
    ],
    targetSeconds: 50,
  };
};

const ACIDES = ECHANTILLONS.filter(([, ph]) => ph < 7);

const niveau4Ordre = (rng: Rng): QuestionDraft => {
  const quatre = rng
    .shuffle(ACIDES)
    .slice(0, 4)
    .sort((a, b) => a[1] - b[1]);
  const etiquettes = quatre.map(([nom, ph]) => `Échantillon ${nom} : pH ${fr(ph)}`);
  return {
    prompt: `Range ces échantillons acides, du plus acide au moins acide : ${quatre
      .map(([nom]) => nom.replace(/^(de |d’)/, ''))
      .sort()
      .join(', ')}.`,
    answer: ordre(rng, etiquettes),
    hint: 'Demande-toi comment le pH varie quand les ions H⁺ sont plus concentrés.',
    steps: [
      'Rappelle-toi : plus les ions H⁺ sont concentrés, plus le pH est petit.',
      'Range donc les valeurs de pH de la plus petite à la plus grande.',
      `Écris cet ordre : ${quatre.map(([, ph]) => `**${fr(ph)}**`).join(' puis ')}.`,
    ],
    targetSeconds: 60,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau4Ion(rng) : niveau4Ordre(rng));

const LETTRES = ['A', 'B', 'C', 'D'] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  const valeurs = rng.shuffle([phDe(rng, 'neutre'), tirePh(rng, 15, 35), tirePh(rng, 42, 66), tirePh(rng, 78, 125)]);
  const lettre = (v: number) => valeurs.indexOf(v);
  const mini = Math.min(...valeurs);
  const maxi = Math.max(...valeurs);
  // L’ion demandé est tantôt H⁺, tantôt OH⁻ : la réponse ne se devine pas d’une question à l’autre.
  const cible = rng.pick([maxi, rng.pick(valeurs.filter((v) => v < 7))]);
  const acide = cible < 7;
  const ion = acide ? 'H⁺' : 'OH⁻';
  return {
    prompt: 'Lis le compte rendu de mesures. Complète les phrases.',
    figure: {
      kind: 'document',
      title: 'Compte rendu de mesures (données de l’exercice)',
      lines: [
        'Une élève mesure le pH de quatre solutions inconnues.',
        ...LETTRES.map((l, k) => `Solution ${l} : pH = ${fr(valeurs[k] ?? 7)}.`),
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        'La solution neutre est la solution ',
        '. La plus acide est la solution ',
        `. Au caractère de la solution de pH ${fr(cible)}, on associe l’ion `,
        '.',
      ],
      blanks: [
        { mode: 'list', options: [...LETTRES], correct: lettre(7) },
        { mode: 'list', options: [...LETTRES], correct: lettre(mini) },
        {
          mode: 'text',
          accepted: acide
            ? formulesAcceptees('H', 1, '+')
            : [...formulesAcceptees('OH', 1, '-'), ...formulesAcceptees('HO', 1, '-')],
        },
      ],
    },
    hint: 'Commence par la valeur 7, puis cherche la plus petite et la plus grande valeur.',
    steps: [
      `Repère le pH 7 : c’est la solution **${LETTRES[lettre(7)] ?? ''}**, neutre.`,
      `Cherche le plus petit pH, ${fr(mini)} : c’est la solution **${LETTRES[lettre(mini)] ?? ''}**.`,
      `Compare ${fr(cible)} avec 7 : c’est ${COMPARAISON[natureDe(cible)]}, donc ${natureDe(cible)}.`,
      `Associe au caractère ${natureDe(cible)} l’ion **${ion}**.`,
    ],
    targetSeconds: 100,
  };
};

export const phAcidesBases: Skill = {
  id: 'p3-ph',
  title: 'pH, acides et bases',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Les poissons sont très sensibles à l’acidité de l’eau.',
      source: 'cnrtl-ph',
      citation: 'Les poissons sont très sensibles au degré d’acidité ou d’alcalinité de l’eau',
    },
    {
      type: 'histoire',
      text: 'En 1909, le Danois Sørensen a introduit la notion de pH.',
      source: 'cnrtl-basique',
      citation: 'En 1909, le Danois S.-P.-L. Sorensen introduisit le concept de pH',
    },
  ],
  lesson: {
    memo: [
      'Le **pH** donne le caractère : **solution acide** sous 7, **solution neutre** à 7, **solution basique** au-dessus.',
      'Au caractère acide on associe les **ions hydrogène** H⁺, au caractère basique les **ions hydroxyde** OH⁻.',
      'Plus les ions H⁺ sont concentrés, plus le pH est petit : pH 2 est plus acide que pH 5.',
    ],
    ...references(
      'ph-programme',
      'ph-ions-programme',
      'ions-h-oh',
      'ph-bornes',
      'ph-neutre',
      'neutre-chimie',
      'acidite-concentration',
      'ion-hydrogene',
      'ion-hydroxyde',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
