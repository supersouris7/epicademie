/**
 * Espagnol 3e, « Le subjonctif imparfait » (lot es-3e-05) : données citées. Chaque fait porte l'identifiant de sa
 * source (registre `sources.ts`) et une citation exacte : le programme (annexe 9 de l'arrêté du 5 mai 2025, classe de
 * 3e), les tableaux « Subjuntivo » du Diccionario de la lengua española et l'article « si » du Diccionario
 * panhispánico de dudas (Real Academia Española).
 */
import { SUBJ_IMPARFAIT } from './conjugaisons-subj.generated.ts';
import { PRONOUN, type Person } from './present-reguliers-faits.ts';
import type { Fait } from './se-presenter-faits.ts';

export type SubjVerb = keyof typeof SUBJ_IMPARFAIT;
export const SUBJ_REGULIERS = [
  'hablar',
  'cantar',
  'estudiar',
  'comer',
  'beber',
  'aprender',
  'vivir',
  'escribir',
  'abrir',
] as const satisfies readonly SubjVerb[];
export const SUBJ_IRREGULIERS = ['tener', 'estar', 'hacer', 'ser', 'ir'] as const satisfies readonly SubjVerb[];

export const FR: Readonly<Record<SubjVerb, string>> = {
  hablar: 'parler',
  cantar: 'chanter',
  estudiar: 'étudier',
  comer: 'manger',
  beber: 'boire',
  aprender: 'apprendre',
  vivir: 'vivre',
  escribir: 'écrire',
  abrir: 'ouvrir',
  tener: 'avoir',
  estar: 'être, pour un lieu ou un état',
  hacer: 'faire',
  ser: 'être',
  ir: 'aller',
};

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });

/** Début des lignes du tableau du dictionnaire, une par personne. */
const ROWS: Readonly<Record<Person, string>> = {
  yo: 'yo',
  tu: 'tú / vos',
  el: 'él, ella',
  nosotros: 'nosotros, nosotras',
  vosotros: 'vosotros, vosotras',
  ellos: 'ellos, ellas',
};

const formFacts: readonly Fait[] = (Object.keys(SUBJ_IMPARFAIT) as SubjVerb[]).flatMap((v) =>
  (Object.keys(ROWS) as Person[]).map((p) =>
    fait(
      `subj-${v}-${p}`,
      `rae-dle-subj-${v}`,
      `subjonctif imparfait de « ${v} » avec « ${PRONOUN[p]} »`,
      `${ROWS[p]} | ${SUBJ_IMPARFAIT[v][p][0]} o ${SUBJ_IMPARFAIT[v][p][1]}`,
    ),
  ),
);

export const FAITS_SUBJ_IMPARFAIT: readonly Fait[] = [
  fait(
    'programme-subj-imparfait',
    'espagnol-college-2025',
    'le subjonctif imparfait de quelques verbes courants est au programme de 3e',
    '(B1) Le subjonctif imparfait : quelques verbes réguliers et irréguliers les plus courants.',
  ),
  fait(
    'hypothese-irreelle',
    'rae-dpd-si',
    '« si » + subjonctif imparfait, puis conditionnel, pour le présent ou le futur',
    'Si la condición se refiere al presente o al futuro, la prótasis va en pretérito imperfecto o copretérito de subjuntivo y la apódosis en condicional simple o pospretérito: Si me tocara/tocase la lotería, me compraría un coche',
  ),
  fait(
    'hypothese-pas-conditionnel',
    'rae-dpd-si',
    'pas de conditionnel après « si » de condition',
    'Debe evitarse el uso en la prótasis del condicional simple o pospretérito',
  ),
  fait(
    'hypothese-reelle',
    'rae-dpd-si',
    'condition possible : indicatif après « si »',
    'El verbo de la prótasis va en indicativo, en cualquiera de sus tiempos, salvo en el futuro simple o futuro',
  ),
  ...formFacts,
];
