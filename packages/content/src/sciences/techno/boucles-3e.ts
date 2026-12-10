import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { notion, qcm } from './outils.ts';

// ——— Boucles : répéter n fois, boucle conditionnelle (tant que), parcours d'une liste ———

const TACHES: readonly { n: number; tache: string }[] = [
  { n: 5, tache: 'avancer d’un pas' },
  { n: 10, tache: 'faire clignoter une DEL' },
  { n: 4, tache: 'émettre un bip' },
  { n: 8, tache: 'tourner le moteur d’un quart de tour' },
  { n: 20, tache: 'imprimer une page' },
  { n: 6, tache: 'arroser pendant une seconde' },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(TACHES);
  return {
    prompt: `Un programme doit ${t.tache} ${t.n} fois de suite. Choisis la structure qui évite de recopier ${t.n} fois la même instruction.`,
    ...qcm(rng, 'une boucle', [
      {
        label: 'une instruction conditionnelle',
        why: 'Une instruction conditionnelle teste une condition (« si ») : elle ne répète rien.',
      },
      { label: 'une variable', why: 'Une variable garde une valeur : elle ne répète pas d’instructions.' },
    ]),
    hint: 'Cherche la structure dont le rôle est de répéter des instructions.',
    steps: [
      'Repère ce que le programme doit faire : la même chose plusieurs fois.',
      'Retiens ceci : répéter des instructions, c’est le rôle d’une boucle.',
      'Choisis **une boucle**.',
    ],
    targetSeconds: 25,
  };
};

type Forme = 'fixe' | 'condition' | 'si';
const FORMES: Record<Forme, { label: string; why: string }> = {
  fixe: {
    label: 'une boucle dont le nombre de répétitions est connu à l’avance',
    why: 'C’est « répéter n fois » : le nombre de répétitions est écrit dans la boucle.',
  },
  condition: {
    label: 'une boucle qui dépend d’une condition',
    why: 'C’est « tant que » ou « jusqu’à » : la boucle s’arrête quand la condition change.',
  },
  si: {
    label: 'une instruction conditionnelle',
    why: 'C’est « si … alors » : les instructions s’exécutent une seule fois, si la condition est vraie.',
  },
};
const ACTIONS_B = ['faire clignoter la DEL', 'avancer', 'émettre un bip', 'remplir le réservoir'];
/** [condition (indicatif, pour « si » et « tant que »), entête « jusqu’à ce que » au subjonctif ou vide]. */
const CONDITIONS_B = [
  ['le bouton est appuyé', 'jusqu’à ce que le bouton soit appuyé'],
  ['la batterie est au-dessus de 20 %', ''],
  ['le niveau d’eau est inférieur à 50 cm', ''],
  ['un obstacle est détecté', 'jusqu’à ce qu’un obstacle soit détecté'],
] as const;

const niveau2 = (rng: Rng): QuestionDraft => {
  const forme = rng.pick(['fixe', 'condition', 'si'] as const);
  const action = rng.pick(ACTIONS_B);
  const [cond, jusque] = rng.pick(CONDITIONS_B);
  const code =
    forme === 'fixe'
      ? `répéter ${rng.int(3, 12)} fois : ${action}`
      : forme === 'condition'
        ? `${jusque || `tant que ${cond}`} : ${action}`
        : `si ${cond}, alors ${action}`;
  const autres = (['fixe', 'condition', 'si'] as const).filter((f) => f !== forme);
  return {
    prompt: `Dans un programme, on lit : « ${code} ». Choisis le nom de cette structure.`,
    ...qcm(
      rng,
      FORMES[forme].label,
      autres.map((f) => ({ label: FORMES[f].label, why: FORMES[f].why })),
    ),
    hint: 'Regarde le premier mot de la ligne : « répéter n fois », « tant que », « jusqu’à ce que » ou « si ».',
    steps: [
      'Lis le premier mot de la ligne.',
      'Compare : « répéter n fois » donne un nombre connu, « tant que » une condition, « si » une seule exécution.',
      `Choisis **${FORMES[forme].label}**.`,
    ],
    targetSeconds: 40,
  };
};

const SOMMES: readonly { v: string; unite: string; gain: readonly number[]; tour: string }[] = [
  { v: 'distance', unite: 'cm', gain: [5, 10, 20], tour: 'avancer de' },
  { v: 'eau', unite: 'cL', gain: [10, 20, 25], tour: 'verser' },
  { v: 'score', unite: 'points', gain: [3, 5, 10], tour: 'ajouter' },
  { v: 'pages', unite: 'pages', gain: [2, 4, 5], tour: 'imprimer' },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(SOMMES);
  const n = rng.int(3, 9);
  const k = rng.pick(c.gain);
  const depart = rng.pick([0, 0, 10]);
  const total = depart + n * k;
  return {
    prompt: `Lis ce programme, puis écris la valeur de « ${c.v} » (en ${c.unite}) à la fin de la boucle.`,
    figure: {
      kind: 'document',
      title: 'Programme',
      lines: [`${c.v} ← ${depart}`, `répéter ${n} fois :`, `    ${c.v} ← ${c.v} + ${k}   (${c.tour} ${k} ${c.unite})`],
    },
    answer: num(total),
    traps: traps(r(total), [
      [n + k, 'Une boucle répète l’instruction : il faut multiplier le nombre de répétitions par ce qu’elle ajoute.'],
      [depart + k, 'L’instruction n’a été comptée qu’une fois : la boucle la répète à chaque tour.'],
      [n * k, 'N’oublie pas la valeur de départ de la variable.'],
      [depart + (n - 1) * k, `La boucle fait ${n} tours, pas ${n - 1}.`],
    ]),
    hint: 'Compte ce que la variable gagne à chaque tour, puis le nombre de tours.',
    steps: [
      `Note la valeur de départ de la variable : ${depart}.`,
      `Calcule ce que la boucle ajoute en tout : ${n} tours de ${k}.`,
      `Écris la valeur finale : **${total}**.`,
    ],
    targetSeconds: 50,
  };
};

const REMPLISSAGES: readonly { v: string; unite: string; texte: string; verbe: string }[] = [
  { v: 'niveau', unite: 'L', texte: 'le niveau d’eau d’un réservoir', verbe: 'la pompe ajoute' },
  { v: 'charge', unite: '%', texte: 'la charge d’une batterie', verbe: 'le chargeur ajoute' },
  { v: 'hauteur', unite: 'cm', texte: 'la hauteur d’un volet roulant', verbe: 'le moteur monte de' },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(REMPLISSAGES);
  const pas = rng.pick([2, 3, 4, 5]);
  const depart = rng.pick([0, 2, 5, 10]);
  const tours = rng.int(3, 8);
  // Cas limites : le seuil est parfois atteint exactement (la boucle s’arrête alors).
  const exact = rng.int(0, 1) === 0;
  const seuil = depart + tours * pas - (exact ? 0 : rng.int(1, pas - 1));
  let valeur = depart;
  let n = 0;
  while (valeur < seuil) {
    valeur += pas;
    n++;
  }
  const demande = rng.int(0, 1) === 0 ? 'tours' : 'valeur';
  const juste = demande === 'tours' ? n : valeur;
  return {
    prompt: `Lis ce programme (il modélise ${c.texte}), puis écris ${demande === 'tours' ? 'le nombre de tours de la boucle' : `la valeur de « ${c.v} » à la fin`}.`,
    figure: {
      kind: 'document',
      title: 'Programme',
      lines: [
        `${c.v} ← ${depart}`,
        `tant que ${c.v} < ${seuil} :`,
        `    ${c.v} ← ${c.v} + ${pas}   (${c.verbe} ${pas} ${c.unite})`,
      ],
    },
    answer: num(juste),
    traps: traps(r(juste), [
      demande === 'tours'
        ? [n + 1, 'La boucle s’arrête dès que la condition devient fausse : ne compte pas un tour de plus.']
        : [
            valeur - pas,
            'Le dernier tour est bien fait : la boucle ne s’arrête qu’au test suivant, quand la condition est fausse.',
          ],
      demande === 'tours'
        ? [n - 1, 'Recompte : à chaque tour, la variable augmente jusqu’à ne plus être inférieure au seuil.']
        : [seuil, 'La valeur finale n’est égale au seuil que si elle l’atteint exactement ; calcule-la tour par tour.'],
      [demande === 'tours' ? valeur : n, 'Tu as répondu à l’autre question : relis ce qu’on te demande.'],
    ]),
    hint: 'Refais la boucle tour par tour : avant chaque tour, teste la condition « tant que ».',
    steps: [
      `Note la valeur de départ : ${depart}. Teste « ${c.v} < ${seuil} ».`,
      `Fais un tour si le test est vrai : ajoute ${pas}, puis reteste.`,
      `Arrête-toi dès que le test est faux, puis écris ${demande === 'tours' ? 'le nombre de tours' : 'la valeur'} : **${juste}**.`,
    ],
    targetSeconds: 70,
  };
};

const LISTES: readonly {
  nom: string;
  v: string;
  unite: string;
  valeurs: readonly number[];
  seuils: readonly number[];
  op: '>' | '<';
  fait: string;
}[] = [
  {
    nom: 'températures',
    v: 'total',
    unite: '°C',
    valeurs: [12, 31, 8, 27, 19, 35, 22],
    seuils: [15, 20, 25],
    op: '>',
    fait: 'les valeurs supérieures au seuil',
  },
  {
    nom: 'tailles de fichiers',
    v: 'total',
    unite: 'Mo',
    valeurs: [4, 18, 52, 9, 33, 70, 21],
    seuils: [10, 20, 30],
    op: '>',
    fait: 'les valeurs supérieures au seuil',
  },
  {
    nom: 'niveaux de batterie',
    v: 'total',
    unite: '%',
    valeurs: [90, 15, 60, 8, 45, 25, 80],
    seuils: [20, 30, 50],
    op: '<',
    fait: 'les valeurs inférieures au seuil',
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const c = rng.pick(LISTES);
    const s = rng.pick(c.seuils);
    const liste = rng.shuffle(c.valeurs.filter((x) => x !== s)).slice(0, 5);
    const ok = (x: number) => (c.op === '>' ? x > s : x < s);
    const gardees = liste.filter(ok);
    if (gardees.length < 2 || gardees.length > 4) continue;
    const somme = gardees.reduce((a, x) => a + x, 0);
    const compte = gardees.length;
    const demande = rng.int(0, 1) === 0 ? 'total' : 'nombre';
    const juste = demande === 'total' ? somme : compte;
    return {
      prompt: `Lis ce programme, puis écris la valeur de « ${demande} » à la fin.`,
      figure: {
        kind: 'document',
        title: 'Programme',
        lines: [
          'total ← 0',
          'nombre ← 0',
          `pour chaque mesure de la liste [${liste.join(', ')}] (en ${c.unite}) :`,
          `    si mesure ${c.op} ${s} :`,
          '        total ← total + mesure',
          '        nombre ← nombre + 1',
        ],
      },
      answer: num(juste),
      traps: traps(r(juste), [
        demande === 'total'
          ? [
              liste.reduce((a, x) => a + x, 0),
              'Tu as additionné toutes les mesures : seules celles qui vérifient la condition comptent.',
            ]
          : [liste.length, 'Tu as compté toutes les mesures : la condition filtre celles qui comptent.'],
        demande === 'total'
          ? [
              liste.filter((x) => !ok(x)).reduce((a, x) => a + x, 0),
              'Tu as pris les mesures qui ne vérifient pas la condition : relis le sens du test.',
            ]
          : [
              liste.length - compte,
              'Tu as compté les mesures qui ne vérifient pas la condition : relis le sens du test.',
            ],
        [demande === 'total' ? compte : somme, 'Tu as répondu à l’autre variable : relis son nom dans la question.'],
      ]),
      hint: 'Passe les mesures une par une : pour chacune, teste la condition, puis mets à jour les deux variables seulement si elle est vraie.',
      steps: [
        `Relis la condition : mesure ${c.op} ${s}. Elle filtre ${c.fait}.`,
        'Parcours la liste dans l’ordre : garde les mesures qui rendent la condition vraie.',
        `${demande === 'total' ? 'Additionne les mesures gardées' : 'Compte les mesures gardées'} : **${juste}**.`,
      ],
      targetSeconds: 90,
    };
  }
};

export const boucles3e = notion(
  {
    id: 't3-boucles',
    title: 'Boucles',
    memo: [
      'Une **boucle** répète des instructions : « répéter 5 fois » fixe le nombre de tours à l’avance.',
      'Une **boucle conditionnelle** (« tant que ») répète tant que sa condition est vraie, puis s’arrête.',
      'Une boucle peut aussi parcourir une **liste**, mesure après mesure.',
    ],
    classe: '3e',
    attendu: 'instructions itératives',
    sources: ['maths-cycle4-2026', 'academie-boucle'],
    sens: [
      {
        type: 'usage',
        text: 'Une boucle évite de recopier vingt fois la même instruction, par exemple pour faire clignoter une DEL.',
        source: PROGRAMME,
        citation: 'instructions itératives',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
