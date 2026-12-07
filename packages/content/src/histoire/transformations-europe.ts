import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './transformations-europe-sources.ts';

/**
 * 5e, thème 3 « Transformations de l'Europe et ouverture sur le monde aux XVIe et XVIIe siècles » (lot hi-5e-03, repassé
 * par rp-hi-5e-03). Chaque fait cite la ressource d'accompagnement Éduscol du thème ou un article de BnF Essentiels ; les
 * textes à lire du niveau 5 sont écrits pour l'exercice.
 */
export const SOURCE = 'cycle4-2020';

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de cinquième';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de cinquième.';

/** Repère daté de la remise en ordre (niveau 3), du plus ancien au plus récent. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionTransformations extends NotionGuidee {
  readonly frise: readonly Repere[];
}

/** Écritures acceptées d'un mot, avec ou sans article ou préposition. */
const avec = (articles: readonly string[], ...mots: string[]) => [
  ...mots,
  ...articles.flatMap((a) => mots.map((m) => a + m)),
];

/** Écritures acceptées d'une année. */
const an = (annee: string) => avec(['en ', 'l’an ', 'l’année '], annee);

const COLOMB = ['Christophe Colomb', 'Colomb'];
const CALIFE = avec(['le ', 'un '], 'calife', 'khalife');
const CONQUISTADORS = avec(['les ', 'des ', 'un ', 'le '], 'conquistadors', 'conquistador', 'conquistadores');

// ——— Notion 1 : les grandes découvertes et les premiers empires ———

const FRISE_DECOUVERTES: readonly Repere[] = [
  { ...P.constantinople, label: 'Prise de Constantinople', date: '1453' },
  { ...P.amerique, label: 'Découverte de l’Amérique', date: '1492' },
  { ...P.tordesillas, label: 'Traité de Tordesillas', date: '1494' },
  { ...P.gama, label: 'Vasco de Gama touche l’Inde', date: '1498' },
  { ...P.magellan, label: 'Retour d’un navire de Magellan', date: '1522' },
  { ...P.lepante, label: 'Défaite navale de Lépante', date: '1571' },
];

const decouvertes: NotionTransformations = {
  id: 'h5-grandes-decouvertes',
  title: 'Le monde au temps de Charles Quint et Soliman le Magnifique',
  memo: [
    'Aux XVe et XVIe siècles, une **première mondialisation** relie de plus en plus les continents.',
    'Les **grandes découvertes** sont d’abord portugaises et espagnoles : on cherche souvent une route vers les Indes.',
    'Face à Charles Quint, l’**empire ottoman** de Soliman le Magnifique est à son **apogée**.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'De 1503 à 1660, 300 tonnes d’or et 25 000 tonnes d’argent ont quitté l’Amérique pour l’Espagne.',
    source: P.metaux.source,
    citation: P.metaux.quote,
  },
  frise: FRISE_DECOUVERTES,
  faits: [
    {
      ...P.iberiques,
      q: 'Quels sont les deux peuples d’abord à l’origine des grandes découvertes ?',
      a: 'les Portugais et les Espagnols',
      wrong: [
        {
          label: 'les Russes et les Chinois',
          why: 'Les grandes découvertes étudiées ici partent d’Europe de l’Ouest, au bord de l’Atlantique.',
        },
        {
          label: 'les Ottomans et les Vénitiens',
          why: 'Les Ottomans contrôlent les routes terrestres : d’autres cherchent la voie de mer.',
        },
        {
          label: 'les Français et les Anglais',
          why: 'Leurs voyages d’exploration viennent après les premiers partages entre Ibériques.',
        },
      ],
      gap: ['Les grandes découvertes sont d’abord le fait des Portugais et des ', '.', ['Espagnols', 'Castillans']],
      indice: 'Pense aux deux royaumes de la péninsule ibérique.',
      etapes: [
        'Imagine la carte : cherche les deux royaumes au sud-ouest de l’Europe.',
        'Souviens-toi qu’on les appelle les Ibériques. L’un est le Portugal : cherche son voisin.',
      ],
    },
    {
      ...P.routes,
      q: 'Pourquoi les Européens cherchent-ils souvent une route par la mer vers les Indes ?',
      a: 'les Ottomans contrôlent les routes terrestres',
      wrong: [
        {
          label: 'l’Amérique est déjà conquise',
          why: 'Quand on cherche ces routes, les Européens ne connaissent pas encore l’Amérique.',
        },
        {
          label: 'le pape interdit de voyager à pied',
          why: 'La raison donnée ne vient pas du pape, mais d’un empire qui tient les routes.',
        },
        {
          label: 'les Indes n’ont aucune route terrestre',
          why: 'Des routes terrestres existent, mais un empire les contrôle.',
        },
      ],
      gap: ['Les routes terrestres vers les Indes sont contrôlées par l’empire ', '.', ['ottoman', 'turc']],
      indice: 'Pense à la puissance installée entre l’Europe et l’Asie.',
      etapes: [
        'Place-toi sur la carte : entre l’Europe et les Indes, cherche qui domine.',
        'Retiens qu’un grand empire, dont la capitale est Istanbul, tient ces routes.',
      ],
    },
    {
      ...P.henri,
      q: 'Quelle côte est explorée sous l’impulsion du prince Henri le Navigateur ?',
      a: 'la côte ouest de l’Afrique',
      wrong: [
        { label: 'la côte nord de l’Amérique', why: 'Henri meurt en 1460, avant que Colomb atteigne l’Amérique.' },
        {
          label: 'la côte sud de l’Australie',
          why: 'Les navires portugais d’Henri longent un continent bien plus proche.',
        },
        { label: 'la côte ouest de l’Inde', why: 'Les Portugais touchent l’Inde en 1498, bien après la mort d’Henri.' },
      ],
      gap: ['Henri le Navigateur fait explorer la côte ouest de l’', '.', ['Afrique']],
      indice: 'Pense au continent situé juste au sud du Portugal.',
      etapes: [
        'Imagine la carte : au sud du Portugal, cherche le grand continent.',
        'Retiens que les navires longent ce continent, du côté de l’océan Atlantique.',
      ],
    },
    {
      ...P.colomb,
      q: 'Quels souverains soutiennent le projet de Christophe Colomb ?',
      a: 'Isabelle de Castille et Ferdinand d’Aragon',
      wrong: [
        {
          label: 'Soliman le Magnifique et Sélim Ier',
          why: 'Ce sont des souverains ottomans : Colomb part d’Espagne.',
        },
        { label: 'François Ier et Henri IV', why: 'Ce sont des rois de France, plus tardifs.' },
        {
          label: 'Henri le Navigateur et Charles Quint',
          why: 'Henri meurt en 1460 et Charles Quint n’est pas né en 1492.',
        },
      ],
      gap: ['Le navigateur soutenu par Isabelle de Castille et Ferdinand d’Aragon est Christophe ', '.', ['Colomb']],
      indice: 'Pense aux royaumes d’où partent ses navires.',
      etapes: [
        'Cherche d’abord le pays de départ du voyage de 1492 : l’Espagne.',
        'Associe ce voyage au couple qui règne sur la Castille et l’Aragon.',
      ],
    },
    {
      ...P.gama,
      q: 'Quel navigateur portugais touche la côte de l’Inde en 1498 ?',
      a: 'Vasco de Gama',
      wrong: [
        { label: 'Christophe Colomb', why: 'En 1492, Colomb atteint l’Amérique en cherchant les Indes par l’ouest.' },
        { label: 'Magellan', why: 'L’expédition de Magellan est plus tardive : un de ses navires rentre en 1522.' },
        { label: 'Henri le Navigateur', why: 'Henri est un prince, mort en 1460.' },
      ],
      gap: ['En 1498, la flotte de Vasco de ', ' touche la côte indienne.', ['Gama']],
      indice: 'Il passe par le sud de l’Afrique.',
      etapes: [
        'Repère la date : 1498 vient six ans après le voyage de Colomb.',
        'Cherche le Portugais qui poursuit la route le long de l’Afrique.',
      ],
    },
    {
      ...P.tordesillas,
      q: 'Que fait le traité de Tordesillas, en 1494 ?',
      a: 'il partage les terres entre l’Espagne et le Portugal',
      wrong: [
        { label: 'il donne l’Amérique aux Ottomans', why: 'L’empire ottoman ne participe pas à ce partage.' },
        { label: 'il met fin aux guerres de religion', why: 'Ces guerres ont lieu en France, de 1562 à 1598.' },
        {
          label: 'il partage les terres entre la France et l’Angleterre',
          why: 'Le partage de 1494 concerne les deux puissances ibériques.',
        },
      ],
      gap: ['En 1494, les terres découvertes sont partagées par le traité de ', '.', ['Tordesillas']],
      indice: 'Pense aux deux premiers pays explorateurs.',
      etapes: [
        'Rappelle-toi qui explore en premier : les deux royaumes ibériques.',
        'Retiens qu’en 1494, ils signent un accord sur les terres à découvrir.',
      ],
    },
    {
      ...P.magellan,
      q: 'En quelle année le retour d’un navire de Magellan achève-t-il les grandes découvertes ?',
      a: '1522',
      wrong: [
        { label: '1453', why: '1453 est l’année de la prise de Constantinople.' },
        { label: '1598', why: '1598 est l’année de l’édit de Nantes.' },
        { label: '1492', why: '1492 est l’année de la découverte de l’Amérique.' },
      ],
      gap: ['Un navire de l’expédition de Magellan rentre en Europe en ', '.', ['1522']],
      indice: 'La date vient après 1498.',
      etapes: [
        'Place d’abord 1492 et 1498 sur ta frise.',
        'Cherche une date du XVIe siècle, une trentaine d’années après Colomb.',
      ],
    },
    {
      ...P.traite,
      q: 'Quel commerce d’êtres humains vers l’Amérique commence dès la conquête ?',
      a: 'la traite des esclaves noirs',
      wrong: [
        { label: 'la vente des indulgences', why: 'Les indulgences concernent la religion, pas la conquête.' },
        { label: 'le commerce des épices', why: 'Les épices sont des produits, pas des personnes.' },
        {
          label: 'l’échange d’ambassadeurs',
          why: 'Un ambassadeur représente un souverain : ce n’est pas un commerce.',
        },
      ],
      gap: [
        'Dès la conquête commence la ',
        ' des esclaves noirs vers l’Amérique.',
        ['traite', 'déportation', 'deportation'],
      ],
      indice: 'Le mot désigne un commerce d’êtres humains réduits en esclavage.',
      etapes: [
        'Pense aux personnes réduites en esclavage et transportées de force.',
        'Retiens le mot d’histoire qui nomme ce commerce d’êtres humains.',
      ],
    },
    {
      ...P.soliman,
      q: 'Sous quel souverain l’empire ottoman est-il à son apogée ?',
      a: 'Soliman le Magnifique',
      wrong: [
        { label: 'Charles Quint', why: 'Charles Quint dirige le Saint-Empire et l’Espagne, pas l’empire ottoman.' },
        { label: 'Louis XIV', why: 'Louis XIV est un roi de France du XVIIe siècle.' },
        { label: 'Sélim Ier', why: 'Sélim Ier est le prédécesseur du souverain cherché.' },
      ],
      gap: ['L’empire ottoman est à son apogée sous ', ' le Magnifique.', ['Soliman', 'Suleyman']],
      indice: 'C’est le grand adversaire de Charles Quint.',
      etapes: [
        'Cherche le souverain musulman face à Charles Quint.',
        'Souviens-toi de son surnom : « le Magnifique ».',
      ],
    },
  ],
  paires3: [
    ['Christophe Colomb', 'l’Amérique, 1492'],
    ['Vasco de Gama', 'l’Inde, 1498'],
    ['Soliman le Magnifique', 'l’empire ottoman'],
  ],
  paires5: [
    ['Henri le Navigateur', 'l’Afrique de l’Ouest'],
    ['Tordesillas', 'un partage des terres'],
    ['Lépante', 'une défaite navale ottomane'],
    ['Les conquistadors', 'la conquête de l’Amérique'],
    ['Charles Quint', 'le Saint-Empire'],
  ],
  ordre: {
    reperes: FRISE_DECOUVERTES.map((r) => r.label),
    reponse: '1453, 1492, 1494, 1498, 1522, puis 1571',
    indice: 'Commence par la prise d’une grande ville, avant les grands voyages.',
    etapes: [
      'Place d’abord Constantinople en 1453, puis l’Amérique en 1492.',
      'Continue avec 1494 et 1498. Termine par 1522, puis 1571.',
    ],
  },
  libres: [
    {
      ...P.colomb,
      q: 'Écris le nom du navigateur soutenu par Isabelle de Castille et Ferdinand d’Aragon.',
      accepted: COLOMB,
      traps: [
        { text: 'Vasco de Gama', why: 'Vasco de Gama est portugais et passe par l’Afrique.' },
        { text: 'Magellan', why: 'L’expédition de Magellan est plus tardive.' },
      ],
      indice: 'Il cherche les Indes en partant vers l’ouest.',
      etapes: ['Pense au voyage parti d’Espagne en 1492.', 'Cherche l’homme qui atteint alors l’Amérique.'],
    },
    {
      ...P.tordesillas,
      q: 'Écris l’année du traité qui partage les terres entre l’Espagne et le Portugal.',
      accepted: an('1494'),
      traps: [
        { text: '1492', why: '1492 est l’année où l’Amérique est découverte : le traité vient après.' },
        { text: '1522', why: '1522 est l’année du retour d’un navire de Magellan.' },
      ],
      indice: 'Le traité suit de près le voyage de Colomb.',
      etapes: ['Rappelle-toi l’année du voyage de Colomb : 1492.', 'Ajoute deux ans pour trouver la date du partage.'],
    },
    {
      ...P.calife,
      q: 'Écris le titre porté par Soliman, qui en fait le successeur de Muhammad.',
      accepted: CALIFE,
      traps: [
        { text: 'empereur', why: 'Le titre cherché désigne le successeur de Muhammad.' },
        { text: 'pape', why: 'Le pape est le chef de l’Église catholique.' },
        { text: 'sultan', why: 'Sultan désigne le souverain. Le titre cherché veut dire « successeur ».' },
      ],
      indice: 'Le titre fait aussi de lui le « commandeur des croyants ».',
      etapes: [
        'Pense au titre religieux du souverain, en plus de son pouvoir politique.',
        'Cherche le mot qui signifie « successeur » dans le monde musulman.',
      ],
    },
    {
      ...P.conquistadors,
      q: 'Écris le nom espagnol des conquérants de l’Amérique attirés par l’or.',
      accepted: CONQUISTADORS,
      traps: [
        { text: 'croisés', why: 'Les croisés sont les combattants des croisades, au Moyen Âge.' },
        { text: 'navigateurs', why: 'Un navigateur explore la mer. Le mot cherché désigne un conquérant.' },
      ],
      indice: 'Le mot espagnol ressemble au verbe français « conquérir ».',
      etapes: [
        'Pense aux soldats espagnols qui s’emparent des terres.',
        'Écris le mot espagnol qui veut dire « conquérants ».',
      ],
    },
    {
      ...P.lepante,
      q: 'Écris le nom de la défaite navale ottomane de 1571.',
      accepted: avec(
        ['à ', 'de ', 'bataille de ', 'la bataille de ', 'défaite de ', 'la défaite de '],
        'Lépante',
        'Lepante',
      ),
      traps: [
        { text: 'Marignan', why: 'Marignan est une victoire de François Ier, en 1515.' },
        { text: 'Pavie', why: 'Pavie est une défaite de François Ier, en 1525.' },
      ],
      indice: 'Elle marque souvent le début d’un lent déclin ottoman.',
      etapes: [
        'Cherche une bataille livrée sur la mer, et non sur terre.',
        'Souviens-toi du repère de 1571 face aux Ottomans.',
      ],
    },
  ],
  docs: [
    {
      title: 'Récit d’un marchand',
      lines: [
        'Les épices des Indes coûtent cher dans mon port.',
        'Par la terre, un puissant empire garde le passage.',
        'Notre roi arme des navires pour longer l’Afrique.',
        'On dit qu’un capitaine a touché l’Inde l’an passé.',
      ],
      qs: [
        {
          ...P.routes,
          q: 'Écris le nom de l’empire qui garde le passage (ligne 2).',
          accepted: [
            ...avec(['l’empire ', 'empire ', 'les '], 'ottoman', 'Ottomans', 'turc', 'Turcs'),
            'l’empire des Ottomans',
            'l’empire des Turcs',
          ],
          traps: [
            { text: 'Saint-Empire', why: 'Le Saint-Empire est dirigé par Charles Quint, en Europe.' },
            { text: 'empire romain', why: 'L’empire romain appartient à l’Antiquité.' },
          ],
          indice: 'Pense à la capitale Istanbul.',
          etapes: [
            'Relis la ligne 2 : un empire contrôle les routes terrestres.',
            'Cherche l’empire installé entre l’Europe et les Indes.',
          ],
        },
        {
          ...P.gama,
          q: 'Écris le nom du capitaine dont parle la ligne 4.',
          accepted: ['Vasco de Gama', 'Gama', 'de Gama', 'Vasco da Gama', 'da Gama'],
          traps: [
            { text: 'Christophe Colomb', why: 'Colomb part vers l’ouest et atteint l’Amérique.' },
            { text: 'Magellan', why: 'L’expédition de Magellan est plus tardive.' },
          ],
          indice: 'Il atteint son but en 1498.',
          etapes: [
            'Relis les lignes 3 et 4 : la route longe l’Afrique.',
            'Cherche le Portugais qui arrive en Inde par cette route.',
          ],
        },
        {
          ...P.henri,
          q: 'Écris le nom du prince portugais qui a lancé l’exploration de la côte citée ligne 3.',
          accepted: [
            'Henri le Navigateur',
            'Henri',
            'le prince Henri',
            'prince Henri',
            'le prince Henri le Navigateur',
          ],
          traps: [
            { text: 'Ferdinand d’Aragon', why: 'Ferdinand soutient Colomb, depuis l’Espagne.' },
            { text: 'Charles Quint', why: 'Charles Quint n’est pas un prince portugais.' },
          ],
          indice: 'Son surnom évoque la mer.',
          etapes: [
            'Relis la ligne 3 : il s’agit de la côte africaine.',
            'Rappelle-toi le prince mort en 1460, avant ces grands voyages.',
          ],
        },
      ],
    },
    {
      title: 'Une lettre à la cour',
      lines: [
        'En 1519, notre maître succède à son grand-père.',
        'Il dirige désormais le Saint-Empire.',
        'Face à lui, le souverain d’Istanbul mène son empire à son apogée.',
        'Ce souverain se dit successeur de Muhammad.',
      ],
      qs: [
        {
          ...P.saintEmpire,
          q: 'Écris le nom du souverain appelé « notre maître ».',
          accepted: ['Charles Quint', 'Charles V', 'Charles-Quint'],
          traps: [
            { text: 'Soliman', why: 'Soliman est le souverain d’Istanbul, à la ligne 3.' },
            { text: 'François Ier', why: 'François Ier est roi de France, pas à la tête du Saint-Empire.' },
          ],
          indice: 'C’est le souverain le plus puissant de la chrétienté.',
          etapes: [
            'Relis les lignes 1 et 2 : note la date et le titre.',
            'Cherche qui prend la tête du Saint-Empire en 1519.',
          ],
        },
        {
          ...P.soliman,
          q: 'Écris le nom du souverain d’Istanbul (ligne 3).',
          accepted: ['Soliman', 'Soliman le Magnifique', 'Suleyman', 'Soliman Ier'],
          traps: [
            { text: 'Sélim', why: 'Sélim Ier précède le sultan cherché.' },
            { text: 'Charles Quint', why: 'Charles Quint est « notre maître », aux lignes 1 et 2.' },
          ],
          indice: 'Son surnom est « le Magnifique ».',
          etapes: [
            'Relis la ligne 3 et repère la capitale : Istanbul.',
            'Cherche le souverain qui porte l’empire ottoman à son apogée.',
          ],
        },
        {
          ...P.calife,
          q: 'Écris le titre que résume la ligne 4.',
          accepted: CALIFE,
          traps: [
            { text: 'empereur', why: 'La ligne 4 décrit un titre religieux : successeur de Muhammad.' },
            { text: 'pape', why: 'Le pape est le chef de l’Église catholique.' },
          ],
          indice: 'Ce titre est religieux.',
          etapes: ['Relis la ligne 4 : repère le mot « successeur ».', 'Cherche le titre du successeur de Muhammad.'],
        },
      ],
    },
  ],
};

// ——— Notion 2 : Humanisme, réformes et conflits religieux ———

const FRISE_HUMANISME: readonly Repere[] = [
  { ...P.bible, label: 'Gutenberg imprime une Bible', date: 'milieu du XVe siècle' },
  { ...P.theses, label: 'Luther publie ses thèses', date: '1517' },
  { ...P.trente, label: 'Ouverture du concile de Trente', date: '1545' },
  { ...P.guerres, label: 'Début des guerres de religion', date: '1562' },
  { ...P.repereNantes, label: 'Édit de Nantes', date: '1598' },
];

const humanisme: NotionTransformations = {
  id: 'h5-humanisme-reformes',
  title: 'Humanisme, réformes et conflits religieux',
  memo: [
    'L’**humanisme**, né en Italie, veut faire renaître l’**Antiquité** grâce aux textes anciens.',
    'Avec Luther, la **Réforme** brise l’unité religieuse : de nouvelles Églises apparaissent.',
    'En France, les **guerres de religion** durent de 1562 à 1598, jusqu’à l’**édit** de Nantes.',
  ],
  sens: {
    type: 'histoire',
    text: 'Le tout premier livre imprimé par Gutenberg est une très grande Bible, au milieu du XVe siècle.',
    source: P.bible.source,
    citation: P.bible.quote,
  },
  frise: FRISE_HUMANISME,
  faits: [
    {
      ...P.humanisme,
      q: 'Que veulent avant tout les humanistes ?',
      a: 'faire renaître l’Antiquité en étudiant ses textes',
      wrong: [
        {
          label: 'conquérir des terres au-delà des mers',
          why: 'Cela concerne les grandes découvertes, pas l’humanisme.',
        },
        {
          label: 'rendre leur pouvoir aux seigneurs',
          why: 'Les seigneurs relèvent de la société féodale, pas de ce mouvement de savants.',
        },
        {
          label: 'cesser de lire les auteurs anciens',
          why: 'C’est l’inverse : les humanistes recherchent et lisent ces auteurs.',
        },
      ],
      gap: ['Les humanistes veulent un renouveau de l’', ', en étudiant ses textes.', ['Antiquité', 'Antiquite']],
      indice: 'Pense à la période des Grecs et des Romains.',
      etapes: [
        'Cherche ce que les savants admirent : des textes très anciens.',
        'Pense à la période des Grecs et des Romains, qu’ils veulent retrouver.',
      ],
    },
    {
      ...P.italie,
      q: 'Dans quel pays l’humanisme naît-il, au XIVe siècle ?',
      a: 'en Italie',
      wrong: [
        { label: 'en Angleterre', why: 'L’humanisme gagne toute l’Europe, mais il naît plus au sud.' },
        { label: 'dans l’empire ottoman', why: 'L’humanisme naît chez des savants européens.' },
        { label: 'en France', why: 'La France reçoit ce mouvement, né dans un pays voisin.' },
      ],
      gap: ['L’humanisme est né chez les savants d’', ', au XIVe siècle.', ['Italie']],
      indice: 'Les ruines de Rome s’y trouvent.',
      etapes: [
        'Cherche le pays où l’on voit encore beaucoup de ruines romaines.',
        'Retiens que le mouvement part de ses savants, puis gagne l’Europe.',
      ],
    },
    {
      ...P.bible,
      q: 'Quel est le premier livre imprimé par Gutenberg ?',
      a: 'une Bible',
      wrong: [
        { label: 'un atlas des nouveaux mondes', why: 'Le premier livre de Gutenberg n’est pas un livre de cartes.' },
        {
          label: 'les 95 thèses de Luther',
          why: 'Les 95 thèses datent de 1517, bien après les débuts de l’imprimerie.',
        },
        { label: 'un roman de chevalerie', why: 'Le premier livre imprimé par Gutenberg est un livre religieux.' },
      ],
      gap: ['Le premier livre qu’imprime Gutenberg est une très grande ', '.', ['Bible']],
      indice: 'C’est le livre sacré des chrétiens.',
      etapes: [
        'Pense au livre le plus important pour les chrétiens de l’époque.',
        'Retiens que Gutenberg commence par ce très grand livre religieux.',
      ],
    },
    {
      ...P.diffusion,
      q: 'Quel effet l’imprimerie a-t-elle sur les idées nouvelles ?',
      a: 'elle les diffuse',
      wrong: [
        { label: 'elle les fait disparaître', why: 'L’imprimerie aide au contraire à les faire circuler.' },
        { label: 'elle les réserve aux seuls rois', why: 'Les nombreux exemplaires touchent bien plus de lecteurs.' },
        {
          label: 'elle oblige à les copier à la main',
          why: 'La copie à la main existait avant : l’imprimerie la remplace.',
        },
      ],
      gap: [
        'En multipliant les livres, l’imprimerie assure la ',
        ' des idées nouvelles.',
        ['diffusion', 'circulation', 'propagation'],
      ],
      indice: 'Un même texte arrive entre beaucoup de mains.',
      etapes: [
        'Imagine un même texte reproduit à de très nombreux exemplaires.',
        'Cherche le nom qui dit qu’une idée se répand.',
      ],
    },
    {
      ...P.theses,
      q: 'En quelle année Luther publie-t-il ses 95 thèses ?',
      a: '1517',
      wrong: [
        { label: '1453', why: '1453 est l’année de la prise de Constantinople.' },
        { label: '1598', why: '1598 est l’année de l’édit de Nantes.' },
        { label: '1562', why: 'En 1562 commencent les guerres de religion en France.' },
      ],
      gap: ['Luther publie ses 95 thèses en ', '.', ['1517']],
      indice: 'C’est avant le concile de Trente.',
      etapes: [
        'Place d’abord les guerres de religion : elles commencent en 1562.',
        'Cherche une date plus ancienne, au début du XVIe siècle.',
      ],
    },
    {
      ...P.indulgences,
      q: 'Quelle pratique de l’Église Luther condamne-t-il ?',
      a: 'la vente d’indulgences',
      wrong: [
        { label: 'l’impression de la Bible', why: 'Luther ne condamne pas le fait d’imprimer la Bible.' },
        { label: 'l’exploration de l’Afrique', why: 'Ce n’est pas une pratique de l’Église.' },
        {
          label: 'la réunion d’un concile',
          why: 'Le concile de Trente vient plus tard : ce n’est pas ce que vise Luther.',
        },
      ],
      gap: ['Luther condamne la vente des ', ', des pardons que l’on pouvait payer.', ['indulgences', 'indulgence']],
      indice: 'Il s’agit d’un pardon que l’on pouvait payer.',
      etapes: [
        'Pense à ce que certains fidèles pouvaient acheter à l’Église.',
        'Retiens le nom de ce pardon des peines, que Luther rejette.',
      ],
    },
    {
      ...P.erasme,
      q: 'Que souhaite Érasme pour l’Église ?',
      a: 'la réformer sans rupture',
      wrong: [
        { label: 'la laisser telle qu’elle est', why: 'Érasme souhaite bien des changements.' },
        { label: 'fonder une Église à Genève', why: 'C’est à Genève qu’agit Calvin.' },
        { label: 'la combattre par les armes', why: 'Érasme est un savant humaniste, pas un chef de guerre.' },
      ],
      gap: [
        'Érasme voudrait une réforme de l’Église sans ',
        '.',
        ['rupture', 'schisme', 'division', 'séparation', 'separation', 'scission'],
      ],
      indice: 'Il veut que les chrétiens restent unis.',
      etapes: [
        'Rappelle-toi qu’Érasme veut corriger l’Église.',
        'Distingue-le de Luther : il refuse de casser son unité.',
      ],
    },
    {
      ...P.trente,
      q: 'Quel concile réforme l’Église catholique de 1545 à 1563 ?',
      a: 'le concile de Trente',
      wrong: [
        { label: 'le concile de Nicée', why: 'Nicée est le nom d’un concile bien plus ancien.' },
        { label: 'le concile de Genève', why: 'Genève est la ville du réformateur Calvin.' },
        { label: 'le concile de Latran', why: 'Le concile de 1545-1563 porte un autre nom.' },
      ],
      gap: ['De 1545 à 1563, l’Église catholique se réforme au concile de ', '.', ['Trente']],
      indice: 'Il porte le nom d’une ville.',
      etapes: [
        'Pense à la réponse catholique à la Réforme.',
        'Retiens le nom de la ville où se réunissent les évêques.',
      ],
    },
    {
      ...P.unite,
      q: 'Qu’arrive-t-il à l’unité religieuse de l’Europe avec la Réforme ?',
      a: 'elle est rompue',
      wrong: [
        {
          label: 'elle est renforcée autour du pape',
          why: 'De nouvelles Églises naissent, hors de l’autorité du pape.',
        },
        { label: 'toute religion disparaît', why: 'Les croyances continuent : plusieurs Églises coexistent.' },
        { label: 'elle ne change pas', why: 'L’apparition de nouvelles Églises change profondément la situation.' },
      ],
      gap: [
        'De nouvelles Églises naissent : l’unité religieuse de l’Europe est ',
        '.',
        [
          'rompue',
          'brisée',
          'brisee',
          'cassée',
          'cassee',
          'perdue',
          'détruite',
          'detruite',
          'finie',
          'terminée',
          'terminee',
        ],
      ],
      indice: 'Les chrétiens ne forment plus un seul ensemble.',
      etapes: [
        'Compte les Églises : il y en a désormais plusieurs en Occident.',
        'Cherche l’adjectif qui dit que l’unité s’est cassée.',
      ],
    },
  ],
  paires3: [
    ['Luther', 'les 95 thèses'],
    ['Gutenberg', 'une Bible imprimée'],
    ['Érasme', 'réformer sans rupture'],
  ],
  paires5: [
    ['L’humanisme', 'le renouveau de l’Antiquité'],
    ['Calvin', 'un réformateur à Genève'],
    ['Le concile de Trente', 'la réforme catholique'],
    ['L’Église anglicane', 'une des nouvelles Églises'],
    ['L’édit de Nantes', 'un texte royal de 1598'],
  ],
  ordre: {
    reperes: FRISE_HUMANISME.map((r) => r.label),
    reponse: 'Gutenberg (milieu du XVe siècle), 1517, 1545, 1562, puis 1598',
    indice: 'L’imprimerie existe avant que Luther publie ses idées.',
    etapes: [
      'Place d’abord la Bible de Gutenberg, au XVe siècle, puis Luther.',
      'Continue avec le concile, les guerres de religion et enfin l’édit.',
    ],
  },
  libres: [
    {
      ...P.theses,
      q: 'Écris le nom du réformateur qui publie 95 thèses en 1517.',
      accepted: ['Luther', 'Martin Luther'],
      traps: [
        { text: 'Calvin', why: 'Calvin agit à Genève, après les débuts de Luther.' },
        { text: 'Érasme', why: 'Érasme veut une réforme sans rupture.' },
      ],
      indice: 'Il condamne la vente d’un pardon.',
      etapes: ['Repère la date : 1517 ouvre la Réforme.', 'Cherche l’homme qui lance alors la critique de l’Église.'],
    },
    {
      ...P.repereNantes,
      q: 'Écris l’année de l’édit de Nantes.',
      accepted: an('1598'),
      traps: [
        { text: '1517', why: '1517 est l’année des 95 thèses.' },
        { text: '1685', why: '1685 est l’année de la révocation de cet édit.' },
      ],
      indice: 'L’édit termine une longue période de guerres en France.',
      etapes: [
        'Rappelle-toi que les guerres de religion commencent en 1562.',
        'Cherche l’année où le pouvoir royal ramène la paix.',
      ],
    },
    {
      ...P.calvin,
      q: 'Écris le nom du réformateur installé à Genève.',
      accepted: ['Calvin', 'Jean Calvin'],
      traps: [
        { text: 'Luther', why: 'Luther est l’auteur des 95 thèses.' },
        { text: 'Érasme', why: 'Érasme refuse la rupture avec l’Église.' },
      ],
      indice: 'Son prénom est Jean.',
      etapes: ['Pense aux grands noms de la Réforme.', 'Cherche celui qui est lié à la ville de Genève.'],
    },
    {
      ...P.humanisme,
      q: 'Écris le nom du mouvement de savants qui veut faire renaître l’Antiquité.',
      accepted: avec(['l’', 'un '], 'humanisme'),
      traps: [
        { text: 'Réforme', why: 'La Réforme est un mouvement religieux.' },
        { text: 'imprimerie', why: 'L’imprimerie est une technique, pas un mouvement de savants.' },
      ],
      indice: 'Il place l’homme au centre.',
      etapes: ['Pense aux savants qui recherchent des manuscrits.', 'Cherche le mot formé sur « humain ».'],
    },
    {
      ...P.bible,
      q: 'Écris le nom de celui qui imprime une grande Bible au milieu du XVe siècle.',
      accepted: ['Gutenberg', 'Johannes Gutenberg', 'Johann Gutenberg'],
      traps: [
        { text: 'Luther', why: 'Luther est le réformateur des 95 thèses.' },
        { text: 'Calvin', why: 'Calvin est un réformateur à Genève.' },
      ],
      indice: 'Il utilise de petites lettres en plomb.',
      etapes: [
        'Pense à la technique qui reproduit les livres en grand nombre.',
        'Cherche le nom de son inventeur en Europe.',
      ],
    },
  ],
  docs: [
    {
      title: 'Journal d’un étudiant',
      lines: [
        'Mon maître cherche de vieux manuscrits latins et grecs.',
        'Il compare les copies pour retrouver le texte d’origine.',
        'Un atelier voisin en tire des centaines d’exemplaires.',
        'Il admire un savant qui veut réformer l’Église sans la diviser.',
      ],
      qs: [
        {
          ...P.manuscrits,
          q: 'Écris le nom du mouvement de savants auquel appartient ce maître.',
          accepted: avec(['l’', 'un '], 'humanisme'),
          traps: [
            { text: 'Réforme', why: 'La Réforme est religieuse : les lignes 1 et 2 décrivent un travail de savant.' },
            { text: 'Renaissance', why: 'La Renaissance nomme l’époque des arts : cherche le mouvement des savants.' },
          ],
          indice: 'Pense aux savants qui étudient les textes anciens.',
          etapes: [
            'Relis les lignes 1 et 2 : repère le travail sur les textes.',
            'Cherche le nom du mouvement qui fait revivre l’Antiquité.',
          ],
        },
        {
          ...P.caracteres,
          q: 'Écris le nom de la technique utilisée par l’atelier (ligne 3).',
          accepted: avec(
            ['l’', 'une ', 'la '],
            'imprimerie',
            'impression',
            'typographie',
            'imprimerie à caractères mobiles',
          ),
          traps: [
            { text: 'enluminure', why: 'L’enluminure décore un manuscrit fait à la main.' },
            { text: 'copie à la main', why: 'Des centaines d’exemplaires demandent une technique mécanique.' },
          ],
          indice: 'Elle emploie des caractères mobiles en plomb.',
          etapes: [
            'Relis la ligne 3 : note le grand nombre d’exemplaires.',
            'Cherche la technique mise au point par Gutenberg.',
          ],
        },
        {
          ...P.erasme,
          q: 'Écris le nom d’un savant qui correspond à la ligne 4.',
          accepted: ['Érasme', 'Erasme'],
          traps: [
            { text: 'Luther', why: 'Avec Luther, la critique aboutit à une rupture.' },
            { text: 'Calvin', why: 'Calvin participe à la création de nouvelles Églises.' },
          ],
          indice: 'Cet humaniste refuse la rupture.',
          etapes: ['Relis la ligne 4 : réformer, mais sans diviser.', 'Cherche l’humaniste qui défend cette position.'],
        },
      ],
    },
    {
      title: 'Témoignage d’une famille',
      lines: [
        'Mon grand-père a lu les thèses de 1517.',
        'Il a rejoint une des nouvelles Églises.',
        'Des évêques catholiques se sont alors réunis pour réformer leur Église.',
        'Mon père a connu des années de combats entre Français.',
        'Un texte du roi a enfin rétabli la paix.',
      ],
      qs: [
        {
          ...P.trente,
          q: 'Écris le nom de la ville du concile évoqué à la ligne 3.',
          accepted: ['Trente', 'concile de Trente', 'le concile de Trente', 'à Trente', 'de Trente'],
          traps: [
            { text: 'Rome', why: 'Rome est la ville du pape, mais le concile porte un autre nom.' },
            { text: 'Genève', why: 'Genève est la ville de Calvin.' },
          ],
          indice: 'Ce concile dure de 1545 à 1563.',
          etapes: [
            'Relis la ligne 3 : des évêques réunis forment un concile.',
            'Cherche le nom du concile qui répond à la Réforme.',
          ],
        },
        {
          ...P.guerres,
          q: 'Écris le nom donné aux combats de la ligne 4.',
          accepted: avec(['les ', 'des '], 'guerres de religion', 'guerre de religion', 'guerres religieuses'),
          traps: [
            { text: 'Fronde', why: 'La Fronde est une révolte du XVIIe siècle contre le pouvoir royal.' },
            { text: 'croisades', why: 'Les croisades appartiennent au Moyen Âge.' },
          ],
          indice: 'Les camps n’ont pas les mêmes croyances.',
          etapes: [
            'Relis les lignes 2 et 4 : repère les Églises et les combats.',
            'Nomme ces guerres d’après ce qui oppose les deux camps.',
          ],
        },
        {
          ...P.nantes,
          q: 'Écris le nom du texte royal de la ligne 5.',
          accepted: avec(['l’', 'un '], 'édit de Nantes', 'Édit de Nantes', 'edit de Nantes'),
          traps: [
            { text: 'ordonnance de Villers-Cotterêts', why: 'Elle date de 1539 et concerne la langue française.' },
            { text: 'traité de Tordesillas', why: 'Il partage des terres lointaines entre deux royaumes.' },
          ],
          indice: 'Il date de 1598.',
          etapes: [
            'Relis les lignes 4 et 5 : la paix suit les combats.',
            'Cherche la décision royale qui porte le nom d’une ville.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 3 : du Prince de la Renaissance au roi absolu ———

const FRISE_ROI: readonly Repere[] = [
  { ...P.sacre, label: 'Serment de François Ier à Reims', date: '1515' },
  { ...P.villers, label: 'Ordonnance de Villers-Cotterêts', date: '1539' },
  { ...P.repereNantes, label: 'Édit de Nantes', date: '1598' },
  { ...P.fronde, label: 'La Fronde', date: '1648-1653' },
  { ...P.revocation, label: 'Révocation de l’édit de Nantes', date: '1685' },
];

const roi: NotionTransformations = {
  id: 'h5-prince-roi-absolu',
  title: 'Du Prince de la Renaissance au roi absolu (François Ier, Henri IV, Louis XIV)',
  memo: [
    'François Ier est un **Prince de la Renaissance** : il fait la guerre et protège les arts.',
    'Après les guerres de religion, le **pouvoir royal** veut mettre la **noblesse** sous **tutelle**.',
    'Compare chez Louis XIV l’idée d’un **pouvoir absolu** et la réalité, avec ses crises.',
  ],
  sens: {
    type: 'histoire',
    text: 'En 1539, François Ier a rendu le français obligatoire pour certains textes de droit.',
    source: P.villers.source,
    citation: P.villers.quote,
  },
  frise: FRISE_ROI,
  faits: [
    {
      ...P.marignan,
      q: 'Quelle défaite de 1525 vaut à François Ier d’être prisonnier en Espagne ?',
      a: 'la défaite de Pavie',
      wrong: [
        { label: 'la défaite de Lépante', why: 'Lépante (1571) est une défaite navale des Ottomans.' },
        { label: 'la bataille de Marignan', why: 'Marignan (1515) est une victoire du roi.' },
        { label: 'le siège de Vienne', why: 'Le siège de Vienne (1529) est un échec ottoman.' },
      ],
      gap: ['En 1525, après la défaite de ', ', François Ier est prisonnier en Espagne.', ['Pavie']],
      indice: 'Elle vient dix ans après une grande victoire.',
      etapes: [
        'Distingue la victoire de 1515 et la défaite de 1525.',
        'Retiens le nom de la bataille perdue par le roi.',
      ],
    },
    {
      ...P.villers,
      q: 'Qu’impose l’ordonnance de Villers-Cotterêts en 1539 ?',
      a: 'le français dans certains textes de droit',
      wrong: [
        { label: 'le latin dans tous les livres', why: 'L’ordonnance favorise le français, pas le latin.' },
        { label: 'la liberté de culte des protestants', why: 'C’est le sujet de l’édit de Nantes, en 1598.' },
        { label: 'un nouvel impôt sur les nobles', why: 'Cette ordonnance concerne la langue des textes.' },
      ],
      gap: [
        'En 1539, certains textes juridiques doivent être écrits en ',
        '.',
        ['français', 'francais', 'langue française', 'langue francaise'],
      ],
      indice: 'C’est la langue que tu parles en classe.',
      etapes: [
        'Cherche de quoi parle cette ordonnance : de la langue des textes.',
        'Retiens que le roi choisit la langue du royaume contre le latin.',
      ],
    },
    {
      ...P.vinci,
      q: 'Quel artiste et savant passe ses dernières années auprès de François Ier ?',
      a: 'Léonard de Vinci',
      wrong: [
        { label: 'Christophe Colomb', why: 'Colomb est un navigateur.' },
        { label: 'Johannes Gutenberg', why: 'Gutenberg est lié à l’imprimerie.' },
        { label: 'Martin Luther', why: 'Luther est un réformateur religieux.' },
      ],
      gap: ['François Ier accueille l’artiste Léonard de ', '.', ['Vinci']],
      indice: 'Il finit sa vie en France.',
      etapes: ['Pense à un artiste italien accueilli en France.', 'Cherche celui qui est à la fois artiste et savant.'],
    },
    {
      ...P.alliance,
      q: 'Avec qui François Ier s’allie-t-il contre son rival Charles Quint ?',
      a: 'Soliman le Magnifique',
      wrong: [
        { label: 'Louis XIV', why: 'Louis XIV règne au siècle suivant.' },
        { label: 'Ferdinand d’Aragon', why: 'Ferdinand est un souverain espagnol, qui soutient Colomb.' },
        { label: 'Henri le Navigateur', why: 'Henri est mort en 1460.' },
      ],
      gap: ['Contre Charles Quint, François Ier s’allie à ', ' le Magnifique.', ['Soliman', 'Suleyman']],
      indice: 'C’est le maître de l’empire ottoman.',
      etapes: [
        'Cherche un autre adversaire puissant de Charles Quint.',
        'Pense au souverain ottoman, qui règne à Istanbul.',
      ],
    },
    {
      ...P.consensus,
      q: 'Quelle formule désigne Henri IV ?',
      a: 'un roi de consensus contre les factions',
      wrong: [
        { label: 'un empereur de la chrétienté', why: 'Henri IV est roi de France, pas empereur.' },
        { label: 'un roi guerrier maître de la noblesse', why: 'Cette formule désigne Louis XIV.' },
        { label: 'un roi humaniste parmi les nobles', why: 'Cette formule désigne François Ier.' },
      ],
      gap: ['Henri IV est un roi de ', ' (un accord large) contre les factions.', ['consensus']],
      indice: 'Il arrive après de longues guerres entre Français.',
      etapes: [
        'Rappelle-toi la situation : des groupes rivaux déchirent le royaume.',
        'Cherche le roi qui recherche un accord entre eux.',
      ],
    },
    {
      ...P.nantes,
      q: 'Après les guerres de religion, qui impose l’édit de Nantes ?',
      a: 'le pouvoir royal',
      wrong: [
        { label: 'le pape', why: 'L’édit de Nantes ne vient pas de l’Église.' },
        { label: 'les nobles de la Fronde', why: 'La Fronde éclate en 1648, bien après l’édit.' },
        {
          label: 'le concile de Trente',
          why: 'Le concile réforme l’Église catholique, il ne fait pas la loi en France.',
        },
      ],
      gap: [
        'La religion ne garantit plus la paix : l’édit de Nantes est imposé par le pouvoir ',
        '.',
        ['royal', 'du roi', 'du souverain'],
      ],
      indice: 'Il s’agit de celui qui gouverne le royaume.',
      etapes: ['Cherche qui peut décider pour tout le royaume.', 'Retiens que l’État garantit désormais seul l’ordre.'],
    },
    {
      ...P.revocation,
      q: 'En quelle année Louis XIV révoque-t-il l’édit de Nantes ?',
      a: '1685',
      wrong: [
        { label: '1598', why: '1598 est l’année de l’édit lui-même.' },
        { label: '1715', why: '1715 marque la fin du règne de Louis XIV.' },
        { label: '1661', why: '1661 est le début du règne retenu : la révocation vient plus tard.' },
      ],
      gap: ['Louis XIV révoque l’édit de Nantes en ', '.', ['1685']],
      indice: 'C’est pendant son règne, après la Fronde.',
      etapes: [
        'Place la Fronde d’abord : elle finit en 1653.',
        'Cherche une date plus tardive, avant la mort du roi en 1715.',
      ],
    },
    {
      ...P.fronde,
      q: 'Quel nom porte la révolte contre le pouvoir royal de 1648 à 1653 ?',
      a: 'la Fronde',
      wrong: [
        { label: 'la jacquerie', why: 'La jacquerie est une révolte de paysans du Moyen Âge.' },
        { label: 'la Réforme', why: 'La Réforme est un mouvement religieux du XVIe siècle.' },
        { label: 'la Renaissance', why: 'La Renaissance est une époque des arts et des savoirs.' },
      ],
      gap: ['De 1648 à 1653, la révolte appelée la ', ' s’oppose au pouvoir royal.', ['Fronde']],
      indice: 'Elle éclate avant 1661, au milieu du XVIIe siècle.',
      etapes: [
        'Repère les dates : cela se passe au milieu du XVIIe siècle.',
        'Cherche le nom de la réaction à la mise sous tutelle.',
      ],
    },
    {
      ...P.fetes,
      q: 'À quoi les fêtes de cour servent-elles aussi à Louis XIV ?',
      a: 'à contrôler les courtisans',
      wrong: [
        { label: 'à élire un successeur', why: 'Ces fêtes ne servent pas à choisir un roi.' },
        {
          label: 'à financer des explorations',
          why: 'La fête dépense de l’argent : elle sert ici le pouvoir sur la cour.',
        },
        { label: 'à réunir un concile', why: 'Un concile est une réunion d’évêques.' },
      ],
      gap: ['Grâce aux fêtes de cour, Louis XIV contrôle les ', '.', ['courtisans', 'courtisan', 'nobles']],
      indice: 'Ce sont les personnes qui vivent près du roi.',
      etapes: [
        'Pense au public de ces fêtes, qui vit à la cour.',
        'Retiens que le roi les garde sous ses yeux et les surveille.',
      ],
    },
  ],
  paires3: [
    ['François Ier', 'un roi humaniste'],
    ['Henri IV', 'un roi de consensus'],
    ['Louis XIV', 'un roi maître de la noblesse'],
  ],
  paires5: [
    ['Marignan', 'une victoire de 1515'],
    ['Pavie', 'une défaite de 1525'],
    ['Villers-Cotterêts', 'le français dans le droit'],
    ['La Fronde', 'une révolte de 1648'],
    ['La révocation', 'la fin de l’édit de Nantes'],
  ],
  ordre: {
    reperes: FRISE_ROI.map((r) => r.label),
    reponse: '1515, 1539, 1598, 1648, puis 1685',
    indice: 'Commence par le début du règne de François Ier.',
    etapes: [
      'Place d’abord les deux repères de François Ier : 1515 puis 1539.',
      'Continue avec l’édit de 1598, la Fronde, puis la révocation.',
    ],
  },
  libres: [
    {
      ...P.victoire,
      q: 'Écris le nom de la victoire de François Ier en 1515.',
      accepted: avec(['à ', 'de ', 'bataille de ', 'la bataille de ', 'victoire de ', 'la victoire de '], 'Marignan'),
      traps: [
        { text: 'Pavie', why: 'Pavie (1525) est une défaite.' },
        { text: 'Lépante', why: 'Lépante (1571) concerne la flotte ottomane.' },
      ],
      indice: 'Elle a lieu au tout début du règne.',
      etapes: [
        'Repère la date : c’est la première année du règne.',
        'Cherche la célèbre bataille gagnée cette année-là.',
      ],
    },
    {
      ...P.villers,
      q: 'Écris le nom de la ville de l’ordonnance de 1539 sur le français.',
      accepted: avec(
        ['de ', 'ordonnance de ', 'l’ordonnance de '],
        'Villers-Cotterêts',
        'Villers Cotterêts',
        'Villers-Cotterets',
        'Villers Cotterets',
      ),
      traps: [
        { text: 'Nantes', why: 'Nantes donne son nom à l’édit de 1598.' },
        { text: 'Reims', why: 'Reims est la ville du serment royal de 1515.' },
      ],
      indice: 'C’est un nom composé de deux mots.',
      etapes: [
        'Pense au texte qui impose le français dans le droit.',
        'Retrouve le nom de ville attaché à cette ordonnance.',
      ],
    },
    {
      ...P.revocation,
      q: 'Écris le nom du roi qui révoque l’édit de Nantes.',
      accepted: ['Louis XIV', 'Louis 14', 'Louis quatorze'],
      traps: [
        { text: 'Henri IV', why: 'Henri IV est lié à l’époque de l’édit, que l’on révoque plus tard.' },
        { text: 'François Ier', why: 'François Ier meurt avant les guerres de religion.' },
      ],
      indice: 'Il organise de grandes fêtes à Versailles.',
      etapes: ['Rappelle-toi la date de la révocation : 1685.', 'Cherche le roi qui règne alors.'],
    },
    {
      ...P.fronde,
      q: 'Écris le nom de la révolte de 1648 à 1653.',
      accepted: avec(['la '], 'Fronde'),
      traps: [
        { text: 'jacquerie', why: 'La jacquerie est une révolte paysanne du Moyen Âge.' },
        { text: 'Réforme', why: 'La Réforme est religieuse et commence au XVIe siècle.' },
      ],
      indice: 'Elle éclate avant 1661, au milieu du XVIIe siècle.',
      etapes: ['Pense à la réaction contre le pouvoir royal.', 'Écris le nom donné à ces troubles du XVIIe siècle.'],
    },
    {
      ...P.consensus,
      q: 'Écris le nom du roi présenté comme un « roi de consensus ».',
      accepted: ['Henri IV', 'Henri 4', 'Henri quatre', 'Henri de Navarre'],
      traps: [
        { text: 'Louis XIV', why: 'Louis XIV est le « roi guerrier maître de la noblesse ».' },
        { text: 'François Ier', why: 'François Ier est le « roi humaniste parmi les nobles ».' },
      ],
      indice: 'Il arrive à la fin des guerres de religion.',
      etapes: ['Pense aux trois rois du chapitre.', 'Cherche celui qui recherche l’accord après les combats.'],
    },
  ],
  docs: [
    {
      title: 'Un artiste raconte',
      lines: [
        'Le roi m’invite à vivre près de lui.',
        'Il aime les savants autant que les combats.',
        'Son grand rival est l’empereur Charles Quint.',
        'Cette année, 1539, ses juges changent de langue.',
      ],
      qs: [
        {
          ...P.prince,
          q: 'Écris le nom du roi de ce récit.',
          accepted: [
            'François Ier',
            'François 1er',
            'Francois Ier',
            'Francois 1er',
            'François I',
            'Francois I',
            'François premier',
            'Francois premier',
          ],
          traps: [
            { text: 'Louis XIV', why: 'Louis XIV vit au XVIIe siècle, après Charles Quint.' },
            { text: 'Henri IV', why: 'Henri IV règne après la mort de Charles Quint.' },
          ],
          indice: 'C’est un Prince de la Renaissance.',
          etapes: ['Relis les lignes 3 et 4 : note le rival et la date.', 'Cherche le roi de France de cette époque.'],
        },
        {
          ...P.villers,
          q: 'Écris la langue que les juges doivent utiliser après le changement de la ligne 4.',
          accepted: avec(['le ', 'en '], 'français', 'francais'),
          traps: [
            { text: 'latin', why: 'Le latin est la langue que l’on abandonne pour ces textes.' },
            { text: 'italien', why: 'L’artiste peut venir d’Italie, mais la loi concerne le royaume de France.' },
          ],
          indice: 'C’est la langue du royaume.',
          etapes: [
            'Relis la ligne 4 et repère l’année 1539.',
            'Rappelle-toi la décision de Villers-Cotterêts sur la langue.',
          ],
        },
        {
          ...P.alliance,
          q: 'Écris le nom du souverain avec qui ce roi s’allie contre le rival de la ligne 3.',
          accepted: ['Soliman', 'Soliman le Magnifique', 'Suleyman', 'Soliman Ier'],
          traps: [
            { text: 'Sélim', why: 'Sélim Ier est le prédécesseur du souverain allié.' },
            { text: 'Ferdinand', why: 'Ferdinand est un souverain espagnol.' },
          ],
          indice: 'Son surnom est « le Magnifique ».',
          etapes: ['Relis la ligne 3 : le rival est Charles Quint.', 'Cherche le souverain ottoman allié à la France.'],
        },
      ],
    },
    {
      title: 'Lettre d’un jeune noble',
      lines: [
        'Mon père a pris les armes entre 1648 et 1653.',
        'Aujourd’hui, le roi nous veut près de lui, à Versailles.',
        'Ses fêtes sont magnifiques, mais il nous observe.',
        'Il vient d’annuler l’édit de Nantes.',
      ],
      qs: [
        {
          ...P.fronde,
          q: 'Écris le nom de la révolte à laquelle le père a pris part.',
          accepted: avec(['la '], 'Fronde'),
          traps: [
            { text: 'jacquerie', why: 'La jacquerie est une révolte paysanne du Moyen Âge.' },
            { text: 'guerres de religion', why: 'Ces guerres se terminent en 1598.' },
          ],
          indice: 'Elle oppose des grands au pouvoir royal.',
          etapes: ['Relis la ligne 1 et repère les deux dates.', 'Nomme la révolte qui correspond à ces années.'],
        },
        {
          ...P.fetes,
          q: 'Écris le nom du roi qui observe ainsi ses nobles.',
          accepted: ['Louis XIV', 'Louis 14', 'Louis quatorze'],
          traps: [
            { text: 'Henri IV', why: 'Henri IV règne avant la Fronde.' },
            { text: 'Louis XIII', why: 'Les fêtes de Versailles décrites ici sont celles de son successeur.' },
          ],
          indice: 'Son règne se termine en 1715.',
          etapes: [
            'Relis les lignes 2 et 3 : note Versailles et les fêtes.',
            'Cherche le roi qui fait de la fête un outil de pouvoir.',
          ],
        },
        {
          ...P.revocation,
          q: 'Écris l’année de la décision racontée à la ligne 4.',
          accepted: an('1685'),
          traps: [
            { text: '1598', why: '1598 est l’année de l’édit lui-même.' },
            { text: '1653', why: '1653 marque la fin de la Fronde.' },
          ],
          indice: 'La décision vient après la Fronde.',
          etapes: [
            'Relis la ligne 4 : il s’agit de la révocation.',
            'Rappelle-toi l’année où Louis XIV annule l’édit.',
          ],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionTransformations[] = [decouvertes, humanisme, roi];

export const SKILLS: readonly Skill[] = NOTIONS.map((n) => {
  const skill = notionGuidee(n, SOURCE, CREDIT, { source: PROGRAMME, version: 2 });
  const reperes = n.frise.flatMap((r) => (r.source ? [r.source] : []));
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...reperes])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
