/**
 * Espagnol 4e, « Le passé simple » (lot es-4e-04) : données citées. Chaque fait porte l'identifiant de sa source
 * (registre `sources.ts`) et une citation exacte : le programme (annexe 9 de l'arrêté du 5 mai 2025), la ligne du
 * tableau « Pretérito perfecto simple / Pretérito » de l'article du verbe dans le Diccionario de la lengua española
 * (Real Academia Española) ou le Plan curricular del Instituto Cervantes (inventaire de grammaire A1-A2, § 9.1.3).
 * Les formes de `PASSE_SIMPLE_RELEVE` sont celles des tableaux lus le 07/12/2026 (copies d'archive web.archive.org).
 */
import type { Fait } from './se-presenter-faits.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';

export type Group = 'ar' | 'er' | 'ir';

/** Verbes du lot : sens et compléments des phrases d'exercice (valables à toutes les personnes, sans accord). */
export const VERBES = {
  hablar: { fr: 'parler', rests: ['con la profesora', 'por teléfono'] },
  trabajar: { fr: 'travailler', rests: ['en el jardín', 'en la tienda'] },
  estudiar: { fr: 'étudier', rests: ['en la biblioteca', 'para el examen'] },
  cantar: { fr: 'chanter', rests: ['una canción', 'en el coro'] },
  bailar: { fr: 'danser', rests: ['en la fiesta', 'en el patio'] },
  escuchar: { fr: 'écouter', rests: ['las noticias', 'un concierto'] },
  comer: { fr: 'manger', rests: ['una naranja', 'en el comedor'] },
  beber: { fr: 'boire', rests: ['un vaso de agua', 'un zumo'] },
  aprender: { fr: 'apprendre', rests: ['una canción', 'un poema'] },
  vivir: { fr: 'vivre', rests: ['una aventura', 'un día increíble'] },
  escribir: { fr: 'écrire', rests: ['un mensaje', 'una carta'] },
  abrir: { fr: 'ouvrir', rests: ['la ventana', 'la puerta'] },
  tener: { fr: 'avoir', rests: ['un examen', 'mucho trabajo', 'una idea genial'] },
  estar: { fr: 'être, se trouver', rests: ['en casa de los abuelos', 'en la biblioteca', 'en el parque'] },
  hacer: { fr: 'faire', rests: ['los deberes', 'una tarta', 'deporte'] },
  ir: { fr: 'aller', rests: ['al cine', 'al museo', 'a la playa'] },
  ser: { fr: 'être', rests: ['muy amable', 'muy paciente'] },
} as const;

export type Verb = keyof typeof VERBES;

export const REGULIERS: readonly Verb[] = [
  'hablar',
  'trabajar',
  'estudiar',
  'cantar',
  'bailar',
  'escuchar',
  'comer',
  'beber',
  'aprender',
  'vivir',
  'escribir',
  'abrir',
];
/** Les « verbes irréguliers courants » cités par le programme de 4e. */
export const IRREGULIERS: readonly Verb[] = ['tener', 'ir', 'ser', 'estar', 'hacer'];

export const group = (v: Verb): Group => v.slice(-2) as Group;

/** Terminaisons du passé simple des verbes réguliers (-ar ; -er et -ir). */
export const ENDINGS_PS: Readonly<Record<Group, Readonly<Record<Person, string>>>> = {
  ar: { yo: 'é', tu: 'aste', el: 'ó', nosotros: 'amos', vosotros: 'asteis', ellos: 'aron' },
  er: { yo: 'í', tu: 'iste', el: 'ió', nosotros: 'imos', vosotros: 'isteis', ellos: 'ieron' },
  ir: { yo: 'í', tu: 'iste', el: 'ió', nosotros: 'imos', vosotros: 'isteis', ellos: 'ieron' },
};

/** Passé simple relevé sur l'article de chaque verbe, dans l'ordre de `PERSONS`. */
export const PASSE_SIMPLE_RELEVE: Readonly<Record<Verb, string>> = {
  hablar: 'hablé hablaste habló hablamos hablasteis hablaron',
  trabajar: 'trabajé trabajaste trabajó trabajamos trabajasteis trabajaron',
  estudiar: 'estudié estudiaste estudió estudiamos estudiasteis estudiaron',
  cantar: 'canté cantaste cantó cantamos cantasteis cantaron',
  bailar: 'bailé bailaste bailó bailamos bailasteis bailaron',
  escuchar: 'escuché escuchaste escuchó escuchamos escuchasteis escucharon',
  comer: 'comí comiste comió comimos comisteis comieron',
  beber: 'bebí bebiste bebió bebimos bebisteis bebieron',
  aprender: 'aprendí aprendiste aprendió aprendimos aprendisteis aprendieron',
  vivir: 'viví viviste vivió vivimos vivisteis vivieron',
  escribir: 'escribí escribiste escribió escribimos escribisteis escribieron',
  abrir: 'abrí abriste abrió abrimos abristeis abrieron',
  tener: 'tuve tuviste tuvo tuvimos tuvisteis tuvieron',
  estar: 'estuve estuviste estuvo estuvimos estuvisteis estuvieron',
  hacer: 'hice hiciste hizo hicimos hicisteis hicieron',
  ir: 'fui fuiste fue fuimos fuisteis fueron',
  ser: 'fui fuiste fue fuimos fuisteis fueron',
};

export const PASSE_SIMPLE: Readonly<Record<Verb, Readonly<Record<Person, string>>>> = Object.fromEntries(
  (Object.keys(PASSE_SIMPLE_RELEVE) as Verb[]).map((v) => {
    const forms = PASSE_SIMPLE_RELEVE[v].split(' ');
    return [v, Object.fromEntries(PERSONS.map((p, i) => [p, forms[i]]))];
  }),
) as Record<Verb, Record<Person, string>>;

/** Début des lignes du tableau du dictionnaire, une par personne. */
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
const PCIC = 'cervantes-pcic-indefinido';

const formFacts: Fait[] = (Object.keys(PASSE_SIMPLE_RELEVE) as Verb[]).flatMap((v) =>
  PERSONS.map((p) =>
    fait(
      `${v}-${p}`,
      `rae-dle-passe-simple-${v}`,
      `passé simple de « ${v} » avec « ${PRONOUN[p]} »`,
      `${ROWS[p]} | ${PASSE_SIMPLE[v][p]}`,
    ),
  ),
);

export const FAITS_PASSE_SIMPLE: readonly Fait[] = [
  fait(
    'programme-passe-simple',
    PROGRAMME,
    'passé simple des réguliers et de tener, ir, ser, estar, hacer, au programme de 4e (A2+)',
    '(A2+) Le passé simple des verbes réguliers en en -ar/-er /-ir et de verbes irréguliers courants : tener, ir, ser, estar, hacer.',
  ),
  fait(
    'regulieres',
    PCIC,
    'les verbes réguliers des trois groupes ont un modèle',
    'Paradigma de las formas regulares de las tres conjugaciones',
  ),
  fait('radical', PCIC, 'tener, hacer, estar changent de radical', 'Irregularidad en la raíz: tener, hacer, estar'),
  fait('ser-ir', PCIC, 'ser et ir sont complètement irréguliers', 'Verbos completamente irregulares: ser, ir'),
  fait(
    'emploi',
    PCIC,
    'emploi : actions passées situées à un moment précis',
    'acciones pasadas enmarcadas en momento temporal preciso',
  ),
  fait('ex-casa', PCIC, 'exemple d’emploi du passé simple', 'Fui a su casa'),
  ...formFacts,
];
