import { choice, num, traps } from '../build.ts';
import { fmt, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association, saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { referencesSignaux } from './donnees-signaux.ts';
import { domaine, type Domaine } from './propagation-son.ts';

// ——— Sons audibles, infrasons, ultrasons et risques auditifs (4e) ———
// Les fréquences, les niveaux sonores et les situations des relevés sont des données de l'exercice.

const DOMAINES: readonly Domaine[] = ['infrason', 'son audible', 'ultrason'];
const hz = (n: number) => `${fmt(r(n))} Hz`;
const WHY: Record<Domaine, string> = {
  infrason: 'Un infrason a une fréquence trop faible pour être entendue : sous environ 20 Hz.',
  'son audible': 'L’oreille humaine capte des fréquences d’environ 20 Hz à 20 000 Hz.',
  ultrason: 'Un ultrason dépasse environ 20 000 Hz : l’oreille humaine ne le perçoit pas.',
};
const REPERES = 'Rappelle-toi les repères : environ 20 Hz et 20 000 Hz.';
/** Étape qui situe la fréquence par rapport aux deux repères : elle dit pourquoi la catégorie convient. */
const PLACE: Record<Domaine, (f: number) => string> = {
  infrason: (f) => `Compare : ${hz(f)} est en dessous de 20 Hz.`,
  'son audible': (f) => `Compare : ${hz(f)} est entre 20 Hz et 20 000 Hz.`,
  ultrason: (f) => `Compare : ${hz(f)} dépasse 20 000 Hz.`,
};
/** Explication de l'erreur : pourquoi la catégorie choisie ne convient pas à cette fréquence. */
const REFUS: Record<Domaine, (f: number) => string> = {
  infrason: (f) => `Un infrason est sous environ 20 Hz : ce n’est pas le cas de ${hz(f)}.`,
  'son audible': (f) => `Un son audible va d’environ 20 Hz à 20 000 Hz : ${hz(f)} en sort.`,
  ultrason: (f) => `Un ultrason dépasse environ 20 000 Hz : ce n’est pas le cas de ${hz(f)}.`,
};

/** Fréquences nettement placées (niveau 1) puis proches des repères (niveaux 2 et suivants). */
const NETTES: Record<Domaine, readonly number[]> = {
  infrason: [1, 3, 4, 6, 7],
  'son audible': [250, 500, 700, 1500, 3000],
  ultrason: [60_000, 90_000, 120_000, 150_000],
};
const PROCHES: Record<Domaine, readonly number[]> = {
  infrason: [9, 11, 14, 16, 18],
  'son audible': [25, 30, 40, 15_000, 17_000, 18_000],
  ultrason: [22_000, 23_000, 28_000, 30_000, 35_000],
};

interface Cas {
  readonly question: string;
  readonly bon: string;
  readonly faux: readonly (readonly [string, string])[];
  readonly etapes: readonly [string, string];
  readonly indice: string;
}

const qcm = (rng: Rng, c: Cas, secondes: number): QuestionDraft => {
  const { answer, traps: t } = choice(
    rng,
    c.bon,
    c.faux.map(([label, why]) => ({ label, why })),
  );
  return {
    prompt: c.question,
    answer,
    traps: t,
    hint: c.indice,
    steps: [...c.etapes, `Choisis : **${c.bon}**.`],
    targetSeconds: secondes,
  };
};

const CAS_N1: readonly Cas[] = [
  {
    question: 'Choisis le nom d’une vibration de fréquence trop élevée pour être entendue.',
    bon: 'un ultrason',
    faux: [
      ['un infrason', 'Un infrason est au contraire trop bas en fréquence.'],
      ['un son audible', 'Un son audible peut être entendu par l’oreille humaine.'],
    ],
    etapes: ['Repère le mot « trop élevée ».', 'Pense au préfixe qui veut dire « au-delà ».'],
    indice: 'Le préfixe du mot cherché veut dire « au-delà ».',
  },
  {
    question: 'Choisis le nom d’une vibration de fréquence trop faible pour être entendue.',
    bon: 'un infrason',
    faux: [
      ['un ultrason', 'Un ultrason est au contraire trop haut en fréquence.'],
      ['un son audible', 'Un son audible peut être entendu par l’oreille humaine.'],
    ],
    etapes: ['Repère le mot « trop faible ».', 'Pense au préfixe qui veut dire « en dessous ».'],
    indice: 'Le préfixe du mot cherché veut dire « en dessous ».',
  },
  {
    question: 'Choisis l’intervalle de fréquences captées par l’oreille humaine, environ.',
    bon: 'de 20 Hz à 20 000 Hz',
    faux: [
      ['de 0 Hz à 20 Hz', 'Sous 20 Hz, on parle d’infrasons.'],
      ['de 20 000 Hz à 200 000 Hz', 'Au-dessus de 20 000 Hz, on parle d’ultrasons.'],
    ],
    etapes: ['Cherche les deux repères du cours.', 'Compare chaque intervalle avec ces deux repères.'],
    indice: 'La plage entendue commence à quelques dizaines de hertz.',
  },
  {
    question: 'Choisis l’unité qui exprime l’intensité d’un son.',
    bon: 'le décibel (dB)',
    faux: [
      ['le hertz (Hz)', 'Le hertz exprime la fréquence, pas l’intensité.'],
      ['le mètre (m)', 'Le mètre mesure une distance.'],
    ],
    etapes: ['Distingue la hauteur d’un son de sa force.', 'Écarte l’unité de la fréquence.'],
    indice: 'Cherche l’unité qui dit si un son est fort.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) return qcm(rng, rng.pick(CAS_N1), 25);
  const d = rng.pick(DOMAINES);
  const f = rng.pick(NETTES[d]);
  return qcm(
    rng,
    {
      question: `Classe une vibration de ${hz(f)} : pour l’oreille humaine, qu’est-ce que c’est ?`,
      bon: d,
      faux: DOMAINES.filter((x) => x !== d).map((x) => [x, REFUS[x](f)] as const),
      etapes: [REPERES, PLACE[d](f)],
      indice: 'Compare la fréquence aux deux repères.',
    },
    30,
  );
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = DOMAINES.map((d) => [hz(rng.pick(PROCHES[d])), d] as const);
    return {
      prompt: `Associe chaque fréquence à sa catégorie pour l’oreille humaine : ${paires
        .map((p) => p[0])
        .join(' · ')}.`,
      answer: association(rng, paires),
      hint: 'Les valeurs sont proches des repères : compare-les avec soin.',
      steps: [
        REPERES,
        'Compare chaque fréquence à ces deux valeurs.',
        `Vérifie : ${paires.map(([f, d]) => `${f} : **${d}**`).join(' ; ')}.`,
      ],
      targetSeconds: 60,
    };
  }
  const d = rng.pick(DOMAINES);
  const bonne = rng.pick(PROCHES[d]);
  const autres = rng.shuffle(DOMAINES.filter((x) => x !== d).flatMap((x) => [...PROCHES[x]])).slice(0, 3);
  const nom = d === 'son audible' ? 'audible' : d === 'infrason' ? 'un infrason' : 'un ultrason';
  return qcm(
    rng,
    {
      question: `Compare les fréquences. Choisis celle qui correspond à ${d === 'son audible' ? 'un son audible' : nom}.`,
      bon: hz(bonne),
      faux: autres.map((f) => [hz(f), `${hz(f)} appartient à une autre catégorie. ${WHY[domaine(f)]}`] as const),
      etapes: [
        REPERES,
        `Cherche la seule fréquence placée dans la zone ${nom === 'audible' ? 'entendue' : d === 'infrason' ? 'sous 20 Hz' : 'au-dessus de 20 000 Hz'}.`,
      ],
      indice: 'Situe chaque nombre par rapport aux deux repères.',
    },
    50,
  );
};

const ECRITURES: Record<Domaine, readonly string[]> = {
  infrason: [
    'infrason',
    'un infrason',
    'infrasons',
    'des infrasons',
    'les infrasons',
    'infra-son',
    'un infra-son',
    'infra-sons',
    'des infra-sons',
  ],
  'son audible': [
    'son audible',
    'un son audible',
    'audible',
    'audibles',
    'sons audibles',
    'des sons audibles',
    'les sons audibles',
  ],
  ultrason: [
    'ultrason',
    'un ultrason',
    'ultrasons',
    'des ultrasons',
    'les ultrasons',
    'ultra-son',
    'un ultra-son',
    'ultra-sons',
    'des ultra-sons',
  ],
};
const SOURCES_SONORES = ['Un émetteur', 'Un petit appareil', 'Une machine', 'Un capteur relié à une source'] as const;

const niveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.pick(DOMAINES);
  const f = rng.pick([...NETTES[d], ...PROCHES[d]]);
  const { answer, traps: t } = saisie(
    ECRITURES[d],
    DOMAINES.filter((x) => x !== d).map((x) => [x, REFUS[x](f)] as const),
  );
  return {
    prompt: `${rng.pick(SOURCES_SONORES)} produit une vibration de ${hz(f)}. Écris le nom de sa catégorie pour l’oreille humaine.`,
    answer,
    traps: t,
    hint: 'Trois catégories existent : sous la zone entendue, dedans ou au-dessus.',
    steps: [REPERES, PLACE[d](f), `Écris la catégorie : **${d}**.`],
    targetSeconds: 45,
  };
};

const TERMES: readonly (readonly [string, string])[] = [
  ['infrason', 'vibration de fréquence trop faible pour être entendue'],
  ['ultrason', 'vibration de fréquence supérieure à environ 20 000 Hz'],
  ['décibel', 'unité qui exprime l’intensité d’un son'],
  ['sonar', 'appareil à ultrasons qui détecte des objets sous l’eau'],
  ['échographie', 'exploration d’un organe avec des ultrasons'],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const type = rng.int(0, 3);
  if (type === 0) {
    const paires = rng.shuffle(TERMES);
    return {
      prompt: 'Associe chacun des cinq mots à sa description.',
      answer: association(rng, paires),
      hint: 'Sépare l’unité, les deux catégories et les deux techniques.',
      steps: [
        'Repère d’abord l’unité de la liste.',
        'Distingue les deux vibrations inaudibles des deux techniques qui en utilisent.',
        'Vérifie les techniques : le **sonar** sert sous l’eau, l’**échographie** explore un organe.',
      ],
      targetSeconds: 90,
    };
  }
  const d = rng.pick(DOMAINES);
  // Écrites en kilohertz, les valeurs ne se comparent plus directement aux repères.
  const f = rng.pick(
    d === 'infrason'
      ? [5, 12, 15, 18]
      : d === 'ultrason'
        ? [25_000, 30_000, 45_000, 80_000]
        : [50, 800, 4000, 15_000, 18_000],
  );
  const khz = r(f, 1000);
  const { answer, traps: t } = saisie(
    ECRITURES[d],
    DOMAINES.filter((x) => x !== d).map(
      (x) => [x, `Convertis d’abord : ${fmt(khz)} kHz = ${hz(f)}. ${REFUS[x](f)}`] as const,
    ),
  );
  return {
    prompt: `Un signal a une fréquence de ${fmt(khz)} kHz. Écris le nom de sa catégorie pour l’oreille humaine.`,
    answer,
    traps: t,
    hint: 'Les repères sont en hertz : mets la valeur dans la même unité.',
    steps: [`Convertis : ${fmt(khz)} × 1 000 = ${hz(f)}.`, PLACE[d](f), `Écris la catégorie : **${d}**.`],
    targetSeconds: 70,
  };
};

const NOMS = ['A', 'B', 'C', 'D', 'E'] as const;
/** Seuil cité (dB) et niveaux des relevés inventés, de part et d'autre de ce seuil. */
const SEUIL_DB = 85;
const SOUS_LE_SEUIL = [50, 60, 70, 75, 80] as const;
const AU_SEUIL = [85, 90, 95, 100, 105] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  const type = rng.int(0, 2);
  if (type === 0) {
    const nbAudibles = rng.int(1, 3);
    const hors = rng.shuffle([...PROCHES.infrason, ...PROCHES.ultrason]).slice(0, NOMS.length - nbAudibles);
    const freqs = rng.shuffle([...rng.shuffle(PROCHES['son audible']).slice(0, nbAudibles), ...hors]);
    // Certaines valeurs sont données en kilohertz : il faut convertir avant de comparer.
    const ecrire = (f: number) => (f >= 1000 ? `${fmt(r(f, 1000))} kHz` : f < 20 ? `${fmt(r(f, 1000))} kHz` : hz(f));
    return {
      prompt: 'Lis le relevé. Combien de ces signaux l’oreille humaine peut-elle entendre ?',
      figure: {
        kind: 'document',
        title: 'Relevé d’un détecteur (données de l’exercice)',
        lines: freqs.map((f, i) => `Signal ${NOMS[i]} : ${ecrire(f)}.`),
      },
      answer: num(r(nbAudibles)),
      traps: traps(r(nbAudibles), [
        [r(NOMS.length), 'Compare chaque signal aux deux repères, après conversion.'],
        [r(NOMS.length - nbAudibles), 'Tu as compté les signaux inaudibles.'],
      ]),
      hint: 'Mets toutes les valeurs en hertz avant de comparer.',
      steps: [
        'Convertis les kilohertz : 1 kHz vaut 1 000 Hz.',
        `Garde les valeurs de 20 Hz à 20 000 Hz : ${freqs
          .filter((f) => domaine(f) === 'son audible')
          .map(hz)
          .join(', ')}.`,
        `Compte les signaux gardés : **${nbAudibles}**.`,
      ],
      targetSeconds: 120,
    };
  }
  if (type === 1) {
    const nb = rng.int(1, 3);
    const niveaux = rng.shuffle([
      ...rng.shuffle(AU_SEUIL).slice(0, nb),
      ...rng.shuffle(SOUS_LE_SEUIL).slice(0, NOMS.length - nb),
    ]);
    return {
      prompt:
        'Lis le relevé. Combien de ces mesures atteignent le niveau qui peut détruire des parties de l’oreille interne ?',
      figure: {
        kind: 'document',
        title: 'Relevé d’un sonomètre (données de l’exercice)',
        lines: niveaux.map((n, i) => `Mesure ${NOMS[i]} : ${n} dB.`),
      },
      answer: num(r(nb)),
      traps: traps(r(nb), [
        [r(NOMS.length), 'Compare chaque mesure au seuil : certaines restent en dessous.'],
        [r(NOMS.length - nb), 'Tu as compté les mesures situées sous le seuil.'],
      ]),
      hint: 'Retrouve le seuil en décibels cité dans le cours.',
      steps: [
        `Rappelle-toi le seuil : à partir de ${SEUIL_DB} dB, l’oreille interne risque des dégâts définitifs.`,
        `Garde les mesures égales ou supérieures : ${niveaux
          .filter((n) => n >= SEUIL_DB)
          .map((n) => `${n} dB`)
          .join(', ')}.`,
        `Compte les mesures gardées : **${nb}**.`,
      ],
      targetSeconds: 90,
    };
  }
  const dixiemes = rng.int(2, 8);
  const t = r(dixiemes, 10);
  const v = rng.pick([1400, 1500, 1600]);
  const total = r(v * dixiemes, 10);
  const d = r(v * dixiemes, 20);
  return {
    prompt: 'Lis le journal de bord. Calcule la profondeur du banc de poissons, en mètres.',
    figure: {
      kind: 'document',
      title: 'Pêche avec un sonar (données de l’exercice)',
      lines: [
        'Le sonar envoie un ultrason à la verticale vers un banc de poissons.',
        `L’écho revient ${fmt(t)} s après l’émission.`,
        `Pour cet exercice, l’ultrason parcourt ${fmt(r(v))} m par seconde dans l’eau.`,
        'Dans l’air, un son parcourt environ 340 m par seconde.',
      ],
    },
    answer: num(d, 'm'),
    traps: traps(d, [
      [total, 'Cette distance est l’aller-retour : le banc est à la moitié.'],
      [r(340 * dixiemes, 20), 'L’ultrason voyage dans l’eau : prends la vitesse indiquée pour l’eau.'],
    ]),
    hint: 'L’ultrason descend puis remonte.',
    steps: [
      `Calcule le trajet total : ${fmt(r(v))} × ${fmt(t)} = ${fmt(total)} m.`,
      'Prends la moitié : le son fait un aller et un retour.',
      `Écris la profondeur : **${fmt(d)} m**.`,
    ],
    targetSeconds: 120,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const sonsAudibles: Skill = {
  id: 'p4-sons-audibles',
  title: 'Sons audibles, infrasons et ultrasons',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'metier',
      text: 'En médecine, l’échographie explore un organe grâce à des ultrasons.',
      source: 'academie-echographie',
      citation:
        'Technique permettant l’exploration d’un organe par un dispositif émettant des ultrasons et enregistrant les ondes réfléchies par cet organe.',
    },
    {
      type: 'savais-tu',
      text: 'De nombreux animaux, comme les dauphins et les chauves-souris, émettent des ultrasons.',
      source: 'cnrtl-ultrason',
      citation: 'De nombreux animaux émettent des ultra-sons notamment les dauphins et les chauves-souris',
    },
    {
      type: 'usage',
      text: 'Le sonar détecte des objets sous l’eau grâce à l’écho d’ultrasons.',
      source: 'cnrtl-sonar',
      citation:
        'Appareil à ultrasons, émetteur et récepteur, servant, par l’écho sonore, à la détection d’objets sous-marins',
    },
  ],
  lesson: {
    memo: [
      'L’oreille humaine capte environ de 20 Hz à 20 000 Hz : ce sont les sons **audibles**.',
      'Plus bas, ce sont des **infrasons** ; plus haut, des **ultrasons**, utilisés par le **sonar** et l’**échographie**.',
      'L’intensité s’exprime en **décibels** : à partir de 85 dB, des parties de l’oreille interne peuvent être détruites pour toujours.',
    ],
    ...referencesSignaux(
      'son-frequence',
      'risques-auditifs',
      'audible',
      'infrason',
      'ultrason',
      'sonar',
      'echo',
      'echographie',
      'ultrason-animaux',
      'decibel',
      'decibel-definition',
      'seuil-85',
      'cellules-ciliees',
    ),
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
