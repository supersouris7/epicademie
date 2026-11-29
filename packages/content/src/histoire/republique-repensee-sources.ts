/**
 * Preuves du chapitre de 3e « Une République repensée » : chacune cite un identifiant du registre (`sources.ts`) et la
 * citation exacte du texte. La ressource d’Éduscol du thème date de 2016 ; le programme en vigueur est celui de 2020.
 */
import { PREUVES as GUERRES } from './guerres-totales-sources.ts';
import type { Preuve } from './kit.ts';

const de = (source: string) => (quote: string) => ({ source, quote });

const programme = de('cycle4-2020');
const eduscol = de('eduscol-3e-republique-repensee');
const vichy = de('vie-publique-vichy-resistance');
const ive = de('vie-publique-ive-republique');
const tourmente = de('an-republique-tourmente');
const secu = de('vie-publique-protection-sociale');
const femmesAn = de('an-vote-femmes');
const femmesVp = de('vie-publique-vote-femmes');
const emc = de('emc-2024');
const innovations = de('vie-publique-innovations-ve');
const election = de('vie-publique-president-election');
const premier = de('vie-publique-premier-ministre');
const cohabitations = de('vie-publique-cohabitations');
const en1981 = de('vie-publique-presidentielle-1981');
const abolition = de('vie-publique-abolition-1981');
const chrono = de('vie-publique-droits-femmes-chrono');
const sphere = de('vie-publique-femmes-sphere-privee');
const voter = de('vie-publique-droit-de-voter');
const insee = de('insee-immigres');

export const PREUVES = {
  // ——— Refonder la République (1944-1947) ———
  frontPopulaire: GUERRES.alliance1936,
  reformesCnr: programme(
    'L’important programme de réformes du Conseil national de la Résistance prolonge et complète celui du Front Populaire, il élargit la démocratie dans un sens social.',
  ),
  programmeCnr: eduscol(
    'Le programme du Conseil National de la Résistance (15 mars 1944) initie une refondation de la République dans un sens plus social, et une nouvelle République voit le jour en 1946, non sans difficultés.',
  ),
  fin1947: eduscol('1947 marque la fin définitive de l’union de la Résistance avec l’entrée dans la guerre froide.'),
  repere1944: eduscol(
    '1944-1945 : Libération, le général de Gaulle prend la tête du GPRF qui met en œuvre le programme du CNR (ex : création de la sécurité sociale). Les femmes obtiennent le droit de vote.',
  ),
  gprf: vichy(
    'qui se transforme en Gouvernement provisoire de la République française (GPRF) à la veille du débarquement allié de juin 1944',
  ),
  ordonnance9aout: vichy(
    'Le 9 août 1944, le GPRF adopte une ordonnance proclamant le rétablissement de la légalité républicaine.',
  ),
  libertes: tourmente(
    'Dès la libération de Paris, le Gouvernement provisoire de la République française rétablit les libertés républicaines et engage une série de réformes qui seront mises en oeuvre tout au long des années 1944 et 1945.',
  ),
  securite: secu(
    'Dès sa création le 4 octobre 1945, la sécurité sociale affiche l’objectif de généraliser progressivement la protection sociale à l’ensemble des résidents du territoire.',
  ),
  ordonnanceVote: femmesAn(
    '21 avril 1944 L’article 17 de l’ordonnance portant organisation des pouvoirs publics en France après la Libération dispose que « les femmes sont électrices et éligibles dans les mêmes conditions que les hommes »',
  ),
  premierVote: femmesAn('29 avril -13 mai 1945 Premier vote des femmes aux élections municipales'),
  preambule: emc('La loi garantit à la femme, dans tous les domaines, des droits égaux à ceux de l’homme.'),

  quatrieme: femmesVp('Rédigé et adopté en 1946, le préambule de la Constitution de la IVe République'),

  // ——— La Ve République ———
  naissanceVe: programme(
    'Le retour au pouvoir du général de Gaulle en 1958 donne naissance à la Ve République marquée par le renforcement du pouvoir exécutif et le scrutin majoritaire.',
  ),
  instabilite: ive('On compte 24 gouvernements entre 1947 et 1958.'),
  crise: eduscol('La crise algérienne amène le retour au pouvoir de Charles de Gaulle'),
  investiture: innovations('les parlementaires accordent l’investiture au général de Gaulle le 1er juin'),
  debre: innovations(
    'Charles de Gaulle confie à son garde des Sceaux, Michel Debré, la préparation d’une nouvelle Constitution.',
  ),
  executif: programme('le renforcement du pouvoir exécutif'),
  promulgation: innovations('Elle est promulguée le 4 octobre 1958.'),
  suffrageDirect: election('Le président de la République est élu au suffrage universel direct depuis 1962.'),
  reforme1962: election(
    "comptait un peu plus de 80 000 grands électeurs. C'est la révision constitutionnelle du 6 novembre 1962 qui a institué l'élection du président de la République au suffrage universel direct. Cette réforme a été acceptée par les Français par référendum (62% de oui). La première élection présidentielle au suffrage universel direct a eu lieu en 1965",
  ),
  deuxTours: election('L’élection est organisée selon un mode de scrutin majoritaire à deux tours.'),
  desaveu: eduscol('son désaveu lors du référendum de 1969, consécutif aux événements de 1968, entraîne son départ'),
  alternance: en1981('L’alternance politique est complète ; c’est la première fois depuis 1958.'),
  gauche: en1981('Pour la première fois un Président de gauche est élu (François Mitterrand : 51,8%).'),
  dix: en1981('L’élection de François Mitterrand le 10 mai 1981'),
  peine: abolition(
    'La loi portant abolition de la peine de mort est promulguée par François Mitterrand le 9 octobre 1981',
  ),
  cohabitation: cohabitations(
    'Pour la première fois dans l’histoire de la Ve République, en mars 1986, majorité présidentielle et majorité parlementaire ne concordent plus.',
  ),
  camps: eduscol(
    'de 1986 à 1988, le Président François Mitterrand et le Premier ministre Jacques Chirac appartiennent à des camps différents',
  ),
  nominations: premier(
    'C’est ce qu’ont illustré les nominations de Jacques Chirac en 1986, d’Édouard Balladur en 1993 et de Lionel Jospin en 1997.',
  ),

  // ——— Femmes et hommes dans la société ———
  transformations: programme(
    'la société française connaît des transformations décisives : place des femmes, nouvelles aspirations de la jeunesse, développement de l’immigration, vieillissement de la population, montée du chômage',
  ),
  mobilisations: eduscol('une partie mobilisée de la jeunesse en 1968, les mouvements féministes par la suite'),
  scolarite: eduscol('la limite de la scolarité obligatoire a été portée à 16 ans en 1959'),
  babyboom: eduscol(
    'alors que le chômage commence à monter et que le baby-boom est bien fini (le taux de natalité baisse depuis 1965 et ne se stabilise qu’en 1975)',
  ),
  restriction: eduscol(
    'la crise économique et la montée du chômage qui s’amorce conduisent à une restriction de l’immigration économique',
  ),
  immigration60: eduscol(
    'les années 1960, marquées par une demande importante de main d’œuvre, voient l’immigration augmenter et se diversifier',
  ),
  reconstruction: insee(
    "comblant les besoins de main-d'oeuvre nés de la reconstruction d'après-guerre, puis de la période des Trente Glorieuses",
  ),
  loi1965: sphere(
    'Cette loi met fin à l’incapacité de la femme mariée qui peut désormais ouvrir un compte en banque et exercer une profession sans l’autorisation de son mari.',
  ),
  neuwirth: chrono('Loi n° 67-1176, dite "loi Neuwirth", qui autorise la contraception.'),
  autoriteParentale: sphere(
    'La loi n° 70-459 du 4 juin 1970 supprime le statut de "chef de famille" du code civil et substitue à la notion de puissance paternelle celle d’autorité parentale commune au père et à la mère.',
  ),
  mlf: chrono('26 août 1970 Naissance du Mouvement de libération des femmes (MLF)'),
  salaire: chrono(
    '22 décembre 1972 Loi n° 72-1143, qui pose le principe de l’égalité de rémunération entre les hommes et les femmes.',
  ),
  majorite: voter('à l’abaissement de la majorité de 21 à 18 ans en 1974'),
  veil: sphere(
    'la loi n° 75-17 du 17 janvier 1975, dite "loi Veil", relative à l\'interruption volontaire de la grossesse (IVG) dépénalise l’avortement',
  ),
  divorce: chrono(
    '11 juillet 1975 Loi n° 75-617 portant réforme du divorce, qui autorise le divorce par consentement mutuel',
  ),
} satisfies Record<string, Preuve & { readonly source: string }>;
