import { num, traps } from '../build.ts';
import { fmt, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association, saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationSignaux3e, referencesSignaux3e } from './donnees-signaux-3e.ts';
import { ecrituresNombre } from './outils-energie.ts';
import { qcm, type Qcm } from './outils-gravitation.ts';
import { domaine, type Domaine } from './propagation-son.ts';

// ——— Ultrasons : fréquence, écho, sonar, échographie (3e) ———
// Les fréquences, durées et vitesses des exercices sont des données de l’énoncé.

const hz = (n: number) => `${fmt(r(n))} Hz`;

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis la définition d’un ultrason.',
    bon: 'Un son de fréquence trop élevée pour l’oreille humaine',
    faux: [
      ['Un son très fort', 'La force d’un son se mesure en décibels : un ultrason se définit par sa fréquence.'],
      [
        'Un son de fréquence trop faible pour être entendu',
        'C’est un infrason : l’ultrason est au-dessus de 20 000 Hz.',
      ],
    ],
    repere: 'un ultrason a une fréquence supérieure à environ 20 000 Hz.',
    demarche: 'Pense à la fréquence : elle est trop haute ou trop basse pour l’oreille.',
    hint: 'Le préfixe « ultra » veut dire « au-delà ».',
  },
  {
    question: 'Choisis l’appareil qui utilise des ultrasons pour repérer des objets sous l’eau.',
    bon: 'Le sonar',
    faux: [
      ['Le thermomètre', 'Un thermomètre mesure une température, pas la position d’un objet.'],
      ['La boussole', 'Une boussole indique le nord et n’émet aucun son.'],
    ],
    repere: 'le sonar émet des ultrasons et capte leur écho.',
    demarche: 'Cherche l’appareil qui émet un son et écoute son retour.',
    hint: 'Les bateaux l’utilisent pour détecter des obstacles sous l’eau.',
  },
  {
    question: 'Choisis la technique médicale qui explore un organe avec des ultrasons.',
    bon: 'L’échographie',
    faux: [
      ['La prise de température', 'Elle mesure la chaleur du corps, sans ultrasons.'],
      ['Le test de vue', 'Il examine la vision avec des lettres, sans ultrasons.'],
    ],
    repere: 'l’échographie envoie des ultrasons et enregistre ceux que l’organe renvoie.',
    demarche: 'Cherche la technique qui envoie des ultrasons dans le corps.',
    hint: 'Elle permet de voir un organe sans l’ouvrir.',
  },
  {
    question: 'Choisis l’affirmation juste.',
    bon: 'Des dauphins et des chauves-souris émettent des ultrasons.',
    faux: [
      [
        'Seuls les humains émettent des ultrasons.',
        'Des animaux comme les dauphins et les chauves-souris en émettent.',
      ],
      ['Les ultrasons sont des sons très graves.', 'Un ultrason est très aigu : sa fréquence est très élevée.'],
    ],
    repere: 'les dauphins et les chauves-souris émettent des ultrasons.',
    demarche: 'Pense aux animaux qui se repèrent grâce aux sons.',
    hint: 'Des mammifères marins et volants en émettent.',
  },
  {
    question: 'Choisis l’unité de la fréquence d’un ultrason.',
    bon: 'Le hertz (Hz)',
    faux: [
      ['Le décibel (dB)', 'Le décibel mesure l’intensité d’un son, pas sa fréquence.'],
      ['Le mètre par seconde (m/s)', 'Le mètre par seconde est une unité de vitesse.'],
    ],
    repere: 'la fréquence se mesure en hertz, de symbole Hz.',
    demarche: 'Cherche l’unité qui compte les vibrations par seconde.',
    hint: 'Cette unité porte le nom d’un physicien allemand.',
  },
];

const FREQUENCES1: Record<Domaine, readonly number[]> = {
  infrason: [3, 5, 8],
  'son audible': [300, 500, 1000, 4000],
  ultrason: [60_000, 90_000, 120_000, 150_000],
};

const niveau1Frequence = (rng: Rng): QuestionDraft => {
  const u = rng.pick(FREQUENCES1.ultrason);
  const a = rng.pick(FREQUENCES1['son audible']);
  const i = rng.pick(FREQUENCES1.infrason);
  return qcm(rng, {
    question: 'Choisis la fréquence d’un ultrason.',
    bon: hz(u),
    faux: [
      [hz(a), `${hz(a)} est audible : l’oreille capte environ de 20 Hz à 20 000 Hz.`],
      [hz(i), `${hz(i)} est un infrason : sa fréquence est trop faible pour être entendue.`],
    ],
    repere: 'un ultrason dépasse environ 20 000 Hz.',
    demarche: 'Compare chaque fréquence au repère de 20 000 Hz.',
    hint: 'Cherche la fréquence la plus élevée.',
  });
};

const niveau1 = (rng: Rng): QuestionDraft =>
  rng.int(0, 5) === 5 ? niveau1Frequence(rng) : qcm(rng, rng.pick(DECOUVRIR));

const niveau2Frequence = (rng: Rng): QuestionDraft => {
  const u = rng.pick([22_000, 23_000, 28_000, 30_000, 35_000]);
  const proches = rng.shuffle([15_000, 17_000, 19_000, 18_000]).slice(0, 2);
  const i = rng.pick([14, 16, 18]);
  return qcm(rng, {
    question: 'Choisis la fréquence qui est celle d’un ultrason.',
    bon: hz(u),
    faux: [
      ...proches.map((f): [string, string] => [
        hz(f),
        `${hz(f)} est encore audible : la limite est à environ 20 000 Hz.`,
      ]),
      [hz(i), `${hz(i)} est un infrason : sa fréquence est trop faible pour être entendue.`],
    ],
    repere: 'un ultrason dépasse environ 20 000 Hz.',
    demarche: 'Compare chaque fréquence à la limite de 20 000 Hz.',
    hint: 'Cherche la seule fréquence au-dessus de la limite des sons audibles.',
  });
};

interface Jeu {
  readonly prompt: string;
  readonly pairs: readonly (readonly [string, string])[];
  readonly hint: string;
  readonly steps: readonly string[];
}

const JEUX: readonly Jeu[] = [
  {
    prompt: 'Associe chaque mot à ce qui le décrit.',
    pairs: [
      ['Le sonar', 'repère des objets sous l’eau'],
      ['L’échographie', 'explore un organe'],
      ['L’écho', 'est un son renvoyé par un obstacle'],
    ],
    hint: 'Cherche le rôle de chaque mot : détecter, explorer ou renvoyer.',
    steps: [
      'Lis chaque description et repère le mot-clé.',
      'Rappelle-toi : le sonar et l’échographie utilisent des ultrasons et leur écho.',
      '**Associe chaque mot à sa description**.',
    ],
  },
  {
    prompt: 'Associe chaque terme à sa description.',
    pairs: [
      ['Un ultrason', 'a une fréquence au-dessus de 20 000 Hz'],
      ['Un infrason', 'a une fréquence en dessous de 20 Hz'],
      ['Un son audible', 'est capté par l’oreille humaine'],
    ],
    hint: 'Compare chaque description aux repères : environ 20 Hz et 20 000 Hz.',
    steps: [
      'Lis chaque description et repère le nombre de hertz.',
      'Rappelle-toi : l’oreille humaine capte environ de 20 Hz à 20 000 Hz.',
      '**Associe chaque terme à sa description**.',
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

const niveau2Ecolo = (rng: Rng): QuestionDraft =>
  qcm(rng, {
    question: 'Un sonar émet un ultrason et capte son écho. Choisis ce que l’écho permet de savoir.',
    bon: 'Qu’un obstacle est là, et à quelle distance',
    faux: [
      ['La couleur de l’obstacle', 'L’écho renseigne sur la position de l’obstacle, pas sur sa couleur.'],
      ['Le nom de l’obstacle', 'L’écho signale qu’un obstacle existe, sans dire ce que c’est.'],
      ['La température de l’eau', 'L’écho renseigne sur la position de l’obstacle, pas sur la température.'],
    ],
    repere: 'l’écho est le son renvoyé par un obstacle : son retard donne la distance.',
    demarche: 'Pense à ce qui renvoie le son : un obstacle, à une certaine distance.',
    hint: 'Plus l’écho tarde, plus l’obstacle est loin.',
  });

const niveau2 = (rng: Rng): QuestionDraft =>
  [niveau2Frequence, niveau2Association, niveau2Ecolo][rng.int(0, 2)]?.(rng) ?? niveau2Frequence(rng);

const MOTS: Record<Domaine, readonly string[]> = {
  infrason: ['infrason', 'infrasons', 'un infrason', 'des infrasons'],
  'son audible': ['audible', 'son audible', 'sons audibles', 'un son audible', 'des sons audibles'],
  ultrason: ['ultrason', 'ultrasons', 'un ultrason', 'des ultrasons', 'ultra-son', 'ultra-sons'],
};
const NOMS: Record<Domaine, string> = { infrason: 'infrason', 'son audible': 'son audible', ultrason: 'ultrason' };
const REFUS: Record<Domaine, (f: number) => string> = {
  infrason: (f) => `Un infrason est sous environ 20 Hz : ce n’est pas le cas de ${hz(f)}.`,
  'son audible': (f) => `Un son audible va d’environ 20 Hz à 20 000 Hz : ${hz(f)} s’y trouve.`,
  ultrason: (f) => `Un ultrason dépasse environ 20 000 Hz : ce n’est pas le cas de ${hz(f)}.`,
};

/** Niveau 3 : écrire le domaine d’une fréquence proche des repères. */
const niveau3Domaine = (rng: Rng): QuestionDraft => {
  const d = rng.pick<Domaine>(['infrason', 'son audible', 'ultrason']);
  const f = rng.pick(
    { infrason: [9, 12, 15, 18], 'son audible': [25, 40, 15_000, 18_000], ultrason: [22_000, 25_000, 30_000, 45_000] }[
      d
    ],
  );
  const { answer, traps: t } = saisie(
    MOTS[d],
    (['infrason', 'son audible', 'ultrason'] as const)
      .filter((x) => x !== d)
      .map((x): [string, string] => [NOMS[x], REFUS[x](f)]),
  );
  return {
    prompt: `Un appareil émet un son de ${hz(f)}. Écris s’il s’agit d’un infrason, d’un son audible ou d’un ultrason.`,
    answer,
    traps: t,
    hint: 'Compare la fréquence aux repères : environ 20 Hz et 20 000 Hz.',
    steps: [
      'Repère la fréquence de l’énoncé.',
      'Rappelle-toi : l’oreille humaine capte environ de 20 Hz à 20 000 Hz.',
      `Compare : ${hz(f)} correspond à **${NOMS[d]}**.`,
    ],
    targetSeconds: 40,
  };
};

const VITESSE_EAU = 1500;

/** Niveau 3 : distance parcourue par l’ultrason entre l’émission et le retour de l’écho. */
const niveau3Trajet = (rng: Rng): QuestionDraft => {
  const t = rng.pick([2, 3, 4, 5, 6, 8]);
  const d = VITESSE_EAU * t;
  return {
    prompt: `Un sonar émet un ultrason. L’écho revient ${t} s plus tard. Le son va à ${fmt(r(VITESSE_EAU))} m/s dans l’eau. Calcule la distance parcourue par le son, en m.`,
    answer: num(d, 'm'),
    traps: traps(r(d), [
      [VITESSE_EAU + t, 'On n’additionne pas : d = v × t, c’est un produit.'],
      [r(VITESSE_EAU, t), 'On ne divise pas : d = v × t, c’est un produit.'],
    ]),
    hint: 'Écris la relation d = v × t, puis remplace v et t par leurs valeurs.',
    steps: [
      'Repère la vitesse du son v et la durée t de l’aller et du retour.',
      'Écris la relation : d = v × t.',
      `Remplace : d = ${fmt(r(VITESSE_EAU))} × ${t} = **${fmt(r(d))} m**.`,
    ],
    targetSeconds: 50,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau3Domaine(rng) : niveau3Trajet(rng));

/** Niveau 4 : distance de l’obstacle (moitié du trajet). */
const niveau4Profondeur = (rng: Rng): QuestionDraft => {
  const lieu = rng.pick(['le fond de la mer', 'un banc de poissons', 'la coque d’une épave']);
  const t = rng.pick([2, 4, 6, 8, 10]);
  const total = VITESSE_EAU * t;
  const d = total / 2;
  return {
    prompt: `Un sonar émet un ultrason vers ${lieu}. L’écho revient ${t} s plus tard. Le son va à ${fmt(r(VITESSE_EAU))} m/s dans l’eau. Calcule la distance du sonar à l’obstacle, en m.`,
    answer: num(d, 'm'),
    traps: traps(r(d), [
      [total, 'Tu as calculé l’aller et le retour. L’obstacle est à la moitié de ce trajet.'],
      [VITESSE_EAU + t, 'On n’additionne pas : d = v × t, puis on prend la moitié.'],
    ]),
    hint: 'Le son fait un aller et un retour : la distance de l’obstacle est la moitié du trajet.',
    steps: [
      `Calcule le trajet total : ${fmt(r(VITESSE_EAU))} × ${t} = ${fmt(r(total))} m.`,
      'Prends la moitié : le son fait un aller et un retour.',
      `Écris la distance : **${fmt(r(d))} m**.`,
    ],
    targetSeconds: 70,
  };
};

/** Niveau 4 : conversion kHz en Hz, puis domaine. */
const niveau4Khz = (rng: Rng): QuestionDraft => {
  const k = rng.pick([15, 18, 25, 40, 50, 80]);
  const f = k * 1000;
  const d = domaine(f);
  const { answer, traps: t } = saisie(
    MOTS[d],
    (['infrason', 'son audible', 'ultrason'] as const)
      .filter((x) => x !== d)
      .map((x): [string, string] => [NOMS[x], REFUS[x](f)]),
  );
  return {
    prompt: `Un détecteur indique ${k} kHz (1 kHz = 1 000 Hz). Écris s’il s’agit d’un infrason, d’un son audible ou d’un ultrason.`,
    answer,
    traps: t,
    hint: 'Convertis d’abord les kilohertz en hertz, puis compare aux repères.',
    steps: [
      `Convertis : ${k} kHz = ${k} × 1 000 = ${fmt(r(f))} Hz.`,
      'Rappelle-toi : l’oreille humaine capte environ de 20 Hz à 20 000 Hz.',
      `Compare : ${hz(f)} correspond à **${NOMS[d]}**.`,
    ],
    targetSeconds: 60,
  };
};

/** Niveau 4 : durée de l’écho à partir de la distance. */
const niveau4Duree = (rng: Rng): QuestionDraft => {
  const t = rng.pick([2, 3, 4, 5, 6]);
  const d = (VITESSE_EAU * t) / 2;
  return {
    prompt: `Un sonar détecte un obstacle à ${fmt(r(d))} m. Le son va à ${fmt(r(VITESSE_EAU))} m/s dans l’eau. Calcule la durée entre l’émission et le retour de l’écho, en s.`,
    answer: num(t, 's'),
    traps: traps(r(t), [
      [r(d, VITESSE_EAU), 'Tu as oublié le retour : le son parcourt la distance deux fois.'],
      [d - VITESSE_EAU, 'On ne soustrait pas : t = trajet ÷ v.'],
    ]),
    hint: 'Le son parcourt la distance de l’obstacle à l’aller, puis au retour.',
    steps: [
      `Calcule le trajet total : 2 × ${fmt(r(d))} = ${fmt(r(2 * d))} m.`,
      'Déduis la durée : t = trajet ÷ v.',
      `Remplace : t = ${fmt(r(2 * d))} ÷ ${fmt(r(VITESSE_EAU))} = **${t} s**.`,
    ],
    targetSeconds: 70,
  };
};

const niveau4 = (rng: Rng): QuestionDraft =>
  [niveau4Profondeur, niveau4Khz, niveau4Duree][rng.int(0, 2)]?.(rng) ?? niveau4Profondeur(rng);

/** Format brevet : document sur un sonar (domaine, trajet, profondeur). */
const niveau5 = (rng: Rng): QuestionDraft => {
  const f = rng.pick([30_000, 50_000, 75_000, 100_000]);
  const t = rng.pick([2, 4, 6, 8, 10]);
  const total = VITESSE_EAU * t;
  const d = total / 2;
  return {
    prompt: 'Lis le document. Complète les phrases.',
    figure: {
      kind: 'document',
      title: 'Mesurer la profondeur avec un sonar',
      lines: [
        `Un navire émet des sons de fréquence ${hz(f)} vers le fond. L’écho revient ${t} s plus tard.`,
        `Vitesse du son dans l’eau : ${fmt(r(VITESSE_EAU))} m/s.`,
        'Relation : d = v × t.',
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        'Le son émis est un ',
        '. Pendant l’aller et le retour, il parcourt ',
        ' m. La profondeur est de ',
        ' m.',
      ],
      blanks: [
        { mode: 'list', options: ['infrason', 'son audible', 'ultrason'], correct: 2 },
        { mode: 'text', accepted: ecrituresNombre(total, 'm') },
        { mode: 'text', accepted: ecrituresNombre(d, 'm') },
      ],
    },
    hint: 'Compare la fréquence à 20 000 Hz. Calcule ensuite le trajet total, puis la moitié.',
    steps: [
      `Compare : ${hz(f)} dépasse 20 000 Hz, c’est un **ultrason**.`,
      `Calcule le trajet total : ${fmt(r(VITESSE_EAU))} × ${t} = ${fmt(r(total))} m.`,
      `Prends la moitié, car le son fait un aller et un retour : **${fmt(r(d))} m**.`,
    ],
    targetSeconds: 120,
  };
};

export const ultrasons: Skill = {
  id: 'p3-ultrasons',
  title: 'Les ultrasons et leurs usages',
  levels: 5,
  version: 1,
  advice: 'calculatrice',
  sens: [
    {
      type: 'metier',
      text: 'En médecine, l’échographie explore un organe grâce à des ultrasons.',
      ...citationSignaux3e('echographie'),
    },
    {
      type: 'savais-tu',
      text: 'De nombreux animaux, comme les dauphins et les chauves-souris, émettent des ultrasons.',
      ...citationSignaux3e('ultrason-animaux'),
    },
    {
      type: 'usage',
      text: 'Le sonar détecte des objets sous l’eau grâce à l’écho d’ultrasons.',
      ...citationSignaux3e('sonar'),
    },
  ],
  lesson: {
    memo: [
      'Un **ultrason** est un son de fréquence supérieure à environ 20 000 Hz, que l’oreille humaine ne perçoit pas.',
      'Le **sonar** et l’**échographie** envoient des ultrasons et captent leur **écho**.',
      'Le son fait un aller et un retour, donc la distance de l’obstacle est la moitié du trajet total d = v × t.',
    ],
    ...referencesSignaux3e(
      'son-frequence',
      'ultrason',
      'infrason',
      'audible',
      'echo',
      'sonar',
      'echographie',
      'ultrason-animaux',
      'frequence-unite',
      'hertz',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
