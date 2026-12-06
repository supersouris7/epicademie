import { fileURLToPath } from 'node:url';

/** Planches des sprites de combat (fichiers copiés dans assets-src/originals, voir combat-sprites.ts). */

export interface CombatSheet {
  readonly cols: number;
  readonly rows: number;
  /** Résolution de la planche par rapport aux autres du personnage (1 = même échelle de dessin). */
  readonly resolution?: number;
}

export interface CombatJob {
  /** Dossier de sortie : public/assets/combat/<hero>/. */
  readonly hero: string;
  readonly anim: string;
  readonly file: string;
  readonly sheet: CombatSheet;
  /** Planche de têtes : noms des 12 expressions (un fichier head-<nom>.webp chacun) au lieu d'une bande. */
  readonly heads?: readonly string[];
}

const orig = (path: string) => fileURLToPath(new URL(`../../assets-src/originals/${path}.png`, import.meta.url));
const GRID: CombatSheet = { cols: 4, rows: 2 };
const HEADS: CombatSheet = { cols: 4, rows: 3 };

/** Planches d'un héros : animations en bande, gestes (poses de dialogue) ; les têtes de Pixel sont découpées aussi. */
const hero = (id: string, anims: Readonly<Record<string, string | [string, CombatSheet]>>): CombatJob[] =>
  Object.entries(anims).map(([anim, f]) => {
    const [name, sheet] = Array.isArray(f) ? f : [f, GRID];
    return { hero: id, anim, file: orig(`characters/${id}/combat/${name}`), sheet };
  });

export const PIXEL_HEADS = [
  'confiant',
  'rire',
  'enthousiaste',
  'joie',
  'determine',
  'clin-oeil',
  'surprise',
  'reflexion',
  'affection',
  'colere',
  'triste',
  'etourdi',
] as const;

/** Têtes du Sorcier π (cadrage serré), dans l'ordre de la planche. */
export const SORCIER_HEADS = [
  'joie',
  'rire',
  'surprise',
  'moqueur',
  'colere',
  'clin-oeil',
  'perplexe',
  'mefiant',
  'affection',
  'furieux',
  'triste',
  'etourdi',
] as const;

export const COMBAT_JOBS: readonly CombatJob[] = [
  ...hero('alex', {
    attente: 'attente',
    course: 'course',
    attaque: ['attaque', { ...GRID, resolution: 0.78 }],
    bouclier: 'bouclier',
    ko: 'ko',
    victoire: 'victoire',
    gestes: 'gestes',
  }),
  ...hero('lina', {
    attente: 'attente',
    course: 'course',
    attaque: 'attaque',
    bouclier: 'bouclier',
    touche: 'touche',
    ko: 'ko',
    victoire: 'victoire',
    gestes: 'gestes',
  }),
  ...hero('pixel', {
    attente: 'attente',
    course: 'course',
    attaque: 'attaque',
    bouclier: 'bouclier',
    touche: 'touche',
    ko: 'ko',
    victoire: 'victoire',
    gestes: 'gestes',
  }),
  { hero: 'pixel', anim: 'tetes', file: orig('characters/pixel/combat/tetes'), sheet: HEADS, heads: PIXEL_HEADS },
  {
    hero: 'sorcier-pi',
    anim: 'tetes',
    file: orig('bosses/sorcier-pi/combat/tetes-serrees'),
    sheet: HEADS,
    heads: SORCIER_HEADS,
  },
  ...['attente', 'course', 'attaque', 'bouclier', 'ko', 'victoire', 'gestes'].map((anim): CombatJob => ({
    hero: 'sorcier-pi',
    anim,
    file: orig(`bosses/sorcier-pi/combat/${anim}`),
    sheet: GRID,
  })),
];
