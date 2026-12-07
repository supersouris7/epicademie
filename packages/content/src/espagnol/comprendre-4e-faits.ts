/**
 * Espagnol 4e, « Écouter et comprendre » (lot es-4e-06) : données citées. Chaque fait porte l'identifiant de sa source
 * (registre `sources.ts`) et une citation exacte : le programme (annexe 9 de l'arrêté du 5 mai 2025, classe de 4e), le
 * Plan curricular del Instituto Cervantes (« 10. Referentes culturales. Inventario », copie d'archive du 02/12/2026) et
 * le Diccionario de la lengua española (copie d'archive lue le 07/12/2026).
 */
import type { Fait } from './se-presenter-faits.ts';

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });
const PROGRAMME = 'espagnol-college-2025';
const PCIC = 'cervantes-pcic-referentes-culturales';

export const FAITS_COMPRENDRE_4E: readonly Fait[] = [
  // Message court
  fait(
    'programme-informations',
    PROGRAMME,
    'relever le lieu, l’horaire et le prix d’une invitation',
    'Transmettre les informations factuelles principales d’un prospectus, d’une invitation (lieu, horaire, prix), etc.',
  ),
  fait(
    'programme-digressions',
    PROGRAMME,
    'distinguer l’information principale du reste',
    'S’appuyer sur ce qui permet de distinguer une information principale et des digressions.',
  ),
  fait('programme-chronologie', PROGRAMME, 'reconstituer l’ordre des événements', 'réaliser une chronologie'),
  // Dialogue : formules du programme et leur intention
  fait(
    'formules-accord',
    PROGRAMME,
    '« Sin problema », « ¡Genial! », « ¡Estupendo! » disent l’accord ; « Ni hablar », « No puedo » le désaccord',
    'Sin problema. / ¡Genial! / ¡Estupendo! /¡Que no! / Ni hablar. / No puedo. / Yo tampoco.',
  ),
  fait(
    'formules-aide',
    PROGRAMME,
    '« ¿Puedes repetir? » et « ¿Puedes hablar más despacio, por favor? » demandent de l’aide',
    '¿Puedes repetir? / ¿Cómo se dice…? / ¿Cómo se escribe…? / ¿Qué significa en español…? / ¿Estás seguro? / ¿Puedes hablar más despacio, por favor?',
  ),
  fait(
    'formules-autorisation',
    PROGRAMME,
    '« ¿Se puede pasar? » demande une autorisation',
    'Por favor. / Disculpa. / Permiso. / Podrías… / ¿Se puede pasar?',
  ),
  fait(
    'formules-politesse',
    PROGRAMME,
    'formules pour saluer, prendre congé, remercier, s’excuser',
    'Encantado. / Mucho gusto. /Te lo agradezco. / Espero que nos veamos pronto. / Llámame cuando puedas. / Lo siento, pero tengo que irme. / Un cordial saludo.',
  ),
  fait(
    'formules-desaccord',
    PROGRAMME,
    '« No estoy de acuerdo contigo » dit le désaccord',
    '(No) estoy de acuerdo contigo. / (No) comparto tu opinión.',
  ),
  // Repères culturels
  fait(
    'andalousie-sud',
    PROGRAMME,
    'l’Andalousie est à l’extrême sud de la péninsule ibérique',
    'cette région située à l’extrême sud de la péninsule ibérique',
  ),
  fait(
    'andalusi',
    'rae-dle-andalusi',
    'al-Ándalus désigne l’Espagne musulmane',
    'Natural de al-Ándalus o España musulmana.',
  ),
  fait(
    'musulman',
    PCIC,
    'l’Alhambra et la mosquée de Cordoue sont des repères de la période musulmane',
    'Referentes del periodo musulmán la Alhambra, la mezquita de Córdoba.',
  ),
  fait(
    'prehispanique',
    PCIC,
    'Machu Picchu et les pyramides aztèques sont des repères des cultures préhispaniques',
    'Referentes de las culturas prehispánicas Machu Pichu, pirámides aztecas.',
  ),
  fait(
    'colomb',
    PROGRAMME,
    'Christophe Colomb atteint l’Amérique en 1492',
    'Fue en 1492 cuando Cristóbal Colón y su tripulación llegaron a América después de dos meses de navegación.',
  ),
  fait(
    'lieux',
    PCIC,
    'la Sagrada Familia est à Barcelone, l’aqueduc à Ségovie, le château de San Felipe à Carthagène des Indes',
    'la Sagrada Familia (Barcelona); el acueducto (Segovia); el Castillo de San Felipe (Cartagena de Indias).',
  ),
  fait(
    'evenements',
    PCIC,
    'les Fallas à Valence, la fête des fleurs à Medellín',
    'las Fallas en Valencia (España), la Fiesta de las flores en Medellín (Colombia).',
  ),
  fait(
    'fetes',
    PCIC,
    'Feria de Abril et Sanfermines en Espagne, Fiesta de los Muertitos au Mexique',
    'Feria de Abril, Sanfermines (España); Fiesta de los Muertitos (México).',
  ),
  fait(
    'musees',
    PCIC,
    'le Prado est à Madrid, le Guggenheim espagnol à Bilbao',
    'Museo del Prado de Madrid, Museo Guggenheim de Bilbao (España)',
  ),
  fait(
    'tableaux',
    PCIC,
    'Las Meninas de Velázquez, le Guernica de Picasso, les autoportraits de Frida Kahlo',
    'Las Meninas de Velázquez, Las señoritas de Aviñón, el Guernica de Picasso, autorretratos de Frida Kahlo.',
  ),
];

/** Repère culturel à associer à une ville ou à un artiste. `answer` est la forme de référence. */
export interface Repere {
  readonly id: string;
  readonly kind: 'ville' | 'artiste';
  /** Nom montré à l'élève. */
  readonly name: string;
  /** Question complète (QCM ou saisie). */
  readonly ask: string;
  readonly answer: string;
  /** Autres écritures justes (français, sans accent, prénom + nom). */
  readonly alt: readonly string[];
  /** Peut être demandé en saisie (une seule réponse défendable sans propositions). */
  readonly typed: boolean;
  /** Phrase espagnole au passé qui place le repère dans un récit. */
  readonly story: string;
  readonly factId: string;
}

const ville = (r: Omit<Repere, 'kind' | 'typed' | 'alt'> & { alt?: readonly string[]; typed?: boolean }): Repere => ({
  kind: 'ville',
  typed: true,
  alt: [],
  ...r,
});

export const REPERES: readonly Repere[] = [
  ville({
    id: 'sagrada',
    name: 'la Sagrada Familia',
    ask: 'Dans quelle ville se trouve la Sagrada Familia ?',
    answer: 'Barcelona',
    alt: ['Barcelone'],
    story: 'vio la Sagrada Familia',
    factId: 'lieux',
  }),
  ville({
    id: 'acueducto',
    name: 'l’aqueduc (el acueducto)',
    ask: 'Quelle ville d’Espagne est connue pour son aqueduc (el acueducto) ?',
    answer: 'Segovia',
    alt: ['Ségovie'],
    // D'autres villes ont un aqueduc : jamais en saisie.
    typed: false,
    story: 'vio el acueducto',
    factId: 'lieux',
  }),
  ville({
    id: 'san-felipe',
    name: 'le Castillo de San Felipe (Colombie)',
    ask: 'Dans quelle ville de Colombie se trouve le Castillo de San Felipe ?',
    answer: 'Cartagena de Indias',
    alt: ['Cartagena', 'Carthagène', 'Carthagène des Indes'],
    story: 'visitó el Castillo de San Felipe',
    factId: 'lieux',
  }),
  ville({
    id: 'fallas',
    name: 'las Fallas (une fête)',
    ask: 'Dans quelle ville d’Espagne a lieu la fête des Fallas ?',
    answer: 'Valencia',
    alt: ['Valence'],
    story: 'fue a las Fallas',
    factId: 'evenements',
  }),
  ville({
    id: 'flores',
    name: 'la Fiesta de las flores',
    ask: 'Dans quelle ville de Colombie a lieu la Fiesta de las flores ?',
    answer: 'Medellín',
    alt: ['Medellin'],
    story: 'fue a la Fiesta de las flores de Colombia',
    factId: 'evenements',
  }),
  ville({
    id: 'prado',
    name: 'le Museo del Prado',
    ask: 'Dans quelle ville se trouve le Museo del Prado ?',
    answer: 'Madrid',
    story: 'visitó el Museo del Prado',
    factId: 'musees',
  }),
  ville({
    id: 'guggenheim',
    name: 'le musée Guggenheim d’Espagne',
    ask: 'Dans quelle ville d’Espagne se trouve le musée Guggenheim ?',
    answer: 'Bilbao',
    story: 'visitó el museo Guggenheim de España',
    factId: 'musees',
  }),
  {
    id: 'guernica',
    kind: 'artiste',
    name: 'le Guernica (un tableau)',
    ask: 'Quel artiste a peint le Guernica ?',
    answer: 'Picasso',
    alt: ['Pablo Picasso'],
    typed: true,
    story: 'miró el cuadro Guernica',
    factId: 'tableaux',
  },
  {
    id: 'meninas',
    kind: 'artiste',
    name: 'Las Meninas (un tableau)',
    ask: 'Quel artiste a peint le tableau Las Meninas ?',
    answer: 'Velázquez',
    alt: ['Velazquez', 'Diego Velázquez', 'Diego Velazquez'],
    typed: true,
    story: 'miró el cuadro Las Meninas',
    factId: 'tableaux',
  },
  {
    id: 'autorretratos',
    kind: 'artiste',
    name: 'des autoportraits célèbres peints par une femme',
    ask: 'Quelle femme artiste est célèbre pour ses autoportraits (autorretratos) ?',
    answer: 'Frida Kahlo',
    alt: ['Kahlo'],
    // Question à propositions seulement : beaucoup d'artistes ont peint des autoportraits.
    typed: false,
    story: 'miró unos autorretratos',
    factId: 'tableaux',
  },
];

/** Repère d'une époque : pour les QCM « de quelle époque ? ». */
export const EPOQUES: readonly { readonly name: string; readonly era: 'musulmane' | 'prehispanique' }[] = [
  { name: 'l’Alhambra', era: 'musulmane' },
  { name: 'la mosquée de Cordoue (la mezquita de Córdoba)', era: 'musulmane' },
  { name: 'le Machu Picchu', era: 'prehispanique' },
  { name: 'les pyramides aztèques', era: 'prehispanique' },
];

export const FETES: readonly { readonly name: string; readonly country: 'España' | 'México' }[] = [
  { name: 'la Feria de Abril', country: 'España' },
  { name: 'les Sanfermines', country: 'España' },
  { name: 'la Fiesta de los Muertitos', country: 'México' },
];
