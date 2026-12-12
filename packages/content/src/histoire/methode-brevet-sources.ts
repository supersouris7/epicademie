/**
 * Preuves du chapitre de 3e « Repères et méthode (brevet) » : les repères des trois années du cycle 4 reprennent les
 * citations déjà enregistrées par les chapitres de 5e, 4e et 3e ; s'ajoutent les compétences du programme et les
 * extraits des documents officiels lus au niveau 5 (Légifrance, Union européenne), recopiés mot pour mot.
 */
import { PREUVES as ISLAM } from './chretientes-islam-sources.ts';
import { PREUVES as THEME3 } from './france-xixe-sources.ts';
import { PREUVES as GUERRES } from './guerres-totales-sources.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as MONDE } from './monde-1945-sources.ts';
import { PREUVES as FEODAL } from './occident-feodal-sources.ts';
import { PREUVES as REPERES4 } from './reperes-4e-sources.ts';
import { PREUVES as REPERES5 } from './reperes-5e-sources.ts';
import { PREUVES as SECONDE } from './seconde-guerre-sources.ts';
import { PREUVES as CM2 } from './se-reperer-cm2-sources.ts';
import { PREUVES as EUROPE } from './transformations-europe-sources.ts';
import { PREUVES as THEME1 } from './xviiie-siecle-sources.ts';
import { PREUVES as THEME2 } from './xixe-siecle-sources.ts';

const programme = (quote: string) => ({ source: 'cycle4-2020', quote });
const declaration = (quote: string) => ({ source: 'ddhc-1789', quote });
const preambule = (quote: string) => ({ source: 'legifrance-preambule-1946', quote });
const schuman = (quote: string) => ({ source: 'ue-declaration-schuman', quote });

export const PREUVES = {
  // ——— Compétences du programme du cycle 4 ———
  retrouver: programme(
    'Ils peuvent ainsi retrouver, à l’aide de ces repères, ce qui donne aux grandes périodes de l’histoire de l’humanité leurs caractéristiques.',
  ),
  ordonner: programme('Ordonner des faits les uns par rapport aux autres.'),
  continuites: programme(
    'Identifier des continuités et des ruptures chronologiques pour s’approprier la périodisation de l’histoire',
  ),
  sensGeneral: programme('Comprendre le sens général d’un document.'),
  identifier: programme('Identifier le document et son point de vue particulier.'),
  extraire: programme(
    'Extraire des informations pertinentes pour répondre à une question portant sur un document ou plusieurs documents, les classer, les hiérarchiser.',
  ),
  confronter: programme('Confronter un document à ce qu’on peut connaître par ailleurs du sujet étudié.'),
  expliquer: programme(
    'Utiliser ses connaissances pour expliciter, expliquer le document et exercer son esprit critique.',
  ),
  verifier: programme('Vérifier l’origine/la source des informations et leur pertinence.'),
  pratique: programme(
    'Ces compétences, qui s’exercent sur des documents du passé, constituent une véritable et rigoureuse initiation à la pratique de l’histoire',
  ),
  lexique: programme('S’approprier et utiliser un lexique spécifique en contexte.'),
  cinquieme: programme(
    'Le retour au pouvoir du général de Gaulle en 1958 donne naissance à la Ve République marquée par le renforcement du pouvoir exécutif et le scrutin majoritaire.',
  ),

  // ——— Repères de 5e ———
  hegire: ISLAM.hegire,
  couronnement: ISLAM.couronnement,
  traiteVerdun: ISLAM.verdun,
  capet: FEODAL.repere987,
  schisme: ISLAM.schisme,
  bouvines: REPERES5.repereBouvines,
  bagdad: ISLAM.bagdad,
  centAns: FEODAL.centAns,
  peste: FEODAL.peste,
  constantinople: EUROPE.constantinople,
  amerique: EUROPE.amerique,
  theses: EUROPE.theses,
  nantes: EUROPE.repereNantes,
  louisXIV: EUROPE.regne,

  // ——— Repères de 4e ———
  encyclopedie: REPERES4.parution,
  revolution: REPERES4.debutRevolution,
  napoleon: REPERES4.napoleon,
  suffrage: REPERES4.suffrage,
  republique3: REPERES4.proclamation,
  ecole: REPERES4.ferryEcole,
  dreyfus: REPERES4.dreyfus,
  exposition: REPERES4.exposition,
  separation: REPERES4.separation,
  codeNoir: THEME1.codeDate,
  algerie1830: THEME2.algerie,
  ancienRegime: REPERES4.ruptureAncienRegime,
  ruptureVote: REPERES4.ruptureVote,
  continuiteCommerce: REPERES4.continuiteCommerce,

  // ——— Repères de 3e ———
  grandeGuerre: GUERRES.reperesGuerre,
  armeniens: GUERRES.armeniensProgramme,
  revolutionRusse: GUERRES.revolution1917,
  frontPopulaire: GUERRES.victoire,
  hitler: SECONDE.hitler1933,
  guerre1939: SECONDE.guerre1939,
  appel: SECONDE.appel,
  armistice1940: SECONDE.armistice,
  debarquement: SECONDE.debarquement,
  victoire1945: SECONDE.victoire,
  schumanDate: MONDE.schuman9mai,
  ceca: MONDE.ceca,
  rome: MONDE.rome,
  contexteFroid: MONDE.contexte,
  independanceAlgerie: MONDE.independance,
  guerreAlgerie: MONDE.guerreAlgerie,
  mur: MONDE.murDate,
  chuteMur: MONDE.chuteMur,
  finUrss: MONDE.finGuerreFroide,
  maastricht: MONDE.maastricht,

  // ——— Périodes et mesure du temps ———
  moyenAge: CM2.moyenAge1453,
  modernes: CM2.modernes,
  contemporaine: CM2.contemporaine,
  siecle: CM2.siecle,
  bornes: CM2.bornes,
  millenaire: CM2.millenaire,
  chronologie: CM2.chronologie,

  // ——— Vocabulaire ———
  genocide: SECONDE.definition,
  armistice: SECONDE.armisticeDef,
  deportation: SECONDE.deportation,
  antisemitisme: SECONDE.antisemitisme,
  collaboration: SECONDE.collaboration,
  maquis: SECONDE.maquis,
  totalitaire: GUERRES.totalitaire,
  guerreFroide: MONDE.indirect,
  colonie: THEME2.colonie,
  metropole: THEME2.metropole,
  protectorat: THEME2.protectorat,
  abolitionnisme: THEME2.abolitionnisme,
  salariat: THEME2.salariat,
  laicite: THEME3.laicite,
  censitaire: THEME3.censitaire,
  feminisme: THEME3.feminisme,

  // ——— Documents officiels ———
  article1: declaration('Les hommes naissent et demeurent libres et égaux en droits.'),
  article3: declaration('Le principe de toute souveraineté réside essentiellement dans la nation.'),
  article6: declaration('La loi est l’expression de la volonté générale.'),
  article11: declaration(
    'La libre communication des pensées et des opinions est un des droits les plus précieux de l’homme',
  ),
  lendemain: preambule(
    'Au lendemain de la victoire remportée par les peuples libres sur les régimes qui ont tenté d’asservir et de dégrader la personne humaine',
  ),
  femmes: preambule('La loi garantit à la femme, dans tous les domaines, des droits égaux à ceux de l’homme.'),
  enseignement: preambule(
    'L’organisation de l’enseignement public gratuit et laïque à tous les degrés est un devoir de l’Etat.',
  ),
  pasDunCoup: schuman(
    'L’Europe ne se fera pas d’un coup, ni dans une construction d’ensemble: elle se fera par des réalisations concrètes',
  ),
  charbon: schuman(
    'Le Gouvernement français propose de placer l’ensemble de la production franco-allemande du charbon et d’acier sous une Haute Autorité commune',
  ),
  prononcee: schuman(
    'Cette déclaration a été prononcée par Robert Schuman, ministre des affaires étrangères français, le 9 mai 1950.',
  ),
} satisfies Record<string, Preuve & { readonly source: string }>;
