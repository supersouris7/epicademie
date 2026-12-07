/**
 * Espagnol 4e, « Comparer et obliger » (lot es-4e-05) : données citées. Chaque fait porte l'identifiant de sa source
 * (registre `sources.ts`) et une citation exacte : le programme (annexe 9 de l'arrêté du 5 mai 2025), le Diccionario
 * panhispánico de dudas et le Diccionario de la lengua española (Real Academia Española) ou le Plan curricular del
 * Instituto Cervantes (inventaire de grammaire A1-A2). Copies d'archive web.archive.org lues le 07/12/2026.
 */
import type { Fait } from './se-presenter-faits.ts';

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });
const PROGRAMME = 'espagnol-college-2025';
const PCIC = 'cervantes-pcic-gramatica-a1-a2';

export const FAITS_COMPARER_OBLIGER: readonly Fait[] = [
  fait(
    'programme-comparatifs',
    PROGRAMME,
    'comparatifs de supériorité et d’infériorité, irréguliers mayor et menor (4e)',
    'Comparatifs de supériorité et d’infériorité (más/menos alto que yo) (A2+) et irréguliers (mayor, menor)',
  ),
  fait(
    'mas-superiorite',
    'rae-dpd-mas',
    '« más » marque la supériorité',
    'Cuantificador comparativo que denota superioridad.',
  ),
  fait(
    'menos-inferiorite',
    'rae-dpd-menos',
    '« menos » marque l’infériorité',
    'Adverbio comparativo que denota inferioridad.',
  ),
  fait(
    'comparaison-que',
    'rae-dpd-menos',
    'le second terme de la comparaison est introduit par « que »',
    'Cuando la comparación es expresa, el segundo término va introducido por la conjunción que',
  ),
  fait('comparaison-yo', PCIC, '« que yo » après la comparaison', 'Juan es más / menos alto que yo.'),
  fait('mayor-grande', 'rae-dpd-mayor', '« mayor » est le comparatif de « grande »', 'Adjetivo comparativo de grande.'),
  fait(
    'menor-pequeno',
    'rae-dpd-menor',
    '« menor » est le comparatif de « pequeño »',
    'Adjetivo comparativo de pequeño.',
  ),
  fait(
    'mayor-sans-mas',
    'rae-dpd-grande',
    'comparatif « mayor » : jamais précédé de « más »',
    'es incorrecta su combinación con otras marcas de grado como más o tan',
  ),
  fait(
    'mayor-que',
    'rae-dpd-grande',
    '« mayor » est suivi de « que »',
    'El segundo término de comparación debe ir introducido por la conjunción que',
  ),
  fait('mayor-age', 'rae-dpd-grande', 'pour une personne, « mayor » : qui dépasse en âge', 'que excede en edad a otra'),
  fait(
    'hay-que-programme',
    PROGRAMME,
    '« hay que » : obligation impersonnelle (4e)',
    'Obligation impersonnelle (hay que).',
  ),
  fait('hay-que-exemple', 'rae-dle-haber', '« hay que » : il faut', 'Hay que tener paciencia.'),
  fait(
    'hay-que-enclise',
    PCIC,
    'avec « hay que », le pronom se colle à l’infinitif',
    'Enclítico obligatorio con hay que',
  ),
  fait(
    'tener-que-programme',
    PROGRAMME,
    '« tener que » : obligation personnelle (A2+, 4e)',
    '(A2+) Obligation personnelle (tener que).',
  ),
  fait(
    'tener-que-obligation',
    'rae-dpd-tener',
    '« tener que + infinitif » exprime l’obligation ou la nécessité',
    'Ambas perífrasis expresan obligación o necesidad, pero en el español actual solo se usa tener que',
  ),
  fait('vouvoiement-programme', PROGRAMME, 'vouvoiement singulier en 4e (A2+)', '(A2+) Le vouvoiement singulier.'),
  fait(
    'usted-politesse',
    'rae-dpd-usted',
    '« usted » sert au vouvoiement',
    'el singular usted es la forma empleada en la norma culta de América y de España para el tratamiento formal',
  ),
  fait(
    'usted-3e',
    'rae-dpd-usted',
    'avec « usted » sujet, le verbe est à la 3e personne',
    'si funciona como sujeto, el verbo debe ir en tercera persona',
  ),
  fait(
    'ustedes-plusieurs',
    'rae-dpd-usted',
    '« ustedes » est le pluriel de politesse dans la plus grande partie de l’Espagne',
    'El mismo valor presenta la forma de plural ustedes, frente a vosotros (→ vosotros -tras), en la mayor parte de España',
  ),
  fait(
    'vosotros-espagne',
    'rae-dpd-vosotros',
    'en Espagne, « vosotros » tutoie plusieurs personnes',
    'vosotros es la forma empleada en la mayor parte de España para el tratamiento informal',
  ),
  fait('apocope-programme', PROGRAMME, 'apocope des adjectifs (A2+, 4e)', '(A2+) Apocope des adjectifs.'),
  fait(
    'apocope-bueno',
    'rae-dpd-bueno',
    '« buen » devant un nom masculin singulier',
    'Se apocopa siempre en la forma buen cuando precede a un sustantivo masculino singular',
  ),
  fait(
    'apocope-malo',
    'rae-dpd-malo',
    '« mal » devant un nom masculin singulier',
    'Se apocopa en la forma mal cuando precede a un sustantivo masculino singular',
  ),
  fait(
    'apocope-grande',
    'rae-dpd-grande',
    '« gran » devant un nom singulier, masculin ou féminin',
    'Se apocopa en la forma gran cuando precede a un sustantivo singular, masculino o femenino',
  ),
  fait(
    'apocope-primero',
    'rae-dpd-primero',
    '« primer » devant un nom masculin singulier',
    'Toma siempre la forma apocopada primer cuando, antepuesto, modifica a un sustantivo masculino singular',
  ),
  fait(
    'primera-pleine',
    'rae-dpd-primero',
    'au féminin, forme complète',
    'lo normal es usar la forma plena (la primera vez)',
  ),
  fait(
    'apocope-tercero',
    'rae-dpd-tercero',
    '« tercer » devant un nom masculin singulier',
    'Toma siempre la forma apocopada tercer cuando, antepuesto, modifica a un sustantivo masculino singular',
  ),
  fait(
    'apocope-alguno',
    'rae-dpd-alguno',
    '« algún » devant un nom masculin',
    'Como determinante, toma la forma algún ante sustantivos masculinos',
  ),
  fait(
    'apocope-ninguno',
    'rae-dpd-ninguno',
    '« ningún » devant un nom masculin',
    'Como determinante toma la forma ningún ante sustantivos masculinos',
  ),
];
