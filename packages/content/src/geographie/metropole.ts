import type { Level, QuestionDraft, Skill, Trap } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { zoneName } from '../cartes.ts';
import { notion, type Notion } from './kit.ts';

/**
 * Sixième, thème 1 « Habiter une métropole » (lot ge-6e-01). Chaque fait cite une source du registre avec sa
 * citation exacte : programme du cycle 3, ressource Éduscol du thème, INSEE, atlas du Centre commun de recherche
 * de la Commission européenne (en anglais), ADEME, CNRTL, Géoconfluences (ENS de Lyon) et notices de la BnF. « La ville de demain », sous-thème du programme, est
 * traitée comme cinquième notion. Les textes à lire du niveau 5 sont écrits pour l’exercice.
 */

const EDUSCOL = 'eduscol-habiter-metropole';
const ATLAS = 'ghsl-atlas-2018';
const VILLE_CENTRE = 'insee-ville-centre';
const BANLIEUE = 'insee-banlieue';
const AIRE = 'insee-aire-attraction';
const TRAVAIL = 'insee-domicile-travail';
const ADEME = 'ademe-trajets';
const NATURE = 'ecologie-nature-ville';
const METROPOLISATION = 'geoconfluences-metropolisation';
const VILLES_MONDIALES = 'geoconfluences-villes-mondiales';
const ILOT = 'geoconfluences-ilot-chaleur';

// Programme du cycle 3.
const P_FONCTIONS =
  'en insistant sur ses fonctions économiques, sociales, politiques et culturelles, sur la variété des espaces qui la composent et les flux qui la parcourent';
const P_HABITANTS =
  'Elle est marquée par la diversité de ses habitants : résidents, migrants pendulaires, touristes, usagers occasionnels la pratiquent différemment et contribuent à la façonner';
const P_PROSPECTIVE = 'dans le cadre d’une initiation à la prospective territoriale, à imaginer la ville du futur';

// Ressource Éduscol « Habiter une métropole ».
const E_DEFINITION = 'métropoles, que l’on peut définir comme de très grandes villes multimillionnaires';
const E_MOITIE = 'plus de la moitié de l’humanité (et probablement les 2/3 en 2050), habite dans des villes';
const E_COMMANDEMENT =
  'la métropole se caractérise par la concentration de fonctions supérieures et de commandement, de revenus et d’emplois';
const E_SURFACE =
  'qui s’accroissent en population mais surtout en surface, intégrant progressivement les espaces périphériques';
const E_MULTIPOLAIRES = 'Ils sont enfin multipolaires, composés de plusieurs centres, dont des centres secondaires';
const E_MOBILITES =
  'Les habitants de la métropole s’appuient sur des moyens de transports et numériques bien développés';
const E_MOTIFS = 'pour toute une palette de motifs, professionnels ou autres';
const E_ENERGIE = 'en termes de coût énergétique posé par l’étalement et les mobilités';
const E_NUISANCES = 'de qualité de l’air, de nuisances liées au bruit';
const E_INEGALITES = 'Des problèmes sociaux, liés à la puissance des inégalités urbaines';
const E_CHOIX = 'la ville de demain résulte d’un certain nombre de choix qui sont faits aujourd’hui';
const E_DURABLE = 'comment penser, construire et gérer la ville durable ?';
const E_UTOPIES =
  'La ville intelligente et connectée, la ville verte et fertile sont autant de nouvelles utopies urbaines';
const E_COMPACTE = 'la ville étalée et de la ville compacte ou verticale';
const E_CITOYENS = 'comprendre le rôle et la place des citoyens dans les choix d’aménagements urbains';

// INSEE.
const I_AGGLO =
  'Lorsqu’une unité urbaine est constituée de plusieurs communes, on la désigne sous le terme d’agglomération multicommunale';
const I_VILLE_CENTRE = 'la commune la plus peuplée, ainsi que cette dernière, sont villes-centres';
const I_BANLIEUE = 'Les communes qui ne sont pas villes-centres constituent la banlieue de l’unité urbaine';
const I_AIRE = 'constitué d’un pôle de population et d’emploi, et d’une couronne qui regroupe les communes';
const I_VOITURE =
  'En 2017, 74 % des actifs en emploi qui déclarent se déplacer pour rejoindre leur lieu de travail utilisent leur voiture, 16 % prennent les transports en commun et 8 % ont recours aux modes de transport doux (6 % à la marche et 2 % au vélo)';
const I_DOUX =
  'Le recours aux modes de transport doux (marche et vélo) est spécifique aux petites et très petites distances';
const I_PARIS =
  'Le recours massif aux transports en commun est très spécifique à l’aire d’attraction de Paris puisque 44 % des actifs en emploi y résidant utilisent métro, bus, tramway, RER ou train pour aller travailler';

// Ministère chargé de la transition écologique, ADEME, CNRTL.
const M_FRAIS =
  'La nature améliore la résilience climatique des villes par le rafraichissement et la limitation des impacts des inondations';
const D_NOUVELLES =
  'de nouvelles mobilités se dessinent, notamment avec le développement des pistes cyclables, du covoiturage, de l’autopartage';
const C_PENDULAIRE = 'Déplacement quotidien entre le domicile et le lieu du travail et vice-versa';
const C_URBANISATION = 'Concentration croissante de la population dans les agglomérations urbaines';
const C_BIDONVILLE = 'habitations de fortune construites à la périphérie de certaines grandes villes';
const C_CITADIN = 'Personne qui habite une ville, qui vit à la ville';
const C_GRATTE_CIEL = 'Immeuble très élevé, comportant de nombreux étages';
const C_PERIURBAIN = 'Situé dans les environs immédiats d’une ville';
const C_ROCADE = 'Voie de circulation rapide contournant ou longeant une agglomération';
const C_DENSITE = 'Nombre d’habitants par unité de surface, généralement le kilomètre carré';

// Géoconfluences (ENS de Lyon).
const G_METROPOLISATION =
  'La métropolisation désigne le processus de concentration de populations, d’activités, de valeur dans des villes de grande taille';
const G_ILOT =
  'La température en ville dépend de la température ambiante de la région, mais elle est augmentée à cause de la forme urbaine, l’architecture, les matériaux utilisés, l’absence de végétalisation';
const G_MATERIAUX = 'les matériaux de construction emmagasinent la chaleur';

// Citations des « sens » (README §9).
const S_2007 =
  'Depuis 2007 en effet, plus de la moitié de l’humanité (et probablement les 2/3 en 2050), habite dans des villes';
const S_AIRE = 'Définit l’étendue de son influence sur les communes environnantes';
const S_BOUGER =
  'Bouger davantage n’est pas seulement bon pour la santé mais cela permet aussi de réduire les émissions de gaz à effet de serre et les pollutions générées par les transports';
const S_GRATTE_CIEL =
  "Calque de l'anglo-amér. sky-scraper « building » (1891 ds NED), lui-même composé de sky « ciel » et de scraper « qui gratte »";

const sansAccents = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '');

/**
 * Écritures acceptées d’une réponse écrite. On donne des formes correctes, avec leur article ; la forme seule et les
 * formes sans accents en sont déduites. La première forme sans article est la réponse montrée à l’élève.
 */
export function ecritures(...formes: string[]): string[] {
  const seules = formes.map((f) => f.replace(/^(?:les?|la|une?|des|du|de) |^l’/, ''));
  return [...new Set([...seules, ...formes].flatMap((t) => [t, sansAccents(t)]))];
}

// ——— Carte : localiser de grandes métropoles (repère de la ressource Éduscol) ———

type Continent = 'asie' | 'amerique-nord' | 'amerique-sud' | 'europe' | 'afrique';

/**
 * Grandes métropoles à situer, d’après l’atlas de la Commission européenne et Géoconfluences ; pays d’après la
 * notice de la BnF.
 */
export const METROPOLES: readonly {
  readonly nom: string;
  readonly notice: string;
  readonly pays: string;
  readonly continent: Continent;
  readonly src: string;
}[] = [
  {
    nom: 'Tokyo',
    notice: 'Tokyo (Japon)',
    pays: 'au Japon',
    continent: 'asie',
    src: 'bnf-tokyo',
  },
  {
    nom: 'Shanghai',
    notice: 'Shanghai (Chine)',
    pays: 'en Chine',
    continent: 'asie',
    src: 'bnf-shanghai',
  },
  {
    nom: 'Jakarta',
    notice: 'Jakarta (Indonésie)',
    pays: 'en Indonésie',
    continent: 'asie',
    src: 'bnf-jakarta',
  },
  {
    nom: 'Séoul',
    notice: 'Séoul (Corée du Sud)',
    pays: 'en Corée du Sud',
    continent: 'asie',
    src: 'bnf-seoul',
  },
  {
    nom: 'Bangkok',
    notice: 'Bangkok (Thaïlande)',
    pays: 'en Thaïlande',
    continent: 'asie',
    src: 'bnf-bangkok',
  },
  {
    nom: 'New York',
    notice: 'New York (New York, États-Unis)',
    pays: 'aux États-Unis',
    continent: 'amerique-nord',
    src: 'bnf-new-york',
  },
  {
    nom: 'Los Angeles',
    notice: 'Los Angeles (Calif., États-Unis)',
    pays: 'aux États-Unis',
    continent: 'amerique-nord',
    src: 'bnf-los-angeles',
  },
  {
    nom: 'São Paulo',
    notice: 'São Paulo (São Paulo, Brésil)',
    pays: 'au Brésil',
    continent: 'amerique-sud',
    src: 'bnf-sao-paulo',
  },
  {
    nom: 'Paris',
    notice: 'Paris (France)',
    pays: 'en France',
    continent: 'europe',
    src: 'bnf-paris',
  },
  {
    nom: 'Londres',
    notice: 'Londres (Royaume-Uni)',
    pays: 'au Royaume-Uni',
    continent: 'europe',
    src: 'bnf-londres',
  },
  {
    nom: 'Le Caire',
    notice: 'Le Caire (Égypte)',
    pays: 'en Égypte',
    continent: 'afrique',
    src: 'bnf-le-caire',
  },
];

const CONTINENTS = ['asie', 'amerique-nord', 'amerique-sud', 'europe', 'afrique', 'oceanie'] as const;
const continent = (id: string) => zoneName('monde', id) ?? id;

const reperage = (m: (typeof METROPOLES)[number]) => [
  `Lis ce qu’écrit la Bibliothèque nationale de France : « ${m.notice} ».`,
  `Repère le pays : ${m.nom} est ${m.pays}.`,
  'Cherche ce pays sur le planisphère, puis nomme son continent.',
  `Retiens la réponse : **${continent(m.continent)}**.`,
];

function carteMetropoles(rng: Rng, level: Level): QuestionDraft | undefined {
  // La carte sert à découvrir et à appliquer (niveaux 1 à 3) : au-delà, on écrit sans carte ni propositions.
  if (level > 3) return undefined;
  const m = rng.pick(METROPOLES);
  const others = rng.shuffle(CONTINENTS.filter((c) => c !== m.continent));
  const why = (z: string) => `Tu as choisi ${continent(z)} : ${m.nom} se trouve sur un autre continent.`;
  const hint = 'Cherche d’abord le pays de cette métropole, puis son continent sur le planisphère.';
  if (level <= 2) {
    return {
      prompt:
        level === 1
          ? `Sur quel continent se trouve **${m.nom}** ?`
          : `Attention aux pièges ! Sur quel continent faut-il placer **${m.nom}** ?`,
      figure: { kind: 'map', map: 'monde' },
      ...choice(
        rng,
        continent(m.continent),
        others.slice(0, level === 1 ? 2 : 3).map((z) => ({ label: continent(z), why: why(z) })),
      ),
      hint,
      steps: reperage(m),
      targetSeconds: 25,
    };
  }
  const traps: Trap[] = others.slice(0, 2).map((z) => ({ zone: z, why: why(z) }));
  return {
    prompt: `Touche sur le planisphère le continent où se trouve **${m.nom}**.`,
    figure: { kind: 'map', map: 'monde' },
    answer: { kind: 'zone', map: 'monde', zone: m.continent },
    traps,
    hint,
    steps: reperage(m),
    targetSeconds: 30,
  };
}

// ——— Notion 1 : les métropoles du monde et leurs habitants ———

const metropoles: Notion = {
  classe: '6e',
  id: 'g6-metropoles-monde',
  title: 'Les métropoles du monde et leurs habitants',
  hint: 'Pense à la taille de la ville et à son influence. Pense aussi à ses habitants.',
  version: 2,
  guide: true,
  memo: [
    'Une **métropole**, comme Tokyo, est une très grande ville qui concentre emplois et pouvoirs.',
    'Ses habitants sont variés : résidents, **migrants pendulaires**, touristes et **usagers occasionnels**.',
    'La **métropolisation** concentre habitants, activités et richesses dans les grandes villes.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Depuis 2007, plus de la moitié de l’humanité habite dans des villes.',
      source: EDUSCOL,
      citation: S_2007,
    },
  ],
  faits: [
    {
      q: 'Qu’est-ce qu’une métropole ?',
      a: 'une très grande ville comptant plusieurs millions d’habitants',
      wrong: [
        { label: 'un petit village isolé', why: 'Une métropole est au contraire une très grande ville.' },
        {
          label: 'un espace uniquement agricole',
          why: 'Une métropole est un ensemble urbain, pas un espace agricole.',
        },
        {
          label: 'une ville sans activité économique',
          why: 'Les métropoles concentrent des emplois et des activités.',
        },
      ],
      gap: [
        'En géographie, les métropoles sont de très grandes villes ',
        ', peuplées de millions de personnes.',
        ['multimillionnaires'],
      ],
      choix: ['multimillionnaires', 'millénaires', 'saisonnières', 'rurales'],
      indice: 'Pense à la taille d’une ville comme Tokyo.',
      bulles: [
        'Imagine une ville comme Tokyo : observe sa taille et ses habitants.',
        'Écarte les villages et les champs. Cherche l’idée de millions d’habitants.',
      ],
      quote: E_DEFINITION,
      explain: '« Multimillionnaire » signifie ici : plusieurs millions d’habitants.',
      src: EDUSCOL,
    },
    {
      q: 'Quelles fonctions caractérisent une métropole ?',
      a: 'des fonctions économiques, sociales, politiques et culturelles',
      wrong: [
        { label: 'une seule fonction, l’agriculture', why: 'Une métropole réunit plusieurs fonctions urbaines.' },
        { label: 'uniquement la fonction de station de vacances', why: 'Le tourisme n’est qu’une partie de sa vie.' },
        { label: 'aucune fonction particulière', why: 'Ses fonctions sont justement ce qui la caractérise.' },
      ],
      gap: ['Une métropole a des fonctions économiques, sociales, ', ' et culturelles.', ['politiques']],
      choix: ['politiques', 'agricoles', 'saisonnières', 'minières'],
      indice: 'Pense à tout ce que l’on fait dans une très grande ville.',
      bulles: [
        'Pense à une très grande ville : on y travaille, on y décide.',
        'Cherche la liste de rôles variés, avec le pouvoir et la culture.',
      ],
      quote: P_FONCTIONS,
      explain: 'Travailler, gouverner, se cultiver, se rencontrer : la métropole rassemble ces rôles.',
    },
    {
      q: 'Qu’est-ce qu’une métropole concentre particulièrement ?',
      a: 'des fonctions de commandement, des revenus et des emplois',
      wrong: [
        { label: 'des cultures et des élevages', why: 'Ces activités occupent surtout les campagnes.' },
        {
          label: 'des activités de vacances avant tout',
          why: 'Le tourisme ne suffit pas : on y travaille et on y décide.',
        },
        { label: 'des espaces peu peuplés', why: 'Une métropole rassemble au contraire beaucoup de monde.' },
      ],
      gap: [
        'Dans une métropole, les fonctions de ',
        ' sont concentrées : on y prend des décisions importantes.',
        ['commandement'],
      ],
      choix: ['commandement', 'pêche', 'pâturage', 'loisirs'],
      indice: 'Pense aux lieux où se prennent les grandes décisions.',
      bulles: [
        'Pense aux sièges des grandes entreprises et aux lieux de pouvoir.',
        'Cherche ce qui permet de diriger et de décider.',
      ],
      quote: E_COMMANDEMENT,
      explain: 'Commander, c’est décider : les décisions importantes se prennent dans ces villes.',
      src: EDUSCOL,
    },
    {
      q: 'Quelles personnes pratiquent une métropole, chacune à sa façon ?',
      a: 'les résidents, les migrants pendulaires et les touristes',
      wrong: [
        {
          label: 'seulement les personnes nées dans le centre',
          why: 'Le programme insiste sur la diversité des habitants.',
        },
        { label: 'seulement les élus', why: 'Les élus ne sont qu’une petite partie des personnes présentes.' },
        { label: 'personne en dehors des résidents', why: 'Les touristes et les usagers occasionnels comptent aussi.' },
      ],
      gap: [
        'Une métropole accueille des résidents, des migrants pendulaires, des touristes et des usagers ',
        '.',
        ['occasionnels'],
      ],
      choix: ['occasionnels', 'agricoles', 'montagnards', 'absents'],
      indice: 'Pense à toutes les personnes présentes en ville, même de passage.',
      bulles: [
        'Compte ceux qui vivent là, ceux qui travaillent et ceux qui visitent.',
        'Choisis une réponse large : un usager occasionnel vient de temps en temps.',
      ],
      quote: P_HABITANTS,
      explain: 'Chacun utilise la métropole à sa façon et contribue à la façonner.',
    },
    {
      q: 'Depuis 2007, quelle part de l’humanité habite en ville ?',
      a: 'plus de la moitié',
      wrong: [
        { label: 'moins d’un dixième', why: 'La part urbaine est bien plus grande.' },
        { label: 'exactement un quart', why: 'La part urbaine dépasse la moitié.' },
        { label: 'la totalité', why: 'Une partie de l’humanité vit encore hors des villes.' },
      ],
      gap: ['Depuis 2007, plus de la ', ' de l’humanité habite en ville.', ['moitié', 'moitie']],
      indice: 'Compare : en ville vit-il peu ou beaucoup de monde ?',
      bulles: [
        'Pense au monde entier : les villes grandissent depuis longtemps.',
        'Compare avec le quart et la totalité. Cherche la part située entre les deux.',
      ],
      quote: E_MOITIE,
      explain: 'Le monde est de plus en plus urbain : les métropoles y occupent une place croissante.',
      src: EDUSCOL,
    },
  ],
  paires3: [
    ['Métropole', 'Très grande ville qui exerce une influence'],
    ['Résident', 'Personne qui habite durablement dans la métropole'],
    ['Touriste', 'Visiteur venu pour découvrir ou se détendre'],
  ],
  paires5: [
    ['Métropole', 'Très grande ville qui exerce une influence'],
    ['Résident', 'Personne qui habite durablement dans la métropole'],
    ['Migrant pendulaire', 'Personne qui fait chaque jour l’aller-retour vers son travail'],
    ['Métropolisation', 'Concentration dans les grandes villes'],
    ['Fonction de commandement', 'Rôle de décision'],
  ],
  libres: [
    {
      q: 'Habitants, activités et richesses se concentrent de plus en plus dans les grandes villes. Comment s’appelle ce mouvement ?',
      accepted: ecritures('une métropolisation', 'la métropolisation'),
      traps: [
        { text: 'mondialisation', why: 'La mondialisation désigne les échanges à l’échelle du monde.' },
        {
          text: 'urbanisation',
          why: 'L’urbanisation concerne la population des villes. Ici, activités et richesses vont vers les grandes villes.',
        },
        { text: 'urbanisme', why: 'L’urbanisme est l’aménagement des villes.' },
      ],
      indice: 'Le mot ressemble au nom de la très grande ville.',
      bulles: [
        'Repère les trois choses qui se rassemblent, et l’endroit où elles vont.',
        'Pense au nom d’une très grande ville influente, devenu un mouvement.',
      ],
      quote: G_METROPOLISATION,
      explain: 'Les très grandes villes attirent habitants, activités et richesses.',
      src: METROPOLISATION,
    },
    {
      q: 'Comment appelle-t-on une très grande ville de plusieurs millions d’habitants, qui concentre des emplois et des pouvoirs ?',
      accepted: ecritures('une métropole', 'la métropole'),
      traps: [
        { text: 'village', why: 'Un village compte peu d’habitants.' },
        { text: 'campagne', why: 'La campagne est un espace peu peuplé.' },
        {
          text: 'mégapole',
          why: '« Mégapole » insiste seulement sur la taille géante. Le mot attendu ajoute les emplois et les pouvoirs.',
        },
        {
          text: 'capitale',
          why: 'La capitale est la ville du pouvoir d’un pays : toutes ces grandes villes ne le sont pas.',
        },
      ],
      indice: 'Pense à des villes comme Tokyo ou Paris.',
      bulles: [
        'Relève les deux indices : la taille et les pouvoirs.',
        'Cherche le mot appris pour des villes comme Tokyo.',
      ],
      quote: E_DEFINITION,
      explain: 'Très grande et influente : ce sont les deux idées du mot.',
      src: EDUSCOL,
    },
    {
      q: 'Comment appelle-t-on une personne qui habite durablement dans la métropole ?',
      accepted: ecritures(
        'un résident',
        'le résident',
        'une résidente',
        'la résidente',
        'un résidant',
        'le résidant',
        'une résidante',
        'la résidante',
        'un habitant',
        'l’habitant',
        'une habitante',
        'l’habitante',
        'un citadin',
        'le citadin',
        'une citadine',
        'la citadine',
      ),
      traps: [
        { text: 'touriste', why: 'Le touriste vient pour une visite : il repart chez lui.' },
        { text: 'migrant pendulaire', why: 'Ce mot décrit un trajet quotidien vers le travail, pas le logement.' },
      ],
      indice: 'Pense à celui qui a son logement sur place.',
      bulles: [
        'Pense à une personne qui dort et vit là toute l’année.',
        'Écarte les mots qui parlent de visite ou de trajet.',
      ],
      quote: P_HABITANTS,
      explain: 'Cette personne a son logement dans la métropole.',
    },
    {
      q: 'Comment appelle-t-on une personne venue quelques jours dans une métropole pour la visiter ?',
      accepted: ecritures(
        'un touriste',
        'le touriste',
        'une touriste',
        'la touriste',
        'un visiteur',
        'le visiteur',
        'une visiteuse',
        'la visiteuse',
      ),
      traps: [
        { text: 'résident', why: 'Le résident habite durablement sur place.' },
        { text: 'migrant pendulaire', why: 'Le migrant pendulaire vient chaque jour pour son travail.' },
      ],
      indice: 'Pense à une personne en vacances qui visite les musées.',
      bulles: ['Imagine une personne avec un plan, devant un monument.', 'Pense qu’elle repartira bientôt chez elle.'],
      quote: P_HABITANTS,
      explain: 'Cette personne vient découvrir la ville, puis repart.',
    },
    {
      q: 'Comment appelle-t-on la personne qui fait chaque jour l’aller-retour entre son domicile et son travail (deux mots) ?',
      accepted: ecritures(
        'un migrant pendulaire',
        'le migrant pendulaire',
        'une migrante pendulaire',
        'la migrante pendulaire',
        'un travailleur pendulaire',
        'le travailleur pendulaire',
        'une travailleuse pendulaire',
        'la travailleuse pendulaire',
      ),
      traps: [
        { text: 'touriste', why: 'Le touriste visite : il ne vient pas travailler chaque jour.' },
        { text: 'résident', why: 'Ce mot dit où l’on habite, pas le trajet quotidien.' },
      ],
      indice: 'Pense au balancier d’une horloge.',
      bulles: [
        'Imagine son trajet : aller le matin, retour le soir.',
        'Cherche l’adjectif qui évoque un balancier. Ajoute le nom de la personne.',
      ],
      quote: C_PENDULAIRE,
      explain: 'Comme un balancier d’horloge, cette personne va et revient chaque jour.',
      src: 'cnrtl-pendulaire',
    },
  ],
  docs: [
    {
      title: 'Une journée à Port-Soleil',
      lines: [
        'Port-Soleil est une très grande ville. De grandes entreprises y prennent des décisions pour leurs usines lointaines.',
        'Lina habite le centre toute l’année. Omar arrive chaque matin d’une commune voisine pour travailler, puis repart le soir.',
        'Une famille étrangère passe trois jours à découvrir le grand musée.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Les décisions prises pour les usines lointaines montrent une fonction de … Écris le mot qui manque.',
          accepted: ecritures('de commandement', 'de décision', 'de direction', 'de pouvoir'),
          traps: [
            { text: 'production', why: 'Les usines produisent ailleurs : en ville, on décide.' },
            { text: 'tourisme', why: 'Le tourisme concerne les visiteurs, pas les entreprises.' },
          ],
          indice: 'Qui donne les ordres aux usines ?',
          bulles: [
            'Relis la première ligne : repère ce que font les entreprises.',
            'Pense au mot qui veut dire diriger de loin.',
          ],
          quote: E_COMMANDEMENT,
          explain: 'Décider pour des lieux éloignés, c’est diriger.',
          src: EDUSCOL,
        },
        {
          q: 'Comment appeler Omar d’après son trajet de chaque jour (deux mots) ?',
          accepted: ecritures(
            'un migrant pendulaire',
            'le migrant pendulaire',
            'un travailleur pendulaire',
            'le travailleur pendulaire',
          ),
          traps: [
            { text: 'touriste', why: 'Omar vient travailler, il ne visite pas.' },
            { text: 'résident', why: 'Omar habite une commune voisine : le mot ne dit rien de son trajet.' },
          ],
          indice: 'Compare le matin et le soir d’Omar.',
          bulles: ['Relève les deux moments du trajet d’Omar.', 'Pense au balancier, qui va et revient.'],
          quote: C_PENDULAIRE,
          explain: 'Il va au travail, puis revient chez lui chaque jour.',
          src: 'cnrtl-pendulaire',
        },
        {
          q: 'Quel mot désigne Lina, qui a son logement au centre toute l’année ?',
          accepted: ecritures(
            'une résidente',
            'la résidente',
            'un résident',
            'le résident',
            'une résidante',
            'la résidante',
            'une habitante',
            'l’habitante',
            'un habitant',
            'l’habitant',
            'une citadine',
            'la citadine',
          ),
          traps: [
            { text: 'touriste', why: 'Lina ne vient pas visiter : elle vit là.' },
            { text: 'migrante pendulaire', why: 'Le texte ne dit pas que Lina fait un trajet vers le travail.' },
          ],
          indice: 'Pense à la durée de son séjour au centre.',
          bulles: ['Cherche la ligne qui parle de Lina.', 'Nomme la personne qui vit durablement à cet endroit.'],
          quote: P_HABITANTS,
          explain: 'Lina vit durablement dans la métropole.',
        },
        {
          q: 'Quel mot désigne chaque membre de la famille venue découvrir le musée ?',
          accepted: ecritures(
            'un touriste',
            'le touriste',
            'une touriste',
            'la touriste',
            'un visiteur',
            'le visiteur',
            'une visiteuse',
            'la visiteuse',
          ),
          traps: [
            { text: 'résident', why: 'La famille ne reste que trois jours.' },
            { text: 'migrant pendulaire', why: 'La famille ne vient pas travailler chaque jour.' },
          ],
          indice: 'Regarde la durée et le but du séjour.',
          bulles: [
            'Repère la durée du séjour et ce que fait la famille.',
            'Nomme la personne qui visite un lieu quelques jours.',
          ],
          quote: P_HABITANTS,
          explain: 'Cette famille vient pour une courte visite.',
        },
      ],
    },
    {
      title: 'Grandrive et Solaville',
      lines: [
        'Grandrive compte 3 millions d’habitants. De hautes tours abritent les bureaux de ses entreprises.',
        'Solaville compte 12 millions d’habitants. Les ministres du pays y gouvernent.',
        'Chaque soir, le public remplit les théâtres et les salles de concert de Grandrive.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quel type de très grande ville sont Grandrive et Solaville, d’après leur taille et leurs fonctions ?',
          accepted: ecritures('les métropoles', 'des métropoles', 'une métropole', 'la métropole'),
          traps: [
            { text: 'villages', why: 'Un village compte peu d’habitants.' },
            { text: 'mégapoles', why: 'Ce mot insiste sur la taille géante, sans dire les fonctions de ces villes.' },
            { text: 'capitales', why: 'Le texte ne dit pas que Grandrive est le siège du pouvoir.' },
          ],
          indice: 'Compare leur taille et leurs activités.',
          bulles: [
            'Compare les nombres d’habitants et les activités des deux villes.',
            'Cherche le nom des très grandes villes influentes.',
          ],
          quote: E_DEFINITION,
          explain: 'Des millions d’habitants et des fonctions importantes : ce sont des métropoles.',
          src: EDUSCOL,
        },
        {
          q: 'Quel adjectif qualifie la fonction montrée par les bureaux des entreprises ?',
          accepted: ecritures('économique', 'économiques'),
          traps: [
            { text: 'culturelle', why: 'La culture se voit dans les théâtres et les concerts.' },
            { text: 'politique', why: 'La fonction politique concerne le gouvernement.' },
          ],
          indice: 'Pense au travail et à l’argent.',
          bulles: [
            'Relis la ligne des tours : repère qui les occupe.',
            'Relie les entreprises au travail et à l’argent.',
          ],
          quote: P_FONCTIONS,
          explain: 'Les entreprises produisent, vendent et emploient.',
        },
        {
          q: 'Quel adjectif qualifie la fonction montrée par les ministres de Solaville ?',
          accepted: ecritures('politique', 'politiques'),
          traps: [
            { text: 'économique', why: 'Les ministres gouvernent : ils ne dirigent pas une entreprise.' },
            { text: 'culturelle', why: 'Gouverner n’est pas une activité artistique.' },
          ],
          indice: 'Pense à ceux qui exercent le pouvoir.',
          bulles: [
            'Cherche la ligne des ministres et repère leur action.',
            'Relie « gouverner » à l’une des fonctions d’une grande ville.',
          ],
          quote: P_FONCTIONS,
          explain: 'Gouverner un pays relève du pouvoir.',
        },
        {
          q: 'Quel adjectif qualifie la fonction montrée par les théâtres et les concerts ?',
          accepted: ecritures('culturelle', 'culturel', 'culturelles', 'artistique', 'artistiques'),
          traps: [
            { text: 'économique', why: 'La question porte sur les spectacles, pas sur les bureaux.' },
            { text: 'politique', why: 'Un concert ne sert pas à gouverner.' },
          ],
          indice: 'Pense aux arts et aux spectacles.',
          bulles: [
            'Relis la dernière ligne et observe les lieux cités.',
            'Pense aux arts : transforme ce domaine en adjectif.',
          ],
          quote: P_FONCTIONS,
          explain: 'Spectacles et concerts relèvent de la culture.',
        },
      ],
    },
  ],
  carte: carteMetropoles,
  sources: [...METROPOLES.map((m) => m.src), ATLAS, VILLES_MONDIALES],
};

// ——— Notion 2 : la ville et ses périphéries ———

const peripheries: Notion = {
  classe: '6e',
  id: 'g6-ville-peripheries',
  title: 'La ville et ses périphéries',
  hint: 'Pars du centre, puis éloigne-toi : demande-toi ce qui relie chaque commune à la ville.',
  version: 2,
  guide: true,
  memo: [
    'La **ville-centre** et sa **banlieue** forment une **agglomération**, appelée aussi **unité urbaine**.',
    'Plus loin, dans la **couronne**, des habitants partent travailler vers le **pôle**.',
    'La métropole gagne du terrain (**étalement urbain**) et peut avoir plusieurs centres : elle est **multipolaire**.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'L’aire d’attraction d’une ville montre jusqu’où va son influence sur les communes autour.',
      source: AIRE,
      citation: S_AIRE,
    },
  ],
  faits: [
    {
      q: 'Dans une agglomération, comment appelle-t-on les communes qui entourent la ville-centre ?',
      a: 'la banlieue',
      wrong: [
        { label: 'le centre historique', why: 'Le centre historique est dans la ville, pas autour.' },
        { label: 'la capitale', why: 'La capitale est la ville où siège le pouvoir d’un pays.' },
        { label: 'la région', why: 'Une région est un territoire beaucoup plus vaste.' },
      ],
      gap: ['Les communes de l’agglomération qui ne sont pas villes-centres forment la ', '.', ['banlieue']],
      choix: ['banlieue', 'couronne', 'capitale', 'campagne'],
      indice: 'Pars de la commune principale, puis regarde juste autour.',
      bulles: [
        'Imagine la ville-centre. Regarde les communes collées autour d’elle.',
        'Écarte les mots qui désignent un lieu plus lointain ou plus vaste.',
      ],
      quote: I_BANLIEUE,
      explain: 'La banlieue entoure la ville-centre, dans la même agglomération.',
      src: BANLIEUE,
    },
    {
      q: 'Comment appelle-t-on la commune la plus peuplée, au cœur d’une agglomération ?',
      a: 'la ville-centre',
      wrong: [
        { label: 'la banlieue', why: 'La banlieue regroupe les communes qui entourent la ville-centre.' },
        { label: 'la couronne', why: 'La couronne est plus loin, autour du pôle.' },
        { label: 'un hameau', why: 'Un hameau est un tout petit groupe de maisons.' },
      ],
      gap: ['La commune la plus peuplée d’une agglomération est une ville-', '.', ['centre']],
      indice: 'Le mot dit que cette commune est au milieu.',
      bulles: [
        'Pense à la place de cette commune : elle est au cœur.',
        'Cherche le mot composé qui parle de ville et de milieu.',
      ],
      quote: I_VILLE_CENTRE,
      explain: 'La commune la plus peuplée est au cœur : c’est une ville-centre.',
      src: VILLE_CENTRE,
    },
    {
      q: 'Plus loin autour du pôle, des communes y envoient travailler des habitants. Comment les appelle-t-on ensemble ?',
      a: 'la couronne',
      wrong: [
        { label: 'la ville-centre', why: 'La ville-centre est au cœur, pas autour.' },
        { label: 'le quartier d’affaires', why: 'Un quartier d’affaires rassemble des bureaux.' },
        { label: 'le centre historique', why: 'Le centre historique est la partie ancienne de la ville.' },
      ],
      gap: ['Autour du pôle, les communes liées à lui par le travail forment la ', '.', ['couronne']],
      choix: ['couronne', 'capitale', 'ville-centre', 'région'],
      indice: 'Imagine un anneau de communes autour du pôle.',
      bulles: [
        'Imagine le pôle au milieu, puis un anneau de communes autour.',
        'Cherche le mot lié au travail dans le pôle.',
      ],
      quote: I_AIRE,
      explain: 'Le travail relie les communes de la couronne au pôle.',
      src: AIRE,
    },
    {
      q: 'Comment les métropoles s’agrandissent-elles surtout ?',
      a: 'en surface, en gagnant les espaces qui les entourent',
      wrong: [
        { label: 'en perdant leurs habitants', why: 'Elles gagnent au contraire des habitants.' },
        { label: 'en devenant des villages', why: 'Elles grandissent, elles ne rétrécissent pas.' },
        {
          label: 'uniquement en hauteur, sans gagner de terrain',
          why: 'Les immeubles montent parfois, mais la ville gagne surtout de la surface.',
        },
      ],
      gap: ['Les métropoles intègrent peu à peu les espaces ', ' qui les entourent.', ['périphériques']],
      choix: ['périphériques', 'montagnards', 'maritimes', 'polaires'],
      indice: 'Pense à ce qui change sur les bords d’une grande ville.',
      bulles: [
        'Observe les bords d’une grande ville : de nouveaux quartiers apparaissent.',
        'Cherche l’idée d’une ville qui gagne du terrain autour d’elle.',
      ],
      quote: E_SURFACE,
      explain: 'La ville s’étale vers sa périphérie, c’est-à-dire ses bords.',
      src: EDUSCOL,
    },
    {
      q: 'Que veut dire qu’une métropole est « multipolaire » ?',
      a: 'elle a plusieurs centres',
      wrong: [
        { label: 'elle n’a aucun centre', why: 'Au contraire, elle en a plusieurs.' },
        { label: 'elle est située au pôle Nord', why: '« Pôle » désigne ici un centre d’activités.' },
        { label: 'elle a un seul bâtiment', why: 'Une métropole est un vaste ensemble urbain.' },
      ],
      gap: [
        'Une métropole multipolaire est composée de plusieurs ',
        ', un principal et d’autres secondaires.',
        ['centres', 'pôles', 'poles'],
      ],
      indice: 'Observe le mot : « multi », puis « polaire ».',
      bulles: [
        'Observe le mot : « multi » veut dire plusieurs.',
        'Pense au mot « pôle » : un lieu qui rassemble des activités.',
      ],
      quote: E_MULTIPOLAIRES,
      explain: '« Multi » veut dire « plusieurs » : plusieurs centres.',
      src: EDUSCOL,
    },
  ],
  paires3: [
    ['Ville-centre', 'Une commune principale de l’agglomération'],
    ['Banlieue', 'Communes de l’agglomération autour de la ville-centre'],
    ['Couronne', 'Communes plus loin, liées au pôle par le travail'],
  ],
  paires5: [
    ['Ville-centre', 'Une commune principale de l’agglomération'],
    ['Banlieue', 'Communes de l’agglomération autour de la ville-centre'],
    ['Couronne', 'Communes plus loin, liées au pôle par le travail'],
    ['Étalement urbain', 'La ville gagne les espaces autour d’elle'],
    ['Pôle', 'Cœur qui rassemble habitants et emplois'],
  ],
  ordre: ['la ville-centre', 'la banlieue', 'la couronne'],
  consigne: {
    prompt: 'Remets ces espaces dans l’ordre, du centre vers l’extérieur.',
    hint: 'Imagine des anneaux : lequel touche le cœur ?',
    why: 'La banlieue entoure la ville-centre ; la couronne se trouve autour du pôle qu’elles forment.',
    bulles: [
      'Place d’abord la commune du milieu, la plus peuplée.',
      'Range ensuite la banlieue, qui la touche, puis la couronne, plus loin.',
    ],
    fin: 'Retiens : au cœur se trouve',
    quote: I_AIRE,
    src: AIRE,
  },
  libres: [
    {
      q: 'Comment appelle-t-on les communes qui entourent la ville-centre, dans la même agglomération ?',
      accepted: ecritures('une banlieue', 'la banlieue', 'les banlieues', 'des banlieues'),
      traps: [
        { text: 'couronne', why: 'La couronne est plus loin : le travail la relie au pôle.' },
        { text: 'ville-centre', why: 'La ville-centre est au cœur, pas autour.' },
        { text: 'périphérie', why: 'Ce mot désigne tous les bords, proches ou lointains. Un mot plus précis existe.' },
      ],
      indice: 'Pars du centre, puis regarde juste autour.',
      bulles: [
        'Place la ville-centre au milieu d’un schéma.',
        'Nomme les communes collées à elle, dans la même agglomération.',
      ],
      quote: I_BANLIEUE,
      explain: 'Ces communes touchent la ville-centre sans en être une.',
      src: BANLIEUE,
    },
    {
      q: 'Quel mot désigne un ensemble de plusieurs communes dont les constructions se suivent ?',
      accepted: ecritures(
        'une agglomération',
        'l’agglomération',
        'une unité urbaine',
        'l’unité urbaine',
        'une agglomération multicommunale',
        'l’agglomération multicommunale',
      ),
      traps: [
        { text: 'région', why: 'Une région est un territoire beaucoup plus vaste.' },
        { text: 'campagne', why: 'La campagne est un espace peu peuplé.' },
        { text: 'banlieue', why: 'La banlieue n’est qu’une partie de cet ensemble, sans la ville-centre.' },
      ],
      indice: 'Pense à la ville-centre et à sa banlieue réunies.',
      bulles: [
        'Imagine des maisons qui continuent d’une commune à l’autre.',
        'Cherche le mot qui réunit la ville-centre et la banlieue.',
      ],
      quote: I_AGGLO,
      explain: 'Des communes bâties à la suite forment un seul ensemble.',
      src: VILLE_CENTRE,
    },
    {
      q: 'Comment appelle-t-on le fait que la ville s’étende sur les espaces qui l’entourent (deux mots) ?',
      accepted: ecritures(
        'un étalement urbain',
        'l’étalement urbain',
        'une extension urbaine',
        'l’extension urbaine',
        'une expansion urbaine',
        'l’expansion urbaine',
      ),
      traps: [
        { text: 'urbanisme', why: 'L’urbanisme est la façon d’aménager la ville.' },
        { text: 'centre-ville', why: 'Le centre-ville est le cœur de la ville.' },
      ],
      indice: 'Pense à une tache qui s’agrandit sur une carte.',
      bulles: [
        'Imagine la ville vue du ciel, année après année.',
        'Trouve un nom pour « s’étaler », puis ajoute l’adjectif de la ville.',
      ],
      quote: E_SURFACE,
      explain: 'La ville gagne de la surface autour d’elle.',
      src: EDUSCOL,
    },
    {
      q: 'Quel adjectif qualifie une métropole composée de plusieurs centres ?',
      accepted: ecritures('multipolaire', 'polycentrique'),
      traps: [
        { text: 'mondiale', why: 'Cet adjectif parle de l’influence dans le monde, pas du nombre de centres.' },
        { text: 'périurbaine', why: 'Cet adjectif désigne les environs d’une ville.' },
      ],
      indice: 'Associe « plusieurs » et « pôle ».',
      bulles: [
        'Cherche un préfixe qui veut dire « plusieurs ».',
        'Ajoute ce préfixe à un adjectif formé sur « pôle ».',
      ],
      quote: E_MULTIPOLAIRES,
      explain: '« Multi » veut dire plusieurs, et un pôle rassemble des activités.',
      src: EDUSCOL,
    },
  ],
  docs: [
    {
      title: 'La ville de Vertcoteau',
      lines: [
        'Vertcoteau compte la grande majorité des habitants de son agglomération.',
        'Les communes bâties à sa suite, sans coupure, l’entourent.',
        'Plus loin, des villages envoient beaucoup de leurs actifs travailler dans ce pôle.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quel mot désigne les communes bâties autour de Vertcoteau, sans coupure ?',
          accepted: ecritures('une banlieue', 'la banlieue', 'les banlieues', 'des banlieues'),
          traps: [
            { text: 'couronne', why: 'La couronne correspond ici aux villages plus éloignés.' },
            { text: 'ville-centre', why: 'La ville-centre est Vertcoteau.' },
          ],
          indice: 'Ces communes touchent la ville principale.',
          bulles: [
            'Relis la deuxième ligne : observe la position des communes.',
            'Nomme les communes collées à la ville-centre.',
          ],
          quote: I_BANLIEUE,
          explain: 'Elles sont dans la même agglomération sans être la ville-centre.',
          src: BANLIEUE,
        },
        {
          q: 'Les villages de la dernière ligne forment un anneau autour du pôle. Quel nom lui donne-t-on ?',
          accepted: ecritures(
            'une couronne',
            'la couronne',
            'une couronne du pôle',
            'la couronne du pôle',
            'une couronne périurbaine',
            'la couronne périurbaine',
          ),
          traps: [
            { text: 'banlieue', why: 'La banlieue touche la ville-centre : ces villages sont plus loin.' },
            { text: 'ville-centre', why: 'La ville-centre est au cœur.' },
          ],
          indice: 'Pense à un anneau lié au pôle par le travail.',
          bulles: [
            'Repère le lien entre ces villages et Vertcoteau.',
            'Nomme l’anneau de communes qui envoie des actifs vers le pôle.',
          ],
          quote: I_AIRE,
          explain: 'Le travail relie ces villages au pôle.',
          src: AIRE,
        },
        {
          q: 'Quel nom composé désigne Vertcoteau dans son agglomération ?',
          accepted: ecritures('une ville-centre', 'la ville-centre', 'une ville centre', 'la ville centre'),
          traps: [
            { text: 'banlieue', why: 'La banlieue entoure Vertcoteau.' },
            { text: 'couronne', why: 'La couronne est faite des villages plus éloignés.' },
          ],
          indice: 'Compare le nombre d’habitants de Vertcoteau aux autres.',
          bulles: [
            'Relis la première ligne : compare la population de Vertcoteau.',
            'Cherche le nom de la commune principale, au cœur.',
          ],
          quote: I_VILLE_CENTRE,
          explain: 'La commune la plus peuplée de l’agglomération est la ville-centre.',
          src: VILLE_CENTRE,
        },
      ],
    },
    {
      title: 'La métropole des Trois Rives',
      lines: [
        'La ville des Trois Rives s’avance chaque année sur les champs voisins.',
        'Elle a un grand centre ancien, un quartier d’affaires au nord et un autre cœur actif près de l’aéroport.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Comment appeler le fait que la ville avance chaque année sur les champs (deux mots) ?',
          accepted: ecritures(
            'un étalement urbain',
            'l’étalement urbain',
            'une extension urbaine',
            'l’extension urbaine',
            'une expansion urbaine',
            'l’expansion urbaine',
          ),
          traps: [
            { text: 'exode rural', why: 'L’exode rural est le départ d’habitants des campagnes.' },
            { text: 'centre ancien', why: 'Le centre ancien est le vieux cœur de la ville.' },
          ],
          indice: 'Observe la surface de la ville.',
          bulles: [
            'Relis la première ligne : observe ce qui change.',
            'Nomme l’agrandissement de la ville sur ses bords.',
          ],
          quote: E_SURFACE,
          explain: 'Une ville qui gagne de la surface s’étale.',
          src: EDUSCOL,
        },
        {
          q: 'Quel adjectif qualifie cette métropole qui possède plusieurs centres ?',
          accepted: ecritures('multipolaire', 'polycentrique'),
          traps: [
            { text: 'mondiale', why: 'Le texte ne parle pas de son influence dans le monde.' },
            { text: 'compacte', why: 'Une ville compacte reste resserrée : celle-ci s’avance sur les champs.' },
          ],
          indice: 'Compte les centres cités.',
          bulles: [
            'Compte les cœurs actifs de la deuxième ligne.',
            'Cherche l’adjectif formé de « plusieurs » et de « pôle ».',
          ],
          quote: E_MULTIPOLAIRES,
          explain: 'Plusieurs centres : la métropole est multipolaire.',
          src: EDUSCOL,
        },
        {
          q: 'Comment appelle-t-on le cœur actif près de l’aéroport, à côté du centre principal (deux mots) ?',
          accepted: ecritures(
            'un centre secondaire',
            'le centre secondaire',
            'un pôle secondaire',
            'le pôle secondaire',
            'un second centre',
            'le second centre',
          ),
          traps: [
            { text: 'centre ancien', why: 'Le texte distingue le centre ancien de celui de l’aéroport.' },
            { text: 'quartier d’affaires', why: 'Dans le texte, le quartier d’affaires est au nord.' },
          ],
          indice: 'Ce centre vient après le principal.',
          bulles: [
            'Distingue le centre principal des autres cœurs actifs.',
            'Ajoute au mot « centre » un adjectif qui veut dire « en second ».',
          ],
          quote: E_MULTIPOLAIRES,
          explain: 'En plus du centre principal, la métropole a d’autres centres.',
          src: EDUSCOL,
        },
      ],
    },
  ],
};

// ——— Notion 3 : les mobilités ———

const mobilites: Notion = {
  classe: '6e',
  id: 'g6-mobilites',
  title: 'Les mobilités dans la métropole',
  hint: 'Demande-toi qui se déplace, pour quelle raison, à quelle fréquence et avec quel moyen.',
  version: 2,
  guide: true,
  memo: [
    'Les **mobilités** sont les déplacements : ils forment des **flux**, en voiture ou en **transports en commun**.',
    'Le trajet aller-retour de chaque jour vers le travail est une **migration pendulaire**.',
    'La marche et le vélo, les **modes doux**, servent surtout aux petites distances.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Bouger davantage est bon pour la santé et réduit les gaz à effet de serre et la pollution des transports.',
      source: ADEME,
      citation: S_BOUGER,
    },
  ],
  faits: [
    {
      q: 'Qu’est-ce qu’une migration pendulaire ?',
      a: 'l’aller-retour quotidien entre le domicile et le travail',
      wrong: [
        { label: 'un départ définitif vers un autre pays', why: 'La migration pendulaire se répète chaque jour.' },
        { label: 'des vacances d’été', why: 'Les vacances ne se font pas tous les jours vers le travail.' },
        {
          label: 'un déménagement au centre-ville',
          why: 'Déménager change de domicile : ce n’est pas un aller-retour.',
        },
      ],
      gap: ['La migration pendulaire est un déplacement ', ' entre le domicile et le lieu de travail.', ['quotidien']],
      choix: ['quotidien', 'annuel', 'définitif', 'exceptionnel'],
      indice: 'Pense au balancier d’une horloge : il va et revient.',
      bulles: [
        'Imagine un balancier d’horloge : il part, puis il revient.',
        'Cherche un trajet vers le travail, répété jour après jour.',
      ],
      quote: C_PENDULAIRE,
      explain: 'Comme le balancier d’une horloge, le trajet va et revient chaque jour.',
      src: 'cnrtl-pendulaire',
    },
    {
      q: 'Sur quoi les habitants d’une métropole s’appuient-ils pour parcourir ses espaces ?',
      a: 'des moyens de transport et des outils numériques développés',
      wrong: [
        { label: 'uniquement la marche', why: 'Une métropole est vaste : les moyens sont variés.' },
        { label: 'des moyens de transport inexistants', why: 'Les transports y sont au contraire bien développés.' },
        { label: 'des animaux de trait seulement', why: 'Les transports d’une métropole sont variés et modernes.' },
      ],
      gap: ['Les habitants s’appuient sur des moyens de transports et ', ' bien développés.', ['numériques']],
      choix: ['numériques', 'agricoles', 'forestiers', 'miniers'],
      indice: 'Pense au métro, mais aussi au téléphone pour trouver son chemin.',
      bulles: [
        'Imagine un habitant qui traverse la ville avec son téléphone.',
        'Cherche les moyens de circuler et les outils connectés.',
      ],
      quote: E_MOBILITES,
      explain: 'La métropole s’organise autour de réseaux qui permettent de circuler.',
      src: EDUSCOL,
    },
    {
      q: 'Pour quelles raisons les habitants se déplacent-ils dans la métropole ?',
      a: 'pour des motifs variés, professionnels ou autres',
      wrong: [
        { label: 'seulement pour travailler', why: 'Le travail n’est qu’un des motifs : il y en a d’autres.' },
        { label: 'seulement pour partir en voyage', why: 'Les déplacements du quotidien sont aussi concernés.' },
        { label: 'sans aucun motif', why: 'Un déplacement répond à un besoin : travail, achats, loisirs.' },
      ],
      gap: ['On parcourt la métropole pour toute une palette de ', ', professionnels ou autres.', ['motifs']],
      choix: ['motifs', 'paysages', 'quartiers', 'bâtiments'],
      indice: 'Pense à une semaine : où vas-tu, et pourquoi ?',
      bulles: [
        'Compte les raisons de sortir : travail, courses, sport, amis.',
        'Écarte les réponses qui ne gardent qu’une seule raison.',
      ],
      quote: E_MOTIFS,
      explain: 'Travailler, étudier, acheter, se divertir : les raisons sont multiples.',
      src: EDUSCOL,
    },
    {
      q: 'En 2017 en France, quel moyen de transport les actifs qui se déplacent pour travailler utilisaient-ils le plus ?',
      a: 'la voiture',
      wrong: [
        { label: 'les transports en commun', why: 'Ils ne concernaient que 16 % de ces actifs.' },
        { label: 'la marche', why: 'La marche ne concernait que 6 % de ces actifs.' },
        { label: 'le vélo', why: 'Le vélo ne concernait que 2 % de ces actifs.' },
      ],
      gap: ['En 2017 en France, 74 % des actifs qui se déplaçaient pour travailler utilisaient la ', '.', ['voiture']],
      choix: ['voiture', 'marche', 'bicyclette', 'moto'],
      indice: 'Pense aux routes remplies le matin en France.',
      bulles: [
        'Pense aux trajets du matin dans toute la France, villes et campagnes.',
        'Compare les moyens de transport. Cherche celui qui remplit le plus les routes.',
      ],
      quote: I_VOITURE,
      explain: 'La voiture dominait largement les trajets domicile-travail.',
      src: TRAVAIL,
    },
    {
      q: 'Dans quel cas la marche et le vélo sont-ils surtout utilisés pour aller travailler ?',
      a: 'pour de petites distances',
      wrong: [
        { label: 'pour les très longues distances', why: 'Les modes doux conviennent surtout aux trajets courts.' },
        {
          label: 'pour aller dans une autre région',
          why: 'Ce trajet est long : la marche et le vélo conviennent peu.',
        },
        { label: 'uniquement la nuit', why: 'L’heure n’est pas le critère : c’est la distance.' },
      ],
      gap: ['Les modes de transport doux sont surtout utilisés pour de ', ' distances.', ['petites']],
      choix: ['petites', 'longues', 'grandes', 'immenses'],
      indice: 'Imagine jusqu’où tu peux marcher chaque matin.',
      bulles: [
        'Imagine un trajet à pied : demande-toi jusqu’où tu peux aller.',
        'Compare les distances proposées. Garde celle que des jambes peuvent parcourir.',
      ],
      quote: I_DOUX,
      explain: 'La distance détermine souvent le mode de transport choisi.',
      src: TRAVAIL,
    },
    {
      q: 'En 2017, dans quelle aire d’attraction les actifs prenaient-ils massivement les transports en commun ?',
      a: 'celle de Paris',
      wrong: [
        { label: 'aucune aire d’attraction de France', why: 'L’aire de Paris se distingue justement.' },
        {
          label: 'les communes hors de toute aire d’attraction',
          why: 'Hors des aires, la voiture domine très largement.',
        },
        {
          label: 'toutes les aires d’attraction de la même façon',
          why: 'L’INSEE dit que cet usage massif est très spécifique à Paris.',
        },
      ],
      gap: [
        'Le recours massif aux transports en commun était très spécifique à l’aire d’attraction de ',
        '.',
        ['Paris'],
      ],
      indice: 'Pense à la plus grande ville de France et à son métro.',
      bulles: [
        'Pense à une aire avec métro, RER, bus et tramway.',
        'Cherche la plus grande ville de France. Écris ou choisis son nom.',
      ],
      quote: I_PARIS,
      explain: '44 % des actifs en emploi de cette aire prenaient les transports en commun.',
      src: TRAVAIL,
    },
  ],
  paires3: [
    ['Flux', 'Des personnes ou des marchandises en mouvement'],
    ['Migration pendulaire', 'Aller-retour quotidien entre domicile et travail'],
    ['Modes doux', 'La marche et le vélo'],
  ],
  paires5: [
    ['Flux', 'Des personnes ou des marchandises en mouvement'],
    ['Migration pendulaire', 'Aller-retour quotidien entre domicile et travail'],
    ['Modes doux', 'La marche et le vélo'],
    ['Transports en commun', 'Métro, bus, tramway ou train partagés'],
    ['Rocade', 'Voie rapide qui contourne l’agglomération'],
  ],
  libres: [
    {
      q: 'Comment appelle-t-on une voie de circulation rapide qui contourne une agglomération ?',
      accepted: ecritures(
        'une rocade',
        'la rocade',
        'un périphérique',
        'le périphérique',
        'un boulevard périphérique',
        'le boulevard périphérique',
      ),
      traps: [
        { text: 'rue', why: 'Une rue traverse un quartier et ne contourne pas la ville.' },
        { text: 'piste cyclable', why: 'Une piste cyclable sert aux vélos.' },
      ],
      indice: 'Pense à la route qui fait le tour de la ville.',
      bulles: ['Imagine un camion qui évite le centre.', 'Nomme la route rapide qui fait le tour.'],
      quote: C_ROCADE,
      explain: 'Les véhicules évitent ainsi de traverser le centre.',
      src: 'cnrtl-rocade',
    },
    {
      q: 'Quel adjectif qualifie la migration de chaque jour, qui rappelle le balancier d’une horloge ?',
      accepted: ecritures('pendulaire', 'pendulaires', 'une migration pendulaire', 'la migration pendulaire'),
      traps: [
        { text: 'saisonnière', why: 'Saisonnière désigne un déplacement lié à une saison.' },
        { text: 'quotidienne', why: 'La fréquence est juste, mais ce mot n’évoque pas le balancier.' },
        { text: 'internationale', why: 'Le trajet entre domicile et travail ne change pas forcément de pays.' },
      ],
      indice: 'Pense à un mouvement de va-et-vient.',
      bulles: ['Pense à un autre nom pour le balancier d’une horloge.', 'Transforme ce nom en adjectif.'],
      quote: C_PENDULAIRE,
      explain: 'La personne va au travail, puis revient chez elle, chaque jour.',
      src: 'cnrtl-pendulaire',
    },
    {
      q: 'Quel nom désigne le partage d’une voiture entre plusieurs personnes pour un même trajet ?',
      accepted: ecritures(
        'un covoiturage',
        'le covoiturage',
        'du covoiturage',
        'un co-voiturage',
        'le co-voiturage',
        'un co voiturage',
        'le co voiturage',
      ),
      traps: [
        {
          text: 'autopartage',
          why: 'Avec l’autopartage, on utilise une voiture à tour de rôle. Ici, on voyage ensemble.',
        },
        { text: 'taxi', why: 'Un taxi est un transport payant avec un conducteur professionnel.' },
      ],
      indice: 'Pense à des voisins qui font la route ensemble.',
      bulles: [
        'Imagine deux voisins dans la même voiture.',
        'Cherche un nom formé sur « voiture », avec l’idée d’être ensemble.',
      ],
      quote: D_NOUVELLES,
      explain: 'Plusieurs personnes font le trajet dans une seule voiture.',
      src: ADEME,
    },
    {
      q: 'Quel nom désigne les transports partagés par beaucoup de voyageurs, comme le métro et le bus (trois mots) ?',
      accepted: ecritures(
        'les transports en commun',
        'des transports en commun',
        'un transport en commun',
        'le transport en commun',
      ),
      traps: [
        { text: 'modes doux', why: 'Les modes doux sont la marche et le vélo.' },
        { text: 'covoiturage', why: 'Il s’agit d’une voiture partagée, pas du métro ou du bus.' },
      ],
      indice: 'Pense à ce que ces véhicules ont de partagé.',
      bulles: [
        'Compare le métro et le bus : beaucoup de personnes voyagent ensemble.',
        'Cherche l’expression qui dit que ces transports sont partagés.',
      ],
      quote: I_PARIS,
      explain: 'Métro, bus et tramway transportent ensemble de nombreux voyageurs.',
      src: TRAVAIL,
    },
  ],
  docs: [
    {
      title: 'Les trajets de Malo et d’Awa',
      lines: [
        'Malo habite une commune de la couronne et travaille dans le centre. Il fait l’aller-retour chaque jour de semaine.',
        'À son horaire, aucun métro, bus ou tramway ne passe : il prend sa voiture.',
        'Awa habite à dix minutes à pied de son collège et y va en marchant.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'L’aller-retour de Malo rappelle un balancier d’horloge. Comment le nomme-t-on (deux mots) ?',
          accepted: ecritures(
            'une migration pendulaire',
            'la migration pendulaire',
            'une mobilité pendulaire',
            'la mobilité pendulaire',
            'un déplacement pendulaire',
            'le déplacement pendulaire',
            'un trajet pendulaire',
            'le trajet pendulaire',
          ),
          traps: [
            { text: 'séjour touristique', why: 'Malo va travailler, il ne visite pas.' },
            { text: 'migration définitive', why: 'Malo rentre chez lui après son travail.' },
          ],
          indice: 'Pense au va-et-vient d’un balancier.',
          bulles: [
            'Relève le point de départ, l’arrivée et la répétition.',
            'Pense au balancier, puis nomme ce va-et-vient.',
          ],
          quote: C_PENDULAIRE,
          explain: 'Il va au travail et revient chaque jour.',
          src: 'cnrtl-pendulaire',
        },
        {
          q: 'Quelle expression réunit le métro, le bus et le tramway (trois mots) ?',
          accepted: ecritures(
            'les transports en commun',
            'des transports en commun',
            'un transport en commun',
            'le transport en commun',
          ),
          traps: [
            { text: 'modes doux', why: 'Les modes doux sont la marche et le vélo.' },
            { text: 'covoiturage', why: 'Le covoiturage partage une voiture.' },
          ],
          indice: 'Pense à des transports partagés.',
          bulles: [
            'Relis la deuxième ligne et observe les trois véhicules.',
            'Cherche l’expression qui dit qu’ils sont partagés.',
          ],
          quote: I_PARIS,
          explain: 'Ces véhicules transportent ensemble de nombreux voyageurs.',
          src: TRAVAIL,
        },
        {
          q: 'À quelle famille de modes de transport appartient le trajet d’Awa ? Écris les deux mots.',
          accepted: ecritures(
            'les modes doux',
            'des modes doux',
            'un mode doux',
            'le mode doux',
            'une mobilité douce',
            'la mobilité douce',
            'les mobilités douces',
            'des mobilités douces',
            'les modes actifs',
            'des modes actifs',
            'un mode actif',
            'le mode actif',
          ),
          traps: [
            { text: 'transports en commun', why: 'Awa ne partage aucun véhicule.' },
            { text: 'transports rapides', why: 'La marche n’est pas un transport rapide.' },
          ],
          indice: 'Pense au nom donné à la marche et au vélo.',
          bulles: ['Observe comment Awa se déplace.', 'Nomme la famille qui réunit la marche et le vélo.'],
          quote: I_DOUX,
          explain: 'La marche et le vélo sont les modes doux.',
          src: TRAVAIL,
        },
      ],
    },
    {
      title: 'Le matin à Rivolac',
      lines: [
        'À huit heures, des milliers de voitures et de camions entrent dans la métropole de Rivolac.',
        'La mairie encourage les voisins à partager la même voiture pour aller travailler.',
        'Une voie rapide fait le tour de la ville.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quel nom désigne la pratique encouragée par la mairie ?',
          accepted: ecritures(
            'un covoiturage',
            'le covoiturage',
            'du covoiturage',
            'un co-voiturage',
            'le co-voiturage',
            'un co voiturage',
            'le co voiturage',
          ),
          traps: [
            {
              text: 'autopartage',
              why: 'Avec l’autopartage, on utilise une voiture à tour de rôle. Ici, on voyage ensemble.',
            },
            { text: 'stationnement', why: 'Le stationnement consiste à laisser un véhicule à l’arrêt.' },
          ],
          indice: 'Pense à des collègues qui font le trajet ensemble.',
          bulles: [
            'Relis la deuxième ligne : repère ce que les voisins partagent.',
            'Cherche un nom formé sur « voiture », avec l’idée d’être ensemble.',
          ],
          quote: D_NOUVELLES,
          explain: 'Les voisins font le trajet dans une seule voiture.',
          src: ADEME,
        },
        {
          q: 'Quel nom désigne la voie rapide qui fait le tour de la ville ?',
          accepted: ecritures(
            'une rocade',
            'la rocade',
            'un périphérique',
            'le périphérique',
            'un boulevard périphérique',
            'le boulevard périphérique',
          ),
          traps: [
            { text: 'piste cyclable', why: 'Une piste cyclable est réservée aux vélos.' },
            { text: 'ruelle', why: 'Une ruelle est une petite rue étroite.' },
          ],
          indice: 'Cette route évite le centre.',
          bulles: [
            'Relis la dernière ligne : observe le trajet de cette voie.',
            'Nomme la route rapide qui contourne une agglomération.',
          ],
          quote: C_ROCADE,
          explain: 'Elle permet de contourner la ville.',
          src: 'cnrtl-rocade',
        },
        {
          q: 'Quel mot de quatre lettres désigne en géographie ces véhicules en mouvement vers la ville ?',
          accepted: ecritures('un flux', 'le flux', 'des flux', 'les flux'),
          traps: [
            { text: 'flot', why: 'Ce mot convient à la langue courante, mais la géographie en emploie un autre.' },
            { text: 'rocade', why: 'Il s’agit des véhicules en mouvement, pas de la route.' },
            { text: 'densité', why: 'La densité compte les habitants par kilomètre carré.' },
          ],
          indice: 'Pense à tout ce qui circule, comme un courant.',
          bulles: [
            'Imagine ces véhicules comme un courant qui avance vers la ville.',
            'Cherche le mot court qui désigne ce qui circule.',
          ],
          quote: P_FONCTIONS,
          explain: 'Des personnes et des marchandises qui circulent forment des flux.',
        },
      ],
    },
  ],
};

// Mêmes réponses pour les deux questions sur l’immeuble très élevé. « Gratte-ciel » est invariable ou prend un s.
const IMMEUBLE_TRES_ELEVE = ecritures(
  'un gratte-ciel',
  'le gratte-ciel',
  'des gratte-ciel',
  'les gratte-ciel',
  'des gratte-ciels',
  'les gratte-ciels',
  'un gratte ciel',
  'le gratte ciel',
  'des gratte ciel',
  'les gratte ciel',
  'un building',
  'le building',
  'des buildings',
  'les buildings',
  'une tour',
  'la tour',
  'des tours',
  'les tours',
);

// ——— Notion 4 : le vocabulaire urbain ———

const vocabulaire: Notion = {
  classe: '6e',
  id: 'g6-vocabulaire-urbain',
  title: 'Le vocabulaire de la ville',
  hint: 'Lis le mot lentement : un préfixe (péri-, multi-) ou un mot connu à l’intérieur peut t’aider.',
  version: 2,
  guide: true,
  memo: [
    'L’**urbanisation** concentre la population en ville, où vit le **citadin**.',
    'Près de la ville s’étend l’espace **périurbain** ; un **bidonville** a des habitations de fortune.',
    'La **densité** compte les habitants par km², et un **gratte-ciel** est un immeuble très élevé.',
  ],
  sens: [
    {
      type: 'histoire',
      text: '« Gratte-ciel » copie l’anglo-américain « sky-scraper » : sky veut dire ciel, et scraper, qui gratte.',
      source: 'cnrtl-gratte-ciel',
      citation: S_GRATTE_CIEL,
    },
  ],
  faits: [
    {
      q: 'Que désigne l’urbanisation ?',
      a: 'la concentration croissante de la population dans les villes',
      wrong: [
        { label: 'le retour de la population vers les champs', why: 'L’urbanisation va vers les villes.' },
        { label: 'la disparition de toutes les villes', why: 'C’est l’inverse : les villes se développent.' },
        {
          label: 'la construction d’un seul immeuble',
          why: 'Il s’agit d’un mouvement de population, pas d’un bâtiment.',
        },
      ],
      gap: ['L’', ' est la concentration croissante de la population dans les agglomérations.', ['urbanisation']],
      choix: ['urbanisation', 'agriculture', 'érosion', 'émigration'],
      indice: 'Cherche un mouvement de population lié à la ville.',
      bulles: [
        'Pense à des habitants de plus en plus nombreux en ville.',
        'Cherche l’idée d’un mouvement, et non d’un bâtiment.',
      ],
      quote: C_URBANISATION,
      explain: 'La population se regroupe de plus en plus dans les villes.',
      src: 'cnrtl-urbanisation',
    },
    {
      q: 'Qu’appelle-t-on un bidonville ?',
      a: 'un ensemble d’habitations de fortune à la périphérie de grandes villes',
      wrong: [
        {
          label: 'un quartier de grandes tours de bureaux',
          why: 'Les habitations de fortune sont précaires, pas des tours de bureaux.',
        },
        {
          label: 'un quartier de maisons neuves avec jardin',
          why: 'Ces maisons sont solides : ce ne sont pas des habitations de fortune.',
        },
        { label: 'un centre ancien protégé', why: 'Un bidonville est un habitat précaire, pas un centre protégé.' },
      ],
      gap: [
        'Un bidonville réunit des habitations de ',
        ', construites à la périphérie de grandes villes.',
        ['fortune'],
      ],
      choix: ['fortune', 'luxe', 'vacances', 'prestige'],
      indice: 'Pense à des logements bâtis avec les moyens du bord.',
      bulles: [
        'Imagine des familles qui construisent avec des matériaux récupérés.',
        'Cherche l’idée d’un logement fragile, au bord d’une grande ville.',
      ],
      quote: C_BIDONVILLE,
      explain: 'Des habitations construites avec peu de moyens : l’habitat est précaire.',
      src: 'cnrtl-bidonville',
    },
    {
      q: 'Que signifie « périurbain » ?',
      a: 'situé dans les environs immédiats d’une ville',
      wrong: [
        { label: 'situé au cœur même de la ville', why: '« Péri » veut dire « autour ».' },
        { label: 'situé à l’autre bout du monde', why: '« Environs immédiats » indique la proximité.' },
        { label: 'situé sous le niveau de la mer', why: 'Le mot ne parle pas d’altitude.' },
      ],
      gap: ['Un espace ', ' est situé dans les environs immédiats d’une ville.', ['périurbain']],
      choix: ['périurbain', 'maritime', 'désertique', 'montagnard'],
      indice: 'Regarde le début du mot : « péri ».',
      bulles: ['Observe le mot : « péri » veut dire autour.', 'Relie ensuite « urbain » à la ville.'],
      quote: C_PERIURBAIN,
      explain: '« Péri » veut dire « autour » : autour de la ville.',
      src: 'cnrtl-periurbain',
    },
    {
      q: 'Qu’est-ce que la densité de population ?',
      a: 'le nombre d’habitants par unité de surface',
      wrong: [
        { label: 'la hauteur des immeubles', why: 'La hauteur se mesure en mètres ou en étages.' },
        { label: 'le nombre total d’habitants du monde', why: 'La densité se rapporte à une surface.' },
        {
          label: 'la distance entre deux villes',
          why: 'Une distance n’indique pas combien de personnes vivent sur un espace.',
        },
      ],
      gap: ['La densité s’exprime souvent en habitants par kilomètre ', '.', ['carré', 'carre']],
      indice: 'Compare des habitants et la place qu’ils occupent.',
      bulles: [
        'Imagine deux terrains de même taille, avec plus ou moins d’habitants.',
        'Compare les habitants à la surface. Pense à l’unité qui mesure une grande surface.',
      ],
      quote: C_DENSITE,
      explain: 'On divise le nombre d’habitants par la surface.',
      src: 'cnrtl-densite',
    },
    {
      q: 'Qu’est-ce qu’un gratte-ciel ?',
      a: 'un immeuble très élevé avec de nombreux étages',
      wrong: [
        { label: 'une rue très longue', why: 'Un gratte-ciel est un bâtiment, pas une rue.' },
        { label: 'une maison basse avec un jardin', why: 'Il s’élève au contraire très haut.' },
        { label: 'un nuage de pollution', why: 'C’est un bâtiment, malgré son nom imagé.' },
      ],
      gap: ['Un ', ' est un immeuble très élevé comportant de nombreux étages.', ['gratte-ciel']],
      choix: ['gratte-ciel', 'lotissement', 'faubourg', 'hameau'],
      indice: 'Le nom est une image qui parle d’une très grande hauteur.',
      bulles: [
        'Imagine un bâtiment qui monte bien plus haut que les maisons.',
        'Cherche un bâtiment, et non une rue ou un quartier.',
      ],
      quote: C_GRATTE_CIEL,
      explain: 'Les gratte-ciel marquent la verticalité des centres.',
      src: 'cnrtl-gratte-ciel',
    },
    {
      q: 'Comment nomme-t-on une personne qui habite en ville ?',
      a: 'un citadin',
      wrong: [
        { label: 'un campagnard', why: 'Un campagnard vit à la campagne.' },
        { label: 'un touriste', why: 'Un touriste visite : il n’habite pas forcément la ville.' },
        { label: 'un maire', why: 'Le maire dirige la commune : ce mot ne désigne pas les habitants.' },
      ],
      gap: ['Une personne qui habite une ville est un ', '.', ['citadin']],
      choix: ['citadin', 'campagnard', 'touriste', 'paysan'],
      indice: 'Pense au mot « cité », un autre nom de la ville.',
      bulles: [
        'Pense au mot « cité » : il désigne une ville.',
        'Écarte la personne de passage et celle de la campagne.',
      ],
      quote: C_CITADIN,
      explain: 'Le citadin est la personne qui vit à la ville.',
      src: 'cnrtl-citadin',
    },
  ],
  paires3: [
    ['Urbanisation', 'La population se concentre dans les villes'],
    ['Bidonville', 'Habitat de fortune à la périphérie'],
    ['Densité', 'Habitants par unité de surface'],
  ],
  paires5: [
    ['Urbanisation', 'La population se concentre dans les villes'],
    ['Bidonville', 'Habitat de fortune à la périphérie'],
    ['Densité', 'Habitants par unité de surface'],
    ['Gratte-ciel', 'Immeuble très élevé'],
    ['Citadin', 'Personne qui habite la ville'],
  ],
  libres: [
    {
      q: 'Quel mot désigne le nombre d’habitants par kilomètre carré ?',
      accepted: ecritures(
        'une densité',
        'la densité',
        'une densité de population',
        'la densité de population',
        'la densité de peuplement',
      ),
      traps: [
        { text: 'population', why: 'La population est le nombre d’habitants, sans la surface.' },
        { text: 'superficie', why: 'La superficie est la taille d’un territoire.' },
      ],
      indice: 'Pense à des habitants plus ou moins serrés.',
      bulles: [
        'Imagine beaucoup de personnes sur un petit terrain.',
        'Nomme la mesure qui compare habitants et surface.',
      ],
      quote: C_DENSITE,
      explain: 'Ce nombre compare les habitants à la surface.',
      src: 'cnrtl-densite',
    },
    {
      q: 'Quel mot désigne un ensemble d’habitations de fortune à la périphérie d’une grande ville ?',
      accepted: ecritures(
        'un bidonville',
        'le bidonville',
        'les bidonvilles',
        'des bidonvilles',
        'un bidon-ville',
        'le bidon-ville',
      ),
      traps: [
        {
          text: 'banlieue',
          why: 'La banlieue désigne des communes autour de la ville-centre, pas forcément précaires.',
        },
        { text: 'lotissement', why: 'Un lotissement est un ensemble de terrains divisés pour construire.' },
      ],
      indice: 'Le mot réunit un récipient en métal et la ville.',
      bulles: [
        'Imagine des abris bâtis avec des tôles et du bois récupéré.',
        'Cherche le mot formé d’un récipient et de « ville ».',
      ],
      quote: C_BIDONVILLE,
      explain: '« De fortune » veut dire fait avec les moyens du bord.',
      src: 'cnrtl-bidonville',
    },
    {
      q: 'Quel mot désigne la concentration croissante de la population dans les villes ?',
      accepted: ecritures('une urbanisation', 'l’urbanisation'),
      traps: [
        { text: 'urbanisme', why: 'L’urbanisme est la façon d’aménager la ville.' },
        { text: 'métropole', why: 'Une métropole est une grande ville, pas le mouvement lui-même.' },
      ],
      indice: 'Pense à un grand mouvement qui concerne la ville.',
      bulles: [
        'Pense à l’adjectif qui veut dire « de la ville ».',
        'Cherche le nom du mouvement formé sur cet adjectif.',
      ],
      quote: C_URBANISATION,
      explain: 'La population se regroupe de plus en plus en ville.',
      src: 'cnrtl-urbanisation',
    },
    {
      q: 'Comment appelle-t-on un immeuble très élevé, qui compte de nombreux étages ?',
      accepted: IMMEUBLE_TRES_ELEVE,
      traps: [
        { text: 'lotissement', why: 'Un lotissement est un ensemble de terrains à construire.' },
        { text: 'bidonville', why: 'Un bidonville réunit des habitations de fortune.' },
      ],
      indice: 'Pense à un bâtiment si haut qu’il semble toucher les nuages.',
      bulles: [
        'Imagine le plus haut bâtiment d’un quartier d’affaires.',
        'Cherche le nom composé qui forme une image.',
      ],
      quote: C_GRATTE_CIEL,
      explain: 'Sa grande hauteur donne l’image qui fait son nom.',
      src: 'cnrtl-gratte-ciel',
    },
    {
      q: 'Comment appelle-t-on une personne qui habite en ville ?',
      accepted: ecritures(
        'un citadin',
        'le citadin',
        'une citadine',
        'la citadine',
        'un urbain',
        'l’urbain',
        'une urbaine',
        'l’urbaine',
      ),
      traps: [
        { text: 'campagnard', why: 'Un campagnard vit à la campagne.' },
        { text: 'touriste', why: 'Un touriste visite : il n’habite pas forcément la ville.' },
      ],
      indice: 'Pense au mot « cité ».',
      bulles: ['Pense à un autre mot pour la ville : la cité.', 'Cherche le nom de personne formé sur ce mot.'],
      quote: C_CITADIN,
      explain: 'Cette personne vit à la ville.',
      src: 'cnrtl-citadin',
    },
    {
      q: 'Quel adjectif qualifie un espace situé dans les environs immédiats d’une ville ?',
      accepted: ecritures('périurbain', 'péri-urbain', 'périurbaine', 'péri-urbaine', 'périurbains', 'suburbain'),
      traps: [
        { text: 'urbain', why: 'Cet adjectif désigne la ville en général, pas ses environs.' },
        { text: 'rural', why: 'Cet adjectif désigne la campagne.' },
      ],
      indice: 'Associe « autour » et « ville ».',
      bulles: ['Cherche un début de mot qui veut dire « autour ».', 'Ajoute l’adjectif qui veut dire « de la ville ».'],
      quote: C_PERIURBAIN,
      explain: 'Le début du mot veut dire « autour ».',
      src: 'cnrtl-periurbain',
    },
  ],
  docs: [
    {
      title: 'Croquis d’une métropole',
      lines: [
        'Au centre, des immeubles de plus de cinquante étages abritent des bureaux.',
        'Sur la colline, des familles ont bâti des abris avec des matériaux récupérés.',
        'Aux environs immédiats de la ville, des maisons récentes s’installent sur d’anciens champs.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quel nom désigne les immeubles du centre ?',
          accepted: IMMEUBLE_TRES_ELEVE,
          traps: [
            { text: 'bidonvilles', why: 'Les bidonvilles réunissent des habitations de fortune.' },
            { text: 'lotissements', why: 'Un lotissement est un ensemble de terrains à construire.' },
          ],
          indice: 'Compte les étages.',
          bulles: [
            'Relis la première ligne et observe la hauteur.',
            'Cherche le nom imagé des immeubles les plus hauts.',
          ],
          quote: C_GRATTE_CIEL,
          explain: 'Un immeuble très élevé est un gratte-ciel.',
          src: 'cnrtl-gratte-ciel',
        },
        {
          q: 'Quel nom désigne l’ensemble des abris de la colline ?',
          accepted: ecritures(
            'un bidonville',
            'le bidonville',
            'les bidonvilles',
            'des bidonvilles',
            'un bidon-ville',
            'le bidon-ville',
          ),
          traps: [
            { text: 'lotissement', why: 'Ces abris sont bâtis avec des matériaux récupérés.' },
            { text: 'gratte-ciel', why: 'Ces abris ne sont pas des immeubles très élevés.' },
          ],
          indice: 'Observe les matériaux utilisés.',
          bulles: [
            'Repère comment les familles ont construit leurs abris.',
            'Nomme le quartier fait d’habitations de fortune.',
          ],
          quote: C_BIDONVILLE,
          explain: 'Ce sont des habitations de fortune.',
          src: 'cnrtl-bidonville',
        },
        {
          q: 'Quel adjectif qualifie l’espace où s’installent les maisons récentes ?',
          accepted: ecritures('périurbain', 'péri-urbain', 'suburbain'),
          traps: [
            { text: 'rural', why: 'Cet espace touche la ville et se construit.' },
            { text: 'urbain', why: 'Il s’agit des environs, et non de la ville en général.' },
          ],
          indice: 'Pense à « autour de la ville ».',
          bulles: [
            'Relis la dernière ligne : repère la position de ces maisons.',
            'Associe le début « autour » à l’adjectif de la ville.',
          ],
          quote: C_PERIURBAIN,
          explain: 'Cet espace est aux environs immédiats de la ville.',
          src: 'cnrtl-periurbain',
        },
      ],
    },
    {
      title: 'Belmonde change',
      lines: [
        'En trente ans, beaucoup d’habitants des campagnes se sont installés à Belmonde.',
        'La part de la population du pays qui vit en ville augmente sans cesse.',
        'La surface de Belmonde, elle, n’a pas changé : on y vit plus serré.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quel mot désigne la hausse continue de la population qui vit en ville ?',
          accepted: ecritures('une urbanisation', 'l’urbanisation'),
          traps: [
            { text: 'métropolisation', why: 'Le texte ne dit rien des très grandes villes ni de leurs richesses.' },
            { text: 'urbanisme', why: 'L’urbanisme est la façon d’aménager la ville.' },
          ],
          indice: 'Observe ce qui augmente à la deuxième ligne.',
          bulles: [
            'Relis la deuxième ligne : repère le mouvement décrit.',
            'Nomme ce mouvement avec un mot proche d’« urbain ».',
          ],
          quote: C_URBANISATION,
          explain: 'La population se concentre de plus en plus en ville.',
          src: 'cnrtl-urbanisation',
        },
        {
          q: 'Les nouveaux venus vivent maintenant en ville. Quel nom désigne les personnes qui y vivent ?',
          accepted: ecritures(
            'les citadins',
            'des citadins',
            'un citadin',
            'le citadin',
            'les citadines',
            'des citadines',
            'les urbains',
            'des urbains',
          ),
          traps: [
            { text: 'campagnards', why: 'Ils vivent désormais en ville.' },
            { text: 'touristes', why: 'Ils se sont installés : ils ne font pas que visiter.' },
          ],
          indice: 'Pense au mot « cité ».',
          bulles: [
            'Compare leur ancien lieu de vie et le nouveau.',
            'Cherche le nom des personnes qui vivent à la ville.',
          ],
          quote: C_CITADIN,
          explain: 'Ils habitent maintenant la ville.',
          src: 'cnrtl-citadin',
        },
        {
          q: 'On compare les habitants de Belmonde à sa surface. Quel mot désigne cette mesure ?',
          accepted: ecritures(
            'une densité',
            'la densité',
            'une densité de population',
            'la densité de population',
            'la densité de peuplement',
          ),
          traps: [
            { text: 'superficie', why: 'La superficie est la surface seule : le texte dit qu’elle ne change pas.' },
            { text: 'population', why: 'La population est le nombre d’habitants, sans la surface.' },
          ],
          indice: 'Pense à des habitants serrés.',
          bulles: [
            'Repère les deux éléments comparés : habitants et surface.',
            'Nomme la mesure en habitants par kilomètre carré.',
          ],
          quote: C_DENSITE,
          explain: 'Plus d’habitants par kilomètre carré : cette mesure augmente.',
          src: 'cnrtl-densite',
        },
      ],
    },
  ],
};

// ——— Notion 5 : la ville de demain (sous-thème du programme) ———

const villeDemain: Notion = {
  classe: '6e',
  id: 'g6-ville-demain',
  title: 'La ville de demain : problèmes et solutions',
  hint: 'Pense aux problèmes d’aujourd’hui : lequel un choix permet-il de réduire ?',
  memo: [
    'Les métropoles font face à des problèmes : bruit, air pollué, **îlot de chaleur**, **inégalités**.',
    'Imaginer la ville du futur, c’est faire de la **prospective** : déplacements, approvisionnement, architecture, vivre ensemble.',
    'La ville de demain dépend des choix faits aujourd’hui. Les citoyens y ont un rôle. La **ville durable** cherche à préserver l’avenir.',
  ],
  faits: [
    {
      q: 'De quoi dépend la ville de demain ?',
      a: 'des choix faits aujourd’hui',
      wrong: [
        { label: 'uniquement du hasard', why: 'Des choix actuels la préparent.' },
        { label: 'des choix faits seulement il y a mille ans', why: 'C’est maintenant que l’on décide pour la suite.' },
        { label: 'de la couleur des panneaux', why: 'La couleur ne décide pas de l’avenir d’une ville.' },
      ],
      gap: ['La ville de demain résulte de choix faits ', '.', ['aujourd’hui', "aujourd'hui"]],
      choix: ['aujourd’hui', 'au Moyen Âge', 'par hasard'],
      quote: E_CHOIX,
      explain: 'Chaque décision d’aménagement prépare la ville future.',
      src: EDUSCOL,
    },
    {
      q: 'Quel problème l’étalement urbain et les mobilités posent-ils aux métropoles ?',
      a: 'un coût en énergie',
      wrong: [
        { label: 'des trajets plus courts pour tous', why: 'Une ville étalée allonge au contraire les distances.' },
        { label: 'une baisse du nombre d’habitants', why: 'L’étalement accompagne la croissance de la ville.' },
        {
          label: 'la disparition de la circulation',
          why: 'Les habitants continuent de se déplacer, souvent plus loin.',
        },
      ],
      gap: ['L’étalement et les mobilités posent un problème de coût ', '.', ['énergétique', 'energetique']],
      choix: ['énergétique', 'postal', 'musical'],
      quote: E_ENERGIE,
      explain: 'Plus les trajets sont longs, plus ils demandent d’énergie.',
      src: EDUSCOL,
    },
    {
      q: 'Quelle nuisance fait partie des problèmes environnementaux des métropoles ?',
      a: 'le bruit',
      wrong: [
        { label: 'le calme excessif', why: 'Les nuisances citées sont liées au bruit.' },
        { label: 'le manque de bâtiments', why: 'Les métropoles sont très bâties.' },
        { label: 'le gel permanent', why: 'Ce n’est pas un problème propre aux métropoles.' },
      ],
      gap: ['Les habitants subissent des problèmes de qualité de l’air et des nuisances liées au ', '.', ['bruit']],
      quote: E_NUISANCES,
      explain: 'Le bruit et la pollution de l’air pèsent sur la qualité de vie.',
      src: EDUSCOL,
    },
    {
      q: 'Comment s’appelle le phénomène qui rend la ville plus chaude que les environs ?',
      a: 'l’îlot de chaleur',
      wrong: [
        { label: 'la vague de froid', why: 'Il s’agit au contraire d’un air plus chaud.' },
        { label: 'la pollution sonore', why: 'La pollution sonore désigne le bruit.' },
        { label: 'l’étalement urbain', why: 'L’étalement désigne la ville qui gagne de la surface.' },
      ],
      gap: ['Le béton garde la chaleur et les arbres manquent : la ville forme un îlot de ', '.', ['chaleur']],
      quote: G_ILOT,
      explain:
        'Les matériaux de construction gardent la chaleur et il manque des plantes : la ville chauffe davantage.',
      src: ILOT,
    },
    {
      q: 'Une métropole veut loger de nouveaux habitants sans trop allonger leurs trajets. Quel choix est le plus adapté ?',
      a: 'construire près d’une station de tramway ou de métro',
      wrong: [
        {
          label: 'construire loin de tout, sur des champs',
          why: 'Les trajets deviennent plus longs et la ville s’étale.',
        },
        {
          label: 'construire au bord d’une autoroute, sans transport en commun',
          why: 'Les habitants dépendraient de la voiture.',
        },
        {
          label: 'espacer de grandes maisons à la sortie de la ville',
          why: 'La ville s’étend et les distances augmentent.',
        },
      ],
      gap: [
        'Construire près du tramway ou du métro, plutôt que loin sur des champs, limite l’',
        ' urbain.',
        ['étalement'],
      ],
      quote: E_ENERGIE,
      explain: 'Loger près des transports limite l’étalement et l’énergie dépensée pour se déplacer.',
      src: EDUSCOL,
    },
    {
      q: 'Quel problème social les métropoles rencontrent-elles ?',
      a: 'des inégalités entre habitants et quartiers',
      wrong: [
        { label: 'une égalité parfaite partout', why: 'Les inégalités urbaines sont justement citées comme problème.' },
        { label: 'l’absence d’habitants', why: 'Les métropoles attirent beaucoup de monde.' },
        { label: 'un climat polaire', why: 'C’est une question de climat, pas un problème social.' },
      ],
      gap: ['Les métropoles connaissent des problèmes liés aux ', ' urbaines.', ['inégalités', 'inegalites']],
      choix: ['inégalités', 'marées', 'saisons'],
      quote: E_INEGALITES,
      explain: 'Les quartiers n’offrent pas à tous les mêmes conditions de vie.',
      src: EDUSCOL,
    },
  ],
  paires3: [
    ['Prospective', 'Réfléchir aux futurs possibles d’un territoire'],
    ['Îlot de chaleur', 'Zone urbaine plus chaude que ses environs'],
    ['Ville durable', 'Ville qui tient compte de l’avenir'],
  ],
  paires5: [
    ['Prospective', 'Réfléchir aux futurs possibles d’un territoire'],
    ['Îlot de chaleur', 'Zone urbaine plus chaude que ses environs'],
    ['Ville durable', 'Ville qui tient compte de l’avenir'],
    ['Ville compacte', 'Ville qui regroupe les constructions sur peu d’espace'],
    ['Ville étalée', 'Ville qui s’étend loin sur son pourtour'],
  ],
  libres: [
    {
      q: 'Quel mot désigne la démarche qui consiste à réfléchir à la ville du futur et aux choix possibles (il commence par « pro ») ?',
      accepted: ['prospective', 'la prospective', 'la prospective territoriale', 'prospective territoriale'],
      traps: [
        { text: 'prospectus', why: 'Un prospectus est un petit document publicitaire.' },
        { text: 'archéologie', why: 'L’archéologie étudie le passé.' },
      ],
      quote: P_PROSPECTIVE,
      explain: 'La prospective imagine les futurs possibles d’un territoire.',
    },
    {
      q: 'Complète : « La ville qui vise le développement durable s’appelle la ville … »',
      accepted: ['durable', 'la ville durable', 'ville durable'],
      traps: [
        {
          text: 'verte',
          why: 'La ville verte met la nature en avant : c’est une autre idée. Ici, la phrase parle de développement durable.',
        },
        {
          text: 'écologique',
          why: '« Écologique » ne reprend pas les mots de la phrase : on parle de la ville durable.',
        },
        { text: 'étalée', why: 'La ville étalée désigne une ville qui s’étend loin.' },
      ],
      quote: E_DURABLE,
      explain: 'Développement durable : ville durable.',
      src: EDUSCOL,
    },
    {
      q: 'Quel adjectif qualifie la ville opposée à la ville étalée, plus resserrée sur elle-même ?',
      accepted: ['compacte', 'la ville compacte', 'ville compacte', 'dense', 'la ville dense', 'ville dense'],
      traps: [
        { text: 'périurbaine', why: 'Périurbain désigne les environs de la ville.' },
        { text: 'dispersée', why: 'Une ville dispersée est le contraire d’une ville resserrée.' },
      ],
      quote: E_COMPACTE,
      explain: 'La ressource oppose la ville étalée à la ville compacte, ou construite en hauteur.',
      src: EDUSCOL,
    },
  ],
  docs: [
    {
      title: 'Débat à Clairval',
      lines: [
        'La métropole de Clairval veut construire de nouveaux logements.',
        'Un premier projet les installe loin du centre, sur des champs, avec de grandes maisons.',
        'Un second les construit près d’une station de tramway, dans des immeubles plus hauts. La mairie invite les habitants à en discuter.',
      ],
      qs: [
        {
          q: 'Quel projet limite le plus l’étalement urbain ?',
          a: 'le second, près du tramway',
          wrong: [
            { label: 'le premier, sur des champs', why: 'Il étend la ville loin du centre.' },
            { label: 'aucun, car construire ne change rien', why: 'L’emplacement change l’étendue de la ville.' },
          ],
          quote: E_COMPACTE,
          explain: 'La ville compacte regroupe les logements au lieu de s’étendre.',
          src: EDUSCOL,
        },
        {
          q: 'Pourquoi la réunion avec les habitants est-elle importante ?',
          a: 'les citoyens ont une place dans les choix d’aménagement',
          wrong: [
            { label: 'les habitants ne sont jamais concernés', why: 'La ville de demain les concerne directement.' },
            { label: 'la décision est prise par tirage au sort', why: 'Le texte parle d’une discussion.' },
          ],
          quote: E_CITOYENS,
          explain: 'La ressource Éduscol demande de comprendre le rôle des citoyens.',
          src: EDUSCOL,
        },
        {
          q: 'Quel problème le premier projet risque-t-il d’aggraver ?',
          a: 'l’énergie dépensée pour les trajets',
          wrong: [
            {
              label: 'la chaleur dans la rue bétonnée du centre',
              why: 'Le premier projet se situe loin du centre, sur des champs.',
            },
            { label: 'le trop grand nombre de stations de tramway', why: 'Ce projet est loin du tramway.' },
            { label: 'le manque de discussion sur les écoles', why: 'Le texte ne parle pas d’écoles.' },
          ],
          quote: E_ENERGIE,
          explain: 'Loin du centre, les trajets sont plus longs et demandent plus d’énergie.',
          src: EDUSCOL,
        },
      ],
    },
    {
      title: 'Un projet de quartier vert',
      lines: [
        'Dans une rue très bétonnée, les étés sont étouffants.',
        'La commune veut planter des arbres et ouvrir un parc.',
        'Elle imagine aussi des capteurs numériques pour suivre la circulation.',
      ],
      qs: [
        {
          q: 'Quel problème les arbres cherchent-ils à réduire ici ?',
          a: 'l’îlot de chaleur',
          wrong: [
            { label: 'le manque de gratte-ciel', why: 'Les arbres n’ajoutent pas de gratte-ciel.' },
            { label: 'la hausse du nombre d’écoles', why: 'Le texte parle de la chaleur.' },
          ],
          quote: M_FRAIS,
          explain: 'La nature rafraîchit la ville : elle aide à réduire l’îlot de chaleur.',
          src: NATURE,
        },
        {
          q: 'À quelle idée de la ville de demain les capteurs numériques font-ils penser ?',
          a: 'la ville intelligente et connectée',
          wrong: [
            { label: 'la ville sans électricité', why: 'Les capteurs utilisent des outils numériques.' },
            { label: 'la ville abandonnée', why: 'La commune investit au contraire dans son quartier.' },
          ],
          quote: E_UTOPIES,
          explain: 'La ressource cite la ville intelligente et connectée.',
          src: EDUSCOL,
        },
        {
          q: 'D’après le texte, quel élément de la rue peut garder la chaleur ?',
          a: 'le béton',
          wrong: [
            { label: 'les capteurs numériques', why: 'Ils suivent la circulation.' },
            { label: 'le futur parc', why: 'Le parc doit au contraire rafraîchir.' },
            { label: 'les arbres prévus', why: 'Les arbres aident à rafraîchir.' },
          ],
          quote: G_MATERIAUX,
          explain: 'Les matériaux de construction, comme le béton, emmagasinent la chaleur.',
          src: ILOT,
        },
      ],
    },
  ],
};

export const NOTIONS: readonly Notion[] = [metropoles, peripheries, mobilites, vocabulaire, villeDemain];
export const SKILLS: readonly Skill[] = NOTIONS.map((n) => notion(n));
