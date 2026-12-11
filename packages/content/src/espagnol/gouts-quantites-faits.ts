/**
 * Espagnol 5e, « Goûts et quantités » (lot es-5e-05) : données citées. Chaque fait porte l'identifiant de sa source
 * (registre `sources.ts`) et une citation exacte du texte consulté (copies d'archive web.archive.org : Real Academia
 * Española, le 06/12/2026 ; Instituto Cervantes, le 26/11/2026 ; programme : annexe 9 de l'arrêté du 5 mai 2025).
 */
import type { Fait } from './se-presenter-faits.ts';

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });
const PROGRAMME = 'espagnol-college-2025';
const PCIC = 'cervantes-pcic-gramatica-a1-a2';
const DPD_MUCHO = 'rae-dpd-mucho';
const DPD_ORD = 'rae-dpd-ordinales';

/** Extraits du programme où apparaissent des noms avec leur article (genre attesté). */
const NOMS_ALIMENTS =
  'el desayuno, la verdura, el pescado, la carne, una naranja, el queso, el postre, un plato, un cuchillo, la sopa, el pan';
const NOMS_CLASSE = 'Genre de noms courants (el cuaderno, la pizarra) et le pluriel (los lapices, las tijeras).';
const NOMS_MAISON = 'la casa, el patio, la habitación, el comedor, el salón, la cocina, el baño, la puerta, la ventana';

export const FAITS_GOUTS_QUANTITES: readonly Fait[] = [
  // Gustar
  fait('programme-gouts', PROGRAMME, 'poser une question sur les goûts, programme de 5e', '¿Te gusta el pescado?'),
  fait(
    'programme-negation',
    PROGRAMME,
    'dire qu’on n’aime pas du tout, programme de 5e',
    'No me gusta nada, ¡qué horror!',
  ),
  fait(
    'gustar-singulier',
    PCIC,
    '« gustar » : la chose aimée est le sujet, verbe au singulier',
    'Obligatorio con sustantivo sujeto en construcciones con el verbo gustar Me gusta la paella.',
  ),
  fait(
    'gustar-pluriel',
    PCIC,
    '« gustar » : celui qui aime n’est pas le sujet, le verbe se met au pluriel avec un nom pluriel',
    'Significado de experimentante semántico, pero no sujeto gramatical, con gustar Me gustan los coches.',
  ),
  fait('gustar-1re', PCIC, '« me » pour la 1re personne du singulier avec « gustar »', 'Me gusta el cine.'),
  fait(
    'gustar-article',
    PCIC,
    'le nom aimé s’emploie avec son article après « gustar »',
    'Incompatibilidad con el verbo gustar *Me gusta paella.',
  ),
  fait(
    'gustar-psychologique',
    PCIC,
    '« gustar » est un verbe d’émotion psychique',
    'Psicológicos de emoción psíquica: gustar',
  ),
  fait(
    'gustar-mucho-pcic',
    PCIC,
    '« me gusta mucho » : « mucho » après le verbe',
    'La profesora que tengo me gusta mucho.',
  ),
  fait(
    'programme-loisirs',
    PROGRAMME,
    'activités de loisirs au programme',
    'leer, ver una película, practicar deporte, tocar el piano/la guitarra, bailar, nadar',
  ),
  fait(
    'programme-animaux',
    PROGRAMME,
    'animaux courants au programme',
    'el caballo, el gato, el perro, el pájaro, el ratón',
  ),
  fait('programme-aliments', PROGRAMME, 'genre des aliments du programme', NOMS_ALIMENTS),
  fait('programme-lieux', PROGRAMME, 'lieux de loisirs au programme', 'el cine, la piscina, el parque'),
  // Muy et mucho
  fait(
    'mucho-adverbe',
    DPD_MUCHO,
    '« mucho » est adverbe après un verbe',
    'La forma mucho funciona también como adverbio, con el significado de ‘abundantemente o intensamente’',
  ),
  fait(
    'muy-apocope',
    DPD_MUCHO,
    '« mucho » devient « muy » devant un adjectif ou un adverbe',
    'toma la forma apocopada muy cuando precede a un adjetivo o a un adverbio',
  ),
  fait(
    'muy-superlatif',
    DPD_MUCHO,
    '« muy » + adjectif ou adverbe',
    'La forma apocopada muy se antepone a los adjetivos y adverbios para construir el grado superlativo: muy grave, muy cerca.',
  ),
  fait('muy-pcic', PCIC, '« muy » + adjectif', 'Superlativo absoluto con adverbio muy muy guapo'),
  fait(
    'mucho-comparatifs',
    DPD_MUCHO,
    '« mucho » reste entier devant más, menos, mejor, peor, mayor, menor',
    'salvo que se trate de los comparativos mejor, peor, mayor, menor, más, menos, antes o después, casos en que, en la lengua culta actual, mucho conserva su forma plena',
  ),
  fait('mucho-comparatif-ex', DPD_MUCHO, 'exemple avec un comparatif', 'Tú estás mucho peor que yo'),
  fait(
    'programme-comparatifs',
    PROGRAMME,
    'comparatifs de supériorité au programme',
    'Comparatifs de supériorité et d’infériorité (más/menos alto que yo)',
  ),
  fait(
    'programme-muy',
    PROGRAMME,
    '« muy » devant un adjectif dans un texte du programme',
    'Vivo en el centro de Tegucigalpa, en una casa muy bonita.',
  ),
  // Poco et mucho
  fait(
    'programme-quantificateurs',
    PROGRAMME,
    'quantificateurs au programme de 5e',
    'Quantificateurs : poco/poca/pocos/pocas, mucho/mucha/muchos/muchas.',
  ),
  fait(
    'pcic-quantificateurs',
    PCIC,
    '« mucho » varie en genre et en nombre',
    'Variación de género y número Hace mucho calor. Tengo muchos amigos.',
  ),
  fait(
    'mucho-accord',
    DPD_MUCHO,
    '« mucho » adjectif s’accorde avec le nom',
    'va antepuesto al sustantivo, con el que debe concordar en género y número',
  ),
  fait('mucho-agua', DPD_MUCHO, 'exemple d’accord au féminin', 'Había tragado mucha agua'),
  fait(
    'mucho-hambre',
    DPD_MUCHO,
    'nom féminin commençant par un « a » tonique : « mucha »',
    'Debe evitarse el empleo de la forma masculina mucho ante sustantivos femeninos que comienzan por /a/ tónica',
  ),
  fait(
    'poco-definition',
    'rae-dle-poco',
    '« poco » : peu, en nombre ou en quantité',
    'En número, cantidad o intensidad escasos respecto de lo regular, ordinario o preciso.',
  ),
  fait(
    'poco-exemples',
    'rae-dle-poco',
    '« poco » s’accorde avec le nom',
    'Pocos armarios. La poca agua que había. Poco peligro.',
  ),
  fait('poco-contraire', 'rae-dle-poco', '« poco » a pour contraire « mucho »', 'Ant.: mucho.'),
  fait('programme-manger', PROGRAMME, '« comer mucho/poco » au programme', 'tener hambre, comer mucho/poco'),
  fait('programme-frio', PROGRAMME, '« tener mucho frío » au programme', 'Tengo mucho frío.'),
  fait('programme-classe', PROGRAMME, 'genre des noms de la classe', NOMS_CLASSE),
  fait('programme-maison', PROGRAMME, 'genre des noms de la maison', NOMS_MAISON),
  // Ordinaux
  fait('programme-ordinaux', PROGRAMME, 'nombres ordinaux au programme', 'Nombres ordinaux (primero, segundo).'),
  fait('programme-menu', PROGRAMME, 'ordinaux dans le menu', 'de primero/de segundo/de postre'),
  fait('programme-piso', PROGRAMME, 'ordinal avec « piso »', 'el cuarto piso'),
  fait(
    'pcic-ordinaux',
    PCIC,
    'ordinaux jusqu’au dixième',
    'Ordinales, hasta 10.º Variación de género primero / primera , segundo / segunda',
  ),
  fait(
    'pcic-apocope',
    PCIC,
    '« primero » et « tercero » s’abrègent devant un nom',
    'primero / primer, tercero / tercer',
  ),
  fait(
    'ordinaux-simples',
    DPD_ORD,
    'ordinaux simples de 1 à 9',
    'Son ordinales simples los correspondientes a los números 1 al 9: primero, segundo, tercero',
  ),
  fait(
    'ordinaux-accord',
    DPD_ORD,
    'les ordinaux varient en genre et en nombre',
    'todos los ordinales presentan variación de género y número',
  ),
  fait(
    'ordinaux-apocope',
    DPD_ORD,
    '« primer » et « tercer » devant un nom masculin singulier',
    'Los ordinales primero y tercero se apocopan en las formas primer y tercer cuando preceden a un sustantivo masculino',
  ),
  fait('ordinaux-exemple', DPD_ORD, 'exemple d’ordinal avec « piso »', 'Vivo en el primer piso'),
  fait(
    'ordinaux-rang',
    DPD_ORD,
    'les ordinaux disent le rang dans une série',
    'indican el lugar que ocupa, dentro de una serie ordenada, el elemento al que se refieren',
  ),
  fait(
    'ordinaux-dixaines',
    DPD_ORD,
    'ordinal de 10',
    'los correspondientes a todas las decenas (del 10 al 90): décimo',
  ),
  fait('ordinaux-tableau', DPD_ORD, 'ordinaux de 5 à 8, avec leur féminin', 'quinto, fem. quinta'),
  fait('ordinaux-tableau-8', DPD_ORD, 'ordinal de 8', 'octavo, fem. octava'),
  fait(
    'ordinaux-abreviation',
    DPD_ORD,
    'abréviation d’un ordinal : chiffre et lettre en exposant',
    'la numeración arábiga seguida de letra volada',
  ),
  fait('ordinaux-septimo', DPD_ORD, '« séptimo » ou « sétimo »', 'séptimo, fem. séptima ( también sétimo, -ma)'),
];
