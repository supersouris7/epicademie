import { choice, type Option } from '../../build.ts';
import { fmt, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { AnswerSpec, ClozeBlank, Rich, Sens, SensType } from '../../types.ts';

/* Puissances et calcul littéral (lot ma-5e-n04) : outils communs et « sens », cités mot pour mot du programme. */

const sens = (type: SensType, text: string, citation: string): Sens => ({
  type,
  text,
  source: 'maths-cycle4-2026',
  citation,
});

export const SENS_N04 = {
  repetitions: sens(
    'usage',
    'Une puissance écrit en court un produit répété, utile pour compter ce qui se répète.',
    'un produit itéré, comme le comptage de situations répétitives',
  ),
  cote: sens(
    'usage',
    'Les carrés aident à trouver la longueur du côté d’un carré dont tu connais l’aire.',
    'longueur du côté d’un carré d’aire donnée',
  ),
  grandsNombres: sens(
    'metier',
    'En astronomie ou en informatique, de très grands nombres s’écrivent avec des puissances de dix.',
    'L’apprentissage des puissances de dix prend appui sur des grands nombres issus de domaines scientifiques ou technologiques tels que l’astronomie, les sciences physiques, l’informatique',
  ),
  generaliser: sens(
    'usage',
    'Le calcul avec des lettres sert à généraliser : une seule règle pour toutes les étapes.',
    'Son objectif principal est de permettre la généralisation, la démonstration et la modélisation',
  ),
  lettres: sens(
    'savais-tu',
    'Une lettre peut nommer un point, un volume, ou un nombre qui change dans une formule.',
    'comme désignation d’un objet mathématique (exemple : le point A, le nombre π, le volume V, etc.) ou encore comme variable dans des formules',
  ),
  validation: sens(
    'usage',
    'Remplacer la lettre par un nombre t’aide à vérifier une expression que tu as trouvée.',
    'tout en restant connecté à celui-ci afin d’assurer une validation des expressions obtenues',
  ),
  egal: sens(
    'savais-tu',
    'Le signe = peut annoncer un résultat, une égalité à compléter ou une valeur qu’on attribue.',
    'différentes interprétations du signe « = », qu’il s’agisse d’indiquer le résultat d’un calcul, une égalité à compléter ou une assignation',
  ),
  demontrer: sens(
    'usage',
    'Avec des lettres, tu pourras prouver qu’une propriété est vraie pour tous les nombres.',
    'Démontrer une propriété générale par le calcul littéral',
  ),
  problemes: sens(
    'usage',
    'Le calcul littéral sert à résoudre des problèmes de la vie ou des questions de maths.',
    'Il doit ainsi être intégré à la résolution de problèmes concrets ou internes aux mathématiques',
  ),
  tableur: sens(
    'usage',
    'Avec un tableur ou un programme, tu peux tester une idée avant de la prouver.',
    'Formuler des conjectures en s’appuyant sur un langage algorithmique ou un tableur',
  ),
  chose: sens(
    'histoire',
    'Pour le savant Al Khwarizmi, résoudre un problème faisait appel à « la chose » qu’on cherche.',
    'Al Khwarizmi pour qui la résolution des problèmes fait appel à la « chose » qu’on cherche',
  ),
} as const;

/** Trou à saisir : un nombre, avec virgule ou point. */
export const blank = (value: Rational | number): ClozeBlank => {
  const text = fmt(value).replace(/\s/g, '');
  return { mode: 'text', accepted: [...new Set([text, text.replace(',', '.')])] };
};

export const list = (options: readonly string[], correct: string): ClozeBlank => ({
  mode: 'list',
  options,
  correct: options.indexOf(correct),
});

export const cloze = (parts: readonly Rich[], blanks: readonly ClozeBlank[]): AnswerSpec => ({
  kind: 'cloze',
  parts,
  blanks,
});

/** QCM à `count` propositions : les premiers distracteurs distincts de la bonne réponse. */
export function pick(rng: Rng, correct: Rich, wrong: readonly Option[], count: number) {
  const kept = wrong
    .filter((w, i) => w.label !== correct && wrong.findIndex((x) => x.label === w.label) === i)
    .slice(0, count - 1);
  if (kept.length < count - 1) throw new Error(`Pas assez de propositions pour ${correct}`);
  return choice(rng, correct, kept);
}

/** Association : `rows` = [gauche, droite], éléments de droite distincts, présentés mélangés. */
export function match(rng: Rng, rows: readonly (readonly [Rich, Rich])[]): AnswerSpec {
  let right = rng.shuffle(rows.map(([, b]) => b));
  // Jamais les deux colonnes déjà en face l'une de l'autre.
  while (right.every((b, i) => b === rows[i]?.[1])) right = rng.shuffle(right);
  return { kind: 'match', left: rows.map(([a]) => a), right, pairs: rows.map(([, b]) => right.indexOf(b)) };
}
