import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { references } from './donnees-6e-mouvement-energie.ts';
import { association, maj, saisie } from './outils.ts';

// ——— Circuit électrique à une boucle : éléments, circuit ouvert ou fermé, courant qui ne s'use pas (6e) ———

const RECEPTEURS = [
  { nom: 'la lampe', un: 'une lampe', effet: 'brille', neg: 'reste éteinte', plus: 'brille davantage' },
  { nom: 'le moteur', un: 'un moteur', effet: 'tourne', neg: 'reste immobile', plus: 'tourne plus vite' },
] as const;
const REGLE =
  'Le courant passe dans un circuit fermé ; une interruption dans un seul élément empêche le passage du courant.';
const PERMUTATION =
  'Dans un circuit à une boucle, on peut intervertir les positions des composants : le fonctionnement ne change pas.';

/** Rôle abrégé, pour la bulle de réponse des associations. */
const COURT: Readonly<Record<string, string>> = {
  'La pile': 'part de l’énergie chimique',
  'L’interrupteur': 'coupe ou rétablit',
  'La lampe': 'fait de la lumière',
  'Le moteur': 'fait un mouvement',
  'La photopile': 'part du Soleil',
  'Le capteur': 'envoie un signal',
};
const coupure = (ferme: boolean) =>
  ferme ? 'Vérifie que tu reviens à la pile sans coupure.' : 'Repère la coupure : elle arrête le courant.';

const niveau1 = (rng: Rng): QuestionDraft => {
  const rec = rng.pick(RECEPTEURS);
  const ferme = rng.int(0, 1) === 0;
  const bon = maj(`${rec.nom} ${ferme ? rec.effet : rec.neg}`);
  const { answer, traps } = choice(rng, bon, [
    { label: maj(`${rec.nom} ${ferme ? rec.neg : rec.effet}`), why: REGLE },
    { label: 'La pile se remplit d’énergie', why: 'La pile fournit de l’énergie électrique : elle ne se remplit pas.' },
  ]);
  return {
    prompt: `Une boucle réunit une pile neuve, un interrupteur et ${rec.un}, bien branchés. L’interrupteur est ${ferme ? 'fermé' : 'ouvert'}. Qu’observe-t-on ?`,
    answer,
    traps,
    hint: 'Le parcours est-il interrompu quelque part ?',
    steps: [
      'Suis la boucle depuis la pile, élément par élément.',
      `Regarde l’interrupteur : ${ferme ? 'fermé, il laisse le chemin complet' : 'ouvert, il coupe le chemin'}.`,
      `Conclus : **${bon}**.`,
    ],
    targetSeconds: 25,
  };
};

const ELEMENTS: readonly { nom: string; role: string }[] = [
  { nom: 'La pile', role: 'fournit de l’énergie électrique à partir de l’énergie chimique' },
  { nom: 'L’interrupteur', role: 'coupe ou rétablit le passage du courant' },
  { nom: 'La lampe', role: 'convertit l’énergie électrique en lumière' },
  { nom: 'Le moteur', role: 'produit un mouvement' },
  { nom: 'La photopile', role: 'produit de l’électricité à partir de l’énergie solaire' },
  { nom: 'Le capteur', role: 'transforme un phénomène physique en signal' },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = rng
      .shuffle(ELEMENTS)
      .slice(0, 3)
      .map((e) => [e.nom, e.role] as const);
    return {
      prompt: `Associe chaque élément à son rôle : ${paires
        .map((p) => p[0].toLowerCase())
        .sort()
        .join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Demande-toi quel élément fournit, lequel commande et lequel reçoit.',
      steps: [
        'Lis chaque élément, puis cherche ce qu’il fait.',
        'Repère d’abord ceux qui fournissent de l’électricité.',
        `Associe : **${paires.map(([a]) => `${a} → ${COURT[a]}`).join(' ; ')}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const e = rng.pick(ELEMENTS);
  const faux = rng.shuffle(ELEMENTS.filter((x) => x.nom !== e.nom)).slice(0, 3);
  const { answer, traps } = choice(
    rng,
    e.nom,
    faux.map((f) => ({ label: f.nom, why: `${f.nom} : ${f.role}.` })),
  );
  return {
    prompt: `Quel élément d’un montage ${e.role} ?`,
    answer,
    traps,
    hint: 'Associe d’abord à chaque proposition ce qu’elle fait.',
    steps: [
      'Repère l’action demandée dans la question.',
      `Compare les propositions. ${e.nom} ${e.role}.`,
      `Choisis **${e.nom}**.`,
    ],
    targetSeconds: 30,
  };
};

const COUPURES: readonly { texte: string; ferme: boolean }[] = [
  { texte: 'Un fil est débranché d’une borne de la pile.', ferme: false },
  { texte: 'L’interrupteur est en position d’arrêt.', ferme: false },
  { texte: 'La lampe est dévissée et ne touche plus ses contacts.', ferme: false },
  { texte: 'Tous les éléments sont reliés et l’interrupteur est en position de marche.', ferme: true },
  { texte: 'Le fil coupé a été remplacé par un fil entier, et il n’y a plus aucune interruption.', ferme: true },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(COUPURES);
  const bon = c.ferme ? 'fermé' : 'ouvert';
  if (rng.int(0, 1) === 0) {
    const { answer, traps } = saisie(c.ferme ? ['fermé', 'ferme', 'circuit fermé'] : ['ouvert', 'circuit ouvert'], [
      [c.ferme ? 'ouvert' : 'fermé', REGLE],
    ]);
    return {
      prompt: `Dans un circuit à une boucle : « ${c.texte} » Le circuit est-il ouvert ou fermé ?`,
      answer,
      traps,
      hint: 'Suis la boucle du doigt : peux-tu revenir au départ sans interruption ?',
      steps: ['Suis la boucle du doigt, depuis la pile.', coupure(c.ferme), `Conclus : le circuit est **${bon}**.`],
      targetSeconds: 30,
    };
  }
  return {
    prompt: `Dans un circuit à une boucle : « ${c.texte} » Complète.`,
    answer: {
      kind: 'cloze',
      parts: ['Le circuit est ', ' : le courant ', '.'],
      blanks: [
        { mode: 'list', options: ['ouvert', 'fermé'], correct: c.ferme ? 1 : 0 },
        { mode: 'list', options: ['peut passer', 'ne passe pas'], correct: c.ferme ? 0 : 1 },
      ],
    },
    hint: 'Cherche une interruption dans la boucle.',
    steps: [
      'Suis la boucle du doigt, depuis la pile.',
      coupure(c.ferme),
      `Complète : circuit **${bon}**, le courant **${c.ferme ? 'peut passer' : 'ne passe pas'}**.`,
    ],
    targetSeconds: 35,
  };
};

const MOTS: readonly {
  q: string;
  aide: string;
  accepte: readonly string[];
  faux: readonly (readonly [string, string])[];
}[] = [
  {
    q: 'Comment nomme-t-on, dans un circuit, un élément comme la pile, qui fournit le courant ?',
    aide: 'Cherche le nom de ceux qui produisent le courant du circuit.',
    accepte: ['générateur', 'un générateur', 'le générateur', 'generateur', 'un generateur'],
    faux: [['récepteur', 'Un récepteur reçoit l’énergie électrique et la convertit.']],
  },
  {
    q: 'Comment nomme-t-on un élément, comme une ampoule ou un moteur, qui convertit l’énergie électrique reçue ?',
    aide: 'Cherche le nom de ceux qui reçoivent l’énergie électrique.',
    accepte: [
      'récepteur',
      'un récepteur',
      'le récepteur',
      'recepteur',
      'un recepteur',
      'convertisseur',
      'un convertisseur',
      'le convertisseur',
      'convertisseur d’énergie',
      'un convertisseur d’énergie',
      'le convertisseur d’énergie',
      'convertisseur d’energie',
      'un convertisseur d’energie',
    ],
    faux: [['générateur', 'Un générateur fournit l’énergie électrique.']],
  },
  {
    q: 'Quel dispositif sert à couper ou à rétablir le passage du courant dans un circuit ?',
    aide: 'Pense à ce que tu actionnes pour allumer ou éteindre.',
    accepte: ['interrupteur', 'un interrupteur', 'l’interrupteur'],
    faux: [
      ['générateur', 'Le générateur fournit le courant, il ne sert pas à le commander.'],
      ['capteur', 'Un capteur transforme un phénomène physique en signal.'],
    ],
  },
  {
    q: 'Quel dispositif produit de l’électricité à partir de l’énergie solaire ?',
    aide: 'Distingue-le de la pile, qui part de l’énergie chimique.',
    accepte: [
      'photopile',
      'une photopile',
      'la photopile',
      'cellule photovoltaïque',
      'une cellule photovoltaïque',
      'cellule photovoltaique',
      'une cellule photovoltaique',
      'la cellule photovoltaïque',
      'élément photovoltaïque',
      'un élément photovoltaïque',
      'l’élément photovoltaïque',
      'element photovoltaique',
      'un element photovoltaique',
      'panneau photovoltaïque',
      'un panneau photovoltaïque',
      'le panneau photovoltaïque',
      'panneau photovoltaique',
      'un panneau photovoltaique',
      'pile photovoltaïque',
      'une pile photovoltaïque',
      'la pile photovoltaïque',
      'pile photovoltaique',
      'une pile photovoltaique',
      'pile solaire',
      'une pile solaire',
      'la pile solaire',
      'panneau solaire',
      'un panneau solaire',
      'le panneau solaire',
      'panneau solaire photovoltaïque',
      'un panneau solaire photovoltaïque',
      'cellule solaire',
      'une cellule solaire',
      'la cellule solaire',
      'capteur photovoltaïque',
      'un capteur photovoltaïque',
      'centrale solaire',
      'une centrale solaire',
      'centrale photovoltaïque',
      'une centrale photovoltaïque',
      'convertisseur photovoltaïque',
      'un convertisseur photovoltaïque',
      'le convertisseur photovoltaïque',
      'convertisseur photovoltaique',
      'un convertisseur photovoltaique',
    ],
    faux: [
      ['pile', 'Une pile ordinaire fournit de l’énergie électrique à partir de l’énergie chimique, pas du Soleil.'],
      ['une pile', 'Une pile ordinaire fournit de l’énergie électrique à partir de l’énergie chimique, pas du Soleil.'],
      ['lampe', 'La lampe fait l’inverse : elle reçoit de l’électricité et éclaire.'],
      ['moteur', 'Le moteur produit un mouvement.'],
    ],
  },
  {
    q: 'Quel appareil, sensible à un phénomène physique, le transforme en un signal ?',
    aide: 'Pense au dispositif qui détecte, puis envoie un signal.',
    accepte: ['capteur', 'un capteur', 'le capteur'],
    faux: [
      ['interrupteur', 'L’interrupteur coupe ou rétablit le courant.'],
      ['moteur', 'Le moteur produit un mouvement.'],
    ],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t === 3) {
    const rec = rng.pick(RECEPTEURS);
    const bon = maj(`${rec.nom} ${rec.effet} comme avant, car la boucle reste fermée`);
    const { answer, traps } = choice(rng, bon, [
      {
        label: maj(`${rec.nom} ${rec.plus}, car le récepteur placé en premier reçoit plus de courant`),
        why: `Le courant ne s’use pas : la première place ne donne aucun avantage. ${PERMUTATION}`,
      },
      {
        label: maj(`${rec.nom} ${rec.neg}, car il faut que l’interrupteur soit avant ${rec.nom}`),
        why: `L’interrupteur fermé peut occuper n’importe quelle place. ${PERMUTATION}`,
      },
      {
        label: maj(`${rec.nom} ${rec.neg}, car la boucle devient ouverte quand on change l’ordre`),
        why: `La boucle a été refermée et l’interrupteur est fermé. ${PERMUTATION}`,
      },
    ]);
    return {
      prompt: `Une boucle relie, dans l’ordre : pile, interrupteur fermé, ${rec.nom}. Ici, ${rec.nom} ${rec.effet}. On intervertit l’interrupteur et ${rec.nom}, puis on rebranche tout. Qu’observe-t-on ?`,
      answer,
      traps,
      hint: 'La boucle est-elle toujours complète après l’échange ?',
      steps: [
        'Suis la nouvelle boucle et vérifie qu’elle est complète.',
        'Retiens qu’échanger deux composants ne change pas le fonctionnement.',
        `Conclus : **${bon}**.`,
      ],
      targetSeconds: 55,
    };
  }
  if (t === 0) {
    const paires = rng
      .shuffle(ELEMENTS)
      .slice(0, 5)
      .map((e) => [e.nom, e.role] as const);
    return {
      prompt: `Associe les cinq éléments à leur rôle : ${paires
        .map((p) => p[0].toLowerCase())
        .sort()
        .join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Place d’abord les éléments qui fournissent de l’électricité.',
      steps: [
        'Lis chaque élément, puis cherche ce qu’il fait.',
        'Repère d’abord ceux qui fournissent de l’électricité.',
        `Associe : **${paires.map(([a]) => `${a} → ${COURT[a]}`).join(' ; ')}**.`,
      ],
      targetSeconds: 70,
    };
  }
  if (t === 1) {
    const avant = rng.int(0, 1) === 0;
    const rec = rng.pick(RECEPTEURS);
    const bon = maj(`${rec.nom} ${rec.neg}`);
    const { answer, traps } = choice(rng, bon, [
      {
        label: maj(`${rec.nom} ${rec.effet}, car l’interrupteur est placé ${avant ? 'après' : 'avant'} sur la boucle`),
        why: `La place de l’interrupteur ne change rien. ${REGLE}`,
      },
      {
        label: maj(`${rec.nom} ${rec.effet} un moment avec le courant qui reste dans les fils`),
        why: `Le courant n’est pas une réserve dans les fils. ${REGLE}`,
      },
      { label: maj(`${rec.nom} ${rec.effet} deux fois plus fort`), why: REGLE },
    ]);
    return {
      prompt: `Dans une boucle, on lit dans cet ordre : borne d’une pile, ${avant ? `interrupteur ouvert, ${rec.nom}` : `${rec.nom}, interrupteur ouvert`}, autre borne. Qu’observe-t-on ?`,
      answer,
      traps,
      hint: 'La boucle est-elle complète ? La place de la coupure compte-t-elle ?',
      steps: [
        'Suis la boucle depuis la pile.',
        'Repère l’interrupteur ouvert : sa place ne change rien.',
        `Conclus : la boucle est coupée, donc **${bon}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const m = rng.pick(MOTS);
  const { answer, traps } = saisie(m.accepte, m.faux);
  return {
    prompt: m.q,
    answer,
    traps,
    hint: 'Pense au rôle décrit : fournir, recevoir, commander ou détecter.',
    steps: ['Repère le rôle décrit dans la question.', m.aide, `Écris **${m.accepte[0]}**.`],
    targetSeconds: 35,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const source = rng.pick(['une pile', 'une photopile éclairée par le Soleil']);
  const lampeAvant = rng.int(0, 1) === 0;
  const ordreBoucle = lampeAvant ? 'une lampe, puis un moteur' : 'un moteur, puis une lampe';
  const t = rng.int(0, 2);
  const figure = {
    kind: 'document' as const,
    title: 'Montage d’un élève (données de l’exercice)',
    lines: [
      `La boucle contient ${source}, un interrupteur, ${ordreBoucle}.`,
      'Essai 1, interrupteur fermé : la lampe brille et le moteur tourne.',
      'Essai 2 : l’élève débranche un seul fil, entre la lampe et le moteur, sans rien rebrancher.',
      ...(t === 2
        ? [
            'Essai 3 : l’élève rebranche ce fil, intervertit les places de la lampe et du moteur, puis rétablit une boucle complète, interrupteur fermé.',
          ]
        : []),
      `L’élève écrit : « Le courant est usé par ${lampeAvant ? 'la lampe' : 'le moteur'}, il en reste moins pour la suite. »`,
    ],
  };
  if (t === 0) {
    const bon = 'La lampe s’éteint et le moteur s’arrête';
    const { answer, traps } = choice(rng, bon, [
      { label: 'Seule la lampe s’éteint', why: `La boucle est unique : toute la boucle est coupée. ${REGLE}` },
      { label: 'Seul le moteur s’arrête', why: `La boucle est unique : toute la boucle est coupée. ${REGLE}` },
      { label: 'La lampe brille et le moteur tourne comme à l’essai 1', why: REGLE },
    ]);
    return {
      prompt: 'Lis le document. Qu’observe-t-on à l’essai 2 ?',
      figure,
      answer,
      traps,
      hint: 'Combien de chemins reste-t-il au courant après le débranchement ?',
      steps: [
        'Relis l’essai 2 et repère le fil débranché.',
        'Suis la boucle : son seul chemin est maintenant coupé.',
        `Conclus : **${bon}**.`,
      ],
      targetSeconds: 65,
    };
  }
  if (t === 1) {
    const bon = 'Non : le courant ne s’use pas ; les récepteurs convertissent de l’énergie électrique';
    const { answer, traps } = choice(rng, bon, [
      {
        label: 'Oui : le premier récepteur consomme le courant et le second reçoit le reste',
        why: 'C’est une idée fausse : le courant ne s’épuise pas. C’est l’énergie qui est convertie.',
      },
      {
        label: 'Oui : le courant disparaît entièrement dans le dernier récepteur',
        why: 'Le courant ne disparaît pas : il ne peut passer que dans une boucle fermée.',
      },
      {
        label: 'Non : aucun élément de ce montage ne convertit d’énergie',
        why: 'La lampe et le moteur sont des récepteurs : ils convertissent de l’énergie électrique.',
      },
    ]);
    return {
      prompt: 'Lis le document. L’élève a-t-il raison ?',
      figure,
      answer,
      traps,
      hint: 'Distingue le courant, qui passe dans la boucle, et l’énergie, qui est convertie.',
      steps: [
        'Distingue le courant, dans la boucle, et l’énergie convertie.',
        'Retiens que le courant ne s’use pas dans un récepteur.',
        `Réponds : **${bon}**.`,
      ],
      targetSeconds: 70,
    };
  }
  const bon = 'La lampe et le moteur fonctionnent comme à l’essai 1, car la boucle est refermée';
  const [premier, second] = lampeAvant ? ['Seul le moteur', 'Seule la lampe'] : ['Seule la lampe', 'Seul le moteur'];
  const { answer, traps } = choice(rng, bon, [
    {
      label: `${premier} fonctionne, car le récepteur placé en premier prend le courant`,
      why: `Le courant ne s’use pas en traversant un récepteur. ${PERMUTATION}`,
    },
    {
      label: `${second} fonctionne, car chaque récepteur doit garder sa place`,
      why: `Aucun récepteur n’a de place imposée. ${PERMUTATION}`,
    },
    {
      label: 'La lampe reste éteinte et le moteur reste immobile, car l’ordre a changé',
      why: `La boucle est complète et l’interrupteur est fermé. ${PERMUTATION}`,
    },
  ]);
  return {
    prompt: 'Lis le document. Qu’observe-t-on à l’essai 3 ?',
    figure,
    answer,
    traps,
    hint: 'La boucle est-elle complète ? L’ordre des composants compte-t-il ?',
    steps: [
      'Relis l’essai 3 et vérifie que la boucle est complète.',
      'Retiens que l’ordre des composants ne change pas le fonctionnement.',
      `Conclus : **${bon}**.`,
    ],
    targetSeconds: 70,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const circuitElectrique: Skill = {
  id: 'p6-circuit',
  title: 'Le circuit électrique',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Un **circuit électrique** à une boucle relie un **générateur** (pile, **photopile**), des fils et un **récepteur**.',
      'Un **interrupteur** peut le couper : le courant passe si le circuit est **fermé**, pas s’il est **ouvert**.',
      'Le courant ne s’use pas : tu peux intervertir les composants sans changer le fonctionnement.',
    ],
    ...references(
      'boucle',
      'elements',
      'circuit',
      'circuit-ouvert',
      'interrupteur',
      'generateur',
      'pile',
      'photopile',
      'recepteur',
      'moteur',
      'capteur',
      'usure',
      'intervertir',
    ),
  },
  sens: [
    {
      type: 'usage',
      text: 'Un interrupteur te sert à couper ou à rétablir le courant dans un circuit.',
      source: 'cnrtl-interrupteur',
      citation: 'Dispositif servant à couper ou à rétablir le passage du courant électrique dans un circuit.',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
