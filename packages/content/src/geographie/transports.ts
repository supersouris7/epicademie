import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee, type Preuve } from './transports-guide.ts';

/**
 * CM2, thème 1 « Se déplacer » (lot ge-cm2-01, repassé). Chaque fait cite une source du registre avec sa citation
 * exacte : programme du cycle 3, INSEE (déplacements domicile-travail, données 2017), ADEME, Union européenne, CNRTL,
 * ministère chargé des transports (lignes à grande vitesse, covoiturage).
 * Les textes à lire du niveau 5 sont écrits pour l’exercice.
 */

const INSEE = 'insee-domicile-travail';
const ADEME = 'ademe-trajets';
const LGV = 'ecologie-lgv';

// Ministère chargé des transports.
const Q_RESEAU_FER =
  'La France dispose d’un important réseau ferroviaire, comprenant 30 000 km de voies dont 2 800 km de lignes à grande vitesse';
const Q_ATLANTIQUE =
  'Le projet de LGV Bretagne-Pays de la Loire prolonge en direction de Rennes la LGV Atlantique mise en service en 1989 entre Paris et Le Mans';
const Q_BORDEAUX =
  'Le tronçon central Tours-Bordeaux de la LGV SEA permet de diffuser la grande vitesse ferroviaire au grand Sud-Ouest de la France avec Bordeaux à 2h04 de Paris';

// INSEE.
const Q_VOITURE =
  'En 2017, 74 % des actifs en emploi qui déclarent se déplacer pour rejoindre leur lieu de travail utilisent leur voiture, 16 % prennent les transports en commun et 8 % ont recours aux modes de transport doux (6 % à la marche et 2 % au vélo)';
const Q_DOUX =
  'Le recours aux modes de transport doux (marche et vélo) est spécifique aux petites et très petites distances';
const Q_PARIS =
  'Le recours massif aux transports en commun est très spécifique à l’aire d’attraction de Paris puisque 44 % des actifs en emploi y résidant utilisent métro, bus, tramway, RER ou train pour aller travailler';
const Q_TRAIN = 'Le train est en effet un mode de transport utilisé pour les longues distances';
const Q_HORS = 'hors des aires d’attraction des villes, 90 % des actifs utilisent leur voiture';

// CNRTL.
const Q_TRAJET = "Fait d'aller d'un lieu à un autre, à pied ou en utilisant un moyen de transport";
const Q_VAPORETTO = 'Petit vapeur assurant le service des voyageurs, en Italie, notamment à Venise';
const Q_GARE =
  "Ensemble des installations et bâtiments établis à certains points d'une ligne de chemin de fer, destinés à permettre l'embarquement et/ou le débarquement des voyageurs et/ou des marchandises";
const Q_AUTOROUTE = 'Voie de circulation automobile à double chaussée séparée, conçue pour un trafic rapide et intense';
const Q_AEROPORT = "Lieu aménagé pour le départ, l'arrivée, les escales des lignes aériennes";
const Q_PORT =
  "Lieu aménagé sur le littoral maritime, sur le bord d'un lac ou en certains endroits d'un cours d'eau important, pour recevoir et abriter les bateaux et leur permettre de charger et de décharger ce qu'ils transportent";
const Q_PAQUEBOT =
  'Grand navire de la marine marchande assurant, généralement de façon régulière, le transport de passagers';
const Q_AUTOBUS = "Grand véhicule automobile destiné au transport en commun à l'intérieur d'une agglomération";
const Q_TRAMWAY =
  'moyen de transport public urbain constitué de voitures roulant sur des rails affleurant au niveau du sol';
const Q_TELEPHERIQUE =
  "Dispositif de transport de personnes ou de marchandises constitué d'un câble tracteur et d'un ou de plusieurs câbles porteurs";
const Q_LONG_COURRIER =
  'Avion de transport destiné à voler sur de très longues distances pour assurer notamment les vols transatlantiques et transcontinentaux';
const Q_TRANSATLANTIQUE = "Qui traverse l'océan Atlantique";

// Union européenne.
const Q_SCHENGEN =
  'L’espace Schengen est une zone de libre circulation sans frontières entre les 29 pays qui le composent';
const Q_CONTROLES =
  'Les autorités nationales peuvent toutefois effectuer des contrôles de police aux frontières entre ces pays et dans les zones frontalières';
const Q_PASSAGERS =
  'droits des passagers à l’échelle de l’UE pour entrer dans l’UE ou en sortir ou vous déplacer sur son territoire en avion, en train, en autobus/autocar ou en bateau';
const Q_CEINTURE =
  'certaines règles s’appliquent dans tous les pays de l’UE, telles que: le port de la ceinture de sécurité est obligatoire dans tous les véhicules, y compris les autocars et les minibus';

// ADEME.
const Q_TIERS = 'Les transports émettent 1/3 des gaz à effet de serre de la France';
const Q_TGV =
  'pour un aller-retour Paris-Turin, une personne émet environ 152 kg équivalent CO₂ en avion, contre 3,3 kg seulement en TGV';
const Q_BOUGER =
  'Bouger davantage n’est pas seulement bon pour la santé mais cela permet aussi de réduire les émissions de gaz à effet de serre et les pollutions générées par les transports';

// Pages ajoutées à la repasse.
const Q_COVOITURAGE =
  'Le covoiturage consiste en l’utilisation commune d’un véhicule par un conducteur non professionnel avec un (ou plusieurs) passager(s) pour effectuer tout ou partie d’un trajet initialement prévu par le conducteur';
const Q_CHEMINOT = 'Agent des chemins de fer';
const Q_SPORT =
  "un sportif se rendant à l’entraînement 3 fois par semaine à vélo plutôt qu'en voiture évitera le rejet de 271 kg de CO₂ chaque année";
const Q_DURABLE =
  'On étudie les déplacements dans le cadre du développement durable : la lutte contre la pollution, le recyclage, les moyens de transport';

/** Citation exacte et source de chaque fait. */
const preuve = (quote: string, source?: string): Preuve => (source ? { quote, source } : { quote });

const P = {
  voiture: preuve(Q_VOITURE, INSEE),
  doux: preuve(Q_DOUX, INSEE),
  paris: preuve(Q_PARIS, INSEE),
  train: preuve(Q_TRAIN, INSEE),
  hors: preuve(Q_HORS, INSEE),
  trajet: preuve(Q_TRAJET, 'cnrtl-trajet'),
  vaporetto: preuve(Q_VAPORETTO, 'cnrtl-vaporetto'),
  gare: preuve(Q_GARE, 'cnrtl-gare'),
  autoroute: preuve(Q_AUTOROUTE, 'cnrtl-autoroute'),
  reseauFer: preuve(Q_RESEAU_FER, LGV),
  atlantique: preuve(Q_ATLANTIQUE, LGV),
  bordeaux: preuve(Q_BORDEAUX, LGV),
  aeroport: preuve(Q_AEROPORT, 'cnrtl-aeroport'),
  port: preuve(Q_PORT, 'cnrtl-port'),
  paquebot: preuve(Q_PAQUEBOT, 'cnrtl-paquebot'),
  schengen: preuve(Q_SCHENGEN, 'ue-voyager'),
  controles: preuve(Q_CONTROLES, 'ue-voyager'),
  passagers: preuve(Q_PASSAGERS, 'ue-voyager'),
  ceinture: preuve(Q_CEINTURE, 'ue-route'),
  longCourrier: preuve(Q_LONG_COURRIER, 'cnrtl-long-courrier'),
  transatlantique: preuve(Q_TRANSATLANTIQUE, 'cnrtl-transatlantique'),
  tiers: preuve(Q_TIERS, ADEME),
  tgv: preuve(Q_TGV, ADEME),
  bouger: preuve(Q_BOUGER, ADEME),
  covoiturage: preuve(Q_COVOITURAGE, 'ecologie-covoiturage'),
  autobus: preuve(Q_AUTOBUS, 'cnrtl-autobus'),
  tramway: preuve(Q_TRAMWAY, 'cnrtl-tramway'),
  telepherique: preuve(Q_TELEPHERIQUE, 'cnrtl-telepherique'),
  durable: preuve(Q_DURABLE),
};

/** Écritures acceptées : chaque mot seul, puis précédé de chacun des articles. */
const avec = (articles: readonly string[], ...mots: readonly string[]) => [
  ...mots,
  ...articles.flatMap((a) => mots.map((m) => `${a}${m}`)),
];
const MASCULIN = ['un ', 'le '];
const FEMININ = ['une ', 'la '];
const VOYELLE = ['un ', 'l’'];

const pieges = (...liste: readonly (readonly [string, string])[]) => liste.map(([text, why]) => ({ text, why }));

const VOITURE = [
  ...avec(FEMININ, 'voiture'),
  'voitures',
  'les voitures',
  'en voiture',
  'sa voiture',
  'leur voiture',
  'automobile',
  'l’automobile',
  'une automobile',
  'en automobile',
  'auto',
  'l’auto',
  'une auto',
  'en auto',
];
const TRAJET = [
  ...avec(MASCULIN, 'trajet', 'déplacement', 'deplacement', 'parcours', 'voyage', 'chemin'),
  ...avec(FEMININ, 'mobilité', 'mobilite'),
];
const VAPORETTO = [...avec(MASCULIN, 'vaporetto'), 'vaporettos', 'vaporetti'];
const VENISE = ['Venise', 'à Venise'];
const COMMUN = [
  'commun',
  'en commun',
  'transports en commun',
  'les transports en commun',
  'transport en commun',
  'des transports en commun',
];
const DOUX = [
  'doux',
  'mode doux',
  'un mode doux',
  'modes doux',
  'les modes doux',
  'des modes doux',
  'mode de transport doux',
  'un mode de transport doux',
  'transport doux',
  'un transport doux',
  'transports doux',
  'les transports doux',
  'des transports doux',
  'les modes de transport doux',
  'des modes de transport doux',
  'actif',
  'mode actif',
  'un mode actif',
  'modes actifs',
  'les modes actifs',
  'des modes actifs',
];
const GARE = [...avec(FEMININ, 'gare', 'station', 'halte'), 'à la gare', 'la gare ferroviaire', 'gare ferroviaire'];
const AUTOROUTE = [
  ...avec(['une ', 'l’'], 'autoroute', 'auto-route'),
  'sur l’autoroute',
  'sur une autoroute',
  ...avec(FEMININ, 'voie rapide', 'voie express'),
  'sur une voie rapide',
  'sur la voie rapide',
];
const TRAIN = [...avec(MASCULIN, 'train', 'TGV', 'train à grande vitesse'), 'en train', 'en TGV'];
const RESEAU = [
  ...avec(MASCULIN, 'réseau', 'reseau', 'réseau ferroviaire', 'réseau ferré'),
  'un réseau de voies ferrées',
];
const RENNES = ['Rennes', 'à Rennes', 'vers Rennes'];
const LE_MANS = ['Le Mans', 'Mans', 'au Mans', 'jusqu’au Mans', 'la ville du Mans'];
const BORDEAUX = ['Bordeaux', 'à Bordeaux'];
const AEROPORT = [
  ...avec(VOYELLE, 'aéroport', 'aeroport', 'aérodrome', 'aerodrome'),
  'à l’aéroport',
  'dans un aéroport',
];
const PORT = [...avec(MASCULIN, 'port'), 'au port', 'dans un port', 'dans le port'];
const SCHENGEN = [
  'Schengen',
  'espace Schengen',
  'l’espace Schengen',
  'un espace Schengen',
  'zone Schengen',
  'la zone Schengen',
];
const LONG_COURRIER = [
  ...avec(MASCULIN, 'long-courrier', 'long courrier'),
  'un avion long-courrier',
  'avion long-courrier',
];
const TRANSATLANTIQUE = ['transatlantique', 'un vol transatlantique', 'vol transatlantique'];
const CEINTURE = [
  ...avec(FEMININ, 'ceinture', 'ceinture de sécurité', 'ceinture de securite'),
  'sa ceinture',
  'sa ceinture de sécurité',
];
const POLICE = ['police', 'de police', 'un contrôle de police', 'la police'];
const PASSAGERS = [
  ...avec(['des ', 'les '], 'passagers', 'passagères', 'voyageurs', 'voyageuses'),
  ...avec(MASCULIN, 'passager', 'voyageur'),
  ...avec(FEMININ, 'passagère', 'voyageuse'),
];
const COVOITURAGE = [...avec(MASCULIN, 'covoiturage', 'co-voiturage'), 'du covoiturage', 'faire du covoiturage'];
const TRAMWAY = [...avec(MASCULIN, 'tramway', 'tram'), 'en tramway', 'en tram'];
const AUTOBUS = [...avec(VOYELLE, 'autobus'), ...avec(MASCULIN, 'bus'), 'en bus', 'en autobus'];
const TELEPHERIQUE = [...avec(MASCULIN, 'téléphérique', 'telepherique'), ...avec(FEMININ, 'télécabine', 'telecabine')];
const SERRE = ['serre', 'de serre', 'effet de serre'];
const POLLUTION = [...avec(FEMININ, 'pollution'), 'les pollutions', 'pollutions', 'contre la pollution'];
const TGV = [...avec(MASCULIN, 'TGV', 'train', 'train à grande vitesse'), 'en TGV', 'le train TGV'];

// ——— Notion 1 : au quotidien ———

const quotidien: NotionGuidee = {
  id: 'gcm2-quotidien',
  title: 'Se déplacer au quotidien',
  memo: [
    'Un **trajet**, c’est aller d’un lieu à un autre.',
    'En 2017, en France, les **actifs** vont surtout travailler en voiture.',
    'Les **modes doux**, marche et vélo, servent surtout tout près, comme pour la boulangerie.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'À Venise, en Italie, un petit bateau transporte des voyageurs.',
    source: 'cnrtl-vaporetto',
    citation: Q_VAPORETTO,
  },
  faits: [
    {
      ...P.voiture,
      q: 'En France, en 2017, quel transport sert le plus pour aller travailler ?',
      a: 'la voiture',
      wrong: [
        { label: 'le vélo', why: 'Le vélo ne sert qu’à 2 actifs sur 100.' },
        { label: 'la marche', why: 'La marche ne concerne que 6 actifs sur 100.' },
        { label: 'les transports en commun', why: 'Ils concernent 16 actifs sur 100, bien moins que la voiture.' },
      ],
      gap: [
        'En France, en 2017, la plupart des actifs vont travailler en ',
        ' (mot qui commence par voi).',
        ['voiture'],
      ],
      indice: 'Pense au véhicule de beaucoup de familles.',
      etapes: ['Compare les nombres : 2 à vélo, 16 en commun.', 'Repère le plus grand : la voiture, avec 74 sur 100.'],
    },
    {
      ...P.doux,
      q: 'La marche et le vélo servent surtout pour quels trajets ?',
      a: 'les petites distances',
      wrong: [
        { label: 'les très longues distances', why: 'Marcher très loin prend trop de temps.' },
        { label: 'les voyages vers un autre pays', why: 'On les utilise surtout tout près de chez soi.' },
        { label: 'les trajets en avion', why: 'La marche et le vélo ne volent pas.' },
      ],
      gap: [
        'La marche et le vélo servent surtout pour les petites ',
        ' (mot qui commence par dis).',
        ['distances', 'distance'],
      ],
      indice: 'Imagine : tu vas chez un voisin à pied.',
      etapes: ['Imagine un lieu où tu peux aller à pied.', 'Pense aux lieux proches : c’est là qu’on marche.'],
    },
    {
      ...P.trajet,
      q: 'Dans le dictionnaire, qu’est-ce qu’un trajet ?',
      a: 'le fait d’aller d’un lieu à un autre',
      wrong: [
        { label: 'le fait de rester chez soi', why: 'Rester chez soi, c’est ne pas se déplacer.' },
        { label: 'un billet pour voyager', why: 'Le billet est un papier. Le trajet est le déplacement.' },
        { label: 'un véhicule à moteur', why: 'Un trajet peut aussi se faire à pied.' },
      ],
      gap: ['Aller d’un lieu à un autre, c’est faire un ', ' (mot qui commence par tra).', ['trajet']],
      indice: 'Pense à ce que tu fais entre ta maison et l’école.',
      etapes: ['Imagine ton chemin de la maison à l’école.', 'Remarque : tu pars d’un lieu et tu arrives ailleurs.'],
    },
    {
      ...P.vaporetto,
      q: 'À Venise, en Italie, qu’est-ce qu’un vaporetto ?',
      a: 'un bateau qui transporte des voyageurs',
      wrong: [
        { label: 'un train sous la terre', why: 'Le vaporetto va sur l’eau.' },
        { label: 'un bus à deux étages', why: 'Un bus roule sur la route. Le vaporetto navigue.' },
        { label: 'un petit avion', why: 'Le vaporetto ne vole pas : il navigue.' },
      ],
      gap: ['À Venise, le vaporetto est un petit ', ' (mot qui commence par bat) pour les voyageurs.', ['bateau']],
      indice: 'Pense à ce qui avance sur l’eau.',
      etapes: [
        'Imagine Venise : des voyageurs attendent au bord de l’eau.',
        'Cherche ce qui peut les transporter sur l’eau.',
      ],
    },
    {
      ...P.paris,
      q: 'Autour de Paris, qu’utilisent 44 actifs sur 100 pour aller travailler ?',
      a: 'les transports en commun',
      wrong: [
        { label: 'le vélo', why: 'Ici, on parle du métro, du bus et du train.' },
        { label: 'l’avion', why: 'Pour aller travailler chaque jour, ils prennent métro, bus ou train.' },
        { label: 'la marche', why: 'On parle ici du métro, du bus, du tramway et du train.' },
      ],
      gap: [
        'Autour de Paris, beaucoup d’actifs prennent les transports en ',
        ' (mot qui commence par com).',
        ['commun'],
      ],
      indice: 'Pense aux véhicules où beaucoup de gens voyagent ensemble.',
      etapes: ['Pense au métro, au bus et au train.', 'Remarque : beaucoup de voyageurs les partagent.'],
    },
    {
      ...P.voiture,
      q: 'Quels sont les deux modes de transport doux ?',
      a: 'la marche et le vélo',
      wrong: [
        { label: 'la voiture et la moto', why: 'Elles ont un moteur : ce ne sont pas des modes doux.' },
        { label: 'le train et le métro', why: 'Ce sont des transports en commun.' },
        { label: 'le bus et le tramway', why: 'Ce sont des transports en commun.' },
      ],
      gap: ['Les modes doux sont la marche et le ', ' (mot qui commence par vé).', ['vélo', 'velo']],
      indice: 'Pense aux façons d’avancer sans moteur.',
      etapes: ['Cherche les façons d’avancer avec ton corps.', 'Repère celles qui n’ont aucun moteur.'],
    },
  ],
  paires3: [
    ['Trajet', 'Aller d’un lieu à un autre'],
    ['Modes doux', 'La marche et le vélo'],
    ['Vaporetto', 'Bateau pour voyageurs à Venise'],
  ],
  paires5: [
    ['Trajet', 'Aller d’un lieu à un autre'],
    ['Modes doux', 'La marche et le vélo'],
    ['Vaporetto', 'Bateau à Venise'],
    ['Métro', 'Transport en commun'],
    ['Quotidien', 'Chaque jour'],
  ],
  libres: [
    {
      ...P.voiture,
      q: 'En France, en 2017, quel véhicule sert le plus pour aller travailler ?',
      accepted: VOITURE,
      traps: pieges(
        ['vélo', 'Le vélo ne concerne que 2 actifs sur 100.'],
        ['train', 'Les transports en commun, train compris, restent loin derrière.'],
        ['bus', 'Les transports en commun, bus compris, restent loin derrière.'],
      ),
      indice: 'Il a quatre roues et un volant.',
      etapes: ['Pense au véhicule de beaucoup de familles.', 'Retiens : 74 actifs sur 100 le prennent.'],
    },
    {
      ...P.trajet,
      q: 'Écris un nom pour le fait d’aller d’un lieu à un autre.',
      accepted: TRAJET,
      traps: pieges(
        ['travail', 'Le travail est une activité. Ici, on se déplace.'],
        ['train', 'Le train est un véhicule, pas le fait de se déplacer.'],
      ),
      indice: 'Tu en fais un chaque matin vers l’école.',
      etapes: ['Pense à ce que tu fais pour aller en classe.', 'Cherche un nom pour ce voyage entre deux lieux.'],
    },
    {
      ...P.vaporetto,
      q: 'À Venise, écris le nom italien du petit bateau de voyageurs. Ce n’est pas la gondole.',
      accepted: VAPORETTO,
      traps: pieges(
        ['gondole', 'La question demande un autre bateau que la gondole.'],
        ['paquebot', 'Un paquebot est un grand navire, pas ce petit bateau.'],
        ['tramway', 'Le tramway roule sur des rails.'],
      ),
      indice: 'C’est un mot italien.',
      etapes: [
        'Imagine un petit bateau qui s’arrête au bord de l’eau.',
        'Cherche son nom italien : il commence par « va ».',
      ],
    },
    {
      ...P.vaporetto,
      q: 'Dans quelle ville italienne le vaporetto transporte-t-il surtout des voyageurs ?',
      accepted: VENISE,
      traps: pieges(
        ['Rome', 'Le dictionnaire cite surtout une autre ville d’Italie.'],
        ['Paris', 'Paris est en France, pas en Italie.'],
      ),
      indice: 'C’est une ville au bord de l’eau.',
      etapes: ['Pense à une ville d’Italie pleine d’eau.', 'Écris le nom de cette ville.'],
    },
    {
      ...P.paris,
      q: 'Complète avec un seul mot : le métro et le bus sont des transports en …',
      accepted: COMMUN,
      traps: pieges(
        ['voiture', 'La voiture n’est pas partagée par beaucoup de voyageurs.'],
        ['ville', 'Cherche le mot qui dit « partagés par tous ».'],
      ),
      indice: 'Beaucoup de voyageurs les partagent.',
      etapes: ['Pense aux voyageurs assis dans le même bus.', 'Cherche le mot qui dit que tous le partagent.'],
    },
  ],
  docs: [
    {
      title: 'Deux trajets du matin',
      lines: [
        'Tom habite tout près de son école. Il y va à pied.',
        'Sa tante travaille loin. Elle vit à la campagne, hors de l’influence des villes.',
      ],
      qs: [
        {
          ...P.voiture,
          q: 'Complète avec un mot : la marche de Tom est un mode de transport …',
          accepted: DOUX,
          traps: pieges(
            ['en commun', 'À pied, Tom ne partage aucun véhicule.'],
            ['commun', 'À pied, Tom ne partage aucun véhicule.'],
          ),
          indice: 'Cherche le mot de la leçon pour la marche et le vélo.',
          etapes: ['Lis la première ligne du texte.', 'Rappelle-toi : la marche n’utilise aucun moteur.'],
        },
        {
          ...P.hors,
          q: 'Là où vit la tante, quel véhicule la plupart des actifs prennent-ils ?',
          accepted: VOITURE,
          traps: pieges(
            ['métro', 'Le métro sert surtout à Paris et dans les grandes villes.'],
            ['vélo', 'Le vélo sert surtout pour les petites distances.'],
          ),
          indice: 'Pense à un lieu sans métro et avec de longs trajets.',
          etapes: ['Lis la deuxième ligne du texte.', 'Retiens : loin des villes, 90 actifs sur 100 roulent ainsi.'],
        },
      ],
    },
    {
      title: 'Un matin à Venise',
      lines: [
        'Lina vit à Venise. Elle attend au bord de l’eau.',
        'Un petit bateau pour les voyageurs arrive. Elle monte avec les autres.',
      ],
      qs: [
        {
          ...P.vaporetto,
          q: 'Ce bateau de Lina n’est pas une gondole. Écris son nom italien.',
          accepted: VAPORETTO,
          traps: pieges(
            ['gondole', 'La question dit que ce n’est pas une gondole.'],
            ['paquebot', 'Un paquebot est un grand navire. Ce bateau est petit.'],
            ['tramway', 'Le tramway roule sur des rails, pas sur l’eau.'],
          ),
          indice: 'Pense au bateau des voyageurs de cette ville.',
          etapes: ['Lis les deux lignes du texte.', 'Cherche le nom italien de ce petit bateau.'],
        },
        {
          ...P.vaporetto,
          q: 'Dans quel pays Lina se déplace-t-elle ?',
          accepted: ['Italie', 'en Italie', 'l’Italie', 'en italie'],
          traps: pieges(
            ['France', 'Venise n’est pas une ville de France.'],
            ['Venise', 'Venise est une ville. On demande le pays.'],
          ),
          indice: 'Pense au pays où se trouve Venise.',
          etapes: ['Repère le nom de la ville dans le texte.', 'Pense au pays de cette ville.'],
        },
      ],
    },
    {
      title: 'Le matin de Noa',
      lines: [
        'Noa habite à Paris. Son père monte dans un métro, puis dans un train.',
        'Noa va à l’école voisine à vélo.',
      ],
      qs: [
        {
          ...P.paris,
          q: 'Complète avec un mot : le métro et le train sont des transports en …',
          accepted: COMMUN,
          traps: pieges(
            ['doux', 'Les modes doux sont la marche et le vélo.'],
            ['modes doux', 'Les modes doux sont la marche et le vélo.'],
          ),
          indice: 'Regarde qui voyage avec lui dans le métro.',
          etapes: ['Lis la première ligne du texte.', 'Pense aux nombreux voyageurs du métro et du train.'],
        },
        {
          ...P.voiture,
          q: 'Complète avec un mot : le vélo de Noa est un mode de transport …',
          accepted: DOUX,
          traps: pieges(
            ['en commun', 'Sur son vélo, Noa ne partage pas un grand véhicule.'],
            ['commun', 'Sur son vélo, Noa ne partage pas un grand véhicule.'],
          ),
          indice: 'Cherche le mot de la leçon pour la marche et le vélo.',
          etapes: ['Lis la deuxième ligne du texte.', 'Rappelle-toi le nom commun à la marche et au vélo.'],
        },
      ],
    },
  ],
};

// ——— Notion 2 : de ville en ville en France ———

const villes: NotionGuidee = {
  id: 'gcm2-ville-en-ville',
  title: 'De ville en ville en France',
  memo: [
    'Les **infrastructures**, comme les **gares** et les **autoroutes**, relient les villes.',
    'Le train sert pour les longues distances : son **réseau** compte des lignes à grande vitesse.',
    'Par exemple, la grande vitesse relie Paris au Mans, à Rennes et à Bordeaux.',
  ],
  sens: {
    type: 'metier',
    text: 'Le cheminot travaille pour les chemins de fer.',
    source: 'cnrtl-cheminot',
    citation: Q_CHEMINOT,
  },
  faits: [
    {
      ...P.gare,
      q: 'Où les voyageurs montent-ils dans un train ?',
      a: 'à la gare',
      wrong: [
        { label: 'au port', why: 'Le port accueille les bateaux.' },
        { label: 'sur l’autoroute', why: 'L’autoroute est faite pour les automobiles.' },
        { label: 'à l’aéroport', why: 'L’aéroport sert aux avions.' },
      ],
      gap: ['Les voyageurs montent dans le train à la ', ' (mot qui commence par ga).', ['gare']],
      indice: 'Pense au lieu où des rails et des quais t’attendent.',
      etapes: ['Imagine un quai au bord des rails.', 'Cherche le nom du lieu autour de ce quai.'],
    },
    {
      ...P.autoroute,
      q: 'Quelle voie à deux chaussées séparées est faite pour rouler vite en voiture ?',
      a: 'l’autoroute',
      wrong: [
        { label: 'le trottoir', why: 'Le trottoir sert aux piétons.' },
        { label: 'la voie ferrée', why: 'La voie ferrée sert aux trains.' },
        { label: 'la piste cyclable', why: 'La piste cyclable est faite pour les vélos.' },
      ],
      gap: ['Une ', ' (mot qui commence par auto) est une voie rapide à deux chaussées.', ['autoroute', 'auto-route']],
      indice: 'Son nom ressemble à « automobile ».',
      etapes: ['Imagine une grande route sans piétons.', 'Cherche une voie faite pour les automobiles rapides.'],
    },
    {
      ...P.train,
      q: 'Le train est un transport utilisé pour quelles distances ?',
      a: 'les longues distances',
      wrong: [
        { label: 'les très petites distances', why: 'Tout près, on marche ou on prend le vélo.' },
        { label: 'les traversées de la mer', why: 'Le train roule sur des rails, pas sur l’eau.' },
        { label: 'les trajets dans un seul quartier', why: 'Le train sert au contraire pour aller loin.' },
      ],
      gap: ['Le train sert pour les longues ', ' (mot qui commence par dis).', ['distances', 'distance']],
      indice: 'Imagine un voyage entre deux villes éloignées.',
      etapes: ['Pense à un voyage chez des cousins très loin.', 'Compare avec le trajet vers la boulangerie voisine.'],
    },
    {
      ...P.reseauFer,
      q: 'Que compte le réseau des chemins de fer en France ?',
      a: 'des voies ferrées, dont des lignes à grande vitesse',
      wrong: [
        { label: 'seulement des autoroutes', why: 'Les autoroutes sont des routes, pas des chemins de fer.' },
        { label: 'seulement des lignes à grande vitesse', why: 'Elles ne sont qu’une partie des voies ferrées.' },
        { label: 'des lignes aériennes', why: 'Les lignes aériennes sont celles des avions.' },
      ],
      gap: ['Toutes les voies ferrées de France forment un ', ' (mot qui commence par ré).', ['réseau', 'reseau']],
      indice: 'Pense à des lignes toutes reliées entre elles.',
      etapes: ['Imagine des rails reliés partout en France.', 'Pense à cet ensemble : il a aussi des lignes rapides.'],
    },
    {
      ...P.atlantique,
      q: 'En 1989, quelle ligne à grande vitesse est mise en service ?',
      a: 'la ligne entre Paris et Le Mans',
      wrong: [
        { label: 'la ligne entre Paris et Bordeaux', why: 'La grande vitesse jusqu’à Bordeaux est arrivée plus tard.' },
        { label: 'la ligne entre Le Mans et Rennes', why: 'Ce prolongement vers Rennes est venu plus tard.' },
        { label: 'la ligne entre Nîmes et Montpellier', why: 'Ces villes du sud sont loin de la ligne Atlantique.' },
      ],
      gap: ['En 1989, la ligne Atlantique va de Paris au ', ' (ville dont le nom finit par ans).', ['Mans', 'Le Mans']],
      indice: 'Pense à l’ouest de Paris, avant la Bretagne.',
      etapes: ['Repère la date : 1989.', 'Pense à la première ville atteinte, avant Rennes.'],
    },
    {
      ...P.bordeaux,
      q: 'Avec la grande vitesse, quelle ville du Sud-Ouest est à 2h04 de Paris ?',
      a: 'Bordeaux',
      wrong: [
        { label: 'Rennes', why: 'Rennes est à l’ouest, en Bretagne.' },
        { label: 'Le Mans', why: 'Le Mans n’est pas dans le Sud-Ouest.' },
        { label: 'Montpellier', why: 'La ville à 2h04 de Paris est une autre.' },
      ],
      gap: ['Grâce à la grande vitesse, ', ' (ville qui commence par Bor) est à 2h04 de Paris.', ['Bordeaux']],
      indice: 'La ligne passe par Tours, puis descend vers le Sud-Ouest.',
      etapes: ['Suis la ligne de Paris vers Tours.', 'Continue vers la grande ville du Sud-Ouest.'],
    },
  ],
  paires3: [
    ['Gare', 'On y monte dans le train'],
    ['Autoroute', 'Voie rapide pour les automobiles'],
    ['Train', 'Utilisé pour les longues distances'],
  ],
  paires5: [
    ['Gare', 'On y prend le train'],
    ['Autoroute', 'Route rapide'],
    ['Aéroport', 'Départ des avions'],
    ['Bordeaux', 'À 2h04 de Paris'],
    ['Le Mans', 'Ligne de 1989'],
  ],
  libres: [
    {
      ...P.gare,
      q: 'Comment s’appelle le lieu d’une ligne de chemin de fer où l’on monte ?',
      accepted: GARE,
      traps: pieges(
        ['port', 'Le port est pour les bateaux.'],
        ['aéroport', 'L’aéroport est pour les avions.'],
        ['quai', 'Le quai n’est qu’une partie du lieu. Cherche le nom du lieu entier.'],
      ),
      indice: 'Des quais y longent les rails.',
      etapes: ['Imagine des voyageurs qui attendent sur un quai.', 'Cherche le nom de ce lieu des trains.'],
    },
    {
      ...P.autoroute,
      q: 'Quelle route à deux chaussées séparées est faite pour un trafic automobile rapide ?',
      accepted: AUTOROUTE,
      traps: pieges(
        ['sentier', 'Un sentier est un petit chemin.'],
        ['rue', 'Une rue traverse la ville : ce n’est pas cette voie rapide.'],
        ['voie ferrée', 'La voie ferrée sert aux trains.'],
      ),
      indice: 'On n’y croise ni piéton ni carrefour.',
      etapes: ['Imagine une famille qui roule vite et loin.', 'Cherche le nom de sa grande route.'],
    },
    {
      ...P.train,
      q: 'Quel véhicule sur rails sert pour les longues distances ?',
      accepted: TRAIN,
      traps: pieges(
        ['tramway', 'Le tramway est un transport de ville.'],
        ['métro', 'Le métro sert surtout dans les grandes villes.'],
      ),
      indice: 'Il part d’une gare.',
      etapes: ['Pense à ce qui attend les voyageurs sur un quai.', 'Écris le nom de ce véhicule.'],
    },
    {
      ...P.reseauFer,
      q: 'Des voies ferrées reliées entre elles forment quoi ?',
      accepted: RESEAU,
      traps: pieges(
        ['région', 'Une région est un territoire.'],
        ['rail', 'Un rail est une seule barre. On cherche l’ensemble.'],
      ),
      indice: 'Pense à un mot pour des lignes toutes reliées.',
      etapes: ['Imagine des lignes qui se croisent, comme un filet.', 'Cherche le nom de cet ensemble relié.'],
    },
    {
      ...P.atlantique,
      q: 'Après Le Mans, vers quelle ville la ligne Atlantique est-elle prolongée ?',
      accepted: RENNES,
      traps: pieges(
        ['Bordeaux', 'Bordeaux est au Sud-Ouest. Ce prolongement va vers la Bretagne.'],
        ['Paris', 'Paris est le point de départ de la ligne.'],
      ),
      indice: 'C’est une grande ville de Bretagne.',
      etapes: ['Pars de Paris, puis passe Le Mans.', 'Continue vers la Bretagne et nomme la ville.'],
    },
  ],
  docs: [
    {
      title: 'Malo part vers l’ouest',
      lines: [
        'Malo part de Paris dans un train rapide pour Rennes.',
        'La première partie de la ligne a ouvert en 1989. Ensuite, la ligne continue.',
      ],
      qs: [
        {
          ...P.atlantique,
          q: 'Quelle ville est au bout de la partie ouverte en 1989 ?',
          accepted: LE_MANS,
          traps: pieges(
            ['Rennes', 'Rennes est au bout du prolongement, venu plus tard.'],
            ['Bordeaux', 'Bordeaux n’est pas sur ce trajet.'],
          ),
          indice: 'Elle se trouve entre Paris et Rennes.',
          etapes: ['Repère la date dans la deuxième ligne.', 'Rappelle-toi la ville reliée à Paris cette année-là.'],
        },
        {
          ...P.reseauFer,
          q: 'La ligne de Malo fait partie d’un grand ensemble de voies. Écris son nom.',
          accepted: RESEAU,
          traps: pieges(
            ['autoroute', 'Un train roule sur des rails, pas sur une route.'],
            ['région', 'Une région est un territoire.'],
          ),
          indice: 'Pense à des voies toutes reliées entre elles.',
          etapes: ['Imagine toutes les voies ferrées de France.', 'Cherche le nom d’un ensemble relié.'],
        },
      ],
    },
    {
      title: 'Voyage chez les grands-parents',
      lines: [
        'Léa habite une ville. Ses grands-parents habitent très loin, dans une autre ville.',
        'Elle va vers des quais, au bord des rails, puis elle monte.',
      ],
      qs: [
        {
          ...P.gare,
          q: 'Dans quel lieu Léa se rend-elle pour monter ?',
          accepted: GARE,
          traps: pieges(
            ['port', 'Le texte parle de rails, pas de bateaux.'],
            ['aéroport', 'Elle ne prend pas l’avion.'],
            ['quai', 'Le quai n’est qu’une partie du lieu. Cherche le nom du lieu entier.'],
          ),
          indice: 'Les quais et les rails donnent la réponse.',
          etapes: ['Lis la deuxième ligne du texte.', 'Cherche le lieu des quais et des rails.'],
        },
        {
          ...P.train,
          q: 'Quel véhicule Léa prend-elle pour ce long voyage ?',
          accepted: TRAIN,
          traps: pieges(
            ['vélo', 'Le vélo sert surtout pour les petites distances.'],
            ['bateau', 'Elle monte au bord des rails.'],
          ),
          indice: 'Regarde ce qui se trouve près des quais.',
          etapes: ['Repère le mot « rails » dans le texte.', 'Pense au véhicule qui roule dessus.'],
        },
      ],
    },
    {
      title: 'En route vers une autre ville',
      lines: [
        'La famille de Sami roule en voiture vers une autre ville.',
        'Sa route a deux chaussées séparées. Les voitures y roulent vite.',
      ],
      qs: [
        {
          ...P.autoroute,
          q: 'Sur quelle voie la famille de Sami roule-t-elle ?',
          accepted: AUTOROUTE,
          traps: pieges(
            ['voie ferrée', 'Une voiture ne roule pas sur des rails.'],
            ['piste cyclable', 'Cette piste est réservée aux vélos.'],
          ),
          indice: 'Regarde le nombre de chaussées et la vitesse.',
          etapes: ['Lis la deuxième ligne du texte.', 'Pense à la route rapide à deux chaussées.'],
        },
      ],
    },
    {
      title: 'Cap au Sud-Ouest',
      lines: [
        'Un train rapide part de Paris vers le Sud-Ouest. Il passe par Tours.',
        'Deux heures et quatre minutes après son départ, il arrive.',
      ],
      qs: [
        {
          ...P.bordeaux,
          q: 'Dans quelle ville ce train arrive-t-il ?',
          accepted: BORDEAUX,
          traps: pieges(
            ['Rennes', 'Rennes est à l’ouest, pas au Sud-Ouest.'],
            ['Tours', 'Le train passe par Tours, puis continue.'],
          ),
          indice: 'Pense à la durée donnée dans la deuxième ligne.',
          etapes: ['Lis les deux lignes du texte.', 'Rappelle-toi la ville située à 2h04 de Paris.'],
        },
      ],
    },
  ],
};

// ——— Notion 3 : en Europe et dans le monde ———

const europeMonde: NotionGuidee = {
  id: 'gcm2-europe-monde',
  title: 'En Europe et dans le monde',
  memo: [
    'Pour aller loin, on part d’un **aéroport** en avion ou d’un **port** en bateau.',
    'Dans l’**espace Schengen**, on circule sans **frontières**, mais la police peut contrôler.',
    'Pour un autre continent, un **long-courrier** vole très loin, par exemple vers l’Amérique.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'L’espace Schengen réunit 29 pays : on y circule librement, sans frontières.',
    source: 'ue-voyager',
    citation: Q_SCHENGEN,
  },
  faits: [
    {
      ...P.aeroport,
      q: 'Quel lieu est aménagé pour le départ et l’arrivée des avions de ligne ?',
      a: 'l’aéroport',
      wrong: [
        { label: 'le port', why: 'Le port reçoit les bateaux.' },
        { label: 'la gare', why: 'La gare est liée au chemin de fer.' },
        { label: 'le garage', why: 'Un garage abrite des voitures.' },
      ],
      gap: [
        'Les avions de ligne partent d’un ',
        ' (mot qui commence par aéro).',
        ['aéroport', 'aeroport', 'aérodrome', 'aerodrome'],
      ],
      indice: 'Pense au lieu avec de longues pistes pour les avions.',
      etapes: ['Imagine un avion qui roule avant de s’envoler.', 'Cherche le nom du lieu d’où il part.'],
    },
    {
      ...P.port,
      q: 'Quel lieu au bord de l’eau reçoit et abrite les bateaux ?',
      a: 'le port',
      wrong: [
        { label: 'l’aéroport', why: 'L’aéroport est fait pour les avions.' },
        { label: 'la gare', why: 'La gare est sur une ligne de chemin de fer.' },
        { label: 'l’autoroute', why: 'L’autoroute est une voie pour les automobiles.' },
      ],
      gap: ['Les bateaux sont abrités dans un ', ' (mot qui commence par po).', ['port']],
      indice: 'Pense à des quais au bord de l’eau.',
      etapes: ['Imagine des bateaux rangés le long d’un quai.', 'Cherche le nom de ce lieu abrité.'],
    },
    {
      ...P.paquebot,
      q: 'Qu’est-ce qu’un paquebot ?',
      a: 'un grand navire qui transporte des passagers',
      wrong: [
        { label: 'un avion très rapide', why: 'Un paquebot navigue sur l’eau.' },
        { label: 'un train de nuit', why: 'Un paquebot ne roule pas sur des rails.' },
        { label: 'un colis à envoyer', why: 'Le mot ressemble à « paquet », mais c’est un navire.' },
      ],
      gap: ['Un paquebot est un grand navire qui transporte des ', ' (mot qui commence par pass).', ['passagers']],
      indice: 'Pense à des vacances sur la mer, à bord.',
      etapes: ['Imagine un très grand bateau sur la mer.', 'Pense aux personnes qui voyagent à bord.'],
    },
    {
      ...P.schengen,
      q: 'Qu’est-ce que l’espace Schengen ?',
      a: 'une zone où l’on circule sans frontières entre ses pays',
      wrong: [
        { label: 'la monnaie de plusieurs pays', why: 'Schengen parle de circulation, pas d’argent.' },
        { label: 'une grande gare en Europe', why: 'C’est une zone formée de plusieurs pays.' },
        { label: 'un seul grand pays', why: 'Il réunit 29 pays différents.' },
      ],
      gap: [
        'Dans l’espace Schengen, on circule sans ',
        ' (mot qui commence par fron).',
        ['frontières', 'frontière', 'frontieres', 'frontiere'],
      ],
      indice: 'Pense à ce qui sépare deux pays.',
      etapes: ['Imagine un voyage entre deux pays voisins.', 'Retiens : cet espace réunit 29 pays.'],
    },
    {
      ...P.controles,
      q: 'Dans l’espace Schengen, qui peut encore faire des contrôles aux frontières ?',
      a: 'la police',
      wrong: [
        { label: 'personne', why: 'Les autorités des pays peuvent effectuer des contrôles de police.' },
        { label: 'les pilotes d’avion', why: 'Les contrôles dont on parle sont des contrôles de police.' },
        { label: 'les vendeurs de billets', why: 'Les contrôles dont on parle sont des contrôles de police.' },
      ],
      gap: ['Aux frontières de l’espace Schengen, la ', ' (mot qui commence par pol) peut contrôler.', ['police']],
      indice: 'Pense à ceux qui veillent à la sécurité.',
      etapes: ['Pense : circuler librement n’interdit pas tout contrôle.', 'Cherche qui protège les habitants.'],
    },
    {
      ...P.ceinture,
      q: 'Dans tous les pays de l’Union européenne, qu’est-ce qui est obligatoire sur la route ?',
      a: 'la ceinture de sécurité',
      wrong: [
        { label: 'la même vitesse partout', why: 'Les limites de vitesse peuvent changer selon les pays.' },
        { label: 'les phares allumés en plein jour', why: 'Cette règle change selon les pays.' },
        {
          label: 'le téléphone à la main',
          why: 'Au contraire, le téléphone au volant est interdit sans kit mains libres.',
        },
      ],
      gap: [
        'Dans l’Union européenne, le port de la ',
        ' (mot qui commence par cein) de sécurité est obligatoire.',
        ['ceinture'],
      ],
      indice: 'Tu l’attaches en montant dans un autocar.',
      etapes: ['Imagine que tu montes dans une voiture.', 'Pense au premier geste pour te protéger.'],
    },
    {
      ...P.longCourrier,
      q: 'Quel avion est fait pour voler sur de très longues distances ?',
      a: 'le long-courrier',
      wrong: [
        { label: 'le paquebot', why: 'Le paquebot est un navire, pas un avion.' },
        { label: 'le planeur', why: 'Un planeur n’a pas de moteur : il ne fait pas ces très grands voyages.' },
        { label: 'l’hélicoptère', why: 'Un hélicoptère n’est pas un avion.' },
      ],
      gap: [
        'Un avion fait pour de très longues distances est un ',
        ' (mot qui commence par long).',
        ['long-courrier', 'long courrier'],
      ],
      indice: 'Son nom dit qu’il va loin.',
      etapes: ['Pense à un avion qui part vers un autre continent.', 'Cherche un nom qui commence par « long ».'],
    },
    {
      ...P.transatlantique,
      q: 'Que fait un vol transatlantique ?',
      a: 'il traverse l’océan Atlantique',
      wrong: [
        { label: 'il reste au-dessus de la France', why: 'Un tel vol part bien plus loin.' },
        { label: 'il tourne autour d’une ville', why: 'C’est un très long voyage au-dessus de l’océan.' },
        { label: 'il traverse la mer Méditerranée', why: '« Atlantique » désigne un océan, pas cette mer.' },
      ],
      gap: [
        'Un vol qui traverse l’océan Atlantique est un vol ',
        ' (mot qui commence par trans).',
        ['transatlantique'],
      ],
      indice: 'Pense à l’océan nommé dans la question.',
      etapes: ['Coupe le mot en deux : trans et atlantique.', 'Retiens : « trans » veut dire « à travers ».'],
    },
  ],
  paires3: [
    ['Aéroport', 'Départ et arrivée des avions'],
    ['Port', 'Il abrite les bateaux'],
    ['Paquebot', 'Grand navire pour passagers'],
  ],
  paires5: [
    ['Aéroport', 'Lieu des avions'],
    ['Port', 'Lieu des bateaux'],
    ['Paquebot', 'Grand navire'],
    ['Schengen', 'Circulation libre'],
    ['Passager', 'Personne transportée'],
  ],
  libres: [
    {
      ...P.aeroport,
      q: 'Comment s’appelle le lieu d’où partent les avions de ligne ?',
      accepted: AEROPORT,
      traps: pieges(['port', 'Le port est pour les bateaux.'], ['gare', 'La gare est liée au train.']),
      indice: 'Il a de longues pistes.',
      etapes: ['Imagine un avion qui décolle.', 'Écris le nom du lieu de départ.'],
    },
    {
      ...P.port,
      q: 'Quel lieu au bord de l’eau est aménagé pour recevoir et abriter les bateaux ?',
      accepted: PORT,
      traps: pieges(
        ['plage', 'Sur une plage, on se baigne. Les bateaux s’abritent ailleurs.'],
        ['gare', 'La gare est liée au train.'],
      ),
      indice: 'Des quais y accueillent les navires.',
      etapes: ['Imagine des navires à quai.', 'Écris le nom de ce lieu.'],
    },
    {
      ...P.schengen,
      q: 'Quel nom porte la zone de pays où l’on circule sans frontières ?',
      accepted: SCHENGEN,
      traps: pieges(
        ['zone euro', 'La zone euro concerne la monnaie.'],
        ['Union européenne', 'La zone sans frontières a un autre nom : elle compte aussi des pays hors de l’Union.'],
      ),
      indice: 'C’est le nom d’un espace qui réunit 29 pays.',
      etapes: ['Pense à la zone de libre circulation.', 'Écris son nom propre.'],
    },
    {
      ...P.longCourrier,
      q: 'Comment appelle-t-on un avion de transport fait pour de très longues distances ?',
      accepted: LONG_COURRIER,
      traps: pieges(['paquebot', 'Le paquebot est un navire.'], ['hélicoptère', 'Un hélicoptère n’est pas un avion.']),
      indice: 'Son nom a deux parties et dit qu’il va loin.',
      etapes: ['Pense à un voyage vers un autre continent.', 'Cherche le nom de l’avion de ce voyage.'],
    },
  ],
  docs: [
    {
      title: 'Un voyage en autocar',
      lines: [
        'Hugo part de France en autocar vers un autre pays de l’Union européenne.',
        'Les deux pays sont dans l’espace Schengen. Sa mère lui parle d’un geste obligatoire.',
      ],
      qs: [
        {
          ...P.ceinture,
          q: 'Qu’est-ce que Hugo doit attacher dans les deux pays ?',
          accepted: CEINTURE,
          traps: pieges(
            ['casque', 'Dans un autocar, la règle citée ne parle pas de casque.'],
            ['valise', 'La règle protège la personne, pas le bagage.'],
          ),
          indice: 'Cela te retient sur ton siège.',
          etapes: ['Lis les deux lignes du texte.', 'Pense à la protection obligatoire dans un autocar.'],
        },
        {
          ...P.controles,
          q: 'Complète d’après la leçon : à la frontière, un contrôle de … reste possible.',
          accepted: POLICE,
          traps: pieges(
            ['douane', 'La leçon parle d’un autre contrôle, pour la sécurité.'],
            ['billet', 'Le texte parle de la frontière, pas du billet.'],
            ['ceinture', 'La ceinture concerne la route, pas la frontière.'],
          ),
          indice: 'Pense à ceux qui veillent à la sécurité.',
          etapes: ['Repère les mots « espace Schengen ».', 'Rappelle-toi : certains contrôles restent possibles.'],
        },
      ],
    },
    {
      title: 'Le grand voyage d’Aya',
      lines: ['Aya part de France en avion pour l’Amérique.', 'Son avion passe au-dessus de tout l’océan Atlantique.'],
      qs: [
        {
          ...P.aeroport,
          q: 'Dans quel lieu Aya monte-t-elle à bord pour partir ?',
          accepted: AEROPORT,
          traps: pieges(['port', 'Elle part en avion, pas en bateau.'], ['gare', 'Elle ne prend pas le train.']),
          indice: 'Cherche le véhicule d’Aya, puis son lieu de départ.',
          etapes: ['Lis la première ligne du texte.', 'Pense au lieu d’où partent les avions.'],
        },
        {
          ...P.transatlantique,
          q: 'Écris l’adjectif formé avec le nom de l’océan pour décrire ce vol.',
          accepted: TRANSATLANTIQUE,
          traps: pieges(
            ['atlantique', 'Ajoute devant un début qui veut dire « à travers ».'],
            ['européen', 'Le vol quitte l’Europe et traverse un océan.'],
          ),
          indice: 'Ajoute un petit début qui veut dire « à travers ».',
          etapes: ['Lis la deuxième ligne du texte.', 'Ajoute « trans » au nom de l’océan.'],
        },
        {
          ...P.longCourrier,
          q: 'Quel nom donne-t-on à son avion, fait pour aller très loin ?',
          accepted: LONG_COURRIER,
          traps: pieges(['paquebot', 'Aya vole : un paquebot navigue.'], ['planeur', 'Un planeur n’a pas de moteur.']),
          indice: 'Son nom a deux parties et parle de distance.',
          etapes: ['Pense à la longueur du voyage d’Aya.', 'Cherche le nom de cet avion.'],
        },
      ],
    },
    {
      title: 'La traversée de Karim',
      lines: ['Karim attend sur un quai, au bord de la mer.', 'Un très grand navire pour passagers vient s’y abriter.'],
      qs: [
        {
          ...P.port,
          q: 'Dans quel lieu Karim attend-il ?',
          accepted: PORT,
          traps: pieges(
            ['aéroport', 'Karim attend un navire, pas un avion.'],
            ['gare', 'Il est au bord de la mer et attend un bateau.'],
          ),
          indice: 'Les navires s’y abritent.',
          etapes: ['Lis les deux lignes du texte.', 'Cherche le lieu aménagé pour les bateaux.'],
        },
      ],
    },
    {
      title: 'Nina en voyage',
      lines: [
        'Nina vient d’un pays de l’Union européenne. Elle voyage en train, puis en bateau.',
        'Son père lui dit : « Tu es transportée, et tu as des droits. »',
      ],
      qs: [
        {
          ...P.passagers,
          q: 'Quel nom désigne les personnes transportées, comme Nina ?',
          accepted: PASSAGERS,
          traps: pieges(
            ['conducteurs', 'Le conducteur conduit : Nina est transportée.'],
            ['piétons', 'Un piéton marche : Nina voyage à bord.'],
          ),
          indice: 'Pense à ceux qui voyagent sans conduire.',
          etapes: ['Lis ce que dit le père.', 'Cherche le nom d’une personne transportée.'],
        },
      ],
    },
  ],
};

// ——— Notion 4 : modes de transport et développement durable ———

const transports: NotionGuidee = {
  id: 'gcm2-modes-transport',
  title: 'Les modes de transport et la planète',
  memo: [
    'Les **transports en commun**, comme le tramway, sont partagés par les voyageurs.',
    'Les transports émettent des **gaz à effet de serre**.',
    'Pour le **développement durable**, pense au **covoiturage** ou au vélo.',
  ],
  sens: {
    type: 'usage',
    text: 'Aller au sport à vélo plutôt qu’en voiture évite de rejeter du CO₂.',
    source: ADEME,
    citation: Q_SPORT,
  },
  faits: [
    {
      ...P.tiers,
      q: 'Quelle part des gaz à effet de serre de la France vient des transports ?',
      a: 'un tiers',
      wrong: [
        { label: 'la totalité', why: 'D’autres activités en émettent aussi.' },
        { label: 'un centième', why: 'La part est bien plus grande : une sur trois.' },
        { label: 'la moitié', why: 'La moitié serait une part sur deux. Ici, c’est une sur trois.' },
      ],
      gap: ['Les transports émettent un ', ' (mot qui commence par ti) des gaz à effet de serre en France.', ['tiers']],
      indice: 'Imagine un gâteau coupé en trois parts.',
      etapes: ['Coupe un gâteau en trois parts égales.', 'Prends une part : elle représente les transports.'],
    },
    {
      ...P.tgv,
      q: 'De Paris à Turin, aller et retour, quel transport émet le moins de CO₂ ?',
      a: 'le TGV',
      wrong: [
        { label: 'l’avion', why: 'L’avion émet environ 152 kg, contre 3,3 kg en TGV.' },
        { label: 'les deux émettent autant', why: 'L’écart est grand : 152 kg contre 3,3 kg.' },
        { label: 'aucun n’émet de CO₂', why: 'Les deux en émettent, mais le TGV bien moins.' },
      ],
      gap: [
        'De Paris à Turin, le ',
        ' (train à grande vitesse, en trois lettres) émet moins de CO₂ que l’avion.',
        ['TGV'],
      ],
      indice: 'Compare un train rapide et un avion.',
      etapes: ['Compare pour une personne : 152 kg en avion.', 'Compare avec le train rapide : 3,3 kg.'],
    },
    {
      ...P.covoiturage,
      q: 'Un voisin emmène des passagers dans sa voiture, sur son trajet. Comment appelle-t-on cela ?',
      a: 'le covoiturage',
      wrong: [
        { label: 'le tramway', why: 'Le tramway roule sur des rails.' },
        { label: 'l’embouteillage', why: 'Un embouteillage bloque les voitures.' },
        { label: 'le stationnement', why: 'Stationner, c’est laisser sa voiture à l’arrêt.' },
      ],
      gap: [
        'Partager la voiture d’un conducteur pour un trajet, c’est le ',
        ' (mot qui commence par co).',
        ['covoiturage', 'co-voiturage'],
      ],
      indice: 'Pense à une voiture partagée.',
      etapes: ['Imagine des voisins dans la même voiture.', 'Cherche un mot formé avec « voiture ».'],
    },
    {
      ...P.autobus,
      q: 'Quel grand véhicule à moteur transporte en commun les voyageurs dans une ville ?',
      a: 'l’autobus',
      wrong: [
        { label: 'la trottinette', why: 'Une trottinette porte une personne.' },
        { label: 'la moto', why: 'Une moto transporte très peu de personnes.' },
        { label: 'le vélo', why: 'Un vélo n’est pas un grand véhicule à moteur.' },
      ],
      gap: [
        'En ville, le grand véhicule partagé par les voyageurs est l’',
        ' (mot qui commence par autob).',
        ['autobus'],
      ],
      indice: 'Il s’arrête à des arrêts dans la ville.',
      etapes: ['Imagine des voyageurs qui attendent à un arrêt.', 'Cherche le grand véhicule qui les emmène.'],
    },
    {
      ...P.tramway,
      q: 'Quel transport public de ville roule sur des rails au niveau du sol ?',
      a: 'le tramway',
      wrong: [
        { label: 'le téléphérique', why: 'Le téléphérique est porté par des câbles.' },
        { label: 'le paquebot', why: 'Le paquebot est un navire.' },
        { label: 'l’autocar', why: 'Un autocar roule sur la route, sans rails.' },
      ],
      gap: ['En ville, le ', ' (mot qui finit par way) roule sur des rails au sol.', ['tramway', 'tram']],
      indice: 'Il roule en ville, dans les rues.',
      etapes: ['Imagine des rails au milieu d’une rue.', 'Cherche le transport qui roule dessus.'],
    },
    {
      ...P.telepherique,
      q: 'Quel transport utilise des câbles pour porter ses cabines ?',
      a: 'le téléphérique',
      wrong: [
        { label: 'le tramway', why: 'Le tramway roule sur des rails.' },
        { label: 'l’autobus', why: 'L’autobus roule sur la route.' },
        { label: 'le paquebot', why: 'Le paquebot navigue sur l’eau.' },
      ],
      gap: ['Le ', ' (mot qui commence par télé) porte ses cabines avec des câbles.', ['téléphérique', 'telepherique']],
      indice: 'Ses cabines voyagent en l’air.',
      etapes: ['Imagine une cabine suspendue en l’air.', 'Cherche le transport tiré par un câble.'],
    },
    {
      ...P.durable,
      q: 'Pour le développement durable, contre quoi veut-on lutter dans les déplacements ?',
      a: 'la pollution',
      wrong: [
        { label: 'la marche', why: 'La marche ne rejette pas de gaz de moteur.' },
        { label: 'le recyclage', why: 'Le recyclage aide, on ne lutte pas contre lui.' },
        { label: 'le partage des trajets', why: 'Partager un trajet réduit le nombre de voitures.' },
      ],
      gap: ['Pour le développement durable, on lutte contre la ', ' (mot qui commence par poll).', ['pollution']],
      indice: 'Pense à ce qui salit l’air.',
      etapes: ['Pense à l’air près d’une route chargée.', 'Cherche ce qui abîme cet air.'],
    },
  ],
  paires3: [
    ['Tramway', 'Roule sur des rails en ville'],
    ['Téléphérique', 'Cabine portée par des câbles'],
    ['Covoiturage', 'Voiture partagée pour un trajet'],
  ],
  paires5: [
    ['Tramway', 'Rails en ville'],
    ['Téléphérique', 'Câbles'],
    ['Covoiturage', 'Voiture partagée'],
    ['Autobus', 'Grand véhicule routier'],
    ['Piste cyclable', 'Voie des vélos'],
  ],
  libres: [
    {
      ...P.covoiturage,
      q: 'Une voisine emmène des personnes dans sa voiture, sur son trajet. Comment appelle-t-on cela ?',
      accepted: COVOITURAGE,
      traps: pieges(
        ['autobus', 'L’autobus est un transport public.'],
        ['embouteillage', 'Un embouteillage bloque les voitures.'],
      ),
      indice: 'Pense à partager une voiture.',
      etapes: ['Imagine deux voisins dans la même voiture.', 'Écris le nom de ce partage.'],
    },
    {
      ...P.tramway,
      q: 'Quel transport public de ville roule sur des rails au niveau de la rue ?',
      accepted: TRAMWAY,
      traps: pieges(
        ['train', 'Le train relie souvent des villes. Ici, on roule dans les rues.'],
        ['métro', 'Ici, les rails sont au niveau de la rue : ce n’est pas le métro.'],
      ),
      indice: 'Ses rails ne dépassent pas de la chaussée.',
      etapes: ['Imagine des rails dans une rue.', 'Écris le nom de ce transport.'],
    },
    {
      ...P.tiers,
      q: 'Les transports émettent des gaz à effet de quoi ? Écris un mot.',
      accepted: SERRE,
      traps: pieges(
        ['mer', '« Gaz à effet de mer » n’existe pas. Pense à la chaleur gardée.'],
        ['chauffage', 'Le mot attendu désigne un abri vitré qui garde la chaleur.'],
      ),
      indice: 'Pense à l’abri vitré d’un jardinier.',
      etapes: ['Pense à une maison de verre qui garde la chaleur.', 'Écris son nom.'],
    },
    {
      ...P.autobus,
      q: 'Quel grand véhicule à moteur transporte en commun les voyageurs d’une ville ?',
      accepted: AUTOBUS,
      traps: pieges(
        ['autocar', 'L’autocar va souvent plus loin. Ici, on reste dans la ville.'],
        ['tramway', 'Le tramway roule sur des rails : ce n’est pas un véhicule automobile.'],
      ),
      indice: 'Il s’arrête à des arrêts en ville.',
      etapes: ['Pense à un véhicule long, plein de sièges.', 'Écris le nom de celui qui circule en ville.'],
    },
    {
      ...P.telepherique,
      q: 'Quel transport porte ses cabines grâce à des câbles ?',
      accepted: TELEPHERIQUE,
      traps: pieges(
        ['tramway', 'Le tramway roule sur des rails.'],
        ['ascenseur', 'Cherche un transport suspendu à l’extérieur.'],
      ),
      indice: 'Pense à une cabine suspendue.',
      etapes: ['Imagine une cabine au-dessus d’une vallée.', 'Écris le nom de ce transport.'],
    },
  ],
  docs: [
    {
      title: 'Deux voisines changent',
      lines: [
        'Chaque matin, deux voisines roulaient seules, chacune dans sa voiture.',
        'Maintenant, l’une conduit et emmène l’autre. Le fils de l’une va au sport à vélo.',
      ],
      qs: [
        {
          ...P.covoiturage,
          q: 'Quel nom donne-t-on au nouveau choix des voisines ?',
          accepted: COVOITURAGE,
          traps: pieges(
            ['téléphérique', 'Elles roulent en voiture, sans câbles.'],
            ['tramway', 'Elles ne roulent pas sur des rails.'],
          ),
          indice: 'Elles partagent une seule voiture.',
          etapes: ['Lis la deuxième ligne du texte.', 'Cherche le nom de ce partage.'],
        },
        {
          ...P.bouger,
          q: 'Le vélo du fils réduit aussi un problème qui salit l’air. Lequel ?',
          accepted: POLLUTION,
          traps: pieges(
            ['bruit', 'Le bruit ne salit pas l’air.'],
            ['recyclage', 'Le recyclage n’est pas un problème : il aide la planète.'],
          ),
          indice: 'Pense à ce que des moteurs rejettent autour de nous.',
          etapes: ['Lis la deuxième ligne du texte.', 'Pense à ce que le vélo ne rejette pas.'],
        },
      ],
    },
    {
      title: 'La rue de Sam',
      lines: [
        'Sam attend dans la rue. Un transport public arrive sur des rails au niveau du sol.',
        'Plus loin, des cabines pendent à des câbles et montent la colline.',
      ],
      qs: [
        {
          ...P.tramway,
          q: 'Quel transport arrive devant Sam ?',
          accepted: TRAMWAY,
          traps: pieges(
            ['autobus', 'Un autobus n’a pas besoin de rails.'],
            ['téléphérique', 'Il n’est pas suspendu : il roule au sol.'],
          ),
          indice: 'Regarde où passe ce transport.',
          etapes: ['Lis la première ligne du texte.', 'Cherche le transport de ville sur rails.'],
        },
        {
          ...P.telepherique,
          q: 'Quel transport monte la colline ?',
          accepted: TELEPHERIQUE,
          traps: pieges(['tramway', 'Le tramway roule au sol.'], ['avion', 'Un avion ne pend pas à des câbles.']),
          indice: 'Regarde ce qui porte les cabines.',
          etapes: ['Lis la deuxième ligne du texte.', 'Cherche le transport porté par des câbles.'],
        },
      ],
    },
    {
      title: 'La mairie agit',
      lines: [
        'Le matin, les voitures salissent l’air. Beaucoup n’ont qu’une personne à bord.',
        'La mairie veut protéger la planète pour demain.',
      ],
      qs: [
        {
          ...P.durable,
          q: 'L’air est sali par les voitures. Écris le nom de ce problème.',
          accepted: POLLUTION,
          traps: pieges(
            ['vélo', 'Le vélo ne rejette pas de gaz de moteur : la mairie ne lutte pas contre lui.'],
            ['marche', 'La marche ne rejette pas de gaz de moteur.'],
          ),
          indice: 'Pense à ce que des moteurs rejettent dans l’air.',
          etapes: ['Lis la première ligne du texte.', 'Cherche le nom donné à l’air sali.'],
        },
        {
          ...P.covoiturage,
          q: 'Que peut proposer la mairie pour remplir ces voitures de passagers ?',
          accepted: COVOITURAGE,
          traps: pieges(
            ['parking', 'Un parking ne remplit pas les voitures.'],
            ['autoroute', 'Une nouvelle route ne remplit pas les voitures.'],
          ),
          indice: 'Il faut partager les trajets en voiture.',
          etapes: ['Lis la première ligne du texte.', 'Cherche le nom du partage d’une voiture.'],
        },
      ],
    },
    {
      title: 'Cap sur Turin',
      lines: [
        'Une famille part de Paris vers Turin, puis revient.',
        'Elle choisit entre l’avion et un train très rapide. Elle veut émettre peu de CO₂.',
      ],
      qs: [
        {
          ...P.tgv,
          q: 'Quel transport doit-elle choisir ?',
          accepted: TGV,
          traps: pieges(
            ['avion', 'L’avion émet environ 152 kg par personne sur ce voyage.'],
            ['voiture', 'La voiture n’est pas dans les choix de la deuxième ligne.'],
          ),
          indice: 'Compare les deux choix de la deuxième ligne.',
          etapes: [
            'Compare pour une personne : avion 152 kg, rail 3,3 kg.',
            'Choisis le transport au plus petit nombre.',
          ],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionGuidee[] = [quotidien, villes, europeMonde, transports];
export const SKILLS: readonly Skill[] = NOTIONS.map((n) => notionGuidee(n));
