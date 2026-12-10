/**
 * Espagnol 4e, « L'imparfait » (lot es-4e-03) : données citées. Chaque fait porte l'identifiant de sa source (registre
 * `sources.ts`) et une citation exacte : le programme (annexe 9 de l'arrêté du 5 mai 2025, copie d'archive
 * web.archive.org), la ligne du tableau « Pretérito imperfecto / Copretérito » de l'article du verbe dans le Diccionario
 * de la lengua española (Real Academia Española) ou le Plan curricular del Instituto Cervantes (inventaire de grammaire
 * A1-A2, § 9.1.2). Les formes de `IMPARFAIT_RELEVE` sont celles des tableaux lus le 07/12/2026.
 */
import type { Fait } from './se-presenter-faits.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';

export type Group = 'ar' | 'er' | 'ir';

/** Verbes du lot : sens et compléments des phrases d'exercice (valables à toutes les personnes, sans accord). */
export const VERBES = {
  hablar: { fr: 'parler', rests: ['español con mis abuelos', 'por teléfono'] },
  trabajar: { fr: 'travailler', rests: ['en el jardín', 'en la tienda'] },
  estudiar: { fr: 'étudier', rests: ['en la biblioteca', 'después de comer'] },
  cantar: { fr: 'chanter', rests: ['una canción', 'en el coro'] },
  bailar: { fr: 'danser', rests: ['en la fiesta', 'en el patio'] },
  escuchar: { fr: 'écouter', rests: ['música', 'la radio'] },
  comer: { fr: 'manger', rests: ['una naranja', 'en el comedor'] },
  beber: { fr: 'boire', rests: ['agua', 'un zumo'] },
  aprender: { fr: 'apprendre', rests: ['canciones', 'poemas'] },
  vivir: { fr: 'habiter, vivre', rests: ['en un pueblo', 'en una casa grande'] },
  escribir: { fr: 'écrire', rests: ['un mensaje', 'cartas'] },
  abrir: { fr: 'ouvrir', rests: ['la ventana', 'la puerta'] },
  ir: { fr: 'aller', rests: ['al colegio', 'al cine', 'a la playa'] },
  ser: { fr: 'être', rests: ['muy amable', 'feliz en esa casa', 'muy paciente'] },
  ver: { fr: 'voir, regarder', rests: ['la tele', 'el mar', 'un partido'] },
} as const;

export type Verb = keyof typeof VERBES;

/** Verbes réguliers (notion « terminaisons ») et irréguliers (notion « ir, ser, ver »). */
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
export const IRREGULIERS: readonly Verb[] = ['ir', 'ser', 'ver'];

export const group = (v: Verb): Group => v.slice(-2) as Group;

/** Terminaisons de l'imparfait des verbes réguliers, dans l'ordre des personnes (-ar : -aba ; -er et -ir : -ía). */
export const ENDINGS_IMP: Readonly<Record<Group, Readonly<Record<Person, string>>>> = {
  ar: { yo: 'aba', tu: 'abas', el: 'aba', nosotros: 'ábamos', vosotros: 'abais', ellos: 'aban' },
  er: { yo: 'ía', tu: 'ías', el: 'ía', nosotros: 'íamos', vosotros: 'íais', ellos: 'ían' },
  ir: { yo: 'ía', tu: 'ías', el: 'ía', nosotros: 'íamos', vosotros: 'íais', ellos: 'ían' },
};

/**
 * Imparfait relevé sur l'article de chaque verbe (yo, tú, él, nosotros, vosotros, ellos), dans l'ordre de `PERSONS`.
 */
export const IMPARFAIT_RELEVE: Readonly<Record<Verb, string>> = {
  hablar: 'hablaba hablabas hablaba hablábamos hablabais hablaban',
  trabajar: 'trabajaba trabajabas trabajaba trabajábamos trabajabais trabajaban',
  estudiar: 'estudiaba estudiabas estudiaba estudiábamos estudiabais estudiaban',
  cantar: 'cantaba cantabas cantaba cantábamos cantabais cantaban',
  bailar: 'bailaba bailabas bailaba bailábamos bailabais bailaban',
  escuchar: 'escuchaba escuchabas escuchaba escuchábamos escuchabais escuchaban',
  comer: 'comía comías comía comíamos comíais comían',
  beber: 'bebía bebías bebía bebíamos bebíais bebían',
  aprender: 'aprendía aprendías aprendía aprendíamos aprendíais aprendían',
  vivir: 'vivía vivías vivía vivíamos vivíais vivían',
  escribir: 'escribía escribías escribía escribíamos escribíais escribían',
  abrir: 'abría abrías abría abríamos abríais abrían',
  ir: 'iba ibas iba íbamos ibais iban',
  ser: 'era eras era éramos erais eran',
  ver: 'veía veías veía veíamos veíais veían',
};

/** Formes de l'imparfait par verbe et par personne. */
export const IMPARFAIT: Readonly<Record<Verb, Readonly<Record<Person, string>>>> = Object.fromEntries(
  (Object.keys(IMPARFAIT_RELEVE) as Verb[]).map((v) => {
    const forms = IMPARFAIT_RELEVE[v].split(' ');
    return [v, Object.fromEntries(PERSONS.map((p, i) => [p, forms[i]]))];
  }),
) as Record<Verb, Record<Person, string>>;

/**
 * Présent de « ver », relevé dans la même copie de l'article (colonne « Presente » du tableau) : sert aux propositions
 * fausses « présent à la place de l'imparfait ». Celui de « ser » et d'« ir » vient de `conjugaisons.generated.ts`.
 */
export const PRESENT_VER = 'veo ves ve vemos veis ven';

/** Début des lignes du tableau « Pretérito imperfecto / Copretérito » du dictionnaire, une par personne. */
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
const PCIC = 'cervantes-pcic-imperfecto';

const formFacts: Fait[] = (Object.keys(IMPARFAIT_RELEVE) as Verb[]).flatMap((v) =>
  PERSONS.map((p) =>
    fait(
      `${v}-${p}`,
      `rae-dle-imparfait-${v}`,
      `imparfait de « ${v} » avec « ${PRONOUN[p]} »`,
      `${ROWS[p]} | ${IMPARFAIT[v][p]}`,
    ),
  ),
);

const presentVerFacts: Fait[] = PERSONS.map((p, i) =>
  fait(
    `present-ver-${p}`,
    'rae-dle-imparfait-ver',
    `présent de « ver » avec « ${PRONOUN[p]} »`,
    `${ROWS[p]} | ${PRESENT_VER.split(' ')[i]}`,
  ),
);

export const FAITS_IMPARFAIT: readonly Fait[] = [
  fait(
    'programme-terminaisons',
    PROGRAMME,
    'imparfait : terminaisons -aba et -ía, au programme de 4e (A2+)',
    '(A2+) L’imparfait : terminaisons verbales -aba et -ía ; conjugaison de ir, ser et ver.',
  ),
  fait(
    'programme-habitudes',
    PROGRAMME,
    'en 4e, l’élève peut décrire des habitudes et des activités passées (A2+)',
    'des habitudes et occupations journalières, des activités passées et des expériences personnelles',
  ),
  fait(
    'description',
    PCIC,
    'valeur descriptive de l’imparfait : personnes, objets, lieux, temps',
    'Valor descriptivo: personas, objetos, lugares, tiempo',
  ),
  fait('ex-madre', PCIC, 'imparfait descriptif : la mère', 'Mi madre era alta.'),
  fait('ex-pueblo', PCIC, 'imparfait descriptif : le village', 'El pueblo era pequeño.'),
  fait('ex-invierno', PCIC, 'imparfait descriptif : la saison', 'Era invierno.'),
  fait('ex-hora', PCIC, 'imparfait descriptif : l’heure', 'Eran las cinco.'),
  fait('habitual', PCIC, 'imparfait d’habitude (« habituel ou cyclique »)', 'Imperfecto habitual o cíclico'),
  fait('ex-colegio', PCIC, 'imparfait d’habitude : aller à l’école', 'Iba todos los días al colegio.'),
  fait('irregulares', PCIC, 'verbes irréguliers à l’imparfait : ser, ir, ver', 'Verbos irregulares: ser, ir, ver'),
  ...formFacts,
  ...presentVerFacts,
];
