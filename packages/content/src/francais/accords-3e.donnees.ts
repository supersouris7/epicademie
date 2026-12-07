/**
 * Données du chapitre « Les accords » (3e) : faits cités (identifiant de source et citation exacte) et phrases écrites
 * pour l'exercice. Toutes les formes accordées sont écrites en entier et contrôlées par le test du chapitre.
 * Aucun prénom.
 */
import type { Sens } from '../types.ts';
import { at } from './outils.ts';
import type { Fait } from './phrases.donnees.ts';
import { faitAccords } from './accords-5e.donnees.ts';
import { faitAccords4e } from './accords-4e.donnees.ts';
import { faitFonctions4e } from './fonctions-4e.donnees.ts';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const ancien = fait('cycle4-2020');
const tlfi = fait('cnrtl-plupart');
const acad = fait('academie-chacun');

/** Faits nouveaux ; les autres sont repris, mot pour mot, des chapitres de 4e et de 5e. */
const FAITS_NOUVEAUX: readonly Fait[] = [
  prog(
    'gn-relative-programme',
    'Maitriser l’accord au sein du groupe nominal (minimal et étendu : avec une proposition subordonnée relative comprise dans le groupe nominal).',
  ),
  prog(
    'adjectif-programme',
    'Maitriser l’accord de l’adjectif ou du groupe adjectival (fonctions épithète, attribut et apposition).',
  ),
  prog(
    'pp-relatif-programme',
    'Maitriser l’accord du participe passé (auxiliaire avoir avec un complément d’objet direct pronom relatif placé avant le verbe).',
  ),
  prog(
    'sujet-collectif-programme',
    'Maitriser l’accord sujet-verbe dans des cas complexes (pronom collectif ou distributif comme sujet, groupe nominal incluant un complément du nom).',
  ),
  ancien(
    'gn-2020',
    'Maîtriser l’accord dans le groupe nominal complexe (avec plusieurs noms, plusieurs adjectifs, une relative, des déterminants comme tout, chaque, leur, etc.).',
  ),
  ancien('apposition-2020', 'Maîtriser l’accord de l’adjectif et du participe passé mis en apposition.'),
  ancien(
    'pp-2020',
    'Maîtriser l’accord du participe passé avec être (à rapprocher de l’adjectif) et avec avoir (cas du COD antéposé) cas simples.',
  ),
  ancien(
    'verbe-2020',
    "Maîtriser l’accord du verbe dans les cas complexes (sujet éloigné du verbe, avec plusieurs noms, avec plusieurs personnes, pronom relatif, collectif ou distributif, indiquant une quantité, présence d'un pronom ou d'un autre groupe syntaxique entre le donneur d'accord et le verbe…).",
  ),
  tlfi(
    'plupart-accord',
    "Le verbe ayant pour sujet la plupart, suivi ou non d'un compl., s'accorde gén. par syllepse avec le compl.",
  ),
  tlfi('plupart-sens', 'Le plus grand nombre.'),
  tlfi('plupart-formation', 'Comp. de plus* et de part*.'),
  acad('chacun-definition', 'Chaque personne, chaque chose prise séparément dans un ensemble déterminé.'),
  acad('chacun-exemple', 'Chacun de nous a refusé.'),
  acad(
    'chacun-histoire',
    'Du latin populaire cascunum, croisement de quisque (unus), littéralement, « chaque (quisque) un (unus) »',
  ),
];

/** Faits repris d'autres chapitres : leur citation est celle de la source, déjà vérifiée. */
const REPRISES: readonly Fait[] = [
  faitAccords4e('relatif-sujet'),
  faitAccords4e('qui-personne'),
  faitAccords('k5-adjectif'),
  faitAccords('k5-attribut-def'),
  faitAccords('k5-etre'),
  faitAccords('k5-gs'),
  faitAccords('k5-pp-avoir'),
  faitAccords('k5-pp-apres'),
  faitAccords('k5-pp-place'),
  faitFonctions4e('apposition-definition'),
  faitFonctions4e('apposition-virgules'),
  faitFonctions4e('apposition-latin'),
];

export const FAITS_ACCORDS_3E: readonly Fait[] = [...FAITS_NOUVEAUX, ...REPRISES];

export const faitAccords3e = (id: string): Fait => {
  const f = FAITS_ACCORDS_3E.find((x) => x.id === id);
  if (!f) throw new Error(`fait inconnu : ${id}`);
  return f;
};

export const faitsAccords3e = (...ids: readonly string[]): Fait[] => ids.map(faitAccords3e);

const sens = (type: Sens['type'], text: string, id: string): Sens => {
  const { source, citation } = faitAccords3e(id);
  return { type, text, source, citation };
};

export const SENS_ACCORDS_3E = {
  relative: [
    sens('usage', 'Trouver le groupe sujet te dit comment écrire le verbe : « les oiseaux qui chantent ».', 'k5-gs'),
    sens(
      'savais-tu',
      'Dans une relative en « qui », c’est le pronom « qui » qui est le sujet du verbe.',
      'relatif-sujet',
    ),
  ],
  adjectif: [
    sens(
      'histoire',
      'En latin, « la ville de Rome » se disait « urbs Roma » : « Roma » était déjà une apposition.',
      'apposition-latin',
    ),
  ],
  participe: [
    sens(
      'usage',
      'Cette règle te dit si « mangé » prend un « e » ou un « s » : « les crêpes qu’elle a mangées ».',
      'k5-pp-avoir',
    ),
  ],
  sujet: [
    sens('histoire', '« Chacun » vient du latin et veut dire, mot à mot, « chaque un ».', 'chacun-histoire'),
    sens('savais-tu', '« La plupart » est formé de deux mots : « plus » et « part ».', 'plupart-formation'),
  ],
} as const;

// ───────────────────────── Formes communes ─────────────────────────

export type Genre = 'm' | 'f';
export type Nombre = 'sg' | 'pl';
/** Rang dans une liste de quatre formes : masculin singulier, féminin singulier, masculin pluriel, féminin pluriel. */
export const rang = (genre: Genre, nombre: Nombre): number => (genre === 'm' ? 0 : 1) + (nombre === 'sg' ? 0 : 2);
export const NOMS_RANG = ['masculin singulier', 'féminin singulier', 'masculin pluriel', 'féminin pluriel'] as const;

export const majuscule = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Accords audibles : le mot à écrire est une forme de ce tableau. */
type Quatre = readonly [ms: string, fs: string, mp: string, fp: string];

// ───────────────────────── 1. Groupe nominal avec relative ─────────────────────────

export interface GnRelative {
  readonly genre: Genre;
  readonly nom: readonly [singulier: string, pluriel: string];
  readonly adj: Quatre;
  /** Verbe de la relative à la 3e personne : singulier, pluriel. */
  readonly verbe: readonly [string, string];
  readonly inf: string;
  readonly suite: string;
  /** Pluriel en -aux ou -x : cas moins fréquent. */
  readonly rare: boolean;
}

/** Verbe de la relative (ou du sujet) : formes du singulier et du pluriel, infinitif, suite de la phrase. */
interface Conj {
  readonly verbe: readonly [string, string];
  readonly inf: string;
  readonly suite: string;
}
const conj = (verbe: Conj['verbe'], inf: string, suite: string): Conj => ({ verbe, inf, suite });

const gnr = (genre: Genre, nom: GnRelative['nom'], adj: Quatre, c: Conj, rare = false): GnRelative => ({
  genre,
  nom,
  adj,
  ...c,
  rare,
});

export const GN_RELATIVES: readonly GnRelative[] = [
  gnr(
    'm',
    ['oiseau', 'oiseaux'],
    ['bruyant', 'bruyante', 'bruyants', 'bruyantes'],
    conj(['chante', 'chantent'], 'chanter', 'dans le jardin'),
  ),
  gnr(
    'f',
    ['fleur', 'fleurs'],
    ['parfumé', 'parfumée', 'parfumés', 'parfumées'],
    conj(['pousse', 'poussent'], 'pousser', 'près du mur'),
  ),
  gnr(
    'f',
    ['voiture', 'voitures'],
    ['rapide', 'rapide', 'rapides', 'rapides'],
    conj(['roule', 'roulent'], 'rouler', 'sur la route'),
  ),
  gnr(
    'm',
    ['chien', 'chiens'],
    ['fidèle', 'fidèle', 'fidèles', 'fidèles'],
    conj(['attend', 'attendent'], 'attendre', 'devant la porte'),
  ),
  gnr(
    'f',
    ['rivière', 'rivières'],
    ['profond', 'profonde', 'profonds', 'profondes'],
    conj(['traverse', 'traversent'], 'traverser', 'la forêt'),
  ),
  gnr(
    'm',
    ['nuage', 'nuages'],
    ['gris', 'grise', 'gris', 'grises'],
    conj(['passe', 'passent'], 'passer', 'au-dessus de la ville'),
  ),
  gnr(
    'f',
    ['chanson', 'chansons'],
    ['joyeux', 'joyeuse', 'joyeux', 'joyeuses'],
    conj(['résonne', 'résonnent'], 'résonner', 'dans la salle'),
  ),
  gnr(
    'f',
    ['maison', 'maisons'],
    ['ancien', 'ancienne', 'anciens', 'anciennes'],
    conj(['domine', 'dominent'], 'dominer', 'la colline'),
  ),
  gnr(
    'm',
    ['cheval', 'chevaux'],
    ['blanc', 'blanche', 'blancs', 'blanches'],
    conj(['court', 'courent'], 'courir', 'dans le pré'),
    true,
  ),
  gnr(
    'm',
    ['journal', 'journaux'],
    ['original', 'originale', 'originaux', 'originales'],
    conj(['traîne', 'traînent'], 'traîner', 'sur la table'),
    true,
  ),
  gnr(
    'm',
    ['bijou', 'bijoux'],
    ['précieux', 'précieuse', 'précieux', 'précieuses'],
    conj(['brille', 'brillent'], 'briller', 'dans la vitrine'),
    true,
  ),
  gnr(
    'm',
    ['bateau', 'bateaux'],
    ['petit', 'petite', 'petits', 'petites'],
    conj(['avance', 'avancent'], 'avancer', 'sur le lac'),
    true,
  ),
  gnr(
    'm',
    ['tableau', 'tableaux'],
    ['célèbre', 'célèbre', 'célèbres', 'célèbres'],
    conj(['attire', 'attirent'], 'attirer', 'les visiteurs'),
    true,
  ),
  gnr(
    'f',
    ['étoile', 'étoiles'],
    ['lumineux', 'lumineuse', 'lumineux', 'lumineuses'],
    conj(['brille', 'brillent'], 'briller', 'dans la nuit'),
    true,
  ),
];

export const articleIndefini = (g: Genre, n: Nombre): string => (n === 'pl' ? 'des' : g === 'm' ? 'un' : 'une');

/** « Voici des oiseaux bruyants qui chantent dans le jardin. » : accords au nombre `n`, adjectif au mot `rangAdj`. */
export function phraseRelative(x: GnRelative, n: Nombre, opts: { adj?: string; verbe?: string } = {}): string {
  const adj = opts.adj ?? at(x.adj, rang(x.genre, n));
  const verbe = opts.verbe ?? at(x.verbe, n === 'sg' ? 0 : 1);
  return `Voici ${articleIndefini(x.genre, n)} ${at(x.nom, n === 'sg' ? 0 : 1)} ${adj} qui ${verbe} ${x.suite}.`;
}

// ───────────────────────── 2. Adjectif épithète, attribut, apposé ─────────────────────────

export type Fonction = 'épithète' | 'attribut' | 'apposé';

export interface Qualite {
  readonly genre: Genre;
  readonly nom: readonly [singulier: string, pluriel: string];
  readonly adj: Quatre;
  /** Verbe d'action avec sa suite : singulier, pluriel. */
  readonly verbe: readonly [string, string];
  readonly rare: boolean;
}

const q = (genre: Genre, nom: Qualite['nom'], adj: Quatre, verbe: Qualite['verbe'], rare = false): Qualite => ({
  genre,
  nom,
  adj,
  verbe,
  rare,
});

export const QUALITES: readonly Qualite[] = [
  q(
    'f',
    ['route', 'routes'],
    ['mouillé', 'mouillée', 'mouillés', 'mouillées'],
    ['brille sous la lune', 'brillent sous la lune'],
  ),
  q(
    'f',
    ['fleur', 'fleurs'],
    ['parfumé', 'parfumée', 'parfumés', 'parfumées'],
    ['décore la table', 'décorent la table'],
  ),
  q(
    'f',
    ['rivière', 'rivières'],
    ['profond', 'profonde', 'profonds', 'profondes'],
    ['traverse la forêt', 'traversent la forêt'],
  ),
  q(
    'f',
    ['chanson', 'chansons'],
    ['joyeux', 'joyeuse', 'joyeux', 'joyeuses'],
    ['résonne dans la salle', 'résonnent dans la salle'],
  ),
  q(
    'f',
    ['maison', 'maisons'],
    ['ancien', 'ancienne', 'anciens', 'anciennes'],
    ['domine la colline', 'dominent la colline'],
  ),
  q(
    'f',
    ['voiture', 'voitures'],
    ['rapide', 'rapide', 'rapides', 'rapides'],
    ['double le camion', 'doublent le camion'],
  ),
  q(
    'm',
    ['jardin', 'jardins'],
    ['fleuri', 'fleurie', 'fleuris', 'fleuries'],
    ['attire les abeilles', 'attirent les abeilles'],
  ),
  q(
    'm',
    ['chemin', 'chemins'],
    ['étroit', 'étroite', 'étroits', 'étroites'],
    ['monte vers le village', 'montent vers le village'],
  ),
  q(
    'm',
    ['chien', 'chiens'],
    ['fidèle', 'fidèle', 'fidèles', 'fidèles'],
    ['attend devant la porte', 'attendent devant la porte'],
  ),
  q(
    'm',
    ['sac', 'sacs'],
    ['lourd', 'lourde', 'lourds', 'lourdes'],
    ['tombe dans l’escalier', 'tombent dans l’escalier'],
  ),
  q('m', ['nuage', 'nuages'], ['gris', 'grise', 'gris', 'grises'], ['couvre le ciel', 'couvrent le ciel']),
  q(
    'm',
    ['gâteau', 'gâteaux'],
    ['délicieux', 'délicieuse', 'délicieux', 'délicieuses'],
    ['disparaît en un instant', 'disparaissent en un instant'],
    true,
  ),
  q(
    'm',
    ['cheval', 'chevaux'],
    ['blanc', 'blanche', 'blancs', 'blanches'],
    ['court dans le pré', 'courent dans le pré'],
    true,
  ),
  q(
    'm',
    ['journal', 'journaux'],
    ['original', 'originale', 'originaux', 'originales'],
    ['traîne sur la table', 'traînent sur la table'],
    true,
  ),
  q(
    'm',
    ['bijou', 'bijoux'],
    ['précieux', 'précieuse', 'précieux', 'précieuses'],
    ['brille dans la vitrine', 'brillent dans la vitrine'],
    true,
  ),
  q(
    'm',
    ['bateau', 'bateaux'],
    ['petit', 'petite', 'petits', 'petites'],
    ['avance sur le lac', 'avancent sur le lac'],
    true,
  ),
];

export const article = (g: Genre, n: Nombre): string => (n === 'pl' ? 'les' : g === 'm' ? 'le' : 'la');
export const etre = (n: Nombre): string => (n === 'sg' ? 'est' : 'sont');

/** Phrase où l'adjectif (écrit tel quel) a la fonction donnée ; `adj` vide : le mot à trouver est remplacé par « … ». */
export function phraseQualite(x: Qualite, f: Fonction, n: Nombre, adj: string): string {
  const nom = `${article(x.genre, n)} ${at(x.nom, n === 'sg' ? 0 : 1)}`;
  const verbe = at(x.verbe, n === 'sg' ? 0 : 1);
  switch (f) {
    case 'épithète':
      return `${majuscule(nom)} ${adj} ${verbe}.`;
    case 'attribut':
      return `${majuscule(nom)} ${etre(n)} ${adj}.`;
    default:
      return `${majuscule(adj)}, ${nom} ${verbe}.`;
  }
}

export const adjectifAttendu = (x: Qualite, n: Nombre): string => at(x.adj, rang(x.genre, n));

// ───────────────────────── 3. Participe passé, COD pronom relatif placé avant ─────────────────────────

export interface Objet {
  readonly genre: Genre;
  readonly nom: readonly [singulier: string, pluriel: string];
  readonly inf: string;
  /** Participe passé : masculin singulier, féminin singulier, masculin pluriel, féminin pluriel. */
  readonly participe: Quatre;
  /** Participe dont la consonne finale s'entend au féminin (écrit, écrite) : accord audible, cas moins fréquent. */
  readonly consonne: boolean;
}

const o = (genre: Genre, nom: Objet['nom'], inf: string, participe: Quatre, consonne = false): Objet => ({
  genre,
  nom,
  inf,
  participe,
  consonne,
});

export const OBJETS: readonly Objet[] = [
  o('f', ['crêpe', 'crêpes'], 'manger', ['mangé', 'mangée', 'mangés', 'mangées']),
  o('f', ['fleur', 'fleurs'], 'cueillir', ['cueilli', 'cueillie', 'cueillis', 'cueillies']),
  o('m', ['livre', 'livres'], 'lire', ['lu', 'lue', 'lus', 'lues']),
  o('m', ['sac', 'sacs'], 'perdre', ['perdu', 'perdue', 'perdus', 'perdues']),
  o('m', ['cadeau', 'cadeaux'], 'choisir', ['choisi', 'choisie', 'choisis', 'choisies']),
  o('f', ['chanson', 'chansons'], 'chanter', ['chanté', 'chantée', 'chantés', 'chantées']),
  o('m', ['dessin', 'dessins'], 'terminer', ['terminé', 'terminée', 'terminés', 'terminées']),
  o('f', ['lettre', 'lettres'], 'écrire', ['écrit', 'écrite', 'écrits', 'écrites'], true),
  o('m', ['gâteau', 'gâteaux'], 'faire', ['fait', 'faite', 'faits', 'faites'], true),
  o('f', ['porte', 'portes'], 'ouvrir', ['ouvert', 'ouverte', 'ouverts', 'ouvertes'], true),
  o('f', ['photo', 'photos'], 'prendre', ['pris', 'prise', 'pris', 'prises'], true),
  o('f', ['robe', 'robes'], 'mettre', ['mis', 'mise', 'mis', 'mises'], true),
  o('m', ['film', 'films'], 'voir', ['vu', 'vue', 'vus', 'vues']),
  o('f', ['chanson', 'chansons'], 'apprendre', ['appris', 'apprise', 'appris', 'apprises'], true),
];

export interface Acteur {
  readonly texte: string;
  readonly nombre: Nombre;
}

const a = (texte: string, nombre: Nombre = 'sg'): Acteur => ({ texte, nombre });

export const ACTEURS: readonly Acteur[] = [
  a('ma sœur'),
  a('mon frère'),
  a('ma tante'),
  a('mon oncle'),
  a('la maîtresse'),
  a('le gardien'),
  a('ma voisine'),
  a('nos voisins', 'pl'),
  a('mes cousins', 'pl'),
  a('les élèves', 'pl'),
  a('mes parents', 'pl'),
];

export const auxiliaire = (n: Nombre): string => (n === 'sg' ? 'a' : 'ont');
export const participeAu = (x: Objet, genre: Genre, n: Nombre): string => at(x.participe, rang(genre, n));

/** « Voici les crêpes que ma sœur a … (manger). » : le début de la phrase, jusqu'à l'auxiliaire. */
export function debutPhraseObjet(x: Objet, n: Nombre, acteur: Acteur): string {
  const det = n === 'sg' ? (x.genre === 'm' ? 'le' : 'la') : 'les';
  return `Voici ${det} ${at(x.nom, n === 'sg' ? 0 : 1)} que ${acteur.texte} ${auxiliaire(acteur.nombre)}`;
}

/** COD placé après : « Ma sœur a mangé les crêpes. » */
export function phraseApres(x: Objet, n: Nombre, acteur: Acteur, participe: string): string {
  const det = n === 'sg' ? (x.genre === 'm' ? 'le' : 'la') : 'les';
  return `${majuscule(acteur.texte)} ${auxiliaire(acteur.nombre)} ${participe} ${det} ${at(x.nom, n === 'sg' ? 0 : 1)}.`;
}

// ───────────────────────── 4. Sujet collectif ou distributif ─────────────────────────

export type TypeSujet = 'distributif' | 'collectif' | 'complément du nom';

export interface Sujet {
  readonly type: TypeSujet;
  readonly texte: string;
  readonly nombre: Nombre;
  /** Mot qui commande l'accord. */
  readonly donneur: string;
  /** Les autres noms du groupe (compléments), pour les pièges. */
  readonly autres: readonly string[];
}

const sj = (
  type: TypeSujet,
  texte: string,
  nombre: Nombre,
  donneur: string,
  autres: readonly string[] = [],
): Sujet => ({
  type,
  texte,
  nombre,
  donneur,
  autres,
});

/** Sujets de personnes : le verbe est choisi parmi `PREDICATS`. */
export const SUJETS_PERSONNES: readonly Sujet[] = [
  sj('distributif', 'Chacun de mes amis', 'sg', 'Chacun'),
  sj('distributif', 'Chacune de mes cousines', 'sg', 'Chacune'),
  sj('distributif', 'Chacun des élèves', 'sg', 'Chacun'),
  sj('distributif', 'Chacun d’entre nous', 'sg', 'Chacun'),
  sj('distributif', 'Chacune d’elles', 'sg', 'Chacune'),
  sj('collectif', 'La plupart des élèves', 'pl', 'La plupart'),
  sj('collectif', 'La plupart de mes amis', 'pl', 'La plupart'),
  sj('collectif', 'La plupart des voisins', 'pl', 'La plupart'),
  sj('collectif', 'La plupart d’entre eux', 'pl', 'La plupart'),
  sj('collectif', 'La plupart de mes cousines', 'pl', 'La plupart'),
  sj('complément du nom', 'Le voisin de mes cousins', 'sg', 'voisin', ['cousins']),
  sj('complément du nom', 'La sœur de mes amis', 'sg', 'sœur', ['amis']),
  sj('complément du nom', 'Les amis de ma sœur', 'pl', 'amis', ['sœur']),
  sj('complément du nom', 'Les cousins de mon voisin', 'pl', 'cousins', ['voisin']),
];

export interface Predicat {
  readonly inf: string;
  readonly verbe: readonly [string, string];
  readonly suite: string;
}

const pr = (inf: string, verbe: Predicat['verbe'], suite: string): Predicat => ({ inf, verbe, suite });

export const PREDICATS: readonly Predicat[] = [
  pr('arriver', ['arrive', 'arrivent'], 'à l’heure'),
  pr('applaudir', ['applaudit', 'applaudissent'], 'à la fin du spectacle'),
  pr('participer', ['participe', 'participent'], 'au jeu'),
  pr('venir', ['vient', 'viennent'], 'à la fête'),
  pr('sourire', ['sourit', 'sourient'], 'sur la photo'),
  pr('prendre', ['prend', 'prennent'], 'une part de gâteau'),
  pr('choisir', ['choisit', 'choisissent'], 'un livre'),
  pr('finir', ['finit', 'finissent'], 'le travail avant midi'),
];

/** Groupes sujets de choses : un nom noyau et un complément du nom de l'autre nombre. */
export interface SujetChose extends Sujet {
  readonly inf: string;
  readonly verbe: readonly [string, string];
  readonly suite: string;
}

const sc = (texte: string, nombre: Nombre, donneur: string, autre: string, c: Conj): SujetChose => ({
  type: 'complément du nom',
  texte,
  nombre,
  donneur,
  autres: [autre],
  ...c,
});

export const SUJETS_CHOSES: readonly SujetChose[] = [
  sc('Le bruit des moteurs', 'sg', 'bruit', 'moteurs', conj(['réveille', 'réveillent'], 'réveiller', 'le quartier')),
  sc('Les fenêtres de la maison', 'pl', 'fenêtres', 'maison', conj(['donne', 'donnent'], 'donner', 'sur le jardin')),
  sc('La couleur des murs', 'sg', 'couleur', 'murs', conj(['change', 'changent'], 'changer', 'avec la lumière')),
  sc('Les volets de la cuisine', 'pl', 'volets', 'cuisine', conj(['claque', 'claquent'], 'claquer', 'dans le vent')),
  sc('Le vase de fleurs', 'sg', 'vase', 'fleurs', conj(['tombe', 'tombent'], 'tomber', 'de la table')),
  sc('Les cris de l’enfant', 'pl', 'cris', 'enfant', conj(['résonne', 'résonnent'], 'résonner', 'dans la cour')),
  sc('La liste des courses', 'sg', 'liste', 'courses', conj(['traîne', 'traînent'], 'traîner', 'sur le comptoir')),
  sc('Les pages de ce cahier', 'pl', 'pages', 'cahier', conj(['jaunit', 'jaunissent'], 'jaunir', 'avec le temps')),
  sc('Le chant des oiseaux', 'sg', 'chant', 'oiseaux', conj(['réveille', 'réveillent'], 'réveiller', 'la forêt')),
  sc('Les roues du vélo', 'pl', 'roues', 'vélo', conj(['tourne', 'tournent'], 'tourner', 'sur la route')),
];

export const verbeAu = (v: readonly [string, string], n: Nombre): string => at(v, n === 'sg' ? 0 : 1);
