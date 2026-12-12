/** Écriture compacte des faits et des réponses du chapitre « Repères et méthode (brevet) ». */
import type { FaitGuide, LibreGuide } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';

type Erreur = readonly [string, string];
/** Indice (2e essai), puis les deux bulles d'explication. */
type Aide = readonly [indice: string, etapes: readonly [string, string]];

export function fait(
  preuve: Preuve,
  [q, a]: readonly [string, string],
  wrong: readonly [Erreur, Erreur, Erreur],
  gap: FaitGuide['gap'],
  [indice, etapes]: Aide,
): FaitGuide {
  return { ...preuve, q, a, wrong: wrong.map(([label, why]) => ({ label, why })), gap, indice, etapes };
}

export function libre(
  preuve: Preuve,
  q: string,
  accepted: readonly string[],
  traps: readonly [Erreur, Erreur, ...Erreur[]],
  [indice, etapes]: Aide,
): LibreGuide {
  return { ...preuve, q, accepted, traps: traps.map(([text, why]) => ({ text, why })), indice, etapes };
}

const sansAccents = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');

const avecVariantes = (formes: readonly string[]) => [...new Set([...formes, ...formes.map(sansAccents)])];

/** Écritures justes d'une réponse (la première est montrée à la correction), avec et sans accents. */
export const ecritures = (...formes: string[]) => avecVariantes(formes);

/** Un ou plusieurs noms justes, seuls ou précédés d'un article accordé (« l’ » devant une voyelle). */
export function nom(genre: 'm' | 'f', ...mots: string[]): string[] {
  const [defini, indefini] = genre === 'm' ? ['le ', 'un '] : ['la ', 'une '];
  return avecVariantes(
    mots.flatMap((m) => [m, `${/^[aàâeéèêiîoôuûh]/i.test(m) ? 'l’' : defini}${m}`, `${indefini}${m}`]),
  );
}

/** Une année, seule ou précédée d'une courte formule. */
export const annee = (a: number) => [`${a}`, `en ${a}`, `l’an ${a}`, `l’année ${a}`];

/** Un nombre d'années. */
export const duree = (n: number) => [`${n}`, `${n} ans`, `${n} années`, `${n} annees`];

const ROMAINS = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
  'XIII',
  'XIV',
  'XV',
  'XVI',
  'XVII',
  'XVIII',
  'XIX',
  'XX',
  'XXI',
];

/** Rang du siècle d'une année : il commence par une année en 01 et finit par une année en 00. */
export const rangSiecle = (a: number) => Math.ceil(a / 100);

export const nomSiecle = (n: number) => `${ROMAINS[n - 1]}e siècle`;

/** Écritures acceptées d'un siècle, en chiffres romains ou arabes. */
export function siecle(n: number): string[] {
  const rangs = [ROMAINS[n - 1] ?? '', `${n}`];
  const ordinaux = rangs.flatMap((r) => [`${r}e`, `${r}ème`, `${r}eme`]);
  return [
    `${ROMAINS[n - 1]}e siècle`,
    ...rangs,
    ...ordinaux,
    ...ordinaux.flatMap((r) => [`${r} siècle`, `${r} siecle`, `le ${r} siècle`, `au ${r} siècle`, `au ${r} siecle`]),
  ];
}

/** « À quel siècle appartient l'année… ? » : réponse et pièges calculés. */
export function questionSiecle(preuve: Preuve, an: number): LibreGuide {
  const n = rangSiecle(an);
  return libre(
    preuve,
    `À quel siècle appartient l’année ${an} ?`,
    siecle(n),
    [
      [nomSiecle(n + 1), 'Tu as compté un siècle de trop : vérifie les deux derniers chiffres.'],
      [nomSiecle(n - 1), `Le ${nomSiecle(n - 1)} va de ${(n - 2) * 100 + 1} à ${(n - 1) * 100} : ${an} n’y est pas.`],
    ],
    [
      'Un siècle commence par une année en 01 et finit par une année en 00.',
      [
        'Regarde les centaines de l’année, puis les deux derniers chiffres.',
        'Ajoute un aux centaines, sauf si l’année finit par 00.',
      ],
    ],
  );
}

/** « Combien d'années durent… ? » : réponse et pièges calculés. */
export function questionDuree(preuve: Preuve, sujet: string, de: number, a: number): LibreGuide {
  const n = a - de;
  return libre(
    preuve,
    `Calcule la durée, en années, ${sujet} (${de}-${a}).`,
    duree(n),
    [
      [`${n + 1}`, 'Tu as compté les deux années du bord : soustrais seulement les dates.'],
      [`${n - 1}`, 'Il manque une année : refais la soustraction.'],
    ],
    [
      'Une durée se calcule avec les deux dates.',
      ['Repère la première et la dernière année.', `Calcule ${a} − ${de}.`],
    ],
  );
}
