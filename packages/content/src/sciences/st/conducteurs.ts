import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, maj, saisie } from './outils.ts';

// ——— Conducteurs et isolants électriques (programme : « fin de sixième ») ———

interface Objet {
  readonly nom: string;
  readonly conducteur: boolean;
  readonly why: string;
}

const conducteur = (nom: string, why: string): Objet => ({ nom, conducteur: true, why });
const isolant = (nom: string, why: string): Objet => ({ nom, conducteur: false, why });

const CONDUCTEURS: readonly Objet[] = [
  conducteur('un fil de cuivre', 'Le cuivre est un métal. Il conduit bien le courant.'),
  conducteur('une cuillère en argent', 'L’argent est un métal. Il conduit bien le courant.'),
  conducteur('un clou en fer', 'Le fer est un métal. Les métaux conduisent généralement bien.'),
  conducteur('une plaque d’aluminium', 'L’aluminium est un métal. Les métaux conduisent généralement bien.'),
];
const ISOLANTS: readonly Objet[] = [
  isolant('une tige de verre', 'Le verre bloque le courant. C’est un isolant.'),
  isolant('une pièce en porcelaine', 'La porcelaine sert à faire des isolateurs. Elle isole.'),
  isolant('une feuille de mica', 'Le mica est un minéral. C’est un isolant.'),
  isolant('une pièce en bakélite', 'La bakélite est un plastique. On l’utilise comme isolant.'),
];
const TOUS = [...CONDUCTEURS, ...ISOLANTS];
const MOT = (o: Objet) => (o.conducteur ? 'conducteur' : 'isolant');
const AUTRE = (o: Objet) => (o.conducteur ? 'isolant' : 'conducteur');

const niveau1 = (rng: Rng): QuestionDraft => {
  const cherche = rng.int(0, 1) === 0;
  const bon = rng.pick(cherche ? CONDUCTEURS : ISOLANTS);
  const faux = rng.shuffle(cherche ? ISOLANTS : CONDUCTEURS).slice(0, 2);
  const { answer, traps: tr } = choice(
    rng,
    bon.nom,
    faux.map((f) => ({ label: f.nom, why: f.why })),
  );
  return {
    prompt: `Lequel de ces objets est ${cherche ? 'conducteur' : 'isolant'} ?`,
    answer,
    traps: tr,
    hint: cherche
      ? 'Le courant passe facilement dans une certaine famille de matériaux.'
      : 'Pense au matériau de chaque objet : lequel empêche le courant de passer ?',
    steps: [
      'Cherche la matière de chaque objet.',
      `Retiens : ${bon.why}`,
      `Choisis **${bon.nom}** : cet objet est ${MOT(bon)}.`,
    ],
    targetSeconds: 20,
  };
};

const DEFINITIONS = [
  {
    q: 'Que fait un matériau conducteur ?',
    bon: 'il peut être parcouru par le courant électrique',
    faux: [
      ['il s’oppose au passage du courant', 'S’opposer au courant, c’est le rôle d’un isolant.'],
      ['il fournit lui-même l’énergie électrique', 'Fournir l’énergie, c’est le rôle d’un générateur, comme la pile.'],
      ['il coupe le circuit en cas d’anomalie', 'Couper en cas d’anomalie, c’est le rôle d’un disjoncteur.'],
    ],
  },
  {
    q: 'Que fait un matériau isolant ?',
    bon: 'il s’oppose au passage du courant électrique',
    faux: [
      ['il laisse facilement passer le courant', 'Laisser passer le courant, c’est le rôle d’un conducteur.'],
      ['il transforme le courant en mouvement', 'Transformer le courant en mouvement, c’est le rôle d’un moteur.'],
      [
        'il fabrique du courant avec la lumière',
        'Fabriquer du courant avec la lumière, c’est le rôle d’une photopile.',
      ],
    ],
  },
] as const;

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const d = rng.pick(DEFINITIONS);
    const { answer, traps: tr } = choice(
      rng,
      d.bon,
      d.faux.map(([label, why]) => ({ label, why })),
    );
    return {
      prompt: d.q,
      answer,
      traps: tr,
      hint: 'Pense à ce que fait le courant quand il rencontre ce matériau.',
      steps: [
        'Cherche ce que fait le courant face à ce matériau.',
        'Pense à un fil : le métal laisse passer, la gaine bloque.',
        `Choisis : **${d.bon}**.`,
      ],
      targetSeconds: 30,
    };
  }
  const intrus = rng.int(0, 1) === 0;
  const bon = rng.pick(intrus ? ISOLANTS : CONDUCTEURS);
  const faux = rng.shuffle(intrus ? CONDUCTEURS : ISOLANTS).slice(0, 3);
  const { answer, traps: tr } = choice(
    rng,
    bon.nom,
    faux.map((f) => ({ label: f.nom, why: f.why })),
  );
  return {
    prompt: `Trouve l’intrus : un seul de ces quatre objets est ${intrus ? 'isolant' : 'conducteur'}. Lequel ?`,
    answer,
    traps: tr,
    hint: 'Regarde le matériau de chaque objet, pas sa forme.',
    steps: [
      'Regarde la matière de chaque objet, un par un.',
      `Retiens : ${bon.why}`,
      `Choisis l’intrus : **${bon.nom}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(TOUS);
  if (rng.int(0, 1) === 0) {
    const { answer, traps: tr } = saisie([MOT(o), `un ${MOT(o)}`], [[AUTRE(o), o.why]]);
    return {
      prompt: `Écris « conducteur » ou « isolant » : ${o.nom}, c’est un objet …`,
      answer,
      traps: tr,
      hint: 'Demande-toi de quel matériau est fait l’objet.',
      steps: [
        `Repère la matière : ${o.nom}.`,
        `Retiens : ${o.why}`,
        `Écris ta réponse : c’est un objet **${MOT(o)}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const allume = o.conducteur ? 's’allume' : 'reste éteinte';
  return {
    prompt: `Dans un circuit avec une pile et une lampe, on place ${o.nom} entre les deux pinces. Complète ce qui se passe.`,
    answer: {
      kind: 'cloze',
      parts: ['La lampe ', ', car cet objet est ', '.'],
      blanks: [
        { mode: 'list', options: ['s’allume', 'reste éteinte'], correct: o.conducteur ? 0 : 1 },
        { mode: 'list', options: ['conducteur', 'isolant'], correct: o.conducteur ? 0 : 1 },
      ],
    },
    hint: 'La lampe brille seulement si le courant traverse l’objet.',
    steps: [
      `Cherche la matière : ${o.nom}.`,
      `Retiens : ${o.why}`,
      `Conclus : **la lampe ${allume}, car l’objet est ${MOT(o)}**.`,
    ],
    targetSeconds: 35,
  };
};

const PAIRES: readonly (readonly [string, string])[] = [
  ['un conducteur', 'le courant peut le parcourir'],
  ['un isolant', 'il s’oppose au passage du courant'],
  ['la gaine', 'l’enveloppe qui entoure un fil'],
  ['la pile', 'elle fournit l’énergie électrique'],
  ['la lampe', 'elle transforme l’électricité en lumière'],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: 'Relie chaque mot à ce qui le décrit.',
      answer: association(rng, PAIRES),
      hint: 'Commence par les deux familles : celle qui laisse passer et celle qui bloque.',
      steps: [
        'Relie d’abord le conducteur et l’isolant.',
        'Place ensuite la gaine, la pile et la lampe.',
        'Vérifie : **conducteur : laisse passer ; isolant : bloque ; gaine : entoure ; pile : fournit ; lampe : éclaire**.',
      ],
      targetSeconds: 60,
    };
  }
  if (t === 1) {
    const objets = rng.shuffle([...rng.shuffle(CONDUCTEURS).slice(0, 2), ...rng.shuffle(ISOLANTS).slice(0, 2)]);
    return {
      prompt: `Classe chaque objet : ${objets.map((o) => o.nom).join(', ')}.`,
      answer: {
        kind: 'cloze',
        parts: [...objets.map((o, i) => `${i === 0 ? '' : ' ; '}${maj(o.nom)} : `), '.'],
        blanks: objets.map((o) => ({
          mode: 'list' as const,
          options: ['conducteur', 'isolant'],
          correct: o.conducteur ? 0 : 1,
        })),
      },
      hint: 'Repère d’abord les métaux.',
      steps: [
        'Repère les métaux : ils sont généralement conducteurs.',
        'Place le verre, la porcelaine, le mica et la bakélite chez les isolants.',
        `Vérifie : **${objets.map((o) => `${o.nom} : ${MOT(o)}`).join(' ; ')}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const q = rng.pick([
    {
      prompt: 'Comment s’appelle un matériau qui s’oppose au passage du courant électrique ?',
      bon: [
        'isolant',
        'un isolant',
        'l’isolant',
        'matériau isolant',
        'un matériau isolant',
        'isolant électrique',
        'un isolant électrique',
      ],
      faux: [
        ['conducteur', 'Un conducteur fait le contraire : le courant le parcourt.'],
        ['un conducteur', 'Un conducteur fait le contraire : le courant le parcourt.'],
      ],
      etapes: ['Cherche le matériau qui bloque le courant.', 'Pense au verre : le courant ne le traverse pas.'],
      reponse: 'un isolant',
    },
    {
      prompt: 'Comment s’appelle un matériau qui peut être parcouru par le courant électrique ?',
      bon: [
        'conducteur',
        'un conducteur',
        'le conducteur',
        'matériau conducteur',
        'un matériau conducteur',
        'conducteur électrique',
        'un conducteur électrique',
      ],
      faux: [
        ['isolant', 'Un isolant fait le contraire : il bloque le courant.'],
        ['un isolant', 'Un isolant fait le contraire : il bloque le courant.'],
      ],
      etapes: ['Cherche le matériau qui laisse passer le courant.', 'Pense au cuivre d’un fil électrique.'],
      reponse: 'un conducteur',
    },
    {
      prompt: 'Comment s’appelle l’enveloppe isolante qui entoure un fil électrique ?',
      bon: [
        'gaine',
        'la gaine',
        'une gaine',
        'gaine isolante',
        'la gaine isolante',
        'une gaine isolante',
        'gaine plastique',
        'gaine en plastique',
        'la gaine en plastique',
      ],
      faux: [
        ['isolateur', 'Un isolateur est une pièce qui isole un conducteur. L’enveloppe du fil porte un autre nom.'],
        ['isolant', 'Oui, elle isole ! Cherche maintenant le nom précis de cette enveloppe.'],
        ['un isolant', 'Oui, elle isole ! Cherche maintenant le nom précis de cette enveloppe.'],
        ['pile', 'La pile fournit l’énergie électrique ; ce n’est pas une enveloppe.'],
      ],
      etapes: [
        'Imagine un fil électrique : regarde ce qui couvre le métal.',
        'Retiens que cette enveloppe est isolante.',
      ],
      reponse: 'la gaine',
    },
  ] as const);
  const { answer, traps: tr } = saisie(q.bon, q.faux);
  return {
    prompt: q.prompt,
    answer,
    traps: tr,
    hint: 'Pense à ce que le courant peut, ou ne peut pas, traverser.',
    steps: [...q.etapes, `Écris : **${q.reponse}**.`],
    targetSeconds: 30,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const nbOui = rng.int(1, 3);
  const objets = rng.shuffle([
    ...rng.shuffle(CONDUCTEURS).slice(0, nbOui),
    ...rng.shuffle(ISOLANTS).slice(0, 4 - nbOui),
  ]);
  const figure = {
    kind: 'document' as const,
    title: 'Le testeur de la classe',
    lines: [
      'Notre circuit : une pile, une lampe, des fils et deux pinces.',
      'On ferme le circuit en plaçant un objet entre les pinces.',
      ...objets.map((o, i) => `Essai ${i + 1} : ${o.nom}.`),
    ],
  };
  const essais = (conduit: boolean) => objets.flatMap((o, i) => (o.conducteur === conduit ? [i + 1] : []));
  if (rng.int(0, 1) === 0 || nbOui === 2) {
    return {
      prompt: 'Lis le compte rendu. Dans combien d’essais la lampe s’allume-t-elle ?',
      figure,
      answer: num(nbOui),
      traps: traps(r(nbOui), [
        [objets.length, 'Tu as compté tous les essais. Avec un isolant, le courant ne passe pas.'],
        [objets.length - nbOui, 'C’est le nombre d’essais où la lampe reste éteinte.'],
      ]),
      hint: 'La lampe brille quand l’objet est conducteur. Cherche les métaux.',
      steps: [
        'Cherche les objets conducteurs dans le compte rendu.',
        `Garde les essais avec un métal : ${essais(true).join(', ')}.`,
        `Compte-les : la réponse est **${nbOui}**.`,
      ],
      targetSeconds: 60,
    };
  }
  // Un seul essai diffère des trois autres : le trouver.
  const conduit = nbOui === 1;
  const numero = essais(conduit)[0] ?? 1;
  const intrus = objets[numero - 1] ?? rng.pick(TOUS);
  const etat = conduit ? 's’allume' : 'reste éteinte';
  const autreEtat = conduit ? 'la lampe reste éteinte' : 'la lampe s’allume';
  return {
    prompt: `Lis le compte rendu. Dans un seul essai, la lampe ${etat}. Écris le numéro de cet essai.`,
    figure,
    answer: num(numero),
    traps: traps(r(numero), [
      [numero === 1 ? 2 : 1, `Dans cet essai, ${autreEtat}. Regarde la matière de l’objet.`],
      [numero === 4 ? 3 : 4, `Dans cet essai, ${autreEtat}. Compare les quatre matières.`],
    ]),
    hint: 'Trie les objets : métal ou isolant ? Un seul est différent.',
    steps: [
      'Regarde la matière de chaque essai.',
      `Trouve le seul objet ${MOT(intrus)} : ${intrus.nom}.`,
      `Écris son numéro d’essai : **${numero}**.`,
    ],
    targetSeconds: 60,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const conducteurs: Skill = {
  id: 'p6-conducteurs-isolants',
  title: 'Conducteurs et isolants',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'savais-tu',
      text: 'Un moteur peut être isolé du sol par des isolateurs en porcelaine.',
      source: 'cnrtl-isolateur',
      citation: 'isolé du sol par des isolateurs en porcelaine',
    },
  ],
  lesson: {
    memo: [
      'Un **conducteur** laisse passer le courant, comme le cuivre ou le fer.',
      'Un **isolant** le bloque, comme le verre ou la **gaine** d’un fil.',
      'Dans un circuit, la lampe brille seulement si l’objet testé est conducteur.',
    ],
    source: `${PROGRAMME} : « comparer et trier différents matériaux sur la base de leurs propriétés physiques (conductivité thermique ou électrique, capacité à interagir avec un aimant) ». Académie française : conducteur, « Susceptible d’être parcouru par le courant électrique ou de transférer la chaleur » ; métal, « généralement bon conducteur de la chaleur et de l’électricité. Le fer, le cuivre […] sont des métaux » ; isoler, « séparer par un isolant des conducteurs ». CNRTL : isolant, « Corps, matériau qui s’oppose au passage du courant électrique » ; « Le verre est considéré depuis longtemps comme un bon diélectrique » ; isolateurs « en porcelaine » ; mica, « isolantes » ; bakélite, « matière plastique, utilisée comme isolant » ; gaine, « Enveloppe isolante d’un fil, d’un câble » ; aluminium, « Métal blanc, très léger » ; pile, « fournit de l’énergie électrique à partir de l’énergie chimique » ; récepteur, « convertissent l’énergie électrique […] en une autre forme d’énergie, lumineuse, thermique, mécanique ou chimique ».`,
    sources: [
      PROGRAMME,
      'academie-conducteur',
      'academie-metal',
      'academie-cuivre',
      'academie-argent',
      'academie-isoler',
      'cnrtl-isolant',
      'cnrtl-isolateur',
      'cnrtl-mica',
      'cnrtl-bakelite',
      'cnrtl-gaine',
      'cnrtl-aluminium',
      'academie-pile',
      'academie-recepteur',
    ],
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
