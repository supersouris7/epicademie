import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, ordre, saisie } from './outils.ts';

// ——— Séparer un mélange : tamisage, décantation, filtration (programme du cycle 3, cours moyen) ———

type Technique = 'tamisage' | 'decantation' | 'filtration';
const TECHNIQUES: readonly Technique[] = ['tamisage', 'decantation', 'filtration'];

const NOM: Record<Technique, string> = {
  tamisage: 'le tamisage',
  decantation: 'la décantation',
  filtration: 'la filtration',
};
const MOT: Record<Technique, string> = { tamisage: 'tamisage', decantation: 'décantation', filtration: 'filtration' };
const REGLE: Record<Technique, string> = {
  tamisage: 'un tamis laisse passer les petits grains, pas les gros',
  decantation: 'au repos, le solide tombe au fond',
  filtration: 'un filtre retient le solide et laisse passer le liquide',
};
const ACCEPTE: Record<Technique, readonly string[]> = {
  tamisage: ['tamisage', 'le tamisage', 'un tamisage', 'tamiser'],
  decantation: [
    'décantation',
    'la décantation',
    'une décantation',
    'decantation',
    'la decantation',
    'une decantation',
    'décanter',
    'decanter',
  ],
  filtration: ['filtration', 'la filtration', 'une filtration', 'filtrer', 'filtrage', 'le filtrage', 'un filtrage'],
};

const pas = (t: Technique) => `Ce n’est pas ${NOM[t]}. Rappel : ${REGLE[t]}.`;

const SCENES: readonly { scene: string; t: Technique }[] = [
  { scene: 'Tu secoues un tamis plein de terre : la terre fine tombe, les cailloux restent.', t: 'tamisage' },
  { scene: 'Tu fais passer des graines et du sable fin dans un tamis : les graines restent dessus.', t: 'tamisage' },
  { scene: 'Tu laisses un seau d’eau boueuse sans le toucher : la terre tombe au fond.', t: 'decantation' },
  { scene: 'Tu poses un bocal d’eau et de sable sur la table et tu attends : le sable se dépose.', t: 'decantation' },
  { scene: 'Tu verses de l’eau sableuse dans un entonnoir avec un papier filtre.', t: 'filtration' },
  { scene: 'Tu verses de l’eau pleine de petits morceaux de craie à travers un filtre.', t: 'filtration' },
  { scene: 'Tu passes de la farine et des pois secs dans un tamis.', t: 'tamisage' },
  { scene: 'Un verre d’eau terreuse reste immobile : la terre descend au fond.', t: 'decantation' },
  { scene: 'Tu fais couler de l’eau terreuse à travers un papier filtre.', t: 'filtration' },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const cas = rng.pick(SCENES);
  const { answer, traps } = choice(
    rng,
    NOM[cas.t],
    TECHNIQUES.filter((t) => t !== cas.t).map((t) => ({ label: NOM[t], why: pas(t) })),
  );
  return {
    prompt: `${cas.scene} Choisis le nom de cette technique.`,
    answer,
    traps,
    hint: 'Repère l’outil ou l’action : un tamis, du repos ou un filtre ?',
    steps: ['Repère l’outil ou le geste dans la scène.', `Retiens : ${REGLE[cas.t]}.`, `Choisis **${NOM[cas.t]}**.`],
    targetSeconds: 20,
  };
};

const BESOINS: readonly { besoin: string; t: Technique; pourquoi: string }[] = [
  {
    besoin: 'Tu as du sable fin et de gros graviers, secs. Tu veux les séparer.',
    t: 'tamisage',
    pourquoi: 'Observe : il n’y a pas de liquide. Les grains ont des tailles différentes.',
  },
  {
    besoin: 'Tu as de la farine et des haricots secs mélangés. Tu veux les séparer.',
    t: 'tamisage',
    pourquoi: 'Observe : tout est sec. La farine est bien plus fine que les haricots.',
  },
  {
    besoin: 'Tu as du riz sec mêlé à de gros cailloux. Tu veux retirer les cailloux.',
    t: 'tamisage',
    pourquoi: 'Observe : tout est sec. Les cailloux sont bien plus gros que le riz.',
  },
  {
    besoin:
      'Tu as de l’eau avec de la terre, et deux bocaux seulement. Tu veux séparer la terre et garder l’eau dans un bocal.',
    t: 'decantation',
    pourquoi: 'Pense au repos : sans outil, la terre tombe au fond.',
  },
  {
    besoin:
      'Tu as un seau d’eau pleine de sable, sans tamis ni filtre. Tu veux séparer le sable et garder l’eau dans un autre seau.',
    t: 'decantation',
    pourquoi: 'Pense au repos : sans outil, le sable tombe au fond.',
  },
  {
    besoin:
      'Après un long repos, de l’eau reste trouble à cause de grains très fins. Tu as un entonnoir et un papier filtre. Tu veux retirer ces grains et garder l’eau.',
    t: 'filtration',
    pourquoi: 'Observe : le repos n’a pas suffi. Le papier filtre arrête les grains fins.',
  },
  {
    besoin:
      'Tu as de l’eau avec de la poudre de craie. Tu as un papier filtre. Tu veux retirer la craie sans attendre et garder l’eau.',
    t: 'filtration',
    pourquoi: 'Observe : il faut agir sans attendre. Le papier filtre arrête la craie.',
  },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(BESOINS);
  const { answer, traps } = choice(rng, NOM[b.t], [
    ...TECHNIQUES.filter((t) => t !== b.t).map((t) => ({ label: NOM[t], why: `${pas(t)} ${b.pourquoi}` })),
    {
      label: 'l’évaporation',
      why: 'L’évaporation fait partir l’eau en vapeur : elle sert surtout à récupérer un solide dissous.',
    },
  ]);
  return {
    prompt: `${b.besoin} Choisis la technique.`,
    answer,
    traps,
    hint: 'Regarde s’il y a un liquide, puis les outils dont tu disposes.',
    steps: ['Regarde : y a-t-il un liquide ? Quels outils as-tu ?', b.pourquoi, `Choisis **${NOM[b.t]}**.`],
    targetSeconds: 30,
  };
};

const ETAPES: readonly { titre: string; items: readonly string[]; court: readonly string[]; indice: string }[] = [
  {
    titre: 'séparer de l’eau et de la terre par décantation',
    items: [
      'Verser le mélange d’eau et de terre dans un bocal',
      'Laisser le bocal sans le toucher jusqu’à ce que la terre soit au fond',
      'Vérifier que l’eau du dessus est devenue plus claire',
      'Verser doucement l’eau du dessus dans un autre bocal',
    ],
    court: ['remplir', 'laisser reposer', 'vérifier l’eau', 'verser doucement'],
    indice: 'Pense au repos : la terre doit tomber avant de verser l’eau.',
  },
  {
    titre: 'séparer de l’eau et du sable par filtration',
    items: [
      'Préparer un entonnoir garni d’un papier filtre au-dessus d’un verre',
      'Verser le mélange dans l’entonnoir',
      'Laisser l’eau traverser le papier',
      'Retirer le papier avec le sable qu’il a retenu',
    ],
    court: ['préparer le filtre', 'verser', 'laisser passer l’eau', 'retirer le papier'],
    indice: 'Pense au filtre : place-le avant de verser le mélange.',
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const e = rng.pick(ETAPES);
    return {
      prompt: `Remets les étapes dans l’ordre pour ${e.titre}.`,
      answer: ordre(rng, e.items),
      hint: 'Que dois-tu préparer ou attendre avant de verser ?',
      steps: ['Cherche d’abord le geste qui prépare tout.', e.indice, `Range ainsi : **${e.court.join(' → ')}**.`],
      targetSeconds: 45,
    };
  }
  const cas = rng.pick(SCENES);
  const { answer, traps } = saisie(
    ACCEPTE[cas.t],
    TECHNIQUES.filter((t) => t !== cas.t).map((t) => [MOT[t], pas(t)] as const),
  );
  return {
    prompt: `${cas.scene} Écris le nom de la technique.`,
    answer,
    traps,
    hint: 'Cherche l’indice : un tamis, un temps de repos ou un filtre ?',
    steps: ['Repère l’outil ou le geste.', `Retiens : ${REGLE[cas.t]}.`, `Écris **${NOM[cas.t]}**.`],
    targetSeconds: 30,
  };
};

const MOTS: readonly (readonly [string, string])[] = [
  ['un tamis', 'un cadre percé de trous qui sépare des grains de tailles différentes'],
  ['un filtre', 'un objet percé de tout petits trous qui retient les solides d’un liquide'],
  ['le tamisage', 'on fait passer un mélange de solides à travers un tamis'],
  ['la décantation', 'on laisse reposer pour que le solide tombe au fond'],
  ['la filtration', 'on verse un mélange avec un liquide à travers un filtre'],
];

interface Reste {
  readonly question: string;
  readonly accepte: readonly [string, ...string[]];
  readonly erreurs: readonly (readonly [string, string])[];
  readonly why: string;
}

const RESTES: readonly Reste[] = [
  {
    question: 'Tu tamises du sable fin et des graviers. Qu’est-ce qui reste sur le tamis ? Écris la réponse.',
    accepte: [
      'les graviers',
      'graviers',
      'le gravier',
      'gravier',
      'des graviers',
      'du gravier',
      'les gros graviers',
      'gros graviers',
      'de gros graviers',
    ],
    why: 'Le sable fin passe à travers les trous. Les gros morceaux restent dessus.',
    erreurs: [
      ['le sable', 'Le sable fin passe à travers les trous. Les gros morceaux restent dessus.'],
      ['sable', 'Le sable fin passe à travers les trous. Les gros morceaux restent dessus.'],
    ],
  },
  {
    question: 'Tu filtres de l’eau pleine de sable. Qu’est-ce qui traverse le filtre ? Écris la réponse.',
    accepte: ['l’eau', 'eau', 'de l’eau'],
    why: 'Le sable est retenu par le filtre. Ses grains ne passent pas.',
    erreurs: [
      ['le sable', 'Le sable est retenu par le filtre. Ses grains ne passent pas.'],
      ['sable', 'Le sable est retenu par le filtre. Ses grains ne passent pas.'],
    ],
  },
  {
    question: 'Tu laisses reposer de l’eau boueuse. Qu’est-ce qui tombe au fond du bocal ? Écris la réponse.',
    accepte: ['la terre', 'terre', 'la boue', 'boue', 'de la terre', 'de la boue'],
    why: 'L’eau reste au-dessus. C’est la terre, solide, qui tombe au fond.',
    erreurs: [
      ['l’eau', 'L’eau reste au-dessus. C’est la terre, solide, qui tombe au fond.'],
      ['eau', 'L’eau reste au-dessus. C’est la terre, solide, qui tombe au fond.'],
    ],
  },
  {
    question: 'Tu tamises de la farine et des haricots. Qu’est-ce qui passe à travers le tamis ? Écris la réponse.',
    accepte: ['la farine', 'farine', 'de la farine'],
    why: 'La farine est très fine : elle passe. Les haricots restent dessus.',
    erreurs: [
      ['les haricots', 'Les haricots sont trop gros pour passer par les trous.'],
      ['haricots', 'Les haricots sont trop gros pour passer par les trous.'],
    ],
  },
  {
    question: 'Tu filtres de l’eau avec de la poudre de craie. Qu’est-ce qui reste sur le papier ? Écris la réponse.',
    accepte: ['la craie', 'craie', 'de la craie', 'la poudre de craie', 'poudre de craie', 'de la poudre de craie'],
    why: 'La craie est un solide : le papier la retient. L’eau passe.',
    erreurs: [
      ['l’eau', 'L’eau traverse le papier. La craie reste dessus.'],
      ['eau', 'L’eau traverse le papier. La craie reste dessus.'],
    ],
  },
  {
    question: 'Tu filtres de l’eau salée. Le sel dissous reste-t-il sur le filtre ? Écris oui ou non.',
    accepte: ['non'],
    why: 'Le sel dissous traverse le filtre avec l’eau. Pour le récupérer, il faut évaporer l’eau.',
    erreurs: [['oui', 'Le sel dissous traverse le filtre avec l’eau. Pour le récupérer, il faut évaporer l’eau.']],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 3) === 0) {
    return {
      prompt: 'Associe chaque mot à ce qu’il veut dire.',
      answer: association(rng, MOTS),
      hint: 'Distingue d’abord les outils (tamis, filtre) des techniques.',
      steps: [
        'Cherche d’abord les deux outils : ce sont des objets.',
        'Puis trouve les trois techniques : ce sont des façons de faire.',
        'Associe : **tamis → cadre à trous ; filtre → objet qui retient ; tamisage → passer au tamis**.',
        'Termine : **décantation → repos ; filtration → verser dans un filtre**.',
      ],
      targetSeconds: 70,
    };
  }
  const cas = rng.pick(RESTES);
  const { answer, traps } = saisie(cas.accepte, cas.erreurs);
  return {
    prompt: cas.question,
    answer,
    traps,
    hint: 'Pense à ce que chaque outil laisse passer, et à ce qui est dissous.',
    steps: [
      'Imagine l’expérience : qu’est-ce qui passe, qu’est-ce qui reste ?',
      `Observe : ${cas.why.charAt(0).toLowerCase()}${cas.why.slice(1)}`,
      `Écris **${cas.accepte[0]}**.`,
    ],
    targetSeconds: 35,
  };
};

type Etape = readonly [string, Technique];

interface Mission {
  readonly titre: string;
  readonly lines: readonly string[];
  readonly etapes: readonly [Etape, Etape, Etape];
}

const MISSIONS: readonly Mission[] = [
  {
    titre: 'Mission : l’expérience du seau',
    lines: [
      'On a de la terre sèche mêlée à de gros cailloux, et un seau d’eau propre. But : retrouver de l’eau claire.',
      'Étape 1 : on passe la terre sèche sur une grille à trous, qui retient les gros cailloux.',
      'Étape 2 : on verse la terre fine dans le seau, on remue, puis on attend, sans toucher, qu’elle se dépose.',
      'Étape 3 : on verse l’eau du dessus, encore un peu trouble, à travers un papier filtre.',
    ],
    etapes: [
      ['Pour retirer les cailloux', 'tamisage'],
      ['Pour laisser la terre tomber', 'decantation'],
      ['Pour arrêter les derniers grains', 'filtration'],
    ],
  },
  {
    titre: 'Mission : le bac à sable de l’école',
    lines: [
      'Le bac contient du sable, des brindilles et de l’eau de pluie.',
      'Étape 1 : le sable mouillé se dépose pendant qu’on attend sans rien toucher.',
      'Étape 2 : on verse l’eau du dessus dans un entonnoir garni de papier.',
      'Étape 3 : une fois le sable sec, on le passe dans une passoire fine pour ôter les brindilles.',
    ],
    etapes: [
      ['Pendant l’attente', 'decantation'],
      ['Avec l’entonnoir et le papier', 'filtration'],
      ['Avec la passoire fine, sur le sable sec', 'tamisage'],
    ],
  },
  {
    titre: 'Mission : le jardinier',
    lines: [
      'Le jardinier veut de la terre fine, puis de l’eau claire.',
      'Étape 1 : il secoue la terre sèche dans une passoire à trous fins.',
      'Étape 2 : il laisse reposer un arrosoir d’eau boueuse.',
      'Étape 3 : il verse l’eau obtenue à travers un tissu fin qui arrête les petits grains.',
    ],
    etapes: [
      ['Pour la terre sèche', 'tamisage'],
      ['Pour l’arrosoir au repos', 'decantation'],
      ['Avec le tissu fin', 'filtration'],
    ],
  },
  {
    titre: 'Mission : l’aquarium',
    lines: [
      'On vide un vieil aquarium : de l’eau sale, et du gravier mêlé à du sable.',
      'Étape 1 : on laisse reposer l’eau sale dans un seau, sans la toucher.',
      'Étape 2 : on verse cette eau à travers un papier filtre.',
      'Étape 3 : on secoue le gravier et le sable, bien secs, sur une grille à trous.',
    ],
    etapes: [
      ['Pour l’eau qui attend dans le seau', 'decantation'],
      ['Avec le papier', 'filtration'],
      ['Sur la grille à trous', 'tamisage'],
    ],
  },
  {
    titre: 'Mission : le chantier',
    lines: [
      'Un maçon a un seau d’eau sableuse et un second seau d’eau boueuse.',
      'Étape 1 : il verse l’eau sableuse à travers un tissu fin qui retient le sable.',
      'Étape 2 : il fait sécher ce sable, puis le secoue sur une grille pour ôter les cailloux.',
      'Étape 3 : il attend que la boue du second seau se dépose.',
    ],
    etapes: [
      ['Avec le tissu fin', 'filtration'],
      ['Sur la grille, avec le sable sec', 'tamisage'],
      ['Pour la boue du second seau', 'decantation'],
    ],
  },
  {
    titre: 'Mission : la fouille',
    lines: [
      'Une équipe cherche de petits objets dans la terre.',
      'Étape 1 : elle lave la terre dans une bassine, puis la laisse reposer.',
      'Étape 2 : une fois la terre bien sèche, elle la secoue sur un tamis.',
      'Étape 3 : elle verse l’eau de lavage dans un entonnoir garni de papier.',
    ],
    etapes: [
      ['Pendant que la bassine repose', 'decantation'],
      ['Avec la terre sèche et le tamis', 'tamisage'],
      ['Avec l’entonnoir garni de papier', 'filtration'],
    ],
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const m = rng.pick(MISSIONS);
  const options = [...TECHNIQUES.map((t) => NOM[t]), 'l’évaporation'];
  const [premiere, deuxieme, troisieme] = m.etapes;
  return {
    prompt: `Lis le texte « ${m.titre} ». Choisis le nom de chaque technique.`,
    figure: { kind: 'document', title: m.titre, lines: m.lines },
    answer: {
      kind: 'cloze',
      parts: [`${premiere[0]} : `, `. ${deuxieme[0]} : `, `. ${troisieme[0]} : `, '.'],
      blanks: m.etapes.map(([, t]) => ({ mode: 'list' as const, options, correct: TECHNIQUES.indexOf(t) })),
    },
    hint: 'Pour chaque étape, cherche le geste dans le texte. Quel outil sert ?',
    steps: [
      ...m.etapes.map(([debut, t]) => `Regarde « ${debut} » : ${REGLE[t]}.`),
      `Choisis : **${m.etapes.map(([, t]) => NOM[t]).join(', puis ')}**.`,
    ],
    targetSeconds: 75,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const separer: Skill = {
  id: 'pcm2-separer',
  title: 'Séparer un mélange',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'metier',
      text: 'L’orpailleur lave le sable de certaines rivières pour en retirer des paillettes d’or.',
      source: 'cnrtl-orpailleur',
      citation:
        'Personne qui cherche à extraire, par des lavages successifs, les paillettes d’or provenant du sable de certains cours d’eau',
    },
  ],
  lesson: {
    memo: [
      'Pour séparer un **mélange**, choisis la bonne technique.',
      'Le **tamisage** trie les grains ; avec la **décantation**, le solide tombe au fond.',
      'La **filtration** retient le solide dans un **filtre**.',
    ],
    source: `${PROGRAMME} : « Séparer les constituants d’un mélange de solides ou d’un mélange solide-liquide par tamisage, décantation, filtration ».`,
    sources: [PROGRAMME, 'cnrtl-tamis', 'cnrtl-filtre'],
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
