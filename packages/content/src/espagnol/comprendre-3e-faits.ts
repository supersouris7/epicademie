/**
 * Espagnol 3e, « Écouter et comprendre » (lot es-3e-05) : données citées. Chaque fait porte l'identifiant de sa source
 * (registre `sources.ts`) et une citation exacte : le programme (annexe 9 de l'arrêté du 5 mai 2025, classe de 3e) et le
 * Plan curricular del Instituto Cervantes (« 10. Referentes culturales. Inventario »).
 */
import type { Fait } from './se-presenter-faits.ts';

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });
const PROGRAMME = 'espagnol-college-2025';
const PCIC = 'cervantes-pcic-referentes-culturales';

export const FAITS_COMPRENDRE_3E: readonly Fait[] = [
  // Document sonore
  fait(
    'programme-radio',
    PROGRAMME,
    'comprendre les points principaux d’informations radiophoniques',
    'Il peut comprendre les points principaux de bulletins d’information radiophoniques ou de programmes télévisés sur des sujets',
  ),
  fait('programme-notes', PROGRAMME, 'la compréhension peut passer par la prise de notes', 'la prise de note'),
  // Opinion
  fait(
    'opinion-justifier',
    PROGRAMME,
    'exprimer et justifier une opinion',
    'Exprimer et justifier une opinion ; comparer, opposer, peser',
  ),
  fait('opinion-pour-moi', PROGRAMME, '« Para mí » introduit un avis', 'Para mí, lo más importante es apreciar'),
  fait(
    'opinion-nuance',
    PROGRAMME,
    'accord nuancé avec « pero » et justification avec « porque »',
    'Vale, de acuerdo, pero yo no estoy completamente de acuerdo contigo porque yo prefiero leer el libro',
  ),
  fait(
    'opinion-partager',
    PROGRAMME,
    '« (No) comparto tu opinión »',
    '(No) estoy de acuerdo contigo. / (No) comparto tu opinión.',
  ),
  fait(
    'opinion-hypothese',
    PROGRAMME,
    '« A lo mejor » et « Quizás » marquent l’hypothèse',
    'A lo mejor, viene mañana. / Quizás no le guste la paella.',
  ),
  fait('connecteurs-ajout', PROGRAMME, '« además » ajoute, « por ejemplo » illustre', 'ajouter un élément : además ;'),
  fait('connecteurs-exemple', PROGRAMME, '« por ejemplo » illustre', 'illustrer : por ejemplo, o sea ;'),
  fait('connecteurs-opposition', PROGRAMME, '« pero » oppose', 'exprimer une opposition : pero, en cambio ;'),
  fait('connecteurs-consequence', PROGRAMME, '« así » marque la conséquence', 'exprimer la conséquence : así.'),
  // Repères culturels
  fait(
    'colomb-1492',
    PROGRAMME,
    'débarquement de Colomb à Guanahani le 12 octobre 1492',
    'Le 12 octobre 1492 a profondément marqué l’histoire universelle. Le débarquement de Christophe Colomb et de ses équipages sur une plage de Guanahani',
  ),
  fait(
    'colomb-palos',
    PROGRAMME,
    'Colomb part du port de Palos un 3 août',
    'Fue el 3 de agosto cuando Cristóbal Colón zarpó del puerto de Palos.',
  ),
  fait(
    'engagement-figures',
    PROGRAMME,
    'Rigoberta Menchú, Eufrosina Cruz, las Cholitas escaladoras : figures de l’engagement',
    'que l’on soit célèbre (Rigoberta Menchú, Eufrosina Cruz, las Cholitas escaladoras)',
  ),
  fait(
    'guerre-civile',
    PROGRAMME,
    'Républicains et Brigades internationales contre les rebelles nationalistes',
    'les Républicains espagnols et les volontaires des Brigades internationales s’élevèrent contre les rebelles nationalistes au nom de la liberté et de la démocratie',
  ),
  fait(
    'nobel-paix',
    PCIC,
    'Rigoberta Menchú, prix Nobel de la paix',
    'Paz Carlos Saavedra Lamas, Adolfo Pérez Esquivel, Alonso García Robles, Óscar Arias Sánchez, Rigoberta Menchú Tum',
  ),
  fait(
    'nobel-litterature',
    PCIC,
    'Gabriela Mistral, Pablo Neruda, Gabriel García Márquez : prix Nobel de littérature',
    'Premios Nobel en los países hispanos José Echegaray, Jacinto Benavente, Gabriela Mistral, Juan Ramón Jiménez, Miguel Ángel Asturias, Pablo Neruda, Vicente Aleixandre, Gabriel García Márquez',
  ),
  fait(
    'reconquete',
    PCIC,
    'les Rois Catholiques, personnages de la Reconquête',
    'Personajes de la Reconquista los Reyes Católicos, don Pelayo, Alfonso VIII.',
  ),
  fait(
    'prehispanique-3e',
    PCIC,
    'Empires inca, aztèque et maya : période précolombienne ; Machu Picchu : culture préhispanique',
    'El periodo precolombino el Imperio inca, el Imperio azteca, el Imperio maya. Referentes de las culturas prehispánicas Machu Pichu, pirámides aztecas.',
  ),
];
