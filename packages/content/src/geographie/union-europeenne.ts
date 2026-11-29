import type { QuestionDraft, Sens, Skill } from '../types.ts';
import { createRng, type Rng } from '../rng.ts';
import { notion, sourcesOf, type Fait, type Libre, type Notion } from './kit.ts';
import { PAYS_3E, type Pays3e } from './union-europeenne-pays.ts';

/**
 * Troisième, thème 3 « La France et l’Union européenne » (lot ge-3e-03) : l’Union européenne, un territoire ; capitales et
 * monnaie (identifiants historiques conservés, portés à 5 niveaux) ; la France et l’Europe dans le monde. Chaque fait
 * cite une source du registre avec sa citation exacte : programme du cycle 4, Union européenne, Nations unies et
 * Géoconfluences (ENS de Lyon, DGESCO). Les textes à lire du niveau 5 sont écrits pour l’exercice.
 */

const CLASSE = '3e';

const FAITS_UE = 'ue-faits';
const FICHE_FRANCE = 'ue-pays-fra';
const EURO_PAYS = 'ue-euro-pays';
const EURO = 'ue-euro';
const REGIONALE = 'ue-politique-regionale';
const COMMERCE = 'ue-commerce';
const HUMANITAIRE = 'ue-aide-humanitaire';
const ETRANGERE = 'ue-politique-etrangere';
const LANGUES = 'ue-langues';
const NOBEL = 'ue-histoire-2010-2019';
const ONU = 'onu-conseil-securite';
const FRONTALIER = 'geoconfluences-frontalier-transfrontalier';
const REGION_TRANS = 'geoconfluences-region-transfrontaliere';
const COOPERATION = 'geoconfluences-cooperation-transfrontaliere';
const EUROREGION = 'geoconfluences-euroregion';
const DORSALE = 'geoconfluences-dorsale-europeenne';
const PUISSANCE = 'geoconfluences-puissance';
const SOFT = 'geoconfluences-soft-power';
const FRANCOPHONIE = 'geoconfluences-francophonie';
const ZEE = 'geoconfluences-zee';

// Programme du cycle 4, géographie, classe de 3e, thème 3.
const P_APPARTENANCE = 'L’Union européenne, un nouveau territoire de référence et d’appartenance';
const P_INFLUENCE =
  'la place et de l’influence culturelle, géopolitique, économique de la France et de l’Europe dans le monde';

// Union européenne.
const U_NOMBRE = 'Nombre actuel d’États membres: 27.';
const U_SUPERFICIE = 'L’Allemagne est le pays le plus peuplé de l’UE et la France le plus grand en superficie.';
const U_SCHENGEN = 'l’espace Schengen permet aux personnes de se déplacer sans contrôle aux frontières depuis 1985';
const U_HORS_SCHENGEN =
  'Tous les États membres de l’UE, à l’exception de Chypre et de l’Irlande, sont membres de l’espace Schengen.';
const U_MARCHE = 'Cela signifie que les biens, les services, les capitaux et les personnes peuvent circuler librement';
const U_ULTRAPERIPH =
  'Les 5 régions d’outre-mer, ainsi que Saint-Martin (territoire français situé dans les Caraïbes), sont considérées comme faisant partie de l’Union européenne';
const U_REGIONALE =
  'les populations des régions moins développées peuvent profiter des possibilités offertes par le plus grand marché du monde';
const U_LANGUES = 'L’UE compte 24 langues officielles';
const U_EURO_21 =
  'L’euro (€) est actuellement la monnaie officielle de 21 des 27 pays de l’UE, qui ensemble constituent la zone euro.';
const U_EURO_DANEMARK =
  'Le Danemark l’a fait pour la monnaie unique et a conservé sa propre monnaie après son adhésion à l’UE.';
const U_EURO_PRIX = 'l’euro permet de comparer aisément les prix et d’éviter les frais de change';
const U_BCE = 'La Banque centrale européenne gère l’euro';
const U_EXPORT = 'l’UE est le plus grand exportateur mondial de biens manufacturés et de services';
const U_PARTENAIRES =
  'les États-Unis sont la principale destination des exportations de biens de l’UE, tandis que la Chine est le premier pays de provenance des importations de biens';
const U_TOURISME =
  'l’UE est la première destination touristique au monde, représentant 40 % des visiteurs internationaux';
const U_VOIX = 'En parlant d’une seule voix, l’UE pèse davantage dans les négociations commerciales internationales.';
const U_HUMANITAIRE = 'Ensemble, les pays de l’UE sont parmi les principaux donateurs d’aide humanitaire au monde.';
const U_ARMEE = 'Elle fait appel de façon ponctuelle à des forces militaires fournies par les pays de l’UE.';
const U_DELEGATIONS = 'un réseau de plus de 140 délégations et bureaux dans le monde';
const U_NOBEL = 'En 2012, l’Union européenne reçoit le prix Nobel de la paix.';

// Nations unies et Géoconfluences.
const O_PERMANENTS =
  "cinq membres permanents : Chine, États-Unis d'Amérique, Fédération de Russie, France et Royaume-Uni";
const G_FRONTALIER =
  'Un frontalier est un individu résidant à proximité d’une frontière et travaillant dans le pays voisin de l’État où il réside.';
const G_GRANDE_REGION = 'la Lorraine avec le Luxembourg, la Belgique et l’Allemagne dans le cadre de la Grande Région';
const G_REGION_TRANS =
  'Une région transfrontalière est un ensemble composé d’au moins deux régions situées de part et d’autre d’une frontière';
const G_RHIN = 'l’Alsace dans le programme INTERREG Rhin supérieur';
const G_COOP_DOMAINES = 'coordination des services publics (par exemple les hôpitaux)';
const G_EUROREGION =
  'La notion d’eurorégion définit une entité de coopération transfrontalière ne disposant pas de pouvoir politique';
const G_DORSALE =
  "désigne la zone de forte concentration du peuplement et de l'activité économique entre Liverpool et Milan";
const G_PUISSANCE = 'La puissance est la capacité d’un acteur à imposer ses choix aux autres acteurs.';
const G_SOFT = 'représente les critères non coercitifs de la puissance';
const G_CULTURE = 'rôle de la langue, diffusion des biens culturels';
const G_FRANCOPHONIE = 'La francophonie peut se définir comme l’ensemble des locuteurs du français';
const G_ZEE = "une bande de mer ou d'océan située entre les eaux territoriales et les eaux internationales";
const G_ZEE_RANG =
  'Les États-Unis possèdent la plus vaste ZEE du monde (11,3 millions de km²) devant la France (10,2 millions de km² dont 97% outre-mer).';

// ——— Mise en forme des explications : 3 ou 4 bulles, chacune dit quoi faire ———

const LISTE = ' ; ';

/** Reprend une question du kit : consigne d’association précise, explications guidées. */
function guide(q: QuestionDraft, associer: string): QuestionDraft {
  const a = q.answer;
  if (a.kind === 'match') {
    const paires = a.left.map((l, i) => `**${l}** → ${a.right[a.pairs[i] ?? 0]}`);
    const moitie = Math.ceil(paires.length / 2);
    return {
      ...q,
      // Les éléments sont nommés : deux tirages différents n’ont pas le même énoncé.
      prompt: `${q.prompt.startsWith('Sans aide') ? 'Sans aide : associe' : 'Associe'} ${associer} : ${[...a.left].sort().join(', ')}.`,
      steps: [
        'Commence par la paire dont tu es le plus sûr.',
        `Associe d’abord ${paires.slice(0, moitie).join(LISTE)}.`,
        `Complète ensuite ${paires.slice(moitie).join(LISTE)}.`,
        'Vérifie que chaque réponse de droite sert une seule fois.',
      ],
    };
  }
  if (a.kind === 'order') {
    const range = a.correct.map((i) => a.items[i]);
    return {
      ...q,
      steps: [
        'Pars du territoire le plus proche de chez toi : c’est le plus petit.',
        `Range d’abord ${range[0]}, puis ${range[1]}.`,
        `Place ensuite ${range[2]}, puis ${range[3]}.`,
        `Retiens que le plus petit est **${a.items[a.correct[0] ?? 0]}**.`,
      ],
    };
  }
  return {
    ...q,
    steps: q.steps.map((s) => s.replace(/^La réponse est donc (.*)\.$/s, 'Retiens la réponse : $1.')),
  };
}

/** Notion à 5 niveaux dont les données peuvent dépendre du niveau et du tirage (pays). */
function skill(
  base: Notion,
  build: (rng: Rng, level: number) => Notion,
  associer: string,
  sens: Sens,
  version = 1,
): Skill {
  const modele = notion(base);
  return {
    ...modele,
    version,
    sens: [sens],
    lesson: { ...modele.lesson, sources: sourcesOf(base) },
    generate: (rng, level) => guide(notion(build(rng, level)).generate(rng, level), associer),
  };
}

// ——— Notion 1 : l’Union européenne, un territoire ———

const territoire: Notion = {
  classe: CLASSE,
  id: 'g3-ue-territoire',
  title: 'L’Union européenne, un territoire',
  hint: 'Pense à ce qui relie ou sépare les pays d’Europe.',
  memo: [
    'L’**Union européenne** réunit des **États membres** : c’est un territoire de référence et d’appartenance.',
    'Le **marché unique** et l’**espace Schengen** facilitent les circulations, surtout dans les **régions transfrontalières**.',
    'Au brevet, situe la France dans ce territoire, avec ses voisins et son outre-mer.',
  ],
  faits: [
    {
      q: 'Combien l’Union européenne compte-t-elle d’États membres ?',
      a: '27',
      wrong: [
        { label: '6', why: 'Six est le nombre des pays fondateurs, pas le nombre actuel.' },
        { label: '50', why: 'L’Union ne réunit pas tous les pays d’Europe ni du monde.' },
        { label: '21', why: '21 est le nombre de pays de la zone euro.' },
      ],
      gap: ['L’Union européenne compte aujourd’hui ', ' États membres.', ['27', 'vingt-sept', 'vingt sept']],
      quote: U_NOMBRE,
      montre: 'Distingue le nombre de membres de celui de la zone euro.',
      explain: 'Retiens que l’Union réunit aujourd’hui 27 États membres.',
      src: FAITS_UE,
    },
    {
      q: 'Quel État membre est le plus grand en superficie ?',
      a: 'la France',
      wrong: [
        { label: 'l’Allemagne', why: 'L’Allemagne est la plus peuplée, pas la plus vaste.' },
        { label: 'l’Espagne', why: 'L’Espagne est vaste, mais la France l’est davantage.' },
        { label: 'Malte', why: 'Malte est le plus petit État membre.' },
      ],
      gap: ['L’État membre le plus grand en superficie est la ', '.', ['France']],
      choix: ['France', 'Suède', 'Pologne'],
      quote: U_SUPERFICIE,
      montre: 'Sépare bien deux classements : la surface et le nombre d’habitants.',
      explain: 'Retiens que la France est la plus vaste des 27.',
      src: FAITS_UE,
    },
    {
      q: 'Quel État membre compte le plus d’habitants ?',
      a: 'l’Allemagne',
      wrong: [
        { label: 'la France', why: 'La France est la plus vaste, pas la plus peuplée.' },
        { label: 'l’Italie', why: 'L’Italie est moins peuplée que l’Allemagne.' },
        { label: 'la Pologne', why: 'La Pologne compte beaucoup moins d’habitants que l’Allemagne.' },
      ],
      gap: ['L’État membre le plus peuplé de l’Union est l’', '.', ['Allemagne']],
      choix: ['Allemagne', 'Italie', 'Espagne'],
      quote: U_SUPERFICIE,
      montre: 'Cherche le classement par habitants, pas par surface.',
      explain: 'Retiens que l’Allemagne a le plus d’habitants.',
      src: FAITS_UE,
    },
    {
      q: 'Que permet l’espace Schengen ?',
      a: 'se déplacer sans contrôle aux frontières',
      wrong: [
        { label: 'payer partout avec la même monnaie', why: 'La monnaie commune concerne la zone euro.' },
        {
          label: 'voter les lois à la place des États',
          why: 'Schengen concerne la circulation, pas le vote des lois.',
        },
        { label: 'parler une seule langue officielle', why: 'L’Union garde de nombreuses langues officielles.' },
      ],
      gap: ['L’espace Schengen permet de se déplacer sans contrôle aux ', '.', ['frontières', 'frontieres']],
      choix: ['frontières', 'élections', 'banques'],
      quote: U_SCHENGEN,
      montre: 'Associe Schengen au passage d’un pays à l’autre.',
      explain: 'Retiens que les contrôles aux frontières sont levés entre ses membres.',
      src: FAITS_UE,
    },
    {
      q: 'Quels deux États membres ne font pas partie de l’espace Schengen ?',
      a: 'Chypre et l’Irlande',
      wrong: [
        { label: 'la Bulgarie et la Roumanie', why: 'Ces deux pays ont rejoint l’espace Schengen en 2024.' },
        { label: 'la France et l’Italie', why: 'La France et l’Italie en sont membres.' },
        { label: 'la Pologne et le Danemark', why: 'La Pologne et le Danemark en sont membres.' },
      ],
      gap: ['Tous les États membres sont dans l’espace Schengen, sauf Chypre et l’', '.', ['Irlande']],
      choix: ['Irlande', 'Italie', 'Autriche'],
      quote: U_HORS_SCHENGEN,
      montre: 'Distingue l’Union européenne de l’espace Schengen : les deux listes diffèrent.',
      explain: 'Retiens que Chypre et l’Irlande restent en dehors de Schengen.',
      src: FAITS_UE,
    },
    {
      q: 'Dans le marché unique, qu’est-ce qui circule librement ?',
      a: 'les biens, les services, les capitaux et les personnes',
      wrong: [
        { label: 'seulement les marchandises', why: 'Les services, les capitaux et les personnes circulent aussi.' },
        { label: 'seulement les touristes', why: 'Le marché unique ne concerne pas que le tourisme.' },
        { label: 'seulement les billets de banque', why: 'Les capitaux ne sont qu’une des libertés.' },
      ],
      gap: [
        'Dans le marché unique, les biens, les services, les capitaux et les ',
        ' circulent librement.',
        ['personnes'],
      ],
      choix: ['personnes', 'frontières', 'élections'],
      quote: U_MARCHE,
      montre: 'Compte les quatre éléments qui circulent.',
      explain: 'Retiens les quatre : biens, services, capitaux et personnes.',
      src: FAITS_UE,
    },
    {
      q: 'Quel statut les régions françaises d’outre-mer ont-elles vis-à-vis de l’Union européenne ?',
      a: 'elles en font partie, comme régions ultrapériphériques',
      wrong: [
        { label: 'elles sont des États indépendants', why: 'Ce sont des régions françaises, pas des États.' },
        { label: 'elles sont hors de l’Union', why: 'Leur éloignement ne les fait pas sortir de l’Union.' },
        { label: 'elles sont des pays candidats', why: 'Un pays candidat demande à adhérer : elles sont déjà dedans.' },
      ],
      gap: [
        'Les régions françaises d’outre-mer sont des régions ',
        ' de l’Union.',
        ['ultrapériphériques', 'ultraperipheriques'],
      ],
      choix: ['ultrapériphériques', 'candidates', 'étrangères'],
      quote: U_ULTRAPERIPH,
      montre: 'Pense à la Guadeloupe ou à La Réunion : elles sont loin, mais françaises.',
      explain: 'Retiens que l’Union s’étend aussi loin du continent européen.',
      src: FICHE_FRANCE,
    },
    {
      q: 'Qu’est-ce qu’un travailleur frontalier ?',
      a: 'une personne qui habite près d’une frontière et travaille dans le pays voisin',
      wrong: [
        { label: 'un douanier qui contrôle les voyageurs', why: 'Le métier de douanier ne définit pas le frontalier.' },
        { label: 'un touriste qui passe ses vacances à l’étranger', why: 'Le frontalier se déplace pour travailler.' },
        {
          label: 'une personne qui part vivre définitivement très loin',
          why: 'Le frontalier garde son domicile près de la frontière.',
        },
      ],
      gap: [
        'Un travailleur qui habite près d’une frontière et travaille dans le pays voisin est un ',
        '.',
        ['frontalier'],
      ],
      choix: ['frontalier', 'touriste', 'expatrié'],
      quote: G_FRONTALIER,
      montre: 'Repère les deux lieux : le domicile d’un côté, le travail de l’autre.',
      explain: 'Retiens que le frontalier traverse la frontière pour aller travailler.',
      src: FRONTALIER,
    },
    {
      q: 'Qu’est-ce qu’une région transfrontalière ?',
      a: 'un ensemble de régions des deux côtés d’une frontière qui coopèrent',
      wrong: [
        { label: 'une région sans aucune frontière', why: 'Elle se situe justement autour d’une frontière.' },
        { label: 'la capitale d’un État membre', why: 'Une capitale est une ville, pas un ensemble de régions.' },
        { label: 'un océan partagé par deux États', why: 'Une région transfrontalière réunit des régions habitées.' },
      ],
      gap: [
        'Une région ',
        ' réunit des régions situées de part et d’autre d’une frontière.',
        ['transfrontalière', 'transfrontaliere'],
      ],
      choix: ['transfrontalière', 'ultrapériphérique', 'centrale'],
      quote: G_REGION_TRANS,
      montre: 'Coupe le mot : « trans » veut dire « à travers ».',
      explain: 'Retiens qu’elle traverse la frontière grâce à des échanges et des projets communs.',
      src: REGION_TRANS,
    },
    {
      q: 'Qu’est-ce qu’une eurorégion ?',
      a: 'une coopération transfrontalière sans pouvoir politique',
      wrong: [
        { label: 'un nouvel État qui remplace deux pays', why: 'Les États concernés continuent d’exister.' },
        { label: 'une région réservée à la monnaie unique', why: 'Elle n’est pas liée à la monnaie.' },
        { label: 'une capitale de l’Union', why: 'Une eurorégion n’est pas une ville.' },
      ],
      gap: ['Une ', ' organise une coopération transfrontalière sans pouvoir politique.', ['eurorégion', 'euroregion']],
      choix: ['eurorégion', 'capitale', 'dorsale'],
      quote: G_EUROREGION,
      montre: 'Pense à des voisins qui coopèrent sans créer un nouveau pays.',
      explain: 'Retiens que l’eurorégion organise la coopération, sans gouverner.',
      src: EUROREGION,
    },
    {
      q: 'À quoi sert la politique régionale de l’Union ?',
      a: 'à investir pour aider les régions, par solidarité',
      wrong: [
        { label: 'à choisir les capitales des États', why: 'Chaque État choisit sa capitale.' },
        { label: 'à remplacer les régions par des États', why: 'Les régions restent des parties des États.' },
        { label: 'à fermer les frontières intérieures', why: 'Elle soutient au contraire le développement.' },
      ],
      gap: [
        'La politique ',
        ' de l’Union investit pour soutenir les régions moins développées.',
        ['régionale', 'regionale'],
      ],
      choix: ['régionale', 'monétaire', 'étrangère'],
      quote: U_REGIONALE,
      montre: 'Pense à une aide pour les régions moins développées.',
      explain: 'Retiens que cet investissement est une forme de solidarité entre régions.',
      src: REGIONALE,
    },
    {
      q: 'Qu’appelle-t-on la dorsale européenne ?',
      a: 'une zone très peuplée et active, entre Liverpool et Milan',
      wrong: [
        {
          label: 'une chaîne de montagnes entre la France et l’Espagne',
          why: 'Il s’agit d’un espace de population et d’activités.',
        },
        { label: 'une frontière entre l’Union et ses voisins', why: 'La dorsale n’est pas une limite politique.' },
        { label: 'une zone peu peuplée au centre de la France', why: 'La dorsale est au contraire très peuplée.' },
      ],
      gap: ['La ', ' européenne concentre habitants et activités entre Liverpool et Milan.', ['dorsale']],
      choix: ['dorsale', 'frontière', 'diagonale'],
      quote: G_DORSALE,
      montre: 'Imagine une bande qui va de l’Angleterre à l’Italie du Nord.',
      explain: 'Retiens que cette bande forme le cœur actif de l’Europe.',
      src: DORSALE,
    },
  ],
  paires3: [
    ['marché unique', 'libre circulation des biens et des personnes'],
    ['espace Schengen', 'pas de contrôle aux frontières intérieures'],
    ['frontalier', 'habite d’un côté, travaille de l’autre'],
  ],
  paires5: [
    ['dorsale européenne', 'forte concentration de villes et d’activités'],
    ['eurorégion', 'coopération transfrontalière sans pouvoir politique'],
    ['région ultrapériphérique', 'région de l’Union très éloignée du continent'],
    ['politique régionale', 'investissements en solidarité avec les régions'],
    ['Grande Région', 'coopération autour de la Lorraine et du Luxembourg'],
  ],
  ordre: ['la commune', 'la région', 'la France', 'l’Union européenne'],
  consigne: {
    prompt: 'Range ces territoires d’appartenance, du plus petit au plus grand.',
    hint: 'Commence par le lieu où tu habites : il est le plus petit.',
    why: 'On emboîte les territoires, du plus proche au plus vaste.',
    fin: 'Le plus petit est',
    quote: P_APPARTENANCE,
    src: 'cycle4-2020',
  },
  libres: [
    {
      q: 'comment appelle-t-on l’espace où l’on circule sans contrôle aux frontières ?',
      accepted: [
        'espace Schengen',
        'l’espace Schengen',
        'un espace Schengen',
        'Schengen',
        'zone Schengen',
        'la zone Schengen',
      ],
      traps: [
        { text: 'zone euro', why: 'La zone euro concerne la monnaie, pas les contrôles aux frontières.' },
        {
          text: 'marché unique',
          why: 'Le marché unique concerne les échanges ; un autre nom désigne ces contrôles levés.',
        },
      ],
      quote: U_SCHENGEN,
      montre: 'Pense au nom propre lié à la libre circulation depuis 1985.',
      explain: 'Retiens ce nom : il sert à désigner la zone sans contrôles intérieurs.',
      src: FAITS_UE,
    },
    {
      q: 'comment appelle-t-on la personne qui habite près d’une frontière et travaille dans le pays voisin ?',
      accepted: [
        'frontalier',
        'un frontalier',
        'une frontalière',
        'frontalière',
        'frontaliere',
        'travailleur frontalier',
        'un travailleur frontalier',
        'travailleuse frontalière',
        'travailleur transfrontalier',
        'un travailleur transfrontalier',
      ],
      traps: [
        { text: 'touriste', why: 'Le touriste voyage pour ses loisirs.' },
        { text: 'douanier', why: 'Le douanier contrôle les passages : ce n’est pas la définition.' },
      ],
      quote: G_FRONTALIER,
      montre: 'Pars du mot « frontière » pour former le nom de la personne.',
      explain: 'Retiens ce mot : ces trajets quotidiens relient les deux pays.',
      src: FRONTALIER,
    },
    {
      q: 'quel nom donne-t-on à la zone très peuplée et riche qui va de Liverpool à Milan ?',
      accepted: [
        'dorsale européenne',
        'la dorsale européenne',
        'dorsale europeenne',
        'la dorsale europeenne',
        'dorsale',
        'la dorsale',
        'mégalopole européenne',
        'la mégalopole européenne',
        'megalopole europeenne',
        'banane bleue',
        'la banane bleue',
      ],
      traps: [
        { text: 'diagonale du vide', why: 'Cette ancienne expression désigne des espaces français peu peuplés.' },
        { text: 'espace Schengen', why: 'Schengen désigne une zone sans contrôles aux frontières.' },
      ],
      quote: G_DORSALE,
      montre: 'Imagine une longue bande qui relie l’Angleterre à l’Italie du Nord.',
      explain: 'Retiens que cette bande est le cœur économique de l’Europe.',
      src: DORSALE,
    },
    {
      q: 'comment appelle-t-on le marché où biens, services, capitaux et personnes circulent librement ?',
      accepted: [
        'marché unique',
        'le marché unique',
        'un marché unique',
        'marche unique',
        'marché intérieur',
        'le marché intérieur',
        'marché unique européen',
      ],
      traps: [
        { text: 'zone euro', why: 'La zone euro ne réunit que les pays qui utilisent l’euro.' },
        { text: 'espace Schengen', why: 'Schengen concerne les contrôles aux frontières.' },
      ],
      quote: U_MARCHE,
      montre: 'Cherche l’expression qui désigne un seul grand marché.',
      explain: 'Retiens que les 27 États membres en font partie.',
      src: FAITS_UE,
    },
    {
      q: 'combien de langues officielles l’Union européenne compte-t-elle ? Écris un nombre.',
      accepted: ['24', 'vingt-quatre', 'vingt quatre', '24 langues', 'vingt-quatre langues'],
      traps: [
        { text: '27', why: '27 est le nombre d’États membres ; des langues sont partagées.' },
        { text: '1', why: 'L’Union n’a pas de langue officielle unique.' },
      ],
      quote: U_LANGUES,
      montre: 'Pense que certains États partagent la même langue.',
      explain: 'Retiens que ces nombreuses langues montrent la diversité de ce territoire.',
      src: LANGUES,
    },
  ],
  docs: [
    {
      title: 'Un matin en Lorraine',
      lines: [
        'Une infirmière habite en Lorraine, près de la frontière.',
        'Chaque matin, elle prend le train pour travailler à Luxembourg.',
        'Le soir, elle rentre chez elle, en France.',
        'Des élus des pays voisins se réunissent pour améliorer les trains.',
      ],
      qs: [
        {
          q: 'Quel mot désigne la situation de cette infirmière ?',
          a: 'elle est frontalière',
          wrong: [
            { label: 'elle est touriste', why: 'Elle se déplace pour travailler, pas pour ses loisirs.' },
            { label: 'elle a émigré', why: 'Elle habite toujours en France.' },
            { label: 'elle est députée', why: 'Le texte la présente comme infirmière.' },
          ],
          quote: G_FRONTALIER,
          montre: 'Repère le domicile et le lieu de travail dans le texte.',
          explain: 'Elle habite en France et travaille à côté : retiens le mot frontalière.',
          src: FRONTALIER,
        },
        {
          q: 'Dans quelle coopération transfrontalière cette partie de la France s’inscrit-elle ?',
          a: 'la Grande Région',
          wrong: [
            { label: 'le Rhin supérieur', why: 'Cette coopération concerne l’Alsace, pas la Lorraine.' },
            { label: 'la dorsale du vide', why: 'Cette expression ne désigne aucune coopération.' },
            { label: 'la zone euro', why: 'La zone euro est liée à la monnaie.' },
          ],
          quote: G_GRANDE_REGION,
          montre: 'Relie la Lorraine à ses voisins : Luxembourg, Belgique et Allemagne.',
          explain: 'Retiens que la Lorraine fait partie de la Grande Région.',
          src: FRONTALIER,
        },
        {
          q: 'Que montrent les élus qui discutent des trains ?',
          a: 'une coopération des deux côtés de la frontière',
          wrong: [
            { label: 'la fermeture de la frontière', why: 'Ils cherchent au contraire à faciliter les trajets.' },
            { label: 'la disparition des États', why: 'Les États et leurs frontières existent toujours.' },
            { label: 'un conflit entre deux armées', why: 'Le texte parle de transports.' },
          ],
          quote: G_COOP_DOMAINES,
          montre: 'Cherche ce que les pays font ensemble.',
          explain: 'Retiens que services et transports se prêtent à la coopération transfrontalière.',
          src: COOPERATION,
        },
      ],
    },
    {
      title: 'Un colis venu de loin',
      lines: [
        'Une entreprise de La Réunion vend des produits à une boutique italienne.',
        'La Réunion est située dans l’océan Indien.',
        'Le colis est envoyé comme à l’intérieur d’un même marché.',
        'Un programme européen a aidé à moderniser le port.',
      ],
      qs: [
        {
          q: 'Pourquoi La Réunion fait-elle partie de l’Union européenne ?',
          a: 'c’est une région française d’outre-mer, dite ultrapériphérique',
          wrong: [
            { label: 'elle touche la frontière italienne', why: 'Elle est dans l’océan Indien.' },
            { label: 'elle est un État membre à part entière', why: 'Elle est une région de la France.' },
            { label: 'elle appartient au continent européen', why: 'Elle en est très éloignée.' },
          ],
          quote: U_ULTRAPERIPH,
          montre: 'Regarde à quel pays La Réunion appartient.',
          explain: 'Retiens que l’outre-mer français fait partie de l’Union, malgré la distance.',
          src: FICHE_FRANCE,
        },
        {
          q: 'Quel principe permet de vendre ces produits dans un autre État membre ?',
          a: 'la libre circulation dans le marché unique',
          wrong: [
            { label: 'la politique étrangère commune', why: 'Elle concerne les relations avec le monde.' },
            {
              label: 'une frontière douanière renforcée',
              why: 'Le marché unique supprime au contraire des obstacles.',
            },
            { label: 'une armée commune', why: 'Les échanges commerciaux ne dépendent pas d’une armée.' },
          ],
          quote: U_MARCHE,
          montre: 'Repère ce qui voyage : ici, des biens.',
          explain: 'Retiens que les biens circulent librement entre les États membres.',
          src: FAITS_UE,
        },
        {
          q: 'À quelle politique européenne correspond l’aide au port ?',
          a: 'la politique régionale, une solidarité entre régions',
          wrong: [
            { label: 'la politique monétaire', why: 'La monnaie ne sert pas à financer ce port.' },
            { label: 'la politique de défense', why: 'Le texte parle d’un port de commerce.' },
            { label: 'l’aide humanitaire d’urgence', why: 'Aucune catastrophe n’est décrite.' },
          ],
          quote: U_REGIONALE,
          montre: 'Cherche la politique qui investit dans les régions.',
          explain: 'Retiens que la politique régionale aide les régions à se développer.',
          src: REGIONALE,
        },
      ],
    },
    {
      title: 'Un voyage scolaire',
      lines: [
        'Une classe de Strasbourg part en car vers l’Allemagne.',
        'Le car franchit le Rhin sans s’arrêter à un poste de contrôle.',
        'L’Alsace mène des projets avec ses voisins grâce à un programme européen.',
        'Sur place, la classe visite un hôpital partagé entre voisins.',
      ],
      qs: [
        {
          q: 'Pourquoi le car passe-t-il la frontière sans contrôle systématique ?',
          a: 'la France et l’Allemagne sont dans l’espace Schengen',
          wrong: [
            { label: 'la France et l’Allemagne ont la même capitale', why: 'Chaque État a sa propre capitale.' },
            { label: 'les deux pays ne forment plus qu’un État', why: 'Ils restent deux États distincts.' },
            { label: 'le Rhin n’est la limite d’aucun pays', why: 'Le texte dit que le car franchit la frontière.' },
          ],
          quote: U_SCHENGEN,
          montre: 'Cherche la règle qui concerne les contrôles aux frontières.',
          explain: 'Retiens que les deux pays sont membres de l’espace Schengen.',
          src: FAITS_UE,
        },
        {
          q: 'Quel programme européen soutient les projets de l’Alsace avec ses voisins ?',
          a: 'le programme INTERREG',
          wrong: [
            { label: 'le programme Erasmus+', why: 'Erasmus+ concerne les études et la formation.' },
            { label: 'la zone euro', why: 'La zone euro n’est pas un programme de coopération.' },
            { label: 'le Conseil de sécurité', why: 'C’est un organe des Nations unies.' },
          ],
          quote: G_RHIN,
          montre: 'Retrouve le nom du programme de coopération entre territoires voisins.',
          explain: 'Retiens que l’Alsace participe au programme INTERREG Rhin supérieur.',
          src: REGION_TRANS,
        },
        {
          q: 'Quel type d’espace l’Alsace et ses voisins forment-ils ?',
          a: 'une région transfrontalière',
          wrong: [
            { label: 'une région ultrapériphérique', why: 'L’Alsace n’est pas éloignée du continent.' },
            { label: 'un espace sans relations avec l’étranger', why: 'Le texte décrit des projets communs.' },
            { label: 'une zone économique exclusive', why: 'Cette zone concerne la mer.' },
          ],
          quote: G_REGION_TRANS,
          montre: 'Observe les liens entre les deux côtés de la frontière.',
          explain: 'Retiens que des régions voisines qui coopèrent forment une région transfrontalière.',
          src: REGION_TRANS,
        },
      ],
    },
  ],
};

// ——— Notion 2 : les capitales ———

const paysDe = (zone: string): Pays3e => {
  const p = PAYS_3E.find((x) => x.zone === zone);
  if (!p) throw new Error(`Pays inconnu : ${zone}`);
  return p;
};

const parZone = (zones: string): Pays3e[] => zones.split(' ').map(paysDe);

/** Capitales connues (voisins et grands pays), puis intermédiaires, puis rares. */
export const CONNUS = parZone('deu esp ita bel prt grc irl');
export const INTERMEDIAIRES = parZone('pol aut nld swe dnk hun cze rou bgr fin hrv');
export const RARES = parZone('cyp est lva ltu svk svn mlt');

const capitaleDe = (p: Pays3e) => `${p.capitale} est la capitale ${p.de}.`;
const situer = (p: Pays3e) => `Place d’abord ${p.article} sur la carte de l’Europe.`;
const retenir = (p: Pays3e) => `Retiens ceci : ${capitaleDe(p)}`;

/** Trois autres pays du groupe, les voisins de liste d’abord mélangés. */
const autres = (rng: Rng, pool: readonly Pays3e[], sauf: Pays3e) =>
  rng.shuffle(pool.filter((x) => x !== sauf)).slice(0, 3);

const faitCapitale = (rng: Rng, p: Pays3e, pool: readonly Pays3e[]): Fait => ({
  q: `Quelle est la capitale ${p.de} ?`,
  a: p.capitale,
  wrong: autres(rng, pool, p).map((o) => ({ label: o.capitale, why: capitaleDe(o) })),
  gap: [`La capitale ${p.de} est `, '.', p.ecritures],
  quote: p.citationCapitale,
  montre: situer(p),
  explain: retenir(p),
  src: `ue-pays-${p.zone}`,
});

/** Question sans proposition : les pièges sont deux autres capitales (La Haye pour les Pays-Bas). */
function libreCapitale(rng: Rng, p: Pays3e): Libre {
  const pieges = autres(rng, [...RARES, ...INTERMEDIAIRES], p)
    .slice(0, 2)
    .map((o) => ({ text: o.capitale, why: capitaleDe(o) }));
  if (p.zone === 'nld') {
    pieges[0] = { text: 'La Haye', why: 'Le gouvernement siège à La Haye, mais la capitale est Amsterdam.' };
  }
  return {
    q: `quelle est la capitale ${p.de} ?`,
    accepted: p.ecritures,
    traps: pieges,
    quote: p.citationCapitale,
    montre: situer(p),
    explain: retenir(p),
    src: `ue-pays-${p.zone}`,
  };
}

const paireCapitale = (p: Pays3e) => [p.nom, p.capitale] as const;

const [POL, AUT, HUN, SWE, DNK, BEL] = parZone('pol aut hun swe dnk bel') as [
  Pays3e,
  Pays3e,
  Pays3e,
  Pays3e,
  Pays3e,
  Pays3e,
];
const [EST, LVA, LTU, SVK, SVN] = parZone('est lva ltu svk svn') as [Pays3e, Pays3e, Pays3e, Pays3e, Pays3e];
const NLD = paysDe('nld');

/** Question d’un texte à lire : quelle ville répond, parmi des capitales de la même zone. */
const etape = (q: string, bon: Pays3e, faux: readonly Pays3e[], montre: string) => ({
  q,
  a: bon.capitale,
  wrong: faux.map((o) => ({ label: o.capitale, why: capitaleDe(o) })),
  quote: bon.citationCapitale,
  montre,
  explain: retenir(bon),
  src: `ue-pays-${bon.zone}`,
});

const docsCapitales: Notion['docs'] = [
  {
    title: 'Un reportage en trois étapes',
    lines: [
      'Une journaliste part de Paris.',
      'Elle se rend d’abord dans la capitale de la Pologne.',
      'Elle gagne ensuite la capitale de l’Autriche.',
      'Elle finit dans la capitale de la Hongrie.',
    ],
    qs: [
      etape(
        'Dans quelle ville arrive-t-elle d’abord ?',
        POL,
        [AUT, HUN, SWE],
        'Lis la deuxième ligne : repère le pays.',
      ),
      etape(
        'Dans quelle ville se rend-elle en deuxième ?',
        AUT,
        [POL, HUN, DNK],
        'Lis la troisième ligne : repère le pays.',
      ),
      etape(
        'Dans quelle ville termine-t-elle son reportage ?',
        HUN,
        [AUT, POL, BEL],
        'Lis la dernière ligne : repère le pays.',
      ),
    ],
  },
  {
    title: 'La tournée des Baltes',
    lines: [
      'Un orchestre joue dans les trois pays baltes de l’Union.',
      'Premier concert : la capitale de l’Estonie.',
      'Deuxième concert : la capitale de la Lettonie.',
      'Dernier concert : la capitale de la Lituanie.',
    ],
    qs: [
      etape(
        'Dans quelle ville a lieu le premier concert ?',
        EST,
        [LVA, LTU, SVK],
        'Repère le pays du premier concert.',
      ),
      etape(
        'Dans quelle ville a lieu le deuxième concert ?',
        LVA,
        [EST, LTU, SVN],
        'Repère le pays du deuxième concert.',
      ),
      etape(
        'Dans quelle ville a lieu le dernier concert ?',
        LTU,
        [LVA, EST, SVK],
        'Repère le pays du dernier concert.',
      ),
    ],
  },
  {
    title: 'Un échange scolaire',
    lines: [
      'Des élèves correspondent avec trois classes.',
      'La première classe habite la capitale de la Slovénie.',
      'La deuxième habite la capitale de la Slovaquie.',
      'La troisième habite la ville où siège le gouvernement néerlandais, qui n’est pas la capitale.',
    ],
    qs: [
      etape('Où habite la première classe ?', SVN, [SVK, LVA, EST], 'Repère le pays de la première classe.'),
      etape('Où habite la deuxième classe ?', SVK, [SVN, LTU, HUN], 'Repère le pays de la deuxième classe.'),
      {
        q: 'Où habite la troisième classe ?',
        a: 'La Haye',
        wrong: [
          { label: 'Amsterdam', why: 'Amsterdam est la capitale, mais le gouvernement siège ailleurs.' },
          { label: 'Bruxelles', why: 'Bruxelles est la capitale de la Belgique.' },
          { label: 'Copenhague', why: 'Copenhague est la capitale du Danemark.' },
        ],
        quote: NLD.citationCapitale,
        montre: 'Lis bien : on cherche la ville du gouvernement, pas la capitale.',
        explain: 'Retiens qu’aux Pays-Bas, le Parlement et le gouvernement siègent à La Haye.',
        src: 'ue-pays-nld',
      },
    ],
  },
];

const capitales: Notion = {
  classe: CLASSE,
  id: 'g3-ue-capitales',
  title: 'Les capitales de l’Union européenne',
  hint: 'Situe le pays sur la carte de l’Europe, puis pense à sa grande ville de pouvoir.',
  memo: [
    'Chaque **État membre** de l’Union européenne a une **capitale**.',
    'Pour les retenir, classe les pays par région : nord, sud, est et ouest.',
    'Au brevet, évite de confondre la capitale avec la ville la plus célèbre.',
  ],
  faits: [...CONNUS, ...INTERMEDIAIRES].map((p) => faitCapitale(createRng(0), p, PAYS_3E)),
  paires3: parZone('deu esp ita').map(paireCapitale),
  paires5: [EST, LVA, LTU, SVK, SVN].map(paireCapitale),
  libres: [...RARES, NLD].map((p) => libreCapitale(createRng(0), p)),
  docs: docsCapitales,
};

function capitalesAu(rng: Rng, level: number): Notion {
  const pool = level === 1 ? CONNUS : INTERMEDIAIRES;
  const faux = level === 1 ? CONNUS : [...CONNUS, ...INTERMEDIAIRES];
  return {
    ...capitales,
    faits: pool.map((p) => faitCapitale(rng, p, faux)),
    paires3: rng
      .shuffle([...CONNUS, ...INTERMEDIAIRES])
      .slice(0, 3)
      .map(paireCapitale),
    paires5: rng
      .shuffle([...RARES, NLD, ...INTERMEDIAIRES.filter((p) => p !== NLD).slice(-2)])
      .slice(0, 5)
      .map(paireCapitale),
    libres: [...RARES, NLD].map((p) => libreCapitale(rng, p)),
  };
}

// ——— Notion 3 : la zone euro et les monnaies ———

export const HORS_EURO = parZone('cze dnk hun pol rou swe');
export const EN_EURO = parZone('fra deu esp ita bel prt grc irl aut nld fin bgr hrv est lva ltu svk svn cyp mlt lux');

/** « La Pologne » en tête de phrase. */
const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const raisonHorsEuro = (p: Pays3e) => `${maj(p.article)} a gardé sa propre monnaie : ${p.determinant} ${p.monnaie}.`;
/** Accord du verbe avec « les Pays-Bas ». */
const raisonEuro = (p: Pays3e) => `${maj(p.article)} ${p.zone === 'nld' ? 'utilisent' : 'utilise'} l’euro.`;

const faitSansEuro = (rng: Rng, p: Pays3e): Fait => ({
  q: 'Lequel de ces États membres n’utilise pas l’euro ?',
  a: p.article,
  wrong: rng
    .shuffle(EN_EURO)
    .slice(0, 3)
    .map((o) => ({ label: o.article, why: raisonEuro(o) })),
  gap: [`La monnaie ${p.de} est ${p.determinant} `, '.', p.monnaies],
  quote: p.citationMonnaie,
  montre: 'Rappelle-toi quels pays gardent leur monnaie nationale.',
  explain: `Retiens que ${p.article} garde ${p.determinant} ${p.monnaie}.`,
  src: `ue-pays-${p.zone}`,
});

const faitAvecEuro = (rng: Rng, p: Pays3e): Fait => ({
  q: 'Lequel de ces États membres utilise l’euro ?',
  a: p.article,
  wrong: rng
    .shuffle(HORS_EURO)
    .slice(0, 3)
    .map((o) => ({ label: o.article, why: raisonHorsEuro(o) })),
  gap: [`La monnaie ${p.de} est l’`, '.', ['euro']],
  quote: p.citationMonnaie,
  montre: 'Rappelle-toi quels pays ont adopté la monnaie commune.',
  explain: `Retiens que ${p.article} ${p.zone === 'nld' ? 'font' : 'fait'} partie de la zone euro.`,
  src: `ue-pays-${p.zone}`,
});

const faitsGenerauxEuro: readonly Fait[] = [
  {
    q: 'Combien d’États membres utilisent l’euro ?',
    a: '21',
    wrong: [
      { label: '27', why: '27 est le nombre total d’États membres.' },
      { label: '6', why: 'Six pays de l’Union n’ont justement pas l’euro.' },
      { label: '15', why: 'La zone euro s’est élargie bien au-delà.' },
    ],
    gap: ['L’euro est la monnaie officielle de ', ' États membres.', ['21', 'vingt et un', 'vingt-et-un']],
    quote: U_EURO_21,
    montre: 'Distingue le total des membres et ceux qui ont l’euro.',
    explain: 'Retiens que 21 des 27 États membres utilisent l’euro.',
    src: EURO_PAYS,
  },
  {
    q: 'Comment appelle-t-on l’ensemble des États membres qui utilisent l’euro ?',
    a: 'la zone euro',
    wrong: [
      { label: 'l’espace Schengen', why: 'Schengen concerne les contrôles aux frontières.' },
      { label: 'le Conseil de l’Europe', why: 'Ce nom ne désigne pas la monnaie commune.' },
      { label: 'la dorsale européenne', why: 'La dorsale décrit une zone très peuplée.' },
    ],
    gap: ['Les États membres qui utilisent l’euro forment la ', ' euro.', ['zone']],
    choix: ['zone', 'dorsale', 'région'],
    quote: U_EURO_21,
    montre: 'Cherche l’expression formée avec le nom de la monnaie.',
    explain: 'Retiens que ces pays forment la zone euro.',
    src: EURO_PAYS,
  },
  {
    q: 'Quelle institution gère l’euro ?',
    a: 'la Banque centrale européenne',
    wrong: [
      { label: 'le Parlement européen', why: 'Le Parlement ne gère pas la monnaie au quotidien.' },
      { label: 'la Banque de France, seule', why: 'Une monnaie commune a une institution commune à ces pays.' },
      { label: 'le Conseil de sécurité de l’ONU', why: 'Ce conseil s’occupe de paix et de sécurité.' },
    ],
    gap: ['La Banque ', ' européenne gère l’euro.', ['centrale']],
    choix: ['centrale', 'nationale', 'mondiale'],
    quote: U_BCE,
    montre: 'Cherche une banque commune aux pays de l’euro.',
    explain: 'Retiens que la Banque centrale européenne gère la monnaie.',
    src: EURO,
  },
  {
    q: 'Quel avantage l’euro apporte-t-il aux voyageurs de la zone euro ?',
    a: 'comparer les prix et éviter les frais de change',
    wrong: [
      { label: 'voyager sans carte d’identité partout', why: 'La monnaie ne remplace pas les papiers.' },
      {
        label: 'payer le même prix dans tous les magasins',
        why: 'Les prix restent différents, mais faciles à comparer.',
      },
      { label: 'parler la même langue', why: 'Une monnaie ne change pas les langues.' },
    ],
    gap: ['L’euro permet de comparer les prix et d’éviter les frais de ', '.', ['change']],
    choix: ['change', 'douane', 'vote'],
    quote: U_EURO_PRIX,
    montre: 'Imagine un trajet entre deux pays qui ont la même monnaie.',
    explain: 'Retiens qu’on ne change plus d’argent et qu’on compare les prix.',
    src: EURO_PAYS,
  },
];

const paireMonnaie = (p: Pays3e) => [p.nom, p.monnaie] as const;

const libresEuro: readonly Libre[] = [
  ...HORS_EURO.map((p): Libre => ({
    q: `quelle est la monnaie ${p.de} ?`,
    accepted: [...p.monnaies, ...p.monnaies.map((m) => `${p.determinant} ${m}`)],
    traps: [
      { text: 'euro', why: `${maj(p.article)} n’a pas adopté l’euro.` },
      { text: 'l’euro', why: `${maj(p.article)} n’a pas adopté l’euro.` },
    ],
    quote: p.citationMonnaie,
    montre: 'Rappelle-toi que ce pays n’est pas dans la zone euro.',
    explain: `Retiens que la monnaie ${p.de} est ${p.determinant} ${p.monnaie}.`,
    src: `ue-pays-${p.zone}`,
  })),
  {
    q: 'quel État membre bénéficie d’une clause qui lui permet de ne pas adopter l’euro ?',
    accepted: ['Danemark', 'le Danemark'],
    traps: [
      { text: 'Suède', why: 'La Suède s’est engagée à adopter l’euro sous conditions.' },
      { text: 'Pologne', why: 'La Pologne doit adopter l’euro quand elle remplira les conditions.' },
    ],
    quote: U_EURO_DANEMARK,
    montre: 'Cherche le pays du Nord qui a négocié une exception.',
    explain: 'Retiens que le Danemark a gardé sa monnaie grâce à une clause d’exemption.',
    src: EURO_PAYS,
  },
  {
    q: 'en quelle année la Bulgarie est-elle entrée dans la zone euro ? Écris l’année.',
    accepted: ['2026', 'en 2026'],
    traps: [
      { text: '2007', why: '2007 est l’année de son entrée dans l’Union européenne.' },
      { text: '1999', why: '1999 est l’année du lancement de l’euro.' },
    ],
    quote: 'Zone euro: membre depuis le 1er janvier 2026',
    montre: 'Distingue l’entrée dans l’Union et l’entrée dans la zone euro.',
    explain: 'Retiens que la Bulgarie a rejoint la zone euro le 1er janvier 2026.',
    src: 'ue-pays-bgr',
  },
];

const [CZE, ROU] = parZone('cze rou') as [Pays3e, Pays3e];

const docsEuro: Notion['docs'] = [
  {
    title: 'Un voyage en train',
    lines: [
      'Une voyageuse part de Paris avec des billets en euros.',
      'Elle s’arrête à Berlin, puis à Varsovie.',
      'Son voyage se termine à Vienne.',
    ],
    qs: [
      {
        q: 'Dans quelle ville doit-elle prévoir une autre monnaie ?',
        a: 'à Varsovie',
        wrong: [
          { label: 'à Berlin', why: 'L’Allemagne utilise l’euro.' },
          { label: 'à Vienne', why: 'L’Autriche utilise l’euro.' },
          { label: 'à Paris', why: 'La France utilise l’euro.' },
        ],
        quote: POL.citationMonnaie,
        montre: 'Associe chaque ville à son pays, puis à sa monnaie.',
        explain: 'Retiens que Varsovie est en Pologne, pays du zloty.',
        src: 'ue-pays-pol',
      },
      {
        q: 'Quelle monnaie doit-elle prévoir pour la seule ville hors de la zone euro ?',
        a: 'le zloty',
        wrong: [
          { label: 'le forint', why: 'Le forint est la monnaie de la Hongrie.' },
          { label: 'la couronne tchèque', why: 'C’est la monnaie de la Tchéquie.' },
          { label: 'le leu', why: 'Le leu est la monnaie de la Roumanie.' },
        ],
        quote: POL.citationMonnaie,
        montre: 'Trouve la ville hors zone euro, puis sa monnaie.',
        explain: 'Retiens que la Pologne paie en zloty.',
        src: 'ue-pays-pol',
      },
      {
        q: 'Pourquoi n’a-t-elle pas besoin de changer ses euros à Vienne ?',
        a: 'l’Autriche est dans la zone euro',
        wrong: [
          { label: 'l’Autriche est hors de l’Union', why: 'L’Autriche est un État membre.' },
          { label: 'tous les pays d’Europe ont l’euro', why: 'Plusieurs pays gardent leur monnaie.' },
          { label: 'Vienne est en France', why: 'Vienne est la capitale de l’Autriche.' },
        ],
        quote: AUT.citationMonnaie,
        montre: 'Cherche le pays dont Vienne est la capitale.',
        explain: 'Retiens que l’Autriche utilise l’euro comme la France.',
        src: 'ue-pays-aut',
      },
    ],
  },
  {
    title: 'Les achats d’une association',
    lines: [
      'Une association achète du matériel à Prague et à Stockholm.',
      'Elle en achète aussi à Madrid.',
      'Elle veut limiter les frais de change.',
    ],
    qs: [
      {
        q: 'Dans quelle ville paie-t-elle sans changer de monnaie, depuis la France ?',
        a: 'à Madrid',
        wrong: [
          { label: 'à Prague', why: 'La Tchéquie utilise la couronne tchèque.' },
          { label: 'à Stockholm', why: 'La Suède utilise la couronne suédoise.' },
          { label: 'dans les trois villes', why: 'Deux de ces pays ont leur propre monnaie.' },
        ],
        quote: U_EURO_PRIX,
        montre: 'Repère le seul pays de la zone euro.',
        explain: 'Retiens que l’Espagne utilise l’euro : aucun change à payer.',
        src: EURO_PAYS,
      },
      {
        q: 'Quelle monnaie faut-il prévoir pour payer à Prague ?',
        a: 'la couronne tchèque',
        wrong: [
          { label: 'la couronne suédoise', why: 'C’est la monnaie de la Suède.' },
          { label: 'le forint', why: 'Le forint est la monnaie de la Hongrie.' },
          { label: 'l’euro', why: 'La Tchéquie n’a pas encore adopté l’euro.' },
        ],
        quote: CZE.citationMonnaie,
        montre: 'Trouve le pays dont Prague est la capitale.',
        explain: 'Retiens que Prague est en Tchéquie, pays de la couronne tchèque.',
        src: 'ue-pays-cze',
      },
      {
        q: 'Quelle situation la Suède connaît-elle vis-à-vis de l’euro ?',
        a: 'elle s’est engagée à l’adopter, sous conditions',
        wrong: [
          { label: 'elle a une clause d’exemption', why: 'Cette clause concerne le Danemark.' },
          { label: 'elle l’utilise depuis 1999', why: 'La Suède utilise la couronne suédoise.' },
          { label: 'elle n’est pas dans l’Union', why: 'La Suède est un État membre.' },
        ],
        quote: SWE.citationMonnaie,
        montre: 'Compare la Suède et le Danemark.',
        explain: 'Retiens que la Suède doit adopter l’euro dès qu’elle remplira les conditions.',
        src: 'ue-pays-swe',
      },
    ],
  },
  {
    title: 'La carte postale',
    lines: [
      'Un lycéen envoie des cartes de trois voyages.',
      'La première vient de Copenhague.',
      'La deuxième vient de Bucarest.',
      'La troisième vient de Sofia, en 2026.',
    ],
    qs: [
      {
        q: 'Dans quelle ville a-t-il payé en euros ?',
        a: 'à Sofia',
        wrong: [
          { label: 'à Copenhague', why: 'Le Danemark garde la couronne danoise.' },
          { label: 'à Bucarest', why: 'La Roumanie utilise le leu.' },
          { label: 'dans aucune des trois', why: 'L’un de ces pays a rejoint la zone euro.' },
        ],
        quote: 'Zone euro: membre depuis le 1er janvier 2026',
        montre: 'Pense au pays entré le plus récemment dans la zone euro.',
        explain: 'Retiens que la Bulgarie, dont Sofia est la capitale, utilise l’euro depuis 2026.',
        src: 'ue-pays-bgr',
      },
      {
        q: 'Quelle monnaie utilise-t-il à Copenhague ?',
        a: 'la couronne danoise',
        wrong: [
          { label: 'la couronne suédoise', why: 'C’est la monnaie de la Suède.' },
          { label: 'l’euro', why: 'Le Danemark n’a pas adopté l’euro.' },
          { label: 'le zloty', why: 'Le zloty est la monnaie de la Pologne.' },
        ],
        quote: DNK.citationMonnaie,
        montre: 'Trouve le pays dont Copenhague est la capitale.',
        explain: 'Retiens que le Danemark paie en couronne danoise.',
        src: 'ue-pays-dnk',
      },
      {
        q: 'Quelle monnaie utilise-t-il à Bucarest ?',
        a: 'le leu',
        wrong: [
          { label: 'le forint', why: 'Le forint est la monnaie de la Hongrie.' },
          { label: 'l’euro', why: 'La Roumanie n’a pas encore adopté l’euro.' },
          { label: 'la couronne tchèque', why: 'C’est la monnaie de la Tchéquie.' },
        ],
        quote: ROU.citationMonnaie,
        montre: 'Trouve le pays dont Bucarest est la capitale.',
        explain: 'Retiens que la Roumanie paie en leu.',
        src: 'ue-pays-rou',
      },
    ],
  },
];

/** Données complètes de la notion (sources) ; le tirage choisit pays et propositions. */
function euroAu(rng: Rng, level: number): Notion {
  const nationales = rng.shuffle(HORS_EURO);
  const avec = rng.shuffle(EN_EURO).slice(0, 4);
  // Niveaux 1 et 2 : reconnaître ; niveau 3 : écrire une monnaie ou un mot de la zone euro.
  const faits =
    level === 3
      ? [...HORS_EURO.map((p) => faitSansEuro(rng, p)), ...faitsGenerauxEuro]
      : [
          ...nationales.map((p) => faitSansEuro(rng, p)),
          ...avec.map((p) => faitAvecEuro(rng, p)),
          ...faitsGenerauxEuro,
        ];
  return {
    ...euroBase,
    faits,
    paires3: nationales.slice(0, 3).map(paireMonnaie),
    paires5: [
      ...nationales.slice(0, 4).map(paireMonnaie),
      [rng.pick(EN_EURO.filter((p) => p.zone !== 'fra')).nom, 'euro'] as const,
    ],
  };
}

const euroBase: Notion = {
  classe: CLASSE,
  id: 'g3-ue-euro',
  title: 'La zone euro et les monnaies de l’Union',
  hint: 'Demande-toi si le pays a adopté la monnaie commune ou gardé la sienne.',
  memo: [
    'Les pays de la **zone euro** partagent une **monnaie unique**.',
    'Être **État membre** ne veut pas toujours dire utiliser l’euro : certains pays gardent leur monnaie.',
    'Au brevet, distingue bien Union européenne, zone euro et espace Schengen.',
  ],
  faits: [
    ...HORS_EURO.map((p) => faitSansEuro(createRng(0), p)),
    ...EN_EURO.map((p) => faitAvecEuro(createRng(0), p)),
    ...faitsGenerauxEuro,
  ],
  paires3: HORS_EURO.slice(0, 3).map(paireMonnaie),
  paires5: HORS_EURO.slice(0, 5).map(paireMonnaie),
  libres: libresEuro,
  docs: docsEuro,
};

// ——— Notion 4 : la France et l’Europe dans le monde ———

const monde: Notion = {
  classe: CLASSE,
  id: 'g3-france-europe-monde',
  title: 'La France et l’Europe dans le monde',
  hint: 'Classe l’exemple : économie, diplomatie, culture ou espace maritime.',
  memo: [
    'La **puissance** est la capacité à imposer ses choix ; le **soft power** les fait accepter sans contrainte.',
    'La France et l’Europe pèsent par l’économie, la diplomatie et la culture : pense à la **francophonie**.',
    'Au brevet, cite toujours un exemple concret pour chaque forme d’influence.',
  ],
  faits: [
    {
      q: 'Par quelles formes d’influence la France et l’Europe pèsent-elles dans le monde ?',
      a: 'culturelle, géopolitique et économique',
      wrong: [
        { label: 'uniquement militaire', why: 'L’influence passe aussi par la culture et l’économie.' },
        { label: 'uniquement sportive', why: 'Le sport ne résume pas la place d’un pays.' },
        { label: 'uniquement climatique', why: 'Le climat n’est pas une forme d’influence choisie ici.' },
      ],
      gap: [
        'On étudie l’influence culturelle, géopolitique et ',
        ' de la France et de l’Europe.',
        ['économique', 'economique'],
      ],
      choix: ['économique', 'médicale', 'sportive'],
      quote: P_INFLUENCE,
      montre: 'Pense à trois domaines : les idées, les États et l’argent.',
      explain: 'Retiens les trois : culturelle, géopolitique et économique.',
    },
    {
      q: 'Parmi ces pays, lequel est membre permanent du Conseil de sécurité de l’ONU ?',
      a: 'la France',
      wrong: [
        { label: 'l’Allemagne', why: 'L’Allemagne n’est pas l’un des cinq membres permanents.' },
        { label: 'l’Italie', why: 'L’Italie n’est pas l’un des cinq membres permanents.' },
        { label: 'l’Espagne', why: 'L’Espagne n’est pas l’un des cinq membres permanents.' },
      ],
      gap: ['La ', ' est l’un des cinq membres permanents du Conseil de sécurité de l’ONU.', ['France']],
      choix: ['France', 'Belgique', 'Pologne'],
      quote: O_PERMANENTS,
      montre: 'Pense aux cinq sièges permanents, dont un seul pays de l’Union.',
      explain: 'Retiens que la France siège en permanence au Conseil de sécurité.',
      src: ONU,
    },
    {
      q: 'Qu’est-ce que la puissance, en géographie ?',
      a: 'la capacité d’un acteur à imposer ses choix aux autres',
      wrong: [
        { label: 'la superficie d’un pays, et rien d’autre', why: 'La taille ne suffit pas à faire la puissance.' },
        { label: 'le nombre de langues parlées', why: 'Ce nombre ne définit pas la puissance.' },
        { label: 'l’altitude de ses montagnes', why: 'Le relief ne donne pas le pouvoir de décider.' },
      ],
      gap: ['La ', ' est la capacité d’un acteur à imposer ses choix aux autres.', ['puissance']],
      choix: ['puissance', 'frontière', 'monnaie'],
      quote: G_PUISSANCE,
      montre: 'Cherche le lien entre un acteur et les autres.',
      explain: 'Retiens qu’un acteur puissant peut faire accepter ses choix.',
      src: PUISSANCE,
    },
    {
      q: 'Que désigne le soft power, ou puissance douce ?',
      a: 'une influence sans contrainte, par exemple culturelle',
      wrong: [
        { label: 'la force des armées', why: 'La force militaire relève de la puissance dure.' },
        { label: 'les sanctions économiques', why: 'Les sanctions contraignent : ce n’est pas la douceur.' },
        { label: 'la surface d’un territoire', why: 'La surface n’est pas une façon d’influencer.' },
      ],
      gap: ['Le soft power, ou puissance ', ', agit sans contrainte, par exemple par la culture.', ['douce']],
      choix: ['douce', 'militaire', 'dure'],
      quote: G_SOFT,
      montre: 'Compare la séduction et la force.',
      explain: 'Retiens que la puissance douce séduit au lieu de forcer.',
      src: SOFT,
    },
    {
      q: 'Qu’est-ce que la francophonie ?',
      a: 'l’ensemble des personnes qui parlent français',
      wrong: [
        { label: 'l’ensemble des pays de la zone euro', why: 'La monnaie ne définit pas la francophonie.' },
        { label: 'la liste des capitales d’Europe', why: 'La francophonie concerne une langue.' },
        { label: 'les seuls habitants de la France', why: 'On parle français sur plusieurs continents.' },
      ],
      gap: ['L’ensemble des locuteurs du français forme la ', '.', ['francophonie']],
      choix: ['francophonie', 'diplomatie', 'mondialisation'],
      quote: G_FRANCOPHONIE,
      montre: 'Cherche le mot construit sur « franco » et « parler ».',
      explain: 'Retiens que la francophonie réunit ceux qui parlent français.',
      src: FRANCOPHONIE,
    },
    {
      q: 'Dans le commerce mondial, quelle place l’Union occupe-t-elle pour les biens manufacturés et les services ?',
      a: 'le premier exportateur mondial',
      wrong: [
        { label: 'le deuxième exportateur mondial', why: 'Pour ces produits, elle occupe la première place.' },
        { label: 'un acheteur qui ne vend presque rien', why: 'L’Union vend beaucoup au reste du monde.' },
        {
          label: 'un vendeur de matières premières seulement',
          why: 'Elle exporte des produits fabriqués et des services.',
        },
      ],
      gap: ['L’Union européenne est le plus grand ', ' mondial de biens manufacturés et de services.', ['exportateur']],
      choix: ['exportateur', 'emprunteur', 'pollueur'],
      quote: U_EXPORT,
      montre: 'Pense à ce que l’Union vend hors de ses frontières.',
      explain: 'Retiens que l’Union est une grande puissance commerciale.',
      src: FAITS_UE,
    },
    {
      q: 'Quel est le rang touristique de l’Union européenne dans le monde ?',
      a: 'la première destination touristique',
      wrong: [
        { label: 'la deuxième destination touristique', why: 'Aucune destination ne la devance.' },
        { label: 'la troisième destination touristique', why: 'Elle arrive en tête.' },
        {
          label: 'la quatrième destination touristique',
          why: 'Elle reçoit 40 % des visiteurs internationaux : elle est en tête.',
        },
      ],
      gap: ['L’Union européenne est la ', ' destination touristique au monde.', ['première', 'premiere', '1re']],
      choix: ['première', 'deuxième', 'dernière'],
      quote: U_TOURISME,
      montre: 'Imagine le nombre de visiteurs qui viennent en Europe.',
      explain: 'Retiens que l’Europe attire une très grande part des visiteurs étrangers.',
      src: FAITS_UE,
    },
    {
      q: 'Quel pays possède une zone économique exclusive plus vaste que celle de la France ?',
      a: 'les États-Unis',
      wrong: [
        { label: 'la Chine', why: 'La Chine n’a pas la première ZEE du monde.' },
        { label: 'l’Allemagne', why: 'L’Allemagne n’a pas la première ZEE du monde.' },
        { label: 'le Brésil', why: 'Le Brésil cherche à agrandir sa ZEE : il n’est pas le premier.' },
      ],
      gap: [
        'La France possède la deuxième zone économique exclusive du monde, derrière les ',
        '.',
        ['États-Unis', 'Etats-Unis', 'États Unis', 'Etats Unis', 'USA'],
      ],
      quote: G_ZEE_RANG,
      montre: 'Pense à la plus vaste zone de mer réservée à un seul État.',
      explain: 'Retiens que la ZEE française vient en deuxième position, surtout grâce à l’outre-mer.',
      src: ZEE,
    },
    {
      q: 'Quel rôle les pays de l’Union jouent-ils dans l’aide humanitaire mondiale ?',
      a: 'ils comptent parmi les principaux donateurs',
      wrong: [
        { label: 'ils ne donnent aucune aide', why: 'L’Union secourt des populations dans le monde entier.' },
        { label: 'ils n’aident que leurs propres habitants', why: 'L’aide va aussi hors d’Europe.' },
        { label: 'ils laissent ce rôle à un seul pays', why: 'Les pays de l’Union agissent ensemble.' },
      ],
      gap: ['Les pays de l’Union sont parmi les principaux ', ' d’aide humanitaire au monde.', ['donateurs']],
      choix: ['donateurs', 'touristes', 'emprunteurs'],
      quote: U_HUMANITAIRE,
      montre: 'Pense aux secours envoyés après une catastrophe.',
      explain: 'Retiens que cette aide fait partie de l’influence européenne.',
      src: HUMANITAIRE,
    },
    {
      q: 'Quel pays est la principale destination des exportations de biens de l’Union ?',
      a: 'les États-Unis',
      wrong: [
        { label: 'la Chine', why: 'La Chine est le premier fournisseur de l’Union, pas son premier client.' },
        { label: 'la Suisse', why: 'La Suisse n’est pas la principale destination.' },
        { label: 'le Japon', why: 'Le Japon n’est pas la principale destination.' },
      ],
      gap: ['La principale destination des biens exportés par l’Union est les ', '.', ['États-Unis', 'Etats-Unis']],
      choix: ['États-Unis', 'Pays-Bas', 'Philippines'],
      quote: U_PARTENAIRES,
      montre: 'Distingue le premier client et le premier fournisseur.',
      explain: 'Retiens que l’Union vend surtout aux États-Unis et achète surtout à la Chine.',
      src: FAITS_UE,
    },
    {
      q: 'Comment l’Union intervient-elle militairement, quand elle le fait ?',
      a: 'avec des forces fournies par les pays de l’Union',
      wrong: [
        { label: 'avec sa propre armée permanente', why: 'L’Union n’a pas d’armée permanente.' },
        { label: 'avec l’armée d’un seul pays, toujours', why: 'Les pays de l’Union contribuent selon les cas.' },
        { label: 'avec des soldats loués à des entreprises', why: 'Les forces viennent des États membres.' },
      ],
      gap: ['L’Union n’a pas d’armée ', ' : ses pays lui fournissent des forces au cas par cas.', ['permanente']],
      choix: ['permanente', 'nationale', 'ancienne'],
      quote: U_ARMEE,
      montre: 'Cherche d’où viennent les soldats.',
      explain: 'Retiens que cette absence d’armée permanente limite la puissance militaire de l’Union.',
      src: ETRANGERE,
    },
    {
      q: 'Quel prix l’Union européenne a-t-elle reçu en 2012 ?',
      a: 'le prix Nobel de la paix',
      wrong: [
        { label: 'le prix Nobel de physique', why: 'Ce prix récompense des découvertes scientifiques.' },
        { label: 'la médaille Fields', why: 'Elle récompense des travaux de mathématiques.' },
        { label: 'le prix Goncourt', why: 'Ce prix récompense un roman.' },
      ],
      gap: ['En 2012, l’Union européenne reçoit le prix Nobel de la ', '.', ['paix']],
      choix: ['paix', 'chimie', 'littérature'],
      quote: U_NOBEL,
      montre: 'Pense au rôle de l’Union après les guerres en Europe.',
      explain: 'Retiens que ce prix salue sa contribution à la paix.',
      src: NOBEL,
    },
  ],
  paires3: [
    ['soft power', 'influence qui séduit sans contraindre'],
    ['francophonie', 'ensemble des personnes parlant français'],
    ['zone économique exclusive', 'mer dont un État exploite seul les ressources'],
  ],
  paires5: [
    ['Conseil de sécurité', 'la France y a un siège permanent'],
    ['aide humanitaire', 'l’Union compte parmi les grands donateurs'],
    ['commerce', 'l’Union négocie d’une seule voix'],
    ['délégations de l’Union', 'réseau diplomatique dans le monde'],
    ['prix Nobel de la paix', 'récompense reçue par l’Union en 2012'],
  ],
  libres: [
    {
      q: 'comment appelle-t-on l’influence d’un pays qui séduit sans contraindre ? Écris le mot anglais ou français.',
      accepted: ['soft power', 'le soft power', 'softpower', 'soft-power', 'puissance douce', 'la puissance douce'],
      traps: [
        { text: 'hard power', why: 'C’est la puissance qui contraint.' },
        { text: 'puissance militaire', why: 'La force armée ne repose pas sur la séduction.' },
      ],
      quote: G_SOFT,
      montre: 'Pense au contraire de la puissance qui force.',
      explain: 'Retiens ce terme pour la culture, la langue et l’image d’un pays.',
      src: SOFT,
    },
    {
      q: 'comment appelle-t-on l’ensemble des personnes qui parlent français ?',
      accepted: ['francophonie', 'la francophonie', 'les francophones', 'francophones'],
      traps: [
        { text: 'francophilie', why: 'La francophilie est un goût pour la France.' },
        { text: 'mondialisation', why: 'La mondialisation est un processus d’échanges à l’échelle du monde.' },
      ],
      quote: G_FRANCOPHONIE,
      montre: 'Pars du mot « francophone » pour trouver le nom.',
      explain: 'Retiens que ce mot désigne les locuteurs du français.',
      src: FRANCOPHONIE,
    },
    {
      q: 'quel sigle désigne la zone de mer où un État est seul à exploiter les ressources ?',
      accepted: [
        'ZEE',
        'la ZEE',
        'une ZEE',
        'zone économique exclusive',
        'la zone économique exclusive',
        'zone economique exclusive',
      ],
      traps: [
        { text: 'ONU', why: 'L’ONU est l’Organisation des Nations unies.' },
        { text: 'eaux territoriales', why: 'Les eaux territoriales sont plus proches des côtes.' },
      ],
      quote: G_ZEE,
      montre: 'Pense aux trois lettres de cette zone maritime.',
      explain: 'Retiens que la ZEE s’étend entre les eaux territoriales et la haute mer.',
      src: ZEE,
    },
    {
      q: 'quel prix l’Union européenne a-t-elle reçu en 2012 pour sa contribution à la paix ?',
      accepted: [
        'prix Nobel de la paix',
        'le prix Nobel de la paix',
        'Nobel de la paix',
        'le Nobel de la paix',
        'prix Nobel',
        'Nobel',
        'le prix Nobel',
      ],
      traps: [
        { text: 'prix Goncourt', why: 'Ce prix récompense un roman.' },
        { text: 'médaille Fields', why: 'Elle récompense des travaux de mathématiques.' },
      ],
      quote: U_NOBEL,
      montre: 'Pense au grand prix international remis à Oslo.',
      explain: 'Retiens que ce prix salue le rôle de l’Union pour la paix.',
      src: NOBEL,
    },
    {
      q: 'quel pays est le premier fournisseur de biens importés par l’Union européenne ?',
      accepted: ['Chine', 'la Chine'],
      traps: [
        { text: 'États-Unis', why: 'Les États-Unis sont la première destination des exportations de l’Union.' },
        { text: 'les États-Unis', why: 'Les États-Unis sont la première destination des exportations de l’Union.' },
      ],
      quote: U_PARTENAIRES,
      montre: 'Distingue les achats de l’Union et ses ventes.',
      explain: 'Retiens que la Chine fournit le plus de biens à l’Union.',
      src: FAITS_UE,
    },
  ],
  docs: [
    {
      title: 'Un navire en mission',
      lines: [
        'Un navire de recherche français travaille autour d’une île du Pacifique.',
        'La zone de mer entourant l’île est réservée à la France pour ses ressources.',
        'Des scientifiques de plusieurs pays y montent à bord.',
      ],
      qs: [
        {
          q: 'Comment s’appelle cette zone de mer réservée ?',
          a: 'une zone économique exclusive',
          wrong: [
            { label: 'un espace Schengen', why: 'Schengen concerne les contrôles aux frontières.' },
            { label: 'une région transfrontalière', why: 'Elle réunit des régions, pas une mer réservée.' },
            { label: 'une dorsale européenne', why: 'La dorsale est une bande peuplée en Europe.' },
          ],
          quote: G_ZEE,
          montre: 'Repère ce qui est réservé : les ressources de la mer.',
          explain: 'Retiens que la ZEE réserve à la France ces ressources.',
          src: ZEE,
        },
        {
          q: 'Quel atout cette île donne-t-elle à la France dans le monde ?',
          a: 'une présence maritime sur un autre océan',
          wrong: [
            { label: 'une frontière avec l’Allemagne', why: 'L’île est dans le Pacifique.' },
            { label: 'un siège au Parlement européen en plus', why: 'Le texte parle d’espace maritime.' },
            { label: 'la fin de ses échanges', why: 'Les échanges se poursuivent avec d’autres pays.' },
          ],
          quote: G_ZEE_RANG,
          montre: 'Pense au rôle de l’outre-mer dans la taille de la ZEE.',
          explain: 'Retiens que l’outre-mer apporte l’essentiel de la ZEE française.',
          src: ZEE,
        },
        {
          q: 'Quelle forme d’influence la venue de scientifiques étrangers illustre-t-elle le mieux ?',
          a: 'une influence par le savoir et les liens avec d’autres pays',
          wrong: [
            { label: 'une conquête par la force', why: 'Personne n’est contraint dans le texte.' },
            { label: 'un embargo commercial', why: 'Aucun commerce n’est interdit.' },
            { label: 'une fermeture de la frontière', why: 'Les scientifiques sont accueillis.' },
          ],
          quote: G_SOFT,
          montre: 'Demande-toi si quelqu’un est forcé ou attiré.',
          explain: 'Retiens qu’attirer sans contraindre relève de la puissance douce.',
          src: SOFT,
        },
      ],
    },
    {
      title: 'Une crise lointaine',
      lines: [
        'Un violent séisme frappe un pays hors d’Europe.',
        'L’Union envoie des vivres et des équipes médicales.',
        'Ses pays membres coordonnent aussi leur réponse diplomatique.',
        'La France participe au débat au Conseil de sécurité de l’ONU.',
      ],
      qs: [
        {
          q: 'Quelle action de l’Union le premier envoi montre-t-il ?',
          a: 'l’aide humanitaire',
          wrong: [
            { label: 'la politique monétaire', why: 'Elle concerne l’euro.' },
            { label: 'une guerre commerciale', why: 'L’Union vient en aide.' },
            { label: 'la libre circulation des touristes', why: 'Il s’agit de secours.' },
          ],
          quote: U_HUMANITAIRE,
          montre: 'Observe ce que l’Union envoie aux victimes.',
          explain: 'Retiens que ses pays sont de grands donateurs d’aide humanitaire.',
          src: HUMANITAIRE,
        },
        {
          q: 'Pourquoi la France peut-elle siéger à ce débat sans élection tous les deux ans ?',
          a: 'elle est membre permanent du Conseil de sécurité',
          wrong: [
            { label: 'elle dirige l’Union européenne', why: 'La présidence du Conseil de l’UE tourne entre les pays.' },
            { label: 'elle est le plus grand pays du monde', why: 'Ce n’est pas le cas.' },
            { label: 'elle utilise l’euro', why: 'La monnaie ne donne pas ce siège.' },
          ],
          quote: O_PERMANENTS,
          montre: 'Distingue siège permanent et siège élu.',
          explain: 'Retiens que la France fait partie des cinq membres permanents.',
          src: ONU,
        },
        {
          q: 'L’Union dispose-t-elle de sa propre armée permanente pour intervenir ?',
          a: 'non, elle fait appel à des forces fournies par ses pays',
          wrong: [
            { label: 'oui, une armée européenne permanente', why: 'L’Union n’a pas d’armée permanente.' },
            { label: 'oui, l’armée de l’ONU lui appartient', why: 'Les Nations unies sont une autre organisation.' },
            { label: 'non, car elle n’agit jamais hors d’Europe', why: 'Elle agit aussi ailleurs dans le monde.' },
          ],
          quote: U_ARMEE,
          montre: 'Cherche qui fournit les forces militaires.',
          explain: 'Retiens que les pays membres fournissent ponctuellement des forces militaires.',
          src: ETRANGERE,
        },
      ],
    },
    {
      title: 'Un salon à l’étranger',
      lines: [
        'Un salon présente à Dakar des livres écrits en français.',
        'Au même moment, l’Union négocie un accord commercial avec un autre pays.',
        'Une délégation de l’Union installée sur place aide les entreprises.',
      ],
      qs: [
        {
          q: 'Quelle forme d’influence le salon du livre illustre-t-il ?',
          a: 'une influence culturelle par la langue',
          wrong: [
            { label: 'une influence militaire', why: 'Un livre n’est pas une arme.' },
            { label: 'un contrôle des frontières', why: 'Le salon fait circuler des idées.' },
            { label: 'une zone maritime réservée', why: 'Le texte ne parle pas de mer.' },
          ],
          quote: G_CULTURE,
          montre: 'Repère ce qui voyage : des livres et une langue.',
          explain: 'Retiens que la langue et les biens culturels renforcent l’influence.',
          src: PUISSANCE,
        },
        {
          q: 'Pourquoi l’Union négocie-t-elle seule au nom de ses membres ?',
          a: 'elle est responsable de leur politique commerciale et pèse davantage',
          wrong: [
            { label: 'ses membres n’ont plus de gouvernement', why: 'Les États gardent leurs gouvernements.' },
            { label: 'chaque pays refuse tout commerce', why: 'L’accord vise justement à commercer.' },
            { label: 'elle remplace l’ONU', why: 'L’ONU est une organisation distincte.' },
          ],
          quote: U_VOIX,
          montre: 'Pense à la force d’une seule voix.',
          explain: 'Retiens qu’en parlant d’une seule voix, l’Union pèse davantage.',
          src: COMMERCE,
        },
        {
          q: 'Quel réseau diplomatique de l’Union la délégation montre-t-elle ?',
          a: 'des délégations présentes dans de nombreux pays',
          wrong: [
            { label: 'un unique bureau à Paris', why: 'Le réseau est mondial.' },
            { label: 'une armée en garnison', why: 'Une délégation est une représentation diplomatique.' },
            { label: 'les seules ambassades de la France', why: 'Il s’agit du service diplomatique de l’Union.' },
          ],
          quote: U_DELEGATIONS,
          montre: 'Cherche où l’Union est représentée.',
          explain: 'Retiens que son service diplomatique compte plus de 140 délégations et bureaux.',
          src: ETRANGERE,
        },
      ],
    },
  ],
};

export const NOTIONS: readonly Notion[] = [territoire, capitales, euroBase, monde];

export const SKILLS: readonly Skill[] = [
  skill(territoire, () => territoire, 'chaque mot à ce qui lui correspond', {
    type: 'usage',
    text: 'L’espace Schengen permet de se déplacer sans contrôle aux frontières.',
    source: FAITS_UE,
    citation: U_SCHENGEN,
  }),
  skill(
    capitales,
    capitalesAu,
    'chaque pays à sa capitale',
    {
      type: 'savais-tu',
      text: 'Aux Pays-Bas, le Parlement et le gouvernement siègent à La Haye, pas dans la capitale.',
      source: 'ue-pays-nld',
      citation: NLD.citationCapitale,
    },
    2,
  ),
  skill(
    euroBase,
    euroAu,
    'chaque pays à sa monnaie',
    {
      type: 'usage',
      text: 'L’euro permet de comparer facilement les prix et d’éviter les frais de change.',
      source: EURO_PAYS,
      citation: U_EURO_PRIX,
    },
    2,
  ),
  skill(monde, () => monde, 'chaque mot à ce qui lui correspond', {
    type: 'savais-tu',
    text: 'La France a la deuxième plus vaste zone de mer réservée du monde, après les États-Unis.',
    source: ZEE,
    citation: G_ZEE_RANG,
  }),
];
