import { describe, expect, it } from 'vitest';
import { allSkillEntries, generate } from './catalog.ts';

/**
 * Progression des nombres (signalements des joueurs) : dans les notions de calcul, les niveaux 1 et 2 restent
 * faisables de tête (petits entiers, peu de chiffres) ; les grands nombres viennent aux niveaux 3 et suivants.
 * On mesure, sur de nombreuses graines, le plus grand nombre de l'énoncé et de la réponse.
 */
interface Seuil {
  /** Plus grand nombre lu dans l'énoncé, aux niveaux 1 et 2. */
  readonly enonce: readonly [number, number];
  /** Plus grande réponse numérique, aux niveaux 1 et 2. */
  readonly reponse: readonly [number, number];
  /** Chiffres significatifs tolérés dans l'énoncé (par défaut 2 au niveau 1, 3 au niveau 2). */
  readonly sig?: readonly [number, number];
}

/** Collège : tables jusqu'à 12 × 12, nombres de deux chiffres, un peu plus au niveau 2. */
const DEFAUT: Seuil = { enonce: [150, 300], reponse: [500, 1000] };
/** CM1-CM2 : nombres jusqu'à trois chiffres. */
const PRIMAIRE: Seuil = { enonce: [1000, 1000], reponse: [1000, 2000] };

/** Types de notions de calcul (premier motif reconnu), avec un seuil adapté à ce que « de tête » veut dire. */
const TYPES: readonly { type: string; motif: RegExp; seuil: Seuil | null }[] = [
  // Numération, lecture des grands nombres, ordres de grandeur : les grands nombres sont l'objet même de la notion.
  {
    type: 'numeration',
    motif:
      /demi-droite|comparer-entiers|lire-nombres|valeur-chiffre|-rang|grands-nombres|estimer|unites-numeration|ecritures-decimales|notation-scientifique|puissances-10/,
    seuil: null,
  },
  // Techniques posées par écrit : la taille est celle du calcul posé, pas du calcul mental.
  { type: 'pose', motif: /multiplication-posee|produit-decimaux|proportionnalite-|echelles/, seuil: null },
  // Décalages de virgule : ce sont les chiffres significatifs qui comptent, pas la taille du nombre.
  {
    type: 'decalage',
    motif: /fois-10|fois-dizaines|fois-rangs|fractions?-decimales?/,
    seuil: { enonce: [1000, 1000], reponse: [100000, 100000] },
  },
  // Carrés et racines : on connaît les carrés jusqu'à 15².
  { type: 'carres', motif: /racine|carre|puissance/, seuil: { enonce: [225, 225], reponse: [1000, 1000] } },
  // Critères de divisibilité, multiples, nombres premiers : on s'exerce sur des nombres de trois chiffres.
  {
    type: 'divisibilite',
    motif: /divisib|multiples|premier|decomposition|irreductible|simplifier/,
    seuil: { enonce: [300, 1000], reponse: [500, 1000], sig: [3, 4] },
  },
  // Distributivité (9 × 103 = 9 × 100 + 9 × 3) : le grand nombre est proche d'une centaine, c'est l'astuce.
  {
    type: 'distributivite',
    motif: /distributivite/,
    seuil: { enonce: [150, 300], reponse: [1000, 1000], sig: [3, 3] },
  },
];

const EXCLUS =
  /angle|aire|volume|disque|sphere|thales|trigo|pythag|cercle|para|triangle|symetrie|milieux|pyramide|cone|mediane|etendue|quartile|moyenne|diagramme|effectifs|graph|interpreter|motifs|blocs|boucle|repeter|conditionn|proba|faces|filtrer|frequences|stabilisation|conversion|lire|independantes|deux-epreuves|reunion|affine|image|structurer|variable|fonction|bissectrice|conservation|proprietes|encadrer|equation/;

/** Chiffres significatifs d'un nombre écrit (zéros de tête et de queue ignorés) : 400 → 1, 437,5 → 4. */
const significatifs = (n: number): number =>
  String(n).replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length || 1;

/** Au-delà de ce nombre de chiffres significatifs, un grand nombre n'est plus « de tête » (niveau 1, niveau 2). */
const SIGNIFICATIFS: readonly [number, number] = [2, 3];

const nombres = (s: string): number[] =>
  [
    ...s
      .replace(/(\d)[\u00a0\u202f ](\d{3})(?!\d)/g, '$1$2')
      .replace(/\{(\d+)\/(\d+)\}/g, ' $1 $2 ')
      .matchAll(/\d+(?:,\d+)?/g),
  ].map((m) => parseFloat(m[0].replace(',', '.')));

const SEEDS = 150;

function seuilDe(id: string, _mental: boolean, grade: string): { type: string; seuil: Seuil } | null {
  if (id.includes('-boss-')) return null;
  for (const t of TYPES) if (t.motif.test(id)) return t.seuil ? { type: t.type, seuil: t.seuil } : null;
  if (EXCLUS.test(id)) return null;
  if (grade === 'cm1' || grade === 'cm2') return { type: 'calcul (primaire)', seuil: PRIMAIRE };
  return { type: 'calcul', seuil: DEFAUT };
}

/** Notions de calcul dont les niveaux 1-2 dépassent le seuil de leur type (exemple de question à l'appui). */
export function depassements(): { id: string; level: number; mesure: string; exemple: string }[] {
  const out: { id: string; level: number; mesure: string; exemple: string }[] = [];
  for (const e of allSkillEntries()) {
    const skill = (e as { skill: { id: string; mental?: true } }).skill;
    const chapter = (e as { chapter: { subject: string; grade: string } }).chapter;
    if (chapter.subject !== 'maths') continue;
    const regle = seuilDe(skill.id, skill.mental === true, chapter.grade);
    if (!regle) continue;
    for (const level of [1, 2] as const) {
      let pire = 0;
      let mesure = '';
      let exemple = '';
      for (let s = 1; s <= SEEDS; s++) {
        const q = generate(skill.id, level, s * 7919);
        const enonce = Math.max(
          0,
          ...nombres(q.prompt).filter((n) => significatifs(n) > (regle.seuil.sig ?? SIGNIFICATIFS)[level - 1]!),
        );
        const a = q.answer;
        const rep = a.kind === 'number' ? Math.abs(a.value.n / a.value.d) : 0;
        const exces = Math.max(enonce / regle.seuil.enonce[level - 1]!, rep / regle.seuil.reponse[level - 1]!);
        if (exces > 1 && exces > pire) {
          pire = exces;
          mesure = enonce / regle.seuil.enonce[level - 1]! > 1 ? `énoncé ${enonce}` : `réponse ${rep}`;
          exemple = q.prompt;
        }
      }
      if (pire > 1) out.push({ id: skill.id, level, mesure: `${regle.type} ${mesure}`, exemple });
    }
  }
  return out;
}

describe('progression des nombres (niveaux 1 et 2 faisables de tête)', () => {
  it('aucune notion de calcul ne dépasse son seuil aux niveaux 1 et 2', () => {
    const d = depassements();
    expect(d.map((x) => `${x.id} N${x.level} ${x.mesure} : ${x.exemple}`)).toEqual([]);
  });
});
