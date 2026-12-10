import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { association } from './outils.ts';

// ——— Mesurer un déplacement : distance et durée (programme 2026, CM1 ; conversions et formes de mouvement au CM2) ———

const PROGRAMME = 'cycle3-st-2026';

const DISTANCE = 'un mètre';
const DUREE = 'un chronomètre';
const MASSE = 'une balance';
const THERMOMETRE = 'un thermomètre';

const BESOINS: readonly { scene: string; bon: typeof DISTANCE | typeof DUREE }[] = [
  { scene: 'Lou veut savoir quelle longueur sa petite voiture a parcourue.', bon: DISTANCE },
  { scene: 'Sam veut savoir quelle longueur sa bille a parcourue.', bon: DISTANCE },
  { scene: 'En sport, Nina mesure la distance entre le départ et l’arrivée.', bon: DISTANCE },
  { scene: 'La classe veut connaître la longueur du trajet d’un robot.', bon: DISTANCE },
  { scene: 'Lou veut savoir combien de temps roule sa petite voiture.', bon: DUREE },
  { scene: 'Sam veut savoir combien de temps sa bille met pour arriver.', bon: DUREE },
  { scene: 'En sport, Nina mesure le temps de sa course.', bon: DUREE },
  { scene: 'La classe veut connaître la durée du trajet d’un robot.', bon: DUREE },
];

const ROLE: Readonly<Record<string, string>> = {
  [DISTANCE]: 'un mètre mesure une longueur',
  [DUREE]: 'un chronomètre mesure un temps',
  [MASSE]: 'une balance mesure une masse',
  [THERMOMETRE]: 'un thermomètre mesure une température',
};

const niveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(BESOINS);
  const autre = c.bon === DISTANCE ? DUREE : DISTANCE;
  const { answer, traps: tr } = choice(
    rng,
    c.bon,
    [autre, rng.pick([MASSE, THERMOMETRE])].map((x) => ({
      label: x,
      why: `Pas encore : ${ROLE[x]}. Cherche ce qu’on veut savoir ici.`,
    })),
  );
  return {
    prompt: `${c.scene} Choisis le bon instrument.`,
    answer,
    traps: tr,
    hint: 'Demande-toi : veut-on une longueur ou un temps ?',
    steps: [
      'Cherche ce qu’on veut savoir : une longueur ou un temps.',
      `Retiens ceci : ${ROLE[c.bon]}.`,
      `Choisis l’instrument : **${c.bon}**.`,
    ],
    targetSeconds: 20,
  };
};

const MOBILES = [
  { nom: 'La bille', masse: 20 },
  { nom: 'Le robot', masse: 300 },
  { nom: 'La petite voiture', masse: 100 },
];

const CIBLES = [
  {
    cle: 'distance',
    demande: 'la distance parcourue',
    indice: 'Une distance parcourue est une longueur.',
    cherche: 'Cherche une longueur, par exemple en centimètres.',
  },
  {
    cle: 'duree',
    demande: 'la durée du déplacement',
    indice: 'Une durée dit pendant combien de temps l’objet roule.',
    cherche: 'Cherche un temps qui passe, du début à la fin.',
  },
  {
    cle: 'instant',
    demande: 'l’instant de départ',
    indice: 'Un instant dit à quelle heure une chose arrive.',
    cherche: 'Cherche une heure précise, au moment du départ.',
  },
] as const;

const niveau2 = (rng: Rng): QuestionDraft => {
  const m = rng.pick(MOBILES);
  const cible = rng.pick(CIBLES);
  const phrases = {
    distance: `${m.nom} parcourt ${rng.int(3, 9) * 10} cm.`,
    duree: `${m.nom} roule pendant ${rng.int(4, 20)} secondes.`,
    instant: `${m.nom} part à ${rng.int(9, 15)} h ${rng.pick([10, 15, 20, 25])}.`,
    masse: `${m.nom} pèse ${m.masse} grammes.`,
  };
  const pourquoi = {
    distance: 'Pas encore : cette phrase donne une longueur, donc une distance.',
    duree: 'Pas encore : cette phrase donne un temps qui passe, donc une durée.',
    instant: 'Pas encore : cette phrase donne une heure précise, donc un instant.',
    masse: 'Pas encore : cette phrase donne une masse, pas un déplacement.',
  };
  const bonne = phrases[cible.cle];
  const { answer, traps: tr } = choice(
    rng,
    bonne,
    (['distance', 'duree', 'instant', 'masse'] as const)
      .filter((k) => k !== cible.cle)
      .map((k) => ({ label: phrases[k], why: pourquoi[k] })),
  );
  return {
    prompt: `Choisis la phrase qui donne ${cible.demande}.`,
    answer,
    traps: tr,
    hint: cible.indice,
    steps: ['Lis les quatre phrases en entier.', cible.cherche, `Choisis cette phrase : **${bonne}**`],
    targetSeconds: 30,
  };
};

/** « 9 h 05 » */
const heure = (h: number, m: number) => `${h} h ${String(m).padStart(2, '0')}`;

const OBJETS = ['Un robot', 'Une petite voiture', 'Un train en bois', 'Une bille'] as const;

const niveau3 = (rng: Rng): QuestionDraft => {
  const objet = rng.pick(OBJETS);
  if (rng.int(0, 1) === 0) {
    const a = rng.int(2, 6) * 5;
    const d = rng.int(15, 60);
    const b = a + d;
    return {
      prompt: `${objet} part du trait ${a} cm et s’arrête au trait ${b} cm. Calcule la distance parcourue, en cm.`,
      answer: num(d, 'cm'),
      traps: traps(r(d), [
        [b, 'Pas encore : c’est le trait d’arrivée. Enlève le trait de départ.'],
        [b + a, 'Pas encore : n’ajoute pas. La distance se trouve avec une soustraction.'],
        [a, 'Pas encore : c’est le trait de départ. Cherche la longueur entre les deux traits.'],
      ]),
      hint: 'Cherche la longueur entre le départ et l’arrivée.',
      steps: [
        'Repère le trait de départ et le trait d’arrivée.',
        `Soustrais : ${b} − ${a}.`,
        `Écris la distance : **${d} cm**.`,
      ],
      targetSeconds: 30,
    };
  }
  const h = rng.int(9, 15);
  const a = rng.int(1, 4) * 5;
  const d = rng.int(11, 35);
  const b = a + d;
  return {
    prompt: `${objet} part à ${heure(h, a)} et s’arrête à ${heure(h, b)}. Calcule la durée, en minutes.`,
    answer: num(d, 'min'),
    traps: traps(r(d), [
      [b, 'Pas encore : c’est la minute d’arrivée. Enlève la minute de départ.'],
      [b + a, 'Pas encore : n’ajoute pas. La durée se trouve avec une soustraction.'],
      [a, 'Pas encore : c’est la minute de départ. Cherche le temps écoulé ensuite.'],
    ]),
    hint: 'Compte le temps entre le départ et l’arrivée.',
    steps: [
      'Repère la minute de départ et la minute d’arrivée.',
      `Soustrais : ${b} − ${a}.`,
      `Écris la durée : **${d} min**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const durees = rng.shuffle(Array.from({ length: 20 }, (_, i) => i + 8)).slice(0, 5);
    const paires = durees.map((d, i) => {
      const h = 9 + i;
      const a = rng.int(1, 5) * 5;
      return [`de ${heure(h, a)} à ${heure(h, a + d)}`, `${d} min`] as const;
    });
    return {
      prompt: `Associe chaque trajet à sa durée : ${paires.map((p) => p[0]).join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Pour chaque trajet, compare la minute de départ et celle d’arrivée.',
      steps: [
        'Prends un trajet et repère ses deux instants.',
        'Soustrais la minute de départ à la minute d’arrivée.',
        'Relie chaque trajet à **sa** durée.',
      ],
      targetSeconds: 70,
    };
  }
  const objet = rng.pick(OBJETS);
  if (t === 1) {
    const a = rng.int(2, 4) * 5;
    const loin = a + rng.int(8, 12) * 5;
    const fin = a + rng.int(2, 6) * 5;
    const aller = loin - a;
    const retour = loin - fin;
    const total = aller + retour;
    return {
      prompt: `${objet} part du trait ${a} cm, va jusqu’au trait ${loin} cm, puis revient au trait ${fin} cm. Calcule toute la distance parcourue, en cm.`,
      answer: num(total, 'cm'),
      traps: traps(r(total), [
        [fin - a, 'Pas encore : l’objet a aussi fait demi-tour. Compte l’aller et le retour.'],
        [aller, 'Pas encore : c’est seulement l’aller. Ajoute le retour.'],
        [aller - retour, 'Pas encore : le retour s’ajoute à l’aller, il ne s’enlève pas.'],
      ]),
      hint: 'Suis tout le chemin : l’aller, puis le retour.',
      steps: [
        `Calcule l’aller : ${loin} − ${a} = ${aller} cm.`,
        `Calcule le retour : ${loin} − ${fin} = ${retour} cm.`,
        `Ajoute les deux longueurs : **${total} cm**.`,
      ],
      targetSeconds: 60,
    };
  }
  const h = rng.int(9, 15);
  const depart = rng.int(11, 25);
  const d = rng.int(8, 30);
  const arrivee = depart + d;
  return {
    prompt: `${objet} roule pendant ${d} minutes et s’arrête à ${heure(h, arrivee)}. Il était ${h} h et combien de minutes au départ ?`,
    answer: num(depart, 'min'),
    traps: traps(r(depart), [
      [arrivee + d, 'Pas encore : le départ est avant l’arrivée. Enlève la durée.'],
      [arrivee, 'Pas encore : c’est la minute d’arrivée. Remonte le temps.'],
      [d, 'Pas encore : c’est la durée. Cherche l’instant du départ.'],
    ]),
    hint: 'Le départ arrive avant la fin : remonte le temps.',
    steps: [
      `Repère la fin, ${heure(h, arrivee)}, et la durée, ${d} minutes.`,
      `Soustrais pour remonter le temps : ${arrivee} − ${d}.`,
      `Écris la minute de départ : **${depart} min**.`,
    ],
    targetSeconds: 50,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  // Deux trajets de distances et de durées différentes ; l'un ou l'autre peut être le plus grand.
  const petiteD = rng.int(20, 40);
  const ecartD = rng.int(6, 30);
  const petiteT = rng.int(8, 16);
  const ecartT = rng.int(3, 12);
  const distances = rng.shuffle([petiteD, petiteD + ecartD]);
  const durees = rng.shuffle([petiteT, petiteT + ecartT]);
  const h = rng.int(9, 15);
  const trajets = ['rouge', 'bleue'].map((couleur, i) => ({
    couleur,
    a: rng.int(2, 6) * 5,
    m: rng.int(1, 4) * 5,
    d: distances[i] ?? petiteD,
    t: durees[i] ?? petiteT,
  }));
  const figure = {
    kind: 'document' as const,
    title: 'La course des petites voitures',
    lines: trajets.flatMap((v) => [
      `La voiture ${v.couleur} part du trait ${v.a} cm et s’arrête au trait ${v.a + v.d} cm.`,
      `Elle part à ${heure(h, v.m)} et s’arrête à ${heure(h, v.m + v.t)}.`,
    ]),
  };
  const distance = rng.int(0, 1) === 0;
  const [x, y] = distance ? distances : durees;
  const grand = Math.max(x ?? 0, y ?? 0);
  const petit = Math.min(x ?? 0, y ?? 0);
  const ecart = grand - petit;
  const unite = distance ? 'cm' : 'min';
  const quoi = distance ? 'les deux distances parcourues' : 'les deux durées';
  return {
    prompt: `Lis le texte. Calcule la différence entre ${quoi}, en ${distance ? 'cm' : 'minutes'}.`,
    figure,
    answer: num(ecart, unite),
    traps: traps(r(ecart), [
      [grand, 'Pas encore : c’est le résultat d’une seule voiture. Compare les deux.'],
      [petit, 'Pas encore : c’est le résultat d’une seule voiture. Compare les deux.'],
      [grand + petit, 'Pas encore : une différence se trouve avec une soustraction.'],
    ]),
    hint: 'Calcule d’abord pour chaque voiture. Compare ensuite les deux résultats.',
    steps: [
      distance
        ? 'Repère les traits de départ et d’arrivée de chaque voiture.'
        : 'Repère les heures de départ et d’arrivée de chaque voiture.',
      `Soustrais pour chaque voiture : tu trouves ${x} ${unite} et ${y} ${unite}.`,
      `Soustrais les deux résultats : ${grand} − ${petit}.`,
      `Écris la différence : **${ecart} ${unite}**.`,
    ],
    targetSeconds: 75,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const mouvement: Skill = {
  id: 'pcm1-mouvement',
  title: 'Mesurer un déplacement',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Pour une **distance**, repère le départ et l’arrivée, puis mesure avec un mètre.',
      'La **durée** est le temps entre deux **instants** : utilise un chronomètre.',
      'Soustrais : du trait 20 cm au trait 65 cm, il y a 45 cm.',
    ],
    source:
      'Programme de sciences et technologie du cycle 3 (BO n° 24 du 11 juin 2026), CM1, « Différents types de mouvement » : « Mesurer une distance lors du déplacement d’un objet. » ; « Mesurer une durée, comme intervalle entre deux instants, lors du déplacement d’un objet. ».',
    sources: [PROGRAMME],
  },
  sens: [
    {
      type: 'usage',
      text: 'Avec un robot qui roule, on mesure la distance parcourue lors de son déplacement.',
      source: PROGRAMME,
      citation:
        'En lien avec l’enseignement des mathématiques sont proposées des activités de mesure de distances, de durées (la durée est définie comme l’intervalle entre deux instants), et de vitesse. Les robots motorisés programmables peuvent constituer un support pertinent pour la réalisation de ces activités.',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
