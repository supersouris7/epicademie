import type { Rng } from '../rng.ts';
import type { Rich, Sens, Skill } from '../types.ts';
import { FAITS_COMPRENDRE_5E } from './comprendre-phrase-5e.donnees.ts';
import { FAITS_CONSTITUANTS_5E } from './constituants-5e.donnees.ts';
import { FAITS_FONCTIONS_4E } from './fonctions-4e.donnees.ts';
import { qcm } from './grammaire-5e-outils.ts';
import { at } from './outils.ts';
import type { Fait } from './phrases.donnees.ts';
import { FAITS_SUBORDINATION_4E } from './subordination-4e.donnees.ts';

/**
 * Outils et faits communs aux chapitres de grammaire de 3e. Les faits de programme sont les phrases du programme de
 * français du cycle 4 (BO n° 10 de 2026), classe de troisième ; les autres reprennent, mot pour mot, des faits déjà
 * enregistrés (Éduscol, Académie, CNRTL) pour les classes précédentes.
 */

const prog = (id: string, citation: string): Fait => ({ id, source: 'francais-cycle4-2026', citation });

const eduscol = (id: string, citation: string): Fait => ({ id, source: 'eduscol-grammaire-francais', citation });

const FAITS_PROGRAMME_3E: readonly Fait[] = [
  prog(
    'ponctuation-programme',
    'Employer à bon escient le point-virgule et la virgule dans des phrases aux structures plus complexes.',
  ),
  prog('emphatique-programme', 'Identifier la phrase de forme emphatique et ses différents modes de construction.'),
  eduscol(
    'emphatique-moyens',
    'La forme emphatique permet d’insister sur l’un des constituants de la phrase en le mettant en relief par l’un des trois moyens grammaticaux suivants : l’extraction, le détachement ou une combinaison de ces deux moyens.',
  ),
  eduscol('emphatique-latin', 'Le latin ne possédait pas de présentatif du type C’est… qui/que.'),
  prog(
    'sub-programme',
    'Comprendre les fonctions grammaticales des propositions subordonnées conjonctives et circonstancielles en évitant l’exhaustivité.',
  ),
  prog('relatif-programme', 'Comprendre le fonctionnement du pronom relatif.'),
  prog(
    'connecteurs-programme',
    'Employer des connecteurs logiques variés pour assurer la progression logique d’un texte.',
  ),
  prog(
    'fonctions-programme',
    'Consolider l’identification de différentes fonctions grammaticales dans des structures plus complexes (subordonnées complétives, circonstancielles et subordonnées relatives).',
  ),
  prog(
    'gv-programme',
    'Consolider l’identification du groupe verbal dans des structures plus complexes comprenant des subordonnées conjonctives ou des groupes prépositionnels.',
  ),
  prog(
    'gn-programme',
    'Consolider l’identification du groupe nominal étendu lorsqu’il comporte des structures plus complexes : subordonnées relatives, groupes prépositionnels et adjectivaux.',
  ),
];

const REPRISES: readonly (readonly Fait[])[] = [
  FAITS_SUBORDINATION_4E,
  FAITS_FONCTIONS_4E,
  FAITS_CONSTITUANTS_5E,
  FAITS_COMPRENDRE_5E,
];

/** Fait de 3e : programme de troisième, ou fait déjà enregistré pour une classe précédente. */
export const fait3e = (id: string): Fait => {
  const f = [...FAITS_PROGRAMME_3E, ...REPRISES.flat()].find((x) => x.id === id);
  if (!f) throw new Error(`fait inconnu : ${id}`);
  return f;
};

export const faits3e = (...ids: readonly string[]): Fait[] => ids.map(fait3e);

/** Phrase de « sens » (README §9) tirée d'un fait. */
export const sens3e = (type: Sens['type'], text: string, id: string): Sens => {
  const { source, citation } = fait3e(id);
  return { type, text, source, citation };
};

export interface Notion3e {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  /** Fait tiré du programme de 3e en premier, puis les autres faits cités. */
  readonly faits: readonly Fait[];
  readonly sens: readonly Sens[];
  readonly generate: Skill['generate'];
}

export const notion3e = (n: Notion3e): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 1,
  lesson: {
    memo: n.memo,
    source: `Programme de français du cycle 4 (BO n° 10 de 2026), 3e — « ${at(n.faits, 0).citation} »`,
    sources: [...new Set(n.faits.map((f) => f.source))],
  },
  sens: n.sens,
  generate: n.generate,
});

export interface Valeurs {
  /** Toutes les valeurs possibles, la bonne comprise. */
  readonly valeurs: readonly string[];
  /** Explication de l'erreur, pour chaque valeur. */
  readonly pourquoi: Readonly<Record<string, Rich>>;
  /** Nombre de mauvaises propositions montrées. */
  readonly nombre: number;
}

/** QCM sur une valeur : la bonne et quelques autres tirées de la liste, chacune avec son explication. */
export function choisirValeur(rng: Rng, bonne: string, v: Valeurs, c: Parameters<typeof qcm>[3]) {
  const autres = rng.shuffle(v.valeurs.filter((x) => x !== bonne)).slice(0, v.nombre);
  return qcm(
    rng,
    bonne,
    autres.map((x) => [x, v.pourquoi[x] ?? ''] as const),
    c,
  );
}
