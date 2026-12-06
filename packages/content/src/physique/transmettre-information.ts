import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import { association, maj, ordre, saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationSignaux3e, referencesSignaux3e } from './donnees-signaux-3e.ts';
import { qcm, type Qcm } from './outils-gravitation.ts';

// ——— Transmettre une information : signal, émetteur, récepteur, information binaire ou analogique (3e) ———
// Les situations des exercices sont inventées (aucun prénom réel).

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Un feu de circulation passe au rouge. Choisis le type de signal.',
    bon: 'Un signal lumineux',
    faux: [
      ['Un signal sonore', 'Le feu ne produit pas de son : il émet de la lumière.'],
      ['Un signal électrique', 'Le feu émet de la lumière : c’est elle que les conducteurs reçoivent.'],
    ],
    repere: 'un signal qui se voit est un signal lumineux.',
    demarche: 'Demande-toi si on voit ce signal ou si on l’entend.',
    hint: 'Les conducteurs le reçoivent avec leurs yeux.',
  },
  {
    question: 'La sonnerie retentit à la fin du cours. Choisis le type de signal.',
    bon: 'Un signal sonore',
    faux: [
      ['Un signal lumineux', 'La sonnerie s’entend : elle ne produit pas de lumière.'],
      ['Un signal électrique', 'On perçoit la sonnerie avec les oreilles : c’est un son.'],
    ],
    repere: 'un signal qui s’entend est un signal sonore.',
    demarche: 'Demande-toi si on voit ce signal ou si on l’entend.',
    hint: 'Les élèves le reçoivent avec leurs oreilles.',
  },
  {
    question: 'Choisis ce qu’un signal permet de transporter.',
    bon: 'Une information',
    faux: [
      ['De la matière', 'Une onde se propage sans déplacement de la matière : elle transporte un signal.'],
      ['Un objet', 'Un signal ne déplace pas d’objet : il transporte une information.'],
    ],
    repere: 'le son et la lumière permettent d’émettre un signal donc une information.',
    demarche: 'Pense à ce que tu apprends quand tu vois un feu rouge.',
    hint: 'Un feu rouge te dit quelque chose, sans rien déplacer.',
  },
  {
    question: 'Choisis le rôle de l’émetteur.',
    bon: 'Produire le signal',
    faux: [
      ['Recevoir le signal', 'Celui qui reçoit le signal est le récepteur.'],
      ['Effacer l’information', 'L’émetteur produit le signal, il n’efface rien.'],
    ],
    repere: 'l’émetteur produit le signal, le récepteur le reçoit.',
    demarche: 'Pense à celui qui envoie le signal, comme un phare.',
    hint: 'Le mot commence comme « émettre ».',
  },
  {
    question: 'Choisis le rôle du récepteur.',
    bon: 'Recevoir le signal',
    faux: [
      ['Produire le signal', 'Celui qui produit le signal est l’émetteur.'],
      ['Transporter le signal sur de longues distances', 'Le signal se propage de lui-même : le récepteur le capte.'],
    ],
    repere: 'le récepteur reçoit le signal envoyé par l’émetteur.',
    demarche: 'Pense à celui qui reçoit le signal, comme l’œil ou l’oreille.',
    hint: 'Le mot commence comme « recevoir ».',
  },
  {
    question: 'Choisis un exemple de signal lumineux.',
    bon: 'Les feux arrière d’une voiture qui freine',
    faux: [
      ['Le klaxon d’une voiture', 'Le klaxon est un signal sonore.'],
      ['Le coup de sifflet d’un arbitre', 'Le sifflet est un signal sonore.'],
    ],
    repere: 'un signal lumineux se voit.',
    demarche: 'Élimine les signaux que tu entends.',
    hint: 'Cherche ce que tu vois derrière une voiture.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

interface Cas {
  readonly situation: string;
  readonly signal: 'lumineux' | 'sonore';
  readonly nature: 'binaire' | 'analogique';
  readonly emetteur: string;
  readonly recepteur: string;
}

const CAS: readonly Cas[] = [
  {
    situation: 'Un randonneur allume sa lampe une fois pour dire « oui » à son ami, deux fois pour dire « non »',
    signal: 'lumineux',
    nature: 'binaire',
    emetteur: 'le randonneur',
    recepteur: 'son ami',
  },
  {
    situation: 'Un voyant de la voiture est allumé ou éteint pour signaler que la porte est ouverte',
    signal: 'lumineux',
    nature: 'binaire',
    emetteur: 'le voyant',
    recepteur: 'le conducteur',
  },
  {
    situation: 'Une sonnette retentit quand quelqu’un est devant la porte',
    signal: 'sonore',
    nature: 'binaire',
    emetteur: 'la sonnette',
    recepteur: 'l’habitant',
  },
  {
    situation: 'Un capteur de recul bipe de plus en plus vite quand la voiture se rapproche d’un mur',
    signal: 'sonore',
    nature: 'analogique',
    emetteur: 'le capteur de recul',
    recepteur: 'le conducteur',
  },
  {
    situation: 'Une barre de diodes s’allume de plus en plus loin quand la voiture se rapproche d’un mur',
    signal: 'lumineux',
    nature: 'analogique',
    emetteur: 'la barre de diodes',
    recepteur: 'le conducteur',
  },
  {
    situation: 'Un arbitre siffle une fois pour arrêter le jeu et deux fois pour le reprendre',
    signal: 'sonore',
    nature: 'binaire',
    emetteur: 'l’arbitre',
    recepteur: 'les joueurs',
  },
];

const AUTRE = { lumineux: 'sonore', sonore: 'lumineux' } as const;

/** Reconnaître le type de signal dans une situation. */
const niveau2Signal = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CAS);
  return qcm(rng, {
    question: `${c.situation}. Choisis le type de signal utilisé.`,
    bon: `Un signal ${c.signal}`,
    faux: [
      [
        `Un signal ${AUTRE[c.signal]}`,
        c.signal === 'lumineux' ? 'Ce signal se voit : il est lumineux.' : 'Ce signal s’entend : il est sonore.',
      ],
      ['Aucun signal', 'Un signal est bien envoyé : il transporte une information.'],
    ],
    repere: c.signal === 'lumineux' ? 'un signal qui se voit est lumineux.' : 'un signal qui s’entend est sonore.',
    demarche: 'Demande-toi si on voit ce signal ou si on l’entend.',
    hint: 'Pense au sens utilisé pour recevoir le signal.',
  });
};

/** Reconnaître le récepteur dans une situation. */
const niveau2Recepteur = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CAS);
  const autres = CAS.filter((x) => x.recepteur !== c.recepteur && x.recepteur !== c.emetteur);
  const faux = [...new Set([c.emetteur, ...rng.shuffle(autres.map((x) => x.recepteur)).slice(0, 2)])].filter(
    (x) => x !== c.recepteur,
  );
  const { answer, traps: t } = choice(
    rng,
    maj(c.recepteur),
    faux.map((label) => ({
      label: maj(label),
      why: label === c.emetteur ? 'C’est lui qui produit le signal : c’est l’émetteur.' : 'Il ne reçoit pas ce signal.',
    })),
  );
  return {
    prompt: `${c.situation}. Choisis le récepteur du signal.`,
    answer,
    traps: t,
    hint: 'Le récepteur est celui qui reçoit le signal, pas celui qui l’envoie.',
    steps: [
      'Repère qui produit le signal : c’est l’émetteur.',
      'Cherche ensuite qui reçoit ce signal : c’est le récepteur.',
      `Choisis donc : **${c.recepteur}**.`,
    ],
    targetSeconds: 40,
  };
};

interface Jeu {
  readonly prompt: string;
  readonly pairs: readonly (readonly [string, string])[];
  readonly hint: string;
  readonly steps: readonly string[];
}

const JEUX: readonly Jeu[] = [
  {
    prompt: 'Associe chaque mot à sa description.',
    pairs: [
      ['L’émetteur', 'produit le signal'],
      ['Le récepteur', 'reçoit le signal'],
      ['Le signal', 'transporte l’information'],
    ],
    hint: 'Cherche qui envoie, qui reçoit et ce qui voyage.',
    steps: [
      'Lis chaque description et repère le verbe : produire, recevoir, transporter.',
      'Rappelle-toi : un signal transporte une information de l’émetteur au récepteur.',
      '**Associe chaque mot à sa description**.',
    ],
  },
  {
    prompt: 'Associe chaque terme à son exemple.',
    pairs: [
      ['Une information binaire', 'un voyant allumé ou éteint'],
      ['Une information analogique', 'une aiguille qui se déplace'],
      ['Un signal sonore', 'une sonnerie'],
    ],
    hint: 'Binaire : deux valeurs seulement. Analogique : beaucoup de valeurs.',
    steps: [
      'Lis chaque exemple et demande-toi combien de valeurs il peut prendre.',
      'Rappelle-toi : allumé ou éteint = deux valeurs ; une aiguille = beaucoup de valeurs.',
      '**Associe chaque terme à son exemple** ; le signal qui s’entend est sonore.',
    ],
  },
];

const niveau2Association = (rng: Rng): QuestionDraft => {
  const jeu = rng.pick(JEUX);
  return {
    prompt: jeu.prompt,
    answer: association(rng, jeu.pairs),
    hint: jeu.hint,
    steps: [...jeu.steps],
    targetSeconds: 50,
  };
};

const niveau2 = (rng: Rng): QuestionDraft =>
  [niveau2Signal, niveau2Recepteur, niveau2Association][rng.int(0, 2)]?.(rng) ?? niveau2Signal(rng);

const SIGNAUX: readonly Cas[] = CAS;
const accepteSignal = (s: 'lumineux' | 'sonore') => [
  s,
  `signal ${s}`,
  `un signal ${s}`,
  s === 'lumineux' ? 'lumière' : 'son',
];

/** Écrire le type de signal d’une situation. */
const niveau3Signal = (rng: Rng): QuestionDraft => {
  const c = rng.pick(SIGNAUX);
  const { answer, traps: t } = saisie(accepteSignal(c.signal), [
    [
      AUTRE[c.signal],
      c.signal === 'lumineux' ? 'Ce signal se voit : il est lumineux.' : 'Ce signal s’entend : il est sonore.',
    ],
  ]);
  return {
    prompt: `${c.situation}. Écris le type de signal utilisé (lumineux ou sonore).`,
    answer,
    traps: t,
    hint: 'Demande-toi si on voit ce signal ou si on l’entend.',
    steps: [
      'Lis la situation et repère le signal envoyé.',
      'Demande-toi quel sens le reçoit : la vue ou l’ouïe.',
      `Écris le type : **${c.signal}**.`,
    ],
    targetSeconds: 40,
  };
};

/** Remettre dans l’ordre les étapes d’une transmission. */
const ETAPES: readonly { readonly cadre: string; readonly etapes: readonly string[] }[] = [
  {
    cadre: 'Un randonneur envoie un message avec sa lampe.',
    etapes: [
      'Le randonneur allume sa lampe',
      'La lumière se propage',
      'L’ami voit la lumière',
      'L’ami comprend le message',
    ],
  },
  {
    cadre: 'La sonnerie annonce la fin du cours.',
    etapes: [
      'La sonnerie retentit',
      'Le son se propage dans l’air',
      'Les élèves entendent le son',
      'Les élèves comprennent que le cours est fini',
    ],
  },
  {
    cadre: 'Un conducteur freine et ses feux arrière s’allument.',
    etapes: [
      'Le conducteur appuie sur la pédale de frein',
      'Les feux arrière s’allument',
      'Le conducteur suivant voit les feux',
      'Le conducteur suivant comprend qu’il faut freiner',
    ],
  },
];

const niveau3Ordre = (rng: Rng): QuestionDraft => {
  const e = rng.pick(ETAPES);
  return {
    prompt: `${e.cadre} Range les étapes de la transmission de l’information, de la première à la dernière.`,
    answer: ordre(rng, e.etapes),
    hint: 'Pense au trajet du signal : de celui qui l’envoie jusqu’à celui qui le comprend.',
    steps: [
      'Cherche qui produit le signal : c’est la première étape.',
      'Place ensuite le trajet du signal, puis sa réception.',
      'Termine par **la compréhension de l’information**.',
    ],
    targetSeconds: 50,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau3Signal(rng) : niveau3Ordre(rng));

const NATURE: readonly (readonly [string, 'binaire' | 'analogique'])[] = [
  ['Un interrupteur qui est ouvert ou fermé', 'binaire'],
  ['Un curseur de volume qui se règle sur toute la course', 'analogique'],
  ['Un feu piéton qui est rouge ou vert', 'binaire'],
  ['Une jauge de carburant à aiguille', 'analogique'],
  ['Un thermomètre à cadran dont l’aiguille se déplace', 'analogique'],
  ['Une sonnette qui sonne ou ne sonne pas', 'binaire'],
];

const niveau4Nature = (rng: Rng): QuestionDraft => {
  const [objet, nature] = rng.pick(NATURE);
  const autre = nature === 'binaire' ? 'analogique' : 'binaire';
  const { answer, traps: t } = saisie(
    [nature, `information ${nature}`, `une information ${nature}`],
    [
      [
        autre,
        nature === 'binaire'
          ? 'Il n’y a que deux valeurs possibles : l’information est binaire.'
          : 'Les valeurs possibles sont nombreuses : l’information est analogique.',
      ],
    ],
  );
  return {
    prompt: `${objet} transmet une information. Écris sa nature (binaire ou analogique).`,
    answer,
    traps: t,
    hint: 'Compte les valeurs possibles : deux seulement, ou beaucoup ?',
    steps: [
      'Repère les valeurs que l’objet peut indiquer.',
      'Compte-les : deux seulement, ou beaucoup de valeurs différentes.',
      `Écris la nature : **${nature}**.`,
    ],
    targetSeconds: 45,
  };
};

const niveau4Association = (rng: Rng): QuestionDraft => {
  return {
    prompt: 'Associe chaque émetteur au type de signal qu’il produit.',
    answer: association(rng, [
      ['La sonnerie de l’école', 'signal sonore'],
      ['Un feu de circulation', 'signal lumineux'],
      ['Une station de radio', 'ondes radio'],
    ]),
    hint: 'Demande-toi ce que produit chaque émetteur : de la lumière, du son ou des ondes radio.',
    steps: [
      'Lis chaque émetteur et demande-toi ce qu’il produit.',
      'Rappelle-toi : il existe des signaux lumineux, sonores et radio.',
      '**Associe chaque émetteur à son signal**.',
    ],
    targetSeconds: 55,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => (rng.int(0, 2) === 0 ? niveau4Association(rng) : niveau4Nature(rng));

/** Format brevet : texte sur une situation, trois choix (signal, émetteur, nature). */
const niveau5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CAS);
  const liste = rng.int(0, 1) === 0 ? [c.emetteur, c.recepteur] : [c.recepteur, c.emetteur];
  const correct = liste.indexOf(c.emetteur);
  return {
    prompt: 'Lis le document. Complète les phrases.',
    figure: { kind: 'document', title: 'Une information transmise', lines: [`${c.situation}.`] },
    answer: {
      kind: 'cloze',
      parts: ['Le signal est ', '. L’émetteur est ', '. L’information est ', '.'],
      blanks: [
        { mode: 'list', options: ['lumineux', 'sonore'], correct: c.signal === 'lumineux' ? 0 : 1 },
        { mode: 'list', options: liste, correct },
        { mode: 'list', options: ['binaire', 'analogique'], correct: c.nature === 'binaire' ? 0 : 1 },
      ],
    },
    hint: 'Repère le sens qui reçoit le signal, celui qui l’envoie, puis le nombre de valeurs possibles.',
    steps: [
      'Repère comment on reçoit le signal : par la vue ou par l’ouïe.',
      'Cherche qui produit le signal : c’est l’émetteur.',
      `Compte les valeurs possibles : le signal est **${c.signal}**, l’information est **${c.nature}**.`,
    ],
    targetSeconds: 100,
  };
};

export const transmettreInformation: Skill = {
  id: 'p3-signal-information',
  title: 'Transmettre une information par un signal',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'usage',
      text: 'Des signaux sonores, lumineux et électriques servent à communiquer.',
      ...citationSignaux3e('emetteurs'),
    },
    {
      type: 'savais-tu',
      text: 'Le son et la lumière permettent d’émettre un signal, donc une information.',
      ...citationSignaux3e('signal-information'),
    },
  ],
  lesson: {
    memo: [
      'Un **signal** transporte une **information** de l’**émetteur**, qui le produit, au **récepteur**, qui le reçoit.',
      'Le son, la lumière et les ondes radio peuvent servir de signal.',
      'Une information **binaire** n’a que deux valeurs, comme allumé ou éteint, une information **analogique** en a beaucoup, comme une aiguille.',
    ],
    ...referencesSignaux3e(
      'signaux-attendus',
      'signal-information',
      'binaire',
      'analogique',
      'extraire',
      'emetteurs',
      'rayonnements',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
