/**
 * Données du chapitre « Les constituants de la phrase » (5e) : faits cités et phrases écrites pour l'exercice.
 * Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte. Aucun prénom.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const gram = fait('eduscol-grammaire-francais');

export const FAITS_CONSTITUANTS_5E: readonly Fait[] = [
  prog(
    'fonctions-programme',
    'Identifier le sujet, les compléments d’objet direct et indirect, l’attribut du sujet, les compléments circonstanciels de lieu, de cause, de temps et de manière, en utilisant des manipulations syntaxiques',
  ),
  prog('groupes-programme', 'Analyser les constituants du groupe sujet, du groupe verbal et du groupe circonstanciel.'),
  prog(
    'gn-programme',
    'Comprendre la structure du groupe nominal minimal et du groupe nominal étendu ; les identifier dans une phrase ou un court passage.',
  ),
  prog('mots-programme', 'Identifier les prépositions, les adverbes et les mots subordonnants.'),
  prog('det-programme', 'Distinguer les déterminants et les pronoms.'),
  prog(
    'pronoms-programme',
    'Identifier les pronoms personnels, démonstratifs et indéfinis, sans chercher l’exhaustivité.',
  ),

  // Fonctions.
  gram('sujet-accord', 'Le groupe sujet (GS) règle l’accord du verbe'),
  gram(
    'sujet-pronom',
    'il est l’équivalent syntaxique d’un groupe nominal (GN) et peut être remplacé par il, elle ou cela',
  ),
  gram(
    'cod',
    'Lorsque le complément d’objet n’est introduit par aucune préposition (Je vois les enfants), le complément est dit « complément d’objet direct » (COD)',
  ),
  gram(
    'coi',
    'Lorsque le complément d’objet est introduit par une préposition (Je parle à quelqu’un), le complément est dit « complément d’objet indirect » (COI)',
  ),
  gram('pronominalisation', 'peuvent être remplacés par un pronom (de fonction COD ou COI)'),
  gram(
    'attribut',
    'La fonction de l’élément qui est associé au verbe attributif dans le GV est la fonction attribut du sujet.',
  ),
  gram('verbe-etre', 'Le principal verbe attributif est le verbe être'),
  gram('ordre-des-mots', 'la disparition du système des déclinaisons a attribué à l’ordre des mots un rôle essentiel'),

  // Compléments circonstanciels.
  gram(
    'cc-sens',
    'Il donne des informations complémentaires au sujet de l’événement décrit par l’ensemble du groupe sujet et du groupe verbal [GS + GV] : lieu de l’événement, moment de l’événement, cause de l’événement, etc.',
  ),
  gram('cc-facultatif', 'le complément circonstanciel est toujours facultatif'),
  gram(
    'cc-natures',
    'La fonction complément circonstanciel peut être assurée par des groupes prépositionnels (GP), par des groupes nominaux (GN), par des adverbes ou par des propositions subordonnées.',
  ),
  gram('cc-maniere', 'avec patience dans Le facteur distribue le courrier avec patience'),

  // Groupe nominal.
  gram('gn-noyau', 'le groupe nominal (GN) est un groupe syntaxique dont le noyau est un nom (N)'),
  gram(
    'gn-formule',
    'GN = Dét + N (+ Exp), le constituant « expansion » (Exp), facultatif, pouvant être ou bien un Adj épithète ou bien un GNP complément du nom',
  ),
  gram(
    'epithete',
    'elle relie un constituant (adjectival ou nominal) au nom d’une manière non pas indirecte mais directe, c’est-à-dire sans préposition',
  ),
  gram('complement-nom', 'La fonction complément du nom est principalement exercée par un groupe prépositionnel (GP).'),
  gram(
    'genres-latin',
    'La morphologie du latin possédait trois genres (masculin, féminin, neutre) qui ont été, pour les noms, réduits à deux en français',
  ),

  // Prépositions, adverbes, mots subordonnants.
  gram(
    'preposition',
    'Les prépositions sont des mots invariables. Elles forment avec l’élément qu’elles introduisent un groupe prépositionnel (GP)',
  ),
  gram('adverbe', 'peuvent se rapporter à un verbe (Elle agit fermement : fermement se rapporte au verbe agir)'),
  gram(
    'subordination',
    'Les conjonctions de subordination sont des mots invariables qui introduisent une proposition subordonnée en la mettant en dépendance syntaxique par rapport à la proposition principale.',
  ),
  gram('subordination-temps', 'quand, lorsque, dès que, pendant que'),
  gram('subordination-cause', 'comme, parce que, puisque'),
  gram(
    'coordination',
    'Les conjonctions de coordination sont des mots invariables reliant entre eux des mots (Pierre et Marie), des groupes de mots',
  ),
  gram(
    'prepositions-histoire',
    'Du fait de la disparition des déclinaisons, l’usage des prépositions a été rendu encore plus nécessaire en français.',
  ),

  // Déterminants et pronoms.
  gram(
    'determinant',
    'Le déterminant est un mot grammatical placé avant le nom dans le groupe nominal (GN) et qui contribue à son identification.',
  ),
  gram('pronom', 'Les pronoms sont des équivalents syntaxiques du groupe nominal (GN)'),
  gram('leur', 'La forme leur est également une forme du pronom personnel : Elle leur parle.'),
  gram(
    'indefinis-histoire',
    'Le latin disposait d’une vingtaine de déterminants indéfinis dont seuls quatre ont fourni des formes au français',
  ),
  gram('personnels', 'Les pronoms personnels correspondent aux personnes grammaticales du verbe.'),
  gram('personnels-cod', 'pronoms personnels de fonction complément d’objet direct : le, la, les'),
  gram(
    'demonstratifs',
    'Les pronoms démonstratifs suppléent des noms qui, déjà présents dans le contexte de la phrase, ne sont ainsi pas répétés',
  ),
  gram('indefinis', 'Le pronom indéfini sert à désigner des êtres ou des objets sans les identifier.'),
  gram('possessif', 'Le pronom possessif est l’équivalent d’un GN introduit par un déterminant possessif.'),
  gram('on-histoire', 'Le pronom indéfini on et le nom commun homme tirent leur origine du même nom latin.'),
];

export const faitConstituants5e = (id: string): Fait => {
  const f = FAITS_CONSTITUANTS_5E.find((x) => x.id === id);
  if (!f) throw new Error(`fait inconnu : ${id}`);
  return f;
};

export const faitsConstituants5e = (...ids: readonly string[]): Fait[] => ids.map(faitConstituants5e);

const sens = (type: Sens['type'], text: string, f: string): Sens => {
  const { source, citation } = faitConstituants5e(f);
  return { type, text, source, citation };
};

export const SENS_CONSTITUANTS_5E = {
  fonctions: [
    sens('savais-tu', 'En français, la place des mots dans la phrase joue un rôle essentiel.', 'ordre-des-mots'),
  ],
  circonstanciels: [
    sens(
      'usage',
      'Les compléments circonstanciels précisent le lieu, le moment ou la cause d’un événement.',
      'cc-sens',
    ),
  ],
  groupeNominal: [
    sens(
      'histoire',
      'Le latin avait trois genres de noms ; le français en a gardé deux, le masculin et le féminin.',
      'genres-latin',
    ),
  ],
  mots: [
    sens(
      'histoire',
      'Sans les déclinaisons du latin, le français a eu encore plus besoin des prépositions.',
      'prepositions-histoire',
    ),
  ],
  determinants: [
    sens(
      'histoire',
      'Sur une vingtaine de déterminants indéfinis latins, quatre seulement ont donné des formes en français.',
      'indefinis-histoire',
    ),
  ],
  pronoms: [sens('savais-tu', 'Le pronom « on » et le nom « homme » viennent du même mot latin.', 'on-histoire')],
} as const;

// ───────────────────────── 1. Sujet, COD, COI, attribut ─────────────────────────

export type Fonction = 'sujet' | 'COD' | 'COI' | 'attribut du sujet';
export const FONCTIONS: readonly Fonction[] = ['sujet', 'COD', 'COI', 'attribut du sujet'];

export interface Construction {
  readonly sujet: string;
  readonly verbe: string;
  readonly groupe: string;
  readonly fonction: Exclude<Fonction, 'sujet'>;
}
const cx = (fonction: Construction['fonction'], sujet: string, verbe: string, groupe: string): Construction => ({
  fonction,
  sujet,
  verbe,
  groupe,
});
export const texteConstruction = (c: Construction): string => `${c.sujet} ${c.verbe} ${c.groupe}.`;

/** `pronom` : seulement si le COD a un déterminant défini (un COD indéfini se reprend plutôt par « en »). */
export const COD: readonly (Construction & { readonly pronom?: 'le' | 'la' | 'les' })[] = [
  { ...cx('COD', 'Le jardinier', 'soigne', 'les tomates'), pronom: 'les' },
  { ...cx('COD', 'La classe', 'prépare', 'le spectacle'), pronom: 'le' },
  { ...cx('COD', 'Mon oncle', 'répare', 'la barrière'), pronom: 'la' },
  { ...cx('COD', 'Les marins', 'déploient', 'la voile'), pronom: 'la' },
  cx('COD', 'Un enfant', 'dessine', 'un volcan'),
  cx('COD', 'La boulangère', 'vend', 'des brioches'),
  { ...cx('COD', 'Le guide', 'montre', 'les remparts'), pronom: 'les' },
  { ...cx('COD', 'Ma cousine', 'collectionne', 'les timbres'), pronom: 'les' },
];
export const COI: readonly Construction[] = [
  cx('COI', 'Ma voisine', 'parle', 'au facteur'),
  cx('COI', 'Les élèves', 'obéissent', 'au surveillant'),
  cx('COI', 'Ce chiot', 'ressemble', 'à un loup'),
  cx('COI', 'Mon oncle', 'téléphone', 'à sa sœur'),
  cx('COI', 'La fillette', 'pense', 'à ses vacances'),
  cx('COI', 'Nous', 'profitons', 'du beau temps'),
  cx('COI', 'Le voisin', 'joue', 'de la guitare'),
  cx('COI', 'Cette histoire', 'plaît', 'aux enfants'),
];
export const ATTRIBUTS: readonly Construction[] = [
  cx('attribut du sujet', 'Ce chemin', 'est', 'dangereux'),
  cx('attribut du sujet', 'Ma tante', 'devient', 'infirmière'),
  cx('attribut du sujet', 'Le ciel', 'semble', 'gris'),
  cx('attribut du sujet', 'Les enfants', 'restent', 'calmes'),
  cx('attribut du sujet', 'Ce gâteau', 'paraît', 'délicieux'),
  cx('attribut du sujet', 'Mon frère', 'est', 'un grand lecteur'),
  cx('attribut du sujet', 'La rivière', 'devient', 'boueuse'),
  cx('attribut du sujet', 'Le public', 'reste', 'silencieux'),
];

export interface Delicate {
  readonly texte: string;
  readonly fonction: 'sujet' | 'COD' | 'COI';
  readonly reponse: string;
  /** Verbe dont on cherche le sujet ou le complément. */
  readonly verbe: string;
  readonly piege: string;
}
const de = (fonction: Delicate['fonction'], t: string, reponse: string, verbe: string, piege: string): Delicate => ({
  fonction,
  texte: t,
  reponse,
  verbe,
  piege,
});
/** Sujet placé après le verbe, ou pronom complément placé avant le verbe. */
export const DELICATES: readonly Delicate[] = [
  de('sujet', 'Au fond du jardin pousse un grand chêne.', 'un grand chêne', 'pousse', 'Au fond du jardin'),
  de('sujet', 'Dans le ciel passent des oies sauvages.', 'des oies sauvages', 'passent', 'Dans le ciel'),
  de('sujet', 'Sur la table brille une petite lampe.', 'une petite lampe', 'brille', 'Sur la table'),
  de('sujet', 'Que prépare ta voisine ?', 'ta voisine', 'prépare', 'Que'),
  de('sujet', 'Ce soir, la voisine de mon oncle chante.', 'la voisine de mon oncle', 'chante', 'Ce soir'),
  de('sujet', 'Près de la gare s’élève une grande tour.', 'une grande tour', 's’élève', 'Près de la gare'),
  de('COD', 'Le facteur nous salue chaque matin.', 'nous', 'salue', 'Le facteur'),
  de('COD', 'Ce roman me passionne.', 'me', 'passionne', 'Ce roman'),
  de('COD', 'La gardienne les regarde de loin.', 'les', 'regarde', 'La gardienne'),
  de('COD', 'Le chien la suit partout.', 'la', 'suit', 'Le chien'),
  de('COD', 'Cette nouvelle nous surprend.', 'nous', 'surprend', 'Cette nouvelle'),
  de('COI', 'Mon cousin lui écrit souvent.', 'lui', 'écrit', 'Mon cousin'),
  de('COI', 'Les élèves leur répondent poliment.', 'leur', 'répondent', 'Les élèves'),
  de('COI', 'Le gardien te parle.', 'te', 'parle', 'Le gardien'),
];

// ───────────────────────── 2. Compléments circonstanciels ─────────────────────────

export type Circonstance = 'lieu' | 'temps' | 'cause' | 'manière';
export const CIRCONSTANCES: readonly Circonstance[] = ['lieu', 'temps', 'cause', 'manière'];
export type Nature = 'groupe nominal' | 'groupe prépositionnel' | 'adverbe' | 'proposition subordonnée';
export const NATURES: readonly Nature[] = [
  'groupe nominal',
  'groupe prépositionnel',
  'adverbe',
  'proposition subordonnée',
];

export interface Complement {
  readonly groupe: string;
  readonly type: Circonstance;
  readonly nature: Nature;
}
export interface Circonstanciee {
  readonly texte: string;
  readonly complements: readonly [Complement, Complement];
}
const GN: Nature = 'groupe nominal';
const GP: Nature = 'groupe prépositionnel';
const ADV: Nature = 'adverbe';
const SUB: Nature = 'proposition subordonnée';
const cc = (type: Circonstance, nature: Nature, groupe: string): Complement => ({ type, nature, groupe });
const ci = (t: string, a: Complement, b: Complement): Circonstanciee => ({ texte: t, complements: [a, b] });

export const CIRCONSTANCIEES: readonly Circonstanciee[] = [
  ci(
    'Le matin, la boulangère travaille dans son fournil.',
    cc('temps', GN, 'Le matin'),
    cc('lieu', GP, 'dans son fournil'),
  ),
  ci(
    'Les élèves lisent calmement à la bibliothèque.',
    cc('manière', ADV, 'calmement'),
    cc('lieu', GP, 'à la bibliothèque'),
  ),
  ci(
    'À cause de la pluie, le match commence demain.',
    cc('cause', GP, 'À cause de la pluie'),
    cc('temps', ADV, 'demain'),
  ),
  ci(
    'Le guide parle avec patience devant le château.',
    cc('manière', GP, 'avec patience'),
    cc('lieu', GP, 'devant le château'),
  ),
  ci(
    'Mon frère lit dans sa chambre parce qu’il pleut.',
    cc('lieu', GP, 'dans sa chambre'),
    cc('cause', SUB, 'parce qu’il pleut'),
  ),
  ci(
    'Quand la nuit tombe, les chauves-souris chassent près du lac.',
    cc('temps', SUB, 'Quand la nuit tombe'),
    cc('lieu', GP, 'près du lac'),
  ),
  ci(
    'Chaque soir, la gardienne ferme soigneusement la grille.',
    cc('temps', GN, 'Chaque soir'),
    cc('manière', ADV, 'soigneusement'),
  ),
  ci(
    'Les campeurs mangent sans bruit sous la tente.',
    cc('manière', GP, 'sans bruit'),
    cc('lieu', GP, 'sous la tente'),
  ),
  ci(
    'Le public applaudit chaleureusement après le spectacle.',
    cc('manière', ADV, 'chaleureusement'),
    cc('temps', GP, 'après le spectacle'),
  ),
  ci(
    'Les pêcheurs réparent leurs filets au port à cause de la tempête.',
    cc('lieu', GP, 'au port'),
    cc('cause', GP, 'à cause de la tempête'),
  ),
  ci(
    'Depuis hier, la rivière gronde parce que la neige fond.',
    cc('temps', GP, 'Depuis hier'),
    cc('cause', SUB, 'parce que la neige fond'),
  ),
  ci(
    'Par prudence, les ouvriers travaillent lentement.',
    cc('cause', GP, 'Par prudence'),
    cc('manière', ADV, 'lentement'),
  ),
];

// ───────────────────────── 3. Le groupe nominal ─────────────────────────

export interface GroupeNominal {
  readonly det: string;
  readonly nom: string;
  readonly adjectif: string;
  /** L'adjectif précède le nom. */
  readonly avant: boolean;
  /** Groupe prépositionnel complément du nom. */
  readonly complement: string;
  /** Nom placé dans le complément du nom. */
  readonly autre: string;
}
/** `base` : « déterminant nom » ; le nom du complément est son dernier mot. */
const gn = (base: string, adjectif: string, avant: boolean, complement: string): GroupeNominal => {
  const [det = '', nom = ''] = base.split(' ');
  return { det, nom, adjectif, avant, complement, autre: complement.split(' ').at(-1) ?? '' };
};
export const minimal = (g: GroupeNominal): string => `${g.det} ${g.nom}`;
export const etendu = (g: GroupeNominal): string =>
  `${g.det} ${g.avant ? `${g.adjectif} ${g.nom}` : `${g.nom} ${g.adjectif}`} ${g.complement}`;

export const GROUPES: readonly GroupeNominal[] = [
  gn('le chien', 'vieux', true, 'du voisin'),
  gn('la lampe', 'petite', true, 'de ma tante'),
  gn('un jardin', 'immense', false, 'de notre école'),
  gn('une barque', 'rouge', false, 'du pêcheur'),
  gn('le roman', 'long', true, 'de ma sœur'),
  gn('la tour', 'haute', true, 'du château'),
  gn('un sac', 'lourd', true, 'de randonnée'),
  gn('les volets', 'bleus', false, 'de la maison'),
  gn('des fleurs', 'jaunes', false, 'du verger'),
  gn('la route', 'étroite', false, 'de la montagne'),
  gn('mon cahier', 'gros', true, 'de sciences'),
  gn('le manteau', 'rouge', false, 'de mon frère'),
];

export interface Insere {
  readonly texte: string;
  readonly groupe: GroupeNominal;
  readonly fonction: 'sujet' | 'COD';
}
const groupeDe = (nom: string): GroupeNominal => {
  const g = GROUPES.find((x) => x.nom === nom);
  if (!g) throw new Error(`groupe inconnu : ${nom}`);
  return g;
};
const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const enSujet = (nom: string, fin: string): Insere => ({
  groupe: groupeDe(nom),
  fonction: 'sujet',
  texte: `${maj(etendu(groupeDe(nom)))} ${fin}.`,
});
const enCod = (debut: string, nom: string): Insere => ({
  groupe: groupeDe(nom),
  fonction: 'COD',
  texte: `${debut} ${etendu(groupeDe(nom))}.`,
});
export const INSERES: readonly Insere[] = [
  enSujet('chien', 'garde la cour'),
  enSujet('lampe', 'éclaire le bureau'),
  enSujet('tour', 'domine la vallée'),
  enSujet('volets', 'claquent'),
  enSujet('route', 'monte en lacets'),
  enSujet('manteau', 'sèche près du poêle'),
  enCod('Nous admirons', 'jardin'),
  enCod('Le marin repeint', 'barque'),
  enCod('Mon cousin emprunte', 'roman'),
  enCod('Le randonneur porte', 'sac'),
  enSujet('fleurs', 'parfument la pièce'),
  enCod('Je range', 'cahier'),
];

// ───────────────────────── 4. Prépositions, adverbes, mots subordonnants ─────────────────────────

export type ClasseMot = 'préposition' | 'adverbe' | 'conjonction de subordination' | 'conjonction de coordination';
export const CLASSES_MOTS: readonly ClasseMot[] = [
  'préposition',
  'adverbe',
  'conjonction de subordination',
  'conjonction de coordination',
];

/** Phrase qui contient exactement une préposition, un adverbe et une conjonction de subordination. */
export interface Liaisons {
  readonly texte: string;
  readonly preposition: string;
  readonly adverbe: string;
  readonly subordonnant: string;
}
const li = (t: string, preposition: string, adverbe: string, subordonnant: string): Liaisons => ({
  texte: t,
  preposition,
  adverbe,
  subordonnant,
});
export const LIAISONS: readonly Liaisons[] = [
  li('Le chat dort souvent sous la table quand la maison est calme.', 'sous', 'souvent', 'quand'),
  li('Nous lisons tranquillement dans la cour parce que le soleil brille.', 'dans', 'tranquillement', 'parce que'),
  li('Mon oncle arrive toujours avec un gâteau lorsque nous fêtons un anniversaire.', 'avec', 'toujours', 'lorsque'),
  li('La classe chante joyeusement devant le public puisque le concert commence.', 'devant', 'joyeusement', 'puisque'),
  li('Les élèves travaillent sérieusement sans bruit quand le maître corrige.', 'sans', 'sérieusement', 'quand'),
  li('Le jardinier rentre vite chez lui parce que la pluie tombe.', 'chez', 'vite', 'parce que'),
  li(
    'Je range soigneusement mes crayons dans la trousse lorsque la sonnerie retentit.',
    'dans',
    'soigneusement',
    'lorsque',
  ),
  li('La voisine parle doucement à son chien pendant que le bébé dort.', 'à', 'doucement', 'pendant que'),
  li('Tu marches lentement vers la gare si la route est glissante.', 'vers', 'lentement', 'si'),
  li(
    'Le public applaudit longuement les artistes après le spectacle, parce que la pièce était drôle.',
    'après',
    'longuement',
    'parce que',
  ),
  li('Mes cousins jouent bruyamment derrière la maison quand le repas se prépare.', 'derrière', 'bruyamment', 'quand'),
  li('Nous partons tôt vers la montagne si le ciel reste clair.', 'vers', 'tôt', 'si'),
];

export interface MotCoordonnant {
  readonly texte: string;
  readonly mot: string;
}
export const COORDONNANTS: readonly MotCoordonnant[] = [
  { texte: 'La lune brille, mais la rue reste sombre.', mot: 'mais' },
  { texte: 'Le vent souffle et la pluie tombe.', mot: 'et' },
  { texte: 'Je prends un pull, car le froid pique.', mot: 'car' },
  { texte: 'Tu ranges ta chambre ou tu laves la vaisselle.', mot: 'ou' },
];

// ───────────────────────── 5. Déterminant ou pronom ─────────────────────────

export type DetPro = 'déterminant' | 'pronom' | 'préposition';
export interface Emploi {
  readonly texte: string;
  readonly mot: string;
  /** Mot qui suit : désigne l'occurrence visée. */
  readonly suivant: string;
  readonly classe: DetPro;
}
const em = (classe: DetPro, t: string, mot: string, suivant: string): Emploi => ({ classe, texte: t, mot, suivant });
export const EMPLOIS_MOTS: readonly Emploi[] = [
  em('déterminant', 'Les voisins arrosent leurs fleurs.', 'leurs', 'fleurs'),
  em('déterminant', 'La classe visite le musée.', 'le', 'musée'),
  em('déterminant', 'Ce volcan gronde.', 'Ce', 'volcan'),
  em('déterminant', 'Plusieurs élèves chantent.', 'Plusieurs', 'élèves'),
  em('pronom', 'Le facteur les salue.', 'les', 'salue'),
  em('pronom', 'Ma tante leur écrit.', 'leur', 'écrit'),
  em('pronom', 'Le gardien la ferme.', 'la', 'ferme'),
  em('pronom', 'Plusieurs sont partis.', 'Plusieurs', 'sont'),
  em('préposition', 'Le chat dort sur le toit.', 'sur', 'le'),
  em('préposition', 'Nous parlons de musique.', 'de', 'musique'),
  em('préposition', 'Cette lettre est pour toi.', 'pour', 'toi'),
  em('préposition', 'Le sentier passe sous le pont.', 'sous', 'le'),
];

export interface Double {
  readonly mot: 'le' | 'les' | 'leur' | 'la';
  readonly determinant: readonly string[];
  readonly pronom: readonly string[];
}
export const DOUBLES: readonly Double[] = [
  {
    mot: 'le',
    determinant: ['Le soleil brille.', 'Nous visitons le musée.', 'Le bateau quitte le port.'],
    pronom: ['Mon frère le répare.', 'La voisine le salue.'],
  },
  {
    mot: 'les',
    determinant: ['Les enfants jouent.', 'Je range les livres.', 'Nous aimons les histoires.'],
    pronom: ['Le facteur les distribue.', 'La maîtresse les félicite.'],
  },
  {
    mot: 'leur',
    determinant: ['Les voisins vendent leur voiture.', 'Les élèves rangent leur salle.', 'Ils aiment leur chien.'],
    pronom: ['Ma tante leur écrit.', 'Le guide leur explique la visite.'],
  },
  {
    mot: 'la',
    determinant: ['La porte grince.', 'Nous voyons la mer.', 'La nuit tombe.'],
    pronom: ['Le chien la suit.', 'Mon oncle la répare.'],
  },
];

export interface Paire {
  readonly texte: string;
  readonly premier: readonly [string, string, 'déterminant' | 'pronom'];
  readonly second: readonly [string, string, 'déterminant' | 'pronom'];
}
const pa = (t: string, premier: Paire['premier'], second: Paire['second']): Paire => ({ texte: t, premier, second });
export const PAIRES: readonly Paire[] = [
  pa('La voisine arrose les fleurs et les admire.', ['les', 'fleurs', 'déterminant'], ['les', 'admire', 'pronom']),
  pa('Le facteur le salue.', ['Le', 'facteur', 'déterminant'], ['le', 'salue', 'pronom']),
  pa('Leur chien leur obéit.', ['Leur', 'chien', 'déterminant'], ['leur', 'obéit', 'pronom']),
  pa(
    'Certains élèves lisent, certains écrivent.',
    ['Certains', 'élèves', 'déterminant'],
    ['certains', 'écrivent', 'pronom'],
  ),
  pa(
    'Plusieurs amis viennent, plusieurs restent.',
    ['Plusieurs', 'amis', 'déterminant'],
    ['plusieurs', 'restent', 'pronom'],
  ),
  pa('La gardienne la ferme.', ['La', 'gardienne', 'déterminant'], ['la', 'ferme', 'pronom']),
  pa('Mon frère prend les clés et les range.', ['les', 'clés', 'déterminant'], ['les', 'range', 'pronom']),
  pa('Chacun salue chaque joueur.', ['Chacun', 'salue', 'pronom'], ['chaque', 'joueur', 'déterminant']),
  pa('Nos voisins vendent la maison et la quittent.', ['la', 'maison', 'déterminant'], ['la', 'quittent', 'pronom']),
];

export interface SeulPronom {
  readonly texte: string;
  readonly pronom: string;
  /** Un déterminant de la phrase, erreur typique. */
  readonly determinant: string;
}
const sp = (t: string, pronom: string, determinant: string): SeulPronom => ({ texte: t, pronom, determinant });
export const SEULS_PRONOMS: readonly SeulPronom[] = [
  sp('Le garçon salue ses voisins et leur sourit.', 'leur', 'ses'),
  sp('Chacun prépare son sac avant la sortie.', 'chacun', 'son'),
  sp('Les randonneurs ont deux cartes, celle du guide est neuve.', 'celle', 'deux'),
  sp('La gardienne ouvre la grille, puis personne n’entre.', 'personne', 'la'),
  sp('Le professeur interroge les élèves, certains répondent.', 'certains', 'les'),
  sp('Cette robe est belle, mais ta sœur préfère celle-ci.', 'celle-ci', 'Cette'),
  sp('Mon frère cherche sa balle et la trouve.', 'la', 'sa'),
  sp('Nos voisins ont un jardin, le mien est plus petit.', 'le mien', 'un'),
  sp('Mes cousins dessinent des phares, plusieurs sont réussis.', 'plusieurs', 'des'),
  sp('Mes cousins lavent leur vélo et le sèchent.', 'le', 'leur'),
];

// ───────────────────────── 6. Les pronoms ─────────────────────────

export type Famille = 'personnel' | 'démonstratif' | 'indéfini';
export const FAMILLES: readonly Famille[] = ['personnel', 'démonstratif', 'indéfini'];

export interface Pronom {
  readonly texte: string;
  readonly pronom: string;
  readonly famille: Famille;
}
const pr = (famille: Famille, t: string, pronom: string): Pronom => ({ famille, texte: t, pronom });
export const PRONOMS: readonly Pronom[] = [
  pr('personnel', 'Nous partons tôt.', 'Nous'),
  pr('personnel', 'Elle lit un roman.', 'Elle'),
  pr('personnel', 'Ils jouent au ballon.', 'Ils'),
  pr('personnel', 'Le maître nous félicite.', 'nous'),
  pr('personnel', 'La voisine lui parle.', 'lui'),
  pr('personnel', 'Mon oncle vous attend.', 'vous'),
  pr('personnel', 'Je mets la table.', 'Je'),
  pr('personnel', 'Le facteur te salue.', 'te'),
  pr('démonstratif', 'Le gardien préfère celui-ci.', 'celui-ci'),
  pr('démonstratif', 'Cela paraît étrange.', 'Cela'),
  pr('démonstratif', 'Prends celle de droite.', 'celle'),
  pr('démonstratif', 'Ceux du fond écoutent mal.', 'Ceux'),
  pr('démonstratif', 'Ceci mérite une explication.', 'Ceci'),
  pr('démonstratif', 'Celles-là sont mûres.', 'Celles-là'),
  pr('indéfini', 'Chacun range sa chaise.', 'Chacun'),
  pr('indéfini', 'Personne ne répond.', 'Personne'),
  pr('indéfini', 'Plusieurs sont partis.', 'Plusieurs'),
  pr('indéfini', 'Certains préfèrent la mer.', 'Certains'),
  pr('indéfini', 'Rien n’a changé.', 'Rien'),
  pr('indéfini', 'Tout est prêt.', 'Tout'),
  pr('indéfini', 'Quelques-uns arrivent.', 'Quelques-uns'),
  pr('indéfini', 'Quelqu’un frappe à la porte.', 'Quelqu’un'),
];
/** Déterminants proches des pronoms : erreurs typiques. */
export const DETERMINANTS_PROCHES: readonly string[] = ['cet', 'chaque', 'mon', 'quelques', 'cette'];

export interface DeuxPronoms {
  readonly texte: string;
  readonly pronoms: Partial<Readonly<Record<Famille, string>>>;
}
const dp = (t: string, pronoms: DeuxPronoms['pronoms']): DeuxPronoms => ({ texte: t, pronoms });
export const DEUX_PRONOMS: readonly DeuxPronoms[] = [
  dp('Je préfère celui-ci.', { personnel: 'Je', démonstratif: 'celui-ci' }),
  dp('Chacun me regarde.', { indéfini: 'Chacun', personnel: 'me' }),
  dp('Elle ne voit rien.', { personnel: 'Elle', indéfini: 'rien' }),
  dp('Certains préfèrent celle de gauche.', { indéfini: 'Certains', démonstratif: 'celle' }),
  dp('Nous aimons cela.', { personnel: 'Nous', démonstratif: 'cela' }),
  dp('Personne ne veut ceux-là.', { indéfini: 'Personne', démonstratif: 'ceux-là' }),
  dp('Tu connais quelqu’un.', { personnel: 'Tu', indéfini: 'quelqu’un' }),
  dp('Plusieurs lui écrivent.', { indéfini: 'Plusieurs', personnel: 'lui' }),
  dp('Celui-ci nous plaît.', { démonstratif: 'Celui-ci', personnel: 'nous' }),
  dp('Ceci intéresse tout le monde, mais chacun hésite.', { démonstratif: 'Ceci', indéfini: 'chacun' }),
];

export interface Reprise {
  readonly texte: string;
  /** Groupe que le pronom évite de répéter. */
  readonly remplace: string;
  readonly pronom: string;
  readonly famille: 'personnel' | 'démonstratif';
  /** Formes du mauvais genre ou du mauvais nombre. */
  readonly faux: readonly [string, string];
}
const rp = (
  famille: Reprise['famille'],
  t: string,
  remplace: string,
  pronom: string,
  faux: Reprise['faux'],
): Reprise => ({ famille, texte: t, remplace, pronom, faux });
export const REPRISES_PRONOMS: readonly Reprise[] = [
  rp('démonstratif', 'La veste de mon frère est bleue, mais … de ma sœur est rouge.', 'la veste', 'celle', [
    'celui',
    'celles',
  ]),
  rp('démonstratif', 'Le vélo neuf est dehors, … du garage est cassé.', 'le vélo', 'celui', ['celle', 'ceux']),
  rp('démonstratif', 'Les photos de classe sont nettes, mais … du voyage sont floues.', 'les photos', 'celles', [
    'ceux',
    'celle',
  ]),
  rp('démonstratif', 'Les voisins du haut partent, … du bas restent.', 'les voisins', 'ceux', ['celles', 'celui']),
  rp('démonstratif', 'Ma montre retarde, mais … de mon père est à l’heure.', 'la montre', 'celle', ['celui', 'celles']),
  rp('démonstratif', 'Mes crayons sont usés, … de ma voisine sont neufs.', 'les crayons', 'ceux', ['celles', 'celui']),
  rp('personnel', 'Ma sœur lit un roman : … adore les enquêtes.', 'ma sœur', 'elle', ['il', 'elles']),
  rp('personnel', 'Mes cousins arrivent : … ont de gros sacs.', 'mes cousins', 'ils', ['il', 'elles']),
  rp('personnel', 'Les joueuses sont en forme : … gagnent souvent.', 'les joueuses', 'elles', ['ils', 'elle']),
  rp('personnel', 'Mon oncle jardine : … cultive des courges.', 'mon oncle', 'il', ['elle', 'ils']),
];

export interface Antecedent {
  readonly texte: string;
  readonly pronom: string;
  readonly famille: Famille;
  /** Groupe nominal repris par le pronom. */
  readonly antecedent: string;
}
const ante = (famille: Famille, t: string, pronom: string, antecedent: string): Antecedent => ({
  famille,
  texte: t,
  pronom,
  antecedent,
});
export const ANTECEDENTS: readonly Antecedent[] = [
  ante('personnel', 'Le facteur arrive. Il sonne deux fois.', 'Il', 'Le facteur'),
  ante('personnel', 'Mes cousines partent. Elles prennent le train.', 'Elles', 'Mes cousines'),
  ante('personnel', 'La lampe est cassée. Mon père la répare.', 'la', 'La lampe'),
  ante('personnel', 'Le chien dort. Nous le laissons tranquille.', 'le', 'Le chien'),
  ante('démonstratif', 'Les vélos sont rangés. Ceux du fond sont neufs.', 'Ceux', 'Les vélos'),
  ante('démonstratif', 'La robe est bleue. Celle de ma tante est verte.', 'Celle', 'La robe'),
  ante('indéfini', 'Des élèves attendent. Certains lisent un album.', 'Certains', 'Des élèves'),
  ante('indéfini', 'Les invités arrivent. Chacun apporte un plat.', 'Chacun', 'Les invités'),
  ante('indéfini', 'Trois portes sont fermées. Aucune ne bouge.', 'Aucune', 'Trois portes'),
];
