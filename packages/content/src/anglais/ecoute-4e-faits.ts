/**
 * Anglais 4e, « Écouter et comprendre » (lot an-4e-07) : données citées. Chaque fait porte l'identifiant de sa
 * source (registre `sources.ts`) et une citation exacte : programme d'anglais du collège (annexe 3 de l'arrêté du
 * 5 mai 2025, partie « Classe de quatrième »), fiche pays de l'Union européenne et British Council, consultés le
 * 29/11/2026 (copies d'archive web.archive.org). Les espaces et retours à la ligne sont réduits à une espace.
 *
 * Programme (4e) : documents audio variés et plus longs ; repérer et hiérarchiser les informations ; cinq axes sur
 * six, dont obligatoirement l'axe 6 (l'Irlande). Les documents et récits des exercices sont inventés ; seuls les
 * repères culturels affirment des faits réels.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const UE = 'ue-irlande';
const FACTS = 'bc-teens-ireland-facts';
const PATRICK = 'bc-teens-saint-patrick';

export const FAITS: readonly Fait[] = [
  fait(
    'documents-varies',
    PROG,
    'En 4e, à l’oral comme à l’écrit, les documents deviennent de plus en plus variés, complexes et relativement longs.',
    'Les documents de 4e sont variés et plus longs.',
  ),
  fait(
    'hierarchiser',
    PROG,
    'Celui-ci identifie des informations simples pour en déduire le sens global et les hiérarchise pour une compréhension plus fine.',
    'L’élève relève des informations simples puis les classe par importance.',
  ),
  fait(
    'principales',
    PROG,
    'Il peut repérer et comprendre les informations principales relevant de situations prévisibles ou de sujets familiers',
    'Au niveau A2+, l’élève repère les informations principales.',
  ),
  fait(
    'nature',
    PROG,
    'S’appuyer sur la source et les éléments périphériques (titre, auteur, date) et sur les images pour identifier la nature du document audio ou vidéo par exemple.',
    'On identifie la nature d’un document audio à partir d’indices.',
  ),
  fait(
    'repetitions',
    PROG,
    'Repérer les répétitions de mots accentués pour saisir le thème évoqué.',
    'Les mots répétés aident à trouver le thème.',
  ),
  fait(
    'digressions',
    PROG,
    'S’appuyer sur ce qui permet de distinguer une information principale et des digressions.',
    'Une stratégie de 4e : distinguer l’information principale des digressions.',
  ),
  fait(
    'chronologie',
    PROG,
    'S’appuyer sur les temps et les marqueurs spatiotemporels pour identifier la progression globale de la trame narrative',
    'Les temps et les mots de temps aident à suivre un récit.',
  ),
  fait(
    'autonomie',
    PROG,
    'l’élève est encouragé à écouter ou visionner des supports authentiques en autonomie',
    'En 4e, on écoute aussi des documents en autonomie.',
  ),
  fait(
    'recueillir',
    PROG,
    'recueillir des informations pertinentes pour réaliser une courte présentation orale ou écrite',
    'Les informations relevées servent à préparer une courte présentation.',
  ),
  fait('axe-irlande', PROG, 'Le sixième axe porte sur l’Irlande', 'L’Irlande est l’axe obligatoire de la 4e.'),
  fait('irlande-1922', PROG, 'Indépendante depuis 1922', 'L’Irlande est indépendante depuis 1922.'),
  fait(
    'irlande-1973',
    UE,
    'EU Member State: since 1 January 1973',
    'L’Irlande est dans l’Union européenne depuis 1973.',
  ),
  fait(
    'irlande-zone-euro',
    UE,
    'Euro area: member since 1 January 1999',
    'L’Irlande est dans la zone euro depuis 1999.',
  ),
  fait('irlande-euro', UE, 'Currency: euro (€)', 'La monnaie de l’Irlande est l’euro.'),
  fait('irlande-langues', UE, 'Official EU language(s): Irish, English', 'Langues officielles : irlandais et anglais.'),
  fait(
    'irlande-capitale',
    FACTS,
    'the republic (or Eire) is independent, and its capital is Dublin. Therefore, its currency is not the pound, but the euro.',
    'Dublin est la capitale de la république ; on n’y paie pas en livres.',
  ),
  fait(
    'irlande-nord',
    FACTS,
    'The north, also known as Ulster, is part of the United Kingdom (so its currency is the pound) and its capital is Belfast.',
    'Le Nord fait partie du Royaume-Uni ; sa capitale est Belfast.',
  ),
  fait(
    'irlande-sports',
    FACTS,
    'the Irish also have their own sports such as hurling and Gaelic football',
    'Le hurling et le football gaélique sont des sports irlandais.',
  ),
  fait(
    'irlande-symboles',
    FACTS,
    'Popular symbols of Ireland include the harp, the Celtic cross and the shamrock.',
    'La harpe et le trèfle sont des symboles de l’Irlande.',
  ),
  fait(
    'irlande-drapeau',
    FACTS,
    'The Irish flag consists of three vertical stripes in green, white and orange.',
    'Le drapeau a trois bandes verte, blanche et orange.',
  ),
  fait(
    'irlande-ile',
    FACTS,
    'Ireland is the third largest island in Europe',
    'L’île d’Irlande est la troisième plus grande d’Europe.',
  ),
  fait(
    'patrick-date',
    PATRICK,
    "Saint Patrick's Day is a national Irish holiday that is celebrated on 17 March every year.",
    'La fête a lieu le 17 mars.',
  ),
  fait(
    'patrick-patron',
    PATRICK,
    "It is a celebration of Saint Patrick, Ireland's patron saint, who died on that date.",
    'Saint Patrick est le saint patron de l’Irlande.',
  ),
  fait(
    'accueil',
    PROG,
    'Céad míle fáilte, bienvenue cent mille fois',
    'La formule irlandaise signifie « bienvenue cent mille fois ».',
  ),
  fait(
    'route-atlantique',
    PROG,
    'The Wild Atlantic Way: une route source d’inspiration',
    'Le Wild Atlantic Way est une route.',
  ),
  fait('ncaa', PROG, 'NCAA, le sport universitaire aux États-Unis', 'La NCAA concerne le sport universitaire.'),
  fait('hockey', PROG, 'Le hockey sur glace : une institution au Canada', 'Le hockey sur glace est une institution.'),
  fait('cricket', PROG, 'Le cricket dans les pays du Commonwealth', 'Le cricket se joue dans le Commonwealth.'),
  fait(
    'aussie',
    PROG,
    'Aussie Rules football : incarner les valeurs de la société australienne par le sport',
    'Ce football incarne des valeurs australiennes.',
  ),
  fait(
    'shackleton',
    PROG,
    'La fin de l’ère héroïque de l’exploration : Ernest Shackleton et l’Endurance',
    'Shackleton est un explorateur associé à l’Endurance.',
  ),
  fait(
    'cook',
    PROG,
    'Les grands voyages de découverte : Captain Cook',
    'Cook est associé aux grands voyages de découverte.',
  ),
  fait('melbourne', PROG, 'Melbourne, the Garden City', 'Melbourne est surnommée la ville-jardin.'),
  fait('poundbury', PROG, 'Poundbury, Dorset : ville nouvelle', 'Poundbury est une ville nouvelle du Dorset.'),
];
