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
  gram(
    'coi-pronom',
    'Dans le cas où le COI est un pronom, la préposition n’apparaît pas toujours : Il lui parle, le pronom lui est bien un COI puisque le verbe se construit avec une préposition (parler à quelqu’un).',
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
  /** Pronom qui peut remplacer le sujet. */
  readonly il: string;
  /** COI : la question posée après le verbe et la préposition repérée. */
  readonly question?: string;
  readonly preposition?: string;
}
const cx = (fonction: Construction['fonction'], sujet: string, il: string, verbe: string, groupe: string) => ({
  fonction,
  sujet,
  il,
  verbe,
  groupe,
});
const ind = (c: ReturnType<typeof cx>, question: string, preposition: string): Construction => ({
  ...c,
  question,
  preposition,
});
export const texteConstruction = (c: Construction): string => `${c.sujet} ${c.verbe} ${c.groupe}.`;

/** `pronom` : seulement si le COD a un déterminant défini (un COD indéfini se reprend plutôt par « en »). */
export const COD: readonly (Construction & { readonly pronom?: 'le' | 'la' | 'les' })[] = [
  { ...cx('COD', 'Le jardinier', 'Il', 'soigne', 'les tomates'), pronom: 'les' },
  { ...cx('COD', 'La classe', 'Elle', 'prépare', 'le spectacle'), pronom: 'le' },
  { ...cx('COD', 'Mon oncle', 'Il', 'répare', 'la barrière'), pronom: 'la' },
  { ...cx('COD', 'Les marins', 'Ils', 'déploient', 'la voile'), pronom: 'la' },
  cx('COD', 'Un enfant', 'Il', 'dessine', 'un volcan'),
  cx('COD', 'La boulangère', 'Elle', 'vend', 'des brioches'),
  { ...cx('COD', 'Le guide', 'Il', 'montre', 'les remparts'), pronom: 'les' },
  { ...cx('COD', 'Ma cousine', 'Elle', 'collectionne', 'les timbres'), pronom: 'les' },
];
export const COI: readonly Construction[] = [
  ind(cx('COI', 'Ma voisine', 'Elle', 'parle', 'au facteur'), 'à qui', 'au'),
  ind(cx('COI', 'Les élèves', 'Ils', 'obéissent', 'au surveillant'), 'à qui', 'au'),
  ind(cx('COI', 'Ce chiot', 'Il', 'ressemble', 'à un loup'), 'à quoi', 'à'),
  ind(cx('COI', 'Mon oncle', 'Il', 'téléphone', 'à sa sœur'), 'à qui', 'à'),
  ind(cx('COI', 'La fillette', 'Elle', 'pense', 'à ses vacances'), 'à quoi', 'à'),
  ind(cx('COI', 'Nous', 'Nous', 'profitons', 'du beau temps'), 'de quoi', 'du'),
  ind(cx('COI', 'Le voisin', 'Il', 'joue', 'de la guitare'), 'de quoi', 'de'),
  ind(cx('COI', 'Cette histoire', 'Elle', 'plaît', 'aux enfants'), 'à qui', 'aux'),
];
export const ATTRIBUTS: readonly Construction[] = [
  cx('attribut du sujet', 'Ce chemin', 'Il', 'est', 'dangereux'),
  cx('attribut du sujet', 'Ma tante', 'Elle', 'devient', 'infirmière'),
  cx('attribut du sujet', 'Le ciel', 'Il', 'semble', 'gris'),
  cx('attribut du sujet', 'Les enfants', 'Ils', 'restent', 'calmes'),
  cx('attribut du sujet', 'Ce gâteau', 'Il', 'paraît', 'délicieux'),
  cx('attribut du sujet', 'Mon frère', 'Il', 'est', 'un grand lecteur'),
  cx('attribut du sujet', 'La rivière', 'Elle', 'devient', 'boueuse'),
  cx('attribut du sujet', 'Le public', 'Il', 'reste', 'silencieux'),
];

export interface Delicate {
  readonly texte: string;
  readonly fonction: 'sujet' | 'COD' | 'COI';
  readonly reponse: string;
  /** Verbe dont on cherche le sujet ou le complément. */
  readonly verbe: string;
  readonly piege: string;
  /** Raison courte, pour un texte à plusieurs lignes. */
  readonly raison: string;
  /** La manipulation, montrée sur les mots de la phrase. */
  readonly etapes: readonly [string, string];
}
const de = (
  [fonction, t, reponse, verbe, piege]: readonly [Delicate['fonction'], string, string, string, string],
  raison: string,
  ...etapes: Delicate['etapes']
): Delicate => ({ fonction, texte: t, reponse, verbe, piege, raison, etapes });
/** Sujet placé après le verbe, ou pronom complément placé avant le verbe. */
export const DELICATES: readonly Delicate[] = [
  de(
    ['sujet', 'Au fond du jardin pousse un grand chêne.', 'un grand chêne', 'pousse', 'Au fond du jardin'],
    '« un grand chêne » commande l’accord de « pousse »',
    'Pose « qu’est-ce qui pousse » : « un grand chêne » répond, même après le verbe.',
    'Encadre ce groupe : « C’est un grand chêne qui pousse ».',
  ),
  de(
    ['sujet', 'Dans le ciel passent des oies sauvages.', 'des oies sauvages', 'passent', 'Dans le ciel'],
    '« des oies sauvages » commande l’accord de « passent »',
    'Pose « qu’est-ce qui passe » : « des oies sauvages » répond, même après le verbe.',
    'Encadre ce groupe : « Ce sont des oies sauvages qui passent ».',
  ),
  de(
    ['sujet', 'Sur la table brille une petite lampe.', 'une petite lampe', 'brille', 'Sur la table'],
    '« une petite lampe » commande l’accord de « brille »',
    'Pose « qu’est-ce qui brille » : « une petite lampe » répond, même après le verbe.',
    'Encadre ce groupe : « C’est une petite lampe qui brille ».',
  ),
  de(
    ['sujet', 'Que prépare ta voisine ?', 'ta voisine', 'prépare', 'Que'],
    '« elle » peut remplacer « ta voisine », sujet de « prépare »',
    'Remplace « ta voisine » par « elle » : « Que prépare-t-elle ».',
    'Encadre ce groupe : « C’est ta voisine qui prépare ».',
  ),
  de(
    ['sujet', 'Près de la gare s’élève une grande tour.', 'une grande tour', 's’élève', 'Près de la gare'],
    '« une grande tour » commande l’accord de « s’élève »',
    'Pose « qu’est-ce qui s’élève » : « une grande tour » répond, même après le verbe.',
    'Encadre ce groupe : « C’est une grande tour qui s’élève ».',
  ),
  de(
    ['sujet', 'Ce soir, la voisine de mon oncle chante.', 'la voisine de mon oncle', 'chante', 'Ce soir'],
    '« elle » peut remplacer tout le groupe devant « chante »',
    'Encadre : « C’est la voisine de mon oncle qui chante ».',
    'Remplace tout ce groupe par « elle » : « Ce soir, elle chante ».',
  ),
  de(
    ['COD', 'Le facteur nous salue chaque matin.', 'nous', 'salue', 'Le facteur'],
    '« nous » complète « salue » sans préposition',
    'Pose « le facteur salue qui » : « nous » répond.',
    'Remarque : « nous » est devant le verbe, sans préposition.',
  ),
  de(
    ['COD', 'Ce roman me passionne.', 'me', 'passionne', 'Ce roman'],
    '« me » complète « passionne » sans préposition',
    'Pose « ce roman passionne qui » : « me », c’est-à-dire moi.',
    'Remarque : « me » est devant le verbe, sans préposition.',
  ),
  de(
    ['COD', 'La gardienne les regarde de loin.', 'les', 'regarde', 'La gardienne'],
    '« les » complète « regarde » sans préposition',
    'Pose « la gardienne regarde qui » : « les » répond.',
    'Remplace « les » par un groupe : « elle regarde les enfants », sans préposition.',
  ),
  de(
    ['COD', 'Le chien la suit partout.', 'la', 'suit', 'Le chien'],
    '« la » complète « suit » sans préposition',
    'Pose « le chien suit qui » : « la » répond.',
    'Remplace « la » par un groupe : « il suit la fillette », sans préposition.',
  ),
  de(
    ['COD', 'Cette nouvelle nous surprend.', 'nous', 'surprend', 'Cette nouvelle'],
    '« nous » complète « surprend » sans préposition',
    'Pose « cette nouvelle surprend qui » : « nous » répond.',
    'Remarque : « nous » est devant le verbe, sans préposition.',
  ),
  de(
    ['COI', 'Mon cousin lui écrit souvent.', 'lui', 'écrit', 'Mon cousin'],
    '« lui » veut dire « à quelqu’un »',
    'Remplace « lui » par « à quelqu’un » : « Mon cousin écrit à son ami ».',
    'Remarque : la préposition « à » est cachée dans « lui ».',
  ),
  de(
    ['COI', 'Les élèves leur répondent poliment.', 'leur', 'répondent', 'Les élèves'],
    '« leur » veut dire « à des personnes »',
    'Remplace « leur » : « Les élèves répondent à leurs maîtres ».',
    'Remarque : la préposition « à » est cachée dans « leur ».',
  ),
  de(
    ['COI', 'Le gardien te parle.', 'te', 'parle', 'Le gardien'],
    '« te » veut dire « à toi »',
    'Remplace « te » par « à quelqu’un » : « Le gardien parle à quelqu’un ».',
    'Remarque : la préposition « à » est cachée dans « te ».',
  ),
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
  /** Question qui a ce groupe pour réponse, sans point d’interrogation. */
  readonly question: string;
}
export interface Circonstanciee {
  readonly texte: string;
  readonly complements: readonly [Complement, Complement];
}
const GN: Nature = 'groupe nominal';
const GP: Nature = 'groupe prépositionnel';
const ADV: Nature = 'adverbe';
const SUB: Nature = 'proposition subordonnée';
const cc = (type: Circonstance, nature: Nature, groupe: string, question: string): Complement => ({
  type,
  nature,
  groupe,
  question,
});
const ci = (t: string, a: Complement, b: Complement): Circonstanciee => ({ texte: t, complements: [a, b] });

export const CIRCONSTANCIEES: readonly Circonstanciee[] = [
  ci(
    'Le matin, la boulangère travaille dans son fournil.',
    cc('temps', GN, 'Le matin', 'Quand la boulangère travaille-t-elle'),
    cc('lieu', GP, 'dans son fournil', 'Où la boulangère travaille-t-elle'),
  ),
  ci(
    'Les élèves lisent calmement à la bibliothèque.',
    cc('manière', ADV, 'calmement', 'Comment les élèves lisent-ils'),
    cc('lieu', GP, 'à la bibliothèque', 'Où les élèves lisent-ils'),
  ),
  ci(
    'À cause de la pluie, le match commence demain.',
    cc('cause', GP, 'À cause de la pluie', 'Pourquoi le match commence-t-il demain'),
    cc('temps', ADV, 'demain', 'Quand le match commence-t-il'),
  ),
  ci(
    'Le guide parle avec patience devant le château.',
    cc('manière', GP, 'avec patience', 'Comment le guide parle-t-il'),
    cc('lieu', GP, 'devant le château', 'Où le guide parle-t-il'),
  ),
  ci(
    'Mon frère lit dans sa chambre parce qu’il pleut.',
    cc('lieu', GP, 'dans sa chambre', 'Où mon frère lit-il'),
    cc('cause', SUB, 'parce qu’il pleut', 'Pourquoi lit-il dans sa chambre'),
  ),
  ci(
    'Quand la nuit tombe, les chauves-souris chassent près du lac.',
    cc('temps', SUB, 'Quand la nuit tombe', 'Quand les chauves-souris chassent-elles'),
    cc('lieu', GP, 'près du lac', 'Où les chauves-souris chassent-elles'),
  ),
  ci(
    'Chaque soir, la gardienne ferme soigneusement la grille.',
    cc('temps', GN, 'Chaque soir', 'Quand la gardienne ferme-t-elle la grille'),
    cc('manière', ADV, 'soigneusement', 'Comment ferme-t-elle la grille'),
  ),
  ci(
    'Les campeurs mangent sans bruit sous la tente.',
    cc('manière', GP, 'sans bruit', 'Comment les campeurs mangent-ils'),
    cc('lieu', GP, 'sous la tente', 'Où les campeurs mangent-ils'),
  ),
  ci(
    'Le public applaudit chaleureusement après le spectacle.',
    cc('manière', ADV, 'chaleureusement', 'Comment le public applaudit-il'),
    cc('temps', GP, 'après le spectacle', 'Quand le public applaudit-il'),
  ),
  ci(
    'Les pêcheurs réparent leurs filets au port à cause de la tempête.',
    cc('lieu', GP, 'au port', 'Où les pêcheurs réparent-ils leurs filets'),
    cc('cause', GP, 'à cause de la tempête', 'Pourquoi les pêcheurs réparent-ils leurs filets'),
  ),
  ci(
    'Depuis hier, la rivière gronde parce que la neige fond.',
    cc('temps', GP, 'Depuis hier', 'Depuis quand la rivière gronde-t-elle'),
    cc('cause', SUB, 'parce que la neige fond', 'Pourquoi la rivière gronde-t-elle'),
  ),
  ci(
    'Par prudence, les ouvriers travaillent lentement.',
    cc('cause', GP, 'Par prudence', 'Pourquoi les ouvriers travaillent-ils lentement'),
    cc('manière', ADV, 'lentement', 'Comment les ouvriers travaillent-ils'),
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
  readonly verbe: string;
  /** Pronom qui peut remplacer le groupe sujet. */
  readonly il?: string;
}
const groupeDe = (nom: string): GroupeNominal => {
  const g = GROUPES.find((x) => x.nom === nom);
  if (!g) throw new Error(`groupe inconnu : ${nom}`);
  return g;
};
const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const enSujet = (nom: string, il: string, fin: string): Insere => ({
  groupe: groupeDe(nom),
  fonction: 'sujet',
  verbe: fin.split(' ')[0] ?? fin,
  il,
  texte: `${maj(etendu(groupeDe(nom)))} ${fin}.`,
});
const enCod = (debut: string, nom: string): Insere => ({
  groupe: groupeDe(nom),
  fonction: 'COD',
  verbe: debut.split(' ').at(-1) ?? debut,
  texte: `${debut} ${etendu(groupeDe(nom))}.`,
});
export const INSERES: readonly Insere[] = [
  enSujet('chien', 'il', 'garde la cour'),
  enSujet('lampe', 'elle', 'éclaire le bureau'),
  enSujet('tour', 'elle', 'domine la vallée'),
  enSujet('volets', 'ils', 'claquent'),
  enSujet('route', 'elle', 'monte en lacets'),
  enSujet('manteau', 'il', 'sèche près du poêle'),
  enCod('Nous admirons', 'jardin'),
  enCod('Le marin repeint', 'barque'),
  enCod('Mon cousin emprunte', 'roman'),
  enCod('Le randonneur porte', 'sac'),
  enSujet('fleurs', 'elles', 'parfument la pièce'),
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
  /** Groupe introduit par la préposition. */
  readonly groupe: string;
  /** Verbe précisé par l’adverbe. */
  readonly verbe: string;
  /** Proposition ouverte par la conjonction, sans elle. */
  readonly subordonnee: string;
}
const li = (
  t: string,
  [preposition, adverbe, subordonnant]: readonly [string, string, string],
  [groupe, verbe, subordonnee]: readonly [string, string, string],
): Liaisons => ({ texte: t, preposition, adverbe, subordonnant, groupe, verbe, subordonnee });
export const LIAISONS: readonly Liaisons[] = [
  li(
    'Le chat dort souvent sous la table quand la maison est calme.',
    ['sous', 'souvent', 'quand'],
    ['sous la table', 'dort', 'la maison est calme'],
  ),
  li(
    'Nous lisons tranquillement dans la cour parce que le soleil brille.',
    ['dans', 'tranquillement', 'parce que'],
    ['dans la cour', 'lisons', 'le soleil brille'],
  ),
  li(
    'Mon oncle arrive toujours avec un gâteau lorsque nous fêtons un anniversaire.',
    ['avec', 'toujours', 'lorsque'],
    ['avec un gâteau', 'arrive', 'nous fêtons un anniversaire'],
  ),
  li(
    'La classe chante joyeusement devant le public puisque le concert commence.',
    ['devant', 'joyeusement', 'puisque'],
    ['devant le public', 'chante', 'le concert commence'],
  ),
  li(
    'Les élèves travaillent sérieusement sans bruit quand le maître corrige.',
    ['sans', 'sérieusement', 'quand'],
    ['sans bruit', 'travaillent', 'le maître corrige'],
  ),
  li(
    'Le jardinier rentre vite chez lui parce que la pluie tombe.',
    ['chez', 'vite', 'parce que'],
    ['chez lui', 'rentre', 'la pluie tombe'],
  ),
  li(
    'Je range soigneusement mes crayons dans la trousse lorsque la sonnerie retentit.',
    ['dans', 'soigneusement', 'lorsque'],
    ['dans la trousse', 'range', 'la sonnerie retentit'],
  ),
  li(
    'La voisine parle doucement à son chien pendant que le bébé dort.',
    ['à', 'doucement', 'pendant que'],
    ['à son chien', 'parle', 'le bébé dort'],
  ),
  li(
    'Tu marches lentement vers la gare si la route est glissante.',
    ['vers', 'lentement', 'si'],
    ['vers la gare', 'marches', 'la route est glissante'],
  ),
  li(
    'Le public applaudit longuement les artistes après le spectacle, parce que la pièce était drôle.',
    ['après', 'longuement', 'parce que'],
    ['après le spectacle', 'applaudit', 'la pièce était drôle'],
  ),
  li(
    'Mes cousins jouent bruyamment derrière la maison quand le repas se prépare.',
    ['derrière', 'bruyamment', 'quand'],
    ['derrière la maison', 'jouent', 'le repas se prépare'],
  ),
  li(
    'Nous partons tôt vers la montagne si le ciel reste clair.',
    ['vers', 'tôt', 'si'],
    ['vers la montagne', 'partons', 'le ciel reste clair'],
  ),
];

export interface MotCoordonnant {
  readonly texte: string;
  readonly mot: string;
  readonly preuve: string;
}
export const COORDONNANTS: readonly MotCoordonnant[] = [
  { texte: 'La lune brille, mais la rue reste sombre.', mot: 'mais', preuve: '« mais » relie deux propositions' },
  { texte: 'Le vent souffle et la pluie tombe.', mot: 'et', preuve: '« et » relie deux propositions' },
  { texte: 'Je prends un pull, car le froid pique.', mot: 'car', preuve: '« car » relie deux propositions' },
  { texte: 'Tu ranges ta chambre ou tu laves la vaisselle.', mot: 'ou', preuve: '« ou » relie deux propositions' },
];

// ───────────────────────── 5. Déterminant ou pronom ─────────────────────────

export type DetPro = 'déterminant' | 'pronom' | 'préposition';
export interface Emploi {
  readonly texte: string;
  readonly mot: string;
  /** Mot qui suit : désigne l'occurrence visée. */
  readonly suivant: string;
  readonly classe: DetPro;
  readonly preuve: string;
}
const em = (classe: DetPro, t: string, mot: string, suivant: string, preuve: string): Emploi => ({
  classe,
  texte: t,
  mot,
  suivant,
  preuve,
});
export const EMPLOIS_MOTS: readonly Emploi[] = [
  em(
    'déterminant',
    'Les voisins arrosent leurs fleurs.',
    'leurs',
    'fleurs',
    '« fleurs » est un nom, que « leurs » annonce',
  ),
  em('déterminant', 'La classe visite le musée.', 'le', 'musée', '« musée » est un nom, que « le » annonce'),
  em('déterminant', 'Ce volcan gronde.', 'Ce', 'volcan', '« volcan » est un nom, que « Ce » annonce'),
  em(
    'déterminant',
    'Plusieurs élèves chantent.',
    'Plusieurs',
    'élèves',
    '« élèves » est un nom, que « Plusieurs » annonce',
  ),
  em('pronom', 'Le facteur les salue.', 'les', 'salue', '« salue » est un verbe : « les » remplace des personnes'),
  em(
    'pronom',
    'Ma tante leur écrit.',
    'leur',
    'écrit',
    '« écrit » est un verbe : « leur » veut dire « à des personnes »',
  ),
  em(
    'pronom',
    'Le gardien la ferme.',
    'la',
    'ferme',
    '« ferme » est un verbe : « la » remplace une chose, comme « la grille »',
  ),
  em(
    'pronom',
    'Plusieurs sont partis.',
    'Plusieurs',
    'sont',
    '« sont » est un verbe : « Plusieurs » remplace un groupe, comme « plusieurs élèves »',
  ),
  em('préposition', 'Le chat dort sur le toit.', 'sur', 'le', '« sur » introduit le groupe « le toit »'),
  em('préposition', 'Nous parlons de musique.', 'de', 'musique', '« de » introduit le nom « musique »'),
  em('préposition', 'Cette lettre est pour toi.', 'pour', 'toi', '« pour » introduit le pronom « toi »'),
  em('préposition', 'Le sentier passe sous le pont.', 'sous', 'le', '« sous » introduit le groupe « le pont »'),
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
  /** Une bulle par mot cité. */
  readonly preuves: readonly [string, string];
}
const pa = (t: string, premier: Paire['premier'], second: Paire['second'], ...preuves: Paire['preuves']): Paire => ({
  texte: t,
  premier,
  second,
  preuves,
});
export const PAIRES: readonly Paire[] = [
  pa(
    'La voisine arrose les fleurs et les admire.',
    ['les', 'fleurs', 'déterminant'],
    ['les', 'admire', 'pronom'],
    'Regarde « fleurs » : c’est un nom, que « les » annonce.',
    'Regarde « admire » : c’est un verbe, « les » remplace « les fleurs ».',
  ),
  pa(
    'Le facteur le salue.',
    ['Le', 'facteur', 'déterminant'],
    ['le', 'salue', 'pronom'],
    'Regarde « facteur » : c’est un nom, que « Le » annonce.',
    'Regarde « salue » : c’est un verbe, « le » remplace une personne.',
  ),
  pa(
    'Leur chien leur obéit.',
    ['Leur', 'chien', 'déterminant'],
    ['leur', 'obéit', 'pronom'],
    'Regarde « chien » : c’est un nom, que « Leur » annonce.',
    'Regarde « obéit » : c’est un verbe, « leur » veut dire « à ses maîtres ».',
  ),
  pa(
    'Certains élèves lisent, certains écrivent.',
    ['Certains', 'élèves', 'déterminant'],
    ['certains', 'écrivent', 'pronom'],
    'Regarde « élèves » : c’est un nom, que « Certains » annonce.',
    'Regarde « écrivent » : c’est un verbe, « certains » remplace « certains élèves ».',
  ),
  pa(
    'Plusieurs amis viennent, plusieurs restent.',
    ['Plusieurs', 'amis', 'déterminant'],
    ['plusieurs', 'restent', 'pronom'],
    'Regarde « amis » : c’est un nom, que « Plusieurs » annonce.',
    'Regarde « restent » : c’est un verbe, « plusieurs » remplace « plusieurs amis ».',
  ),
  pa(
    'La gardienne la ferme.',
    ['La', 'gardienne', 'déterminant'],
    ['la', 'ferme', 'pronom'],
    'Regarde « gardienne » : c’est un nom, que « La » annonce.',
    'Regarde « ferme » : c’est un verbe, « la » remplace une chose, comme « la grille ».',
  ),
  pa(
    'Mon frère prend les clés et les range.',
    ['les', 'clés', 'déterminant'],
    ['les', 'range', 'pronom'],
    'Regarde « clés » : c’est un nom, que « les » annonce.',
    'Regarde « range » : c’est un verbe, « les » remplace « les clés ».',
  ),
  pa(
    'Chacun salue chaque joueur.',
    ['Chacun', 'salue', 'pronom'],
    ['chaque', 'joueur', 'déterminant'],
    'Regarde « salue » : c’est un verbe, « Chacun » en est le sujet à lui seul.',
    'Regarde « joueur » : c’est un nom, que « chaque » annonce.',
  ),
  pa(
    'Nos voisins vendent la maison et la quittent.',
    ['la', 'maison', 'déterminant'],
    ['la', 'quittent', 'pronom'],
    'Regarde « maison » : c’est un nom, que « la » annonce.',
    'Regarde « quittent » : c’est un verbe, « la » remplace « la maison ».',
  ),
];

export interface SeulPronom {
  readonly texte: string;
  readonly pronom: string;
  /** Un déterminant de la phrase, erreur typique. */
  readonly determinant: string;
  readonly etapes: readonly [string, string];
}
const sp = (t: string, pronom: string, determinant: string, ...etapes: SeulPronom['etapes']): SeulPronom => ({
  texte: t,
  pronom,
  determinant,
  etapes,
});
export const SEULS_PRONOMS: readonly SeulPronom[] = [
  sp(
    'Le garçon salue ses voisins et leur sourit.',
    'leur',
    'ses',
    'Écarte « ses » : ce mot annonce « voisins ».',
    'Regarde « leur sourit » : « leur » remplace « à ses voisins ».',
  ),
  sp(
    'Chacun prépare son sac avant la sortie.',
    'chacun',
    'son',
    'Écarte « son » : ce mot annonce « sac ».',
    'Regarde « Chacun prépare » : « Chacun » est seul devant le verbe.',
  ),
  sp(
    'Les randonneurs ont deux cartes, celle du guide est neuve.',
    'celle',
    'deux',
    'Écarte « deux » : ce mot annonce « cartes ».',
    'Regarde « celle du guide » : « celle » remplace « la carte ».',
  ),
  sp(
    'La gardienne ouvre la grille, puis personne n’entre.',
    'personne',
    'la',
    'Écarte « la » : ce mot annonce « grille ».',
    'Regarde « personne n’entre » : « personne » est seul devant le verbe.',
  ),
  sp(
    'Le professeur interroge les élèves, certains répondent.',
    'certains',
    'les',
    'Écarte « les » : ce mot annonce « élèves ».',
    'Regarde « certains répondent » : « certains » remplace « certains élèves ».',
  ),
  sp(
    'Cette robe est belle, mais ta sœur préfère celle-ci.',
    'celle-ci',
    'Cette',
    'Écarte « Cette » : ce mot annonce « robe ».',
    'Regarde « préfère celle-ci » : « celle-ci » remplace une autre robe.',
  ),
  sp(
    'Mon frère cherche sa balle et la trouve.',
    'la',
    'sa',
    'Écarte « sa » : ce mot annonce « balle ».',
    'Regarde « la trouve » : « la » remplace « sa balle ».',
  ),
  sp(
    'Nos voisins ont un jardin, le mien est plus petit.',
    'le mien',
    'un',
    'Écarte « un » : ce mot annonce « jardin ».',
    'Regarde « le mien est » : « le mien » remplace « mon jardin ».',
  ),
  sp(
    'Mes cousins dessinent des phares, plusieurs sont réussis.',
    'plusieurs',
    'des',
    'Écarte « des » : ce mot annonce « phares ».',
    'Regarde « plusieurs sont » : « plusieurs » remplace « plusieurs phares ».',
  ),
  sp(
    'Mes cousins lavent leur vélo et le sèchent.',
    'le',
    'leur',
    'Écarte « leur » : ce mot annonce « vélo ».',
    'Regarde « le sèchent » : « le » remplace « leur vélo ».',
  ),
];

export interface Suivi {
  readonly lignes: readonly string[];
  /** Mots cités : numéro de ligne, mot, mot qui suit, classe et raison. */
  readonly cibles: readonly { ligne: number; mot: string; suivant: string; classe: DetPro; preuve: string }[];
  /** Pronom dont on demande le nom remplacé. */
  readonly reprise: { ligne: number; mot: string; suivant: string; nom: string };
}
const tx = (
  lignes: readonly string[],
  cibles: readonly (readonly [number, string, string, DetPro, string])[],
  [ligne, mot, suivant, nom]: readonly [number, string, string, string],
): Suivi => ({
  lignes,
  cibles: cibles.map(([l, m, apres, classe, preuve]) => ({ ligne: l, mot: m, suivant: apres, classe, preuve })),
  reprise: { ligne, mot, suivant, nom },
});
/** Textes suivis où un même mot change de classe (niveau 5). */
export const SUIVIS: readonly Suivi[] = [
  tx(
    ['La haie pousse vite, alors mon oncle la taille.', 'Les branches tombent et la voisine les ramasse.'],
    [
      [1, 'La', 'haie', 'déterminant', '« haie » est un nom, que « La » annonce'],
      [1, 'la', 'taille', 'pronom', '« taille » est un verbe, « la » remplace la haie'],
      [2, 'Les', 'branches', 'déterminant', '« branches » est un nom, que « Les » annonce'],
      [2, 'les', 'ramasse', 'pronom', '« ramasse » est un verbe, « les » remplace les branches'],
    ],
    [1, 'la', 'taille', 'haie'],
  ),
  tx(
    ['Ma tante cueille les prunes et les lave.', 'Le panier est plein : mon frère le porte.'],
    [
      [1, 'les', 'prunes', 'déterminant', '« prunes » est un nom, que « les » annonce'],
      [1, 'les', 'lave', 'pronom', '« lave » est un verbe, « les » remplace les prunes'],
      [2, 'Le', 'panier', 'déterminant', '« panier » est un nom, que « Le » annonce'],
      [2, 'le', 'porte', 'pronom', '« porte » est un verbe, « le » remplace le panier'],
    ],
    [2, 'le', 'porte', 'panier'],
  ),
  tx(
    [
      'Les élèves décorent leur classe.',
      'La maîtresse leur offre des affiches.',
      'Puis elle regarde la salle et la ferme.',
    ],
    [
      [1, 'leur', 'classe', 'déterminant', '« classe » est un nom, que « leur » annonce'],
      [2, 'leur', 'offre', 'pronom', '« offre » est un verbe, « leur » veut dire « aux élèves »'],
      [3, 'la', 'salle', 'déterminant', '« salle » est un nom, que « la » annonce'],
      [3, 'la', 'ferme', 'pronom', '« ferme » est un verbe, « la » remplace la salle'],
    ],
    [3, 'la', 'ferme', 'salle'],
  ),
  tx(
    [
      'Plusieurs voisins arrivent avec des chaises.',
      'Plusieurs repartent, mais certains restent.',
      'Certains enfants jouent encore.',
    ],
    [
      [1, 'Plusieurs', 'voisins', 'déterminant', '« voisins » est un nom, que « Plusieurs » annonce'],
      [2, 'Plusieurs', 'repartent', 'pronom', '« repartent » est un verbe, « Plusieurs » en est le sujet'],
      [2, 'certains', 'restent', 'pronom', '« restent » est un verbe, « certains » en est le sujet'],
      [3, 'Certains', 'enfants', 'déterminant', '« enfants » est un nom, que « Certains » annonce'],
    ],
    [2, 'Plusieurs', 'repartent', 'voisins'],
  ),
  tx(
    ['Le chien voit le facteur et le suit.', 'La grille est ouverte, alors le gardien la ferme.'],
    [
      [1, 'le', 'facteur', 'déterminant', '« facteur » est un nom, que « le » annonce'],
      [1, 'le', 'suit', 'pronom', '« suit » est un verbe, « le » remplace le facteur'],
      [2, 'La', 'grille', 'déterminant', '« grille » est un nom, que « La » annonce'],
      [2, 'la', 'ferme', 'pronom', '« ferme » est un verbe, « la » remplace la grille'],
    ],
    [2, 'la', 'ferme', 'grille'],
  ),
  tx(
    [
      'Les musiciens accordent leur guitare.',
      'Le public leur sourit, puis il les applaudit.',
      'Les lumières s’éteignent.',
    ],
    [
      [1, 'leur', 'guitare', 'déterminant', '« guitare » est un nom, que « leur » annonce'],
      [2, 'leur', 'sourit', 'pronom', '« sourit » est un verbe, « leur » veut dire « aux musiciens »'],
      [2, 'les', 'applaudit', 'pronom', '« applaudit » est un verbe, « les » remplace les musiciens'],
      [3, 'Les', 'lumières', 'déterminant', '« lumières » est un nom, que « Les » annonce'],
    ],
    [2, 'les', 'applaudit', 'musiciens'],
  ),
  tx(
    ['Mon cousin trouve la clé sous un pot.', 'Il la range dans le tiroir.', 'Sa sœur le ferme aussitôt.'],
    [
      [1, 'la', 'clé', 'déterminant', '« clé » est un nom, que « la » annonce'],
      [2, 'la', 'range', 'pronom', '« range » est un verbe, « la » remplace la clé'],
      [2, 'le', 'tiroir', 'déterminant', '« tiroir » est un nom, que « le » annonce'],
      [3, 'le', 'ferme', 'pronom', '« ferme » est un verbe, « le » remplace le tiroir'],
    ],
    [2, 'la', 'range', 'clé'],
  ),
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
  dp('Ceci intéresse les élèves, mais chacun hésite.', { démonstratif: 'Ceci', indéfini: 'chacun' }),
];

export interface Reprise {
  readonly texte: string;
  /** Groupe que le pronom évite de répéter. */
  readonly remplace: string;
  readonly pronom: string;
  readonly famille: 'personnel' | 'démonstratif';
  /** Formes qui ne conviennent pas. */
  readonly faux: readonly [string, string];
  readonly pourquoiFaux: string;
  readonly etapes: readonly [string, string];
}
const ACCORD = 'Ce pronom n’a pas le même genre ou le même nombre que le groupe.';
/** Pronom sujet ou démonstratif : la forme suit le genre et le nombre. */
const rp = (
  famille: Reprise['famille'],
  t: string,
  remplace: string,
  genre: string,
  [pronom, ...faux]: readonly [string, string, string],
): Reprise => ({
  famille,
  texte: t,
  remplace,
  pronom,
  faux: [faux[0], faux[1]],
  pourquoiFaux: ACCORD,
  etapes: [
    `Observe « ${remplace} » : ce groupe est ${genre}.`,
    `Choisis le pronom ${famille === 'personnel' ? 'sujet' : 'démonstratif'} ${genre} qui convient.`,
  ],
});
/** Pronom complément : la forme dépend aussi de la façon de compléter le verbe. */
const complement = (t: string, remplace: string, pronom: string, faux: Reprise['faux'], preuve: string): Reprise => ({
  famille: 'personnel',
  texte: t,
  remplace,
  pronom,
  faux,
  pourquoiFaux: `Ce pronom ne convient pas pour « ${remplace} » : vérifie le genre, le nombre et la préposition « à ».`,
  etapes: [`Observe : ${preuve}.`, 'Choisis le pronom complément qui se place devant le verbe.'],
});
export const REPRISES_PRONOMS: readonly Reprise[] = [
  rp('démonstratif', 'La veste de mon frère est bleue, mais … de ma sœur est rouge.', 'la veste', 'féminin singulier', [
    'celle',
    'celui',
    'celles',
  ]),
  rp('démonstratif', 'Le vélo neuf est dehors, … du garage est cassé.', 'le vélo', 'masculin singulier', [
    'celui',
    'celle',
    'ceux',
  ]),
  rp(
    'démonstratif',
    'Les photos de classe sont nettes, mais … du voyage sont floues.',
    'les photos',
    'féminin pluriel',
    ['celles', 'ceux', 'celle'],
  ),
  rp('démonstratif', 'Les voisins du haut partent, … du bas restent.', 'les voisins', 'masculin pluriel', [
    'ceux',
    'celles',
    'celui',
  ]),
  rp('démonstratif', 'Ma montre retarde, mais … de mon père est à l’heure.', 'la montre', 'féminin singulier', [
    'celle',
    'celui',
    'celles',
  ]),
  rp('démonstratif', 'Mes crayons sont usés, … de ma voisine sont neufs.', 'les crayons', 'masculin pluriel', [
    'ceux',
    'celles',
    'celui',
  ]),
  rp('personnel', 'Ma sœur lit un roman : … adore les enquêtes.', 'ma sœur', 'féminin singulier', [
    'elle',
    'il',
    'elles',
  ]),
  rp('personnel', 'Mes cousins arrivent : … ont de gros sacs.', 'mes cousins', 'masculin pluriel', [
    'ils',
    'il',
    'elles',
  ]),
  rp('personnel', 'Les joueuses sont en forme : … gagnent souvent.', 'les joueuses', 'féminin pluriel', [
    'elles',
    'ils',
    'elle',
  ]),
  rp('personnel', 'Mon oncle jardine : … cultive des courges.', 'mon oncle', 'masculin singulier', [
    'il',
    'elle',
    'ils',
  ]),
  complement(
    'Le vélo est sale : mon frère … lave.',
    'le vélo',
    'le',
    ['la', 'lui'],
    '« le vélo » est masculin singulier et complète « lave » sans préposition',
  ),
  complement(
    'La porte grince : mon oncle … répare.',
    'la porte',
    'la',
    ['le', 'lui'],
    '« la porte » est féminin singulier et complète « répare » sans préposition',
  ),
  complement(
    'Les clés sont perdues : je … cherche.',
    'les clés',
    'les',
    ['la', 'leur'],
    '« les clés » est au pluriel et complète « cherche » sans préposition',
  ),
  complement(
    'Ma tante attend une réponse : son voisin … écrit.',
    'à ma tante',
    'lui',
    ['la', 'leur'],
    'on écrit « à ma tante » : préposition « à », au singulier',
  ),
  complement(
    'Mes cousins posent une question : le guide … répond.',
    'à mes cousins',
    'leur',
    ['les', 'lui'],
    'on répond « à mes cousins » : préposition « à », au pluriel',
  ),
];

export interface Antecedent {
  readonly texte: string;
  readonly pronom: string;
  readonly famille: Famille;
  /** Groupe nominal repris par le pronom. */
  readonly antecedent: string;
  /** Reprise moins évidente. */
  readonly delicat: boolean;
}
const ante = (famille: Famille, t: string, pronom: string, antecedent: string, delicat = false): Antecedent => ({
  famille,
  texte: t,
  pronom,
  antecedent,
  delicat,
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
  ante('personnel', 'Ma tante cueille des fraises. Elle les lave.', 'les', 'des fraises', true),
  ante('personnel', 'La voisine appelle son chien. Il ne vient pas.', 'Il', 'son chien', true),
  ante('personnel', 'Le guide salue les visiteurs. Il leur montre la tour.', 'leur', 'les visiteurs', true),
  ante(
    'démonstratif',
    'Mon frère compare le vélo et la trottinette. Celle-ci est plus légère.',
    'Celle-ci',
    'la trottinette',
    true,
  ),
  ante(
    'indéfini',
    'La directrice reçoit les parents. Plusieurs posent des questions.',
    'Plusieurs',
    'les parents',
    true,
  ),
];
