/**
 * Espagnol 3e, « Le groupe nominal » (lot es-3e-03) : données citées. Chaque fait porte l'identifiant de sa source
 * (registre `sources.ts`) et une citation exacte du Diccionario de la lengua española, du Plan curricular ou du
 * programme.
 */
import type { Fait } from './se-presenter-faits.ts';

const fait = (id: string, sourceId: string, claim: string, quote: string): Fait => ({ id, sourceId, quote, claim });
const PROGRAMME = 'espagnol-college-2025';

export const FAITS_GROUPE_NOMINAL_3E: readonly Fait[] = [
  fait('programme-diminutifs', PROGRAMME, 'diminutifs au programme', 'Diminutifs et suffixes : -ito, -illo.'),
  fait(
    'programme-mots',
    PROGRAMME,
    'mots polysémiques et faux amis au programme',
    'Quelques mots polysémiques (la muñeca, el piso, el cuarto) et faux-amis (la estación, hacer ilusión)',
  ),
  fait('programme-lo', PROGRAMME, '« lo » + adjectif au programme', "La substantivation de l'adjectif avec lo."),
  fait(
    'ito',
    'rae-dle-suf-ito',
    '-ito : petit ou affectueux',
    'Tiene valor diminutivo o afectivo. Ramita, hermanito, pequeñito',
  ),
  fait('ito-formes', 'rae-dle-suf-ito', 'formes -ecito, -cito', 'Solecito, piececito, corazoncito, mujercita.'),
  fait(
    'illo',
    'rae-dle-suf-illo',
    '-illo : petit ou affectueux',
    'Tiene valor diminutivo o afectivo. Arbolillo, librillo, guapillo, mentirosilla.',
  ),
  fait('illo-formes', 'rae-dle-suf-illo', 'formes -ecillo, -cillo', 'Panecillo, piececillo, amorcillo.'),
  fait('muneca-jouet', 'rae-dle-muneco', 'poupée', 'Juguete o adorno con figura de persona.'),
  fait(
    'muneca-poignet',
    'rae-dle-muneco',
    'poignet',
    'Parte del cuerpo humano en donde se articula la mano con el antebrazo.',
  ),
  fait(
    'piso-etage',
    'rae-dle-piso',
    'étage',
    'Cada una de las superficies horizontales de las que consta un edificio.',
  ),
  fait(
    'piso-appartement',
    'rae-dle-piso',
    'appartement',
    'Conjunto de habitaciones que constituyen vivienda independiente en una casa de varias alturas.',
  ),
  fait('cuarto-piece', 'rae-dle-cuarto', 'pièce d’un logement', 'espacio entre tabiques de una vivienda'),
  fait('cuarto-heure', 'rae-dle-cuarto', 'quart d’heure', 'Cada una de las cuatro partes en que se divide la hora.'),
  fait(
    'banco-siege',
    'rae-dle-banco',
    'banc',
    'Asiento, con respaldo o sin él, en que pueden sentarse dos o más personas.',
  ),
  fait('banco-banque', 'rae-dle-banco', 'banque', 'Empresa dedicada a realizar operaciones financieras'),
  fait(
    'carta-lettre',
    'rae-dle-carta',
    'lettre',
    'Papel escrito, y ordinariamente cerrado, que una persona envía a otra para comunicarse con ella.',
  ),
  fait('carta-menu', 'rae-dle-carta', 'carte d’un restaurant', 'lista de platos y bebidas que se pueden elegir'),
  fait(
    'estacion-saison',
    'rae-dle-estacion',
    'saison',
    'Cada una de las cuatro partes o tiempos en que se divide el año.',
  ),
  fait('estacion-gare', 'rae-dle-estacion', 'gare, station', 'sitio donde habitualmente hacen parada los vehículos'),
  fait(
    'ilusion',
    'rae-dle-ilusion',
    '« ilusión » : grande joie',
    'Viva complacencia en una persona, una cosa, una tarea, etc.',
  ),
  fait('exito', 'rae-dle-exito', '« éxito » : succès', 'Resultado feliz de un negocio, actuación, etc.'),
  fait('constipado', 'rae-dle-constipado', '« constipado » : rhume', 'catarro'),
  fait('largo', 'rae-dle-largo', '« largo » : long', 'Que tiene mucha longitud.'),
  fait('carpeta', 'rae-dle-carpeta', '« carpeta » : chemise pour papiers', 'sirve para guardar papel'),
  fait('subir', 'rae-dle-subir', '« subir » : monter', 'Ir o moverse hacia arriba.'),
  fait('salir', 'rae-dle-sens-salir', '« salir » : sortir', 'Pasar de dentro afuera.'),
  fait(
    'lo-adjectif',
    'rae-dle-art-el',
    '« lo » devant un adjectif au masculin singulier',
    'Ante adjetivos en masculino singular',
  ),
  fait('lo-de', 'rae-dle-art-el', 'exemple « lo bueno de »', 'Lo bueno de estar aquí.'),
  fait('lo-mejor', 'cervantes-pcic-neutro-lo', 'exemples avec « lo »', 'lo interesante, lo mejor, lo peor, lo de ayer'),
  fait(
    'sierra-scie',
    'rae-dle-sierra',
    '« sierra » : scie',
    'Herramienta para cortar madera, piedra u otros objetos duros',
  ),
  fait(
    'sierra-montagnes',
    'rae-dle-sierra',
    '« sierra » : partie d’une chaîne de montagnes',
    'Parte de una cordillera.',
  ),
];
