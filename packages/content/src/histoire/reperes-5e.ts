import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES } from './reperes-5e-sources.ts';

/**
 * 5e, « Repères de 5e » (lot hi-5e-04, repassé par rp-hi-5e-04) : compétences « Se repérer dans le temps », « Se repérer
 * dans l'espace » et lexique spécifique du programme du cycle 4, appliquées aux trois thèmes d'histoire de 5e. Les repères
 * chronologiques sont ceux des rubriques « Principaux repères chronologiques à construire » des ressources Éduscol
 * (complétés par la prise de Bagdad, citée par le programme). Les textes à lire du niveau 5 sont écrits pour l'exercice.
 */
export const SOURCE = 'cycle4-2020';

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de cinquième';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de cinquième.';

const { theme1: T1, theme2: T2, theme3: T3, calcul: CALCUL } = PREUVES;

export interface NotionReperes extends NotionGuidee {
  /** Repères datés, du plus ancien au plus récent : ils justifient la remise en ordre du niveau 3. */
  readonly frise?: readonly (Preuve & { readonly label: string; readonly date: string })[];
}

/** Une année seule ou précédée de « en ». */
const annee = (a: string) => [a, `en ${a}`, `l’an ${a}`, `l’année ${a}`];

/** Écritures acceptées d'un siècle donné en chiffres romains. */
function siecle(roman: string, arabe: number): string[] {
  const rangs = [
    roman,
    `${roman}e`,
    `${roman}ème`,
    `${roman}eme`,
    `${arabe}`,
    `${arabe}e`,
    `${arabe}ème`,
    `${arabe}eme`,
  ];
  return [`${roman}e`, ...rangs.flatMap((r) => [`${r} siècle`, `${r} siecle`, `au ${r} siècle`]), ...rangs];
}

/** Un mot du vocabulaire, avec ou sans article. */
const mot = (word: string, ...articles: string[]) => [word, ...articles.map((a) => `${a}${word}`)];

// ——— Notion 1 : les repères chronologiques ———

const reperes: NotionReperes = {
  id: 'h5-reperes-chronologiques',
  title: 'Les repères chronologiques de 5e',
  memo: [
    'Un **repère** est un fait daté : il t’aide à situer les autres faits.',
    'Accroche chaque date à un acteur : en 800, Charlemagne devient empereur.',
    'Compare les dates voisines, comme 1204 et 1214, avant de répondre.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Du XIe au XIVe siècle, la population européenne a doublé.',
    source: T2.doublement.source,
    citation: T2.doublement.quote,
  },
  faits: [
    {
      q: 'Quel événement date de 622 ?',
      a: 'l’Hégire, début de l’ère musulmane',
      wrong: [
        { label: 'les 95 thèses de Luther', why: 'Les 95 thèses datent de 1517, bien plus tard.' },
        { label: 'la bataille de Bouvines', why: 'Bouvines date de 1214, dans l’Occident féodal.' },
        {
          label: 'le couronnement impérial de Charlemagne',
          why: 'Charlemagne est couronné empereur en 800, après l’Hégire.',
        },
      ],
      gap: ['L’Hégire, début de l’ère musulmane, date de l’année ', '.', ['622']],
      ...T1.hegire,
      indice: 'Pense aux débuts d’une grande religion, au VIIe siècle.',
      etapes: [
        'Repère la date : elle est au début du thème « Chrétientés et islam ».',
        'Cherche dans ce thème le fait lié aux débuts de l’islam.',
      ],
    },
    {
      q: 'En quelle année Charlemagne se fait-il couronner empereur ?',
      a: '800',
      wrong: [
        { label: '1453', why: '1453 est un repère de la fin du Moyen Âge, plus de six siècles après.' },
        { label: '1204', why: '1204 est le sac de Constantinople par les croisés.' },
        { label: '987', why: '987 est le sacre d’Hugues Capet, qui devient roi, pas empereur.' },
      ],
      gap: ['Charlemagne se fait couronner empereur en ', '.', ['800']],
      ...T1.couronnement,
      indice: 'Pense au thème « Chrétientés et islam », avant les croisades.',
      etapes: [
        'Repère le thème : « Chrétientés et islam » parle aussi des empereurs.',
        'Souviens-toi : ce fait se place à la fin du VIIIe siècle.',
      ],
    },
    {
      q: 'Que se passe-t-il en 1054 entre le pape et le patriarche de Constantinople ?',
      a: 'une excommunication mutuelle',
      wrong: [
        { label: 'un couronnement impérial', why: 'Le couronnement impérial de Charlemagne date de 800.' },
        { label: 'une bataille à Bouvines', why: 'Bouvines (1214) oppose des armées, pas le pape et le patriarche.' },
        {
          label: 'le pillage de Constantinople',
          why: 'Le sac de Constantinople par les croisés date de 1204 : 150 ans plus tard.',
        },
      ],
      gap: [
        'En 1054, le pape et le patriarche de Constantinople s’excluent : c’est une ',
        ' mutuelle.',
        ['excommunication'],
      ],
      ...T1.schisme,
      indice: 'Pense à deux chefs religieux chrétiens qui se fâchent.',
      etapes: [
        'Regarde les acteurs : ce sont les chefs de deux Églises.',
        'Cherche le mot qui veut dire qu’on exclut quelqu’un de l’Église.',
      ],
    },
    {
      q: 'Quel événement date de 1204 ?',
      a: 'le sac de Constantinople par les croisés',
      wrong: [
        { label: 'la bataille de Bouvines', why: 'Bouvines date de 1214, dix ans plus tard.' },
        {
          label: 'la prise de Bagdad par les Mongols',
          why: 'La prise de Bagdad par les Mongols date de 1258.',
        },
        {
          label: 'la prise de Constantinople par les Turcs',
          why: 'Cette prise date de 1453 : en 1204, ce sont les croisés qui pillent la ville.',
        },
      ],
      gap: ['En 1204, les croisés mettent à sac la ville de ', '.', ['Constantinople', 'Byzance']],
      ...T1.sac,
      indice: 'Pense aux croisés et à une grande ville d’Orient.',
      etapes: [
        'Place la date : elle tombe au temps des croisades.',
        'Distingue ce fait de la prise de la même ville par les Turcs.',
      ],
    },
    {
      q: 'Quel événement date de 987 ?',
      a: 'le couronnement et le sacre d’Hugues Capet',
      wrong: [
        { label: 'la révocation de l’Édit de Nantes', why: 'La révocation date de 1685, sous Louis XIV.' },
        { label: 'la découverte de l’Amérique', why: 'La découverte de l’Amérique date de 1492.' },
        { label: 'la bataille de Bouvines', why: 'Bouvines (1214) concerne un Capétien bien plus tardif.' },
      ],
      gap: ['Hugues Capet est couronné et sacré en ', '.', ['987']],
      ...T2.repere987,
      indice: 'Pense au début d’une famille de rois de France.',
      etapes: [
        'Repère la date : elle ouvre le thème de l’Occident féodal.',
        'Cherche le fait qui installe une nouvelle famille de rois.',
      ],
    },
    {
      q: 'Quelle bataille est un repère de l’année 1214 ?',
      a: 'la bataille de Bouvines',
      wrong: [
        { label: 'la bataille de Lépante', why: 'Lépante est une défaite navale ottomane de 1571.' },
        { label: 'la bataille de Poitiers', why: 'La bataille dite de Poitiers date de 732 ou 733.' },
        { label: 'la bataille de Marignan', why: 'Marignan date de 1515, sous François Ier.' },
      ],
      gap: ['En 1214 a lieu la bataille de ', '.', ['Bouvines']],
      ...PREUVES.repereBouvines,
      indice: 'Pense à un combat gagné par un roi capétien.',
      etapes: [
        'Place la date au début du XIIIe siècle, dans l’Occident féodal.',
        'Écarte les combats du XVIe siècle et ceux d’avant l’an mille.',
      ],
    },
    {
      q: 'Entre quelles années la guerre de Cent Ans se déroule-t-elle ?',
      a: '1337-1453',
      wrong: [
        { label: '1661-1715', why: '1661-1715 est le repère du règne de Louis XIV.' },
        { label: '1545-1563', why: '1545-1563 correspond au concile de Trente.' },
        { label: '1347-1352', why: '1347-1352 correspond à la peste noire, pendant ces années de guerre.' },
      ],
      gap: ['La guerre de Cent Ans commence en 1337 et se termine en ', '.', ['1453']],
      ...T2.centAns,
      indice: 'Pense à une longue guerre entre rois de France et d’Angleterre.',
      etapes: [
        'Repère son nom : elle dure environ un siècle.',
        'Cherche les deux années qui l’encadrent, aux XIVe et XVe siècles.',
      ],
    },
    {
      q: 'Quel événement date de 1492 ?',
      a: 'la découverte de l’Amérique',
      wrong: [
        { label: 'les 95 thèses de Luther', why: 'Les 95 thèses datent de 1517.' },
        { label: 'l’Édit de Nantes', why: 'L’Édit de Nantes date de 1598.' },
        { label: 'la prise de Constantinople', why: 'La prise de Constantinople par les Turcs date de 1453.' },
      ],
      gap: ['La découverte de l’Amérique date de ', '.', ['1492']],
      ...T3.amerique,
      indice: 'Pense aux grands voyages sur l’océan.',
      etapes: ['Place la date à la fin du XVe siècle.', 'Cherche le fait lié à un navigateur parti d’Espagne.'],
    },
    {
      q: 'Que fait Luther en 1517 ?',
      a: 'il publie ses 95 thèses',
      wrong: [
        {
          label: 'il impose l’Édit de Nantes',
          why: 'L’Édit de Nantes (1598) est imposé par le pouvoir royal français.',
        },
        {
          label: 'il découvre l’Amérique',
          why: 'La découverte de l’Amérique date de 1492 et revient à des navigateurs.',
        },
        {
          label: 'il se fait couronner empereur',
          why: 'Luther est un réformateur religieux, pas un empereur : le couronnement à retenir est celui de Charlemagne, en 800.',
        },
      ],
      gap: ['En 1517, Luther publie ses ', ' thèses.', ['95', 'quatre-vingt-quinze']],
      ...T3.theses,
      indice: 'Pense à la Réforme, un grand débat religieux.',
      etapes: [
        'Repère l’acteur : Luther critique l’Église de son temps.',
        'Cherche le texte qu’il rédige pour présenter ses critiques.',
      ],
    },
    {
      q: 'Quel texte est un repère de l’année 1598 ?',
      a: 'l’Édit de Nantes',
      wrong: [
        {
          label: 'l’ordonnance de Villers-Cotterêts',
          why: 'L’ordonnance de Villers-Cotterêts date de 1539, sous François Ier.',
        },
        { label: 'le traité de Tordesillas', why: 'Le traité de Tordesillas date de 1494.' },
        { label: 'le traité de Verdun', why: 'Le traité de Verdun date de 843.' },
      ],
      gap: ['En 1598, le pouvoir royal impose l’Édit de ', '.', ['Nantes']],
      ...T3.repereNantes,
      indice: 'Pense à la fin des guerres de religion en France.',
      etapes: ['Place la date à la fin du XVIe siècle.', 'Cherche le texte royal qui ramène la paix religieuse.'],
    },
    {
      q: 'À qui correspond le repère 1661-1715 ?',
      a: 'au règne de Louis XIV',
      wrong: [
        { label: 'au règne de François Ier', why: 'François Ier est sacré en 1515, au XVIe siècle.' },
        { label: 'au règne de Louis IX', why: 'Louis IX règne au XIIIe siècle (1226-1270).' },
        { label: 'au règne de Philippe Auguste', why: 'Philippe Auguste règne de 1180 à 1223.' },
      ],
      gap: ['Le repère 1661-1715 correspond au règne de ', '.', ['Louis XIV', 'Louis 14', 'Louis le Grand']],
      ...T3.regne,
      indice: 'Pense au roi qui s’installe à Versailles.',
      etapes: [
        'Place ces années : elles couvrent la fin du XVIIe siècle.',
        'Cherche quel roi gouverne la France à ce moment-là.',
      ],
    },
    {
      q: 'Quel événement de 1258 met fin à la puissance du califat abbasside ?',
      a: 'la prise de Bagdad par les Mongols',
      wrong: [
        { label: 'le sac de Constantinople', why: 'Le sac de Constantinople par les croisés date de 1204.' },
        { label: 'l’Hégire', why: 'L’Hégire (622) marque le début de l’ère musulmane, pas la fin d’un califat.' },
        { label: 'la bataille de Lépante', why: 'Lépante (1571) concerne les Ottomans, bien plus tard.' },
      ],
      gap: ['En 1258, les Mongols prennent la ville de ', '.', ['Bagdad', 'Baghdad']],
      ...T1.bagdad,
      indice: 'Pense à un peuple conquérant et à la capitale d’un califat.',
      etapes: [
        'Repère le califat abbasside : cherche quelle est sa capitale.',
        'Cherche qui s’empare de cette ville en 1258.',
      ],
    },
  ],
  paires3: [
    ['800', 'Couronnement impérial de Charlemagne'],
    ['1492', 'Découverte de l’Amérique'],
    ['1214', 'Bataille de Bouvines'],
  ],
  paires5: [
    ['622', 'Hégire'],
    ['1054', 'Excommunication mutuelle du pape et du patriarche'],
    ['1204', 'Sac de Constantinople par les croisés'],
    ['1517', 'Les 95 thèses de Luther'],
    ['1598', 'Édit de Nantes'],
  ],
  frise: [
    { label: 'L’Hégire', date: '622', ...T1.hegire },
    { label: 'Le couronnement impérial de Charlemagne', date: '800', ...T1.couronnement },
    { label: 'Le sacre d’Hugues Capet', date: '987', ...T2.repere987 },
    { label: 'La bataille de Bouvines', date: '1214', ...PREUVES.repereBouvines },
    { label: 'La découverte de l’Amérique', date: '1492', ...T3.amerique },
    { label: 'L’Édit de Nantes', date: '1598', ...T3.repereNantes },
  ],
  ordre: {
    reperes: [
      'L’Hégire',
      'Le couronnement impérial de Charlemagne',
      'Le sacre d’Hugues Capet',
      'La bataille de Bouvines',
      'La découverte de l’Amérique',
      'L’Édit de Nantes',
    ],
    reponse: '622 ; 800 ; 987 ; 1214 ; 1492 ; 1598',
    indice: 'Cherche d’abord le fait lié aux débuts de l’islam.',
    etapes: ['Retrouve l’année de chaque fait.', 'Range les années de la plus petite à la plus grande.'],
  },
  libres: [
    {
      q: 'En quelle année a lieu l’Hégire ?',
      accepted: annee('622'),
      traps: [
        { text: '800', why: '800 est le couronnement impérial de Charlemagne.' },
        { text: '1054', why: '1054 est l’excommunication mutuelle du pape et du patriarche.' },
      ],
      ...T1.hegire,
      indice: 'Pense au début du calendrier musulman.',
      etapes: ['Place l’Hégire au temps des débuts de l’islam.', 'Cherche une année du VIIe siècle.'],
    },
    {
      q: 'En quelle année Hugues Capet est-il sacré roi ?',
      accepted: annee('987'),
      traps: [
        { text: '800', why: '800 concerne Charlemagne, couronné empereur.' },
        { text: '1214', why: '1214 est la bataille de Bouvines, sous un autre Capétien.' },
      ],
      ...T2.repere987,
      indice: 'Pense au début des rois capétiens.',
      etapes: ['Place ce sacre peu avant l’an mille.', 'Cherche l’année qui ouvre le thème de l’Occident féodal.'],
    },
    {
      q: 'En quelle année a lieu la bataille de Bouvines ?',
      accepted: annee('1214'),
      traps: [
        { text: '1204', why: '1204 est le sac de Constantinople : dix ans trop tôt.' },
        { text: '1515', why: '1515 est la bataille de Marignan.' },
      ],
      ...PREUVES.repereBouvines,
      indice: 'Pense au règne de Philippe Auguste.',
      etapes: ['Place ce combat au début du XIIIe siècle.', 'Compte dix ans après le sac de Constantinople.'],
    },
    {
      q: 'En quelle année les Turcs prennent-ils Constantinople ?',
      accepted: annee('1453'),
      traps: [
        { text: '1204', why: 'En 1204, ce sont les croisés qui mettent la ville à sac.' },
        { text: '1492', why: '1492 est la découverte de l’Amérique.' },
      ],
      ...T3.constantinople,
      indice: 'Pense à la fin de la guerre de Cent Ans.',
      etapes: [
        'Cherche l’année qui ferme le Moyen Âge sur ta frise.',
        'Distingue ce fait du pillage de la ville par les croisés.',
      ],
    },
    {
      q: 'En quelle année Luther publie-t-il ses 95 thèses ?',
      accepted: annee('1517'),
      traps: [
        { text: '1598', why: '1598 est l’Édit de Nantes.' },
        { text: '1492', why: '1492 est la découverte de l’Amérique.' },
      ],
      ...T3.theses,
      indice: 'Pense au début de la Réforme.',
      etapes: ['Place ce fait au début du XVIe siècle.', 'Cherche une année située après le voyage de Colomb.'],
    },
  ],
  docs: [
    {
      title: 'Des cartes de révision',
      lines: [
        'Deux élèves classent leurs dates sur des cartes.',
        'Carte A : « les croisés pillent une grande ville chrétienne d’Orient ».',
        'Carte B : « un roi de France gagne la bataille de Bouvines ».',
        'Carte C : « Hugues Capet est sacré roi ».',
      ],
      qs: [
        {
          ...T1.sac,
          q: 'Écris l’année de la carte A.',
          accepted: annee('1204'),
          traps: [
            { text: '1214', why: '1214 est la date de la carte B, dix ans plus tard.' },
            { text: '1453', why: 'En 1453, ce sont les Turcs qui prennent Constantinople.' },
          ],
          indice: 'Pense au temps des croisades.',
          etapes: [
            'Repère les acteurs : ce sont des croisés, pas des Turcs.',
            'Cherche l’année du début du XIIIe siècle, avant Bouvines.',
          ],
        },
        {
          ...T2.repere987,
          q: 'Écris l’année de la carte C.',
          accepted: annee('987'),
          traps: [
            { text: '800', why: '800 concerne Charlemagne, couronné empereur.' },
            { text: '1214', why: '1214 est la date de la carte B.' },
          ],
          indice: 'Pense au début des rois capétiens.',
          etapes: [
            'Repère le nom : Hugues Capet commence une dynastie.',
            'Cherche l’année située peu avant l’an mille.',
          ],
        },
      ],
    },
    {
      title: 'Une année, deux événements',
      lines: [
        'Un professeur écrit au tableau une seule année.',
        'En Orient, les Turcs prennent Constantinople.',
        'En Occident, la longue guerre entre rois de France et d’Angleterre se termine.',
      ],
      qs: [
        {
          ...T3.constantinople,
          q: 'Quelle année le professeur a-t-il écrite ?',
          accepted: annee('1453'),
          traps: [
            { text: '1337', why: '1337 est le début de cette guerre, pas sa fin.' },
            { text: '1204', why: 'En 1204, Constantinople est pillée par les croisés.' },
          ],
          indice: 'Pense à la fin du Moyen Âge.',
          etapes: [
            'Repère les acteurs en Orient : ce sont les Turcs.',
            'Cherche l’année qui précède de peu le voyage de Colomb.',
          ],
        },
        {
          ...T2.centAns,
          q: 'Quel est le nom de la guerre qui se termine ?',
          accepted: [
            'guerre de Cent Ans',
            'la guerre de Cent Ans',
            'guerre de 100 ans',
            'la guerre de 100 ans',
            'Cent Ans',
          ],
          traps: [
            { text: 'guerres de religion', why: 'Les guerres de religion vont de 1562 à 1598.' },
            { text: 'croisades', why: 'Les croisades ne sont pas une guerre entre ces deux rois.' },
          ],
          indice: 'Son nom indique une durée.',
          etapes: ['Repère les deux royaumes : la France et l’Angleterre.', 'Cherche la guerre commencée en 1337.'],
        },
      ],
    },
    {
      title: 'Le carnet d’une voyageuse du temps',
      lines: [
        'Premier arrêt : Luther publie 95 thèses contre des pratiques de l’Église.',
        'Second arrêt : en France, le pouvoir royal impose un texte après les guerres de religion.',
      ],
      qs: [
        {
          ...T3.theses,
          q: 'Écris l’année du premier arrêt.',
          accepted: annee('1517'),
          traps: [
            { text: '1492', why: '1492 est la découverte de l’Amérique.' },
            { text: '1598', why: '1598 correspond au second arrêt.' },
          ],
          indice: 'Pense au début de la Réforme.',
          etapes: ['Repère l’acteur : Luther.', 'Cherche l’année des thèses, au début du XVIe siècle.'],
        },
        {
          ...T3.nantes,
          q: 'Quel texte est imposé au second arrêt ?',
          accepted: [
            'Édit de Nantes',
            'l’Édit de Nantes',
            "l'Édit de Nantes",
            'edit de Nantes',
            'l’edit de Nantes',
            'un édit de Nantes',
          ],
          traps: [
            { text: 'ordonnance de Villers-Cotterêts', why: 'Cette ordonnance de 1539 parle de la langue des textes.' },
            { text: 'traité de Tordesillas', why: 'Ce traité partage des terres entre Espagne et Portugal.' },
          ],
          indice: 'Pense à la ville qui donne son nom au texte.',
          etapes: ['Repère le moment : les guerres de religion se terminent.', 'Cherche le texte royal daté de 1598.'],
        },
      ],
    },
  ],
};

// ——— Notion 2 : la frise ———

const frise: NotionReperes = {
  id: 'h5-frise',
  title: 'La frise de 5e : siècles, périodes et ruptures',
  memo: [
    'Une **frise chronologique** range les faits du plus ancien au plus récent.',
    'Un **siècle** dure cent ans : le XIIIe va de 1201 à 1300.',
    'Cherche ce qui change, mais aussi ce qui dure d’une époque à l’autre.',
  ],
  sens: {
    type: 'usage',
    text: 'Sur ta frise, la chronologie présente les faits dans l’ordre où ils se sont succédé.',
    source: CALCUL.chronologie.source,
    citation: CALCUL.chronologie.quote,
  },
  faits: [
    {
      q: 'Quelles périodes la classe de 5e couvre-t-elle sur la frise ?',
      a: 'du Moyen Âge à la Renaissance',
      wrong: [
        { label: 'de la préhistoire à l’Antiquité', why: 'C’est la période vue en 6e.' },
        { label: 'du XIXe au XXIe siècle', why: 'Ces siècles sont étudiés plus tard au collège.' },
        { label: 'de l’Antiquité au Moyen Âge', why: 'L’Antiquité a été vue en 6e : la 5e commence après.' },
      ],
      gap: ['La classe de 5e couvre une vaste période, du Moyen Âge à la ', '.', ['Renaissance']],
      ...PREUVES.couvre,
      indice: 'Pense à ce qui suit l’Antiquité, étudiée en 6e.',
      etapes: [
        'Regarde la frise : la 5e commence après l’Antiquité.',
        'Suis la frise jusqu’au grand renouveau des arts et des savoirs.',
      ],
    },
    {
      q: 'Combien de siècles couvre le thème « Chrétientés et islam » (VIe-XIIIe siècles) ?',
      a: 'huit siècles',
      wrong: [
        { label: 'treize siècles', why: 'XIIIe donne le dernier siècle, pas le nombre de siècles.' },
        { label: 'deux siècles', why: 'Du VIe au XIIIe siècle, la durée est bien plus longue.' },
        { label: 'sept siècles', why: 'Compte aussi le VIe siècle : 13 − 6 + 1 = 8.' },
      ],
      gap: ['Le thème « Chrétientés et islam » couvre ', ' siècles.', ['huit', '8']],
      ...PREUVES.huitSiecles,
      indice: 'Compte les siècles un par un, sans oublier le premier.',
      etapes: ['Pars du VIe siècle et avance jusqu’au XIIIe.', 'Compte le premier et le dernier : calcule 13 − 6 + 1.'],
    },
    {
      q: 'Combien de siècles couvre le thème sur l’Occident féodal (XIe-XVe siècles) ?',
      a: 'cinq siècles',
      wrong: [
        { label: 'quinze siècles', why: 'XVe désigne le dernier siècle, pas la durée.' },
        { label: 'huit siècles', why: 'Huit siècles est la durée de « Chrétientés et islam ».' },
        { label: 'quatre siècles', why: 'Il faut compter le XIe siècle : 15 − 11 + 1 = 5.' },
      ],
      gap: ['Le thème sur l’Occident féodal couvre ', ' siècles.', ['cinq', '5']],
      ...PREUVES.cinqSiecles,
      indice: 'Compte les siècles un par un, sans oublier le premier.',
      etapes: ['Pars du XIe siècle et avance jusqu’au XVe.', 'Compte le premier et le dernier : calcule 15 − 11 + 1.'],
    },
    {
      q: 'Dans quelle période entre-t-on avec le thème des XVIe et XVIIe siècles ?',
      a: 'les Temps modernes',
      wrong: [
        { label: 'l’Antiquité', why: 'L’Antiquité précède le Moyen Âge : elle est bien plus ancienne.' },
        {
          label: 'la préhistoire',
          why: 'La préhistoire s’achève avec l’invention de l’écriture, des milliers d’années plus tôt.',
        },
        { label: 'le Moyen Âge', why: 'Le Moyen Âge est la période qui précède ce thème.' },
      ],
      gap: ['Avec le thème des XVIe et XVIIe siècles, on entre dans les ', ' modernes.', ['temps']],
      ...PREUVES.tempsModernes,
      indice: 'Pense à la période qui suit le Moyen Âge.',
      etapes: [
        'Place les XVIe et XVIIe siècles sur la frise.',
        'Cherche le nom de la période qui commence après le Moyen Âge.',
      ],
    },
    {
      q: 'Quelle année peut-on choisir pour faire commencer le thème sur les XVIe et XVIIe siècles ?',
      a: '1453',
      wrong: [
        { label: '987', why: '987 est le sacre d’Hugues Capet, à l’époque de l’Occident féodal.' },
        { label: '1204', why: '1204 appartient à la période « Chrétientés et islam ».' },
        { label: '1598', why: '1598, date de l’Édit de Nantes, se situe déjà au cœur du thème.' },
      ],
      gap: [
        'On peut faire commencer le thème sur les XVIe et XVIIe siècles en ',
        ', avec la prise de Constantinople.',
        ['1453'],
      ],
      ...PREUVES.debutTheme3,
      indice: 'Pense à la prise d’une grande ville par les Turcs.',
      etapes: [
        'Regarde juste avant le XVIe siècle sur ta frise.',
        'Cherche l’année où les Turcs prennent Constantinople.',
      ],
    },
    {
      q: 'La fin de quel règne termine le thème sur les XVIe et XVIIe siècles ?',
      a: 'celui de Louis XIV',
      wrong: [
        { label: 'celui de François Ier', why: 'François Ier règne au XVIe siècle, au milieu du thème.' },
        { label: 'celui d’Henri IV', why: 'Henri IV vient avant Louis XIV.' },
        { label: 'celui de Louis IX', why: 'Louis IX règne au XIIIe siècle, dans le thème 2.' },
      ],
      gap: [
        'Le thème sur les XVIe et XVIIe siècles se termine avec la fin du règne de ',
        '.',
        ['Louis XIV', 'Louis 14', 'Louis le Grand'],
      ],
      ...PREUVES.debutTheme3,
      indice: 'Pense au roi qui meurt au début du XVIIIe siècle.',
      etapes: ['Regarde la fin du XVIIe siècle sur la frise.', 'Cherche le roi dont le règne se termine en 1715.'],
    },
    {
      q: 'L’année 622 appartient à quel siècle ?',
      a: 'au VIIe siècle',
      wrong: [
        { label: 'au VIe siècle', why: 'Le VIe siècle va de 501 à 600.' },
        { label: 'au XVIIe siècle', why: 'Le XVIIe siècle va de 1601 à 1700.' },
        { label: 'au VIIIe siècle', why: 'Le VIIIe siècle ne commence qu’en 701.' },
      ],
      gap: ['L’année 622 appartient au ', ' siècle.', siecle('VII', 7)],
      ...PREUVES.siecle,
      indice: 'Regarde les deux premiers chiffres de l’année, puis ajoute un.',
      etapes: [
        'Observe l’année : 622 contient six centaines entières.',
        'Ajoute un à six, car l’année ne finit pas par 00.',
      ],
    },
    {
      q: 'Dans l’Occident féodal (XIe-XVe siècles), quels siècles sont marqués par les crises ?',
      a: 'les deux derniers de la période',
      wrong: [
        { label: 'les trois premiers de la période', why: 'Les premiers siècles sont ceux de la forte croissance.' },
        { label: 'aucun siècle', why: 'La ressource d’Éduscol signale bien des crises.' },
        { label: 'seulement le XIe siècle', why: 'Le XIe siècle ouvre la période de croissance.' },
      ],
      gap: [
        'Dans l’Occident féodal, après trois siècles de croissance, les deux derniers siècles sont marqués par des ',
        '.',
        ['crises', 'crise', 'difficultés'],
      ],
      ...PREUVES.ruptureCrises,
      indice: 'Pense à ce qui arrive après le temps de la croissance.',
      etapes: [
        'Sépare la période en deux : d’abord la croissance, puis la suite.',
        'Cherche la fin de la période, aux XIVe et XVe siècles.',
      ],
    },
  ],
  paires3: [
    ['VIe-XIIIe siècles', 'Chrétientés et islam'],
    ['XIe-XVe siècles', 'L’Occident féodal'],
    ['XVIe-XVIIe siècles', 'Les transformations de l’Europe'],
  ],
  paires5: [
    ['622', 'VIIe siècle'],
    ['800', 'VIIIe siècle'],
    ['987', 'Xe siècle'],
    ['1214', 'XIIIe siècle'],
    ['1517', 'XVIe siècle'],
  ],
  frise: [
    { label: 'Le début du règne de Justinien', date: '527', ...T1.justinien },
    { label: 'Le traité de Verdun', date: '843', ...T1.verdun },
    { label: 'La prise de Bagdad par les Mongols', date: '1258', ...T1.bagdad },
    { label: 'Le début de la guerre de Cent Ans', date: '1337', ...T2.centAns },
    { label: 'Le traité de Tordesillas', date: '1494', ...T3.tordesillas },
    { label: 'La révocation de l’Édit de Nantes', date: '1685', ...T3.revocation },
  ],
  ordre: {
    reperes: [
      'Le début du règne de Justinien',
      'Le traité de Verdun',
      'La prise de Bagdad par les Mongols',
      'Le début de la guerre de Cent Ans',
      'Le traité de Tordesillas',
      'La révocation de l’Édit de Nantes',
    ],
    reponse: '527 ; 843 ; 1258 ; 1337 ; 1494 ; 1685',
    indice: 'Commence par l’empereur de Constantinople.',
    etapes: ['Retrouve l’année ou le siècle de chaque fait.', 'Range les années de la plus petite à la plus grande.'],
  },
  libres: [
    {
      q: 'À quel siècle appartient l’année 800 ? (chiffres romains)',
      accepted: siecle('VIII', 8),
      traps: [
        { text: 'IXe', why: 'Le IXe siècle commence en 801 : 800 est la dernière année du VIIIe.' },
        { text: 'VIIe', why: 'Le VIIe siècle s’arrête en 700.' },
      ],
      ...PREUVES.bornes,
      indice: 'Regarde bien : l’année finit par 00.',
      etapes: [
        'Observe la fin de l’année : 800 termine une centaine.',
        'Garde le chiffre des centaines, sans ajouter un.',
      ],
    },
    {
      q: 'À quel siècle appartient l’année 1453 ? (chiffres romains)',
      accepted: siecle('XV', 15),
      traps: [
        { text: 'XIVe', why: 'Le XIVe siècle va de 1301 à 1400.' },
        { text: 'XVIe', why: 'Le XVIe siècle ne commence qu’en 1501.' },
      ],
      ...PREUVES.siecle,
      indice: 'Ajoute un aux centaines de l’année.',
      etapes: [
        'Observe l’année : 1453 contient quatorze centaines entières.',
        'Ajoute un à quatorze, puis écris en chiffres romains.',
      ],
    },
    {
      q: 'La guerre de Cent Ans va de 1337 à 1453 : combien d’années dure-t-elle ?',
      accepted: ['116', '116 ans', '116 années'],
      traps: [
        { text: '100', why: '« Cent Ans » est un nom : calcule 1453 − 1337.' },
        { text: '126', why: 'Refais la soustraction : 1453 − 1337.' },
      ],
      ...T2.centAns,
      indice: 'Fais une soustraction.',
      etapes: ['Prends l’année de fin, puis l’année de début.', 'Calcule 1453 − 1337.'],
    },
    {
      q: 'À quel siècle appartient l’année 1258 ? (chiffres romains)',
      accepted: siecle('XIII', 13),
      traps: [
        { text: 'XIIe', why: 'Le XIIe siècle va de 1101 à 1200.' },
        { text: 'XIVe', why: 'Le XIVe siècle ne commence qu’en 1301.' },
      ],
      ...PREUVES.siecle,
      indice: 'Ajoute un aux centaines de l’année.',
      etapes: [
        'Observe l’année : 1258 contient douze centaines entières.',
        'Ajoute un à douze, puis écris en chiffres romains.',
      ],
    },
    {
      q: 'Combien d’années séparent la prise de Constantinople (1453) de la découverte de l’Amérique (1492) ?',
      accepted: ['39', '39 ans', '39 années'],
      traps: [
        { text: '49', why: 'Refais la soustraction : 1492 − 1453.' },
        { text: '45', why: 'Calcule année par année : de 1453 à 1492.' },
      ],
      ...T3.amerique,
      indice: 'Fais une soustraction.',
      etapes: ['Prends la date la plus récente, puis la plus ancienne.', 'Calcule 1492 − 1453.'],
    },
  ],
  docs: [
    {
      title: 'La frise de la classe',
      lines: [
        'La classe trace une frise avec des bandes.',
        'Bande A : du VIe au XIIIe siècle.',
        'Bande B : du XIe au XVe siècle.',
        'Bande C : du XVIe au XVIIe siècle.',
      ],
      qs: [
        {
          ...PREUVES.huitSiecles,
          q: 'Combien de siècles les bandes A et B ont-elles en commun ?',
          accepted: ['3', 'trois', '3 siècles', 'trois siècles'],
          traps: [
            { text: '2', why: 'Compte aussi le XIe siècle et le XIIIe.' },
            { text: '8', why: 'Huit siècles est la longueur de la bande A seule.' },
          ],
          indice: 'Cherche les siècles présents sur les deux bandes.',
          etapes: [
            'Repère où commence la bande B et où finit la bande A.',
            'Compte les siècles entre les deux, bornes comprises.',
          ],
        },
        {
          ...PREUVES.cinqSiecles,
          q: 'Combien de siècles de la bande B ne sont pas sur la bande A ?',
          accepted: ['2', 'deux', '2 siècles', 'deux siècles'],
          traps: [
            { text: '3', why: 'Trois siècles sont sur les deux bandes : cherche les autres.' },
            { text: '5', why: 'Cinq siècles est la longueur de toute la bande B.' },
          ],
          indice: 'Regarde où s’arrête la bande A.',
          etapes: ['Repère le dernier siècle de la bande A.', 'Compte les siècles de la bande B qui viennent après.'],
        },
      ],
    },
    {
      title: 'Ce qui change, ce qui dure',
      lines: [
        'Du XIe au début du XIVe siècle, la population et l’économie croissent fortement.',
        'Les deux derniers siècles de la période sont ensuite marqués par les crises.',
        'Ces crises n’arrêtent pas le mouvement d’expansion de l’Europe.',
      ],
      qs: [
        {
          ...PREUVES.ruptureCrises,
          q: 'Quel mot en « -ure » désigne la cassure entre la première et la deuxième phrase ?',
          accepted: ['rupture', 'une rupture', 'la rupture', 'rupture chronologique', 'une rupture chronologique'],
          traps: [
            { text: 'continuité', why: 'Une continuité est ce qui dure, pas ce qui change.' },
            { text: 'frise', why: 'La frise est le dessin qui range les faits.' },
          ],
          indice: 'Pense au verbe « rompre ».',
          etapes: [
            'Compare les deux phrases : la situation change fortement.',
            'Cherche le mot de l’historien pour ce grand changement.',
          ],
        },
        {
          ...PREUVES.continuite,
          q: 'Comment appelle-t-on ce que montre la troisième phrase : une chose qui dure ?',
          accepted: ['continuité', 'continuite', 'une continuité', 'la continuité', 'une continuite', 'la continuite'],
          traps: [
            { text: 'rupture', why: 'Une rupture est un grand changement.' },
            { text: 'crise', why: 'La crise est ce qui change, pas ce qui dure.' },
          ],
          indice: 'Le mot vient du verbe « continuer ».',
          etapes: [
            'Repère ce qui ne s’arrête pas malgré les crises.',
            'Cherche le contraire du mot qui désigne un grand changement.',
          ],
        },
      ],
    },
    {
      title: 'Trois étiquettes à placer',
      lines: [
        'Un élève prépare trois étiquettes pour la frise.',
        'Étiquette 1 : 1517.',
        'Étiquette 2 : 800.',
        'Étiquette 3 : 1214.',
      ],
      qs: [
        {
          ...PREUVES.bornes,
          q: 'Écris, en chiffres romains, le siècle de l’étiquette la plus ancienne.',
          accepted: siecle('VIII', 8),
          traps: [
            { text: 'IXe', why: 'Le IXe siècle commence en 801.' },
            { text: 'XVIe', why: 'C’est le siècle de l’étiquette la plus récente.' },
          ],
          indice: 'Cherche d’abord la plus petite année.',
          etapes: ['Range les trois années.', 'Prends la première, qui finit par 00, et trouve son siècle.'],
        },
        {
          ...PREUVES.siecle,
          q: 'Écris, en chiffres romains, le siècle de l’étiquette la plus récente.',
          accepted: siecle('XVI', 16),
          traps: [
            { text: 'XVe', why: 'Le XVe siècle va de 1401 à 1500.' },
            { text: 'XIIIe', why: 'C’est le siècle de l’étiquette 3.' },
          ],
          indice: 'Cherche d’abord la plus grande année.',
          etapes: ['Range les trois années.', 'Prends la dernière et ajoute un à ses centaines.'],
        },
      ],
    },
  ],
};

// ——— Notion 3 : acteurs et lieux ———

const acteurs: NotionReperes = {
  id: 'h5-acteurs-lieux',
  title: 'Les acteurs et les lieux de 5e',
  memo: [
    'Un **acteur** de l’histoire est une personne ou un groupe qui agit.',
    'Pour chaque acteur, cherche un lieu : Calvin et la ville de Genève.',
    'Vérifie aussi l’époque : une même ville peut connaître plusieurs maîtres.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Charlemagne a noué des relations diplomatiques avec Haroun al-Rachid, calife de Bagdad.',
    source: T1.haroun.source,
    citation: T1.haroun.quote,
  },
  faits: [
    {
      q: 'Quel empereur ouvre la période « Chrétientés et islam », en tentant de reconstituer l’unité de l’empire romain ?',
      a: 'Justinien',
      wrong: [
        { label: 'Louis XIV', why: 'Louis XIV est un roi de France du XVIIe siècle.' },
        { label: 'Soliman le Magnifique', why: 'Soliman règne sur l’empire ottoman au XVIe siècle.' },
        { label: 'Otton Ier', why: 'Otton Ier restaure la dignité impériale en 962, bien après.' },
      ],
      gap: ['La période « Chrétientés et islam » s’ouvre avec le règne de l’empereur ', '.', ['Justinien']],
      ...T1.justinien,
      indice: 'Pense à un empereur de Constantinople, au VIe siècle.',
      etapes: ['Place le début de la période : le VIe siècle.', 'Cherche l’empereur qui règne alors à Constantinople.'],
    },
    {
      q: 'Depuis quelle capitale les Omeyyades dominent-ils le monde musulman jusqu’en 750 ?',
      a: 'Damas',
      wrong: [
        { label: 'Genève', why: 'Genève est la ville de Calvin, au XVIe siècle.' },
        { label: 'Aix-la-Chapelle', why: 'Aix-la-Chapelle est la ville du palais de Charlemagne.' },
        {
          label: 'Cordoue',
          why: 'Cordoue accueille un Omeyyade rescapé après 750 : ce n’est pas la capitale d’avant.',
        },
      ],
      gap: ['Jusqu’en 750, la capitale des Omeyyades est ', '.', ['Damas']],
      ...T1.omeyyades,
      indice: 'Pense à une grande ville de Syrie.',
      etapes: [
        'Repère la dynastie : les Omeyyades viennent avant les Abbassides.',
        'Cherche leur capitale, connue pour sa Grande mosquée.',
      ],
    },
    {
      q: 'Quelle dynastie a pour capitale Bagdad ?',
      a: 'les Abbassides',
      wrong: [
        { label: 'les Capétiens', why: 'Les Capétiens sont les rois de France.' },
        { label: 'les Valois', why: 'Les Valois sont aussi des rois de France.' },
        { label: 'les Omeyyades', why: 'La capitale des Omeyyades est Damas.' },
      ],
      gap: ['Bagdad est la capitale des ', '.', ['Abbassides', 'Abassides']],
      ...T1.capitaleAbbassides,
      indice: 'Pense à la famille qui prend le pouvoir en 750.',
      etapes: [
        'Repère la ville : Bagdad est fondée au cœur du califat.',
        'Cherche la dynastie qui remplace les Omeyyades.',
      ],
    },
    {
      q: 'Dans quelle ville un Omeyyade rescapé fonde-t-il un nouvel État ?',
      a: 'Cordoue',
      wrong: [
        { label: 'Calicut', why: 'Calicut est le port indien atteint par Vasco de Gama.' },
        { label: 'Reims', why: 'Reims est la ville du sacre des rois de France.' },
        { label: 'Bagdad', why: 'Bagdad est la capitale des Abbassides, ses adversaires.' },
      ],
      gap: ['Un Omeyyade rescapé fonde un nouvel État à ', '.', ['Cordoue']],
      ...T1.cordoue,
      indice: 'Pense à une ville d’Espagne.',
      etapes: ['Suis le rescapé : il part loin vers l’ouest.', 'Cherche la ville d’Al-Andalus où il s’installe.'],
    },
    {
      q: 'Avec quel calife de Bagdad Charlemagne noue-t-il des relations diplomatiques ?',
      a: 'Haroun al-Rachid',
      wrong: [
        { label: 'Soliman le Magnifique', why: 'Soliman est un sultan ottoman du XVIe siècle.' },
        { label: 'Saladin', why: 'Saladin échange des lettres avec Richard Cœur de Lion, bien plus tard.' },
        { label: 'Ali', why: 'Ali est le quatrième calife, aux débuts de l’islam, avant l’époque de Charlemagne.' },
      ],
      gap: ['Charlemagne noue des relations avec le calife Haroun al-', '.', ['Rachid', 'Rashid']],
      ...T1.haroun,
      indice: 'Pense à un calife abbasside célèbre.',
      etapes: ['Place Charlemagne vers l’an 800.', 'Cherche le calife qui gouverne à Bagdad au même moment.'],
    },
    {
      q: 'Quel « duc de France » devient roi en 987 ?',
      a: 'Hugues Capet',
      wrong: [
        { label: 'Louis IX', why: 'Louis IX règne au XIIIe siècle.' },
        { label: 'Charles VII', why: 'Charles VII agit pendant la guerre de Cent Ans.' },
        { label: 'Philippe le Bel', why: 'Philippe IV le Bel règne de 1285 à 1314.' },
      ],
      gap: ['Le « duc de France » devenu roi en 987 est Hugues ', '.', ['Capet']],
      ...T2.hugues,
      indice: 'Pense au premier roi d’une longue famille.',
      etapes: ['Repère la date : 987 ouvre une nouvelle dynastie.', 'Cherche le prénom et le nom de ce nouveau roi.'],
    },
    {
      q: 'Quel roi de France est canonisé et devient saint Louis en 1297 ?',
      a: 'Louis IX',
      wrong: [
        { label: 'Louis XIV', why: 'Louis XIV règne au XVIIe siècle.' },
        { label: 'Louis VI', why: 'Louis VI est le roi conseillé par l’abbé Suger.' },
        { label: 'Philippe Auguste', why: 'Philippe Auguste (1180-1223) n’est pas saint Louis.' },
      ],
      gap: ['Le roi canonisé en 1297 est Louis ', '.', ['IX', '9']],
      ...T2.louisIX,
      indice: 'Pense au roi surnommé saint après sa mort.',
      etapes: ['Repère le mot canonisé : l’Église le déclare saint.', 'Cherche son numéro : il règne au XIIIe siècle.'],
    },
    {
      q: 'Quel abbé de Saint-Denis conseille le roi Louis VI ?',
      a: 'Suger',
      wrong: [
        { label: 'Luther', why: 'Luther est un réformateur du XVIe siècle.' },
        { label: 'Calvin', why: 'Calvin enseigne à Genève au XVIe siècle.' },
        { label: 'Érasme', why: 'Érasme est un humaniste, pas un abbé conseiller d’un roi capétien.' },
      ],
      gap: ['L’abbé de Saint-Denis conseiller de Louis VI est ', '.', ['Suger']],
      ...T2.suger,
      indice: 'Pense à l’homme qui fait bâtir la basilique de Saint-Denis.',
      etapes: [
        'Repère l’époque : Louis VI est un roi capétien.',
        'Cherche le chef de l’abbaye qui l’aide à gouverner.',
      ],
    },
    {
      q: 'Quel réformateur est associé à la ville de Genève ?',
      a: 'Jean Calvin',
      wrong: [
        { label: 'Christophe Colomb', why: 'Colomb est un navigateur.' },
        { label: 'Soliman le Magnifique', why: 'Soliman est un souverain ottoman.' },
        { label: 'Martin Luther', why: 'Luther publie ses 95 thèses en 1517 ; la ville de Calvin est Genève.' },
      ],
      gap: ['À Genève, le réformateur est Jean ', '.', ['Calvin']],
      ...T3.calvin,
      indice: 'Pense à la Réforme et à la ville citée.',
      etapes: ['Repère l’époque : la Réforme, au XVIe siècle.', 'Distingue Luther du réformateur qui agit à Genève.'],
    },
    {
      q: 'Quel souverain porte son empire ottoman à son apogée au XVIe siècle ?',
      a: 'Soliman le Magnifique',
      wrong: [
        { label: 'Justinien', why: 'Justinien est un empereur du VIe siècle.' },
        { label: 'François Ier', why: 'François Ier est un roi de France, allié de ce souverain.' },
        { label: 'Charles Quint', why: 'Charles Quint, son rival, est à la tête du Saint-Empire.' },
      ],
      gap: ['L’empire ottoman est à son apogée sous ', ' le Magnifique.', ['Soliman']],
      ...T3.soliman,
      indice: 'Pense au surnom « le Magnifique ».',
      etapes: [
        'Repère l’empire : les Ottomans, au XVIe siècle.',
        'Cherche le souverain le plus célèbre de cet empire.',
      ],
    },
    {
      q: 'En 1498, près de quel port la flotte de Vasco de Gama touche-t-elle la côte indienne ?',
      a: 'Calicut',
      wrong: [
        { label: 'Istanbul', why: 'Istanbul est la capitale ottomane, pas un port des Indes.' },
        { label: 'Cordoue', why: 'Cordoue est une ville d’Espagne.' },
        { label: 'Genève', why: 'Genève est la ville de Calvin, en Europe.' },
      ],
      gap: ['Vasco de Gama touche la côte indienne près de ', ' en 1498.', ['Calicut']],
      ...T3.gama,
      indice: 'Pense à un port de la côte indienne.',
      etapes: [
        'Suis la flotte : elle contourne l’Afrique vers l’Inde.',
        'Écarte les villes d’Europe : cherche un port des Indes.',
      ],
    },
  ],
  paires3: [
    ['Justinien', 'Empereur du VIe siècle qui ouvre la période « Chrétientés et islam »'],
    ['Hugues Capet', 'Roi de France sacré en 987'],
    ['Soliman le Magnifique', 'Souverain de l’empire ottoman'],
  ],
  paires5: [
    ['Damas', 'Capitale des Omeyyades'],
    ['Bagdad', 'Capitale des Abbassides'],
    ['Saint-Denis', 'Abbaye de Suger, nécropole des rois de France'],
    ['Genève', 'Ville de Jean Calvin'],
    ['Aix-la-Chapelle', 'Palais de Charlemagne'],
  ],
  frise: [
    { label: 'Justinien', date: 'début de règne en 527', ...T1.justinien },
    { label: 'Charlemagne', date: 'couronné en 800', ...T1.couronnement },
    { label: 'Hugues Capet', date: 'roi en 987', ...T2.hugues },
    { label: 'Philippe Auguste', date: 'règne à partir de 1180', ...T2.philippeAuguste },
    { label: 'Louis IX', date: 'règne à partir de 1226', ...T2.louisIX },
    { label: 'Luther', date: '95 thèses en 1517', ...T3.theses },
  ],
  ordre: {
    reperes: ['Justinien', 'Charlemagne', 'Hugues Capet', 'Philippe Auguste', 'Louis IX', 'Luther'],
    reponse: '527 ; 800 ; 987 ; 1180 ; 1226 ; 1517',
    indice: 'Commence par l’empereur du VIe siècle.',
    etapes: [
      'Associe à chaque acteur sa date : règne, couronnement ou action.',
      'Range ces dates de la plus petite à la plus grande.',
    ],
  },
  libres: [
    {
      q: 'Quel empereur est associé au palais d’Aix ?',
      accepted: ['Charlemagne', 'Charles le Grand'],
      traps: [
        { text: 'Justinien', why: 'Justinien est un empereur d’Orient, antérieur à Charlemagne.' },
        { text: 'Charles Quint', why: 'Charles Quint vit au XVIe siècle.' },
      ],
      ...T1.aix,
      indice: 'Pense à l’empereur couronné en 800.',
      etapes: ['Repère le lieu : Aix est un palais d’Occident.', 'Cherche l’empereur carolingien le plus célèbre.'],
    },
    {
      q: 'Quelle ville est la capitale des Omeyyades jusqu’en 750 ?',
      accepted: ['Damas'],
      traps: [
        { text: 'Bagdad', why: 'Bagdad est la capitale des Abbassides.' },
        { text: 'Cordoue', why: 'Cordoue accueille un État omeyyade fondé après la chute de la dynastie à Damas.' },
      ],
      ...T1.omeyyades,
      indice: 'Pense à une grande ville de Syrie.',
      etapes: ['Place les Omeyyades avant les Abbassides.', 'Cherche la ville de leur Grande mosquée.'],
    },
    {
      q: 'Quel roi de France est associé à la bataille de Bouvines (1214) ?',
      accepted: ['Philippe Auguste', 'Philippe-Auguste', 'Philippe II', 'Philippe II Auguste'],
      traps: [
        { text: 'Philippe le Bel', why: 'Philippe le Bel règne de 1285 à 1314, après Bouvines.' },
        { text: 'Louis IX', why: 'Louis IX devient roi en 1226, après la bataille.' },
      ],
      ...PREUVES.philippeBouvines,
      indice: 'Pense à un roi capétien surnommé comme un empereur romain.',
      etapes: ['Place la date : le début du XIIIe siècle.', 'Cherche le roi qui renforce alors son pouvoir.'],
    },
    {
      q: 'Quel navigateur Isabelle de Castille et Ferdinand d’Aragon soutiennent-ils ?',
      accepted: ['Christophe Colomb', 'Colomb'],
      traps: [
        { text: 'Magellan', why: 'Le retour d’un navire de Magellan date de 1522 et achève les Grandes Découvertes.' },
        { text: 'Vasco de Gama', why: 'Vasco de Gama gagne l’Inde par la mer en 1498.' },
      ],
      ...T3.colomb,
      indice: 'Pense au voyage de 1492.',
      etapes: ['Repère les souverains : ils règnent en Espagne.', 'Cherche le navigateur parti vers l’ouest.'],
    },
    {
      q: 'Quel artiste et savant passe ses dernières années auprès de François Ier ?',
      accepted: ['Léonard de Vinci', 'Leonard de Vinci', 'De Vinci', 'Vinci', 'Léonard'],
      traps: [
        { text: 'Érasme', why: 'Érasme est un humaniste, il n’est pas présenté près de François Ier.' },
        { text: 'Luther', why: 'Luther est un réformateur religieux.' },
      ],
      ...T3.vinci,
      indice: 'Pense à un artiste et savant de la Renaissance.',
      etapes: ['Repère l’époque : la Renaissance.', 'Cherche l’artiste que le roi accueille auprès de lui.'],
    },
  ],
  docs: [
    {
      title: 'Un récit de la première croisade',
      lines: [
        'Dans son palais, l’empereur byzantin reçoit les principaux chefs francs de la première croisade.',
        'Sa fille Anne décrit ces visiteurs dans un livre appelé l’Alexiade.',
      ],
      qs: [
        {
          ...T1.alexiade,
          q: 'Écris le nom de cet empereur.',
          accepted: [
            'Alexis Comnène',
            'Alexis Comnene',
            'Alexis',
            'Alexis Ier',
            'Alexis Ier Comnène',
            'Alexis 1er',
            'Alexis Ier Comnene',
          ],
          traps: [
            { text: 'Justinien', why: 'Justinien règne au VIe siècle, avant les croisades.' },
            { text: 'Charlemagne', why: 'Charlemagne règne vers 800, en Occident.' },
          ],
          indice: 'Le titre du livre de sa fille t’aide.',
          etapes: [
            'Observe le titre du livre : il rappelle le prénom du père.',
            'Ajoute le nom de famille de cet empereur byzantin.',
          ],
        },
        {
          ...T1.alexiade,
          q: 'Dans quelle ville se trouve son palais ?',
          accepted: ['Constantinople', 'à Constantinople', 'Byzance'],
          traps: [
            { text: 'Damas', why: 'Damas est l’ancienne capitale des Omeyyades.' },
            { text: 'Cordoue', why: 'Cordoue est en Espagne.' },
          ],
          indice: 'Pense à la capitale de l’empire byzantin.',
          etapes: ['Repère le mot byzantin.', 'Cherche la capitale de cet empire d’Orient.'],
        },
      ],
    },
    {
      title: 'Une grande abbaye',
      lines: [
        'Un abbé, conseiller du roi Louis VI, fait bâtir une grande église gothique.',
        'C’est là que sont enterrés les rois de France.',
        'L’abbaye contrôle aussi une foire qui lui rapporte de l’argent.',
      ],
      qs: [
        {
          ...T2.necropole,
          q: 'De quelle abbaye s’agit-il ?',
          accepted: [
            'Saint-Denis',
            'Saint Denis',
            'abbaye de Saint-Denis',
            'l’abbaye de Saint-Denis',
            'basilique de Saint-Denis',
            'la basilique de Saint-Denis',
          ],
          traps: [
            { text: 'Reims', why: 'Reims est la ville du sacre des rois.' },
            { text: 'Cluny', why: 'Le texte décrit la nécropole des rois de France.' },
          ],
          indice: 'Pense à la nécropole des rois de France.',
          etapes: [
            'Repère l’indice clé : les rois y sont enterrés.',
            'Cherche l’abbaye proche de Paris qui garde leurs tombeaux.',
          ],
        },
        {
          ...T2.suger,
          q: 'Écris le nom de cet abbé.',
          accepted: ['Suger', 'abbé Suger', 'l’abbé Suger'],
          traps: [
            { text: 'Calvin', why: 'Calvin est un réformateur du XVIe siècle.' },
            { text: 'Érasme', why: 'Érasme est un humaniste, pas cet abbé.' },
          ],
          indice: 'Pense au conseiller de Louis VI.',
          etapes: [
            'Repère l’époque : celle des rois capétiens.',
            'Cherche le célèbre abbé qui fait bâtir la basilique.',
          ],
        },
      ],
    },
    {
      title: 'Des messagers à travers la Méditerranée',
      lines: [
        'Vers l’an 800, un empereur d’Occident échange avec le calife Haroun al-Rachid.',
        'Il veut prendre à revers (attaquer par l’arrière) les Omeyyades d’Al-Andalus.',
        'Le calife appartient à la dynastie des Abbassides.',
      ],
      qs: [
        {
          ...T1.haroun,
          q: 'Quel est le nom de l’empereur d’Occident ?',
          accepted: ['Charlemagne', 'Charles le Grand'],
          traps: [
            { text: 'Justinien', why: 'Justinien règne au VIe siècle.' },
            { text: 'Otton Ier', why: 'Otton Ier devient empereur en 962.' },
          ],
          indice: 'Pense à l’empereur couronné en 800.',
          etapes: ['Repère la date et le mot Occident.', 'Cherche le souverain carolingien qui devient empereur.'],
        },
        {
          ...T1.haroun,
          q: 'Quelle est la capitale de ce calife ?',
          accepted: ['Bagdad', 'à Bagdad', 'Baghdad'],
          traps: [
            { text: 'Damas', why: 'Damas est la capitale des Omeyyades, avant les Abbassides.' },
            { text: 'Cordoue', why: 'Cordoue est tenue par les Omeyyades d’Al-Andalus.' },
          ],
          indice: 'Pense à la ville des Abbassides.',
          etapes: ['Repère la dynastie citée à la dernière ligne.', 'Cherche la capitale de cette dynastie.'],
        },
      ],
    },
  ],
};

// ——— Notion 4 : le vocabulaire historique ———

const vocabulaire: NotionReperes = {
  id: 'h5-vocabulaire-historique',
  title: 'Le vocabulaire historique de 5e',
  memo: [
    'Un mot d’histoire précis remplace une longue explication.',
    'Demande-toi s’il désigne une personne, un pouvoir, un lieu ou une idée.',
    'Par exemple, une **seigneurie** est un territoire et une **corporation** est un groupe.',
  ],
  sens: {
    type: 'histoire',
    text: 'En 1469, un évêque humaniste emploie pour la première fois les mots « Moyen Âge ».',
    source: PREUVES.moyenAge.source,
    citation: PREUVES.moyenAge.quote,
  },
  faits: [
    {
      q: 'Quel mot désigne un pouvoir central exercé sur des peuples et des territoires divers ?',
      a: 'un empire',
      wrong: [
        { label: 'une paroisse', why: 'La paroisse est le cadre de vie religieux d’un village.' },
        { label: 'une corporation', why: 'La corporation réunit les gens d’un même métier.' },
        { label: 'une seigneurie', why: 'La seigneurie est le domaine d’un seigneur, à échelle locale.' },
      ],
      gap: ['Un pouvoir central qui s’exerce sur des peuples et des territoires divers s’appelle un ', '.', ['empire']],
      ...PREUVES.empire,
      indice: 'Pense à un ensemble très vaste, avec des peuples différents.',
      etapes: [
        'Repère l’échelle : il s’agit de plusieurs peuples et territoires.',
        'Cherche le mot plus grand qu’un royaume ou qu’un domaine.',
      ],
    },
    {
      q: 'Quel titre signifie « successeur » et désigne celui qui se réclame de l’héritage de Muhammad ?',
      a: 'le calife',
      wrong: [
        { label: 'le basileus', why: 'Le basileus est l’empereur byzantin.' },
        { label: 'le pape', why: 'Le pape dirige l’Église d’Occident.' },
        { label: 'le patriarche', why: 'Le patriarche de Constantinople est un chef religieux chrétien.' },
      ],
      gap: ['Le « successeur » qui se réclame de l’héritage de Muhammad est le ', '.', ['calife', 'khalife']],
      ...T1.calife,
      indice: 'Pense au chef du monde musulman.',
      etapes: [
        'Repère le nom de Muhammad : le titre vient de l’islam.',
        'Écarte les titres chrétiens : cherche le titre musulman.',
      ],
    },
    {
      q: 'Quel titre porte l’empereur à Constantinople ?',
      a: 'le basileus',
      wrong: [
        { label: 'le calife', why: 'Le calife est un chef du monde musulman.' },
        { label: 'le légiste', why: 'Le légiste est un juriste au service du roi.' },
        { label: 'le vilain', why: 'Le vilain est un paysan.' },
      ],
      gap: ['À Constantinople, l’empereur porte le titre de ', '.', ['basileus', 'basiléus']],
      ...T1.basileus,
      indice: 'Pense au titre porté par l’empereur d’Orient.',
      etapes: [
        'Place la ville : Constantinople est la capitale byzantine.',
        'Écarte les titres des autres chefs : cherche celui de l’empereur.',
      ],
    },
    {
      q: 'Quel mot désigne tous les paysans du territoire d’une seigneurie ?',
      a: 'les vilains',
      wrong: [
        { label: 'les légistes', why: 'Les légistes sont des juristes.' },
        { label: 'les conquistadors', why: 'Les conquistadors conquièrent l’Amérique au XVIe siècle.' },
        { label: 'les bourgeois', why: 'La bourgeoisie commerçante s’affirme dans les villes.' },
      ],
      gap: ['Les paysans du territoire d’une seigneurie sont les ', '.', ['vilains', 'vilain']],
      ...T2.vilains,
      indice: 'Pense aux habitants des campagnes, sous un seigneur.',
      etapes: [
        'Repère qui est désigné : tous les paysans du territoire.',
        'Écarte les juristes et les marchands : cherche le mot des paysans.',
      ],
    },
    {
      q: 'Quel mot désigne une terre confiée de façon héréditaire à des paysans par le seigneur ?',
      a: 'une tenure',
      wrong: [
        { label: 'une foire', why: 'Une foire est un grand rassemblement de commerce.' },
        { label: 'une nécropole', why: 'Une nécropole est un lieu de sépultures.' },
        { label: 'un domaine royal', why: 'Le domaine royal est gouverné directement par le roi.' },
      ],
      gap: ['La terre confiée en héritage aux paysans par le seigneur est une ', '.', ['tenure']],
      ...T2.tenures,
      indice: 'Pense à la terre que le paysan transmet à ses enfants.',
      etapes: [
        'Repère le mot héréditaire : la terre passe aux enfants.',
        'Cherche le mot qui ressemble au verbe « tenir ».',
      ],
    },
    {
      q: 'Quel texte fixe les droits et les obligations des paysans face au seigneur ?',
      a: 'une charte de franchises',
      wrong: [
        { label: 'une indulgence', why: 'L’indulgence concerne le salut de l’âme, dans l’Église.' },
        { label: 'une excommunication', why: 'C’est l’exclusion d’un fidèle de l’Église.' },
        { label: 'une jacquerie', why: 'La jacquerie est une révolte paysanne.' },
      ],
      gap: [
        'Le texte qui fixe les droits et obligations face au seigneur est une charte de ',
        '.',
        ['franchises', 'franchise'],
      ],
      ...T2.chartesPaysans,
      indice: 'Pense à un écrit négocié avec le seigneur.',
      etapes: ['Repère les mots droits et obligations : c’est un texte.', 'Cherche le texte qui accorde des libertés.'],
    },
    {
      q: 'Comment appelle-t-on une ville qui s’administre elle-même au Moyen Âge ?',
      a: 'une commune',
      wrong: [
        { label: 'une paroisse', why: 'La paroisse est une unité religieuse.' },
        { label: 'une tenure', why: 'La tenure est une terre confiée à un paysan.' },
        { label: 'un comptoir', why: 'Un comptoir est un établissement de commerce.' },
      ],
      gap: ['Une ville qui s’administre elle-même est une ', '.', ['commune']],
      ...T2.commune,
      indice: 'Pense à une ville qui choisit ses propres responsables.',
      etapes: [
        'Repère l’idée clé : la ville se gouverne en partie seule.',
        'Écarte les mots de la campagne et du commerce.',
      ],
    },
    {
      q: 'Quel mot désigne les juristes qui entourent Philippe le Bel ?',
      a: 'les légistes',
      wrong: [
        { label: 'les vilains', why: 'Les vilains sont des paysans.' },
        { label: 'les humanistes', why: 'Les humanistes sont des savants du XIVe au XVIe siècle.' },
        { label: 'les chevaliers', why: 'Les chevaliers sont des guerriers.' },
      ],
      gap: ['Les juristes qui entourent Philippe le Bel sont les ', '.', ['légistes', 'legistes', 'légiste']],
      ...T2.legistes,
      indice: 'Pense à des spécialistes du droit.',
      etapes: ['Repère le mot juristes : ils connaissent les lois.', 'Cherche le mot qui rappelle le mot « loi ».'],
    },
    {
      q: 'Comment appelle-t-on ce que certains achètent pour le salut de leur âme et que Luther condamne ?',
      a: 'les indulgences',
      wrong: [
        { label: 'les banalités', why: 'Les banalités sont des obligations envers le seigneur.' },
        { label: 'les tenures', why: 'Les tenures sont des terres.' },
        { label: 'les franchises', why: 'Les franchises sont des libertés écrites dans une charte.' },
      ],
      gap: ['Luther condamne l’achat du salut grâce aux ', '.', ['indulgences', 'indulgence']],
      ...T3.indulgences,
      indice: 'Pense à un pardon que l’Église permet alors d’acheter.',
      etapes: ['Repère l’acteur : Luther critique des pratiques de l’Église.', 'Cherche le mot lié au salut de l’âme.'],
    },
    {
      q: 'Quel mouvement aspire à un renouveau de l’Antiquité par l’étude des textes anciens ?',
      a: 'l’humanisme',
      wrong: [
        { label: 'la féodalité', why: 'La féodalité est une organisation de la société médiévale.' },
        { label: 'le servage', why: 'Le servage est une condition paysanne.' },
        { label: 'l’absolutisme', why: 'L’absolutisme est une idée sur le pouvoir du roi.' },
      ],
      gap: ['Le renouveau de l’Antiquité par l’étude des textes s’appelle l’', '.', ['humanisme']],
      ...T3.humanisme,
      indice: 'Pense à un mot où l’on entend « humain ».',
      etapes: [
        'Repère les textes anciens : des savants les étudient.',
        'Cherche le nom du mouvement qui admire l’Antiquité.',
      ],
    },
  ],
  paires3: [
    ['Calife', 'Le « successeur » qui se réclame de Muhammad'],
    ['Commune', 'Ville qui s’administre elle-même'],
    ['Humanisme', 'Renouveau de l’Antiquité par l’étude des textes'],
  ],
  paires5: [
    ['Basileus', 'Titre de l’empereur à Constantinople'],
    ['Tenure', 'Terre confiée en héritage à des paysans'],
    ['Légiste', 'Juriste au service du roi'],
    ['Indulgence', 'Ce que certains achètent pour le salut de leur âme, condamné par Luther'],
    ['Hégire', 'Événement de 622 qui ouvre l’ère musulmane'],
  ],
  libres: [
    {
      q: 'Quel mot désigne l’événement de 622 qui marque le début de l’ère musulmane ?',
      accepted: [...mot('hégire', 'l’', "l'"), ...mot('hegire', 'l’', "l'")],
      traps: [
        { text: 'califat', why: 'Le califat est la fonction du calife, pas le début de l’ère.' },
        { text: 'excommunication', why: 'C’est une exclusion de l’Église, en 1054 par exemple.' },
      ],
      ...T1.hegire,
      indice: 'Pense au début du calendrier musulman.',
      etapes: ['Repère la date : 622.', 'Cherche le nom de cet événement des débuts de l’islam.'],
    },
    {
      q: 'Comment appelle-t-on les terres que le roi capétien possède et gouverne lui-même ? (deux mots)',
      accepted: [...mot('domaine royal', 'le ', 'un ')],
      traps: [
        { text: 'royaume', why: 'Le royaume est plus vaste : de grands princes y gouvernent leurs propres terres.' },
        { text: 'empire', why: 'Hugues Capet est roi, pas empereur.' },
      ],
      ...T2.hugues,
      indice: 'Pense aux terres qui sont au roi lui-même.',
      etapes: [
        'Distingue tout le pays des terres personnelles du roi.',
        'Cherche un nom, puis un adjectif formé sur « roi ».',
      ],
    },
    {
      q: 'Quel mot désigne les paysans d’une seigneurie, qu’ils soient serfs ou non ? (le mot commence par v)',
      accepted: [...mot('vilains', 'les '), 'vilain', 'un vilain'],
      traps: [
        { text: 'serfs', why: 'Le servage est minoritaire : tous les paysans de la seigneurie ne sont pas des serfs.' },
        { text: 'vassaux', why: 'Les vassaux sont des guerriers liés à un seigneur plus puissant, pas des paysans.' },
      ],
      ...T2.vilains,
      indice: 'Le mot commence par la lettre v.',
      etapes: ['Repère qui est désigné : tous les paysans, libres ou non.', 'Écarte le mot des paysans non libres.'],
    },
    {
      q: 'Quel mot en « -isme » désigne le mouvement des savants qui étudient les textes anciens pour faire renaître l’Antiquité ?',
      accepted: mot('humanisme', 'l’', "l'", 'le '),
      traps: [
        { text: 'christianisme', why: 'Le christianisme est une religion.' },
        {
          text: 'Renaissance',
          why: 'La Renaissance est le nom de la période ; le mouvement des savants finit en « -isme ».',
        },
        { text: 'protestantisme', why: 'C’est un courant religieux né de la Réforme.' },
      ],
      ...T3.humanisme,
      indice: 'Le mot contient « human ».',
      etapes: ['Repère les textes anciens et l’Antiquité.', 'Distingue le mouvement des savants du nom de la période.'],
    },
    {
      q: 'Quel titre signifie « successeur » dans le monde musulman ?',
      accepted: [...mot('calife', 'le ', 'un '), ...mot('khalife', 'le ')],
      traps: [
        { text: 'imam', why: 'Pour les chiites, Ali est le premier imam ; « successeur » désigne un autre titre.' },
        { text: 'basileus', why: 'Le basileus est l’empereur byzantin.' },
      ],
      ...T1.calife,
      indice: 'Pense au chef du monde musulman.',
      etapes: ['Repère le sens : il vient après Muhammad.', 'Écarte le titre de l’empereur byzantin.'],
    },
  ],
  docs: [
    {
      title: 'Une ville négocie',
      lines: [
        'Les habitants d’une ville obtiennent de leur seigneur un texte qui fixe leurs libertés.',
        'La ville s’administre désormais elle-même.',
        'Des marchands y prennent une place importante.',
      ],
      qs: [
        {
          ...T2.commune,
          q: 'Quel mot désigne cette ville qui s’administre elle-même ?',
          accepted: mot('commune', 'une ', 'la '),
          traps: [
            { text: 'seigneurie', why: 'La seigneurie est le territoire d’un seigneur.' },
            { text: 'paroisse', why: 'La paroisse est un cadre religieux.' },
          ],
          indice: 'Le mot sert encore aujourd’hui pour une ville ou un village.',
          etapes: [
            'Repère l’idée : la ville se gouverne en partie seule.',
            'Cherche le mot qui ressemble à « commun ».',
          ],
        },
        {
          ...T2.chartesVilles,
          q: 'Comment appelle-t-on le texte qui fixe ces libertés ?',
          accepted: [
            'charte de franchises',
            'une charte de franchises',
            'la charte de franchises',
            'charte de franchise',
            'une charte de franchise',
            'charte',
            'une charte',
            'la charte',
          ],
          traps: [
            { text: 'indulgence', why: 'L’indulgence concerne le salut de l’âme.' },
            { text: 'ordonnance', why: 'Une ordonnance est une décision du roi.' },
          ],
          indice: 'Pense à un écrit qui accorde des libertés.',
          etapes: ['Repère que le texte est négocié avec le seigneur.', 'Cherche le nom de cet écrit.'],
        },
      ],
    },
    {
      title: 'Les mots de l’historien',
      lines: [
        'En 1469, un évêque humaniste emploie pour la première fois un nom pour désigner une époque.',
        'Ce nom désigne le long temps placé avant la Renaissance et après le monde grec et romain.',
      ],
      qs: [
        {
          ...PREUVES.moyenAge,
          q: 'Quel est ce nom ?',
          accepted: [
            'Moyen Âge',
            'le Moyen Âge',
            'Moyen Age',
            'le Moyen Age',
            'Moyen-Âge',
            'le Moyen-Âge',
            'Moyen-Age',
            'le Moyen-Age',
          ],
          traps: [
            { text: 'Temps modernes', why: 'Les Temps modernes viennent après cette époque.' },
            { text: 'préhistoire', why: 'La préhistoire précède l’écriture.' },
          ],
          indice: 'Le nom dit que l’époque est « au milieu ».',
          etapes: ['Place l’époque entre deux autres sur la frise.', 'Cherche son nom, formé de deux mots.'],
        },
        {
          ...PREUVES.opposition,
          q: 'Comment appelle-t-on la période du monde grec et romain, placée avant ?',
          accepted: mot('Antiquité', 'l’', "l'", 'la '),
          traps: [
            { text: 'préhistoire', why: 'La préhistoire précède l’écriture.' },
            { text: 'Renaissance', why: 'La Renaissance vient après, pas avant.' },
          ],
          indice: 'Pense à la période étudiée surtout en 6e.',
          etapes: [
            'Regarde sur la frise ce qui précède les seigneurs.',
            'Cherche le nom de la période des Grecs et des Romains.',
          ],
        },
      ],
    },
    {
      title: 'Au village',
      lines: [
        'Dans un village, le seigneur confie une terre à une famille de paysans.',
        'La famille la transmet ensuite à ses enfants.',
      ],
      qs: [
        {
          ...T2.tenures,
          q: 'Comment appelle-t-on cette terre ?',
          accepted: mot('tenure', 'une ', 'la '),
          traps: [
            { text: 'fief', why: 'Le fief est confié à un vassal, un guerrier.' },
            { text: 'domaine royal', why: 'Le domaine royal appartient au roi.' },
          ],
          indice: 'Le mot ressemble au verbe « tenir ».',
          etapes: [
            'Repère que la terre passe aux enfants.',
            'Cherche le nom de la terre paysanne confiée par le seigneur.',
          ],
        },
        {
          ...T2.vilains,
          q: 'Quel mot, commençant par v, désigne ces paysans de la seigneurie ?',
          accepted: [...mot('vilains', 'les ', 'des '), 'vilain', 'un vilain'],
          traps: [
            { text: 'vassaux', why: 'Les vassaux sont des guerriers, pas des paysans.' },
            { text: 'serfs', why: 'Tous les paysans de la seigneurie ne sont pas serfs.' },
          ],
          indice: 'Le mot désigne tous les paysans du territoire.',
          etapes: ['Repère qu’on ne demande pas leur liberté.', 'Cherche le mot médiéval qui les désigne tous.'],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionReperes[] = [reperes, frise, acteurs, vocabulaire];

export const SKILLS: readonly Skill[] = NOTIONS.map((n) => {
  const skill = notionGuidee(n, SOURCE, CREDIT, { source: PROGRAMME, version: 2 });
  const dates = (n.frise ?? []).flatMap((r) => (r.source ? [r.source] : []));
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...dates])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
