/**
 * Anglais 3e, « Écouter et comprendre » (lot an-3e-07) : données citées. Chaque fait porte l'identifiant de sa
 * source (registre `sources.ts`) et une citation exacte : programme d'anglais du collège (annexe 3 de l'arrêté du
 * 5 mai 2025, partie « Classe de troisième »), Nations unies et British Council (copies d'archive web.archive.org,
 * consultées le 29/11/2026). Les espaces et retours à la ligne sont réduits à une espace.
 *
 * Programme (3e) : documents variés et plus longs (bulletins d'information, discussions) ; sélectionner et
 * hiérarchiser des informations ; comparer des points de vue ; cinq axes culturels sur six, dont obligatoirement
 * l'axe 6 (les États-Unis). Les bulletins et débats des exercices sont inventés ; seuls les repères culturels
 * affirment des faits réels.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const UN = 'un-udhr-history';
const MANDELA = 'bc-teens-mandela';

export const FAITS: readonly Fait[] = [
  fait(
    'documents-longs',
    PROG,
    'À l’oral comme à l’écrit, les documents proposés sont variés et plus longs à condition que la langue soit standard et clairement articulée (bulletins d’information radiophoniques, discussions, etc.)',
    'Les documents de 3e sont variés et plus longs : bulletins radio, discussions.',
  ),
  fait(
    'hierarchiser',
    PROG,
    'L’élève sélectionne des informations pertinentes en lien avec une problématique donnée et les hiérarchise.',
    'L’élève choisit les informations utiles à une question et les classe par importance.',
  ),
  fait(
    'bulletins',
    PROG,
    'Il peut comprendre les points principaux de bulletins d’information radiophoniques, ou de programmes télévisés sur des sujets familiers si le débit est assez lent',
    'Au niveau B1, l’élève suit les points principaux d’un bulletin radio assez lent sur un sujet familier.',
  ),
  fait(
    'points-de-vue',
    PROG,
    'Il compare des points de vue ou opinions sur un sujet en lien avec les supports étudiés.',
    'L’élève compare des avis sur un même sujet.',
  ),
  fait(
    'i-think',
    PROG,
    'L’expression de l’opinion à l’aide d’expressions telles que I think, I believe, etc.',
    '« I think » et « I believe » annoncent un avis.',
  ),
  fait('in-my-opinion', PROG, 'In my opinion, women like J.K. Rowling', '« In my opinion » annonce un avis.'),
  fait(
    'accord',
    PROG,
    'I quite agree. / I beg to differ.',
    '« I quite agree » dit l’accord et « I beg to differ » le désaccord.',
  ),
  fait('desaccord', PROG, 'I agree with you. / It’s true. / Quite! / I disagree.', '« I disagree » dit le désaccord.'),
  fait(
    'point-de-vue',
    PROG,
    'I don’t share your point of view on gender stereotypes.',
    '« I don’t share your point of view » dit le désaccord.',
  ),
  fait(
    'axe-obligatoire',
    PROG,
    'Cinq axes parmi les six proposés doivent être traités pendant l’année, dont obligatoirement l’axe 6.',
    'L’axe 6 est obligatoire.',
  ),
  fait('axe-etats-unis', PROG, 'Axe 6. Les États-Unis', 'L’axe 6 de la 3e porte sur les États-Unis.'),
  fait(
    'cook',
    PROG,
    'James Cook became a famous explorer since he was the first European to set foot in New Zealand on 8th October 1769.',
    'Cook, explorateur, est le premier Européen à avoir posé le pied en Nouvelle-Zélande, en 1769.',
  ),
  fait(
    'lewis-clark',
    PROG,
    'Lewis and Clark explored the territory west of the Mississippi river at the beginning of the 19th century. They reached the Pacific Ocean and then came back.',
    'Lewis et Clark ont exploré l’ouest du Mississippi jusqu’au Pacifique.',
  ),
  fait(
    'bridges',
    PROG,
    'The Problem We All Live With depicts Ruby Bridges as she was going to an all-white school on 14th November 1960 during the New Orleans school desegregation crisis.',
    'Un tableau montre Ruby Bridges allant dans une école réservée aux Blancs, le 14 novembre 1960.',
  ),
  fait(
    'kennedy',
    PROG,
    'The thirty-fifth American president was named John Fitzgerald Kennedy. Born into a wealthy family in Brookline, Massachusetts in 1917, he devoted his life to politics.',
    'Kennedy, 35e président des États-Unis, est né à Brookline en 1917.',
  ),
  fait(
    'sun-belt',
    PROG,
    'The Sun Belt is situated in the USA. It includes several southern states near the Mexican border, around the Gulf of Mexico and next to the Atlantic Ocean.',
    'La Sun Belt regroupe des États du sud des États-Unis.',
  ),
  fait(
    'australia-day',
    PROG,
    'Every year, on 26th January, most people celebrate Australia Day. It celebrates the first European colony in Sydney.',
    'Australia Day, le 26 janvier, célèbre la première colonie européenne à Sydney.',
  ),
  fait(
    'australia-protest',
    PROG,
    'Aboriginal Australians often protest against the discrimination they suffered for centuries.',
    'Des Aborigènes protestent contre les discriminations subies.',
  ),
  fait(
    'langue-anglaise',
    PROG,
    'En tant que langue officielle dans plus de cinquante pays, la langue anglaise est parlée comme première langue par environ quatre cents millions de locuteurs natifs dans le monde.',
    'L’anglais est officiel dans plus de cinquante pays et compte environ 400 millions de locuteurs natifs.',
  ),
  fait(
    'roosevelt',
    UN,
    'Eleanor Roosevelt, widow of American President Franklin D. Roosevelt, chaired the UDHR drafting committee.',
    'Eleanor Roosevelt a présidé le comité de rédaction de la Déclaration universelle.',
  ),
  fait(
    'declaration-1948',
    UN,
    'By its resolution 217 A (III) of 10 December 1948, the General Assembly, meeting in Paris, adopted the Universal Declaration of Human Rights',
    'La Déclaration universelle a été adoptée à Paris en 1948.',
  ),
  fait(
    'mandela-naissance',
    MANDELA,
    'Nelson Mandela was born on 18th July 1918 in South Africa.',
    'Mandela est né en Afrique du Sud en 1918.',
  ),
  fait(
    'mandela-prison',
    MANDELA,
    'Mandela stayed in prison for 27 years of his life until 1990',
    'Mandela est resté 27 ans en prison.',
  ),
  fait(
    'mandela-president',
    MANDELA,
    'in 1994 he was elected as the first black South African president',
    'Mandela est élu premier président noir d’Afrique du Sud en 1994.',
  ),
];
