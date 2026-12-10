/**
 * Espagnol 4e, « Présent irrégulier » (lot es-4e-01) : données citées. Chaque fait porte l'identifiant de sa source
 * (registre `sources.ts`) et une citation exacte : le programme (annexe 9 de l'arrêté du 5 mai 2025, consulté via la copie
 * d'archive web.archive.org) ou la ligne du tableau « Presente » de l'article du verbe dans le Diccionario de la lengua
 * española (Real Academia Española). Les formes de `PRESENT_RELEVE` sont comparées aux relevés de
 * `conjugaisons.generated.ts` et de `conjugaisons-4e.generated.ts` par le test du lot.
 */
import type { Fait } from './se-presenter-faits.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';

/** Verbes du lot : sens et compléments des phrases d'exercice (sans sujet, valables à toutes les personnes). */
export const VERBES = {
  poder: { fr: 'pouvoir', rests: ['jugar al fútbol', 'venir a la fiesta'] },
  volver: { fr: 'revenir', rests: ['a casa', 'al colegio'] },
  empezar: { fr: 'commencer', rests: ['los deberes', 'la clase de música'] },
  decir: { fr: 'dire', rests: ['la verdad', '«buenos días»'] },
  repetir: { fr: 'répéter', rests: ['la frase', 'el número'] },
  tener: { fr: 'avoir', rests: ['un perro', 'dos hermanos'] },
  ir: { fr: 'aller', rests: ['al colegio', 'al cine'] },
  hacer: { fr: 'faire', rests: ['los deberes', 'un dibujo'] },
  venir: { fr: 'venir', rests: ['a la fiesta', 'a mi casa'] },
  saber: { fr: 'savoir', rests: ['la lección', 'la respuesta'] },
  salir: { fr: 'sortir', rests: ['de casa', 'del colegio'] },
  poner: { fr: 'mettre', rests: ['la mesa', 'la mochila'] },
  querer: { fr: 'vouloir', rests: ['un helado', 'una naranja'] },
  reconocer: { fr: 'reconnaître', rests: ['la canción', 'la voz de Alicia'] },
  conocer: { fr: 'connaître', rests: ['a mi profesora', 'la ciudad'] },
  ofrecer: { fr: 'offrir', rests: ['un helado', 'una naranja'] },
  agradecer: { fr: 'remercier de', rests: ['la ayuda', 'el regalo'] },
  coger: { fr: 'prendre', rests: ['el autobús', 'un bocadillo'] },
} as const;

export type Verb = keyof typeof VERBES;

/**
 * Présent relevé sur l'article de chaque verbe (yo, tú, él, nosotros, vosotros, ellos), dans l'ordre de `PERSONS`.
 */
export const PRESENT_RELEVE: Readonly<Record<Verb, string>> = {
  poder: 'puedo puedes puede podemos podéis pueden',
  volver: 'vuelvo vuelves vuelve volvemos volvéis vuelven',
  empezar: 'empiezo empiezas empieza empezamos empezáis empiezan',
  decir: 'digo dices dice decimos decís dicen',
  repetir: 'repito repites repite repetimos repetís repiten',
  tener: 'tengo tienes tiene tenemos tenéis tienen',
  ir: 'voy vas va vamos vais van',
  hacer: 'hago haces hace hacemos hacéis hacen',
  venir: 'vengo vienes viene venimos venís vienen',
  saber: 'sé sabes sabe sabemos sabéis saben',
  salir: 'salgo sales sale salimos salís salen',
  poner: 'pongo pones pone ponemos ponéis ponen',
  querer: 'quiero quieres quiere queremos queréis quieren',
  reconocer: 'reconozco reconoces reconoce reconocemos reconocéis reconocen',
  conocer: 'conozco conoces conoce conocemos conocéis conocen',
  ofrecer: 'ofrezco ofreces ofrece ofrecemos ofrecéis ofrecen',
  agradecer: 'agradezco agradeces agradece agradecemos agradecéis agradecen',
  coger: 'cojo coges coge cogemos cogéis cogen',
};

/** Formes du présent par verbe et par personne. */
export const PRESENT: Readonly<Record<Verb, Readonly<Record<Person, string>>>> = Object.fromEntries(
  (Object.keys(PRESENT_RELEVE) as Verb[]).map((v) => {
    const forms = PRESENT_RELEVE[v].split(' ');
    return [v, Object.fromEntries(PERSONS.map((p, i) => [p, forms[i]]))];
  }),
) as Record<Verb, Record<Person, string>>;

/** Début des lignes du tableau « Presente » du dictionnaire, une par personne. */
const ROWS: Readonly<Record<Person, string>> = {
  yo: 'yo',
  tu: 'tú / vos',
  el: 'él, ella',
  nosotros: 'nosotros, nosotras',
  vosotros: 'vosotros, vosotras',
  ellos: 'ellos, ellas',
};

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });
const PROGRAMME = 'espagnol-college-2025';

const formFacts: Fait[] = (Object.keys(PRESENT_RELEVE) as Verb[]).flatMap((v) =>
  PERSONS.map((p) =>
    fait(`${v}-${p}`, `rae-dle-${v}`, `présent de « ${v} » avec « ${PRONOUN[p]} »`, `${ROWS[p]} | ${PRESENT[v][p]}`),
  ),
);

export const FAITS_PRESENT_IRREGULIERS: readonly Fait[] = [
  fait(
    'programme-diphtongue',
    PROGRAMME,
    'verbes à diphtongue courants au programme de 4e',
    'des verbes à diphtongue courants : poder, empezar, volver',
  ),
  fait(
    'programme-alternance',
    PROGRAMME,
    'verbes à alternance courants au programme de 4e',
    'des verbes à alternance courants : decir, repetir',
  ),
  fait(
    'programme-irreguliers',
    PROGRAMME,
    'verbes irréguliers au programme de 4e (A2+)',
    'des verbes irréguliers : ser, estar, ir, tener, (A2+) hacer, querer, saber, salir, poner, venir, reconocer',
  ),
  fait(
    'programme-orthographe',
    PROGRAMME,
    'verbes à modifications orthographiques au programme de 4e (A2+)',
    '(A2+) quelques verbes à modifications orthographiques : coger',
  ),
  ...formFacts,
];
