import { choice, num, traps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { elementDe, references, type Element } from './donnees-constitution.ts';
import { formulesAcceptees, formuleIon, type Signe } from './formules-ions.ts';

// ——— Les ions (3e) ———

interface Ion {
  readonly element: Element;
  readonly charge: number;
  readonly signe: Signe;
}

const ion = (symbole: string, charge: number, signe: Signe): Ion => ({ element: elementDe(symbole), charge, signe });

/** Les ions que le programme de seconde demande de nommer (H+, Na+, K+, Ca2+, Mg2+, Cl-, F-). */
export const IONS: readonly Ion[] = [
  ion('H', 1, '+'),
  ion('Na', 1, '+'),
  ion('K', 1, '+'),
  ion('Ca', 2, '+'),
  ion('Mg', 2, '+'),
  ion('Cl', 1, '-'),
  ion('F', 1, '-'),
];

const formule = (i: Ion) => formuleIon(i.element.symbole, i.charge, i.signe);
const electrons = (i: Ion) => i.element.z - (i.signe === '+' ? i.charge : -i.charge);
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const verbe = (i: Ion) => (i.signe === '+' ? 'perdu' : 'gagné');
const famille = (i: Ion) => (i.signe === '+' ? 'cation' : 'anion');

const POSITIF = 'Un ion positif (cation)';
const NEGATIF = 'Un ion négatif (anion)';
const NEUTRE = 'Un atome neutre';

const niveau1 = (rng: Rng): QuestionDraft => {
  const i = rng.pick(IONS);
  const bon = i.signe === '+' ? POSITIF : NEGATIF;
  const { answer, traps: t } = choice(
    rng,
    bon,
    [
      { label: POSITIF, why: 'Le signe − en haut de la formule indique une charge négative.' },
      { label: NEGATIF, why: 'Le signe + en haut de la formule indique une charge positive.' },
      { label: NEUTRE, why: 'Un atome neutre s’écrit sans signe : ici, la formule en porte un.' },
    ].filter((o) => o.label !== bon),
  );
  return {
    prompt: `Observe la formule ${formule(i)}. Que désigne-t-elle ?`,
    answer,
    traps: t,
    hint: 'Regarde le signe écrit en haut, à droite du symbole.',
    steps: [
      `Regarde le signe en haut de ${formule(i)} : c’est ${i.signe === '+' ? 'un plus' : 'un moins'}.`,
      'Retiens : cation veut dire ion positif, anion veut dire ion négatif.',
      `Conclus : **${bon}**.`,
    ],
    targetSeconds: 25,
  };
};

const changement = (n: number, v: 'perdu' | 'gagné', particule: 'électron' | 'proton') =>
  `Il a ${v} ${pluriel(n, particule)}`;

const niveau2 = (rng: Rng): QuestionDraft => {
  const i = rng.pick(IONS);
  const inverse = i.signe === '+' ? 'gagné' : 'perdu';
  const bon = changement(i.charge, verbe(i), 'électron');
  const { answer, traps: t } = choice(rng, bon, [
    {
      label: changement(i.charge, inverse, 'électron'),
      why: 'Un électron est négatif : en perdre rend positif, en gagner rend négatif.',
    },
    {
      label: changement(i.charge, verbe(i), 'proton'),
      why: 'Un ion se forme avec des électrons : le noyau ne change pas.',
    },
    {
      label: changement(i.charge, inverse, 'proton'),
      why: 'Un ion se forme avec des électrons : le noyau ne change pas.',
    },
  ]);
  return {
    prompt: `Un atome ${i.element.de} devient l’ion ${formule(i)}. Choisis ce qui lui est arrivé.`,
    answer,
    traps: t,
    hint: 'Un ion naît quand le nombre d’une seule sorte de particules change.',
    steps: [
      'Rappelle-toi : seuls les électrons, négatifs, sont gagnés ou perdus.',
      `Observe ${formule(i)} : il porte ${pluriel(i.charge, 'charge')} ${i.signe === '+' ? 'positive' : 'négative'}${i.charge > 1 ? 's' : ''}, car des électrons ${i.signe === '+' ? 'sont partis' : 'sont arrivés'}.`,
      `Conclus : **${bon}**.`,
    ],
    targetSeconds: 40,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const i = rng.pick(IONS);
  const n = electrons(i);
  const z = i.element.z;
  return {
    prompt: `Un atome ${i.element.de} possède ${pluriel(z, 'électron')}. Combien d’électrons possède l’ion ${formule(i)} ?`,
    answer: num(n),
    traps: traps(r(n), [
      [z, 'C’est le nombre d’électrons de l’atome : l’ion en a gagné ou perdu.'],
      [
        i.signe === '+' ? z + i.charge : z - i.charge,
        `Le sens est inversé : un ion ${i.signe === '+' ? 'positif a perdu' : 'négatif a gagné'} des électrons.`,
      ],
      [i.charge, 'C’est le nombre d’électrons échangés, pas le nombre restant.'],
    ]),
    hint: 'Le signe de la charge dit s’il faut ajouter ou retirer des électrons.',
    steps: [
      `Lis le signe ${i.signe === '+' ? 'plus' : 'moins'} de ${formule(i)} : l’atome a ${verbe(i)} ${pluriel(i.charge, 'électron')}.`,
      `Calcule : ${z} ${i.signe === '+' ? '−' : '+'} ${i.charge} = ${n}.`,
      `Conclus : l’ion ${formule(i)} possède **${n}** électron${n > 1 ? 's' : ''}.`,
    ],
    targetSeconds: 45,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const i = rng.pick(IONS);
  const { symbole } = i.element;
  const inverse: Signe = i.signe === '+' ? '-' : '+';
  const { answer, traps: t } = saisie(formulesAcceptees(symbole, i.charge, i.signe), [
    [formuleIon(symbole, i.charge, inverse, true), 'Le signe est inversé : vérifie si l’atome a perdu ou gagné.'],
    [symbole, 'Il manque la charge : un ion porte un signe.'],
    ...(i.charge > 1 ? ([[`${symbole}${i.signe}`, 'Il manque le nombre de charges devant le signe.']] as const) : []),
    ...(i.charge > 1
      ? ([[`${symbole}${i.signe}${i.charge}`, 'Écris le nombre de charges avant le signe.']] as const)
      : []),
  ]);
  return {
    prompt: `Un atome ${i.element.de}, de symbole ${symbole}, a ${verbe(i)} ${pluriel(i.charge, 'électron')}. Écris la formule de l’ion formé (exemple de frappe : X3+).`,
    answer,
    traps: t,
    hint: 'Écris le symbole, puis le nombre de charges s’il dépasse un, puis le signe.',
    steps: [
      `Déduis le signe : un atome qui a ${verbe(i)} des électrons devient ${i.signe === '+' ? 'positif' : 'négatif'}.`,
      `Compte les charges : ${pluriel(i.charge, 'électron')}, donc ${pluriel(i.charge, 'charge')}.`,
      `Écris la formule : **${formule(i)}**.`,
    ],
    targetSeconds: 55,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const i = rng.pick(IONS);
  const e = i.element;
  const n = electrons(i);
  const tableau = [...IONS].map((x) => x.element).sort((a, b) => a.z - b.z);
  return {
    prompt: 'Lis la fiche de l’ion mystère et le tableau. Complète les phrases.',
    figure: {
      kind: 'document',
      title: 'Ion mystère (données de l’exercice)',
      lines: [
        `Cet ion vient d’un seul atome. Son noyau contient ${pluriel(e.z, 'proton')}.`,
        `Il possède ${pluriel(n, 'électron')}.`,
        'Extrait de la classification périodique :',
        ...tableau.map((x) => `${x.nom} : symbole ${x.symbole}, numéro atomique ${x.z}`),
      ],
    },
    answer: {
      kind: 'cloze',
      parts: ['Le symbole de l’élément est ', '. L’atome de départ a ', ' ', ' électron(s) : cet ion est un ', '.'],
      blanks: [
        { mode: 'text', accepted: [e.symbole] },
        { mode: 'list', options: ['perdu', 'gagné'], correct: i.signe === '+' ? 0 : 1 },
        { mode: 'text', accepted: [String(i.charge)] },
        { mode: 'list', options: ['cation', 'anion'], correct: i.signe === '+' ? 0 : 1 },
      ],
    },
    hint: 'Les protons donnent l’élément. Compare-les ensuite aux électrons.',
    steps: [
      `Cherche le numéro atomique ${e.z} dans le tableau : c’est **${e.symbole}**.`,
      `Compare : l’atome avait ${pluriel(e.z, 'électron')}, l’ion en a ${n}.`,
      `Conclus : il a **${verbe(i)}** **${i.charge}** électron${i.charge > 1 ? 's' : ''}.`,
      `Nomme-le : c’est un **${famille(i)}**, de formule ${formule(i)}.`,
    ],
    targetSeconds: 110,
  };
};

export const ions: Skill = {
  id: 'p3-ions',
  title: 'Les ions',
  levels: 5,
  version: 1,
  advice: 'brouillon',
  sens: [
    {
      type: 'savais-tu',
      text: 'Le chlorure de sodium solide est un empilement régulier d’ions.',
      source: 'ensci-1re-2019',
      citation:
        'Le chlorure de sodium solide (présent dans les roches, ou issu de l’évaporation de l’eau de mer) est constitué d’un empilement régulier d’ions',
    },
    {
      type: 'histoire',
      text: '« Ion » vient du verbe grec « aller » : les ions se portent vers l’anode ou la cathode.',
      source: 'academie-ion',
      citation:
        'du grec ion, participe présent neutre de ienai, « aller », parce que les ions se portent vers l’anode ou la cathode',
    },
  ],
  lesson: {
    memo: [
      'Un **ion** est un atome ou une molécule qui a perdu ou gagné des **électrons**.',
      'Il a perdu des électrons : c’est un **cation** positif ; il en a gagné : c’est un **anion** négatif.',
      'Exemple : le magnésium qui perd 2 électrons devient Mg²⁺.',
    ],
    ...references(
      'ions-programme',
      'ion',
      'cation',
      'anion',
      'ions-formules',
      'ion-hydrogene',
      'electron-charge',
      'numero-atomique',
      'neutralite-nombres',
      ...IONS.map((i) => `element-${i.element.symbole}`),
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
