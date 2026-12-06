import { CAMPUS_PRICES, type CampusTable } from '@epicademie/shared';
import type { Rng } from '../rng.ts';
import {
  arrange,
  fill,
  lettered,
  type CampusSource,
  type CardDef,
  type LevelDef,
  type ProjectDef,
  type Scenario,
  type Site,
  type Term,
  type Values,
} from './model.ts';

/**
 * Parcours Écologie, projet « Station de la mare » (3 niveaux). Chaque campagne tient en 6 cartes au plus ; chaque
 * scénario est tiré par un générateur à contraintes (une seule bonne réponse par carte, vérifiée par les tests sur
 * toutes les combinaisons) et son résultat se voit : la conséquence d'une erreur est une scène du campus, pas un cours.
 */

const SITES = {
  mare: { name: 'Mare', le: 'la mare', Le: 'La mare', at: 'à la mare' },
  ruisseau: { name: 'Ruisseau', le: 'le ruisseau', Le: 'Le ruisseau', at: 'au ruisseau' },
} as const;
const other = (site: Site): Site => (site === 'mare' ? 'ruisseau' : 'mare');

/** Mots définis à leur première apparition (ligne sous le mot, pas de bulle séparée). */
const TERMS = {
  releve: { word: 'relevé', definition: 'ce qu’on note pendant une observation, avec l’heure et la durée.' },
  duree: { word: 'durée', definition: 'le temps qu’a duré le relevé.' },
  observe: { word: 'observé', definition: 'constaté par toi pendant le relevé (vu, entendu, compté).' },
  suppose: { word: 'supposé', definition: 'une idée qu’on n’a pas encore vérifiée.' },
  hypothese: { word: 'hypothèse', definition: 'une réponse possible qu’on va tester.' },
  moyenne: {
    word: 'en moyenne',
    definition:
      'on suppose que les animaux arrivent à un rythme régulier : c’est une hypothèse de calcul, pas une mesure.',
  },
} as const satisfies Record<string, Term>;

/** Sources du programme (cycle 4 : démarches scientifiques ; maths : ramener à une même durée). À ouvrir par la Pédagogie. */
const SOURCES: readonly CampusSource[] = [
  {
    label: 'BO n° 31 du 30/07/2020 : programmes de cycle 3 et 4 (SVT, démarche scientifique)',
    url: 'https://www.education.gouv.fr/bo/20/Hebdo31/MENE2018714A.htm',
    checked: false,
  },
  {
    label: 'BO n° 10 du 05/03/2026 : programme de mathématiques (organisation et gestion de données)',
    url: 'https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A',
    checked: false,
  },
];

const table = (caption: string, headers: string[], rows: (string | number)[][]): CampusTable => ({
  caption,
  headers,
  rows: rows.map((row) => row.map(String)),
});

const OUI_NON = [
  { key: 'vrai', label: 'Vrai' },
  { key: 'faux', label: 'Faux' },
] as const;

/** Carte vrai/faux : « vrai » et « faux » sont les identifiants, la bonne réponse est `right`. */
function trueFalse(
  base: Pick<CardDef, 'id' | 'intro' | 'table' | 'prompt' | 'terms'>,
  right: 'vrai' | 'faux',
  consequence: string,
): CardDef {
  return {
    ...base,
    kind: 'tri',
    choices: OUI_NON.map((c) => ({ id: c.key, label: c.label })),
    correct: right,
    consequences: { [right === 'vrai' ? 'faux' : 'vrai']: consequence },
  };
}

// ——— N1 : Observer ————————————————————————————————————————————————————————

interface Statement {
  readonly text: string;
  /** Observé (vrai fait du relevé) ou supposé (idée non vérifiée). */
  readonly observed: boolean;
  /** Supposé : pourquoi on ne peut pas l'écrire comme un fait. */
  readonly reason?: string;
  /** Ce que répond un visiteur devant le panneau d'essai. */
  readonly reply?: string;
  readonly term?: Term;
}

const STATEMENTS: Readonly<Record<string, Statement>> = {
  'o-libellules': { text: 'J’ai vu {l} libellules.', observed: true },
  'o-heron': { text: 'Un héron s’est posé au bord de l’eau.', observed: true },
  'o-canards': { text: 'J’ai compté {c} canards.', observed: true },
  'o-grenouilles': { text: 'Les grenouilles étaient sur la berge.', observed: true },
  's-poissons': {
    text: 'Il y a des poissons au fond.',
    observed: false,
    reply: 'Je n’en vois aucun !',
    reason: 'Personne n’en a vu : ce n’est qu’une idée à vérifier.',
  },
  's-soir': {
    text: 'Les canards reviendront ce soir.',
    observed: false,
    reply: 'Ce soir, il n’y a encore personne !',
    reason: 'Ce soir n’est pas encore arrivé : ce n’est qu’une idée à vérifier.',
  },
  's-eau': {
    text: 'Les animaux aiment la mare parce que l’eau est propre.',
    observed: false,
    reply: 'Qui a mesuré l’eau ?',
    reason: 'L’eau n’a pas été mesurée : c’est une hypothèse à tester.',
    term: TERMS.hypothese,
  },
  's-ruisseau': {
    text: 'Il y a plus d’animaux ici qu’au ruisseau.',
    observed: false,
    reply: 'Je n’ai pas vu le ruisseau, moi !',
    reason: 'On n’a pas encore regardé le ruisseau : ce n’est qu’une idée à vérifier.',
  },
};
const OBSERVED_IDS = Object.keys(STATEMENTS).filter((id) => STATEMENTS[id]?.observed);
const SUPPOSED_IDS = Object.keys(STATEMENTS).filter((id) => !STATEMENTS[id]?.observed);

export interface N1Params {
  /** Libellules, canards, grenouilles, hérons comptés pendant les 30 minutes. */
  readonly l: number;
  readonly c: number;
  readonly g: number;
  readonly h: number;
  /** Les 4 affirmations (2 observées, 2 supposées), dans l'ordre des cartes. */
  readonly picks: readonly string[];
}

export const N1_DEFAULT: N1Params = {
  l: 5,
  c: 4,
  g: 2,
  h: 1,
  picks: ['o-libellules', 's-poissons', 'o-heron', 's-soir'],
};

export function drawN1(rng: Rng): N1Params {
  const picks = rng.shuffle([...rng.shuffle(OBSERVED_IDS).slice(0, 2), ...rng.shuffle(SUPPOSED_IDS).slice(0, 2)]);
  return { l: rng.int(3, 6), c: rng.int(2, 5), g: rng.int(1, 4), h: 1, picks };
}

export function buildN1(p: N1Params, rng: Rng | null): Scenario {
  const total = p.l + p.c + p.g + p.h;
  const values: Values = { l: p.l, c: p.c, g: p.g, h: p.h, total };
  const releve = table(
    'Relevé à la mare, en fin de printemps (durée : 30 minutes)',
    ['Animal', 'Nombre'],
    [
      ['Libellules', p.l],
      ['Canards', p.c],
      ['Grenouilles', p.g],
      ['Héron', p.h],
    ],
  );
  const intro =
    'Ton premier relevé à la mare, en fin de printemps. Durée : 30 minutes. Chaque animal est compté une seule fois.';
  const tri = p.picks.map((id, i): CardDef => {
    const s = STATEMENTS[id];
    if (!s) throw new Error(`affirmation inconnue : ${id}`);
    const text = fill(s.text, values);
    const first = i === 0;
    const terms: Term[] = [
      ...(first ? [TERMS.releve, TERMS.duree, TERMS.observe, TERMS.suppose] : []),
      ...(s.term ? [s.term] : []),
    ];
    return {
      id: `t${i + 1}`,
      kind: 'tri',
      intro: first ? intro : null,
      table: releve,
      prompt: `Observé ou supposé ? « ${text} »`,
      terms,
      choices: [
        { id: 'observe', label: 'Observé' },
        { id: 'suppose', label: 'Supposé' },
      ],
      correct: s.observed ? 'observe' : 'suppose',
      consequences: s.observed
        ? { suppose: 'C’est noté dans ton relevé : tu l’as vu toi-même.' }
        : {
            observe: `Le panneau d’essai affiche « ${text} ». Un visiteur répond : « ${s.reply ?? ''} » La mention est barrée. ${s.reason ?? ''}`,
          },
    };
  });
  const sums = arrange(
    rng,
    [
      { key: 'low', n: total - 2 },
      { key: 'ok', n: total },
      { key: 'high', n: total + 3 },
    ].sort((a, b) => a.n - b.n),
  );
  const calcul: CardDef = {
    id: 'calcul',
    kind: 'calcul',
    intro: null,
    table: releve,
    prompt: 'Combien d’animaux as-tu notés en 30 minutes ?',
    terms: [],
    ...lettered(
      sums.map((s) => ({
        key: s.key,
        label: String(s.n),
        consequence: `Ton carnet dirait ${s.n}, mais le tableau en compte ${total}. Recompte ligne par ligne.`,
      })),
      'ok',
    ),
  };
  const methode: CardDef = {
    id: 'methode',
    kind: 'methode',
    intro: null,
    table: releve,
    prompt: 'Pour choisir l’emplacement du panneau, que fais-tu ensuite ?',
    terms: [],
    ...lettered(
      arrange(rng, [
        { key: 'ruisseau', label: 'Faire aussi un relevé au ruisseau' },
        {
          key: 'poser',
          label: 'Poser le panneau à la mare tout de suite',
          consequence:
            'Le panneau est posé… mais tu ne sais pas si le ruisseau aurait été mieux. Il te manque une comparaison.',
        },
        {
          key: 'ami',
          label: 'Demander à un ami où il pense voir le plus d’animaux',
          consequence: 'Ton ami pense au ruisseau, un autre à la mare : ce sont deux suppositions. Il faut un relevé.',
        },
      ]),
      'ruisseau',
    ),
  };
  return { cards: [...tri, calcul, methode], notebook: { total }, placed: null };
}

const N1: LevelDef = {
  id: 'n1',
  stage: 'Observer',
  title: 'Construire la station de la mare',
  price: { kind: 'coins', amount: CAMPUS_PRICES.n1 },
  unlocks: 'La campagne « Observer » et une cabane d’observation à la mare.',
  change: { place: 'mare', element: 'cabane' },
  generate: (rng) => (rng ? buildN1(drawN1(rng), rng) : buildN1(N1_DEFAULT, null)),
  notebook: (v) => ({
    decision: 'comparer la mare au ruisseau avant de poser le panneau.',
    basis: fill(
      'mon relevé de la mare ({total} animaux en 30 minutes), en séparant ce que j’ai vu de ce que je suppose.',
      v,
    ),
  }),
  notions: ['distinguer observé et supposé', 'lire un tableau de relevé', 'prévoir une comparaison'],
  sources: SOURCES,
};

// ——— N2 : Comparer ————————————————————————————————————————————————————————

export interface N2Params {
  /** Débits par 10 minutes : bas (`rB`) et haut (`rH`). */
  readonly rB: number;
  readonly rH: number;
  /** Durée longue (20 ou 30 minutes), donnée au site au débit bas. */
  readonly dL: 20 | 30;
  /** Site au débit bas (il reçoit la durée longue). */
  readonly low: Site;
  /** Relevés de même durée (10 minutes) : débit bas et débit haut, avec un peu de bruit. */
  readonly eB: number;
  readonly eH: number;
}

/** Combinaisons (rB, rH, dL) valides : écart net, et le nombre brut désigne le mauvais site (piège garanti). */
export function n2Combos(): { rB: number; rH: number; dL: 20 | 30 }[] {
  const out: { rB: number; rH: number; dL: 20 | 30 }[] = [];
  for (let rB = 2; rB <= 9; rB++)
    for (let rH = rB + 1; rH <= 9; rH++)
      for (const dL of [20, 30] as const)
        if (rH >= rB + 3 && 2 * rH >= 3 * rB && (rB * dL) / 10 >= rH + 2) out.push({ rB, rH, dL });
  return out;
}

/** Relevés de même durée possibles : bruit de −1, 0 ou +1, l'écart reste d'au moins 2. */
export function n2Noise(rB: number, rH: number): { eB: number; eH: number }[] {
  const out: { eB: number; eH: number }[] = [];
  for (const e1 of [-1, 0, 1])
    for (const e2 of [-1, 0, 1]) if (rH + e2 - (rB + e1) >= 2 && rB + e1 >= 1) out.push({ eB: rB + e1, eH: rH + e2 });
  return out;
}

export const N2_DEFAULT: N2Params = { rB: 4, rH: 8, dL: 30, low: 'mare', eB: 4, eH: 8 };

export function drawN2(rng: Rng): N2Params {
  const combo = rng.pick(n2Combos());
  return { ...combo, low: rng.pick(['mare', 'ruisseau'] as const), ...rng.pick(n2Noise(combo.rB, combo.rH)) };
}

export function buildN2(p: N2Params, rng: Rng | null): Scenario {
  const low = p.low;
  const high = other(low);
  const nL = (p.rB * p.dL) / 10;
  const nC = p.rH;
  const k = p.dL / 10;
  const v: Values = {
    nL,
    nC,
    dL: p.dL,
    k,
    high: SITES[high].le,
    low: SITES[low].le,
    Low: SITES[low].Le,
    lowAt: SITES[low].at,
  };
  const first = table(
    'Relevés de durées différentes',
    ['Lieu', 'Animaux', 'Durée'],
    (['mare', 'ruisseau'] as const).map((s) => [
      SITES[s].name,
      s === low ? nL : nC,
      `${s === low ? p.dL : 10} minutes`,
    ]),
  );
  const same = table(
    'Relevés de même durée (10 minutes)',
    ['Lieu', 'Animaux', 'Durée'],
    (['mare', 'ruisseau'] as const).map((s) => [SITES[s].name, s === low ? p.eB : p.eH, '10 minutes']),
  );
  const eOf = (s: Site) => (s === low ? p.eB : p.eH);
  const vf = trueFalse(
    {
      id: 'vf',
      intro: 'Deux relevés en fin de printemps : un à la mare, un au ruisseau.',
      table: first,
      prompt: fill('Puisque {nL} est plus grand que {nC}, on peut dire que {low} attire plus d’animaux que {high}.', v),
      terms: [TERMS.duree],
    },
    'faux',
    fill(
      'Le panneau serait posé {lowAt} sur ce seul calcul. Regarde les durées : {dL} minutes d’un côté, 10 de l’autre. {Low} a eu {k} fois plus de temps pour compter !',
      v,
    ),
  );
  const methode: CardDef = {
    id: 'methode',
    kind: 'methode',
    intro: null,
    table: first,
    prompt: 'Comment comparer pour de bon ?',
    terms: [],
    ...lettered(
      arrange(rng, [
        { key: 'refaire', label: 'Refaire deux relevés de la même durée' },
        {
          key: 'additionner',
          label: 'Additionner les deux relevés',
          consequence: `Tu obtiens ${nL + nC} animaux… mais tu ne sais toujours pas lequel des deux endroits en a le plus.`,
        },
        {
          key: 'plus-grand',
          label: 'Garder le plus grand nombre',
          consequence: fill('Tu choisirais {low} grâce à ses {dL} minutes, pas grâce à ses animaux.', v),
        },
      ]),
      'refaire',
    ),
  };
  const compare: CardDef = {
    id: 'compare',
    kind: 'comparaison',
    intro: null,
    table: same,
    prompt: 'Où en voit-on le plus, pour la même durée ?',
    terms: [],
    choices: [
      { id: 'mare', label: 'Mare' },
      { id: 'ruisseau', label: 'Ruisseau' },
      { id: 'autant', label: 'Autant' },
    ],
    correct: high,
    consequences: Object.fromEntries(
      ['mare', 'ruisseau', 'autant']
        .filter((id) => id !== high)
        .map((id) => [
          id,
          `En 10 minutes, la mare en montre ${eOf('mare')} et le ruisseau ${eOf('ruisseau')}. Compare ces deux-là.`,
        ]),
    ),
  };
  const rates = [
    { key: 'ok', n: p.rB },
    { key: 'brut', n: nL },
    { key: 'plus', n: p.rB + 1 },
  ].sort((a, b) => a.n - b.n);
  const calcul: CardDef = {
    id: 'calcul',
    kind: 'calcul',
    intro: null,
    table: first,
    prompt: fill('En {dL} minutes {lowAt} : {nL} animaux. En moyenne, combien en 10 minutes ?', v),
    terms: [TERMS.moyenne],
    ...lettered(
      arrange(
        rng,
        rates.map((r) => ({
          key: r.key,
          label: String(r.n),
          consequence: fill('Tu as compté pendant {k} fois 10 minutes : en 10 minutes, il y en a {k} fois moins.', v),
        })),
      ),
      'ok',
    ),
  };
  return {
    cards: [vf, methode, compare, calcul],
    notebook: { winner: high, mare: eOf('mare'), ruisseau: eOf('ruisseau'), nL, nC },
    placed: null,
  };
}

const N2: LevelDef = {
  id: 'n2',
  stage: 'Comparer',
  title: 'Ajouter un poste au ruisseau',
  price: { kind: 'coins', amount: CAMPUS_PRICES.n2 },
  unlocks: 'La campagne « Comparer » et un poste d’observation au ruisseau.',
  change: { place: 'ruisseau', element: 'poste' },
  generate: (rng) => (rng ? buildN2(drawN2(rng), rng) : buildN2(N2_DEFAULT, null)),
  notebook: (v) => ({
    decision: `${SITES[siteOf(v.winner)].le} montre plus d’animaux.`,
    basis: fill(
      'deux relevés de la même durée (mare : {mare}, ruisseau : {ruisseau} en 10 minutes), et pas sur {nL} contre {nC}, qui ne duraient pas pareil.',
      v,
    ),
  }),
  notions: ['ramener deux relevés à la même durée', 'nombre par 10 minutes', 'ne pas comparer des nombres bruts'],
  sources: SOURCES,
};

function siteOf(value: string | number | undefined): Site {
  if (value === 'mare' || value === 'ruisseau') return value;
  throw new Error(`emplacement inconnu : ${String(value)}`);
}

// ——— N3 : Vérifier ————————————————————————————————————————————————————————

export interface N3Params {
  /** Site qui l'emporte sur les 3 jours. */
  readonly winner: Site;
  /** Valeurs par 10 minutes de chaque jour : site gagnant (`a`) et autre site (`b`). */
  readonly a: readonly [number, number, number];
  readonly b: readonly [number, number, number];
  /** Jour de pluie (0 à 2). */
  readonly rain: 0 | 1 | 2;
  /** Un relevé de 20 minutes (case affichée en double), le cas échéant. */
  readonly long: { readonly day: 0 | 1 | 2; readonly site: Site } | null;
}

const sum = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);

/** Contraintes de la spec : jours normaux 3-9, pluie 1-2, au moins 2 jours gagnés, au plus 1 inversé, écart d'au moins 5. */
export function n3Valid(p: N3Params): boolean {
  const days = [0, 1, 2] as const;
  const inRange = days.every((j) => {
    const [lo, hi] = j === p.rain ? [1, 2] : [3, 9];
    return [p.a[j], p.b[j]].every((x) => Number.isInteger(x) && x >= lo && x <= hi);
  });
  const won = days.filter((j) => p.a[j] > p.b[j]).length;
  const inverted = days.filter((j) => p.b[j] > p.a[j]).length;
  const longOk = p.long?.day !== p.rain;
  return inRange && won >= 2 && inverted <= 1 && sum(p.a) >= sum(p.b) + 5 && longOk;
}

export const N3_DEFAULT: N3Params = {
  winner: 'ruisseau',
  a: [5, 2, 9],
  b: [6, 1, 4],
  rain: 1,
  long: null,
};

export function drawN3(rng: Rng): N3Params {
  for (let attempt = 0; attempt < 500; attempt++) {
    const rain = rng.int(0, 2) as 0 | 1 | 2;
    const day = (j: number) => (j === rain ? rng.int(1, 2) : rng.int(3, 9));
    const a = [day(0), day(1), day(2)] as const;
    const b = [day(0), day(1), day(2)] as const;
    const normal = ([0, 1, 2] as const).filter((j) => j !== rain);
    const long = rng.next() < 0.5 ? { day: rng.pick(normal), site: rng.pick(['mare', 'ruisseau'] as const) } : null;
    const p: N3Params = { winner: rng.pick(['mare', 'ruisseau'] as const), a, b, rain, long };
    if (n3Valid(p)) return p;
  }
  return N3_DEFAULT;
}

export function buildN3(p: N3Params, rng: Rng | null): Scenario {
  const win = p.winner;
  const lose = other(win);
  const sWin = sum(p.a);
  const sLose = sum(p.b);
  const valueOf = (site: Site, j: 0 | 1 | 2) => (site === win ? p.a[j] : p.b[j]);
  const cell = (site: Site, j: 0 | 1 | 2) =>
    p.long?.day === j && p.long.site === site ? `${2 * valueOf(site, j)} (20 min)` : valueOf(site, j);
  const releve = table(
    'Relevés de 10 minutes sur 3 jours, en fin de printemps',
    ['Jour', 'Mare', 'Ruisseau'],
    ([0, 1, 2] as const).map((j) => [
      j === p.rain ? `Jour ${j + 1} (pluie)` : `Jour ${j + 1}`,
      cell('mare', j),
      cell('ruisseau', j),
    ]),
  );
  const invertedDay = ([0, 1, 2] as const).find((j) => p.b[j] > p.a[j]);
  const intro = `Trois jours de relevés en fin de printemps, chacun de 10 minutes.${p.long ? ' Un relevé a duré 20 minutes : sa case l’indique.' : ''}`;
  const jour1 = trueFalse(
    { id: 'jour', intro, table: releve, prompt: 'Un seul jour de relevé suffit pour être sûr.', terms: [] },
    'faux',
    invertedDay === undefined
      ? 'Un jour de pluie ou de chance peut tout changer : regarde les écarts d’un jour à l’autre.'
      : `Le jour ${invertedDay + 1}, le classement s’inverse : avec ce seul jour, le panneau serait posé au mauvais endroit.`,
  );
  const pluie = trueFalse(
    {
      id: 'pluie',
      intro: null,
      table: releve,
      prompt: 'Le jour de pluie, les deux postes ont noté moins d’animaux que les autres jours.',
      terms: [],
    },
    'vrai',
    'Regarde la ligne « pluie » : les deux nombres sont plus petits que partout ailleurs.',
  );
  const siteChoices = arrange(rng, [win, lose]).map((s) => ({ id: s, label: SITES[s].name }));
  const recommandation: CardDef = {
    id: 'reco',
    kind: 'recommandation',
    intro: null,
    table: releve,
    prompt: 'Où installer le panneau ?',
    terms: [],
    choices: siteChoices,
    correct: win,
    consequences: {
      [lose]: `Le panneau est posé ${SITES[lose].at}… Les visiteurs repartent : sur les 3 jours (à durée égale), ils auraient vu ${sLose} animaux au lieu de ${sWin}.`,
    },
  };
  const justification: CardDef = {
    id: 'justif',
    kind: 'justification',
    intro: null,
    table: releve,
    prompt: 'Sur quoi t’appuies-tu ?',
    terms: [],
    ...lettered(
      arrange(rng, [
        { key: 'jours', label: 'Les 3 jours, avec des relevés ramenés à la même durée' },
        {
          key: 'meilleur',
          label: 'Le jour où j’ai vu le plus d’animaux',
          consequence: 'Un seul bon jour, c’est peut-être de la chance.',
        },
        {
          key: 'premier',
          label: 'Mon premier relevé à la mare',
          consequence: 'Il durait 30 minutes et ne parlait pas du ruisseau.',
        },
      ]),
      'jours',
    ),
  };
  return {
    cards: [jour1, pluie, recommandation, justification],
    notebook: { winner: win, sWin, sLose },
    placed: win,
  };
}

const N3: LevelDef = {
  id: 'n3',
  stage: 'Vérifier',
  title: 'Installer le panneau d’observation',
  price: { kind: 'coins', amount: CAMPUS_PRICES.n3 },
  unlocks: 'La campagne « Vérifier » et le panneau d’observation, posé à l’emplacement que tu recommandes.',
  change: { place: 'recommande', element: 'panneau' },
  generate: (rng) => (rng ? buildN3(drawN3(rng), rng) : buildN3(N3_DEFAULT, null)),
  notebook: (v) => ({
    decision: `installer le panneau ${SITES[siteOf(v.winner)].at}.`,
    basis: fill('3 jours de relevés à durée égale ({sWin} animaux contre {sLose}).', v),
  }),
  notions: ['répéter les relevés', 'ramener à la même durée', 'recommander en s’appuyant sur plusieurs jours'],
  sources: SOURCES,
};

export const MARE_PROJECT: ProjectDef = {
  id: 'mare',
  name: 'Station de la mare',
  problem:
    'Le campus veut installer un panneau pour observer les animaux. Mare ou ruisseau : où les visiteurs en verront-ils le plus ?',
  levels: [N1, N2, N3],
};
