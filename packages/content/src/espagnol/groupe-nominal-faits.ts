/**
 * Espagnol 5e, « Le groupe nominal » (lot es-5e-04) : données citées. Chaque fait porte l'identifiant de sa source
 * (registre `sources.ts`) et une citation exacte du texte consulté : programme (annexe 9 de l'arrêté du 5 mai 2025,
 * classe de 5e) et Plan curricular del Instituto Cervantes, « Gramática. Inventario A1-A2 » (copie d'archive
 * web.archive.org du 26/11/2026).
 */
import type { Fait } from './se-presenter-faits.ts';

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });
const PROGRAMME = 'espagnol-college-2025';
const PCIC = 'cervantes-pcic-gramatica-a1-a2';

export const FAITS_GROUPE_NOMINAL: readonly Fait[] = [
  // Programme de la classe de 5e
  fait('programme-accords', PROGRAMME, 'accords de genre et de nombre au programme', 'Accords de genre et de nombre.'),
  fait(
    'programme-genre-nombre',
    PROGRAMME,
    'noms courants : genre et pluriel (el cuaderno, la pizarra, los lápices)',
    'Genre de noms courants (el cuaderno, la pizarra) et le pluriel (los lapices, las tijeras).',
  ),
  fait(
    'programme-pays',
    PROGRAMME,
    'pas de déterminant devant les continents, pays et régions',
    'Absence de déterminant devant les noms de continents, pays et régions (Europa, África, España, Andalucía, Guatemala).',
  ),
  fait(
    'programme-articles',
    PROGRAMME,
    'articles définis et indéfinis au programme',
    'Articles définis (el/la/los/las) ; deux formes d’articles indéfinis (un/una, unos/unas).',
  ),
  fait(
    'programme-possessifs',
    PROGRAMME,
    'possessifs : première et deuxième personnes du singulier',
    'Possessifs (première et deuxième personnes du singulier).',
  ),
  fait(
    'programme-demonstratifs',
    PROGRAMME,
    'démonstratifs este / esta / estos / estas au programme',
    '(A2) Quelques déterminants démonstratifs (este/esta/estos/estas).',
  ),
  fait(
    'programme-regions',
    PROGRAMME,
    'régions avec article : las Baleares, las islas Canarias',
    'Andalucía, Cataluña, las Baleares, las islas Canarias',
  ),

  // Genre
  fait('genre-o-a', PCIC, 'masculin en -o, féminin en -a', 'Masculino en o y femenino en a'),
  fait('genre-ami', PCIC, 'exemples : amigo / amiga', 'amigo, vecino, libro'),
  fait('genre-consonne', PCIC, 'après une consonne, le genre s’apprend avec le mot', 'el árbol'),
  fait('genre-catedral', PCIC, 'exemple féminin en consonne', 'la catedral'),
  fait('genre-abreviation', PCIC, 'féminin en -o venant d’une abréviation', 'Procedente de una abreviación'),
  fait('genre-foto', PCIC, 'la foto, la moto', 'la moto / motocicleta, la foto / fotografía'),
  fait('genre-ma', PCIC, 'noms en -ma masculins', 'Sustantivos terminados en ma'),
  fait('genre-problema', PCIC, 'el problema, el tema', 'el problema, el tema'),
  fait('genre-dia', PCIC, 'el día masculin', 'el día'),
  fait('genre-mano', PCIC, 'la mano féminin', 'la mano'),
  fait('genre-profesor', PCIC, 'el profesor / la profesora : -a s’ajoute après dor, tor, sor', 'el profesor'),
  fait('genre-invariable', PCIC, 'noms de personne en -ista : seul l’article change', 'el / la artista'),
  fait('genre-invariable-regle', PCIC, 'le genre se lit à l’article', 'el género se sabe por el artículo'),

  // Nombre
  fait('nombre-voyelle', PCIC, 'après une voyelle : -s', 'Terminación en vocal: plural s'),
  fait('nombre-consonne', PCIC, 'après une consonne : -es', 'Terminación en consonante: plural es'),
  fait('nombre-mesa', PCIC, 'exemples en voyelle', 'mesa / mesas'),
  fait('nombre-arbol', PCIC, 'exemple en consonne', 'árbol / árboles'),
  fait('nombre-pared', PCIC, 'exemple en consonne', 'pared / paredes'),
  fait('nombre-tenedor', PCIC, 'exemple en consonne', 'tenedores'),
  fait('nombre-pais', PCIC, 'país / países', 'país / países'),
  fait('nombre-coche', PCIC, 'el coche / los coches', 'el coche / los coches'),

  // Articles
  fait('article-def-forme', PCIC, 'article défini : el, la, los, las', 'Paradigma regular: el, la, los, las'),
  fait('article-indef-forme', PCIC, 'article indéfini : un, una, unos, unas', 'Paradigma regular: un, una, unos, unas'),
  fait(
    'article-indef-premiere',
    PCIC,
    'l’article indéfini présente une chose nouvelle',
    'Primera mención (referentes nuevos)',
  ),
  fait('article-indef-ex', PCIC, 'exemple de première mention', 'Tengo un libro.'),
  fait('article-def-seconde', PCIC, 'l’article défini reprend une chose déjà citée', 'Segunda mención'),
  fait('article-def-ex', PCIC, 'exemple de seconde mention', 'El curso es interesante.'),
  fait('article-hay', PCIC, 'avec « hay », un article indéfini', 'Obligatorio con hay'),
  fait('article-nom-propre', PCIC, 'pas d’article devant un prénom', 'Nombres de pila sin artículo'),

  // Possessifs
  fait('possessif-formes', PCIC, 'mi, mis, tu, tus', 'mi, mis, tu, tus'),
  fait('possessif-nombre', PCIC, 'un seul possesseur : le possessif varie en nombre', 'Variación de número'),
  fait('possessif-exemple', PCIC, 'exemple : mi libro / mis libros', 'mi libro / mis libros'),
  fait('possessif-position', PCIC, 'le possessif se place devant le nom', 'mi libro / *libro mi'),
  fait('possessif-article', PCIC, 'pas d’article avec le possessif', '*la mi amiga'),
  fait('possessif-hay', PCIC, 'pas de possessif après « hay »', '*Hay mis amigos.'),

  // Démonstratifs
  fait('demonstratif-formes', PCIC, 'este, esta, estos, estas', 'este, esta, estos, estas'),
  fait('demonstratif-proche', PCIC, 'este : proche de celui qui parle', 'Cercanía respecto al hablante y al oyente'),
  fait('demonstratif-exemple', PCIC, 'exemple : este libro', 'este libro'),
  fait(
    'demonstratif-position',
    PCIC,
    'le démonstratif se place devant le nom',
    'Posición del demostrativo: delante del sustantivo',
  ),
  fait('demonstratif-article', PCIC, 'pas d’article avec le démonstratif', '*el este'),

  // Pays
  fait('pays-sans-article', PCIC, 'pays sans article', 'Países sin artículo'),
  fait('pays-exemples', PCIC, 'exemples : España, Italia', 'España'),
  fait('pays-exception', PCIC, 'exception : El Salvador', 'Excepción: El Salvador'),
  fait('villes-sans-article', PCIC, 'les villes aussi', 'Ciudades y localidades'),
];
