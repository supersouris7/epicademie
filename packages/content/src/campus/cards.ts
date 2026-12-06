import type { CampusTable, CampusVisual } from '@epicademie/shared';
import { createRng, type Rng } from '../rng.ts';
import type { Campaign, CardDef, Journal, Term } from './model.ts';

/**
 * Fabrique de cartes des générateurs du Campus. Chaque carte a une seule bonne réponse et une conséquence visible pour
 * chaque mauvais choix ; les tests vérifient ces invariants sur 2 000 graines par générateur.
 */

/** Graine de la 1re campagne d'un niveau (le « scénario par défaut »). */
const DEFAULT_SEED = 1;
export const rngOf = (rng: Rng | null): Rng => rng ?? createRng(DEFAULT_SEED);

/** Nombre à la française (virgule décimale). */
export const fr = (n: number): string => String(Math.round(n * 100) / 100).replace('.', ',');

export interface Opt {
  readonly label: string;
  /** Conséquence visible quand on choisit cette option à tort. */
  readonly why?: string;
}

export interface Base {
  readonly id: string;
  readonly kind?: CardDef['kind'];
  readonly intro?: string | null;
  readonly table?: CampusTable | null;
  readonly visual?: CampusVisual | null;
  readonly prompt: string;
  readonly terms?: readonly Term[];
}

export const table = (caption: string, headers: string[], rows: (string | number)[][]): CampusTable => ({
  caption,
  headers,
  rows: rows.map((row) => row.map(String)),
});

const head = (base: Base, kind: CardDef['kind']) => ({
  id: base.id,
  kind: base.kind ?? kind,
  intro: base.intro ?? null,
  table: base.table ?? null,
  visual: base.visual ?? null,
  prompt: base.prompt,
  terms: base.terms ?? [],
});

/** Choix mélangés (ids a, b, c…) : une bonne option, au moins une mauvaise avec sa conséquence. */
export function choose(
  rng: Rng,
  base: Base,
  right: Opt,
  wrongs: readonly Opt[],
  kind: CardDef['kind'] = 'methode',
): CardDef {
  const items = rng.shuffle([{ ...right, ok: true }, ...wrongs.map((w) => ({ ...w, ok: false }))]);
  if (wrongs.length === 0) throw new Error(`aucun leurre : ${base.id}`);
  if (new Set(items.map((i) => i.label)).size !== items.length) throw new Error(`choix confondus : ${base.id}`);
  const consequences: Record<string, string> = {};
  let correct = '';
  const choices = items.map((item, i) => {
    const id = String.fromCharCode(97 + i);
    if (item.ok) correct = id;
    else if (item.why) consequences[id] = item.why;
    else throw new Error(`conséquence absente : ${base.id}`);
    return { id, label: item.label };
  });
  return { ...head(base, kind), choices, correct, consequences };
}

/** Carte de calcul ou de lecture : la bonne valeur et des leurres issus d'erreurs typiques, tous distincts. */
export function num(
  rng: Rng,
  base: Base,
  right: number,
  wrongs: readonly (readonly [number, string])[],
  unit = '',
): CardDef {
  const label = (n: number) => `${fr(n)}${unit}`;
  const all = [right, ...wrongs.map(([n]) => n)];
  if (new Set(all.map(label)).size !== all.length) throw new Error(`leurres confondus : ${base.id}`);
  if (all.some((n) => !Number.isFinite(n) || n <= 0)) throw new Error(`valeur non positive : ${base.id}`);
  return choose(
    rng,
    base,
    { label: label(right) },
    wrongs.map(([n, why]) => ({ label: label(n), why })),
    'calcul',
  );
}

/** Carte à catégories fixes (ordre d'affichage conservé) : `why` donne la conséquence de chaque mauvaise catégorie. */
export function sort(
  base: Base,
  cats: readonly { readonly id: string; readonly label: string }[],
  right: string,
  why: string | Readonly<Record<string, string>>,
  kind: CardDef['kind'] = 'tri',
): CardDef {
  const consequences: Record<string, string> = {};
  for (const c of cats) if (c.id !== right) consequences[c.id] = typeof why === 'string' ? why : (why[c.id] ?? '');
  return {
    ...head(base, kind),
    choices: cats.map((c) => ({ id: c.id, label: c.label })),
    correct: right,
    consequences,
  };
}

export const yesNo = (base: Base, right: 'vrai' | 'faux', why: string): CardDef =>
  sort(
    base,
    [
      { id: 'vrai', label: 'Vrai' },
      { id: 'faux', label: 'Faux' },
    ],
    right,
    why,
  );

/** Remettre des étiquettes dans l'ordre : réponse = identifiants séparés par des virgules. Étiquettes distinctes. */
export function order(rng: Rng, base: Base, inOrder: readonly string[], why: string): CardDef {
  if (new Set(inOrder).size !== inOrder.length) throw new Error(`étiquettes confondues : ${base.id}`);
  let shown = rng.shuffle(inOrder);
  for (let i = 0; i < 20 && shown.every((s, k) => s === inOrder[k]); i++) shown = rng.shuffle(inOrder);
  if (shown.every((s, k) => s === inOrder[k])) shown = [...inOrder.slice(1), inOrder[0] ?? ''];
  const ids = shown.map((_, i) => String.fromCharCode(97 + i));
  const idOf = (label: string) => ids[shown.indexOf(label)] ?? '';
  return {
    ...head(base, 'ordre'),
    choices: shown.map((label, i) => ({ id: ids[i] ?? '', label })),
    correct: inOrder.map(idOf).join(','),
    consequences: { '*': why },
  };
}

/** Rejette les tirages invalides (contraintes du générateur) : tire jusqu'à ce que `ok` soit vrai. */
export function draw<T>(make: () => T, ok: (value: T) => boolean = () => true): T {
  for (let i = 0; i < 500; i++) {
    const value = make();
    if (ok(value)) return value;
  }
  throw new Error('aucun tirage valide');
}

/** Réessaie un générateur de carte dont les leurres peuvent se confondre (nouveau tirage de l'aléa). */
export function retry<T>(make: () => T): T {
  let last: unknown;
  for (let i = 0; i < 200; i++) {
    try {
      return make();
    } catch (error) {
      last = error;
    }
  }
  throw last instanceof Error ? last : new Error('génération impossible');
}

export const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
] as const;

export const journal = (decided: string, basedOn: string): Journal => ({ decided, basedOn });

/** Générateur de campagne prêt à l'emploi : `null` = scénario par défaut, sinon tirage de la graine ; leurres confondus : nouveau tirage. */
export function gen(build: (rng: Rng) => Campaign): (rng: Rng | null) => Campaign {
  return (rng) => {
    const r = rngOf(rng);
    return retry(() => build(r));
  };
}

/** Élément d'une liste dont on sait qu'il existe (les générateurs construisent des listes de taille connue). */
export function nth<T>(list: readonly T[], index: number): T {
  const value = list[index];
  if (value === undefined) throw new Error(`élément absent : ${index}`);
  return value;
}

export function must<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('valeur absente');
  return value;
}
