import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { notion, qcm } from './outils.ts';

// ——— Variables : case nommée, type, affectation, copie de valeur ———

interface Memoire {
  readonly objet: string;
  readonly garde: string;
}

const MEMOIRES: readonly Memoire[] = [
  { objet: 'un jeu vidéo', garde: 'le score de la partie' },
  { objet: 'un jeu vidéo', garde: 'le nombre de vies restantes' },
  { objet: 'une serre connectée', garde: 'la température mesurée par le capteur' },
  { objet: 'un arrosage automatique', garde: 'le niveau d’eau du réservoir' },
  { objet: 'un compteur de salle', garde: 'le nombre de personnes présentes' },
  { objet: 'un robot', garde: 'la vitesse choisie par l’utilisateur' },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const m = rng.pick(MEMOIRES);
    return {
      prompt: `Dans ${m.objet}, un programme garde en mémoire ${m.garde}, qui change pendant l’exécution. Comment appelle-t-on la case qui garde cette valeur ?`,
      ...qcm(rng, 'une variable', [
        { label: 'une boucle', why: 'Une boucle répète des instructions : elle ne garde pas de valeur.' },
        { label: 'un événement', why: 'Un événement est un fait qui se produit : il ne garde pas de valeur.' },
      ]),
      hint: 'Pense à une case qui porte un nom et dans laquelle le programme range une valeur.',
      steps: [
        'Lis ce que le programme doit retenir : une valeur qui peut changer.',
        'Retiens ceci : une case nommée qui garde une valeur s’appelle une variable.',
        'Choisis **une variable**.',
      ],
      targetSeconds: 25,
    };
  }
  const bonne = 'une case nommée qui garde une valeur pouvant changer';
  return {
    prompt: 'En programmation, qu’est-ce qu’une variable ?',
    ...qcm(rng, bonne, [
      { label: 'des instructions que le programme répète', why: 'C’est la définition d’une boucle.' },
      { label: 'un fait qui lance des instructions', why: 'C’est la définition d’un événement.' },
    ]),
    hint: 'Une variable a un nom, comme « score », et une valeur, comme 120.',
    steps: [
      'Pense à « score » dans un jeu : il porte un nom et sa valeur change.',
      'Retiens ceci : le nom désigne une case, et la valeur est ce qu’elle contient.',
      `Choisis **${bonne}**.`,
    ],
    targetSeconds: 25,
  };
};

type Type = 'nombre' | 'mot' | 'booléen';
const VALEURS: readonly { nom: string; valeur: string; type: Type }[] = [
  { nom: 'score', valeur: '120', type: 'nombre' },
  { nom: 'vies', valeur: '3', type: 'nombre' },
  { nom: 'temperature', valeur: '21,5', type: 'nombre' },
  { nom: 'pseudo', valeur: '« Nova »', type: 'mot' },
  { nom: 'message', valeur: '« Bienvenue »', type: 'mot' },
  { nom: 'ville', valeur: '« Lille »', type: 'mot' },
  { nom: 'porte_ouverte', valeur: 'vrai', type: 'booléen' },
  { nom: 'lampe_allumee', valeur: 'faux', type: 'booléen' },
  { nom: 'alarme_active', valeur: 'vrai', type: 'booléen' },
];
const POURQUOI: Record<Type | 'liste', string> = {
  nombre: 'Un nombre s’écrit avec des chiffres, et on peut calculer avec.',
  mot: 'Un mot est une suite de lettres écrite entre guillemets.',
  booléen: 'Un booléen vaut seulement vrai ou faux.',
  liste: 'Une liste range plusieurs valeurs ; ici il n’y en a qu’une.',
};
const ARTICLE: Record<Type, string> = { nombre: 'un nombre', mot: 'un mot', booléen: 'un booléen' };

const niveau2 = (rng: Rng): QuestionDraft => {
  const v = rng.pick(VALEURS);
  const autres = (['nombre', 'mot', 'booléen'] as const).filter((t) => t !== v.type);
  return {
    prompt: `Dans un programme, la variable « ${v.nom} » contient la valeur ${v.valeur}. Choisis le type de cette variable.`,
    ...qcm(rng, ARTICLE[v.type], [
      ...autres.map((t) => ({ label: ARTICLE[t], why: POURQUOI[t] })),
      { label: 'une liste', why: POURQUOI.liste },
    ]),
    hint: 'Regarde comment la valeur est écrite : chiffres, lettres entre guillemets, ou vrai / faux.',
    steps: [
      'Lis la valeur de la variable.',
      'Compare : des chiffres donnent un nombre, des lettres entre guillemets un mot, vrai ou faux un booléen.',
      `Choisis **${ARTICLE[v.type]}**.`,
    ],
    targetSeconds: 35,
  };
};

interface Compteur {
  readonly v: string;
  readonly departs: readonly number[];
  readonly plus: readonly number[];
  readonly moins: readonly number[];
}

const COMPTEURS: readonly Compteur[] = [
  { v: 'score', departs: [0, 10, 20], plus: [5, 10, 20], moins: [5, 10] },
  { v: 'eau', departs: [20, 30, 40], plus: [5, 10, 15], moins: [3, 4, 6] },
  { v: 'stock', departs: [12, 15, 20], plus: [6, 8, 10], moins: [2, 3, 4] },
  { v: 'batterie', departs: [60, 70, 80], plus: [10, 20, 30], moins: [10, 15, 20] },
];

/** Opérations tirées au hasard : le résultat reste positif. */
const operations = (rng: Rng, c: Compteur, n: number) => {
  for (;;) {
    const depart = rng.pick(c.departs);
    const ops = Array.from({ length: n }, () =>
      rng.int(0, 2) === 0 ? { k: -rng.pick(c.moins) } : { k: rng.pick(c.plus) },
    );
    const total = ops.reduce((s, o) => s + o.k, depart);
    if (ops.some((o) => o.k < 0) && ops.some((o) => o.k > 0) && total >= 0) return { depart, ops, total };
  }
};
const ligne = (v: string, k: number) => `${v} ← ${v} ${k < 0 ? '−' : '+'} ${Math.abs(k)}`;

const niveau3 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(COMPTEURS);
  const { depart, ops, total } = operations(rng, c, 3);
  const derniere = ops.at(-1)?.k ?? 0;
  return {
    prompt: `Lis ce programme (le signe ← se lit « prend la valeur »), puis écris la valeur de « ${c.v} » à la fin.`,
    figure: {
      kind: 'document',
      title: 'Programme',
      lines: [`${c.v} ← ${depart}`, ...ops.map((o) => ligne(c.v, o.k))],
    },
    answer: num(total),
    traps: traps(r(total), [
      [depart, 'C’est la valeur de départ : les lignes suivantes la modifient une à une.'],
      [total - depart, 'Tu as oublié la valeur de départ : elle fait partie du calcul.'],
      [Math.abs(derniere), 'Chaque ligne part de la valeur précédente de la variable, pas de zéro.'],
    ]),
    hint: 'Une affectation remplace l’ancienne valeur : suis la variable ligne après ligne.',
    steps: [
      `Note la valeur de départ : ${depart}.`,
      'Applique chaque ligne à la valeur que la variable a juste avant.',
      `Écris la valeur obtenue après la dernière ligne : **${total}**.`,
    ],
    targetSeconds: 50,
  };
};

const PAIRES: readonly (readonly [string, string])[] = [
  ['score', 'record'],
  ['temperature', 'ancienne_temperature'],
  ['stock', 'stock_veille'],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const [a, b] = rng.pick(PAIRES);
  const depart = rng.pick([10, 20, 30, 40]);
  const k = rng.pick([5, 10, 15]);
  const m = rng.pick([2, 3, 4]);
  const avecM = rng.int(0, 1) === 0;
  const A = depart + k;
  const B = avecM ? depart + m : depart;
  const demande = rng.int(0, 1) === 0 ? b : a;
  const juste = demande === a ? A : B;
  const lies = demande === a ? B : A;
  return {
    prompt: `Lis ce programme, puis écris la valeur de « ${demande} » à la fin.`,
    figure: {
      kind: 'document',
      title: 'Programme',
      lines: [`${a} ← ${depart}`, `${b} ← ${a}`, `${a} ← ${a} + ${k}`, ...(avecM ? [`${b} ← ${b} + ${m}`] : [])],
    },
    answer: num(juste),
    traps: traps(r(juste), [
      [
        lies,
        demande === a
          ? `Tu as donné la valeur de la copie : « ${b} » garde la valeur d’avant, c’est « ${a} » qui a changé.`
          : `Copier une valeur ne relie pas les deux variables : « ${b} » garde la valeur copiée, elle ne suit pas « ${a} ».`,
      ],
      [depart, 'La valeur de départ a été modifiée par une ligne suivante.'],
      [depart + k + m, 'Chaque variable a sa propre case : les opérations de l’une ne touchent pas l’autre.'],
    ]),
    hint: `La ligne « ${b} ← ${a} » copie la valeur de ${a} à ce moment-là ; ensuite les deux cases vivent chacune leur vie.`,
    steps: [
      `Note la valeur de ${a} après la première ligne : ${depart}.`,
      `Suis la copie : « ${b} » reçoit ${depart} et ne change que par ses propres lignes.`,
      `Écris la valeur de « ${demande} » : **${juste}**.`,
    ],
    targetSeconds: 65,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const depart = rng.pick([0, 10, 20]);
  const k1 = rng.pick([5, 10]);
  const k2 = rng.pick([15, 20, 25]);
  const k3 = rng.pick([5, 10]);
  const double = rng.int(0, 1) === 0;
  let score = depart + k1;
  const lignes = ['pseudo ← « Nova »', `score ← ${depart}`, 'bonus ← faux', `score ← score + ${k1}`, 'bonus ← vrai'];
  lignes.push(`score ← score + ${k2}`);
  score += k2;
  lignes.push('record ← score');
  const record = score;
  if (double) {
    lignes.push('score ← score × 2');
    score *= 2;
  }
  lignes.push(`score ← score − ${k3}`);
  score -= k3;
  const demande = rng.int(0, 1) === 0 ? 'score' : 'record';
  const juste = demande === 'score' ? score : record;
  const autre = demande === 'score' ? record : score;
  return {
    prompt: `Ce programme utilise trois types de variables. Lis-le, puis écris la valeur de « ${demande} » à la fin.`,
    figure: { kind: 'document', title: 'Programme', lines: lignes },
    answer: num(juste),
    traps: traps(r(juste), [
      [autre, 'Tu as donné la valeur de l’autre variable : relis son nom dans la question.'],
      demande === 'score'
        ? [juste + k3, 'Il manque la dernière ligne : suis le programme jusqu’au bout.']
        : [depart + k1, 'Il manque la ligne qui ajoute la deuxième valeur : « record » copie « score » après elle.'],
      demande === 'score' && double
        ? [record - k3, 'Il manque la ligne « score ← score × 2 » : elle double la valeur avant la dernière ligne.']
        : [autre + k3, 'Revois les lignes de calcul : applique chacune, dans l’ordre.'],
    ]),
    hint: 'Ignore les variables « pseudo » et « bonus » : elles ne servent pas au calcul. Suis seulement « score » et « record ».',
    steps: [
      'Repère les variables de nombres : « score » et « record ». Ignore le mot et le booléen.',
      'Suis « score » ligne par ligne ; « record » garde la valeur copiée à sa ligne.',
      `Écris la valeur de « ${demande} » : **${juste}**.`,
    ],
    targetSeconds: 80,
  };
};

export const variables3e = notion(
  {
    id: 't3-variables',
    title: 'Variables et affectation',
    memo: [
      'Une **variable** est une case qui porte un nom et garde une valeur ; une **affectation** y range une nouvelle valeur (score ← 5).',
      'Son **type** est un nombre, un mot ou un **booléen** (vrai ou faux).',
      'Une affectation remplace l’ancienne valeur : « score ← score + 1 » ajoute 1 à la valeur actuelle.',
    ],
    classe: '3e',
    attendu: 'instruction d’affectation, variable (type mot, nombre et booléen)',
    sources: ['maths-cycle4-2026'],
    sens: [
      {
        type: 'usage',
        text: 'Le score d’un jeu ou une température mesurée se gardent dans une variable.',
        source: PROGRAMME,
        citation: 'instruction d’affectation, variable (type mot, nombre et booléen)',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
