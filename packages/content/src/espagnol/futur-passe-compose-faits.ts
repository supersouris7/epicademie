/**
 * Espagnol 3e, « Le futur » et « Le passé composé » (lot es-3e-01) : données citées. Chaque fait porte l'identifiant
 * de sa source (registre `sources.ts`) et une citation exacte : les programmes, les tableaux « Indicativo » du
 * Diccionario de la lengua española (Real Academia Española) et le Plan curricular del Instituto Cervantes.
 * Les formes de « poner » et « volver » ont été relevées le 07/12/2026 dans les copies d'archive web.archive.org de
 * leurs articles ; les autres viennent de `conjugaisons.generated.ts`. « visto » est cité par le Plan curricular.
 */
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';
import type { Fait } from './se-presenter-faits.ts';

type Forms = Readonly<Record<Person, string>>;

const row = (forms: string): Forms => {
  const list = forms.split(', ');
  return Object.fromEntries(PERSONS.map((p, i) => [p, list[i]])) as Record<Person, string>;
};

/** Auxiliaire « haber » au présent, tel qu'il apparaît au passé composé du dictionnaire. */
export const HABER: Forms = row('he, has, ha, hemos, habéis, han');

export const PONER_FUTUR: Forms = row('pondré, pondrás, pondrá, pondremos, pondréis, pondrán');

export const FUTUR_IRREGULIERS = {
  tener: { fr: 'avoir', stem: 'tendr', forms: CONJUGAISONS.tener.futur as Forms },
  poner: { fr: 'mettre', stem: 'pondr', forms: PONER_FUTUR },
  hacer: { fr: 'faire', stem: 'har', forms: CONJUGAISONS.hacer.futur as Forms },
} as const;
export type FuturIrregulier = keyof typeof FUTUR_IRREGULIERS;

/** Verbes à participe irrégulier : sens, participe, source et complément de phrase. */
export const PARTICIPES = {
  hacer: { fr: 'faire', participle: 'hecho', source: 'rae-dle-hacer', rest: 'los deberes' },
  escribir: { fr: 'écrire', participle: 'escrito', source: 'rae-dle-escribir', rest: 'un mensaje' },
  abrir: { fr: 'ouvrir', participle: 'abierto', source: 'rae-dle-abrir', rest: 'la ventana' },
  decir: { fr: 'dire', participle: 'dicho', source: 'rae-dle-decir', rest: 'la verdad' },
  poner: { fr: 'mettre', participle: 'puesto', source: 'rae-dle-poner', rest: 'la mesa' },
  volver: { fr: 'revenir', participle: 'vuelto', source: 'rae-dle-volver', rest: 'a casa' },
  ver: { fr: 'voir', participle: 'visto', source: 'cervantes-pcic-perfecto', rest: 'una película' },
} as const;
export type ParticipeIrregulier = keyof typeof PARTICIPES;

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });
const PROGRAMME = 'espagnol-college-2025';
const B1 = 'cervantes-pcic-futuro';
const A2 = 'cervantes-pcic-perfecto';

/** Début des lignes du tableau du dictionnaire, une par personne. */
const ROWS: Forms = row('yo, tú / vos, él ella, nosotros nosotras, vosotros vosotras, ellos ellas');
const rowOf = (p: Person) => (p === 'yo' || p === 'tu' ? ROWS[p] : ROWS[p].replace(' ', ', '));

const formFacts: readonly Fait[] = PERSONS.flatMap((p) => [
  fait(
    `poner-futur-${p}`,
    'rae-dle-poner',
    `futur de « poner » avec « ${PRONOUN[p]} »`,
    `${rowOf(p)} | ${PONER_FUTUR[p]}`,
  ),
  fait(
    `poner-compose-${p}`,
    'rae-dle-poner',
    `passé composé de « poner » avec « ${PRONOUN[p]} »`,
    `${rowOf(p)} | ${HABER[p]} puesto`,
  ),
  fait(
    `volver-compose-${p}`,
    'rae-dle-volver',
    `passé composé de « volver » avec « ${PRONOUN[p]} »`,
    `${rowOf(p)} | ${HABER[p]} vuelto`,
  ),
]);

export const FAITS_FUTUR_COMPOSE: readonly Fait[] = [
  fait(
    'programme-futur',
    PROGRAMME,
    'futur des réguliers et de tener, poner, hacer au programme',
    'Le futur simple : verbes réguliers + quelques irréguliers : tener, poner, hacer',
  ),
  fait(
    'programme-compose',
    PROGRAMME,
    'passé composé au programme de 3e',
    'Le passé composé : auxiliaire haber au présent de l’indicatif + participes passés réguliers',
  ),
  fait(
    'programme-2020',
    'cycle4-2020',
    'programme en vigueur en 3e : exprimer le passé et l’avenir',
    'Expression du présent, du passé, de l’avenir.',
  ),
  fait('futur-reguliers', B1, 'les verbes réguliers ont un modèle au futur', 'Paradigma de los verbos regulares'),
  fait(
    'futur-d',
    B1,
    'tener et poner perdent une voyelle et prennent un d',
    'Síncopa de –e– y de –i– en las terminaciones –er, –ir. Interposición de –d–: tener, poner, salir…',
  ),
  fait(
    'futur-hacer',
    B1,
    'hacer perd une voyelle et une consonne',
    'Pérdida de vocal –e–, –i– y de consonante final de la raíz: hacer, decir…',
  ),
  fait('futur-emploi', B1, 'le futur sert aux actions à venir', 'Acciones futuras absolutas'),
  fait('futur-exemple', B1, 'exemple d’emploi du futur', 'Iré mañana.'),
  fait('haber', A2, 'le passé composé utilise haber', 'Conjugación del verbo haber'),
  fait(
    'participes-reguliers',
    A2,
    'les participes réguliers ont un modèle',
    'Paradigma de los participios pasados regulares',
  ),
  fait('participes-irreguliers', A2, 'hecho, escrito et visto sont irréguliers', 'hecho, escrito, visto'),
  fait(
    'compose-emploi',
    A2,
    'passé composé : action passée liée au présent',
    'Acción pasada con relevancia continuada hasta el presente',
  ),
  fait('compose-marqueurs', A2, 'repères du passé composé', 'hoy, este año, esta mañana, ya, todavía no'),
  fait('compose-exemple', A2, 'exemple d’emploi du passé composé', 'He estado en tu casa'),
  fait(
    'simple-emploi',
    'cervantes-pcic-indefinido',
    'passé simple : moment passé précis',
    'acciones pasadas enmarcadas en momento temporal preciso',
  ),
  ...formFacts,
];
