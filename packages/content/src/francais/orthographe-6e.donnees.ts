/**
 * Données du chapitre « Orthographe » (6e) : faits cités et phrases écrites pour l'exercice. Chaque fait porte
 * l'identifiant de sa source (registre `sources.ts`) et sa citation exacte. Dans les phrases, « … » marque la place
 * du mot à écrire ; un seul mot de la série convient. Aucun prénom.
 */
import type { Fait } from './phrases.donnees.ts';

const PROGRAMME = 'francais-cycle3-2025';

const f = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => f(id, PROGRAMME, citation);
const ac = (id: string, mot: string, citation: string) => f(id, `academie-${mot}`, citation);

export const FAITS_ORTHOGRAPHE_6E: readonly Fait[] = [
  prog(
    'o6-programme',
    'Améliorer son orthographe grammaticale dans le cadre de la production d’écrits ou d’exercices d’entraînement',
  ),
  prog('o6-mots', 'Écrire correctement les mots fréquents en situation autonome'),
  prog('o6-substitution', 'substitution (ou remplacement)'),
  prog('o6-invariable', 'caractère invariable est souligné'),
  prog('o6-supports', 'copies, dictées, prises de notes, productions personnelles'),
  ac(
    'o6-ce',
    'om2-ce-pronom',
    "Ce s'élide en c' devant un mot commençant par a ou devant les formes de 3e personne du verbe être commençant par une voyelle",
  ),
  ac('o6-se', 'om2-se', 'Forme atone du pronom personnel réfléchi de la troisième personne du singulier et du pluriel'),
  ac('o6-se-elision', 'om2-se', 'Le e s’élide devant une voyelle ou un h muet'),
  ac('o6-savoir', 'savoir', 'Avoir un fait, une information, etc. présents à l’esprit, en être instruit'),
  ac('o6-sait', 'savoir', 'Il sait les détails de l’affaire.'),
  ac('o6-quand', 'quand', 'À valeur temporelle. Lorsque, dans le temps que ; au moment où'),
  ac('o6-quand-question', 'quand', 'À quel moment, dans combien de temps.'),
  ac('o6-quand-latin', 'quand', 'XIe siècle. Issu du latin quando, de même sens.'),
  f('o6-quant', 'cnrtl-quant-a', 'Pour ce qui est de, en ce qui concerne.'),
  ac('o6-que', 'om2-que', "e s'élide devant une voyelle ou un h muet"),
  ac('o6-en', 'en', 'il équivaut à lui, elle, eux, elles, cela, précédés généralement de la préposition de'),
  ac('o6-en-latin', 'en', 'Du latin inde, proprement, « de là, à partir de là »'),
  ac('o6-peu', 'peu', 'En petite quantité, pas beaucoup.'),
  ac('o6-peu-latin', 'peu', 'Issu du latin paucum, « peu nombreux »'),
  ac('o6-pouvoir', 'pouvoir', 'Être en état, en mesure de'),
  ac('o6-peut', 'pouvoir', "Il est vrai qu'il peut beaucoup."),
  ac('o6-ni', 'ni', 'Sert à unir, dans les phrases négatives, deux éléments du discours ayant la même fonction.'),
  ac('o6-ni-latin', 'ni', 'Issu du latin nec, « et... ne...pas, ni, pas plus que »'),
  ac('o6-ne', 'ne', "s'élide devant une voyelle ou un h muet"),
  f('o6-y', 'cnrtl-y', "représente le lieu où l'on est ou le lieu où l'on va"),
  ac('o6-sans', 'sans', 'Marque l’absence, le manque, l’exclusion d’un être ou d’une chose.'),
  // Mots invariables : la citation relève l'en-tête de l'article (mot et classe accolés), pas une phrase ; le titre de
  // la source le signale.
  ac('o6-parmi', 'parmi', 'PARMIpréposition'),
  ac('o6-malgre', 'malgre', 'MALGRÉpréposition'),
  ac('o6-pendant', 'pendant', 'PENDANTpréposition'),
  ac('o6-selon', 'selon', 'SELONpréposition'),
  f('o6-depuis', 'cnrtl-depuis', 'DEPUISpréposition et adverbe'),
  ac('o6-pourtant', 'pourtant', 'POURTANTadverbe'),
  ac('o6-parfois', 'parfois', 'PARFOISadverbe'),
  ac('o6-ailleurs', 'ailleurs', 'AILLEURSadverbe de lieu'),
  ac('o6-autrefois', 'autrefois', 'AUTREFOISadverbe'),
  ac('o6-aussitot', 'aussitot', 'AUSSITÔTadverbe de temps'),
  ac('o6-puisque', 'puisque', 'conjonction de subordination'),
  ac('o6-lorsque', 'lorsque', 'conjonction de subordination'),
  ac('o6-cependant', 'cependant', 'CEPENDANTadverbe'),
  ac('o6-desormais', 'desormais', 'DÉSORMAISadverbe de temps'),
  ac('o6-neanmoins', 'neanmoins', 'NÉANMOINSadverbe'),
  ac('o6-davantage', 'davantage', 'DAVANTAGEadverbe'),
  ac('o6-dorenavant', 'dorenavant', 'DORÉNAVANTadverbe'),
  ac(
    'o6-dorenavant-origine',
    'dorenavant',
    "XIIe siècle, d'or en avant. Composé de d'or (de de et d'or(e), au sens ancien de « maintenant ») et d'en avant",
  ),
  f('o6-volontiers', 'cnrtl-volontiers', 'VOLONTIERSadverbe'),
  f('o6-toutefois', 'cnrtl-toutefois', 'TOUTEFOISadverbe'),
  ac('o6-aupres', 'aupres', 'AUPRÈSadverbe'),
  ac('o6-guere', 'guere', 'GUÈREadverbe'),
  ac('o6-quelquefois', 'quelquefois', 'QUELQUEFOISadverbe'),
];

export function faitOrthographe6e(id: string): Fait {
  const found = FAITS_ORTHOGRAPHE_6E.find((x) => x.id === id);
  if (!found) throw new Error(`fait inconnu : ${id}`);
  return found;
}

/** Sources d'une notion : celles des faits cités, sans doublon. */
export const sourcesOrthographe6e = (...ids: readonly string[]): string[] => [
  ...new Set(ids.map((id) => faitOrthographe6e(id).source)),
];

// ───────────────────────── Homophones ─────────────────────────

export interface Emploi {
  readonly mot: string;
  /** Bulle 1 : l'essai à faire. */
  readonly essai: string;
  /** Bulle 2 : ce qu'on vérifie. */
  readonly controle: string;
  /** Pourquoi ce mot ne convient pas quand il est choisi à tort. */
  readonly refus: string;
  /** Explication d'une erreur quand c'est ce mot qu'il fallait. */
  readonly pourquoi: string;
  /** Phrases à un trou : régulières (niveaux 1 à 3, 5) puis moins fréquentes (niveaux 4 et 5). */
  readonly simples: readonly string[];
  readonly difficiles: readonly string[];
}

export interface Serie {
  readonly emplois: readonly Emploi[];
  /** Distracteur hors de la série (même son), pour les séries de deux mots. */
  readonly intrus?: { readonly mot: string; readonly why: string };
  /** Mot hors de la série, de même son : il désigne le mot attendu sans le proposer (niveaux 4 et 5). */
  readonly son: string;
  readonly indice: string;
}

export const CEST: Serie = {
  son: 'ces',
  indice: 'Teste « cela est », puis « me suis », puis « savait ». Garde l’essai qui marche.',
  emplois: [
    {
      mot: 'c’est',
      refus: '« c’est » voudrait dire « cela est ».',
      essai: 'Remplace le mot cherché par « cela est ». La phrase garde son sens.',
      controle: 'Vérifie que ce mot montre ou reprend une chose.',
      pourquoi: 'On peut dire « cela est » : écris « c’est ».',
      simples: [
        '… une très belle journée.',
        'Regarde, … mon nouveau vélo.',
        '… trop tard pour jouer.',
        '… la première fois que je viens.',
        '… à toi de lancer le dé.',
        'La sortie, … par ici.',
        '… notre arrêt de bus.',
      ],
      difficiles: [
        'Je crois que … ton tour.',
        'Dis-moi si … vrai.',
        'Ne bouge pas, … dangereux.',
        'Voilà pourquoi … important.',
        'Tu verras comme … joli.',
      ],
    },
    {
      mot: 's’est',
      refus: '« s’est » demande « je me suis » avec « je ».',
      essai: 'Mets « je » à la place du sujet. Essaie ensuite « me suis ».',
      controle: 'Repère le participe passé qui suit. Le sujet est aussi concerné par l’action.',
      pourquoi: '« Je me suis » convient avec « je » : écris « s’est ».',
      simples: [
        'Le chat … caché sous le lit.',
        'Ma sœur … levée très tôt.',
        'Il … trompé de salle.',
        'La porte … fermée toute seule.',
        'Le cycliste … blessé au genou.',
        'Elle … assise près de la fenêtre.',
        'Mon voisin … endormi dans le train.',
      ],
      difficiles: [
        'Où …-il caché ?',
        'Personne ne … plaint du bruit.',
        'Après la course, elle … reposée.',
        'La rivière … mise à monter.',
        'Comment …-elle échappée ?',
      ],
    },
    {
      mot: 'sait',
      refus: '« sait » vient du verbe savoir.',
      essai: 'Remplace le mot cherché par « savait ». La phrase garde son sens.',
      controle: 'Retrouve le verbe savoir : connaître une chose ou pouvoir la faire.',
      pourquoi: 'On peut dire « savait » : écris « sait », du verbe savoir.',
      simples: [
        'Il … nager depuis l’été.',
        'Elle … sa leçon par cœur.',
        'Il … très bien dessiner.',
        'Il … tout sur ce château.',
        'Elle … jouer aux échecs.',
        'Chacun … que la salle ferme à midi.',
        'Qui … compter à l’envers ?',
      ],
      difficiles: [
        'Personne ne … où est la clé.',
        'Que …-il faire de ses mains ?',
        'Je me demande si elle … la vérité.',
        'Il ne … pas encore siffler.',
        '…-on pourquoi le car est en retard ?',
      ],
    },
  ],
};

export const QUAND: Serie = {
  son: 'camp',
  indice: 'Teste « lorsque », puis « en ce qui concerne », puis « que » suivi de « en ».',
  emplois: [
    {
      mot: 'quand',
      refus: '« quand » parle d’un moment.',
      essai: 'Remplace le mot cherché par « lorsque » ou « à quel moment ».',
      controle: 'Vérifie que la phrase parle d’un moment.',
      pourquoi: 'On parle d’un moment : écris « quand ».',
      simples: [
        'Je rentre … la nuit tombe.',
        '… partirons-nous en vacances ?',
        'Préviens-moi … tu arrives.',
        'Le chien aboie … on sonne.',
        '… il pleut, nous jouons à l’intérieur.',
        'Dis-moi … le film commence.',
        'Il sourit … il voit son ami.',
      ],
      difficiles: [
        'Nul ne sait … il reviendra.',
        'Même … il fait froid, elle sort.',
        'Je me demande … partira le train.',
        'Jusqu’à … resterez-vous ici ?',
        'Depuis ce jour, il rit … on parle de ski.',
      ],
    },
    {
      mot: 'quant',
      refus: '« quant » se construit avec « à », « au » ou « aux ».',
      essai: 'Remplace « quant à » par « en ce qui concerne ».',
      controle: 'Regarde juste après : tu dois voir « à », « au » ou « aux ».',
      pourquoi: 'Le sens est « en ce qui concerne » : écris « quant ».',
      simples: [
        '… à moi, je préfère lire.',
        '… au match, il est annulé.',
        'Mes frères sortent ; … à mes sœurs, elles restent.',
        '… à la météo, elle est bonne.',
        '… aux billets, ils sont tous vendus.',
        'Je range ; … à toi, tu balaies.',
        '… au dessert, il est prêt.',
      ],
      difficiles: [
        'Elle hésite … au choix du film.',
        'Il n’a rien dit … à son départ.',
        'La classe est d’accord ; … aux parents, ils réfléchissent.',
        'Rassure-toi … à la suite du voyage.',
        '… au reste de la journée, il sera calme.',
      ],
    },
    {
      mot: 'qu’en',
      refus: '« qu’en » réunit « que » et « en ».',
      essai: 'Coupe le mot en deux : « que » puis « en ».',
      controle: 'Regarde ce que « en » apporte : lieu, moment, moyen ou chose.',
      pourquoi: 'Il y a « que » et « en » : écris « qu’en ».',
      simples: [
        'Il ne neige ici … hiver.',
        'Elle ne voyage … train.',
        'Nous ne partons … été.',
        'Ce vieux jouet, … as-tu fait ?',
        'Ces billes, … feras-tu ?',
        'On ne le voit … fin de semaine.',
        'Il ne paie … espèces.',
      ],
      difficiles: [
        'Ce bateau ne sort … été.',
        'Elle ne se déplace … bus.',
        'Ton billet gagnant, … as-tu fait ?',
        'Ce roman n’existe … anglais.',
        'Ce jeu ne se joue … équipe.',
      ],
    },
  ],
};

export const PEU: Serie = {
  son: 'peux',
  intrus: { mot: 'peux', why: '« peux » va avec « je » ou « tu ». Regarde le sujet de la phrase.' },
  indice: 'Essaie « pouvait » à la place. La phrase garde-t-elle un sens ?',
  emplois: [
    {
      mot: 'peu',
      refus: '« peu » désigne une petite quantité.',
      essai: 'Essaie « pouvait » à la place du mot cherché : la phrase n’a plus de sens.',
      controle: 'Cherche une petite quantité : « un peu », « très peu ».',
      pourquoi: 'On parle d’une petite quantité, pas du verbe pouvoir : écris « peu ».',
      simples: [
        'Il reste un … de soupe.',
        'Elle mange … le matin.',
        'Mon frère dort très ….',
        'Il y a … de monde au parc.',
        'Ajoute un … de sel.',
        'J’ai … de temps ce soir.',
        'Ce livre est un … long.',
      ],
      difficiles: [
        'Ce voisin parle …, mais bien.',
        'Depuis …, il marche seul.',
        'Elle est trop … attentive.',
        'Ce chemin est … fréquenté.',
        'Il faut patienter un ….',
      ],
    },
    {
      mot: 'peut',
      refus: '« peut » vient du verbe pouvoir.',
      essai: 'Remplace le mot cherché par « pouvait ». La phrase garde son sens.',
      controle: 'Retrouve le verbe pouvoir avec un sujet au singulier.',
      pourquoi: 'On peut dire « pouvait » : écris « peut », du verbe pouvoir.',
      simples: [
        'Il … venir demain.',
        'Elle … porter ce sac.',
        'On … jouer dans la cour.',
        'Le chat … grimper à l’arbre.',
        'Mon père … réparer le vélo.',
        'Chacun … donner son avis.',
        'La pluie … tomber ce soir.',
      ],
      difficiles: [
        'Que …-on faire contre le vent ?',
        'Personne ne … entrer sans clé.',
        'Comme tout le monde, il … se tromper.',
        'Où …-il bien se cacher ?',
        'Rien ne … l’arrêter.',
      ],
    },
  ],
};

export const NI: Serie = {
  son: 'nid',
  intrus: { mot: 'nid', why: '« nid » est un nom : la maison d’un oiseau. Il ne convient pas ici.' },
  indice: 'Peux-tu couper le mot en « ne » et « y » ? Sinon, relie-t-il deux éléments ?',
  emplois: [
    {
      mot: 'ni',
      refus: '« ni » relie deux éléments.',
      essai: 'Cherche une négation avec « ne » ou « sans » dans la phrase.',
      controle: 'Vérifie que le mot relie deux éléments de même rôle.',
      pourquoi: 'Le mot relie deux éléments dans une négation : écris « ni ».',
      simples: [
        'Je n’aime ni le froid … la pluie.',
        'Il n’a ni frère … sœur.',
        'Ce chien n’est ni grand … petit.',
        'Elle ne boit ni lait … jus.',
        'Nous n’avons vu ni renard … hibou.',
        'Il part sans gants … bonnet.',
        'Je ne veux ni crier … pleurer.',
      ],
      difficiles: [
        'Il n’a répondu ni à ma lettre … à mon appel.',
        'Elle ne voit ni ses cousins … ses voisins.',
        'Ce plat n’est ni trop salé … trop sucré.',
        'Ni la mer … la montagne ne me tentent.',
        'Il reste sans manger … boire.',
      ],
    },
    {
      mot: 'n’y',
      refus: '« n’y » réunit « ne » et « y ».',
      essai: 'Coupe le mot en deux : « ne » puis « y ».',
      controle: 'Regarde la suite : un verbe suit dans une phrase négative.',
      pourquoi: 'Le mot réunit « ne » et « y » devant un verbe : écris « n’y ».',
      simples: [
        'On … voit rien dans ce couloir.',
        'Je … comprends rien.',
        'Elle … est jamais allée.',
        'Il … a plus de pain.',
        'Tu … penses plus.',
        'Nous … pouvons rien.',
        'Le chat … touche pas.',
      ],
      difficiles: [
        'Pourquoi … vas-tu pas ?',
        'Cet enfant … prête aucune attention.',
        'Je regrette que tu … sois pas.',
        'Même le guide … changera rien.',
        'Vous … trouverez personne.',
      ],
    },
  ],
};

export const SANS: Serie = {
  son: 'sent',
  intrus: { mot: 'sent', why: '« sent » vient du verbe sentir. Aucune odeur ni impression ici.' },
  indice: 'Dis la phrase avec « je ». Entends-tu « m’en » ou un manque ?',
  emplois: [
    {
      mot: 'sans',
      refus: '« sans » marque un manque.',
      essai: 'Cherche un manque : une chose est absente ou n’est pas faite.',
      controle: 'Regarde la suite : tu trouves un nom ou un infinitif.',
      pourquoi: 'La phrase parle d’un manque : écris « sans ».',
      simples: [
        'Il sort … manteau.',
        'Elle lit … ses lunettes.',
        'Nous partons … le chien.',
        'Je bois mon chocolat … sucre.',
        'Ce vélo roule … lumière.',
        'Voici un ciel … nuage.',
        'Elle chante … musique.',
      ],
      difficiles: [
        'Il est parti … même nous saluer.',
        'Elle a réussi … aucune aide.',
        'On ne peut pas vivre … eau.',
        'Il parle … réfléchir.',
        'La barque avance … bruit.',
      ],
    },
    {
      mot: 's’en',
      refus: '« s’en » demande « m’en » avec « je ».',
      essai: 'Mets « je » comme sujet. Essaie « m’en » devant le verbe.',
      controle: 'Vérifie qu’un verbe suit ce mot.',
      pourquoi: 'Avec « je », on dirait « m’en » devant le verbe : écris « s’en ».',
      simples: [
        'Il … va très tôt.',
        'Elle … souvient encore.',
        'Mon père … occupe ce soir.',
        'Les enfants … vont à pied.',
        'Il … sert pour couper le pain.',
        'Ma voisine … plaint souvent.',
        'Chacun … méfie déjà.',
      ],
      difficiles: [
        'Personne ne … aperçoit.',
        'Il ne doit pas … étonner.',
        'Le chat peut très bien … passer.',
        'Elle refuse de … mêler.',
        'Comment va-t-il … sortir ?',
      ],
    },
  ],
};

export const SERIES: readonly Serie[] = [CEST, QUAND, PEU, NI, SANS];

// ───────────────────────── Mots invariables ─────────────────────────

export interface MotInvariable6e {
  readonly mot: string;
  readonly classe: 'adverbe' | 'préposition' | 'conjonction de subordination';
  readonly fait: string;
  /** Niveaux 1 à 3 (courant) ou 4 et 5 (difficile). */
  readonly niveau: 'courant' | 'difficile';
  /** Phrase à un trou. */
  readonly phrase: string;
  /** Début du mot, donné au niveau 3 : aucun autre mot ainsi commencé ne convient à la phrase. */
  readonly debut: string;
  /** Erreurs typiques d'écriture. */
  readonly fautes: readonly [string, string, string];
}

const mi = (
  niveau: MotInvariable6e['niveau'],
  classe: MotInvariable6e['classe'],
  [mot, fait, debut]: readonly [mot: string, fait: string, debut: string],
  fautes: MotInvariable6e['fautes'],
  phrase: string,
): MotInvariable6e => ({ niveau, classe, mot, fait, debut, fautes, phrase });

const courant = (
  classe: MotInvariable6e['classe'],
  m: readonly [string, string, string],
  fautes: MotInvariable6e['fautes'],
  phrase: string,
) => mi('courant', classe, m, fautes, phrase);
const difficile = (
  m: readonly [string, string, string],
  fautes: MotInvariable6e['fautes'],
  phrase: string,
  classe: MotInvariable6e['classe'] = 'adverbe',
) => mi('difficile', classe, m, fautes, phrase);

export const MOTS_INVARIABLES_6E: readonly MotInvariable6e[] = [
  courant('préposition', ['parmi', 'o6-parmi', 'parm'], ['parmis', 'parmit', 'parmie'], 'La clé était … mes cahiers.'),
  courant('préposition', ['malgré', 'o6-malgre', 'mal'], ['malgrés', 'malgrè', 'malgrée'], 'Nous sortons … la pluie.'),
  courant(
    'préposition',
    ['pendant', 'o6-pendant', 'pen'],
    ['pendent', 'pandant', 'pendan'],
    'Il a dormi … tout le voyage.',
  ),
  courant(
    'préposition',
    ['selon', 'o6-selon', 'sel'],
    ['selont', 'selons', 'selond'],
    'Range les livres … leur taille.',
  ),
  courant('préposition', ['depuis', 'o6-depuis', 'dep'], ['depui', 'depuit', 'depuie'], 'Elle attend … une heure.'),
  courant(
    'adverbe',
    ['pourtant', 'o6-pourtant', 'pour'],
    ['pourtan', 'pourtent', 'pourtand'],
    'Il fait froid ; il sort … sans manteau.',
  ),
  courant(
    'adverbe',
    ['parfois', 'o6-parfois', 'parf'],
    ['parfoi', 'parfoit', 'parfoie'],
    'Il neige … au mois d’avril.',
  ),
  courant(
    'adverbe',
    ['ailleurs', 'o6-ailleurs', 'aill'],
    ['ailleur', 'ailleurt', 'ailleure'],
    'Ce banc est pris, allons nous asseoir ….',
  ),
  courant(
    'adverbe',
    ['autrefois', 'o6-autrefois', 'autref'],
    ['autrefoi', 'autrefoit', 'autrefoie'],
    '…, on s’éclairait à la bougie.',
  ),
  courant(
    'adverbe',
    ['aussitôt', 'o6-aussitot', 'aussit'],
    ['aussitot', 'ausitôt', 'aussitôs'],
    'La cloche sonne ; la classe sort ….',
  ),
  courant(
    'conjonction de subordination',
    ['puisque', 'o6-puisque', 'pui'],
    ['puique', 'puisqe', 'puisceque'],
    'Reste avec nous, … tu as fini.',
  ),
  courant(
    'conjonction de subordination',
    ['lorsque', 'o6-lorsque', 'lor'],
    ['lorque', 'lorsqe', 'lorsce'],
    'Le public applaudit … le rideau tombe.',
  ),
  difficile(
    ['cependant', 'o6-cependant', 'cep'],
    ['cependent', 'cepandant', 'cependan'],
    'La nuit tombe ; il lit … encore.',
  ),
  difficile(
    ['désormais', 'o6-desormais', 'dés'],
    ['desormais', 'désormai', 'désormait'],
    'La porte restera … fermée à clé.',
  ),
  difficile(
    ['néanmoins', 'o6-neanmoins', 'néan'],
    ['néanmoin', 'néamoins', 'néanmoint'],
    'Elle est fatiguée ; elle continue ….',
  ),
  difficile(
    ['davantage', 'o6-davantage', 'dav'],
    ['davantages', 'd’avantage', 'davantaje'],
    'Pour progresser, entraîne-toi ….',
  ),
  difficile(
    ['dorénavant', 'o6-dorenavant', 'dor'],
    ['dorénavent', 'dorenavant', 'dorénavan'],
    'Tu fermeras … la barrière.',
  ),
  difficile(
    ['volontiers', 'o6-volontiers', 'vol'],
    ['volontier', 'volontié', 'volontièrs'],
    'Merci, je goûterai … ce gâteau.',
  ),
  difficile(
    ['toutefois', 'o6-toutefois', 'toutef'],
    ['toutefoi', 'toutfois', 'toutefoit'],
    'Tu peux sortir ; couvre-toi ….',
  ),
  difficile(['auprès', 'o6-aupres', 'aup'], ['auprés', 'auprè', 'aupret'], 'Le chiot reste … de sa mère.'),
  difficile(['guère', 'o6-guere', 'gu'], ['guerre', 'guére', 'guèr'], 'Je ne connais … cette ville.'),
  difficile(
    ['quelquefois', 'o6-quelquefois', 'quelquef'],
    ['quelquefoi', 'quelquefoit', 'quelqefois'],
    'Le remède est … pire que le mal.',
  ),
];
