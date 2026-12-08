import { choice, num, traps } from '../../build.ts';
import { r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { formes, heure } from './dureesCm1.ts';
import { cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Heures et durées » au CM2, 5 niveaux (lot ma-cm2-n05). Programme du cycle 3 (17 avril 2025) : durées
 * écoulées entre deux instants exprimés en heure, minute et seconde ; problèmes à une ou plusieurs étapes.
 */

const positifs = (correct: Rational, list: readonly (readonly [Rational | number, string])[]) =>
  traps(
    correct,
    list.filter(([v]) => (typeof v === 'number' ? v : v.n) > 0),
  );

const qcm = (rng: Rng, bonne: string, list: readonly (readonly [string, string])[], n: number) => {
  const vus = new Set([bonne]);
  const faux = list.filter(([v]) => !vus.has(v) && vus.add(v)).slice(0, n);
  return choice(
    rng,
    bonne,
    faux.map(([label, why]) => ({ label, why })),
  );
};

const aCoup5 = (rng: Rng, a: number, b: number) => rng.int(a / 5, b / 5) * 5;
const deux = (x: number) => String(x).padStart(2, '0');

// ——— Heures, minutes, secondes ———

const COURTES = [
  { p: 'une demi-minute', a: 30, c: '60 ÷ 2' },
  { p: 'un quart de minute', a: 15, c: '60 ÷ 4' },
  { p: '1 minute', a: 60, c: '1 × 60' },
  { p: '2 minutes', a: 120, c: '2 × 60' },
  { p: '3 minutes', a: 180, c: '3 × 60' },
  { p: '4 minutes', a: 240, c: '4 × 60' },
  { p: '5 minutes', a: 300, c: '5 × 60' },
] as const;

const dureesN1 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(COURTES);
  return {
    prompt: `Choisis le nombre de secondes dans ${q.p}.`,
    ...qcm(
      rng,
      `${q.a} s`,
      [
        [`${(q.a * 100) / 60} s`, 'Une minute fait 60 secondes, pas 100.'],
        [`${q.a * 2} s`, 'C’est deux fois trop : repars de 1 min = 60 s.'],
      ],
      2,
    ),
    hint: 'Souviens-toi : 1 minute = 60 secondes.',
    steps: [
      'Rappelle-toi la règle : 1 minute = 60 secondes.',
      `Calcule pour ${q.p} : ${q.c}.`,
      `Choisis la réponse : **${q.a} s**.`,
    ],
    targetSeconds: 15,
  };
};

const dureesN2 = (rng: Rng): QuestionDraft => {
  const m = rng.int(2, 6);
  const s = aCoup5(rng, 5, 55);
  const res = 60 * m + s;
  return {
    prompt: `Choisis le nombre de secondes dans ${m} min ${s} s.`,
    ...qcm(
      rng,
      `${res} s`,
      [
        [`${100 * m + s} s`, 'Une minute fait 60 secondes, pas 100.'],
        [`${60 * m} s`, `Tu as oublié les ${s} secondes en plus.`],
        [`${60 + s} s`, `Il y a ${m} minutes, pas une seule.`],
      ],
      3,
    ),
    hint: 'Change les minutes en secondes, puis ajoute le reste.',
    steps: [
      `Convertis les minutes : ${m} × 60 = ${60 * m} s.`,
      `Ajoute les ${s} secondes en plus.`,
      `Choisis la réponse : **${res} s**.`,
    ],
    targetSeconds: 30,
  };
};

const dureesN3 = (rng: Rng): QuestionDraft => {
  const heures = rng.int(0, 1) === 0;
  const grand = heures ? rng.int(2, 5) : rng.int(7, 15);
  const petit = rng.int(1, 59);
  const [g, p] = heures ? ['h', 'min'] : ['min', 's'];
  const res = 60 * grand + petit;
  return {
    prompt: `Écris en ${heures ? 'minutes' : 'secondes'} : ${grand} ${g} ${petit} ${p}.`,
    answer: num(res, p),
    traps: positifs(r(res), [
      [100 * grand + petit, `1 ${g} = 60 ${p}, pas 100.`],
      [60 * grand, `Tu as oublié les ${petit} ${p} en plus.`],
    ]),
    hint: `Rappelle-toi combien de ${p} contient 1 ${g}.`,
    steps: [
      `Convertis : ${grand} × 60 = ${60 * grand} ${p}.`,
      `Ajoute les ${petit} ${p} en plus.`,
      `Écris la réponse : **${res} ${p}**.`,
    ],
    targetSeconds: 35,
  };
};

const dureesN4 = (rng: Rng): QuestionDraft => {
  const heures = rng.int(0, 1) === 0;
  const grand = rng.int(2, heures ? 5 : 8);
  const petit = rng.int(1, 59);
  const total = 60 * grand + petit;
  const [g, p] = heures ? ['h', 'min'] : ['min', 's'];
  return {
    prompt: `Complète pour convertir ${total} ${p}, avec moins de 60 ${p} à la fin.`,
    answer: {
      kind: 'cloze',
      parts: [`${total} ${p} = `, ` ${g} `, ` ${p}`],
      blanks: [
        { mode: 'text', accepted: [String(grand)] },
        { mode: 'text', accepted: petit < 10 ? [String(petit), deux(petit)] : [String(petit)] },
      ],
    },
    hint: 'Combien de paquets de 60 peux-tu faire ?',
    steps: [
      `Compte les paquets de 60 dans ${total} : il y en a ${grand}.`,
      `Calcule le reste : ${total} − ${60 * grand} = ${petit}.`,
      `Écris la réponse : **${grand} ${g} ${petit} ${p}**.`,
    ],
    targetSeconds: 50,
  };
};

const CHRONOS = ['Une course', 'Une lecture à voix haute', 'Une expérience', 'Un relais', 'Une chanson', 'Un défi'];
const instant = (t: number) => `${Math.floor(t / 3600)} h ${deux(Math.floor((t % 3600) / 60))} min ${deux(t % 60)} s`;

const dureesN5 = (rng: Rng): QuestionDraft => {
  const sujet = rng.pick(CHRONOS);
  const debut = 3600 * rng.int(9, 16) + 60 * rng.int(1, 50) + rng.int(31, 59);
  const minutes = rng.int(1, 6);
  const fin = debut - (debut % 60) + 60 * (minutes + 1) + rng.int(1, 29);
  const dur = fin - debut;
  const jusque = 60 - (debut % 60);
  const naif = (Math.floor((fin % 3600) / 60) - Math.floor((debut % 3600) / 60)) * 100 + (fin % 60) - (debut % 60);
  return {
    prompt: `${sujet} commence à ${instant(debut)} et finit à ${instant(fin)}. Combien de secondes cela dure-t-il ?`,
    answer: num(dur, 's'),
    traps: positifs(r(dur), [
      [naif, 'Une minute vaut 60 s, pas 100 : passe par la minute ronde.'],
      [dur + 60, 'Tu as compté une minute de trop.'],
    ]),
    hint: 'Avance d’abord jusqu’à la minute ronde suivante.',
    steps: [
      `Pars de ${instant(debut)} et avance jusqu’à la minute ronde suivante : ${jusque} s.`,
      `Compte ensuite jusqu’à ${instant(fin)} : ${Math.floor((dur - jusque) / 60)} min ${(dur - jusque) % 60} s.`,
      `Convertis en secondes et additionne : ${jusque} + ${dur - jusque} = **${dur} s**.`,
    ],
    targetSeconds: 80,
  };
};

// ——— Calculer une heure d'arrivée ———

const SITUATIONS = [
  { de: 'Le bus part', verbe: 'Le trajet dure' },
  { de: 'Le film commence', verbe: 'Il dure' },
  { de: 'La randonnée commence', verbe: 'Elle dure' },
  { de: 'Le train part', verbe: 'Le voyage dure' },
  { de: 'Le spectacle commence', verbe: 'Il dure' },
  { de: 'L’atelier commence', verbe: 'Il dure' },
] as const;
const EXEMPLE = '(écris par exemple 6 h 07)';
const h = (t: number) => formes(t)[0] ?? '';

const horaireN1 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SITUATIONS);
  const heures = rng.int(7, 17);
  const m = rng.pick([35, 40, 45, 50]);
  const d = rng.pick([30, 35, 40]);
  const debut = 60 * heures + m;
  const reste = m + d - 60;
  return {
    prompt: `${s.de} à ${heure(debut)}. ${s.verbe} ${d} min. Choisis l’heure de fin.`,
    ...qcm(
      rng,
      heure(debut + d),
      [
        [`${heures} h ${m + d}`, 'Au-delà de 60 minutes, on passe à l’heure suivante.'],
        [heure(debut + d - 60), 'Tu as oublié d’ajouter une heure.'],
      ],
      2,
    ),
    hint: 'Avance d’abord jusqu’à l’heure ronde.',
    steps: [
      `Avance jusqu’à ${heures + 1} h 00 : ${60 - m} min.`,
      `Calcule ce qui reste : ${d} − ${60 - m} = ${reste} min.`,
      `Choisis la réponse : **${heure(debut + d)}**.`,
    ],
    targetSeconds: 30,
  };
};

const horaireN2 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SITUATIONS);
  const debut = 60 * rng.int(7, 15) + rng.pick([35, 40, 45, 50]);
  const dh = rng.int(1, 3);
  const dm = rng.pick([35, 40, 45, 50]);
  const fin = debut + 60 * dh + dm;
  return {
    prompt: `${s.de} à ${heure(debut)}. ${s.verbe} ${dh} h ${dm} min. Choisis l’heure de fin.`,
    ...qcm(
      rng,
      heure(fin),
      [
        [heure(fin - 60), 'Les minutes dépassent 60 : ajoute l’heure obtenue.'],
        [
          `${Math.floor(debut / 60) + dh} h ${(debut % 60) + dm}`,
          'Au-delà de 60 minutes, on passe à l’heure suivante.',
        ],
        [heure(debut + dm), 'Tu as oublié d’ajouter les heures.'],
        [heure(fin + 60), 'Tu as compté une heure de trop.'],
      ],
      3,
    ),
    hint: 'Ajoute les heures, puis les minutes.',
    steps: [
      `Ajoute les heures : tu arrives à ${heure(debut + 60 * dh)}.`,
      `Ajoute ensuite les ${dm} min, en passant l’heure ronde.`,
      `Choisis la réponse : **${heure(fin)}**.`,
    ],
    targetSeconds: 40,
  };
};

const horaireN3 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SITUATIONS);
  const debut = 60 * rng.int(7, 14) + aCoup5(rng, 5, 55);
  const dh = rng.int(1, 4);
  const dm = aCoup5(rng, 5, 55);
  const apres = debut + 60 * dh;
  const fin = apres + dm;
  return {
    prompt: `${s.de} à ${heure(debut)}. ${s.verbe} ${dh} h ${dm} min. À quelle heure est-ce fini ? ${EXEMPLE}`,
    answer: { kind: 'text', accepted: formes(fin) },
    hint: 'Ajoute d’abord les heures, puis les minutes.',
    steps: [
      `Ajoute les heures : tu arrives à ${heure(apres)}.`,
      `Ajoute les ${dm} min à ${heure(apres)}.`,
      `Écris la réponse : **${h(fin)}**.`,
    ],
    targetSeconds: 45,
  };
};

const ACTIVITES = ['Le trajet', 'Le film', 'La randonnée', 'Le voyage', 'Le spectacle', 'L’atelier'];

const horaireN4 = (rng: Rng): QuestionDraft => {
  const activite = rng.pick(ACTIVITES);
  const arrivee = 60 * rng.int(11, 19) + aCoup5(rng, 0, 30);
  const dh = rng.int(1, 3);
  const dm = aCoup5(rng, 35, 55);
  const avant = arrivee - 60 * dh;
  const depart = avant - dm;
  return {
    prompt: `${activite} dure ${dh} h ${dm} min et finit à ${heure(arrivee)}. Quelle était l’heure du début ? ${EXEMPLE}`,
    answer: { kind: 'text', accepted: formes(depart) },
    hint: 'Recule dans le temps à partir de la fin.',
    steps: [
      `Recule de ${dh} h : tu arrives à ${heure(avant)}.`,
      `Recule encore de ${dm} min.`,
      `Écris la réponse : **${h(depart)}**.`,
    ],
    targetSeconds: 60,
  };
};

const horaireN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const debut = 60 * rng.int(8, 14) + aCoup5(rng, 5, 55);
  const v = rng.int(0, 2);
  let texte: string;
  let parts: number[];
  if (v === 0) {
    const a = aCoup5(rng, 40, 95);
    const attente = aCoup5(rng, 10, 25);
    const b = aCoup5(rng, 20, 55);
    texte = `${nom} part à ${heure(debut)}. Le train roule ${a} min, l’attente dure ${attente} min, puis le car roule ${b} min. À quelle heure est l’arrivée ?`;
    parts = [a, attente, b];
  } else if (v === 1) {
    const marche = aCoup5(rng, 35, 80);
    const pause = aCoup5(rng, 10, 30);
    texte = `La randonnée de ${nom} commence à ${heure(debut)}. Il y a 2 fois ${marche} min de marche et une pause de ${pause} min. À quelle heure est la fin ?`;
    parts = [marche, marche, pause];
  } else {
    const pate = aCoup5(rng, 15, 30);
    const repos = aCoup5(rng, 45, 90);
    const cuisson = aCoup5(rng, 25, 45);
    texte = `${nom} commence un pain à ${heure(debut)}. La pâte demande ${pate} min, le repos ${repos} min, la cuisson ${cuisson} min. À quelle heure est-ce prêt ?`;
    parts = [pate, repos, cuisson];
  }
  const total = parts.reduce((a, b) => a + b, 0);
  return {
    prompt: `${texte} ${EXEMPLE}`,
    answer: { kind: 'text', accepted: formes(debut + total) },
    hint: 'Rassemble toutes les durées avant de les ajouter au départ.',
    steps: [
      `Additionne les durées : ${parts.join(' + ')} = ${total} min.`,
      `Convertis : ${total} min = ${Math.floor(total / 60)} h ${total % 60} min.`,
      `Ajoute à ${heure(debut)} : **${h(debut + total)}**.`,
    ],
    targetSeconds: 90,
  };
};

/** Les deux notions du chapitre « Heures et durées » du CM2, avec les identifiants d'origine. */
export function dureesCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('durees'),
      'Heures, minutes, secondes',
      'Comparer et mesurer des durées écoulées entre deux instants affichés sur une horloge (instants et durées sont exprimés en heure, minute et seconde)',
      ['1 h = 60 min et 1 min = 60 s.', 'On compte par paquets de 60, pas de 100.', 'Exemple : 2 min 10 s = 130 s.'],
      parNiveau([dureesN1, dureesN2, dureesN3, dureesN4, dureesN5]),
      { mental: true },
    ),
    N(
      id('horaire'),
      'Calculer une heure d’arrivée',
      'Résoudre des problèmes à une ou plusieurs étapes impliquant des durées',
      [
        'Heure d’arrivée = heure de départ + durée.',
        'Quand les minutes atteignent 60, passe à l’heure suivante.',
        'Exemple : 9 h 45 + 30 min = 10 h 15.',
      ],
      parNiveau([horaireN1, horaireN2, horaireN3, horaireN4, horaireN5]),
    ),
  ];
}
