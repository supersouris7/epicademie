import { choice, num, traps } from '../../build.ts';
import { r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Heures et durées » au CM1, 5 niveaux (lot ma-cm1-n05). Programme du cycle 3 (17 avril 2025) :
 * comparer et mesurer des durées écoulées entre deux instants (heure et minute), résoudre des problèmes à une
 * ou deux étapes impliquant des durées ; une demi-heure, c'est 30 minutes, un quart d'heure 15 minutes.
 * Les secondes sont au programme du CM2 : elles ne figurent pas ici.
 */

const deux = (m: number) => String(m).padStart(2, '0');
/** Heure du jour (« 9 h 05 ») à partir d'un nombre de minutes depuis minuit. */
export const heure = (min: number) => `${Math.floor(min / 60)} h ${deux(min % 60)}`;
/** Durée (« 1 h 35 » ou « 45 min »). */
const duree = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${deux(min % 60)}`);
const aCoup5 = (rng: Rng, a: number, b: number) => rng.int(a / 5, b / 5) * 5;

/** Toutes les écritures acceptées d'une heure ou d'une durée « h h mm ». */
export function formes(min: number): string[] {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const mm = deux(m);
  const liste = [
    `${h} h ${mm}`,
    `${h}h${mm}`,
    `${h} h${mm}`,
    `${h}h ${mm}`,
    `${h}:${mm}`,
    `${h} h ${mm} min`,
    `${h} h ${m}`,
    `${h}h${m}`,
    `${h} h ${m} min`,
  ];
  if (m === 0) liste.splice(1, 0, `${h} h`, `${h}h`, `${h} heures`);
  return [...new Set(liste)];
}

const positifs = (correct: Rational, list: readonly (readonly [Rational | number, string])[]) =>
  traps(
    correct,
    list.filter(([v]) => (typeof v === 'number' ? v : v.n) > 0),
  );

// ——— Heures, minutes ———

interface Fraction {
  readonly p: string;
  readonly a: number;
  readonly faux: readonly (readonly [number, string])[];
}
const FRACTIONS: readonly Fraction[] = [
  {
    p: 'une demi-heure',
    a: 30,
    faux: [
      [50, '1 h = 60 min, pas 100 min : la moitié de 60 est 30.'],
      [15, '15 min, c’est un quart d’heure. Une demi-heure est plus longue.'],
    ],
  },
  {
    p: 'un quart d’heure',
    a: 15,
    faux: [
      [25, '1 h = 60 min, pas 100 min : le quart de 60 est 15.'],
      [30, '30 min, c’est une demi-heure. Un quart d’heure est plus court.'],
    ],
  },
  {
    p: 'trois quarts d’heure',
    a: 45,
    faux: [
      [75, 'Un quart d’heure fait 15 min : 3 × 15 = 45, pas 75.'],
      [30, '30 min, c’est une demi-heure. Il faut trois quarts.'],
    ],
  },
  {
    p: 'une heure',
    a: 60,
    faux: [
      [100, '1 h = 60 min : ce n’est pas 100.'],
      [30, '30 min, c’est une demi-heure seulement.'],
    ],
  },
  {
    p: '2 heures',
    a: 120,
    faux: [
      [200, '1 h = 60 min, pas 100 min.'],
      [60, '60 min, c’est une seule heure.'],
    ],
  },
  {
    p: '3 heures',
    a: 180,
    faux: [
      [300, '1 h = 60 min, pas 100 min.'],
      [120, '120 min, ce sont 2 heures.'],
    ],
  },
  {
    p: 'une heure et demie',
    a: 90,
    faux: [
      [150, 'Une demi-heure = 30 min, pas 50 min.'],
      [120, '120 min, ce sont 2 heures.'],
    ],
  },
  {
    p: '4 heures',
    a: 240,
    faux: [
      [400, '1 h = 60 min, pas 100 min.'],
      [180, '180 min, ce sont 3 heures.'],
    ],
  },
];

/** Le calcul qui mène au nombre de minutes, pour que l'enfant le refasse seul. */
const CALCUL_N1: Readonly<Record<string, string>> = {
  'une demi-heure': '60 ÷ 2 = 30',
  'un quart d’heure': '60 ÷ 4 = 15',
  'trois quarts d’heure': '3 × 15 = 45',
  'une heure': '1 × 60 = 60',
  '2 heures': '2 × 60 = 120',
  '3 heures': '3 × 60 = 180',
  'une heure et demie': '60 + 30 = 90',
  '4 heures': '4 × 60 = 240',
};

const dureesN1 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(FRACTIONS);
  return {
    prompt: `Choisis le nombre de minutes dans ${q.p}.`,
    ...choice(
      rng,
      `${q.a} min`,
      q.faux.map(([v, why]) => ({ label: `${v} min`, why })),
    ),
    hint: 'Souviens-toi : 1 heure = 60 minutes.',
    steps: [
      'Rappelle-toi la règle : 1 heure = 60 minutes.',
      'Imagine une horloge : le grand tour fait 60 minutes.',
      `Calcule pour ${q.p} : ${CALCUL_N1[q.p] ?? `${q.a}`}, donc **${q.a} min**.`,
    ],
    targetSeconds: 15,
  };
};

const dureesN2 = (rng: Rng): QuestionDraft => {
  const h = rng.int(2, 4);
  const m = rng.pick([10, 15, 20, 30, 40, 45]);
  const res = 60 * h + m;
  const faux: [number, string][] = [
    [100 * h + m, '1 h = 60 min, pas 100 min.'],
    [60 * h, `Tu as oublié les ${m} minutes en plus.`],
    [60 + m, `Il y a ${h} heures, pas une seule.`],
  ];
  return {
    prompt: `Choisis le nombre de minutes dans ${h} h ${m} min.`,
    ...choice(
      rng,
      `${res} min`,
      faux.map(([v, why]) => ({ label: `${v} min`, why })),
    ),
    hint: 'Transforme les heures en minutes, puis ajoute les minutes.',
    steps: [
      `Convertis les heures : ${h} h = ${h} × 60 = ${60 * h} min.`,
      `Regarde les minutes en plus : ${m} min.`,
      `Additionne : ${60 * h} + ${m} = **${res} min**.`,
    ],
    targetSeconds: 25,
  };
};

const dureesN3 = (rng: Rng): QuestionDraft => {
  const h = rng.int(2, 6);
  const m = aCoup5(rng, 5, 55);
  const res = 60 * h + m;
  return {
    prompt: `Écris en minutes : ${h} h ${m} min.`,
    answer: num(res, 'min'),
    traps: positifs(r(res), [
      [100 * h + m, '1 h = 60 min, pas 100 min.'],
      [60 * h, `Tu as oublié les ${m} minutes en plus.`],
      [h + m, 'Il faut convertir les heures en minutes avant d’additionner.'],
    ]),
    hint: 'Transforme les heures en minutes, puis ajoute les minutes.',
    steps: [
      `Convertis les heures : ${h} × 60 = ${60 * h} min.`,
      `Regarde les minutes en plus : ${m} min.`,
      `Additionne : ${60 * h} + ${m} = **${res} min**.`,
    ],
    targetSeconds: 30,
  };
};

const dureesN4 = (rng: Rng): QuestionDraft => {
  const h = rng.int(1, 5);
  const m = rng.pick([0, 5, 10, 15, 25, 35, 40, 50, 55]);
  const t = 60 * h + m;
  const ecrit = formes(t)[0] ?? '';
  return {
    prompt: `Écris ${t} minutes en heures et minutes (par exemple 4 h 20).`,
    answer: { kind: 'text', accepted: formes(t) },
    hint: 'Combien de paquets de 60 minutes peux-tu faire ?',
    steps: [
      `Compte les paquets de 60 min dans ${t} : il y en a ${h}.`,
      `Calcule ce qui reste : ${t} − ${60 * h} = ${m} min.`,
      `Écris la réponse : **${ecrit}**.`,
    ],
    targetSeconds: 40,
  };
};

const CONTEXTES_FILM = ['Un film', 'Un match de handball', 'Un spectacle de cirque', 'Un atelier de peinture'];
const dureesN5 = (rng: Rng): QuestionDraft => {
  const debut = 60 * rng.int(9, 17) + rng.pick([10, 15, 20, 25, 35, 40, 45, 50]);
  const dur = aCoup5(rng, 60, 150);
  const fin = debut + dur;
  const aPleine = 60 - (debut % 60);
  const reste = dur - aPleine;
  const sujet = rng.pick(CONTEXTES_FILM);
  const naif = Math.floor(fin / 60) * 100 + (fin % 60) - (Math.floor(debut / 60) * 100 + (debut % 60));
  return {
    prompt: `${sujet} commence à ${heure(debut)} et finit à ${heure(fin)}. Combien de minutes dure-t-il ?`,
    answer: num(dur, 'min'),
    traps: positifs(r(dur), [
      [naif, 'Tu as soustrait comme avec des nombres ordinaires. Une heure, c’est 60 min : passe par l’heure ronde.'],
      [
        (Math.floor(fin / 60) - Math.floor(debut / 60)) * 60,
        'Tu as compté les heures seulement : il reste des minutes.',
      ],
      [dur + 60, 'Tu as compté une heure de trop : avance jusqu’à l’heure ronde, puis jusqu’à la fin.'],
    ]),
    hint: 'Avance d’abord jusqu’à l’heure ronde suivante.',
    steps: [
      `Avance de ${heure(debut)} jusqu’à ${Math.floor(debut / 60) + 1} h 00 : ${aPleine} min.`,
      `Avance de ${Math.floor(debut / 60) + 1} h 00 jusqu’à ${heure(fin)} : ${reste} min.`,
      `Additionne : ${aPleine} + ${reste} = **${dur} min**.`,
    ],
    targetSeconds: 50,
  };
};

// ——— Calculer une heure d'arrivée ———

const SITUATIONS_N1 = [
  { de: 'Le bus part', verbe: 'Le trajet dure', fin: 'Choisis l’heure d’arrivée.' },
  { de: 'Le film commence', verbe: 'Il dure', fin: 'Choisis l’heure de la fin.' },
  { de: 'Le cours de natation commence', verbe: 'Il dure', fin: 'Choisis l’heure de la fin.' },
  { de: 'Le train part', verbe: 'Le voyage dure', fin: 'Choisis l’heure d’arrivée.' },
  { de: 'Le gâteau entre au four', verbe: 'Il cuit', fin: 'Choisis l’heure de sortie du four.' },
];

const horaireN1 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SITUATIONS_N1);
  const h = rng.int(7, 17);
  const d = rng.pick([15, 30, 45]);
  const bon = `${h} h ${d}`;
  return {
    prompt: `${s.de} à ${h} h. ${s.verbe} ${d} min. ${s.fin}`,
    ...choice(rng, bon, [
      { label: `${h - 1} h ${60 - d}`, why: 'On avance dans le temps : on ajoute la durée, on ne la retire pas.' },
      { label: `${h + 1} h ${deux(d)}`, why: `${d} minutes, ce n’est pas une heure de plus : l’heure ne change pas.` },
    ]),
    hint: `Pars de ${h} h et avance de ${d} minutes.`,
    steps: [
      `Regarde l’heure de départ : ${h} h.`,
      `Avance de ${d} min : les heures ne changent pas, car ${d} est plus petit que 60.`,
      `Écris la réponse : **${bon}**.`,
    ],
    targetSeconds: 20,
  };
};

const horaireN2 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SITUATIONS_N1);
  const h = rng.int(7, 17);
  const m0 = rng.pick([20, 30, 35, 40, 45, 50]);
  const d = aCoup5(rng, 65 - m0 > 20 ? 65 - m0 : 20, 55);
  const somme = m0 + d;
  const bon = `${h + 1} h ${deux(somme - 60)}`;
  return {
    prompt: `${s.de} à ${h} h ${m0}. ${s.verbe} ${d} min. ${s.fin}`,
    ...choice(rng, bon, [
      { label: `${h} h ${somme}`, why: `${somme} minutes, c’est plus d’une heure : passe à l’heure suivante.` },
      {
        label: `${h + 1} h ${somme}`,
        why: `Tu as changé l’heure, mais il faut aussi enlever 60 aux minutes : ${somme} − 60.`,
      },
      { label: `${h} h ${deux(somme - 60)}`, why: 'Tu as oublié de passer à l’heure suivante.' },
    ]),
    hint: `Additionne les minutes : ${m0} + ${d}. Dépasses-tu 60 ?`,
    steps: [
      `Additionne les minutes : ${m0} + ${d} = ${somme}.`,
      `Convertis : ${somme} min = 1 h ${deux(somme - 60)}, donc une heure de plus.`,
      `Écris la réponse : ${h} h + 1 h = ${h + 1} h, donc **${bon}**.`,
    ],
    targetSeconds: 30,
  };
};

const horaireN3 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SITUATIONS_N1);
  const debut = 60 * rng.int(7, 17) + aCoup5(rng, 5, 55);
  const d = aCoup5(rng, 10, 55);
  const fin = debut + d;
  const f = formes(fin);
  const m = debut % 60;
  const passe = m + d >= 60;
  return {
    prompt: `${s.de} à ${heure(debut)}. ${s.verbe} ${d} min. À quelle heure est-ce fini ? (écris par exemple 6 h 07)`,
    answer: { kind: 'text', accepted: f },
    hint: passe
      ? 'Avance jusqu’à l’heure ronde, puis ajoute ce qui reste.'
      : 'Additionne les minutes à celles du départ.',
    steps: passe
      ? [
          `Avance de ${heure(debut)} jusqu’à l’heure ronde suivante : ${60 - m} min.`,
          `Calcule ce qui reste : ${d} − ${60 - m} = ${d - (60 - m)} min.`,
          `Écris la réponse : **${f[0]}**.`,
        ]
      : [
          `Regarde les minutes du départ : ${m} min.`,
          `Additionne : ${m} + ${d} = ${m + d} min. C’est moins de 60 : l’heure ne change pas.`,
          `Écris la réponse : **${f[0]}**.`,
        ],
    targetSeconds: 35,
  };
};

const horaireN4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const debut = 60 * rng.int(7, 15) + aCoup5(rng, 5, 55);
    const dh = rng.int(1, 3);
    const dm = aCoup5(rng, 5, 55);
    const fin = debut + 60 * dh + dm;
    const f = formes(fin);
    return {
      prompt: `Un train part à ${heure(debut)}. Le voyage dure ${dh} h ${dm} min. À quelle heure arrive-t-il ? (écris par exemple 6 h 07)`,
      answer: { kind: 'text', accepted: f },
      hint: 'Ajoute d’abord les heures, puis les minutes.',
      steps: [
        `Ajoute les heures : ${heure(debut)} + ${dh} h = ${heure(debut + 60 * dh)}.`,
        `Ajoute les minutes : ${heure(debut + 60 * dh)} + ${dm} min.`,
        `Écris la réponse : **${f[0]}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const m = aCoup5(rng, 5, 50);
  const h = rng.int(9, 18);
  const d = aCoup5(rng, m + 5, 55);
  const arrivee = 60 * h + m;
  const depart = arrivee - d;
  const f = formes(depart);
  return {
    prompt: `Le bus arrive à ${heure(arrivee)}. Le trajet dure ${d} min. À quelle heure est-il parti ? (écris par exemple 6 h 07)`,
    answer: { kind: 'text', accepted: f },
    hint: 'Pour trouver le départ, recule dans le temps depuis l’arrivée.',
    steps: [
      `Recule de ${m} min : tu arrives à ${h} h 00.`,
      `Calcule ce qui reste à reculer : ${d} − ${m} = ${d - m} min.`,
      `Recule de ${d - m} min depuis ${h} h 00 : **${f[0]}**.`,
    ],
    targetSeconds: 50,
  };
};

const horaireN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const debut = 60 * rng.int(8, 16) + aCoup5(rng, 5, 55);
  const modele = rng.int(0, 2);
  let texte: string;
  let parts: number[];
  if (modele === 0) {
    const dh = rng.int(1, 2);
    const dm = aCoup5(rng, 10, 50);
    const marche = rng.pick([10, 15, 20]);
    texte = `Le train de ${nom} part à ${heure(debut)}. Le voyage dure ${dh} h ${dm} min. Ensuite, ${nom} marche ${marche} min. À quelle heure arrive-t-il ?`;
    parts = [60 * dh + dm, marche];
  } else if (modele === 1) {
    const mt = rng.pick([20, 25, 30, 45]);
    const pause = rng.pick([10, 15, 20]);
    texte = `Un match commence à ${heure(debut)}. Il a 2 mi-temps de ${mt} min et une pause de ${pause} min. À quelle heure finit-il ?`;
    parts = [mt, mt, pause];
  } else {
    const cuisson = rng.pick([35, 40, 45, 50]);
    const repos = rng.pick([15, 20, 30]);
    texte = `${nom} met un gâteau au four à ${heure(debut)}. Il cuit ${cuisson} min, puis repose ${repos} min. À quelle heure peut-on le manger ?`;
    parts = [cuisson, repos];
  }
  const total = parts.reduce((a, b) => a + b, 0);
  const f = formes(debut + total);
  return {
    prompt: `${texte} (écris par exemple 6 h 07)`,
    answer: { kind: 'text', accepted: f },
    hint: 'Additionne d’abord toutes les durées, puis ajoute-les à l’heure de départ.',
    steps: [
      `Additionne les durées : ${parts.join(' + ')} = ${total} min.`,
      `Convertis : ${total} min = ${duree(total)}.`,
      `Ajoute à ${heure(debut)} : **${f[0]}**.`,
    ],
    targetSeconds: 70,
  };
};

/** Les deux notions du chapitre « Heures et durées », avec les identifiants d'origine. */
export function dureesCm1({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('durees'),
      'Heures, minutes',
      'Comparer et mesurer des durées écoulées entre deux instants affichés sur une horloge (instants et durées sont exprimés en heure et minute)',
      [
        'Retiens : 1 heure = 60 minutes.',
        'Une demi-heure = 30 min ; un quart d’heure = 15 min ; trois quarts d’heure = 45 min.',
        'Exemple : 2 h 15 min = 120 min + 15 min = 135 min.',
      ],
      parNiveau([dureesN1, dureesN2, dureesN3, dureesN4, dureesN5]),
      { mental: true },
    ),
    N(
      id('horaire'),
      'Calculer une heure d’arrivée',
      'Résoudre des problèmes à une ou deux étapes impliquant des durées',
      [
        'Heure d’arrivée = heure de départ + durée.',
        'Quand les minutes dépassent 60, on passe à l’heure suivante.',
        'Exemple : 9 h 45 + 30 min : 9 h 45 + 15 min = 10 h, puis + 15 min = 10 h 15.',
      ],
      parNiveau([horaireN1, horaireN2, horaireN3, horaireN4, horaireN5]),
    ),
  ];
}
