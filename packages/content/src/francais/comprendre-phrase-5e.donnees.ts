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

  prog('mieux-programme', 'Comprendre ce qu’est une phrase pour mieux lire et mieux écrire'),

  // Ponctuation.
  gram(
    'phrase-graphique',
    'toute unité de sens repérée à l’écrit par le fait qu’elle commence par une majuscule et s’achève par un point (ou un point d’interrogation, d’exclamation ou des points de suspension)',
  ),
  gram(
    'cc-deplace',
    'il peut par ailleurs être déplacé dans la phrase, puisqu’il possède une autonomie par rapport à l’ensemble [GS + GV]',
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
  ponctuation: [sens('usage', 'Comprendre la phrase t’aide à mieux lire et à mieux écrire.', 'mieux-programme')],
  types: [sens('savais-tu', 'Pour donner un ordre, on peut aussi poser une question ou affirmer.', 'ordre-indirect')],
  formes: [sens('usage', 'La forme exclamative sert à exprimer une émotion.', 'exclamative-emotion')],
  phrases: [sens('savais-tu', 'Les phrases dites atypiques n’ont généralement pas de verbe conjugué.', 'non-verbale')],
  liens: [sens('usage', 'Juxtaposer ou coordonner des propositions produit des effets de sens.', 'juxta-programme')],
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
  /** Pour `tete` : le complément détaché, sans la virgule. */
  readonly groupe?: string;
}

const u = (emploi: Emploi, s: Signe, t: string, groupe?: string): Usage =>
  groupe === undefined ? { texte: t, signe: s, emploi } : { texte: t, signe: s, emploi, groupe };

export const USAGES: readonly Usage[] = [
  u('liste', 'virgule', 'Le sac contient une gourde, une carte et une lampe.'),
  u('liste', 'virgule', 'Nous plantons des radis, des carottes et des salades.'),
  u('liste', 'virgule', 'Le guide parle des tours, des remparts et du puits.'),
  u('tete', 'virgule', 'Depuis la fin de l’été, le musée reste fermé.', 'Depuis la fin de l’été'),
  u('tete', 'virgule', 'Au bord de la rivière, les pêcheurs attendent.', 'Au bord de la rivière'),
  u('tete', 'virgule', 'Après le repas, les enfants rangent la salle.', 'Après le repas'),
  u('tete', 'virgule', 'À cause du brouillard, le bateau reste au port.', 'À cause du brouillard'),
  u('tete', 'virgule', 'Chaque matin, la boulangère ouvre sa boutique.', 'Chaque matin'),
  u('insertion', 'virgule', 'Le vieux phare, malgré les tempêtes, tient encore debout.'),
  u('insertion', 'virgule', 'Notre voisine, depuis ce printemps, élève des poules.'),
  u('insertion', 'virgule', 'Les élèves, après la visite, dessinent le château.'),
  u('explication', 'deux-points', 'Le chemin est fermé : un arbre est tombé.'),
  u('explication', 'deux-points', 'La classe reste dedans : il pleut très fort.'),
  u('explication', 'deux-points', 'Mon frère se couche tôt : il part demain.'),
  u('enumeration', 'deux-points', 'La recette demande trois produits : farine, œufs et lait.'),
  u('enumeration', 'deux-points', 'Deux sports sont proposés : l’escrime et la voile.'),
  u('citation', 'deux-points', 'La gardienne annonce : « La grille ferme bientôt. »'),
  u('citation', 'deux-points', 'Le capitaine répète : « Tout le monde à bord. »'),
  u('paroles', 'guillemets', 'Le panneau indique « Entrée réservée au personnel » en rouge.'),
  u('paroles', 'guillemets', 'Le maître a écrit « Travail soigné » sur ma copie.'),
  u('paroles', 'guillemets', 'Sur la porte, on lit « Frappez avant d’entrer » en bleu.'),
  u('precision', 'parentheses', 'Le musée (fermé le lundi) expose des cartes anciennes.'),
  u('precision', 'parentheses', 'La comète (très rare) passera au-dessus de la ville.'),
  u('precision', 'parentheses', 'Ce roman (le premier d’une série) plaît à ma sœur.'),
  u('inachevee', 'suspension', 'Si seulement la pluie voulait bien cesser…'),
  u('inachevee', 'suspension', 'Je voulais te dire que…'),
  u('inachevee', 'suspension', 'Il hésite, ouvre la bouche, puis murmure : « Peut-être… »'),
  u('liees', 'point-virgule', 'La mer se retire ; les mouettes envahissent la plage.'),
  u('liees', 'point-virgule', 'Le feu s’éteint ; la salle devient froide.'),
  u('liees', 'point-virgule', 'La cloche sonne ; les couloirs se remplissent.'),
];

/** Phrases à plusieurs signes : on demande le nom du signe qui joue un rôle. */
export interface Multiple {
  readonly texte: string;
  readonly questions: readonly { readonly signe: Signe; readonly emploi: Emploi }[];
}
const mu = (t: string, ...q: readonly (readonly [Signe, Emploi])[]): Multiple => ({
  texte: t,
  questions: q.map(([s, emploi]) => ({ signe: s, emploi })),
});

export const MULTIPLES: readonly Multiple[] = [
  mu(
    'Au grenier, nous trouvons trois objets : une malle (vide), un globe et un violon.',
    ['deux-points', 'enumeration'],
    ['parentheses', 'precision'],
  ),
  mu(
    'Le soir (après le repas), le gardien note : « Rien à signaler. »',
    ['parentheses', 'precision'],
    ['deux-points', 'citation'],
  ),
  mu(
    'La pluie redouble ; le vieux toit, déjà percé, laisse passer l’eau…',
    ['point-virgule', 'liees'],
    ['suspension', 'inachevee'],
  ),
  mu(
    'Le panneau affiche « Danger » : la falaise s’effondre.',
    ['guillemets', 'paroles'],
    ['deux-points', 'explication'],
  ),
  mu('Dans la cour, les élèves jouent ; le concierge balaie.', ['virgule', 'tete'], ['point-virgule', 'liees']),
  mu(
    'Il reste du travail (beaucoup) : les semis, l’arrosage et la taille.',
    ['parentheses', 'precision'],
    ['deux-points', 'enumeration'],
  ),
  mu(
    'Le directeur (nouveau cette année) demande : « Qui veut aider ? »',
    ['parentheses', 'precision'],
    ['deux-points', 'citation'],
  ),
  mu('La nuit tombe ; au loin, une lumière tremble puis…', ['point-virgule', 'liees'], ['suspension', 'inachevee']),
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
  ph('déclaratif', 'La bibliothèque ouvre ses portes à neuf heures.', 'La phrase affirme une information.'),
  ph('déclaratif', 'Les hirondelles reviennent au printemps.', 'La phrase affirme une information.'),
  ph('déclaratif', 'Ce gâteau sent la cannelle.', 'La phrase affirme une information.'),
  ph('déclaratif', 'Nous avons terminé la maquette.', 'La phrase affirme une information.'),
  ph('interrogatif', 'Avez-vous terminé la maquette ?', 'Le sujet est placé après le verbe pour demander.'),
  ph('interrogatif', 'Est-ce que le musée ouvre demain ?', '« Est-ce que » sert à demander une information.'),
  ph('interrogatif', 'Où as-tu rangé la carte ?', 'Un mot interrogatif et l’inversion du sujet posent la question.'),
  ph('interrogatif', 'Qui a fermé la fenêtre ?', '« Qui » demande une information.'),
  ph('impératif', 'Ouvrez vos cahiers.', 'La phrase donne un ordre : le verbe est à l’impératif.'),
  ph('impératif', 'Mets le livre sur l’étagère.', 'La phrase donne un ordre : le verbe est à l’impératif.'),
  ph('impératif', 'Fermez la grille en partant.', 'La phrase donne un ordre : le verbe est à l’impératif.'),
  ph('impératif', 'Partons avant la nuit.', 'La phrase invite à agir : le verbe est à l’impératif.'),
];

/** Phrases qui piègent : intonation, exclamation, interrogation indirecte, subjonctif d'ordre. */
export const PHRASES_PIEGES: readonly Phrase[] = [
  ph('déclaratif', 'Je me demande où tu as rangé la carte.', 'La question est indirecte : la phrase affirme.'),
  ph('déclaratif', 'Elle demande si le musée ouvre demain.', 'La question est indirecte : la phrase affirme.'),
  ph(
    'déclaratif',
    'Quelle belle vue nous avons d’ici !',
    'Le point d’exclamation marque une forme, pas un type : la phrase affirme.',
  ),
  ph('déclaratif', 'Ce château est immense !', 'L’exclamation s’ajoute : la phrase affirme toujours.'),
  ph(
    'interrogatif',
    'Tu viens à la piscine ?',
    'Seule l’intonation, notée par le point d’interrogation, pose la question.',
  ),
  ph('interrogatif', 'Vous partez déjà ?', 'Seule l’intonation, notée par le point d’interrogation, pose la question.'),
  ph('interrogatif', 'La voisine a-t-elle un chien ?', 'Le pronom repris après le verbe pose la question.'),
  ph('impératif', 'Qu’il entre sans attendre.', '« Qu’il » et le subjonctif donnent un ordre.'),
  ph('impératif', 'Qu’elles sortent par la porte du fond.', '« Qu’elles » et le subjonctif donnent un ordre.'),
  ph('impératif', 'Sortez vite !', 'La phrase donne un ordre, même avec un point d’exclamation.'),
];

export type Effet = 'informer' | 'questionner' | 'faire agir';
export interface Acte {
  readonly texte: string;
  readonly type: TypePhrase;
  readonly effet: Effet;
}
const ac = (type: TypePhrase, effet: Effet, t: string): Acte => ({ type, effet, texte: t });

/** Phrases et effet recherché : le type grammatical et l'effet ne coïncident pas toujours. */
export type GroupeActe = 'informe' | 'questionne' | 'ordonne' | 'demandeParQuestion' | 'ordreParAffirmation';
export const ACTES: Readonly<Record<GroupeActe, readonly Acte[]>> = {
  informe: [
    ac('déclaratif', 'informer', 'La piscine ferme à vingt heures.'),
    ac('déclaratif', 'informer', 'Ce pont date du siècle dernier.'),
    ac('déclaratif', 'informer', 'Les prunes sont mûres.'),
  ],
  questionne: [
    ac('interrogatif', 'questionner', 'Quand partez-vous en voyage ?'),
    ac('interrogatif', 'questionner', 'Combien coûte ce billet ?'),
    ac('interrogatif', 'questionner', 'Avez-vous vu mon parapluie ?'),
  ],
  ordonne: [
    ac('impératif', 'faire agir', 'Rangez les ballons.'),
    ac('impératif', 'faire agir', 'Prends un manteau.'),
    ac('impératif', 'faire agir', 'Attendez devant la porte.'),
  ],
  demandeParQuestion: [
    ac('interrogatif', 'faire agir', 'Pouvez-vous fermer la fenêtre, s’il vous plaît ?'),
    ac('interrogatif', 'faire agir', 'Peux-tu me passer le sel ?'),
    ac('interrogatif', 'faire agir', 'Voudriez-vous patienter un instant ?'),
  ],
  ordreParAffirmation: [
    ac('déclaratif', 'faire agir', 'Tu fermeras la porte en partant.'),
    ac('déclaratif', 'faire agir', 'Vous rendrez vos cahiers lundi.'),
    ac('déclaratif', 'faire agir', 'Frapper avant d’entrer.'),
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
}
const fo = (forme: Forme, type: TypePhrase, t: string): Formee => ({ forme, type, texte: t });

export const FORMEES: readonly Formee[] = [
  fo('négative', 'déclaratif', 'Le train ne partira pas à l’heure.'),
  fo('négative', 'déclaratif', 'Ce vieux chien n’aboie jamais.'),
  fo('négative', 'interrogatif', 'N’avez-vous pas fermé la grille ?'),
  fo('négative', 'impératif', 'Ne touchez pas cette vitrine.'),
  fo('négative', 'déclaratif', 'Personne n’a pris la clé.'),
  fo('exclamative', 'déclaratif', 'Comme ce jardin est calme !'),
  fo('exclamative', 'déclaratif', 'Quel orage nous avons eu !'),
  fo('exclamative', 'impératif', 'Venez voir ce feu d’artifice !'),
  fo('exclamative', 'déclaratif', 'Que ce chemin est long !'),
  fo('exclamative', 'interrogatif', 'Avez-vous enfin terminé !'),
  fo('négative et exclamative', 'déclaratif', 'Je n’ai jamais vu une telle foule !'),
  fo('négative et exclamative', 'impératif', 'Ne sautez surtout pas !'),
  fo('négative et exclamative', 'déclaratif', 'Rien ne bouge dans cette forêt !'),
  fo('aucune des deux', 'déclaratif', 'La marée monte lentement.'),
  fo('aucune des deux', 'interrogatif', 'Où se trouve la gare ?'),
  fo('aucune des deux', 'impératif', 'Posez vos sacs ici.'),
  fo('aucune des deux', 'déclaratif', 'Les voisins repeignent leur portail.'),
];

export interface Negation {
  readonly positive: string;
  /** Mots de négation à employer. */
  readonly mots: string;
  readonly negative: string;
  /** Erreurs typiques et leur explication. */
  readonly pieges: readonly (readonly [string, string])[];
}
const ng = (positive: string, mots: string, negative: string, ...pieges: (readonly [string, string])[]): Negation => ({
  positive,
  mots,
  negative,
  pieges,
});
const SANS_NE = 'À l’écrit, la négation garde « ne » (ou « n’ ») avant le verbe.';
const SANS_SECOND = 'Il manque le second mot de la négation.';

/** Négations régulières : « ne … pas » autour d'un verbe au présent. */
export const NEGATIONS: readonly Negation[] = [
  ['Le facteur passe.', 'Le facteur ne passe pas.', 'Le facteur passe pas.', 'Le facteur ne passe.'],
  ['La porte grince.', 'La porte ne grince pas.', 'La porte grince pas.', 'La porte ne grince.'],
  ['Mon frère dort.', 'Mon frère ne dort pas.', 'Mon frère dort pas.', 'Mon frère ne dort.'],
  ['Les oiseaux chantent.', 'Les oiseaux ne chantent pas.', 'Les oiseaux chantent pas.', 'Les oiseaux ne chantent.'],
  ['Nous partons.', 'Nous ne partons pas.', 'Nous partons pas.', 'Nous ne partons.'],
  ['La rivière gèle.', 'La rivière ne gèle pas.', 'La rivière gèle pas.', 'La rivière ne gèle.'],
  ['Ma tante écrit.', 'Ma tante n’écrit pas.', 'Ma tante écrit pas.', 'Ma tante ne écrit pas.'],
  ['Le chat aime l’eau.', 'Le chat n’aime pas l’eau.', 'Le chat aime pas l’eau.', 'Le chat ne aime pas l’eau.'],
  ['Il entend la cloche.', 'Il n’entend pas la cloche.', 'Il entend pas la cloche.', 'Il ne entend pas la cloche.'],
  [
    'Cette machine fonctionne.',
    'Cette machine ne fonctionne pas.',
    'Cette machine fonctionne pas.',
    'Cette machine ne fonctionne.',
  ],
].map(([positive = '', negative = '', familier = '', incomplet = '']) =>
  ng(
    positive,
    'ne … pas',
    negative,
    [familier, SANS_NE],
    [
      incomplet,
      incomplet.includes('ne a') || incomplet.includes('ne é') || incomplet.includes('ne e')
        ? 'Devant une voyelle, « ne » devient « n’ ».'
        : SANS_SECOND,
    ],
  ),
);

/** Négations moins fréquentes : pronoms « personne » et « rien », « plus », « jamais », article « de ». */
export const NEGATIONS_PIEGES: readonly Negation[] = [
  ng(
    'Quelqu’un a sonné.',
    'personne … ne',
    'Personne n’a sonné.',
    ['Quelqu’un n’a pas sonné.', 'Le contraire de « quelqu’un » est ici « personne ».'],
    ['Personne a sonné.', SANS_NE],
    ['Personne n’a pas sonné.', 'Avec « personne », on n’ajoute pas « pas ».'],
  ),
  ng(
    'Quelque chose bouge sous le lit.',
    'rien … ne',
    'Rien ne bouge sous le lit.',
    ['Quelque chose ne bouge pas sous le lit.', 'Le contraire de « quelque chose » est ici « rien ».'],
    ['Rien bouge sous le lit.', SANS_NE],
    ['Rien ne bouge pas sous le lit.', 'Avec « rien », on n’ajoute pas « pas ».'],
  ),
  ng(
    'Le gardien voit quelque chose.',
    'ne … rien',
    'Le gardien ne voit rien.',
    ['Le gardien voit rien.', SANS_NE],
    ['Le gardien ne voit pas rien.', 'Avec « rien », on n’ajoute pas « pas ».'],
  ),
  ng(
    'Ma voisine chante encore le soir.',
    'ne … plus',
    'Ma voisine ne chante plus le soir.',
    ['Ma voisine ne chante pas encore le soir.', 'Emploie les mots demandés : « plus » remplace « encore ».'],
    ['Ma voisine chante plus le soir.', SANS_NE],
  ),
  ng(
    'Ce volet claque toujours.',
    'ne … jamais',
    'Ce volet ne claque jamais.',
    ['Ce volet ne claque toujours jamais.', '« Jamais » remplace « toujours ».'],
    ['Ce volet claque jamais.', SANS_NE],
  ),
  ng(
    'Nous avons déjà visité ce château.',
    'ne … jamais',
    'Nous n’avons jamais visité ce château.',
    ['Nous n’avons déjà jamais visité ce château.', '« Jamais » remplace « déjà ».'],
    ['Nous avons jamais visité ce château.', SANS_NE],
  ),
  ng(
    'Le voisin cultive des tomates.',
    'ne … pas',
    'Le voisin ne cultive pas de tomates.',
    ['Le voisin ne cultive pas des tomates.', 'Dans la phrase négative, « des » devient le plus souvent « de ».'],
    ['Le voisin cultive pas de tomates.', SANS_NE],
  ),
  ng(
    'Ma cousine achète des timbres.',
    'ne … pas',
    'Ma cousine n’achète pas de timbres.',
    ['Ma cousine n’achète pas des timbres.', 'Dans la phrase négative, « des » devient le plus souvent « de ».'],
    ['Ma cousine achète pas de timbres.', SANS_NE],
  ),
  ng(
    'La classe a des questions.',
    'ne … pas',
    'La classe n’a pas de questions.',
    ['La classe n’a pas des questions.', 'Dans la phrase négative, « des » devient le plus souvent « de ».'],
    ['La classe a pas de questions.', SANS_NE],
  ),
  ng(
    'Le jardinier a arrosé les fleurs.',
    'ne … pas',
    'Le jardinier n’a pas arrosé les fleurs.',
    ['Le jardinier n’a arrosé pas les fleurs.', 'Au passé composé, « pas » se place après l’auxiliaire.'],
    ['Le jardinier a pas arrosé les fleurs.', SANS_NE],
  ),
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
}
const an = (t: string, verbes = ''): Analyse => ({ texte: t, verbes: verbes ? verbes.split('|') : [] });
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
  an('Le vent se lève et les volets claquent.', 'se lève|claquent'),
  an('La cloche sonne, les élèves sortent.', 'sonne|sortent'),
  an('Je prends un manteau, car le froid pique.', 'prends|pique'),
  an('Le chien aboie quand un inconnu approche.', 'aboie|approche'),
  an('La lune brille, mais la rue reste sombre.', 'brille|reste'),
  an('Le facteur arrive et repart aussitôt.', 'arrive|repart'),
];
export const COMPLEXES_PIEGES: readonly Analyse[] = [
  an('Quand la pluie cesse, les enfants sortent.', 'cesse|sortent'),
  an('Le jardinier a fermé la serre parce qu’il gèle.', 'a fermé|gèle'),
  an('Nous espérons que le train partira.', 'espérons|partira'),
  an('La chouette observe le champ puis elle plonge.', 'observe|plonge'),
  an('Le peintre veut finir la fresque avant que la nuit tombe.', 'veut|tombe'),
  an('Les marins ont hissé la voile et quittent le port.', 'ont hissé|quittent'),
  an('Tu restes ici ou tu viens avec nous.', 'restes|viens'),
  an('Le musée est fermé, nous marchons dans le parc.', 'est|marchons'),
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
