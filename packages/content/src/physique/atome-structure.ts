import { choice, num, traps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { ELEMENTS_3E, citation, references, type Element } from './donnees-constitution.ts';

// ——— La structure de l’atome (3e) ———

interface Qcm {
  readonly question: string;
  readonly bon: string;
  readonly faux: readonly (readonly [string, string])[];
  readonly repere: string;
}

const CHARGE_POSITIVE = 'Positive';
const CHARGE_NEGATIVE = 'Négative';
const SANS_CHARGE = 'Aucune charge';

const charge = (particule: string, bon: string, repere: string): Qcm => ({
  question: `Choisis la charge électrique ${particule}.`,
  bon,
  faux: [CHARGE_POSITIVE, CHARGE_NEGATIVE, SANS_CHARGE]
    .filter((c) => c !== bon)
    .map((c) => [c, `Vérifie la charge de chaque particule. ${repere}`] as const),
  repere,
});

const DECOUVRIR: readonly Qcm[] = [
  charge('d’un proton', CHARGE_POSITIVE, 'Un proton est chargé positivement.'),
  charge('d’un neutron', SANS_CHARGE, 'Un neutron n’a pas de charge électrique.'),
  charge('d’un électron', CHARGE_NEGATIVE, 'Un électron est chargé négativement.'),
  {
    question: 'Choisis les particules qui forment le noyau d’un atome.',
    bon: 'Des protons et des neutrons',
    faux: [
      ['Des protons et des électrons', 'Les électrons sont autour du noyau, pas dedans.'],
      ['Des électrons et des neutrons', 'Les électrons sont autour du noyau, pas dedans.'],
    ],
    repere: 'Le noyau réunit les protons et les neutrons.',
  },
  {
    question: 'Choisis ce qui entoure le noyau d’un atome.',
    bon: 'Un nuage d’électrons',
    faux: [
      ['Un nuage de protons', 'Les protons sont dans le noyau.'],
      ['Un nuage de neutrons', 'Les neutrons sont dans le noyau.'],
    ],
    repere: 'Les électrons forment un nuage autour du noyau.',
  },
  {
    question: 'Choisis la partie qui porte l’essentiel de la masse de l’atome.',
    bon: 'Le noyau',
    faux: [
      ['Le nuage d’électrons', 'Les électrons pèsent très peu : la masse est surtout au centre.'],
      ['La masse est répartie également', 'La masse n’est pas répartie également : elle est surtout au centre.'],
    ],
    repere: 'Le noyau porte l’essentiel de la masse de l’atome.',
  },
  {
    question: 'Choisis la charge électrique totale d’un atome.',
    bon: SANS_CHARGE,
    faux: [
      [CHARGE_POSITIVE, 'Les électrons compensent les protons : l’atome entier est neutre.'],
      [CHARGE_NEGATIVE, 'Les protons compensent les électrons : l’atome entier est neutre.'],
    ],
    repere: 'Un atome est électriquement neutre.',
  },
  {
    question: 'Choisis les deux sortes de particules appelées nucléons.',
    bon: 'Les protons et les neutrons',
    faux: [
      ['Les protons et les électrons', 'Un électron n’est pas dans le noyau : ce n’est pas un nucléon.'],
      ['Les neutrons et les électrons', 'Un électron n’est pas dans le noyau : ce n’est pas un nucléon.'],
    ],
    repere: 'Un nucléon est une particule du noyau.',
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
    hint: 'Dessine l’atome dans ta tête : qu’y a-t-il au centre, autour, et avec quelle charge ?',
    steps: [
      'Imagine l’atome : un noyau au centre, des électrons autour.',
      `Rappelle-toi ce repère : ${q.repere}`,
      `Choisis donc la réponse : **${q.bon}**.`,
    ],
    targetSeconds: 25,
  };
};

const PAIRES: readonly (readonly [string, string])[] = [
  ['Proton', 'particule du noyau, chargée positivement'],
  ['Neutron', 'particule du noyau, sans charge électrique'],
  ['Électron', 'particule chargée négativement, autour du noyau'],
  ['Noyau', 'partie centrale de l’atome'],
  ['Atome', 'ensemble électriquement neutre : noyau et nuage d’électrons'],
  ['Nucléon', 'nom commun au proton et au neutron'],
];

const niveau2 = (rng: Rng): QuestionDraft => {
  const trois = rng.shuffle(PAIRES).slice(0, 3);
  return {
    prompt: `Associe chaque mot à sa description : ${trois
      .map(([mot]) => mot.toLowerCase())
      .sort()
      .join(', ')}.`,
    answer: association(rng, trois),
    hint: 'Pour chaque mot, demande-toi où il se trouve et quelle est sa charge.',
    steps: [
      'Repère d’abord la place de chaque élément : au centre, autour, ou tout l’ensemble.',
      'Compare ensuite les charges : positive, négative ou aucune.',
      `Associe : ${trois.map(([mot, d]) => `**${mot}** → ${d}`).join(' ; ')}.`,
    ],
    targetSeconds: 50,
  };
};

const s = (n: number) => (n > 1 ? 's' : '');

const ligne = (e: Element) => `${e.nom} : symbole ${e.symbole}, numéro atomique ${e.z}`;

/** Extrait de tableau : l’élément demandé et trois autres, rangés par numéro atomique. */
const extrait = (rng: Rng, e: Element, autres: number) =>
  [e, ...rng.shuffle(ELEMENTS_3E.filter((x) => x.symbole !== e.symbole)).slice(0, autres)].sort((a, b) => a.z - b.z);

const niveau3 = (rng: Rng): QuestionDraft => {
  const e = rng.pick(ELEMENTS_3E);
  const tout = rng.int(0, 1) === 0;
  const tableau = extrait(rng, e, 3);
  const attendu = tout ? 2 * e.z : e.z;
  return {
    prompt: tout
      ? `Lis le tableau. Combien de particules chargées, protons et électrons réunis, possède un atome ${e.de} ?`
      : `Lis le tableau. Combien d’électrons possède un atome ${e.de} ?`,
    figure: { kind: 'document', title: 'Extrait de la classification périodique', lines: tableau.map(ligne) },
    answer: num(attendu),
    traps: traps(r(attendu), [
      [
        tout ? e.z : 2 * e.z,
        tout ? 'Tu n’as compté qu’une sorte de particules.' : 'Seuls les électrons sont demandés.',
      ],
      [e.a, 'Ce nombre compte les nucléons : cherche ce qu’indique le numéro atomique.'],
      [0, 'Un atome possède des protons et autant d’électrons.'],
      ...tableau
        .filter((x) => x !== e)
        .map((x) => [tout ? 2 * x.z : x.z, 'Tu as lu une autre ligne du tableau.'] as const),
    ]),
    hint: 'Cherche le numéro atomique, puis souviens-toi qu’un atome est neutre.',
    steps: [
      `Lis la ligne ${e.du} : le numéro atomique ${e.z} compte les protons.`,
      'Souviens-toi : un atome est neutre, avec autant d’électrons que de protons.',
      tout
        ? `Additionne : ${e.z} + ${e.z} = **${attendu}** particules chargées.`
        : `Conclus : l’atome possède **${e.z}** électron${s(e.z)}.`,
    ],
    targetSeconds: 45,
  };
};

/** L’hydrogène étudié n’a aucun neutron : cas particulier du niveau 4. */
const niveau4 = (rng: Rng): QuestionDraft => {
  const e = rng.pick(ELEMENTS_3E);
  const neutrons = e.a - e.z;
  if (rng.int(0, 1) === 0) {
    return {
      prompt: `Un noyau ${e.de} contient ${e.a} nucléon${s(e.a)}. Le numéro atomique ${e.du} est ${e.z}. Combien de neutrons contient ce noyau ?`,
      answer: num(neutrons),
      traps: traps(r(neutrons), [
        [e.a, 'Tu as compté tous les nucléons : retire les protons.'],
        [e.z, 'C’est le nombre de protons : les neutrons sont les autres nucléons.'],
        [e.a + e.z, 'Les protons font déjà partie des nucléons : il faut les retirer.'],
      ]),
      hint: 'Les nucléons regroupent deux sortes de particules. Tu en connais une.',
      steps: [
        `Repère les protons : le numéro atomique en donne ${e.z}.`,
        'Rappelle-toi : les nucléons sont les protons et les neutrons.',
        `Soustrais : ${e.a} − ${e.z} = **${neutrons}** neutron${s(neutrons)}.`,
      ],
      targetSeconds: 50,
    };
  }
  return {
    prompt: `Un atome possède ${e.z} électron${s(e.z)}. Son noyau contient ${neutrons} neutron${s(neutrons)}. Combien de nucléons contient ce noyau ?`,
    answer: num(e.a),
    traps: traps(r(e.a), [
      [neutrons, 'Tu n’as compté que les neutrons : les protons sont aussi des nucléons.'],
      [e.a + e.z, 'Les électrons ne sont pas des nucléons : compte les protons une seule fois.'],
      [e.z, 'C’est le nombre de protons : ajoute les neutrons.'],
    ]),
    hint: 'Trouve d’abord le nombre de protons à partir des électrons.',
    steps: [
      `Déduis les protons : l’atome est neutre, donc il en a ${e.z}.`,
      'Rappelle-toi : les nucléons sont les protons et les neutrons.',
      `Additionne : ${e.z} + ${neutrons} = **${e.a}** nucléon${s(e.a)}.`,
    ],
    targetSeconds: 60,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const e = rng.pick(ELEMENTS_3E.filter((x) => x.a > x.z));
  const tableau = extrait(rng, e, 4);
  const neutrons = e.a - e.z;
  return {
    prompt: 'Lis la fiche de l’atome mystère et le tableau. Complète les phrases.',
    figure: {
      kind: 'document',
      title: 'Atome mystère (données de l’exercice)',
      lines: [
        `Son noyau contient ${e.a} nucléons.`,
        `Son nuage compte ${e.z} électrons.`,
        'Extrait de la classification périodique :',
        ...tableau.map(ligne),
      ],
    },
    answer: {
      kind: 'cloze',
      parts: ['Le noyau contient ', ' protons et ', ' neutrons. Le symbole de cet atome est ', '.'],
      blanks: [
        { mode: 'text', accepted: [String(e.z)] },
        { mode: 'text', accepted: [String(neutrons)] },
        { mode: 'text', accepted: [e.symbole] },
      ],
    },
    hint: 'Commence par les électrons : que sait-on d’un atome entier ?',
    steps: [
      `Trouve les protons : l’atome est neutre, il en a autant que d’électrons, donc **${e.z}**.`,
      `Soustrais pour les neutrons : ${e.a} − ${e.z} = **${neutrons}**.`,
      `Cherche le numéro atomique ${e.z} dans le tableau : c’est **${e.symbole}** (${e.nom}).`,
    ],
    targetSeconds: 110,
  };
};

export const structureAtome: Skill = {
  id: 'p3-structure-atome',
  title: 'La structure de l’atome',
  levels: 5,
  version: 1,
  advice: 'brouillon',
  sens: [
    {
      type: 'histoire',
      text: '« Atome » vient d’un mot grec qui veut dire « qu’on ne peut couper, indivisible ».',
      source: 'academie-atome',
      citation: 'du grec atomos, « qu’on ne peut couper, indivisible »',
    },
    { type: 'savais-tu', text: 'L’essentiel de la masse d’un atome se trouve dans son noyau.', ...citation('noyau') },
  ],
  lesson: {
    memo: [
      'Un atome a un **noyau atomique** (**protons** positifs, **neutrons** sans charge) entouré d’**électrons** négatifs.',
      'Le **numéro atomique** compte les protons ; l’atome est neutre, donc il a autant d’électrons.',
      'Protons et neutrons sont les **nucléons** : le carbone à 12 nucléons a 6 protons et 6 neutrons.',
    ],
    ...references(
      'constituants-programme',
      'atome-composition',
      'atome-neutre',
      'neutralite-nombres',
      'noyau',
      'nucleon',
      'numero-atomique',
      'proton-charge',
      'neutron-charge',
      'electron-charge',
      ...ELEMENTS_3E.map((e) => `element-${e.symbole}`),
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
