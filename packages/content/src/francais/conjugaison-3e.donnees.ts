/**
 * Données du chapitre « Conjugaison » (3e) : table des formes lue dans les pages de conjugaison du CNRTL (la page
 * recopiée est aussi la citation du fait), faits du programme, phrases écrites pour l'exercice (aucun prénom).
 */
import type { Sens } from '../types.ts';
import { faitConjugaison6e } from './conjugaison-6e.donnees.ts';
import { PAGES } from './conjugaison-3e.pages.ts';
import { faitModes4e } from './modes-4e.donnees.ts';
import type { Fait } from './phrases.donnees.ts';
import { faitTemps4e } from './temps-passif-4e.donnees.ts';

// ───────────────────────── Les temps ─────────────────────────

export type Mode = 'indicatif' | 'conditionnel' | 'subjonctif' | 'impératif';

export const TEMPS_IDS = [
  'ind-present',
  'ind-passe-compose',
  'ind-imparfait',
  'ind-pqp',
  'ind-passe-simple',
  'ind-passe-anterieur',
  'ind-futur',
  'ind-futur-anterieur',
  'cond-present',
  'cond-passe',
  'subj-present',
  'subj-passe',
  'subj-imparfait',
  'subj-pqp',
  'imp-present',
] as const;
export type TempsId = (typeof TEMPS_IDS)[number];

export interface TempsInfo {
  readonly id: TempsId;
  readonly mode: Mode;
  readonly nom: string;
  /** Une règle de reconnaissance, en une proposition qui commence par « le » ou « l’ ». */
  readonly marque: string;
}

export const TEMPS: Readonly<Record<TempsId, TempsInfo>> = {
  'ind-present': {
    id: 'ind-present',
    mode: 'indicatif',
    nom: 'présent',
    marque: 'le présent s’écrit en un mot, sans auxiliaire ni marque de passé ou de futur',
  },
  'ind-passe-compose': {
    id: 'ind-passe-compose',
    mode: 'indicatif',
    nom: 'passé composé',
    marque: 'le passé composé s’écrit en deux mots : l’auxiliaire au présent et le participe passé',
  },
  'ind-imparfait': {
    id: 'ind-imparfait',
    mode: 'indicatif',
    nom: 'imparfait',
    marque: 'l’imparfait a la marque -ai- (-ais, -ait, -aient) ou -i- (-ions, -iez) devant la terminaison',
  },
  'ind-pqp': {
    id: 'ind-pqp',
    mode: 'indicatif',
    nom: 'plus-que-parfait',
    marque: 'le plus-que-parfait s’écrit en deux mots : l’auxiliaire à l’imparfait et le participe passé',
  },
  'ind-passe-simple': {
    id: 'ind-passe-simple',
    mode: 'indicatif',
    nom: 'passé simple',
    marque: 'le passé simple s’écrit en un mot, avec des terminaisons comme -a, -it, -ut, -èrent ou -irent',
  },
  'ind-passe-anterieur': {
    id: 'ind-passe-anterieur',
    mode: 'indicatif',
    nom: 'passé antérieur',
    marque: 'le passé antérieur s’écrit en deux mots : l’auxiliaire au passé simple et le participe passé',
  },
  'ind-futur': {
    id: 'ind-futur',
    mode: 'indicatif',
    nom: 'futur simple',
    marque: 'le futur simple a la marque -r- devant la terminaison (-rai, -ras, -ra, -rons, -rez, -ront)',
  },
  'ind-futur-anterieur': {
    id: 'ind-futur-anterieur',
    mode: 'indicatif',
    nom: 'futur antérieur',
    marque: 'le futur antérieur s’écrit en deux mots : l’auxiliaire au futur simple et le participe passé',
  },
  'cond-present': {
    id: 'cond-present',
    mode: 'conditionnel',
    nom: 'présent',
    marque: 'le conditionnel présent a la marque -r- suivie des terminaisons de l’imparfait (-rais, -rait, -rions)',
  },
  'cond-passe': {
    id: 'cond-passe',
    mode: 'conditionnel',
    nom: 'passé',
    marque: 'le conditionnel passé s’écrit en deux mots : l’auxiliaire au conditionnel présent et le participe passé',
  },
  'subj-present': {
    id: 'subj-present',
    mode: 'subjonctif',
    nom: 'présent',
    marque: 'le subjonctif présent suit souvent « que » et prend les terminaisons -e, -es, -e, -ions, -iez, -ent',
  },
  'subj-passe': {
    id: 'subj-passe',
    mode: 'subjonctif',
    nom: 'passé',
    marque: 'le subjonctif passé s’écrit en deux mots : l’auxiliaire au subjonctif présent et le participe passé',
  },
  'subj-imparfait': {
    id: 'subj-imparfait',
    mode: 'subjonctif',
    nom: 'imparfait',
    marque: 'le subjonctif imparfait a des formes en -sse, -ssions, -ssiez, -ssent et un accent circonflexe à « il »',
  },
  'subj-pqp': {
    id: 'subj-pqp',
    mode: 'subjonctif',
    nom: 'plus-que-parfait',
    marque:
      'le subjonctif plus-que-parfait s’écrit en deux mots : l’auxiliaire au subjonctif imparfait (eusse, fusse) et le participe passé',
  },
  'imp-present': {
    id: 'imp-present',
    mode: 'impératif',
    nom: 'présent',
    marque: 'l’impératif présent n’a pas de sujet écrit et donne un ordre',
  },
};

const voyelleMode = (m: Mode) => m === 'indicatif' || m === 'impératif';

/** « présent de l’indicatif », « passé du subjonctif »… */
export const libelle = (id: TempsId): string => {
  const t = TEMPS[id];
  return `${t.nom} ${voyelleMode(t.mode) ? 'de l’' : 'du '}${t.mode}`;
};

/** « au présent de l’indicatif », « à l’imparfait de l’indicatif »… */
export const libelleAvecPrep = (id: TempsId): string => {
  const l = libelle(id);
  return /^[aeéiouh]/.test(l) ? `à l’${l}` : `au ${l}`;
};

const sansAccents = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');

/** Écritures acceptées pour le mode et le temps d'un verbe (accents facultatifs). */
export const ecrituresTemps = (id: TempsId): string[] => {
  const t = TEMPS[id];
  const base = [
    libelle(id),
    `${t.mode} ${t.nom}`,
    `${t.nom} ${t.mode}`,
    `${t.mode}, ${t.nom}`,
    `${t.nom}, ${t.mode}`,
    ...(t.mode === 'indicatif' ? [t.nom] : []),
  ];
  return [...new Set(base.flatMap((b) => [b, sansAccents(b)]))];
};

// ───────────────────────── La table des formes ─────────────────────────

export type Verbe = keyof typeof PAGES;
export const VERBES = Object.keys(PAGES) as Verbe[];

/** Une forme conjuguée : la personne (0 à 5 : je, tu, il, nous, vous, ils) et ses écritures (la première est montrée). */
export interface Forme {
  readonly p: number;
  readonly variantes: readonly string[];
}

const ORDRE: readonly (readonly [string, TempsId | null])[] = [
  ['Indicatif', null],
  ['Présent', 'ind-present'],
  ['Passé composé', 'ind-passe-compose'],
  ['Imparfait', 'ind-imparfait'],
  ['Plus-que-parfait', 'ind-pqp'],
  ['Passé simple', 'ind-passe-simple'],
  ['Passé antérieur', 'ind-passe-anterieur'],
  ['Futur simple', 'ind-futur'],
  ['Futur antérieur', 'ind-futur-anterieur'],
  ['Subjonctif', null],
  ['Présent', 'subj-present'],
  ['Passé', 'subj-passe'],
  ['Imparfait', 'subj-imparfait'],
  ['Plus-que-parfait', 'subj-pqp'],
  ['Conditionnel', null],
  ['Présent', 'cond-present'],
  ['Passé', 'cond-passe'],
  ['Impératif', null],
  ['Présent', 'imp-present'],
  ['Passé', null],
];

const DEBUTS = new Set(['je', 'tu', 'il/elle/on', 'nous', 'vous', 'ils/elles', 'que', 'qu’il/elle/on', 'qu’ils/elles']);
const PERSONNE: Readonly<Record<string, number>> = {
  je: 0,
  tu: 1,
  'il/elle/on': 2,
  'qu’il/elle/on': 2,
  nous: 3,
  vous: 4,
  'ils/elles': 5,
  'qu’ils/elles': 5,
};

/** Les six formes d'un temps : « je finis tu finis… », « que je finisse… ». */
function sixFormes(segment: string): Forme[] {
  const groupes: string[][] = [];
  let apresQue = false;
  for (const mot of segment.split(' ')) {
    if (!apresQue && (DEBUTS.has(mot) || mot.startsWith('j’'))) groupes.push([mot]);
    else groupes[groupes.length - 1]?.push(mot);
    apresQue = mot === 'que';
  }
  return groupes.map((g) => {
    const mots = g.filter((m) => m !== 'que');
    const [sujet = '', ...suite] = mots;
    const p = sujet.startsWith('j’') ? 0 : (PERSONNE[sujet] ?? PERSONNE[sujet.replace(/^que /, '')] ?? -1);
    const reste = sujet.startsWith('j’') ? [sujet.slice(2), ...suite] : suite;
    return { p, variantes: reste.join(' ').split(' ou ') };
  });
}

/** L'impératif présent : « tu », « nous », « vous » (une page peut n'en donner aucun). */
function impératif(segment: string): Forme[] {
  const groupes: string[][] = [];
  let apresOu = false;
  for (const mot of segment.split(' ').filter((m) => m !== '')) {
    if (mot === 'ou') apresOu = true;
    else if (apresOu) {
      groupes[groupes.length - 1]?.push(mot);
      apresOu = false;
    } else groupes.push([mot]);
  }
  return groupes.map((g, i) => ({ p: [1, 3, 4][i] ?? -1, variantes: g }));
}

function lire(page: string): Partial<Record<TempsId, Forme[]>> {
  const reperes: { id: TempsId | null; debut: number; fin: number }[] = [];
  let curseur = 0;
  for (const [titre, id] of ORDRE) {
    let i = page.indexOf(`${titre} `, curseur);
    while (i > 0 && page[i - 1] !== ' ') i = page.indexOf(`${titre} `, i + 1);
    // Un verbe sans impératif présent (pouvoir) n'a pas de titre « Présent » sous « Impératif ».
    if (i < 0 && id === 'imp-present') continue;
    if (i < 0) throw new Error(`titre introuvable : ${titre}`);
    reperes.push({ id, debut: i + titre.length, fin: page.length });
    curseur = i + titre.length;
    const avant = reperes[reperes.length - 2];
    if (avant) avant.fin = i;
  }
  const table: Partial<Record<TempsId, Forme[]>> = {};
  for (const r of reperes) {
    if (r.id === null) continue;
    const segment = page.slice(r.debut, r.fin).trim();
    table[r.id] = r.id === 'imp-present' ? impératif(segment) : sixFormes(segment);
  }
  return table;
}

export const TABLE: Readonly<Record<Verbe, Partial<Record<TempsId, Forme[]>>>> = Object.fromEntries(
  VERBES.map((v) => [v, lire(PAGES[v])]),
) as Record<Verbe, Partial<Record<TempsId, Forme[]>>>;

export const formes = (v: Verbe, t: TempsId): readonly Forme[] => TABLE[v][t] ?? [];

/** La forme d'une personne à un temps (échec franc si elle n'existe pas). */
export function forme(v: Verbe, t: TempsId, p: number): Forme {
  const f = formes(v, t).find((x) => x.p === p);
  if (!f) throw new RangeError(`forme absente : ${v} ${t} ${p}`);
  return f;
}

export const texteForme = (v: Verbe, t: TempsId, p: number): string => forme(v, t, p).variantes[0] ?? '';

/** Verbes dont l'impératif s'emploie couramment (pas « dois », « veux » ni « sache »). */
export const IMPERATIF_SUR: readonly Verbe[] = [
  'chanter',
  'finir',
  'partir',
  'être',
  'avoir',
  'aller',
  'faire',
  'dire',
  'venir',
  'voir',
  'prendre',
  'mettre',
  'tenir',
];

// ───────────────────────── Écrire une phrase ─────────────────────────

export type Genre = 'm' | 'f';
export const VOYELLE = /^[aeiouyàâäéèêëîïôöùûüh]/i;

/** Sujet écrit devant la forme ; « que » ou « qu’ » devant le sujet au subjonctif. */
export function sujetEcrit(p: number, reste: string, genre: Genre, que: boolean): string {
  const elide = VOYELLE.test(reste);
  switch (p) {
    case 0:
      return que ? (elide ? 'que j’' : 'que je ') : elide ? 'j’' : 'je ';
    case 1:
      return que ? 'que tu ' : 'tu ';
    case 2:
      return que ? `qu’${genre === 'm' ? 'il' : 'elle'} ` : `${genre === 'm' ? 'il' : 'elle'} `;
    case 3:
      return que ? 'que nous ' : 'nous ';
    case 4:
      return que ? 'que vous ' : 'vous ';
    default:
      return que ? `qu’${genre === 'm' ? 'ils' : 'elles'} ` : `${genre === 'm' ? 'ils' : 'elles'} `;
  }
}

export const majuscule = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Ce que le verbe construit après lui : valable à tous les temps et à toutes les personnes. */
export const SUITES: Readonly<Record<Verbe, string>> = {
  chanter: 'une chanson',
  finir: 'le travail',
  partir: 'de la maison',
  être: 'à l’heure',
  avoir: 'confiance',
  aller: 'au marché',
  faire: 'un gâteau',
  dire: 'la vérité',
  venir: 'à la fête',
  pouvoir: 'sortir',
  voir: 'le film',
  vouloir: 'un gâteau',
  prendre: 'le bus',
  savoir: 'la réponse',
  mettre: 'la table',
  tenir: 'bon',
  devoir: 'partir',
};

/** Verbes conjugués avec « être » aux temps composés : la page donne le masculin. */
export const AVEC_ETRE: readonly Verbe[] = ['aller', 'venir', 'partir'];
export const COMPOSES: readonly TempsId[] = [
  'ind-passe-compose',
  'ind-pqp',
  'ind-passe-anterieur',
  'ind-futur-anterieur',
  'cond-passe',
  'subj-passe',
  'subj-pqp',
];
export const estCompose = (t: TempsId): boolean => COMPOSES.includes(t);

/** Genre à donner au sujet de la 3e personne (le masculin seul avec « être », faute d'accord sur la page). */
export const genreSur = (v: Verbe, t: TempsId, voulu: Genre): Genre =>
  AVEC_ETRE.includes(v) && estCompose(t) ? 'm' : voulu;

const GROUPE: Readonly<Record<TempsId, string>> = {
  'ind-present': 'ind',
  'ind-passe-compose': 'ind',
  'ind-imparfait': 'ind',
  'ind-pqp': 'ind',
  'ind-passe-simple': 'ind',
  'ind-passe-anterieur': 'ind',
  'ind-futur': 'ind',
  'ind-futur-anterieur': 'ind',
  'cond-present': 'ind',
  'cond-passe': 'ind',
  'subj-present': 'subj',
  'subj-passe': 'subj',
  'subj-imparfait': 'subj',
  'subj-pqp': 'subj',
  'imp-present': 'imp',
};

/** Vrai si une autre forme du même groupe de temps s'écrit pareil à cette personne (« il finit » : présent ou passé simple). */
export function ambigu(v: Verbe, t: TempsId, p: number): boolean {
  const reste = forme(v, t, p).variantes;
  return TEMPS_IDS.some(
    (autre) =>
      autre !== t &&
      GROUPE[autre] === GROUPE[t] &&
      formes(v, autre).some((f) => f.p === p && f.variantes.some((x) => reste.includes(x))),
  );
}

/** Préambule de la phrase au subjonctif, selon le temps (la phrase n'en dit pas plus). */
const AMORCES: Readonly<Partial<Record<TempsId, string>>> = {
  'subj-present': 'Il faut ',
  'subj-passe': 'Il est possible ',
  'subj-imparfait': 'Il fallait ',
  'subj-pqp': 'Il aurait fallu ',
};

export interface PhraseTemps {
  readonly phrase: string;
  /** Le verbe tel qu'il est écrit dans la phrase (« a fini », « finisse », « Finis »), sans le sujet. */
  readonly ecrit: string;
  /** Le verbe en minuscules, pour les consignes. */
  readonly verbe: string;
  /** La phrase, le verbe entre guillemets. */
  readonly marquee: string;
}

/** Phrase simple qui contient le verbe au temps demandé. */
export function phraseTemps(v: Verbe, t: TempsId, p: number, genre: Genre): PhraseTemps {
  const g = genreSur(v, t, genre);
  const verbe = texteForme(v, t, p);
  const suite = SUITES[v];
  const amorce = AMORCES[t];
  const avant = t === 'imp-present' ? '' : majuscule(`${amorce ?? ''}${sujetEcrit(p, verbe, g, amorce !== undefined)}`);
  const ecrit = t === 'imp-present' ? majuscule(verbe) : verbe;
  const apres = t === 'imp-present' ? ` ${suite} !` : ` ${suite}.`;
  return { phrase: `${avant}${ecrit}${apres}`, ecrit, verbe, marquee: `${avant}« ${ecrit} »${apres}` };
}

/** Écritures acceptées pour une forme : seule, avec le sujet, avec « que » ; accents facultatifs si cela ne confond rien. */
export function acceptees(v: Verbe, t: TempsId, p: number): string[] {
  const toutes = new Set(TEMPS_IDS.flatMap((id) => formes(v, id).flatMap((f) => f.variantes)));
  const subj = GROUPE[t] === 'subj';
  const base = forme(v, t, p).variantes.flatMap((x) => {
    const sans = sansAccents(x);
    return sans !== x && !toutes.has(sans) ? [x, sans] : [x];
  });
  const sujets = (x: string): string[] => {
    if (t === 'imp-present') return [];
    const genres: Genre[] = p === 2 || p === 5 ? ['m', 'f'] : ['m'];
    const nus = genres.map((g) => sujetEcrit(p, x, g, false));
    const avecQue = subj ? genres.map((g) => sujetEcrit(p, x, g, true)) : [];
    const on = p === 2 ? ['on ', ...(subj ? ['qu’on '] : [])] : [];
    return [...nus, ...avecQue, ...on].map((s) => `${s}${x}`);
  };
  return [...new Set([...base, ...base.flatMap(sujets)])];
}

// ───────────────────────── Faits ─────────────────────────

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const prog2020 = fait('cycle4-2020');

const REGLES: readonly Fait[] = [
  prog('c3-identifier', 'Identifier tous les temps connus dans un texte en raisonnant sur la morphologie des verbes.'),
  prog('c3-subjonctif', 'Employer et identifier le présent et le passé du subjonctif à l’écrit et à l’oral.'),
  prog('c3-subjonctif-passe', 'Connaitre la morphologie du passé du subjonctif.'),
  prog(
    'c3-irreguliers',
    'Maitriser la conjugaison des verbes réguliers et des principaux verbes irréguliers en fonction de la variation de leur radical sans viser l’exhaustivité.',
  ),
  prog2020(
    'c3-2020-liste',
    "Mémoriser le présent, l’imparfait, le futur, le passé simple, le passé composé, le plus-que-parfait, le futur antérieur et le passé antérieur de l’indicatif, le présent et le passé du conditionnel, l'impératif présent, le présent, le passé, l’imparfait et le plus-que-parfait du subjonctif à toutes les personnes",
  ),
  prog2020('c3-2020-sens', 'Mettre en évidence le lien entre le temps employé et le sens.'),
  prog2020(
    'c3-2020-composes',
    'Construire les temps composés ; connaître les formes du participe passé des verbes (é, i, u et formes avec consonne finale).',
  ),
  prog2020(
    'c3-2020-irreguliers',
    'les verbes irréguliers du 3e groupe : faire, aller, dire, venir, pouvoir, voir, vouloir, prendre, savoir, falloir, valoir.',
  ),
];

/** Un fait par verbe : la page de conjugaison du CNRTL, telle que la table la lit. */
const PAGES_FAITS: readonly Fait[] = VERBES.map((v) =>
  fait(`cnrtl-conj-${sansAccents(v)}`)(`c3-conj-${sansAccents(v)}`, PAGES[v]),
);

const REPRISES = ['c6-marque-temps', 'c6-pc', 'c6-pqp', 'c6-forme-composee'] as const;
const REPRISES_4E = ['f4-formation', 'f4-pa-modele', 'f4-fa-modele', 'f4-cp-modele'] as const;
const REPRISES_MODES = ['subj-modales', 'subj-liste', 'aspect-accompli', 'irr-radicaux', 'irr-trois'] as const;

export const FAITS_CONJUGAISON_3E: readonly Fait[] = [...REGLES, ...PAGES_FAITS];

export const faitConjugaison3e = (id: string): Fait => {
  const f = FAITS_CONJUGAISON_3E.find((x) => x.id === id);
  if (f) return f;
  if ((REPRISES as readonly string[]).includes(id)) return faitConjugaison6e(id);
  if ((REPRISES_4E as readonly string[]).includes(id)) return faitTemps4e(id);
  if ((REPRISES_MODES as readonly string[]).includes(id)) return faitModes4e(id);
  throw new Error(`fait inconnu : ${id}`);
};
export const faitsConjugaison3e = (...ids: readonly string[]): Fait[] => ids.map(faitConjugaison3e);
export const faitsVerbes = (verbes: readonly Verbe[]): Fait[] =>
  verbes.map((v) => faitConjugaison3e(`c3-conj-${sansAccents(v)}`));

const sens = (type: Sens['type'], text: string, id: string): Sens => {
  const { source, citation } = faitConjugaison3e(id);
  return { type, text, source, citation };
};

export const SENS_CONJUGAISON_3E = {
  identifier: [
    sens(
      'usage',
      'Reconnaître le temps d’un verbe aide à comprendre quand se passe l’action d’un texte.',
      'c3-2020-sens',
    ),
  ],
  subjonctif: [sens('savais-tu', 'Le subjonctif sert à dire un souhait, un regret ou un doute.', 'subj-modales')],
  subjonctifPasse: [
    sens(
      'savais-tu',
      'Les temps composés, comme le passé du subjonctif, montrent une action achevée.',
      'aspect-accompli',
    ),
  ],
  irreguliers: [
    sens('savais-tu', 'Un verbe irrégulier change souvent de radical selon le temps et la personne.', 'irr-radicaux'),
  ],
} as const;

// ───────────────────────── Banques de phrases ─────────────────────────

/** Début de phrase qui appelle le subjonctif présent. `je` : la phrase commence par « Je » (le sujet du verbe n'est pas « je »). */
export interface Declencheur {
  readonly texte: string;
  readonly je: boolean;
}
export const DECLENCHEURS: readonly Declencheur[] = [
  { texte: 'Il faut', je: false },
  { texte: 'Il est important', je: false },
  { texte: 'Il vaut mieux', je: false },
  { texte: 'Il est préférable', je: false },
  { texte: 'Je veux', je: true },
  { texte: 'Je souhaite', je: true },
  { texte: 'Mes parents exigent', je: false },
];

/** Début de phrase qui admet le subjonctif passé comme le subjonctif présent. */
export const DECLENCHEURS_PASSE: readonly string[] = [
  'Je suis content',
  'Il est dommage',
  'Il est possible',
  'Je regrette',
];

export const INDICES_PASSE: readonly string[] = ['hier', 'la semaine dernière', 'avant-hier'];
export const INDICES_PRESENT: readonly string[] = ['en ce moment', 'en ce moment même'];

/** Sujets de la 3e personne dont le genre et le nombre sont connus. */
export interface SujetAccord {
  readonly texte: string;
  readonly p: 2 | 5;
  readonly genre: Genre;
}
export const SUJETS_ACCORD: readonly SujetAccord[] = [
  { texte: 'mon frère', p: 2, genre: 'm' },
  { texte: 'ma cousine', p: 2, genre: 'f' },
  { texte: 'mes amis', p: 5, genre: 'm' },
  { texte: 'mes amies', p: 5, genre: 'f' },
];

export const VERBES_IRREGULIERS: readonly Verbe[] = [
  'aller',
  'faire',
  'dire',
  'venir',
  'pouvoir',
  'voir',
  'vouloir',
  'prendre',
  'savoir',
  'tenir',
  'mettre',
  'devoir',
  'être',
  'avoir',
];

export const TEMPS_IRREGULIERS: readonly TempsId[] = [
  'ind-present',
  'ind-imparfait',
  'ind-futur',
  'cond-present',
  'ind-passe-simple',
  'subj-present',
];

/** Début de phrase qui situe le temps (pour le texte à trous des verbes irréguliers). */
export const CADRES_TEMPS: Readonly<Record<string, string>> = {
  'ind-present': 'En ce moment,',
  'ind-imparfait': 'Autrefois,',
  'ind-futur': 'Demain,',
  'cond-present': 'À ta place,',
  'ind-passe-simple': 'Soudain,',
  'subj-present': 'Il faut',
};
