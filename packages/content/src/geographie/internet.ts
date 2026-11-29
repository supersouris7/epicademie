import type { Skill } from '../types.ts';
import { notion, type Notion } from './kit.ts';

/**
 * CM2, thème 2 « Communiquer d’un bout à l’autre du monde grâce à l’Internet » (lot ge-cm2-02). Chaque fait cite le
 * programme du cycle 3, l’Insee, vie-publique.fr, la Commission européenne ou le Dictionnaire de l’Académie
 * française (CNRTL), avec sa citation exacte ; les textes à lire du niveau 5 sont écrits pour l’exercice.
 */

// ——— Citations exactes ———

const A_INTERNET =
  'Réseau mondial de télécommunication reliant entre eux des ordinateurs ou des réseaux locaux et permettant l’acheminement de données numérisées de toutes sortes (messages électroniques, textes, images, sons, etc.)';
const I_PROTOCOLE =
  'Ensemble de réseaux mondiaux interconnectés qui permet à des ordinateurs et à des serveurs de communiquer efficacement au moyen d’un protocole de communication commun (IP)';
const I_SERVICES = 'Ses principaux services sont le Web, le FTP, la messagerie et les groupes de discussion';
const UE_RESEAUX =
  'La connectivité englobe les réseaux numériques, depuis les structures mobiles et fixes jusqu’à l’internet, y compris les câbles et les satellites';

const UE_CABLES = 'Les câbles de données sous-marins, qui transportent 99 % du trafic Internet intercontinental';
const UE_ELLALINK = 'EllaLink, un câble sous-marin à fibres optiques reliant l’Europe à l’Amérique latine';
const VP_CENTRE =
  'Les centres de données ou data centers sont des bâtiments contenant des serveurs dans lesquels sont stockées et traitées les données';
const VP_EAU = 'Ces centres sont pointés pour leur consommation d’eau, nécessaire au refroidissement des serveurs';
const VP_LIEUX =
  'la proximité d’un réseau internet de fibre optique. Par exemple, Marseille qui est un point d’arrivée de nombreux câbles sous-marins de télécommunications';
const VP_ELEC = 'la présence d’une puissance électrique suffisante';

const A_ORIGINE = 'Mot de l’anglais des États-Unis, composé d’inter- et de net, tiré de network, « réseau »';
const VP_CHALEUR =
  'La directive européenne sur l’efficacité énergétique de 2023 oblige les centres de données les plus énergivores à valoriser la chaleur qu’ils produisent (la « chaleur fatale »), par exemple, en l’utilisant pour chauffer des locaux';
const VP_ETUDE =
  'Une étude publiée le 22 juin 2023 par l’Institut national de la statistique et des études économiques (Insee) révèle que "15% de la population est en situation d’illectronisme en 2021". L’étude montre que ce phénomène, en recul, est surtout lié au non-usage d’internet et brosse un profil type des individus les plus touchés par l’illectronisme';
const UE_CONSEIL =
  'acquérir des compétences et demander conseil aux professeurs et aux professionnels, peu importe à quelle distance ils se trouvent';

const VP_MONDE =
  'en 2021, l’Organisation des Nations unies (ONU) estime à près de trois milliards le nombre de personnes qui ne sont toujours pas connectées à internet';
const VP_ILLECTRONISME =
  'Une personne en situation d’illectronisme ne dispose pas des compétences numériques de base ou ne se sert pas d’internet';
const I_TAUX = 'En 2021, 15,4 % des personnes de 15 ans ou plus résidant en France sont en situation d’illectronisme';
const I_AGE = '62 % des 75 ans ou plus, contre seulement 2 % des 15-24 ans';
const I_DOM =
  'les habitants des départements d’outre-mer (DOM) sont un peu plus concernés que ceux de France métropolitaine (20 % contre 15 %)';
const VP_BAISSE = '5% n’utilisent pas internet (contre 10% en 2021)';
const I_EUROPE =
  'Le Danemark et le Luxembourg sont en tête avec moins de 5 % d’illectronisme, alors que la Bulgarie, la Roumanie, la Grèce ou encore l’Italie sont en bas du classement (de 22 % à 31 % d’illectronisme)';

const P_USAGES =
  'Ses usages définissent un nouveau rapport à l’espace et au temps caractérisé par l’immédiateté et la proximité';
const P_CITOYEN = 'Ils questionnent la citoyenneté';
const UE_LOIN = 'Cela nous permet de tendre la main aux autres, peu importe où ils se trouvent dans le monde';
const UE_COURS =
  'nous pouvons lire les dernières nouvelles quand et où nous le trouvons pratique, suivre des cours en ligne';
const VP_USAGES =
  'La plupart des internautes savent communiquer avec les outils numériques (envoi de mails, usage des réseaux sociaux)';
const VP_DEMARCHES =
  'Si la dématérialisation des services publics simplifie les démarches pour une grande partie des usagers, elle en exclut également certains';
const VP_PRIVE =
  'beaucoup rencontrent des difficultés pour utiliser des logiciels ou en matière de protection de la vie privée';

const ACADEMIE = 'cnrtl-academie-internet';
const INSEE_DEF = 'insee-internet';
const INSEE = 'insee-illectronisme';
const EU_CONNECT = 'ue-connectivite';
const EU_CABLES = 'ue-cables-sous-marins';
const EU_ELLALINK = 'ue-ellalink';
const VIE_CENTRES = 'viepublique-centres-donnees';
const VIE_MONDE = 'viepublique-internet-monde';
const VIE_ILLECTRONISME = 'viepublique-illectronisme';
const VIE_COMPETENCES = 'viepublique-competences-numeriques';

// ——— Notion 1 : un réseau mondial ———

const reseauMondial: Notion = {
  id: 'gcm2-internet-reseau',
  classe: 'CM2',
  title: 'Internet, un réseau mondial',
  hint: 'Imagine une immense toile : qu’est-ce qu’elle relie, et qu’est-ce qui y voyage ?',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'Dans « Internet », « net » vient du mot anglais « network », qui veut dire réseau.',
      source: ACADEMIE,
      citation: A_ORIGINE,
    },
  ],
  memo: [
    '**Internet** est un **réseau** mondial : il relie des ordinateurs partout sur la planète.',
    'Des **données** y voyagent, comme des textes ou des images, grâce à un **protocole**.',
    'Exemple : ta **messagerie** envoie un message au loin, par des câbles ou des **satellites**.',
  ],
  faits: [
    {
      q: 'Qu’est-ce qu’Internet ?',
      indice: 'Cherche ce qui permet à des machines d’échanger partout.',
      bulles: [
        'Imagine une photo envoyée de ta maison vers un autre pays.',
        'Remarque que cet envoi peut aller partout sur la planète.',
      ],
      a: 'un réseau mondial qui relie des ordinateurs',
      wrong: [
        {
          label: 'un seul ordinateur géant',
          why: 'Internet n’est pas une machine : c’est un réseau qui en relie beaucoup.',
        },
        { label: 'une chaîne de télévision', why: 'Une chaîne diffuse des émissions. Internet relie des ordinateurs.' },
        {
          label: 'un réseau réservé à une seule ville',
          why: 'Internet est mondial : il ne s’arrête pas aux limites d’une ville.',
        },
      ],
      gap: [
        'Internet est un réseau présent sur toute la planète : on dit qu’il est ',
        '.',
        ['mondial', 'planétaire', 'planetaire', 'international', 'global', 'universel'],
      ],
      quote: A_INTERNET,
      explain: 'Le dictionnaire parle d’un réseau mondial qui relie des ordinateurs.',
      src: ACADEMIE,
    },
    {
      q: 'Qu’est-ce qui voyage sur Internet ?',
      indice: 'Pense à tout ce que tu peux envoyer depuis une tablette.',
      bulles: [
        'Pense à un envoi : un texte, une photo ou une chanson.',
        'Cherche ce qui réunit tout ce qui peut voyager.',
      ],
      a: 'des données : messages, textes, images, sons',
      wrong: [
        { label: 'seulement des textes écrits', why: 'Les textes voyagent, mais aussi les images et les sons.' },
        {
          label: 'les objets que l’on commande en ligne',
          why: 'La commande passe par Internet, mais l’objet voyage par la route ou l’avion.',
        },
        {
          label: 'seulement des sons, comme à la radio',
          why: 'Les sons voyagent, mais aussi les textes et les images.',
        },
      ],
      gap: [
        'Messages, textes, images et sons voyagent sous forme de ',
        ' numérisées.',
        ['données', 'donnees', 'informations', 'information'],
      ],
      quote: A_INTERNET,
      explain: 'Internet achemine des données de toutes sortes. Acheminer, c’est faire arriver quelque part.',
      src: ACADEMIE,
    },
    {
      q: 'Comment les ordinateurs d’Internet arrivent-ils à communiquer ?',
      indice: 'Pense à deux joueurs : ils suivent les mêmes règles.',
      bulles: [
        'Imagine deux joueurs : sans les mêmes règles, la partie bloque.',
        'Cherche ce que toutes les machines partagent pour se comprendre.',
      ],
      a: 'avec une règle commune, appelée protocole',
      wrong: [
        {
          label: 'chacun invente son propre langage',
          why: 'Sans règle commune, les machines ne se comprendraient pas.',
        },
        {
          label: 'seulement s’ils sont de la même marque',
          why: 'Des machines différentes échangent aussi, grâce à une règle commune.',
        },
        { label: 'seulement s’ils sont dans la même pièce', why: 'Internet relie des machines très éloignées.' },
      ],
      gap: [
        'Pour communiquer, les ordinateurs suivent une règle commune appelée ',
        '.',
        ['protocole', 'un protocole', 'protocole commun', 'protocole de communication', 'protocole IP', 'IP'],
      ],
      quote: I_PROTOCOLE,
      explain: 'Le protocole est la règle que toutes les machines suivent.',
      src: INSEE_DEF,
    },
    {
      q: 'Lequel est un service d’Internet ?',
      indice: 'Cherche ce qui passe par le réseau, sans camion ni antenne.',
      bulles: [
        'Pense à ce que tu fais en ligne, sans camion ni antenne.',
        'Trouve le service qui sert à écrire à quelqu’un.',
      ],
      a: 'la messagerie',
      wrong: [
        {
          label: 'la distribution du courrier par le facteur',
          why: 'Le facteur apporte du papier dans les rues : ce n’est pas un service d’Internet.',
        },
        {
          label: 'les émissions de radio reçues par antenne',
          why: 'Ces émissions arrivent par une antenne, sans passer par Internet.',
        },
        {
          label: 'la livraison de colis par camion',
          why: 'Le camion roule sur la route : ce n’est pas un service du réseau.',
        },
      ],
      gap: [
        'Parmi les services d’Internet, il y a le Web et la ',
        ', pour envoyer des messages.',
        ['messagerie', 'messagerie électronique', 'messagerie instantanée'],
      ],
      quote: I_SERVICES,
      explain: 'La messagerie fait partie des principaux services d’Internet.',
      src: INSEE_DEF,
    },
    {
      q: 'Quels équipements font partie des réseaux numériques ?',
      indice: 'Pense à ce qui transporte des données, sous la mer ou dans l’espace.',
      bulles: [
        'Pense à ce qui transporte des données, sans train ni bateau.',
        'Cherche sous la mer, mais aussi très haut dans l’espace.',
      ],
      a: 'les câbles et les satellites',
      wrong: [
        {
          label: 'les rails et les aiguillages',
          why: 'Ils guident les trains : ils servent au transport des voyageurs.',
        },
        { label: 'les canaux et les écluses', why: 'Ils servent aux bateaux, pas aux données.' },
        { label: 'les autoroutes et les péages', why: 'Elles servent aux voitures et aux camions, pas aux données.' },
      ],
      gap: ['Les réseaux numériques comprennent des câbles et des ', ', dans l’espace.', ['satellites', 'satellite']],
      quote: UE_RESEAUX,
      explain: 'L’Union européenne cite les câbles et les satellites parmi les réseaux numériques.',
      src: EU_CONNECT,
    },
    {
      q: 'Qu’est-ce qu’Internet relie entre eux ?',
      indice: 'Pense aux machines qui envoient et reçoivent des données.',
      bulles: [
        'Pense à la tablette de ton amie, reliée à la tienne.',
        'Cherche les machines et les petits réseaux qu’Internet relie.',
      ],
      a: 'des ordinateurs et des réseaux locaux',
      wrong: [
        { label: 'des routes et des gares', why: 'Les routes et les gares servent aux transports, pas aux données.' },
        { label: 'des chaînes de télévision seulement', why: 'Internet ne se limite pas à la télévision.' },
        {
          label: 'seulement des téléphones fixes',
          why: 'Internet relie des ordinateurs, pas seulement des téléphones.',
        },
      ],
      gap: ['Internet relie entre eux des ', ' ou des réseaux locaux.', ['ordinateurs']],
      choix: ['ordinateurs', 'aéroports', 'fleuves'],
      quote: A_INTERNET,
      explain: 'Le dictionnaire cite des ordinateurs et des réseaux locaux.',
      src: ACADEMIE,
    },
  ],
  paires3: [
    ['Internet', 'Un réseau mondial d’ordinateurs reliés'],
    ['Messagerie', 'Le service pour envoyer des messages'],
    ['Protocole', 'La règle commune pour communiquer'],
  ],
  paires5: [
    ['Internet', 'Un réseau mondial d’ordinateurs reliés'],
    ['Messagerie', 'Le service pour envoyer des messages'],
    ['Protocole', 'La règle commune pour communiquer'],
    ['Données', 'Ce qui voyage : textes, images, sons'],
    ['Satellite', 'Un relais placé dans l’espace'],
  ],
  libres: [
    {
      q: 'Écris le mot qui manque : « Présent sur toute la planète, Internet est un réseau … ».',
      indice: 'Ce mot parle de la Terre entière.',
      bulles: [
        'Lis les mots « toute la planète » dans la phrase.',
        'Cherche un adjectif qui veut dire : sur toute la Terre.',
      ],
      accepted: ['mondial', 'planétaire', 'planetaire', 'international', 'global', 'universel'],
      traps: [
        { text: 'local', why: 'Un réseau local reste dans un petit espace. Internet couvre la planète.' },
        { text: 'national', why: 'National veut dire « d’un seul pays ». Internet va bien plus loin.' },
      ],
      quote: A_INTERNET,
      explain: 'Internet est un réseau mondial.',
      src: ACADEMIE,
    },
    {
      q: 'Quel mot désigne la règle commune qui permet aux ordinateurs de communiquer ?',
      indice: 'Ce nom commence par la lettre « p ».',
      bulles: [
        'Imagine deux machines qui doivent parler de la même façon.',
        'Rappelle-toi le nom savant de leur règle commune.',
      ],
      accepted: [
        'protocole',
        'un protocole',
        'le protocole',
        'protocole commun',
        'protocole de communication',
        'un protocole de communication',
        'le protocole de communication',
        'protocole IP',
        'IP',
      ],
      traps: [
        { text: 'câble', why: 'Le câble transporte les données. La règle commune a un autre nom.' },
        { text: 'mot de passe', why: 'Un mot de passe protège un compte : ce n’est pas la règle commune.' },
      ],
      quote: I_PROTOCOLE,
      explain: 'On parle de protocole de communication.',
      src: INSEE_DEF,
    },
    {
      q: 'Quel service d’Internet utilises-tu pour envoyer un message à quelqu’un ?',
      indice: 'Pense à ce que tu ouvres pour écrire à quelqu’un.',
      bulles: ['Pense au message que tu écris à un cousin.', 'Rappelle-toi le nom de ce service pour écrire.'],
      accepted: [
        'messagerie',
        'une messagerie',
        'la messagerie',
        'messagerie électronique',
        'la messagerie électronique',
        'messagerie instantanée',
        'la messagerie instantanée',
        'courrier électronique',
        'le courrier électronique',
        'courriel',
        'le courriel',
        'mail',
        'un mail',
        'le mail',
        'e-mail',
        'un e-mail',
        'l’e-mail',
        'email',
        'un email',
        'l’email',
        'un courriel',
        'messagerie electronique',
      ],
      traps: [
        { text: 'poste', why: 'La poste transporte du courrier en papier. Sur Internet, le service a un autre nom.' },
        { text: 'télévision', why: 'La télévision diffuse des émissions : elle n’envoie pas tes messages.' },
      ],
      quote: I_SERVICES,
      explain: 'La messagerie est l’un des principaux services d’Internet.',
      src: INSEE_DEF,
    },
    {
      q: 'Écris le mot qui manque : « Textes, images et sons voyagent sous forme de … numérisées ».',
      indice: 'Ce mot désigne ce qu’un ordinateur garde ou envoie.',
      bulles: ['Regarde la liste : textes, images et sons.', 'Trouve le mot féminin pluriel qui les réunit tous.'],
      accepted: ['données', 'donnees', 'des données', 'informations', 'des informations'],
      traps: [
        { text: 'lettres', why: 'Les lettres ne sont qu’une partie. Le mot cherché réunit textes, images et sons.' },
        { text: 'ondes', why: 'Le dictionnaire emploie un autre mot : ce qui est acheminé, ce sont des données.' },
      ],
      quote: A_INTERNET,
      explain: 'Ce qui voyage s’appelle des données.',
      src: ACADEMIE,
    },
  ],
  docs: [
    {
      title: 'Une photo qui fait le voyage',
      lines: [
        'Un élève de Nantes envoie une photo à sa cousine, au Canada.',
        'La photo est transformée en données.',
        'Les données passent d’une machine à l’autre grâce au réseau.',
        'La cousine voit la photo sur sa tablette.',
      ],
      qs: [
        {
          q: 'Que montre ce voyage ?',
          indice: 'Compare le point de départ et le point d’arrivée de la photo.',
          bulles: [
            'Repère d’où part la photo et où elle arrive.',
            'Compare : Nantes est en France, le Canada est très loin.',
          ],
          a: 'qu’Internet relie des appareils très éloignés',
          wrong: [
            { label: 'qu’une photo part par la poste', why: 'La photo voyage sous forme de données, par le réseau.' },
            {
              label: 'qu’Internet s’arrête aux frontières',
              why: 'La photo va de France au Canada : le réseau est mondial.',
            },
            {
              label: 'que la tablette est une messagerie',
              why: 'La tablette est un appareil. La messagerie est un service.',
            },
          ],
          quote: A_INTERNET,
          explain: 'Nantes et le Canada sont reliés : Internet est un réseau mondial.',
          src: ACADEMIE,
        },
      ],
    },
    {
      title: 'Deux machines différentes',
      lines: [
        'Un ordinateur en France et un autre au Japon sont de marques différentes.',
        'Pourtant, ils échangent des messages.',
        'Tous deux suivent la même règle de communication.',
      ],
      qs: [
        {
          q: 'Comment s’appelle cette règle commune ?',
          indice: 'Cherche le nom d’une règle, pas d’une machine.',
          bulles: [
            'Relis la dernière ligne : les deux machines suivent une règle.',
            'Écarte les objets et les services, puis garde le nom de la règle.',
          ],
          a: 'un protocole',
          wrong: [
            { label: 'un satellite', why: 'Un satellite est un relais dans l’espace, pas une règle.' },
            { label: 'une messagerie', why: 'La messagerie est un service. La règle commune est le protocole.' },
            { label: 'un serveur', why: 'Un serveur est un ordinateur : ce n’est pas une règle.' },
          ],
          quote: I_PROTOCOLE,
          explain: 'Grâce au même protocole, des machines différentes se comprennent.',
          src: INSEE_DEF,
        },
      ],
    },
    {
      title: 'Le message de la bibliothèque',
      lines: [
        'La bibliothécaire écrit à une classe qui habite dans un autre pays.',
        'Son ordinateur est relié au réseau.',
        'Elle utilise le service qui sert à envoyer des messages.',
        'La classe reçoit le texte et une image.',
      ],
      qs: [
        {
          q: 'Quel service d’Internet la bibliothécaire utilise-t-elle ?',
          indice: 'Cherche le service qui sert à envoyer des messages.',
          bulles: [
            'Relis la troisième ligne : elle veut envoyer un message.',
            'Choisis le service fait pour écrire à quelqu’un.',
          ],
          a: 'la messagerie',
          wrong: [
            {
              label: 'le protocole',
              why: 'Le protocole est la règle commune des machines : ce n’est pas le service qui envoie.',
            },
            { label: 'le satellite', why: 'Le satellite est un équipement du réseau, pas un service pour écrire.' },
            {
              label: 'le Web',
              why: 'Le Web est un autre service : pour envoyer un message, on utilise la messagerie.',
            },
          ],
          quote: I_SERVICES,
          explain: 'Le service qui sert à envoyer des messages est la messagerie.',
          src: INSEE_DEF,
        },
      ],
    },
  ],
};

// ——— Notion 2 : câbles et centres de données ———

const cables: Notion = {
  id: 'gcm2-internet-cables',
  classe: 'CM2',
  title: 'Câbles et centres de données',
  hint: 'Internet a besoin de matériel bien réel : pense à ce qui transporte les données, et à ce qui les garde.',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'La chaleur de certains centres de données peut servir à chauffer des locaux.',
      source: VIE_CENTRES,
      citation: VP_CHALEUR,
    },
  ],
  memo: [
    'Entre les continents, presque tout passe par des **câbles sous-marins** : Marseille en voit arriver beaucoup.',
    'Les données sont gardées dans des **centres de données** : des bâtiments pleins de **serveurs**.',
    'Il leur faut la **fibre optique** et de l’électricité ; l’eau peut refroidir les serveurs.',
  ],
  faits: [
    {
      q: 'Entre les continents, par où passe presque tout le trafic d’Internet ?',
      indice: 'Regarde une carte : un océan sépare l’Europe de l’Amérique.',
      bulles: [
        'Imagine un message qui doit traverser un océan.',
        'Cherche ce qui transporte presque toutes ces données.',
      ],
      a: 'par des câbles posés sous la mer',
      wrong: [
        { label: 'par des avions', why: 'Les avions transportent des voyageurs et des marchandises, pas ce trafic.' },
        { label: 'par des routes', why: 'Une route ne traverse pas les océans et ne transporte pas ce trafic.' },
        {
          label: 'surtout par les satellites',
          why: 'Les satellites existent, mais 99 % du trafic entre continents passe par les câbles sous-marins.',
        },
      ],
      gap: ['Les câbles sous-', ' transportent 99 % du trafic Internet entre les continents.', ['marins']],
      quote: UE_CABLES,
      explain: 'Les câbles sous-marins transportent 99 % du trafic Internet entre les continents.',
      src: EU_CABLES,
    },
    {
      q: 'Quelle région du monde le câble sous-marin EllaLink relie-t-il à l’Europe ?',
      indice: 'Pense à l’océan situé à l’ouest de l’Europe.',
      bulles: [
        'Pense au nom du câble : EllaLink part d’Europe.',
        'Rappelle-toi qu’il traverse l’Atlantique, vers le Brésil par exemple.',
      ],
      a: 'l’Amérique latine',
      wrong: [
        { label: 'l’Asie', why: 'EllaLink ne va pas vers l’Asie : il relie l’Europe à l’Amérique latine.' },
        { label: 'l’Australie', why: 'L’Australie est très loin de ce trajet : EllaLink rejoint l’Amérique latine.' },
        { label: 'l’Inde', why: 'EllaLink ne va pas vers l’Inde : il rejoint l’Amérique latine.' },
      ],
      gap: ['EllaLink est un câble qui relie l’Europe à l’', ' latine.', ['Amérique', 'Amerique']],
      quote: UE_ELLALINK,
      explain: 'EllaLink est un câble à fibres optiques entre l’Europe et l’Amérique latine.',
      src: EU_ELLALINK,
    },
    {
      q: 'Qu’est-ce qu’un centre de données ?',
      indice: 'Pense à l’endroit où sont gardées les vidéos en ligne.',
      bulles: [
        'Pense à une vidéo : elle doit être gardée quelque part.',
        'Pense aux ordinateurs puissants qui gardent les données sur Terre.',
      ],
      a: 'un bâtiment avec des serveurs qui stockent des données',
      wrong: [
        { label: 'une gare où l’on attend le train', why: 'Une gare sert aux voyageurs, pas aux données.' },
        {
          label: 'une bibliothèque de livres en papier',
          why: 'Les livres sont sur des étagères ; ici, ce sont des serveurs.',
        },
        { label: 'un satellite dans l’espace', why: 'Un centre de données est un bâtiment, construit sur Terre.' },
      ],
      gap: [
        'Dans un centre de données, des ordinateurs puissants appelés ',
        ' stockent les données.',
        ['serveurs', 'serveur'],
      ],
      quote: VP_CENTRE,
      explain: 'Un centre de données est un bâtiment qui contient des serveurs.',
      src: VIE_CENTRES,
    },
    {
      q: 'Certains centres de données consomment de l’eau. Pour quoi faire ?',
      indice: 'Pense à une machine qui chauffe quand elle travaille.',
      bulles: [
        'Imagine un ordinateur allumé longtemps : il chauffe.',
        'Cherche ce que l’eau peut faire à une machine chaude.',
      ],
      a: 'refroidir les serveurs',
      wrong: [
        {
          label: 'produire l’électricité du centre',
          why: 'L’eau citée ne sert pas à produire du courant : elle refroidit les serveurs.',
        },
        {
          label: 'nettoyer les câbles sous-marins',
          why: 'Les câbles sont au fond de la mer ; cette eau-là sert aux serveurs.',
        },
        {
          label: 'éteindre des incendies chaque jour',
          why: 'L’eau est nécessaire au refroidissement des serveurs, qui chauffent.',
        },
      ],
      gap: ['L’eau sert à ', ' les serveurs qui chauffent.', ['refroidir', 'rafraîchir', 'rafraichir']],
      quote: VP_EAU,
      explain: 'Les serveurs chauffent : l’eau aide à les refroidir.',
      src: VIE_CENTRES,
    },
    {
      q: 'Quelle ville française voit arriver de nombreux câbles sous-marins ?',
      indice: 'Choisis une ville au bord de la mer.',
      bulles: [
        'Rappelle-toi qu’un câble sous-marin arrive forcément par la mer.',
        'Cherche le grand port français au bord de la Méditerranée.',
      ],
      a: 'Marseille',
      wrong: [
        { label: 'Dijon', why: 'Dijon n’est pas au bord de la mer : aucun câble sous-marin n’y débarque.' },
        { label: 'Clermont-Ferrand', why: 'Cette ville est loin de la mer, au centre de la France.' },
        { label: 'Orléans', why: 'Orléans est au bord de la Loire, pas au bord de la mer.' },
      ],
      gap: ['En France, de nombreux câbles sous-marins arrivent dans la ville de ', '.', ['Marseille']],
      choix: ['Marseille', 'Dijon', 'Orléans'],
      quote: VP_LIEUX,
      explain: 'Marseille est un point d’arrivée de nombreux câbles sous-marins.',
      src: VIE_CENTRES,
    },
  ],
  paires3: [
    ['Câble sous-marin', 'Il transporte les données au fond de la mer'],
    ['Centre de données', 'Un bâtiment rempli de serveurs'],
    ['Eau', 'Elle peut refroidir les serveurs'],
  ],
  paires5: [
    ['Câble sous-marin', 'Il transporte les données au fond de la mer'],
    ['Centre de données', 'Un bâtiment rempli de serveurs'],
    ['Eau', 'Elle peut refroidir les serveurs'],
    ['Marseille', 'Une arrivée de nombreux câbles en France'],
    ['EllaLink', 'Un câble entre l’Europe et l’Amérique latine'],
  ],
  libres: [
    {
      q: 'Écris le mot qui manque : « Les câbles posés au fond de la mer sont des câbles … ».',
      indice: 'Ce mot dit où ces câbles sont posés.',
      bulles: ['Repère les mots « au fond de la mer ».', 'Trouve l’adjectif qui veut dire « sous la mer ».'],
      accepted: ['sous-marins', 'sous marins', 'sous-marin', 'sous marin', 'marins', 'immergés', 'immerges'],
      traps: [
        { text: 'aériens', why: 'Aérien veut dire « dans l’air ». Ces câbles sont sous la mer.' },
        { text: 'souterrains', why: 'Souterrain veut dire « sous la terre ». Ici, c’est sous la mer.' },
      ],
      quote: UE_CABLES,
      explain: 'On les appelle des câbles sous-marins.',
      src: EU_CABLES,
    },
    {
      q: 'Comment s’appellent les ordinateurs puissants qui stockent les données dans un centre ?',
      indice: 'Ce nom commence par la lettre « s ».',
      bulles: [
        'Imagine des rangées de gros ordinateurs dans un bâtiment.',
        'Rappelle-toi leur nom : ils gardent et envoient les données.',
      ],
      accepted: ['serveurs', 'serveur', 'des serveurs', 'les serveurs', 'un serveur', 'le serveur'],
      traps: [
        { text: 'satellites', why: 'Les satellites sont dans l’espace, pas dans le bâtiment.' },
        { text: 'câbles', why: 'Les câbles transportent les données ; ce sont les serveurs qui les stockent.' },
      ],
      quote: VP_CENTRE,
      explain: 'Les serveurs stockent et traitent les données.',
      src: VIE_CENTRES,
    },
    {
      q: 'Écris le mot qui manque : « Un centre de données cherche un réseau de fibre … tout près ».',
      indice: 'Cette fibre transporte la lumière.',
      bulles: [
        'Pense au fil très fin qui transporte la lumière.',
        'Cherche l’adjectif qui parle de la lumière et de la vue.',
      ],
      accepted: ['optique'],
      traps: [
        { text: 'textile', why: 'La fibre textile sert aux vêtements, pas à transporter des données.' },
        { text: 'électrique', why: 'L’électricité est aussi nécessaire, mais la fibre dont on parle est optique.' },
      ],
      quote: VP_LIEUX,
      explain: 'La proximité d’un réseau de fibre optique aide à choisir le lieu.',
      src: VIE_CENTRES,
    },
    {
      q: 'Écris l’adjectif qui manque : « Pour avoir assez de courant, il faut une puissance … suffisante ».',
      indice: 'Pense à ce qui fait marcher les appareils branchés.',
      bulles: ['Repère le mot « courant » dans la phrase.', 'Trouve l’adjectif qui parle de ce courant.'],
      accepted: ['électrique', 'electrique'],
      traps: [
        { text: 'militaire', why: 'Il ne s’agit pas d’armée : les serveurs ont besoin de courant.' },
        { text: 'solaire', why: 'Le soleil n’est qu’une façon de produire du courant. Cherche un mot plus général.' },
      ],
      quote: VP_ELEC,
      explain: 'Les serveurs ont besoin d’électricité.',
      src: VIE_CENTRES,
    },
  ],
  docs: [
    {
      title: 'Où construire ?',
      lines: [
        'Une entreprise veut construire un centre de données.',
        'La ville A est loin de la fibre optique et a peu d’électricité disponible.',
        'La ville B est près d’un réseau de fibre optique et a assez d’électricité.',
      ],
      qs: [
        {
          q: 'Quelle ville convient le mieux ?',
          indice: 'Compare la fibre et l’électricité dans les deux villes.',
          bulles: [
            'Compare les deux villes, ligne par ligne.',
            'Cherche la ville qui a la fibre optique et assez d’électricité.',
          ],
          a: 'la ville B',
          wrong: [
            { label: 'la ville A', why: 'La ville A manque de fibre optique et d’électricité.' },
            {
              label: 'les deux villes conviennent aussi bien',
              why: 'Non : seule la ville B a la fibre optique et assez d’électricité.',
            },
          ],
          quote: VP_LIEUX,
          explain: 'La ville B offre la fibre optique et l’électricité.',
          src: VIE_CENTRES,
        },
      ],
    },
    {
      title: 'Le voyage d’une vidéo',
      lines: [
        'Une vidéo est gardée sur un serveur, dans un bâtiment d’Amérique.',
        'Tu la regardes en France.',
        'Elle traverse l’océan Atlantique avant d’arriver sur ton écran.',
      ],
      qs: [
        {
          q: 'Par quel chemin la vidéo a-t-elle le plus de chances de traverser l’océan ?',
          indice: 'Relis la dernière ligne : que faut-il traverser ?',
          bulles: [
            'Repère que la vidéo doit passer d’un continent à un autre.',
            'Choisis ce qui transporte presque tout ce trafic.',
          ],
          a: 'par un câble sous-marin',
          wrong: [
            {
              label: 'surtout par un satellite',
              why: 'Les satellites existent, mais presque tout ce trafic passe par les câbles sous-marins.',
            },
            { label: 'par un avion', why: 'Un avion transporte des voyageurs et des marchandises, pas ta vidéo.' },
            { label: 'par la poste', why: 'La poste transporte du courrier en papier, pas ta vidéo.' },
          ],
          quote: UE_CABLES,
          explain: '99 % du trafic entre continents passe par les câbles sous-marins.',
          src: EU_CABLES,
        },
        {
          q: 'Dans quel type de bâtiment la vidéo est-elle gardée ?',
          indice: 'Relis la première ligne : un serveur est dans ce bâtiment.',
          bulles: [
            'Relis la première ligne : la vidéo est sur un serveur.',
            'Trouve le nom du bâtiment rempli de serveurs.',
          ],
          a: 'un centre de données',
          wrong: [
            { label: 'un aéroport', why: 'Un aéroport accueille des avions, il ne garde pas les vidéos.' },
            { label: 'une mairie', why: 'La mairie dirige la commune ; les serveurs sont dans un centre de données.' },
          ],
          quote: VP_CENTRE,
          explain: 'Un bâtiment rempli de serveurs est un centre de données.',
          src: VIE_CENTRES,
        },
      ],
    },
    {
      title: 'Une salle qui chauffe',
      lines: [
        'Dans un bâtiment, des centaines de serveurs fonctionnent jour et nuit.',
        'Ils gardent des photos et des vidéos.',
        'En travaillant, les machines chauffent beaucoup.',
        'Un technicien fait circuler de l’eau près d’elles.',
      ],
      qs: [
        {
          q: 'À quoi sert l’eau dans ce bâtiment ?',
          indice: 'Relis la ligne qui parle des machines chaudes.',
          bulles: [
            'Repère la ligne qui dit que les machines chauffent.',
            'Relie ce problème à l’eau qui circule près d’elles.',
          ],
          a: 'à refroidir les serveurs',
          wrong: [
            { label: 'à transporter les vidéos', why: 'Les données voyagent par le réseau, pas dans l’eau.' },
            {
              label: 'à produire l’électricité',
              why: 'Le texte dit que les machines chauffent : l’eau les refroidit.',
            },
            {
              label: 'à protéger les photos de la poussière',
              why: 'L’eau passe près des machines parce qu’elles chauffent.',
            },
          ],
          quote: VP_EAU,
          explain: 'Les serveurs chauffent : l’eau aide à les refroidir.',
          src: VIE_CENTRES,
        },
      ],
    },
  ],
};

// ——— Notion 3 : inégalités d’accès ———

const inegalites: Notion = {
  id: 'gcm2-internet-inegalites',
  classe: 'CM2',
  title: 'Des habitants inégalement connectés',
  hint: 'Tout le monde ne profite pas d’Internet de la même façon : compare les lieux, les âges et les dates.',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'metier',
      text: 'L’Insee, institut de la statistique, étudie qui est le plus touché par l’illectronisme.',
      source: VIE_ILLECTRONISME,
      citation: VP_ETUDE,
    },
  ],
  memo: [
    'En 2021, près de trois milliards de personnes dans le monde n’étaient pas **connectées**.',
    'En France, en 2021, parmi les 15 ans ou plus, environ 15 sur 100 étaient en **illectronisme** ; surtout les plus âgés.',
    'Les lieux comptent : les **DOM** étaient plus touchés que la métropole ; la Bulgarie, plus que le Danemark.',
  ],
  faits: [
    {
      q: 'En 2021, combien de personnes dans le monde n’étaient pas connectées à Internet ?',
      indice: 'Pense à tous les habitants de la Terre : le nombre est énorme.',
      bulles: ['Imagine tous les habitants de la planète.', 'Cherche le très grand nombre estimé par l’ONU.'],
      a: 'près de trois milliards',
      wrong: [
        { label: 'personne', why: 'Au contraire : beaucoup de personnes restaient sans connexion.' },
        { label: 'environ trois cents', why: 'C’est beaucoup trop peu : on compte en milliards.' },
        { label: 'environ trois millions', why: 'Il faut compter mille fois plus : des milliards.' },
      ],
      gap: ['En 2021, près de trois ', ' de personnes n’étaient pas connectées.', ['milliards', 'milliard']],
      quote: VP_MONDE,
      explain: 'L’ONU estimait ce nombre à près de trois milliards.',
      src: VIE_MONDE,
    },
    {
      q: 'Qu’est-ce que l’illectronisme ?',
      indice: 'Pense à une personne que le numérique met en difficulté.',
      bulles: [
        'Imagine une personne qui ne sait pas envoyer un message.',
        'Cherche ce qui parle de non-usage ou de bases manquantes.',
      ],
      a: 'ne pas utiliser Internet ou manquer des bases du numérique',
      wrong: [
        {
          label: 'avoir trop d’ordinateurs chez soi',
          why: 'C’est l’inverse d’un manque : le mot parle de difficulté ou de non-usage.',
        },
        {
          label: 'ne pas savoir réparer un câble sous-marin',
          why: 'Il s’agit des compétences de base, pas d’un métier spécialisé.',
        },
        {
          label: 'une panne d’électricité dans une ville',
          why: 'Le mot décrit la situation d’une personne, pas une panne.',
        },
      ],
      gap: ['Une personne qui ne se sert pas d’Internet est en situation d’', '.', ['illectronisme']],
      quote: VP_ILLECTRONISME,
      explain: 'Illectronisme : ne pas avoir les compétences numériques de base, ou ne pas se servir d’Internet.',
      src: VIE_ILLECTRONISME,
    },
    {
      q: 'En France, en 2021, quelle part des personnes de 15 ans ou plus était en illectronisme ?',
      indice: 'Cherche une petite part, mais loin de zéro.',
      bulles: [
        'Imagine 100 personnes de 15 ans ou plus.',
        'Rappelle-toi : une petite partie seulement était concernée.',
      ],
      a: 'environ 15 sur 100',
      wrong: [
        { label: 'aucune', why: 'L’Insee en compte environ 15 sur 100.' },
        { label: 'environ 90 sur 100', why: 'C’est bien trop : la plupart des personnes ne sont pas concernées.' },
        { label: 'environ 50 sur 100', why: 'La moitié serait beaucoup trop : l’Insee mesure environ 15 sur 100.' },
      ],
      gap: [
        'En France, en 2021, environ ',
        ' personnes de 15 ans ou plus sur 100 étaient en illectronisme.',
        ['15', 'quinze'],
      ],
      quote: I_TAUX,
      explain: '15,4 %, c’est environ 15 personnes sur 100.',
      src: INSEE,
    },
    {
      q: 'En France, en 2021, quel âge était le plus touché par l’illectronisme ?',
      indice: 'Compare les grands-parents âgés et les jeunes.',
      bulles: [
        'Compare un jeune de 18 ans et une personne très âgée.',
        'Choisis l’âge où l’on utilisait le moins Internet.',
      ],
      a: 'les 75 ans ou plus',
      wrong: [
        { label: 'les 15-24 ans', why: 'Ils étaient les moins touchés : environ 2 sur 100.' },
        { label: 'tous les âges pareil', why: 'Les écarts sont grands selon l’âge.' },
        { label: 'les 25-39 ans', why: 'Ils étaient bien moins touchés que les personnes très âgées.' },
      ],
      gap: ['En France, en 2021, l’illectronisme touchait surtout les ', '.', ['75 ans ou plus']],
      choix: ['75 ans ou plus', '15 à 24 ans', '25 à 39 ans'],
      quote: I_AGE,
      explain: '62 % des 75 ans ou plus, contre 2 % des 15-24 ans.',
      src: INSEE,
    },
    {
      q: 'En France, en 2021, où l’illectronisme était-il un peu plus fréquent ?',
      indice: 'Compare la métropole et les territoires lointains.',
      bulles: [
        'Compare la France d’Europe et la France plus lointaine.',
        'Rappelle-toi les nombres : 20 sur 100 contre 15 sur 100.',
      ],
      a: 'dans les départements d’outre-mer',
      wrong: [
        { label: 'en France métropolitaine', why: 'La métropole comptait 15 %, contre 20 % dans les DOM.' },
        { label: 'pareil partout', why: 'Il y a un écart : 20 % contre 15 %.' },
        { label: 'nulle part en France', why: 'L’illectronisme existe en métropole comme outre-mer.' },
      ],
      gap: [
        'En France, en 2021, l’illectronisme était un peu plus fréquent dans les départements d’outre-',
        '.',
        ['mer'],
      ],
      quote: I_DOM,
      explain: 'Les DOM : 20 %, la France métropolitaine : 15 %.',
      src: INSEE,
    },
    {
      q: 'En France, comment la part des 16-74 ans sans Internet a-t-elle changé de 2021 à 2025 ?',
      indice: 'En 2021, la part était de 10 sur 100.',
      bulles: ['Compare la part de 2021 avec celle de 2025.', 'Rappelle-toi qu’elle a été divisée par deux.'],
      a: 'elle a baissé',
      wrong: [
        { label: 'elle a augmenté', why: 'La part est passée de 10 % à 5 % : elle a diminué.' },
        { label: 'elle a complètement disparu', why: 'En 2025, 5 % n’utilisaient toujours pas Internet.' },
        { label: 'elle a doublé', why: 'C’est le contraire : la part a été divisée par deux.' },
      ],
      gap: [
        'En France, de 2021 à 2025, la part des 16-74 ans qui n’utilisent pas Internet est passée de 10 % à ',
        ' %.',
        ['5', 'cinq'],
      ],
      quote: VP_BAISSE,
      explain: 'La part est passée de 10 % en 2021 à 5 % en 2025.',
      src: VIE_COMPETENCES,
    },
    {
      q: 'En 2021, quel pays de l’Union européenne avait très peu d’illectronisme (16-74 ans) ?',
      indice: 'Pense aux deux pays comparés dans la leçon.',
      bulles: [
        'Repère la date et les pays d’Europe dans la question.',
        'Rappelle-toi quel pays du nord était très peu touché.',
      ],
      a: 'le Danemark',
      wrong: [
        { label: 'la Bulgarie', why: 'La Bulgarie était au contraire parmi les pays les plus touchés.' },
        { label: 'la Roumanie', why: 'La Roumanie était en bas du classement : bien plus touchée.' },
        { label: 'la Grèce', why: 'La Grèce était elle aussi parmi les pays les plus touchés.' },
      ],
      gap: ['En 2021, il y avait ', ' d’illectronisme au Danemark qu’en Bulgarie.', ['moins']],
      choix: ['moins', 'plus', 'autant'],
      quote: I_EUROPE,
      explain: 'Chez les 16-74 ans : moins de 5 sur 100 au Danemark, au moins 22 sur 100 en Bulgarie.',
      src: INSEE,
    },
  ],
  paires3: [
    ['Monde, 2021', 'Près de trois milliards de personnes non connectées'],
    ['Illectronisme', 'Pas d’usage d’Internet ou pas les bases'],
    ['Outre-mer', 'Un peu plus touché que la métropole (2021)'],
  ],
  paires5: [
    ['Monde, 2021', 'Près de trois milliards de personnes non connectées'],
    ['Illectronisme', 'Pas d’usage d’Internet ou pas les bases'],
    ['Outre-mer', 'Un peu plus touché que la métropole (2021)'],
    ['75 ans ou plus', 'L’âge le plus touché en France'],
    ['15-24 ans', 'L’âge très peu touché en France'],
  ],
  libres: [
    {
      q: 'Quel mot désigne le fait de ne pas utiliser Internet ou de manquer des bases du numérique ?',
      indice: 'Le mot commence par « il ».',
      bulles: ['Pense à la difficulté avec le numérique.', 'Rappelle-toi le mot récent qui nomme cette difficulté.'],
      accepted: ['illectronisme', 'l’illectronisme'],
      traps: [
        { text: 'illettrisme', why: 'L’illettrisme concerne la lecture et l’écriture. Ici, on parle du numérique.' },
        {
          text: 'électricité',
          why: 'L’électricité fait marcher les appareils : ce n’est pas le nom de cette difficulté.',
        },
      ],
      quote: VP_ILLECTRONISME,
      explain: 'Le mot est « illectronisme ».',
      src: VIE_ILLECTRONISME,
    },
    {
      q: 'Écris le nombre qui manque : « En 2021, près de … milliards de personnes n’étaient pas connectées ».',
      indice: 'Le nombre est plus petit que cinq.',
      bulles: ['Lis le mot « milliards » juste après le trou.', 'Rappelle-toi le petit nombre estimé par l’ONU.'],
      accepted: ['trois', '3'],
      traps: [
        { text: 'huit', why: 'Ce serait presque toute la planète. L’estimation est de près de trois milliards.' },
        { text: 'zéro', why: 'Beaucoup de personnes n’étaient pas connectées.' },
      ],
      quote: VP_MONDE,
      explain: 'L’ONU estimait près de trois milliards de personnes non connectées.',
      src: VIE_MONDE,
    },
    {
      q: 'Écris le mot composé qui manque : « DOM veut dire départements d’… ».',
      indice: 'Ces départements sont loin, de l’autre côté des océans.',
      bulles: [
        'Regarde la dernière lettre du sigle : M.',
        'Trouve les mots qui veulent dire loin, de l’autre côté des océans.',
      ],
      accepted: ['outre-mer', 'outre mer'],
      traps: [
        { text: 'montagne', why: 'La montagne est un relief. La lettre M de DOM vient de « mer ».' },
        { text: 'Europe', why: 'DOM désigne les départements situés outre-mer, loin de la métropole.' },
      ],
      quote: I_DOM,
      explain: 'DOM : départements d’outre-mer.',
      src: INSEE,
    },
    {
      q: 'Écris le verbe qui manque : « De 2021 à 2025, la part des 16-74 ans sans Internet a …, de 10 % à 5 % ».',
      indice: 'La part est passée de 10 à 5 sur 100.',
      bulles: [
        'Compare les deux nombres : 10 sur 100, puis 5 sur 100.',
        'Trouve un verbe qui veut dire « devenir plus petit ».',
      ],
      accepted: [
        'baissé',
        'diminué',
        'baisse',
        'diminue',
        'reculé',
        'recule',
        'chuté',
        'chute',
        'descendu',
        'décru',
        'decru',
        'régressé',
        'regresse',
        'fondu',
        'diminué de moitié',
        'baissé de moitié',
        'été divisée par deux',
      ],
      traps: [
        { text: 'augmenté', why: 'La part est passée de 10 % à 5 % : elle a diminué.' },
        { text: 'grimpé', why: 'Grimper veut dire monter. La part est descendue.' },
      ],
      quote: VP_BAISSE,
      explain: 'La part a baissé, de 10 % à 5 %.',
      src: VIE_COMPETENCES,
    },
  ],
  docs: [
    {
      title: 'Deux voisins, deux situations',
      lines: [
        'Un jeune de 18 ans envoie des messages et cherche des informations en ligne.',
        'Son voisin de 80 ans n’utilise jamais Internet.',
        'Ils habitent pourtant la même rue.',
      ],
      qs: [
        {
          q: 'Quelle inégalité ce texte montre-t-il ?',
          indice: 'Compare ce qui change entre les deux voisins.',
          bulles: [
            'Relis les deux premières lignes et compare les voisins.',
            'Repère ce qui les sépare, alors que leur rue est la même.',
          ],
          a: 'une inégalité d’usage entre les âges',
          wrong: [
            { label: 'une inégalité entre deux continents', why: 'Les deux voisins habitent la même rue.' },
            { label: 'aucune différence', why: 'L’un utilise Internet, l’autre jamais.' },
            {
              label: 'une inégalité entre métropole et outre-mer',
              why: 'Ils habitent au même endroit : la différence est l’âge.',
            },
          ],
          quote: I_AGE,
          explain: 'En France, les plus âgés sont bien plus touchés que les plus jeunes.',
          src: INSEE,
        },
      ],
    },
    {
      title: 'Un formulaire en ligne',
      lines: [
        'Une mairie propose de faire une démarche sur Internet.',
        'Une famille la fait en quelques minutes.',
        'Un habitant qui ne sait pas se servir d’Internet est bloqué.',
      ],
      qs: [
        {
          q: 'Dans quelle situation se trouve cet habitant ?',
          indice: 'Relis la dernière ligne : que ne sait-il pas faire ?',
          bulles: [
            'Repère la ligne qui explique pourquoi il est bloqué.',
            'Cherche le nom de cette difficulté avec Internet.',
          ],
          a: 'en situation d’illectronisme',
          wrong: [
            {
              label: 'en situation d’illettrisme',
              why: 'L’illettrisme concerne la lecture et l’écriture. Le texte parle d’Internet.',
            },
            {
              label: 'en situation de panne de réseau',
              why: 'La famille fait la démarche : le réseau marche. Il ne sait pas s’en servir.',
            },
            {
              label: 'en situation d’immédiateté',
              why: 'L’immédiateté, c’est quand tout arrive tout de suite. Lui est bloqué.',
            },
          ],
          quote: VP_ILLECTRONISME,
          explain: 'Il ne se sert pas d’Internet : c’est l’illectronisme.',
          src: VIE_ILLECTRONISME,
        },
      ],
    },
    {
      title: 'Deux pays d’Europe',
      lines: [
        'En 2021, on compare des habitants de 16 à 74 ans.',
        'Au Danemark, moins de 5 personnes sur 100 sont en illectronisme.',
        'En Bulgarie, elles sont au moins 22 sur 100.',
        'Les deux pays font partie de l’Union européenne.',
      ],
      qs: [
        {
          q: 'Que montre cette comparaison ?',
          indice: 'Compare les deux nombres sur 100.',
          bulles: [
            'Compare les nombres : moins de 5, puis au moins 22.',
            'Demande-toi si les deux pays vivent la même situation.',
          ],
          a: 'l’accès au numérique est inégal d’un pays à l’autre',
          wrong: [
            {
              label: 'les deux pays sont dans la même situation',
              why: 'Les nombres sont très différents : moins de 5 contre au moins 22 sur 100.',
            },
            {
              label: 'le Danemark est le pays le plus en difficulté',
              why: 'C’est l’inverse : il compte moins de personnes en illectronisme.',
            },
            {
              label: 'la différence vient de l’âge des deux pays',
              why: 'Le texte compare des lieux, avec la même tranche d’âge.',
            },
          ],
          quote: I_EUROPE,
          explain: 'Entre deux pays, les écarts sont grands : c’est une inégalité entre des lieux.',
          src: INSEE,
        },
      ],
    },
  ],
};

// ——— Notion 4 : les usages ———

const usages: Notion = {
  id: 'gcm2-internet-usages',
  classe: 'CM2',
  title: 'Un habitant connecté au monde',
  hint: 'Pense à ce que tu fais avec Internet : à quelle vitesse ça arrive, à quelle distance, et pour quoi faire ?',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'usage',
      text: 'Internet permet de demander conseil à des professeurs, même très loin de toi.',
      source: EU_CONNECT,
      citation: UE_CONSEIL,
    },
  ],
  memo: [
    '**En ligne**, tu communiques ou tu suis des cours, même très loin.',
    'Tout arrive vite et semble proche : c’est l’**immédiateté** et la **proximité**.',
    'La **citoyenneté** est aussi en jeu : une démarche en ligne peut exclure certaines personnes.',
  ],
  faits: [
    {
      q: 'Ton message arrive presque aussitôt à l’autre bout du monde. Quel mot le dit ?',
      indice: 'Pense au temps d’attente : il est presque nul.',
      bulles: [
        'Imagine un message envoyé : il arrive sans attendre.',
        'Cherche le mot qui parle de ce temps très court.',
      ],
      a: 'l’immédiateté',
      wrong: [
        { label: 'la lenteur', why: 'Au contraire : le message arrive très vite.' },
        { label: 'la proximité', why: 'La proximité parle de la distance. Ici, on parle du temps d’attente.' },
        { label: 'la citoyenneté', why: 'La citoyenneté concerne les droits et les devoirs, pas la vitesse.' },
      ],
      gap: [
        'Ce qui arrive tout de suite, sans attendre, montre l’',
        '.',
        ['immédiateté', 'immediatete', 'instantanéité', 'instantaneite'],
      ],
      quote: P_USAGES,
      explain: 'Le programme parle d’immédiateté : on n’attend presque pas.',
    },
    {
      q: 'Grâce à Internet, avec qui peux-tu communiquer ?',
      indice: 'Pense à la distance : le réseau est mondial.',
      bulles: ['Pense à un cousin qui habite très loin.', 'Demande-toi si la distance empêche de lui écrire.'],
      a: 'avec des personnes très éloignées',
      wrong: [
        {
          label: 'seulement avec les personnes de ta classe',
          why: 'Internet permet d’aller bien au-delà de ta classe.',
        },
        { label: 'seulement avec les habitants de ta rue', why: 'La distance n’arrête pas le réseau.' },
        { label: 'avec personne', why: 'Internet sert justement à entrer en contact avec les autres.' },
      ],
      gap: ['Internet permet de contacter les autres, où qu’ils soient dans le ', '.', ['monde']],
      quote: UE_LOIN,
      explain: 'On peut joindre les autres, peu importe où ils se trouvent.',
      src: EU_CONNECT,
    },
    {
      q: 'Quel usage d’Internet permet d’apprendre à distance ?',
      indice: 'Cherche l’usage qui sert à suivre une leçon.',
      bulles: ['Imagine un élève loin de son professeur.', 'Cherche comment il peut apprendre une leçon par Internet.'],
      a: 'suivre des cours en ligne',
      wrong: [
        {
          label: 'jouer à un jeu vidéo en ligne',
          why: 'C’est un usage d’Internet, mais il ne sert pas à suivre un cours.',
        },
        { label: 'acheter des chaussures en ligne', why: 'C’est un achat : cela ne sert pas à apprendre une leçon.' },
        { label: 'bloquer la géolocalisation', why: 'Cela protège ta position : ce n’est pas une façon d’apprendre.' },
      ],
      gap: ['Avec Internet, on peut suivre des cours en ', ', loin du professeur.', ['ligne']],
      choix: ['ligne', 'classe', 'récréation'],
      quote: UE_COURS,
      explain: 'On peut suivre des cours en ligne.',
      src: EU_CONNECT,
    },
    {
      q: 'À quoi sert surtout l’envoi d’un mail à un ami ?',
      indice: 'Pense à ce que ton ami fait de ton message.',
      bulles: [
        'Imagine que ton ami lit ton mail, puis répond.',
        'Cherche le verbe qui veut dire échanger avec les autres.',
      ],
      a: 'à communiquer',
      wrong: [
        { label: 'à bloquer sa position', why: 'Bloquer sa position protège sa vie privée : ce n’est pas un mail.' },
        { label: 'à suivre un cours en vidéo', why: 'Un mail est un message écrit à quelqu’un, pas un cours.' },
        { label: 'à acheter un objet', why: 'Un mail à un ami sert à échanger des nouvelles, pas à faire un achat.' },
      ],
      gap: ['Envoyer un mail, c’est un moyen de ', ' avec les outils numériques.', ['communiquer']],
      choix: ['communiquer', 'cultiver', 'se loger'],
      quote: VP_USAGES,
      explain: 'Mails et réseaux sociaux servent à communiquer.',
      src: VIE_COMPETENCES,
    },
    {
      q: 'Quand les services publics passent sur Internet, que se passe-t-il ?',
      indice: 'Pense à ceux qui savent utiliser Internet, et aux autres.',
      bulles: ['Imagine une démarche en ligne à la mairie.', 'Compare une personne à l’aise et une personne bloquée.'],
      a: 'beaucoup sont aidés, mais certains sont exclus',
      wrong: [
        { label: 'tout le monde est aidé de la même façon', why: 'Non : certaines personnes se retrouvent exclues.' },
        { label: 'plus personne ne peut faire de démarches', why: 'Pour beaucoup, les démarches sont plus simples.' },
        { label: 'les services publics disparaissent', why: 'Ils changent de forme, mais ne disparaissent pas.' },
      ],
      gap: [
        'Les démarches en ligne sont plus simples pour beaucoup, mais elles ',
        ' certaines personnes.',
        ['excluent'],
      ],
      choix: ['excluent', 'aident', 'amusent'],
      quote: VP_DEMARCHES,
      explain: 'La démarche en ligne simplifie pour beaucoup, et exclut certains.',
      src: VIE_COMPETENCES,
    },
  ],
  paires3: [
    ['Immédiateté', 'Presque aucune attente'],
    ['Proximité', 'Se sentir près, même de loin'],
    ['Cours en ligne', 'Apprendre à distance'],
  ],
  paires5: [
    ['Immédiateté', 'Presque aucune attente'],
    ['Proximité', 'Se sentir près, même de loin'],
    ['Cours en ligne', 'Apprendre à distance'],
    ['Messagerie', 'Écrire à quelqu’un'],
    ['Vie privée', 'Ce qu’on protège, comme sa position'],
  ],
  libres: [
    {
      q: 'Écris le nom qui commence par « i » : « Un message arrive aussitôt : c’est l’… ».',
      indice: 'Le nom commence par « i ».',
      bulles: ['Repère le mot « aussitôt » dans la phrase.', 'Trouve un nom qui parle de ce temps très court.'],
      accepted: ['immédiateté', 'immediatete', 'l’immédiateté', 'instantanéité', 'instantaneite', 'l’instantanéité'],
      traps: [
        { text: 'proximité', why: 'La proximité parle de la distance (se sentir près). Ici, on parle du temps.' },
        { text: 'attente', why: 'C’est l’inverse : on n’attend presque pas.' },
      ],
      quote: P_USAGES,
      explain: 'Le temps d’attente disparaît presque : c’est l’immédiateté.',
    },
    {
      q: 'Quel mot dit qu’on se sent près, même très loin ?',
      indice: 'Le nom commence par la lettre « p ».',
      bulles: [
        'Pense à un appel vidéo avec une personne éloignée.',
        'Trouve le nom qui veut dire « le fait d’être près ».',
      ],
      accepted: ['proximité', 'proximite', 'la proximité'],
      traps: [
        { text: 'immédiateté', why: 'L’immédiateté parle du temps (tout de suite). Ici, on parle de la distance.' },
        { text: 'distance', why: 'La distance, c’est être loin. Le mot cherché veut dire « être près ».' },
      ],
      quote: P_USAGES,
      explain: 'Se sentir près, c’est la proximité.',
    },
    {
      q: 'Écris le mot de la famille de « citoyen » : « En ligne, il y a des questions de … ».',
      indice: 'Pense à la personne qui a des droits et des devoirs.',
      bulles: [
        'Pense à une personne qui vote et respecte les lois.',
        'Trouve le nom qui parle de ses droits et devoirs.',
      ],
      accepted: ['citoyenneté', 'citoyennete', 'la citoyenneté', 'civisme'],
      traps: [
        { text: 'météo', why: 'La météo parle du temps qu’il fait.' },
        { text: 'géographie', why: 'La géographie étudie les lieux. Le mot cherché concerne la vie du citoyen.' },
      ],
      quote: P_CITOYEN,
      explain: 'Le programme dit que les usages d’Internet questionnent la citoyenneté.',
    },
    {
      q: 'Écris le mot qui manque : « Bloquer la géolocalisation aide à protéger sa vie … ».',
      indice: 'C’est la partie de ta vie que tout le monde ne doit pas voir.',
      bulles: ['Imagine une application qui demande où tu es.', 'Trouve l’adjectif contraire de « publique ».'],
      accepted: ['privée', 'privee', 'personnelle', 'intime'],
      traps: [
        { text: 'publique', why: 'La vie publique se voit par tous. On protège sa vie privée.' },
        { text: 'scolaire', why: 'La géolocalisation concerne ta position : elle touche à ta vie privée.' },
      ],
      quote: VP_PRIVE,
      explain: 'Protéger sa vie privée est une compétence numérique. Beaucoup la trouvent difficile.',
      src: VIE_COMPETENCES,
    },
  ],
  docs: [
    {
      title: 'Un appel du soir',
      lines: [
        'Une élève habite à Lille. Son grand-père habite à La Réunion.',
        'Le soir, ils se parlent en vidéo sur Internet.',
        'Ils se voient et se répondent sans attendre.',
      ],
      qs: [
        {
          q: 'Quels deux mots décrivent cet appel ?',
          indice: 'Cherche un mot sur le temps et un sur la distance.',
          bulles: [
            'Relis la dernière ligne : ils se répondent sans attendre.',
            'Cherche un mot pour le temps et un pour la distance.',
          ],
          a: 'immédiateté et proximité',
          wrong: [
            { label: 'lenteur et proximité', why: 'Ils se répondent sans attendre : ce n’est pas lent.' },
            {
              label: 'lenteur et éloignement',
              why: 'Ils se répondent sans attendre et se voient comme s’ils étaient près.',
            },
            { label: 'immédiateté et isolement', why: 'Ils se voient et se parlent : ils ne sont pas isolés.' },
          ],
          quote: P_USAGES,
          explain: 'Sans attendre : immédiateté. Se voir malgré la distance : proximité.',
        },
      ],
    },
    {
      title: 'Un jeu veut une position',
      lines: [
        'Un jeu sur tablette demande à connaître la position du joueur.',
        'La famille décide de bloquer la géolocalisation.',
      ],
      qs: [
        {
          q: 'Que protège la famille ?',
          indice: 'Demande-toi quelle information le jeu voulait connaître.',
          bulles: ['Repère ce que le jeu demande à connaître.', 'Demande-toi ce que l’on garde pour soi en refusant.'],
          a: 'sa vie privée',
          wrong: [
            { label: 'la vitesse du réseau', why: 'Il ne s’agit pas de vitesse, mais d’informations sur la famille.' },
            {
              label: 'sa connexion à la fibre optique',
              why: 'La fibre transporte les données. Ici, on cache une position.',
            },
            { label: 'son droit de suivre des cours', why: 'Le texte parle d’un jeu et d’une position, pas de cours.' },
          ],
          quote: VP_PRIVE,
          explain: 'Bloquer la géolocalisation protège des informations privées.',
          src: VIE_COMPETENCES,
        },
      ],
    },
    {
      title: 'La démarche de monsieur Martin',
      lines: [
        'Une mairie propose désormais une inscription sur Internet.',
        'La voisine de monsieur Martin la remplit en dix minutes.',
        'Monsieur Martin ne sait pas utiliser un ordinateur.',
        'Sans aide, il n’arrive pas à s’inscrire.',
      ],
      qs: [
        {
          q: 'Que montre cette situation ?',
          indice: 'Compare la voisine et monsieur Martin.',
          bulles: [
            'Compare ce qui arrive à la voisine et à monsieur Martin.',
            'Cherche la réponse qui parle des deux personnes.',
          ],
          a: 'la démarche en ligne aide certains et en exclut d’autres',
          wrong: [
            {
              label: 'la démarche en ligne est plus simple pour tout le monde',
              why: 'Monsieur Martin n’y arrive pas : elle n’est pas simple pour tous.',
            },
            {
              label: 'la mairie ne propose plus aucune inscription',
              why: 'L’inscription existe toujours, sur Internet.',
            },
            { label: 'personne n’arrive à remplir la démarche', why: 'La voisine la remplit en dix minutes.' },
          ],
          quote: VP_DEMARCHES,
          explain: 'La voisine est aidée, monsieur Martin est mis à l’écart.',
          src: VIE_COMPETENCES,
        },
      ],
    },
  ],
};

export const NOTIONS: readonly Notion[] = [reseauMondial, cables, inegalites, usages];
export const SKILLS: readonly Skill[] = NOTIONS.map((n) => notion(n));
