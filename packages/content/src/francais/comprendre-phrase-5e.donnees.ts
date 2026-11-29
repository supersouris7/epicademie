/**
 * Données du chapitre « Comprendre la phrase » (5e) : faits cités et phrases écrites pour l'exercice.
 * Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte. Aucun prénom.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const gram = fait('eduscol-grammaire-francais');
const point = fait('cnrtl-point');

export const FAITS_COMPRENDRE_5E: readonly Fait[] = [
  prog(
    'ponctuation-programme',
    'Identifier et réinvestir le rôle des différents signes de ponctuation en lien avec les constituants de la phrase.',
  ),
  prog('types-programme', 'Identifier trois types de phrases et analyser leurs effets dans un texte.'),
  prog('formes-programme', 'Reconnaitre trois formes de phrases et leurs caractéristiques (exclamative et négative).'),
  prog(
    'simple-programme',
    'Comprendre et expliciter la différence entre phrase simple, phrase complexe, phrase non verbale.',
  ),
  prog('juxta-programme', 'Comprendre les effets de sens produits par les relations de juxtaposition et coordination.'),
  prog(
    'coordonnants-programme',
    'Identifier les mots coordonnants et comprendre leurs rôles syntaxique et sémantique dans la phrase.',
  ),

  // Ponctuation.
  gram(
    'phrase-graphique',
    'toute unité de sens repérée à l’écrit par le fait qu’elle commence par une majuscule et s’achève par un point (ou un point d’interrogation, d’exclamation ou des points de suspension)',
  ),
  gram(
    'virgule-detachement',
    'Le détachement d’un constituant de la phrase consiste à placer en tête de phrase ou en fin de phrase le constituant que l’on souhaite mettre en relief et à le détacher par une virgule du reste de la phrase.',
  ),
  gram(
    'guillemets-lecteur',
    'au moyen de guillemets (et, à l’oral, au moyen d’une intonation ou d’un geste appropriés), donne une information sur la façon dont il convient de comprendre son utilisation du mot',
  ),
  point('point-final', 'Signe de ponctuation forte (.) marquant la fin de la phrase.'),
  point('point-exclamation', 'Signe de ponctuation (!) qui suit une interjection, une phrase exclamative.'),
  point(
    'point-virgule',
    'Signe de ponctuation (;) qui « sépare deux aspects d’une même idée [et] marque une pause un peu plus longue que la virgule »',
  ),
  fait('academie-point')(
    'suspension',
    'Les points de suspension (...), qui montrent que la phrase est inachevée ou suggèrent un prolongement possible de la pensée, une hésitation.',
  ),
  fait('cnrtl-interrogation')(
    'point-interrogation',
    'Interrogation contenue dans une phrase indépendante et qui se termine par un point d’interrogation',
  ),
  fait('cnrtl-virgule')(
    'virgule',
    'placé à droite et au bas d’un mot pour séparer les membres d’une phrase ou indiquer une pause faible',
  ),
  fait('academie-deux-points')(
    'deux-points',
    'Signe de ponctuation, figuré par deux points superposés, qui précède une énumération, une explication, une citation.',
  ),
  fait('academie-guillemet')(
    'guillemets',
    'qu’on emploie pour marquer le début d’une citation («), puis, dans le sens opposé, pour en marquer la fin (»)',
  ),
  fait('academie-parenthese')(
    'parentheses',
    'Propos incident qui interrompt le cours d’une phrase pour en préciser ou en atténuer le sens.',
  ),
  fait('academie-ponctuation')(
    'ponctuation-forte',
    'On distingue la ponctuation forte, qui regroupe les signes marquant la fin d’une phrase, comme le point',
  ),

  // Types et formes.
  gram(
    'trois-types',
    'le type déclaratif correspondant à l’assertion (affirmer quelque chose, donc présenter ce que l’on dit comme vrai), le type interrogatif correspondant à l’interrogation (poser une question, demander une information), le type impératif correspondant à l’injonction (donner un ordre)',
  ),
  gram(
    'ordre-indirect',
    'la valeur pragmatique d’ordre peut être exprimée, d’une manière indirecte, par une phrase de type déclaratif ou interrogatif',
  ),
  gram(
    'ordre-futur',
    'L’usage du futur (Tu fermeras la porte) et de l’infinitif (Frapper avant d’entrer) sont des moyens usuels d’exprimer un ordre au moyen d’une phrase de type déclaratif.',
  ),
  gram('interrogation-indirecte', 'Interrogation indirecte : phrase de type déclaratif'),
  gram(
    'imperatif-subjonctif',
    'Au mode subjonctif à la troisième personne du singulier et du pluriel : qu’il(s) sorte(nt).',
  ),
  gram(
    'exclamation-forme',
    'L’exclamation n’est pas un type d’acte spécifique mais une nuance susceptible de s’ajouter à l’un des trois types d’actes fondamentaux.',
  ),
  gram(
    'negation',
    'La phrase de forme négative se caractérise par la présence d’adverbes de négation, du type ne…pas, ne… plus, ne…jamais, etc.',
  ),
  gram(
    'negation-pronom',
    'Personne ne l’a écoutée (négation de Quelqu’un l’a écoutée ou Certains l’ont écoutée au moyen du pronom personne',
  ),
  gram('negation-rien', 'Rien ne changera (négation de Quelque chose changera au moyen du pronom rien'),
  gram('negation-adverbes', 'au moyen de l’adverbe plus, antonyme de encore (ou toujours)'),
  gram(
    'article-negation',
    'Lorsque l’article indéfini pluriel est employé dans le complément d’une phrase négative, il se change le plus souvent en de (Elle mange des fruits',
  ),
  gram(
    'exclamative',
    'La phrase de forme exclamative se reconnaît à l’écrit par la présence, en fin de phrase, d’un point d’exclamation (et à l’oral par une intonation spécifique).',
  ),
  gram('mots-exclamatifs', 'adverbes exclamatifs que ou comme : Que vous êtes joli !'),
  gram(
    'determinant-exclamatif',
    'déterminant exclamatif quel : Avec quelle appréhension j’attendais la fin de la classe !',
  ),
  gram('exclamative-emotion', 'Elle vise à exprimer une émotion du locuteur relative au contenu de l’énoncé.'),
  gram('cumul', 'les formes de phrases peuvent être cumulées'),

  // Phrase simple, complexe, non verbale.
  gram('simple-complexe', 'On parle de « phrase simple » quand une phrase ne comporte qu’une seule proposition'),
  gram('complexe', 'de « phrase complexe » quand une phrase comporte au moins deux propositions'),
  gram(
    'proposition',
    'Une proposition est toujours formée d’un groupe sujet et d’un groupe verbal (voire également d’un complément circonstanciel)',
  ),
  gram(
    'non-verbale',
    'Ces phrases atypiques se caractérisent généralement par le fait qu’elles ne comportent pas de verbe conjugué à un mode personnel.',
  ),
  gram(
    'sujet-ellipse',
    'très souvent, lorsqu’il est le même dans plusieurs propositions juxtaposées ou coordonnées, le groupe sujet n’est exprimé que dans la première proposition',
  ),

  // Juxtaposition et coordination.
  gram(
    'juxtaposition',
    'Le terme « juxtaposition » est utilisé lorsque les propositions indépendantes ne sont pas reliées par une conjonction de coordination, mais par une virgule, un point-virgule ou les deux points (:)',
  ),
  gram(
    'coordination',
    'Les conjonctions de coordination sont des mots invariables reliant entre eux des mots (Pierre et Marie), des groupes de mots',
  ),
  gram('juxta-cause', 'd’une idée de causalité : Le vent se lève, il va pleuvoir'),
  gram('donc', 'le mot donc n’est pas une conjonction de coordination, mais fonctionne comme un adverbe'),
  fait('academie-parataxe')(
    'parataxe',
    'Construction syntaxique juxtaposant des propositions, des phrases, sans mot de liaison exprimant une coordination ou une subordination.',
  ),
  fait('academie-mais')(
    'mais',
    'Permet d’opposer deux termes ou deux membres de phrase pour introduire une restriction, une objection, une explication',
  ),
  fait('cnrtl-car')(
    'car',
    'Conj. de coordination introduisant une prop. qui explique ou justifie ce qui vient d’être énoncé.',
  ),
  fait('cnrtl-et')('et', 'exprimant une addition, une jonction, un rapprochement'),
  fait('cnrtl-ou')('ou', 'Conjonction de coordination disjonctive, indiquant une alternative'),
];

export const faitComprendre5e = (id: string): Fait => {
  const f = FAITS_COMPRENDRE_5E.find((x) => x.id === id);
  if (!f) throw new Error(`fait inconnu : ${id}`);
  return f;
};

export const faitsComprendre5e = (...ids: readonly string[]): Fait[] => ids.map(faitComprendre5e);

const sens = (type: Sens['type'], text: string, f: string): Sens => {
  const { source, citation } = faitComprendre5e(f);
  return { type, text, source, citation };
};

export const SENS_COMPRENDRE_5E = {
  ponctuation: [
    sens('usage', 'Mettre un mot entre guillemets indique à ton lecteur comment le comprendre.', 'guillemets-lecteur'),
  ],
  types: [sens('savais-tu', 'Pour donner un ordre, on peut aussi poser une question ou affirmer.', 'ordre-indirect')],
  formes: [sens('usage', 'La forme exclamative sert à exprimer une émotion.', 'exclamative-emotion')],
  phrases: [
    sens(
      'savais-tu',
      'Certaines phrases sortent du modèle habituel : en général, elles n’ont pas de verbe conjugué.',
      'non-verbale',
    ),
  ],
  liens: [
    sens('savais-tu', 'Dans « Le vent se lève, il va pleuvoir », une simple virgule suggère la cause.', 'juxta-cause'),
  ],
} as const;

// ───────────────────────── 1. Les signes de ponctuation ─────────────────────────

export type Signe =
  | 'point'
  | 'interrogation'
  | 'exclamation'
  | 'virgule'
  | 'point-virgule'
  | 'deux-points'
  | 'suspension'
  | 'guillemets'
  | 'parentheses';

export interface InfoSigne {
  /** Groupe complet : « la virgule ». */
  readonly nom: string;
  readonly symbole: string;
  /** Écritures acceptées. */
  readonly ecrit: readonly string[];
  /** Rôle général (niveau 1). */
  readonly role: string;
}

const signe = (nom: string, symbole: string, role: string, ...ecrit: string[]): InfoSigne => ({
  nom,
  symbole,
  role,
  ecrit,
});

const avecArticle = (art: string, ...mots: string[]) => mots.flatMap((m) => [m, `${art} ${m}`]);

export const SIGNES: Readonly<Record<Signe, InfoSigne>> = {
  point: signe(
    'le point',
    '.',
    'marquer la fin d’une phrase, sans question ni exclamation',
    ...avecArticle('le', 'point'),
    'un point',
  ),
  interrogation: signe(
    'le point d’interrogation',
    '?',
    'terminer une question',
    ...avecArticle('le', 'point d’interrogation', 'point interrogation'),
  ),
  exclamation: signe(
    'le point d’exclamation',
    '!',
    'terminer une phrase exclamative',
    ...avecArticle('le', 'point d’exclamation', 'point exclamation'),
  ),
  virgule: signe(
    'la virgule',
    ',',
    'séparer des membres d’une phrase avec une pause faible',
    ...avecArticle('la', 'virgule'),
    ...avecArticle('les', 'virgules'),
    'une virgule',
  ),
  'point-virgule': signe(
    'le point-virgule',
    ';',
    'marquer une pause plus longue que la virgule dans une phrase',
    ...avecArticle('le', 'point-virgule', 'point virgule'),
    'un point-virgule',
  ),
  'deux-points': signe(
    'les deux-points',
    ':',
    'annoncer une énumération, une explication ou une citation',
    ...avecArticle('les', 'deux-points', 'deux points'),
    'deux-points',
  ),
  suspension: signe(
    'les points de suspension',
    '…',
    'montrer que la phrase reste inachevée',
    ...avecArticle('les', 'points de suspension'),
    'point de suspension',
    'des points de suspension',
  ),
  guillemets: signe(
    'les guillemets',
    '« »',
    'marquer le début et la fin d’une citation',
    ...avecArticle('les', 'guillemets'),
    'des guillemets',
    'guillemet',
  ),
  parentheses: signe(
    'les parenthèses',
    '( )',
    'entourer un propos qui ajoute une précision',
    ...avecArticle('les', 'parenthèses', 'parentheses'),
    'des parenthèses',
    'des parentheses',
    'parenthèse',
  ),
};

export const TOUS_SIGNES = Object.keys(SIGNES) as readonly Signe[];

/** Un exemple de chaque signe et ce qu’on y voit (niveau 1). */
export const EXEMPLES: Readonly<Record<Signe, { readonly texte: string; readonly preuve: string }>> = {
  point: { texte: 'La nuit tombe.', preuve: 'la phrase se termine après « tombe » et affirme un fait' },
  interrogation: { texte: 'Viens-tu ce soir ?', preuve: 'la phrase se termine après « soir » et pose une question' },
  exclamation: { texte: 'Quelle belle surprise !', preuve: 'la phrase se termine après « surprise », avec émotion' },
  virgule: { texte: 'Après la pluie, le sol brille.', preuve: 'une petite pause sépare « Après la pluie » du reste' },
  'point-virgule': {
    texte: 'Le jour baisse ; les lampes s’allument.',
    preuve: 'une pause sépare deux idées liées, dans la même phrase',
  },
  'deux-points': { texte: 'Prends deux outils : un râteau et une pelle.', preuve: 'après le signe vient une liste' },
  suspension: { texte: 'Si j’avais su…', preuve: 'après « su », la suite manque' },
  guillemets: {
    texte: 'Il crie « Attention » au passant.',
    preuve: 'le signe s’ouvre avant « Attention » et se ferme après',
  },
  parentheses: { texte: 'La tour (très ancienne) penche un peu.', preuve: '« très ancienne » ajoute une précision' },
};

/** Emplois d'un signe dans une phrase, en lien avec ses constituants. */
export type Emploi =
  | 'liste'
  | 'tete'
  | 'insertion'
  | 'explication'
  | 'enumeration'
  | 'citation'
  | 'paroles'
  | 'precision'
  | 'inachevee'
  | 'liees';

export const EMPLOIS: Readonly<Record<Emploi, string>> = {
  liste: 'séparer les éléments d’une énumération',
  tete: 'détacher un complément circonstanciel placé en tête',
  insertion: 'encadrer un groupe ajouté au milieu de la phrase',
  explication: 'annoncer une explication',
  enumeration: 'annoncer une énumération',
  citation: 'annoncer des paroles citées',
  paroles: 'entourer des mots que l’on cite',
  precision: 'entourer un propos qui précise la phrase',
  inachevee: 'laisser la phrase inachevée',
  liees: 'séparer deux propositions dont les idées sont liées',
};

export interface Usage {
  readonly texte: string;
  readonly signe: Signe;
  readonly emploi: Emploi;
  /** Ce qu’on voit autour du signe dans cette phrase. */
  readonly preuve: string;
  /** Pour `tete` : le complément détaché, sans la virgule. */
  readonly groupe?: string;
}

const u = (emploi: Emploi, s: Signe, t: string, preuve: string, groupe?: string): Usage =>
  groupe === undefined ? { texte: t, signe: s, emploi, preuve } : { texte: t, signe: s, emploi, preuve, groupe };

export const USAGES: readonly Usage[] = [
  u(
    'liste',
    'virgule',
    'Le sac contient une gourde, une carte et une lampe.',
    '« une gourde », puis « une carte » : des objets en liste',
  ),
  u(
    'liste',
    'virgule',
    'Nous plantons des radis, des carottes et des salades.',
    '« des radis », puis « des carottes » : des légumes en liste',
  ),
  u(
    'liste',
    'virgule',
    'Le guide parle des tours, des remparts et du puits.',
    '« des tours », puis « des remparts » : des lieux en liste',
  ),
  u(
    'tete',
    'virgule',
    'Depuis la fin de l’été, le musée reste fermé.',
    '« Depuis la fin de l’été » ouvre la phrase',
    'Depuis la fin de l’été',
  ),
  u(
    'tete',
    'virgule',
    'Au bord de la rivière, les pêcheurs attendent.',
    '« Au bord de la rivière » ouvre la phrase',
    'Au bord de la rivière',
  ),
  u(
    'tete',
    'virgule',
    'Après le repas, les enfants rangent la salle.',
    '« Après le repas » ouvre la phrase',
    'Après le repas',
  ),
  u(
    'tete',
    'virgule',
    'À cause du brouillard, le bateau reste au port.',
    '« À cause du brouillard » ouvre la phrase',
    'À cause du brouillard',
  ),
  u(
    'tete',
    'virgule',
    'Chaque matin, la boulangère ouvre sa boutique.',
    '« Chaque matin » ouvre la phrase',
    'Chaque matin',
  ),
  u(
    'insertion',
    'virgule',
    'Le vieux phare, malgré les tempêtes, tient encore debout.',
    '« malgré les tempêtes » est ajouté entre deux virgules',
  ),
  u(
    'insertion',
    'virgule',
    'Notre voisine, depuis ce printemps, élève des poules.',
    '« depuis ce printemps » est ajouté entre deux virgules',
  ),
  u(
    'insertion',
    'virgule',
    'Les élèves, après la visite, dessinent le château.',
    '« après la visite » est ajouté entre deux virgules',
  ),
  u(
    'explication',
    'deux-points',
    'Le chemin est fermé : un arbre est tombé.',
    '« un arbre est tombé » dit pourquoi le chemin ferme',
  ),
  u(
    'explication',
    'deux-points',
    'La classe reste dedans : il pleut très fort.',
    '« il pleut très fort » dit pourquoi on reste dedans',
  ),
  u(
    'explication',
    'deux-points',
    'Mon frère se couche tôt : il part demain.',
    '« il part demain » dit pourquoi il se couche tôt',
  ),
  u(
    'enumeration',
    'deux-points',
    'La recette demande trois produits : farine, œufs et lait.',
    'après « trois produits » vient leur liste',
  ),
  u(
    'enumeration',
    'deux-points',
    'Deux sports sont proposés : l’escrime et la voile.',
    'après « Deux sports » vient leur liste',
  ),
  u(
    'citation',
    'deux-points',
    'La gardienne annonce : « La grille ferme bientôt. »',
    'après « annonce » viennent les paroles dites',
  ),
  u(
    'citation',
    'deux-points',
    'Le capitaine répète : « Tout le monde à bord. »',
    'après « répète » viennent les paroles dites',
  ),
  u(
    'paroles',
    'guillemets',
    'Le panneau indique « Entrée réservée au personnel » en rouge.',
    '« Entrée réservée au personnel » reprend les mots du panneau',
  ),
  u(
    'paroles',
    'guillemets',
    'Le maître a écrit « Travail soigné » sur ma copie.',
    '« Travail soigné » reprend les mots du maître',
  ),
  u(
    'paroles',
    'guillemets',
    'Sur la porte, on lit « Frappez avant d’entrer » en bleu.',
    '« Frappez avant d’entrer » reprend les mots de la porte',
  ),
  u(
    'precision',
    'parentheses',
    'Le musée (fermé le lundi) expose des cartes anciennes.',
    '« fermé le lundi » précise quelque chose sur le musée',
  ),
  u(
    'precision',
    'parentheses',
    'La comète (très rare) passera au-dessus de la ville.',
    '« très rare » précise quelque chose sur la comète',
  ),
  u(
    'precision',
    'parentheses',
    'Ce roman (le premier d’une série) plaît à ma sœur.',
    '« le premier d’une série » précise le roman',
  ),
  u(
    'inachevee',
    'suspension',
    'Si seulement la pluie voulait bien cesser…',
    'après « cesser », le souhait reste sans suite',
  ),
  u('inachevee', 'suspension', 'Je voulais te dire que…', 'après « dire que », la suite manque'),
  u(
    'inachevee',
    'suspension',
    'Il hésite, ouvre la bouche, puis murmure : « Peut-être… »',
    'après « Peut-être », la réponse reste en l’air',
  ),
  u(
    'liees',
    'point-virgule',
    'La mer se retire ; les mouettes envahissent la plage.',
    '« la mer se retire » entraîne l’arrivée des mouettes',
  ),
  u(
    'liees',
    'point-virgule',
    'Le feu s’éteint ; la salle devient froide.',
    '« le feu s’éteint » entraîne « la salle devient froide »',
  ),
  u(
    'liees',
    'point-virgule',
    'La cloche sonne ; les couloirs se remplissent.',
    '« la cloche sonne » entraîne « les couloirs se remplissent »',
  ),
];

/** Phrases à plusieurs signes : on demande le nom du signe qui joue un rôle. */
export interface Multiple {
  readonly texte: string;
  readonly questions: readonly { readonly signe: Signe; readonly emploi: Emploi; readonly preuve: string }[];
}
const mu = (t: string, ...q: readonly (readonly [Signe, Emploi, string])[]): Multiple => ({
  texte: t,
  questions: q.map(([s, emploi, preuve]) => ({ signe: s, emploi, preuve })),
});

export const MULTIPLES: readonly Multiple[] = [
  mu(
    'Au grenier, nous trouvons trois objets : une malle (vide), un globe et un violon.',
    ['deux-points', 'enumeration', 'la liste « une malle, un globe et un violon » arrive après un signe'],
    ['parentheses', 'precision', 'le mot « vide » précise la malle, entre deux signes'],
  ),
  mu(
    'Le soir (après le repas), le gardien note : « Rien à signaler. »',
    ['parentheses', 'precision', 'les mots « après le repas » précisent le soir, entre deux signes'],
    ['deux-points', 'citation', 'les paroles « Rien à signaler » arrivent après un signe'],
  ),
  mu(
    'La pluie redouble ; le vieux toit, déjà percé, laisse passer l’eau…',
    ['point-virgule', 'liees', 'un signe sépare « La pluie redouble » de la suite'],
    ['suspension', 'inachevee', 'après « l’eau », la phrase reste en suspens'],
  ),
  mu(
    'Le panneau affiche « Danger » : la falaise s’effondre.',
    ['guillemets', 'paroles', 'le mot « Danger » du panneau est placé entre deux signes'],
    ['deux-points', 'explication', '« la falaise s’effondre » explique le panneau, après un signe'],
  ),
  mu(
    'Dans la cour, les élèves jouent ; le concierge balaie.',
    ['virgule', 'tete', '« Dans la cour » ouvre la phrase, suivi d’un signe'],
    ['point-virgule', 'liees', 'un signe sépare « les élèves jouent » et « le concierge balaie »'],
  ),
  mu(
    'Il reste du travail (beaucoup) : les semis, l’arrosage et la taille.',
    ['parentheses', 'precision', 'le mot « beaucoup » précise le travail, entre deux signes'],
    ['deux-points', 'enumeration', 'la liste « les semis, l’arrosage et la taille » suit un signe'],
  ),
  mu(
    'Le directeur (nouveau cette année) demande : « Qui veut aider ? »',
    ['parentheses', 'precision', 'les mots « nouveau cette année » précisent le directeur'],
    ['deux-points', 'citation', 'les paroles du directeur arrivent après un signe'],
  ),
  mu(
    'La nuit tombe ; au loin, une lumière tremble puis…',
    ['point-virgule', 'liees', 'un signe sépare « La nuit tombe » de la suite'],
    ['suspension', 'inachevee', 'après « puis », la suite manque'],
  ),
];

// ───────────────────────── 2. Les types de phrases ─────────────────────────

export type TypePhrase = 'déclaratif' | 'interrogatif' | 'impératif';
export const TYPES_PHRASE: readonly TypePhrase[] = ['déclaratif', 'interrogatif', 'impératif'];

export interface Phrase {
  readonly texte: string;
  readonly type: TypePhrase;
  readonly preuve: string;
}
const ph = (type: TypePhrase, t: string, preuve: string): Phrase => ({ type, texte: t, preuve });

export const PHRASES_TYPEES: readonly Phrase[] = [
  ph(
    'déclaratif',
    'La bibliothèque ouvre ses portes à neuf heures.',
    '« ouvre » annonce une information sur l’horaire',
  ),
  ph('déclaratif', 'Les hirondelles reviennent au printemps.', '« reviennent » affirme un fait sur les hirondelles'),
  ph('déclaratif', 'Ce gâteau sent la cannelle.', '« sent » affirme un fait sur le gâteau'),
  ph('déclaratif', 'Nous avons terminé la maquette.', '« Nous avons terminé » annonce une information'),
  ph('interrogatif', 'Avez-vous terminé la maquette ?', '« vous » suit « Avez » pour poser une question'),
  ph('interrogatif', 'Est-ce que le musée ouvre demain ?', '« Est-ce que » sert à demander une information'),
  ph('interrogatif', 'Où as-tu rangé la carte ?', '« Où » et « as-tu » demandent un lieu'),
  ph('interrogatif', 'Qui a fermé la fenêtre ?', '« Qui » demande le nom d’une personne'),
  ph('impératif', 'Ouvrez vos cahiers.', '« Ouvrez », sans sujet exprimé, donne un ordre'),
  ph('impératif', 'Mets le livre sur l’étagère.', '« Mets », sans sujet exprimé, donne un ordre'),
  ph('impératif', 'Fermez la grille en partant.', '« Fermez », sans sujet exprimé, donne un ordre'),
  ph('impératif', 'Partons avant la nuit.', '« Partons », sans sujet exprimé, invite à agir'),
];

/** Phrases qui piègent : intonation, exclamation, interrogation indirecte, subjonctif d'ordre. */
export const PHRASES_PIEGES: readonly Phrase[] = [
  ph(
    'déclaratif',
    'Je me demande où tu as rangé la carte.',
    '« Je me demande » affirme : la question « où » est indirecte',
  ),
  ph('déclaratif', 'Elle demande si le musée ouvre demain.', '« Elle demande » affirme : la question est indirecte'),
  ph(
    'déclaratif',
    'Quelle belle vue nous avons d’ici !',
    '« nous avons » affirme un fait : l’exclamation ajoute seulement une émotion',
  ),
  ph(
    'déclaratif',
    'Ce château est immense !',
    '« est immense » affirme un fait : l’exclamation ajoute seulement une émotion',
  ),
  ph('interrogatif', 'Tu viens à la piscine ?', '« Tu viens » devient une question grâce au point d’interrogation'),
  ph('interrogatif', 'Vous partez déjà ?', '« Vous partez » devient une question grâce au point d’interrogation'),
  ph('interrogatif', 'La voisine a-t-elle un chien ?', '« elle », repris après « a », pose la question'),
  ph('impératif', 'Qu’il entre sans attendre.', '« Qu’il entre », au subjonctif, donne un ordre'),
  ph('impératif', 'Qu’elles sortent par la porte du fond.', '« Qu’elles sortent », au subjonctif, donne un ordre'),
  ph('impératif', 'Sortez vite !', '« Sortez », sans sujet exprimé, donne un ordre, même exclamé'),
];

export type Effet = 'informer' | 'questionner' | 'faire agir';
export interface Acte {
  readonly texte: string;
  readonly type: TypePhrase;
  readonly effet: Effet;
  readonly preuve: string;
}
const ac = (type: TypePhrase, effet: Effet, t: string, preuve: string): Acte => ({ type, effet, texte: t, preuve });

/** Phrases et effet recherché : le type grammatical et l'effet ne coïncident pas toujours. */
export type GroupeActe = 'informe' | 'questionne' | 'ordonne' | 'demandeParQuestion' | 'ordreParAffirmation';
export const ACTES: Readonly<Record<GroupeActe, readonly Acte[]>> = {
  informe: [
    ac('déclaratif', 'informer', 'La piscine ferme à vingt heures.', '« ferme » affirme, pour informer'),
    ac('déclaratif', 'informer', 'Ce pont date du siècle dernier.', '« date » affirme, pour informer'),
    ac('déclaratif', 'informer', 'Les prunes sont mûres.', '« sont mûres » affirme, pour informer'),
  ],
  questionne: [
    ac('interrogatif', 'questionner', 'Quand partez-vous en voyage ?', '« Quand » interroge, on attend une réponse'),
    ac('interrogatif', 'questionner', 'Combien coûte ce billet ?', '« Combien » interroge, on attend une réponse'),
    ac('interrogatif', 'questionner', 'Avez-vous vu mon parapluie ?', '« Avez-vous » interroge, on attend une réponse'),
  ],
  ordonne: [
    ac('impératif', 'faire agir', 'Rangez les ballons.', '« Rangez » ordonne, on doit agir'),
    ac('impératif', 'faire agir', 'Prends un manteau.', '« Prends » ordonne, on doit agir'),
    ac('impératif', 'faire agir', 'Attendez devant la porte.', '« Attendez » ordonne, on doit agir'),
  ],
  demandeParQuestion: [
    ac(
      'interrogatif',
      'faire agir',
      'Pouvez-vous fermer la fenêtre, s’il vous plaît ?',
      '« Pouvez-vous » interroge, mais réclame un geste',
    ),
    ac('interrogatif', 'faire agir', 'Peux-tu me passer le sel ?', '« Peux-tu » interroge, mais réclame un geste'),
    ac(
      'interrogatif',
      'faire agir',
      'Voudriez-vous patienter un instant ?',
      '« Voudriez-vous » interroge, mais réclame d’attendre',
    ),
  ],
  ordreParAffirmation: [
    ac(
      'déclaratif',
      'faire agir',
      'Tu fermeras la porte en partant.',
      '« Tu fermeras » affirme, mais commande une action',
    ),
    ac(
      'déclaratif',
      'faire agir',
      'Vous rendrez vos cahiers lundi.',
      '« Vous rendrez » affirme, mais commande une action',
    ),
    ac('déclaratif', 'faire agir', 'Frapper avant d’entrer.', '« Frapper » à l’infinitif affirme, mais commande'),
  ],
};

export const libelleActe = (a: Pick<Acte, 'type' | 'effet'>) => `type ${a.type}, pour ${a.effet}`;

// ───────────────────────── 3. Les formes de phrases ─────────────────────────

export type Forme = 'négative' | 'exclamative' | 'négative et exclamative' | 'aucune des deux';
export const FORMES: readonly Forme[] = ['négative', 'exclamative', 'négative et exclamative', 'aucune des deux'];

export interface Formee {
  readonly texte: string;
  readonly forme: Forme;
  readonly type: TypePhrase;
  /** Mots de négation et signe final de la phrase. */
  readonly preuve: string;
}
const fo = (forme: Forme, type: TypePhrase, t: string, preuve: string): Formee => ({ forme, type, texte: t, preuve });

export const FORMEES: readonly Formee[] = [
  fo(
    'négative',
    'déclaratif',
    'Le train ne partira pas à l’heure.',
    '« ne » et « pas » nient, sans point d’exclamation',
  ),
  fo(
    'négative',
    'déclaratif',
    'Ce vieux chien n’aboie jamais.',
    '« n’ » et « jamais » nient, sans point d’exclamation',
  ),
  fo(
    'négative',
    'interrogatif',
    'N’avez-vous pas fermé la grille ?',
    '« N’ » et « pas » nient, sans point d’exclamation',
  ),
  fo('négative', 'impératif', 'Ne touchez pas cette vitrine.', '« Ne » et « pas » nient, sans point d’exclamation'),
  fo('négative', 'déclaratif', 'Personne n’a pris la clé.', '« Personne » et « n’ » nient, sans point d’exclamation'),
  fo(
    'exclamative',
    'déclaratif',
    'Comme ce jardin est calme !',
    'aucune négation ; « Comme » et le point d’exclamation expriment une émotion',
  ),
  fo(
    'exclamative',
    'déclaratif',
    'Quel orage nous avons eu !',
    'aucune négation ; « Quel » et le point d’exclamation expriment une émotion',
  ),
  fo(
    'exclamative',
    'impératif',
    'Venez voir ce feu d’artifice !',
    'aucune négation ; le point d’exclamation exprime une émotion',
  ),
  fo(
    'exclamative',
    'déclaratif',
    'Que ce chemin est long !',
    'aucune négation ; « Que » et le point d’exclamation expriment une émotion',
  ),
  fo(
    'exclamative',
    'interrogatif',
    'Avez-vous enfin terminé !',
    'aucune négation ; le point d’exclamation exprime une émotion',
  ),
  fo(
    'négative et exclamative',
    'déclaratif',
    'Je n’ai jamais vu une telle foule !',
    '« n’ » et « jamais » nient, avec un point d’exclamation',
  ),
  fo(
    'négative et exclamative',
    'impératif',
    'Ne sautez surtout pas !',
    '« Ne » et « pas » nient, avec un point d’exclamation',
  ),
  fo(
    'négative et exclamative',
    'déclaratif',
    'Rien ne bouge dans cette forêt !',
    '« Rien » et « ne » nient, avec un point d’exclamation',
  ),
  fo('aucune des deux', 'déclaratif', 'La marée monte lentement.', 'aucune négation, aucun point d’exclamation'),
  fo('aucune des deux', 'interrogatif', 'Où se trouve la gare ?', 'aucune négation, aucun point d’exclamation'),
  fo('aucune des deux', 'impératif', 'Posez vos sacs ici.', 'aucune négation, aucun point d’exclamation'),
  fo(
    'aucune des deux',
    'déclaratif',
    'Les voisins repeignent leur portail.',
    'aucune négation, aucun point d’exclamation',
  ),
];

export interface Negation {
  readonly positive: string;
  /** Mots de négation à employer. */
  readonly mots: string;
  readonly negative: string;
  /** Autres écritures justes. */
  readonly variantes: readonly string[];
  readonly indice: string;
  /** Deux bulles : le geste, montré sur les mots de la phrase. */
  readonly etapes: readonly [string, string];
  /** Erreurs typiques et leur explication. */
  readonly pieges: readonly (readonly [string, string])[];
}
const ng = (n: Omit<Negation, 'variantes'> & { readonly variantes?: readonly string[] }): Negation => ({
  variantes: [],
  ...n,
});
const SANS_NE = 'À l’écrit, la négation garde « ne » (ou « n’ ») avant le verbe.';
const SANS_SECOND = 'Il manque le second mot de la négation.';

/** Négations régulières : « ne … pas » autour d'un verbe au présent. */
export const NEGATIONS: readonly Negation[] = [
  ['Le facteur passe.', 'Le facteur ne passe pas.', 'Le facteur passe pas.', 'Le facteur ne passe.', 'passe'],
  ['La porte grince.', 'La porte ne grince pas.', 'La porte grince pas.', 'La porte ne grince.', 'grince'],
  ['Mon frère dort.', 'Mon frère ne dort pas.', 'Mon frère dort pas.', 'Mon frère ne dort.', 'dort'],
  [
    'Les oiseaux chantent.',
    'Les oiseaux ne chantent pas.',
    'Les oiseaux chantent pas.',
    'Les oiseaux ne chantent.',
    'chantent',
  ],
  ['Nous partons.', 'Nous ne partons pas.', 'Nous partons pas.', 'Nous ne partons.', 'partons'],
  ['La rivière gèle.', 'La rivière ne gèle pas.', 'La rivière gèle pas.', 'La rivière ne gèle.', 'gèle'],
  ['Ma tante écrit.', 'Ma tante n’écrit pas.', 'Ma tante écrit pas.', 'Ma tante ne écrit pas.', 'écrit'],
  ['Le chat aime l’eau.', 'Le chat n’aime pas l’eau.', 'Le chat aime pas l’eau.', 'Le chat ne aime pas l’eau.', 'aime'],
  [
    'Il entend la cloche.',
    'Il n’entend pas la cloche.',
    'Il entend pas la cloche.',
    'Il ne entend pas la cloche.',
    'entend',
  ],
  [
    'Cette machine fonctionne.',
    'Cette machine ne fonctionne pas.',
    'Cette machine fonctionne pas.',
    'Cette machine ne fonctionne.',
    'fonctionne',
  ],
].map(([positive = '', negative = '', familier = '', incomplet = '', verbe = '']) => {
  const elision = negative.includes(`n’${verbe}`);
  return ng({
    positive,
    mots: 'ne … pas',
    negative,
    indice: 'La négation écrite compte deux mots, placés autour du verbe.',
    etapes: [
      `Repère le verbe conjugué : « ${verbe} ».`,
      elision
        ? `Place « n’ » avant la voyelle de « ${verbe} », puis « pas » juste après.`
        : `Place « ne » juste avant « ${verbe} », puis « pas » juste après.`,
    ],
    pieges: [
      [familier, SANS_NE],
      [
        incomplet,
        incomplet.includes(`ne ${verbe}`) && elision ? 'Devant une voyelle, « ne » devient « n’ ».' : SANS_SECOND,
      ],
    ],
  });
});

const DE = 'Dans la phrase négative, « des » devient le plus souvent « de ».';
const INDICE_ARTICLE = 'Surveille le petit mot placé devant le nom, et la place de « pas ».';
const INDICE_REMPLACE = 'Un des mots demandés peut remplacer un mot de la phrase de départ.';

/** « des » devient « de » : le nom peut rester au pluriel ou passer au singulier. */
const avecDe = (positive: string, negative: string, verbe: string, nom: string, familier: string): Negation =>
  ng({
    positive,
    mots: 'ne … pas',
    negative,
    variantes: [negative.replace(`de ${nom}`, `de ${nom.slice(0, -1)}`)],
    indice: INDICE_ARTICLE,
    etapes: [
      `Place la négation autour de « ${verbe} ».`,
      `Remplace « des ${nom} » par « de ${nom} » : l’article change après la négation.`,
    ],
    pieges: [
      [negative.replace(`de ${nom}`, `des ${nom}`), DE],
      [familier, SANS_NE],
    ],
  });

/** Négations moins fréquentes : pronoms « personne » et « rien », « plus », « jamais », article « de ». */
export const NEGATIONS_PIEGES: readonly Negation[] = [
  ng({
    positive: 'Quelqu’un a sonné.',
    mots: 'personne … ne',
    negative: 'Personne n’a sonné.',
    indice: 'Un des mots demandés peut devenir le sujet de la phrase.',
    etapes: ['Remplace le sujet « Quelqu’un » par « Personne ».', 'Place « n’ » devant « a », sans ajouter « pas ».'],
    pieges: [
      ['Quelqu’un n’a pas sonné.', 'Le contraire de « quelqu’un » est ici « personne ».'],
      ['Personne a sonné.', SANS_NE],
      ['Personne n’a pas sonné.', 'Avec « personne », on n’ajoute pas « pas ».'],
    ],
  }),
  ng({
    positive: 'Quelque chose bouge sous le lit.',
    mots: 'rien … ne',
    negative: 'Rien ne bouge sous le lit.',
    indice: 'Un des mots demandés peut devenir le sujet de la phrase.',
    etapes: [
      'Remplace le sujet « Quelque chose » par « Rien ».',
      'Place « ne » devant « bouge », sans ajouter « pas ».',
    ],
    pieges: [
      ['Quelque chose ne bouge pas sous le lit.', 'Le contraire de « quelque chose » est ici « rien ».'],
      ['Rien bouge sous le lit.', SANS_NE],
      ['Rien ne bouge pas sous le lit.', 'Avec « rien », on n’ajoute pas « pas ».'],
    ],
  }),
  ng({
    positive: 'Le gardien voit quelque chose.',
    mots: 'ne … rien',
    negative: 'Le gardien ne voit rien.',
    indice: INDICE_REMPLACE,
    etapes: [
      'Remplace « quelque chose » par « rien », après « voit ».',
      'Place « ne » devant « voit », sans ajouter « pas ».',
    ],
    pieges: [
      ['Le gardien voit rien.', SANS_NE],
      ['Le gardien ne voit pas rien.', 'Avec « rien », on n’ajoute pas « pas ».'],
    ],
  }),
  ng({
    positive: 'Ma voisine chante encore le soir.',
    mots: 'ne … plus',
    negative: 'Ma voisine ne chante plus le soir.',
    indice: INDICE_REMPLACE,
    etapes: ['Remplace « encore » par « plus », après « chante ».', 'Place « ne » devant « chante ».'],
    pieges: [
      ['Ma voisine ne chante pas encore le soir.', 'Emploie les mots demandés : « plus » remplace « encore ».'],
      ['Ma voisine chante plus le soir.', SANS_NE],
    ],
  }),
  ng({
    positive: 'Ce volet claque toujours.',
    mots: 'ne … jamais',
    negative: 'Ce volet ne claque jamais.',
    indice: INDICE_REMPLACE,
    etapes: ['Remplace « toujours » par « jamais », après « claque ».', 'Place « ne » devant « claque ».'],
    pieges: [
      ['Ce volet ne claque toujours jamais.', '« Jamais » remplace « toujours ».'],
      ['Ce volet claque jamais.', SANS_NE],
    ],
  }),
  ng({
    positive: 'Nous avons déjà visité ce château.',
    mots: 'ne … jamais',
    negative: 'Nous n’avons jamais visité ce château.',
    indice: INDICE_REMPLACE,
    etapes: [
      'Remplace « déjà » par « jamais », après l’auxiliaire « avons ».',
      'Place « n’ » devant la voyelle de « avons ».',
    ],
    pieges: [
      ['Nous n’avons déjà jamais visité ce château.', '« Jamais » remplace « déjà ».'],
      ['Nous avons jamais visité ce château.', SANS_NE],
    ],
  }),
  avecDe(
    'Le voisin cultive des tomates.',
    'Le voisin ne cultive pas de tomates.',
    'cultive',
    'tomates',
    'Le voisin cultive pas de tomates.',
  ),
  avecDe(
    'Ma cousine achète des timbres.',
    'Ma cousine n’achète pas de timbres.',
    'achète',
    'timbres',
    'Ma cousine achète pas de timbres.',
  ),
  avecDe(
    'La classe a des questions.',
    'La classe n’a pas de questions.',
    'a',
    'questions',
    'La classe a pas de questions.',
  ),
  ng({
    positive: 'Le jardinier a arrosé les fleurs.',
    mots: 'ne … pas',
    negative: 'Le jardinier n’a pas arrosé les fleurs.',
    indice: 'Cherche l’auxiliaire : « pas » se place tout près de lui.',
    etapes: [
      'Repère l’auxiliaire « a », devant « arrosé ».',
      'Place « n’ » avant « a » et « pas » juste après, avant « arrosé ».',
    ],
    pieges: [
      ['Le jardinier n’a arrosé pas les fleurs.', 'Au passé composé, « pas » se place après l’auxiliaire.'],
      ['Le jardinier a pas arrosé les fleurs.', SANS_NE],
    ],
  }),
];

export interface Exclamation {
  readonly texte: string;
  readonly mot: 'Quel' | 'Quelle' | 'Comme' | 'Que';
}
const ex = (mot: Exclamation['mot'], t: string): Exclamation => ({ mot, texte: t });
export const EXCLAMATIONS: readonly Exclamation[] = [
  ex('Quel', 'Quel orage nous avons eu !'),
  ex('Quelle', 'Quelle foule il y a sur la place !'),
  ex('Comme', 'Comme ce jardin est calme !'),
  ex('Que', 'Que ce chemin est long !'),
  ex('Quel', 'Quel beau dessin tu as fait !'),
  ex('Comme', 'Comme les vagues sont hautes !'),
  ex('Que', 'Que cette histoire est drôle !'),
  ex('Quelle', 'Quelle chance nous avons !'),
];

// ───────────────────────── 4. Phrase simple, complexe, non verbale ─────────────────────────

export type Sorte = 'phrase simple' | 'phrase complexe' | 'phrase non verbale';
export const SORTES: readonly Sorte[] = ['phrase simple', 'phrase complexe', 'phrase non verbale'];

export interface Analyse {
  readonly texte: string;
  readonly verbes: readonly string[];
  /** Sujet de chaque verbe, pour les phrases complexes. */
  readonly sujets: readonly string[];
}
const liste = (t: string) => (t ? t.split('|') : []);
const an = (t: string, verbes = '', sujets = ''): Analyse => ({
  texte: t,
  verbes: liste(verbes),
  sujets: liste(sujets),
});
export const sorteDe = (a: Analyse): Sorte =>
  a.verbes.length === 0 ? 'phrase non verbale' : a.verbes.length === 1 ? 'phrase simple' : 'phrase complexe';

export const SIMPLES: readonly Analyse[] = [
  an('Le gardien ferme la grille.', 'ferme'),
  an('Les marins observent le ciel.', 'observent'),
  an('La neige couvre les toits du village.', 'couvre'),
  an('Mon oncle prépare une soupe.', 'prépare'),
  an('Un chevreuil traverse la clairière.', 'traverse'),
  an('Les élèves rangent la salle.', 'rangent'),
];
/** Phrases simples qui piègent : infinitif, temps composé, noms coordonnés, complément long. */
export const SIMPLES_PIEGES: readonly Analyse[] = [
  an('Les randonneurs veulent atteindre le refuge.', 'veulent'),
  an('Le boulanger a préparé trois tartes aux prunes.', 'a préparé'),
  an('Depuis le début des vacances, ma cousine collectionne les timbres.', 'collectionne'),
  an('Le vent et la pluie secouent les volets.', 'secouent'),
  an('Nous allons visiter le vieux donjon.', 'allons'),
  an('Les hirondelles sont revenues sous le toit.', 'sont revenues'),
];

export const COMPLEXES: readonly Analyse[] = [
  an('Le vent se lève et les volets claquent.', 'se lève|claquent', 'le vent|les volets'),
  an('La cloche sonne, les élèves sortent.', 'sonne|sortent', 'la cloche|les élèves'),
  an('Je prends un manteau, car le froid pique.', 'prends|pique', 'je|le froid'),
  an('Le chien aboie quand un inconnu approche.', 'aboie|approche', 'le chien|un inconnu'),
  an('La lune brille, mais la rue reste sombre.', 'brille|reste', 'la lune|la rue'),
  an('Le facteur arrive et repart aussitôt.', 'arrive|repart', 'le facteur|le facteur'),
];
export const COMPLEXES_PIEGES: readonly Analyse[] = [
  an('Quand la pluie cesse, les enfants sortent.', 'cesse|sortent', 'la pluie|les enfants'),
  an('Le jardinier a fermé la serre parce qu’il gèle.', 'a fermé|gèle', 'le jardinier|il'),
  an('Nous espérons que le train partira.', 'espérons|partira', 'nous|le train'),
  an('La chouette observe le champ puis elle plonge.', 'observe|plonge', 'la chouette|elle'),
  an('Le peintre veut finir la fresque avant que la nuit tombe.', 'veut|tombe', 'le peintre|la nuit'),
  an('Les marins ont hissé la voile et quittent le port.', 'ont hissé|quittent', 'les marins|les marins'),
  an('Tu restes ici ou tu viens avec nous.', 'restes|viens', 'tu|tu'),
  an('Le musée est fermé, nous marchons dans le parc.', 'est|marchons', 'le musée|nous'),
];

export const NON_VERBALES: readonly Analyse[] = [
  an('Quelle magnifique journée !'),
  an('Silence dans la salle !'),
  an('Fermé le dimanche et les jours fériés.'),
  an('Défense de marcher sur la pelouse.'),
  an('Départ prévu à midi.'),
  an('Entrée interdite aux visiteurs.'),
  an('Excellente, cette tarte !'),
  an('Dehors, les curieux !'),
  an('Réunion des parents ce soir.'),
  an('Attention à la marche.'),
];

// ───────────────────────── 5. Juxtaposition et coordination ─────────────────────────

export type Relation = 'une cause' | 'une opposition' | 'une addition' | 'un choix';
export const RELATIONS: readonly Relation[] = ['une cause', 'une opposition', 'une addition', 'un choix'];

export interface Lien {
  /** Première proposition, avec sa majuscule. */
  readonly a: string;
  /** Seconde proposition, sans point final. */
  readonly b: string;
  readonly relation: Relation;
}
export interface Coord extends Lien {
  readonly mot: 'car' | 'mais' | 'et' | 'ou';
}
const MOT_RELATION: Readonly<Record<Coord['mot'], Relation>> = {
  car: 'une cause',
  mais: 'une opposition',
  et: 'une addition',
  ou: 'un choix',
};
export const relationDe = (mot: Coord['mot']): Relation => MOT_RELATION[mot];
const co = (a: string, mot: Coord['mot'], b: string): Coord => ({ a, b, mot, relation: MOT_RELATION[mot] });

export const COORDONNEES: readonly Coord[] = [
  co('Je prends un parapluie', 'car', 'le ciel est menaçant'),
  co('La rue reste vide', 'car', 'il pleut à verse'),
  co('Les élèves rient', 'car', 'le clown glisse'),
  co('La porte est ouverte', 'mais', 'la boutique reste vide'),
  co('Mon frère adore la mer', 'mais', 'je préfère la montagne'),
  co('Le chemin est long', 'mais', 'le paysage est superbe'),
  co('Le vent souffle', 'et', 'la pluie tombe'),
  co('Ma sœur chante', 'et', 'mon père joue du piano'),
  co('La cloche sonne', 'et', 'le maître entre'),
  co('Tu ranges ta chambre', 'ou', 'tu laves la vaisselle'),
  co('Nous prenons le bus', 'ou', 'nous marchons jusqu’au stade'),
  co('Vous lisez en silence', 'ou', 'vous dessinez au tableau'),
];
export const texteCoord = (c: Coord): string =>
  `${c.a}${c.mot === 'car' || c.mot === 'mais' ? ',' : ''} ${c.mot} ${c.b}.`;

export interface Juxta extends Lien {
  readonly signe: ':' | ';' | ',';
  readonly relation: 'une cause' | 'une opposition';
}
const jx = (a: string, s: Juxta['signe'], b: string, relation: Juxta['relation']): Juxta => ({
  a,
  b,
  signe: s,
  relation,
});

/** Lien implicite : la seconde proposition explique la première, ou s'y oppose. */
export const JUXTAPOSEES: readonly Juxta[] = [
  jx('Le chemin est fermé', ':', 'un arbre est tombé', 'une cause'),
  jx('Je mets des gants', ':', 'le froid pique les doigts', 'une cause'),
  jx('La classe reste dedans', ':', 'il pleut très fort', 'une cause'),
  jx('Le bateau reste au port', ':', 'la tempête menace', 'une cause'),
  jx('Mon voisin se couche tôt', ':', 'son travail commence à l’aube', 'une cause'),
  jx('Nous allumons la lampe', ':', 'la nuit tombe', 'une cause'),
  jx('Le magasin est ouvert', ';', 'la caisse reste fermée', 'une opposition'),
  jx('Mon oncle adore la ville', ',', 'ma tante préfère la campagne', 'une opposition'),
  jx('Le matin était radieux', ';', 'le soir fut orageux', 'une opposition'),
  jx('Les adultes bavardent', ',', 'les enfants, eux, se taisent', 'une opposition'),
  jx('La plaine est sèche', ';', 'la vallée reste verte', 'une opposition'),
  jx('Le chat dort toute la journée', ',', 'le chien ne tient pas en place', 'une opposition'),
];
export const texteJuxta = (j: Juxta): string => `${j.a}${j.signe === ',' ? ',' : ` ${j.signe}`} ${j.b}.`;
export const motDe = (j: Juxta): 'car' | 'mais' => (j.relation === 'une cause' ? 'car' : 'mais');
