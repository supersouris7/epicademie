/**
 * Données du chapitre « Orthographe des mots » (CM1) : faits cités et banques de phrases écrites pour l'exercice.
 * Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte.
 * Dans les phrases, « … » marque la place d'un mot à écrire.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';

const PROGRAMME = 'francais-cycle3-2025';

const f = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => f(id, PROGRAMME, citation);
const tlfi = (id: string, citation: string) => f(id, `cnrtl-${id}`, citation);

export const FAITS_ORTHOGRAPHE: readonly Fait[] = [
  prog(
    'mots-frequents',
    'Écrire correctement les mots les plus fréquents de la langue en s’appuyant sur les régularités et la formation',
  ),
  prog('substitution', 'substitution (ou remplacement)'),
  prog(
    'etre-avoir',
    'Conjugaisons à mémoriser et à maîtriser : présent de l’indicatif, imparfait, futur, passé composé des verbes être et avoir',
  ),
  prog('conjonctions', 'Identifier et nommer les conjonctions de coordination'),
  prog(
    'determinants',
    'Identifier et nommer les déterminants suivants : articles définis, indéfinis, déterminants possessifs et démonstratifs',
  ),
  prog('pronoms', 'Distinguer les pronoms personnels sujets des pronoms personnels compléments'),
  prog('adverbes', 'Identifier et nommer les adverbes les plus fréquents'),
  prog('invariable', 'caractère invariable est souligné'),
  tlfi('ici', 'Adverbe de lieu'),
  tlfi('tres', "Adv. non prédicatif marquant l'intensité forte"),
  f('avoir', 'academie-avoir', "j'ai, tu as, il a, nous avons, vous avez, ils ont ; j'avais, nous avions"),
  f('etre', 'academie-etre', "je suis, tu es, il est, nous sommes, vous êtes, ils sont ; j'étais"),
  f(
    'preposition-a',
    'academie-a',
    'La préposition À introduit un complément rattaché à un verbe, à un nom, à un adjectif ou à un adverbe',
  ),
  tlfi('et', 'servant à coordonner des termes, des groupes de termes et des phrases, et exprimant une addition'),
  tlfi('son', "il s'accorde en genre (son, sa) et en nombre (ses) avec le subst. du groupe nom."),
  tlfi(
    'on',
    "Pronom personnel de troisième personne, exprimant l'idée d'animé humain et fonctionnant toujours comme sujet",
  ),
  tlfi('ce', 'ces devant un subst. plur.'),
  f('ce-la', 'cnrtl-ce', 'Ce ...-là.'),
  tlfi('propre', 'Souvent employé pour renforcer un possessif'),
  tlfi('preposition', 'Partie du discours invariable qui, placée devant un élément à valeur nominale'),
  tlfi(
    'adverbe',
    'Partie du discours neutre et invariable qui peut être rapportée à un verbe, à un adjectif, à une préposition ou à un autre adverbe',
  ),
  // Mots invariables : la citation est l'en-tête de l'article (le mot et sa classe).
  tlfi('toujours', 'TOUJOURSadverbe'),
  tlfi('souvent', 'SOUVENTadverbe'),
  tlfi('jamais', 'JAMAISadverbe'),
  tlfi('alors', 'ALORSadverbe'),
  tlfi('encore', 'ENCOREadverbe'),
  tlfi('deja', 'DÉJÀadverbe de temps'),
  tlfi('assez', 'ASSEZadverbe'),
  tlfi('longtemps', 'LONGTEMPSadverbe'),
  tlfi('maintenant', 'MAINTENANTadverbe'),
  tlfi('bientot', 'BIENTÔTadverbe de temps'),
  tlfi('enfin', 'ENFINadverbe'),
  tlfi(
    'beaucoup',
    'Adverbe exprimant, selon le terme auquel il se rapporte une grande quantité ou une forte intensité',
  ),
  tlfi('demain', 'DEMAINadverbe et substantif masculin'),
  tlfi('aujourdhui', 'Adverbe de temps signifiant'),
  tlfi('chez', 'CHEZpréposition'),
  tlfi('sans', 'SANSpréposition'),
  tlfi('sous', 'SOUSpréposition'),
  tlfi('pour', 'POURpréposition'),
  tlfi('entre', 'ENTREpréposition'),
];

export const faitOrthographe = (id: string): Fait => {
  const x = FAITS_ORTHOGRAPHE.find((y) => y.id === id);
  if (!x) throw new Error(`fait inconnu : ${id}`);
  return x;
};

/** Sources (programme + articles de dictionnaire) des faits cités par une notion. */
export const sourcesOrthographe = (...ids: readonly string[]): string[] => [
  ...new Set([PROGRAMME, ...ids.map((id) => faitOrthographe(id).source)]),
];

// Aucun prénom dans les phrases.

// ───────────────────────── Sens des notions ─────────────────────────

const sens = (text: string, citation: string): Sens => ({ type: 'usage', text, source: PROGRAMME, citation });

export const SENS_ORTHOGRAPHE = {
  aA: sens(
    'Tu travailles l’orthographe avec tes copies, tes dictées et tes prises de notes.',
    'construit progressivement leur autonomie dans la maîtrise de la grammaire et de l’orthographe grammaticale. Il s’appuie sur les divers types de productions écrites et orales pratiquées dans toutes les disciplines (copies, dictées, prises de notes, productions personnelles)',
  ),
  etEst: sens(
    'T’entraîner souvent à écrire complète le travail des dictées.',
    'Cet entraînement régulier et fréquent à l’écriture complète les différentes formes de dictées qui sont également pratiquées régulièrement.',
  ),
  sonSont: sens(
    'Ce que tu apprends sur la langue te sert aussi quand tu améliores un texte.',
    'L’étude de la langue s’intègre aux activités de productions d’écrits : par exemple lors de gammes d’écriture, mais aussi lors des phases d’amélioration des textes.',
  ),
  onOnt: sens(
    'Ce que tu apprends sur la langue t’aide aussi à comprendre les textes que tu lis.',
    'Elle est aussi convoquée à l’occasion des lectures, notamment pour favoriser la compréhension des textes.',
  ),
  cesSes: sens(
    'Parler, lire et écrire demandent de respecter des règles et des normes.',
    'Les élèves comprennent que communiquer oralement, lire et écrire impliquent de respecter des règles et des normes',
  ),
  invariables: sens(
    'Au CM1, tu apprends à bien écrire les mots les plus fréquents de la langue.',
    'Écrire correctement les mots les plus fréquents de la langue en s’appuyant sur les régularités et la formation',
  ),
} as const satisfies Record<string, Sens>;

// ───────────────────────── Mots qui se prononcent pareil ─────────────────────────

/** Une phrase à un ou plusieurs trous, avec les mots attendus dans l'ordre. */
export interface Phrase {
  readonly texte: string;
  readonly mots: readonly string[];
}

export interface Emploi {
  readonly mot: string;
  /** Qui est ce mot, en une phrase courte. */
  readonly role: string;
  /** Comment vérifier que c'est bien lui. */
  readonly essai: string;
  /** Mot à essayer dans le trou quand il convient ; absent : l'essai échoue (« à ») ou passe par un indice (ces, ses). */
  readonly substitut?: string;
  /** Première bulle d'une explication sans substitut : ce que l'enfant essaie ou cherche. */
  readonly geste?: string;
  /** Deuxième bulle : ce qu'on retient de l'essai. */
  readonly conclusion: string;
  /** Une bulle par trou quand la phrase en a deux. */
  readonly trou: string;
}

export interface Paire {
  readonly emplois: readonly [Emploi, Emploi];
  /** Troisième proposition, nettement différente, du niveau 1. */
  readonly intrus: { readonly mot: string; readonly why: string };
  /** Indice commun aux deux mots (ne donne pas la réponse). */
  readonly indice: string;
  /** La méthode pour choisir entre les deux mots (niveaux 2 et 5). */
  readonly methode: string;
  /** Un seul trou : niveaux 1 à 3. */
  readonly simples: readonly Phrase[];
  /** Deux trous, un pour chaque mot : niveaux 4 et 5. */
  readonly doubles: readonly Phrase[];
}

const p = (texte: string, ...mots: string[]): Phrase => ({ texte, mots });

export const A_A: Paire = {
  emplois: [
    {
      mot: 'a',
      role: '« a » est le verbe avoir : il a, elle a.',
      essai: 'On peut dire « avait » à la place.',
      substitut: 'avait',
      conclusion: 'Retiens : c’est le verbe avoir, donc il faut « a ».',
      trou: 'essaie « avait ». Il convient : garde « a », le verbe avoir.',
    },
    {
      mot: 'à',
      role: '« à » est une préposition : un petit mot qui ne change jamais.',
      essai: 'On ne peut pas dire « avait » à la place.',
      geste: 'Essaie « avait » dans le trou. Remarque que la phrase n’a plus de sens.',
      conclusion: 'Retiens : « avait » ne va pas, donc « à », une préposition.',
      trou: 'essaie « avait ». Il ne convient pas : garde « à », la préposition.',
    },
  ],
  intrus: { mot: 'as', why: '« as » va seulement avec « tu » : tu as.' },
  indice: 'Essaie de dire « avait » à la place du mot qui manque.',
  methode: 'Pour « a » ou « à », essaie « avait ». S’il convient, écris « a », sinon « à ».',
  simples: [
    p('Mon frère … réparé un vélo rouge.', 'a'),
    p('Le chat … faim.', 'a'),
    p('La voisine … adopté deux chiens.', 'a'),
    p('Ce chien … peur de l’orage.', 'a'),
    p('Il … très froid ce matin.', 'a'),
    p('Nous allons … la piscine.', 'à'),
    p('Elle joue … la balle.', 'à'),
    p('Je rentre … la maison.', 'à'),
    p('Le train part … midi.', 'à'),
    p('Tu penses … tes vacances.', 'à'),
  ],
  doubles: [
    p('Ma sœur … un billet pour aller … Paris.', 'a', 'à'),
    p('Le chien … une niche … côté du garage.', 'a', 'à'),
    p('Il … appris … nager cet été.', 'a', 'à'),
    p('Grâce … sa lampe, elle … trouvé la clé.', 'à', 'a'),
    p('Le boulanger … du pain chaud … vendre.', 'a', 'à'),
    p('À la fin du match, l’équipe … le sourire grâce … son but.', 'a', 'à'),
    p('La maîtresse … demandé un dessin … chaque élève.', 'a', 'à'),
  ],
};

export const ET_EST: Paire = {
  emplois: [
    {
      mot: 'et',
      role: '« et » est une conjonction de coordination : il ajoute une chose à une autre.',
      essai: 'On peut dire « et aussi » à la place.',
      substitut: 'et aussi',
      conclusion: 'Retiens : « et » ajoute, c’est une conjonction de coordination.',
      trou: 'essaie « et aussi ». Il convient : garde « et », qui ajoute.',
    },
    {
      mot: 'est',
      role: '« est » est le verbe être : il est, elle est.',
      essai: 'On peut dire « était » à la place.',
      substitut: 'était',
      conclusion: 'Retiens : c’est le verbe être, donc il faut « est ».',
      trou: 'essaie « était ». Il convient : garde « est », le verbe être.',
    },
  ],
  intrus: { mot: 'es', why: '« es » va seulement avec « tu » : tu es.' },
  indice: 'Essaie de dire « était » à la place du mot qui manque.',
  methode: 'Pour « et » ou « est », essaie « était ». S’il convient, écris « est », sinon « et ».',
  simples: [
    p('J’aime les pommes … les poires.', 'et'),
    p('Le chien … le chat jouent ensemble.', 'et'),
    p('Il prend son sac … son manteau.', 'et'),
    p('Ma robe est bleue … blanche.', 'et'),
    p('Les filles … les garçons chantent.', 'et'),
    p('La soupe … trop chaude.', 'est'),
    p('Mon cartable … sous la table.', 'est'),
    p('Ce gâteau … délicieux.', 'est'),
    p('Le ciel … gris ce matin.', 'est'),
    p('Ma cousine … partie en train.', 'est'),
  ],
  doubles: [
    p('Le lion … grand … il rugit fort.', 'est', 'et'),
    p('Mon père … ma mère disent que la mer … calme.', 'et', 'est'),
    p('La classe … prête … le car arrive.', 'est', 'et'),
    p('Le jardin … fleuri … parfumé.', 'est', 'et'),
    p('Il prend le pain … le fromage avec un couteau qui … propre.', 'et', 'est'),
    p('Son vélo … neuf … très rapide.', 'est', 'et'),
    p('Les crayons … les gommes sont là, mais la règle … cassée.', 'et', 'est'),
  ],
};

export const SON_SONT: Paire = {
  emplois: [
    {
      mot: 'son',
      role: '« son » est un déterminant possessif : « son frère », c’est le frère de quelqu’un.',
      essai: 'On peut dire « mon » à la place.',
      substitut: 'mon',
      conclusion: 'Retiens : « son » dit à qui, c’est un déterminant possessif.',
      trou: 'essaie « mon ». Il convient : garde « son », qui dit à qui.',
    },
    {
      mot: 'sont',
      role: '« sont » est le verbe être au pluriel : ils sont, elles sont.',
      essai: 'On peut dire « étaient » à la place.',
      substitut: 'étaient',
      conclusion: 'Retiens : c’est le verbe être au pluriel, donc « sont ».',
      trou: 'essaie « étaient ». Il convient : garde « sont », le verbe être.',
    },
  ],
  intrus: { mot: 'sons', why: '« sons » veut dire des bruits : des sons.' },
  indice: 'Essaie de dire « étaient », puis « mon », à la place du mot qui manque.',
  methode: 'Pour « son » ou « sont », essaie « étaient ». S’il convient, écris « sont », sinon « son ».',
  simples: [
    p('Il range … cartable.', 'son'),
    p('La fille appelle … chien.', 'son'),
    p('Le peintre lave … pinceau.', 'son'),
    p('Elle ferme … livre.', 'son'),
    p('Mon cousin répare … vélo.', 'son'),
    p('Les enfants … contents.', 'sont'),
    p('Mes chaussures … mouillées.', 'sont'),
    p('Les portes … fermées.', 'sont'),
    p('Où … les ciseaux ?', 'sont'),
    p('Ces fraises … sucrées.', 'sont'),
  ],
  doubles: [
    p('Les amis de … frère … arrivés.', 'son', 'sont'),
    p('Le chien et … maître … au parc.', 'son', 'sont'),
    p('Dans … sac, les billes … rangées.', 'son', 'sont'),
    p('Les voisins … partis avec … chat.', 'sont', 'son'),
    p('Les feutres de … ami … neufs.', 'son', 'sont'),
    p('Elle dit que … gâteau et sa tarte … prêts.', 'son', 'sont'),
    p('Quand les élèves … là, le maître ouvre … cahier.', 'sont', 'son'),
  ],
};

export const ON_ONT: Paire = {
  emplois: [
    {
      mot: 'on',
      role: '« on » est un pronom personnel : il est toujours sujet, comme « il ».',
      essai: 'On peut dire « il » à la place.',
      substitut: 'il',
      conclusion: 'Retiens : « on » est un pronom personnel sujet, comme « il ».',
      trou: 'essaie « il ». Il convient : garde « on », un sujet.',
    },
    {
      mot: 'ont',
      role: '« ont » est le verbe avoir au pluriel : ils ont, elles ont.',
      essai: 'On peut dire « avaient » à la place.',
      substitut: 'avaient',
      conclusion: 'Retiens : c’est le verbe avoir au pluriel, donc « ont ».',
      trou: 'essaie « avaient ». Il convient : garde « ont », le verbe avoir.',
    },
  ],
  intrus: { mot: 'ou', why: '« ou » sert à choisir : le lait ou le jus.' },
  indice: 'Essaie de dire « avaient », puis « il », à la place du mot qui manque.',
  methode: 'Pour « on » ou « ont », essaie « avaient ». S’il convient, écris « ont », sinon « on ».',
  simples: [
    p('Dans la cour, … joue au ballon.', 'on'),
    p('Ce soir, … mange des crêpes.', 'on'),
    p('Quand … court, il faut respirer.', 'on'),
    p('En hiver, … met un bonnet.', 'on'),
    p('Demain, … part à la montagne.', 'on'),
    p('Les élèves … un nouveau cahier.', 'ont'),
    p('Mes voisins … trois poules.', 'ont'),
    p('Les oiseaux … des plumes.', 'ont'),
    p('Ils … très soif.', 'ont'),
    p('Les enfants … fini le puzzle.', 'ont'),
  ],
  doubles: [
    p('Quand … arrive, les joueurs … déjà commencé.', 'on', 'ont'),
    p('Mes parents … dit qu’… irait au cinéma.', 'ont', 'on'),
    p('Les cousins … un jeu et … y joue souvent.', 'ont', 'on'),
    p('Ce matin, … voit que les arbres … des bourgeons.', 'on', 'ont'),
    p('Les voisins … un chien : … l’entend aboyer.', 'ont', 'on'),
    p('Dans la chambre, … cherche les lunettes qui … disparu.', 'on', 'ont'),
    p('Les pirates … une carte, mais … ne la voit pas.', 'ont', 'on'),
  ],
};

export const CES_SES: Paire = {
  emplois: [
    {
      mot: 'ces',
      role: '« ces » est un déterminant démonstratif : il montre des choses.',
      essai: 'L’indice : « -là » ou « -ci » collé au nom, on montre. Au singulier : « ce », « cet » ou « cette ».',
      geste: 'Regarde le nom après le trou. Remarque « -là » ou « -ci » collé à lui.',
      conclusion: 'Retiens : on montre, donc « ces », un déterminant démonstratif.',
      trou: 'cherche « -là » ou « -ci ». Tu le vois : écris « ces », on montre.',
    },
    {
      mot: 'ses',
      role: '« ses » est un déterminant possessif : les choses sont à quelqu’un.',
      essai: 'L’indice : « propres » devant le nom veut dire « à soi ». Au singulier : « son » ou « sa ».',
      geste: 'Regarde juste après le trou. Remarque le mot « propres ».',
      conclusion: 'Retiens : c’est à soi, donc « ses », un déterminant possessif.',
      trou: 'cherche « propres ». Tu le vois : écris « ses », c’est à soi.',
    },
  ],
  intrus: { mot: 'c’est', why: '« c’est » veut dire « cela est » : c’est joli.' },
  indice: 'Cherche l’indice : « -là » ou « -ci » (on montre), ou « propres » (à soi).',
  methode:
    'Pour « ces » ou « ses », cherche l’indice près du nom. Avec « -là » ou « -ci », écris « ces » ; avec « propres », « ses ».',
  // « -là » ou « -ci » collé au nom : on montre. « propres » devant le nom, avec son possesseur : c'est à soi.
  simples: [
    p('Regarde … nuages-là !', 'ces'),
    p('Tu vois … oiseaux-là ?', 'ces'),
    p('Je voudrais goûter … gâteaux-ci.', 'ces'),
    p('Qui a posé … cartons-là ?', 'ces'),
    p('Admire … fleurs-ci.', 'ces'),
    p('Le garçon lace … propres chaussures.', 'ses'),
    p('La fillette range … propres affaires.', 'ses'),
    p('Le chat lèche … propres pattes.', 'ses'),
    p('Mon voisin arrose … propres salades.', 'ses'),
    p('La reine cherche … propres bijoux.', 'ses'),
  ],
  doubles: [
    p('Regarde … bottes-là : le pêcheur préfère … propres bottes.', 'ces', 'ses'),
    p('Le peintre prend … propres pinceaux et peint … arbres-là.', 'ses', 'ces'),
    p('Dans … cages-là, la poule retrouve … propres poussins.', 'ces', 'ses'),
    p('La dame montre … propres photos à … enfants-là.', 'ses', 'ces'),
    p('Regarde … coureurs-là : chacun noue … propres lacets.', 'ces', 'ses'),
    p('Le clown sort … propres balles de … poches-là.', 'ses', 'ces'),
  ],
};

export const PAIRES: readonly Paire[] = [A_A, ET_EST, SON_SONT, ON_ONT, CES_SES];

// ───────────────────────── Mots invariables fréquents ─────────────────────────

export interface MotInvariable {
  readonly mot: string;
  readonly classe: 'adverbe' | 'préposition';
  readonly fait: string;
  /** Niveaux 1 à 3 (courant) ou 4 et 5 (difficile à écrire). */
  readonly niveau: 'courant' | 'difficile';
  /** Phrase à un trou. */
  readonly phrase: string;
  /** Début du mot, à compléter (niveau 3). */
  readonly debut: string;
  /** Erreurs typiques d'écriture. */
  readonly fautes: readonly [string, string];
  /** Les lettres à observer, après « Regarde ». */
  readonly repere: string;
}

/** Un mot : sa classe, le début donné au niveau 3, les deux fautes typiques et les lettres à observer. */
const mi = (
  niveau: MotInvariable['niveau'],
  classe: MotInvariable['classe'],
  [mot, fait, debut]: readonly [mot: string, fait: string, debut: string],
  fautes: MotInvariable['fautes'],
  phrase: string,
): Omit<MotInvariable, 'repere'> => ({ niveau, classe, mot, fait, debut, fautes, phrase });

/** Les lettres à observer dans chaque mot (entre guillemets : elles sont dans le mot). */
const REPERES: Readonly<Record<string, string>> = {
  toujours: 'le « s » à la fin',
  souvent: 'la fin « ent »',
  jamais: 'la fin « ais »',
  alors: 'le seul « l » et le « s » final',
  encore: 'le début « en » et le « e » final',
  assez: 'les deux « s » et la fin « ez »',
  demain: 'la fin « ain »',
  chez: 'le « z » à la fin',
  sans: 'le début « an » et le « s » final',
  sous: 'le « s » à la fin',
  pour: 'la fin « our »',
  entre: 'le début « en » et le « e » final',
  'aujourd’hui': 'l’apostrophe, puis le « h »',
  longtemps: 'le « g » et la fin « mps »',
  maintenant: 'le groupe « ain » et le « t » final',
  beaucoup: 'le groupe « eau » et le « p » final',
  bientôt: 'le « ô » et le « t » final',
  déjà: 'les accents de « é » et de « à »',
  enfin: 'le début « en » et la fin « in »',
};

const LISTE: readonly Omit<MotInvariable, 'repere'>[] = [
  mi('courant', 'adverbe', ['toujours', 'toujours', 'touj'], ['toujour', 'toujourt'], 'Il arrive … à l’heure.'),
  mi('courant', 'adverbe', ['souvent', 'souvent', 'souv'], ['souvant', 'souven'], 'Nous allons … à la bibliothèque.'),
  mi('courant', 'adverbe', ['jamais', 'jamais', 'jam'], ['jamai', 'jamet'], 'Mon chat ne mord … personne.'),
  mi('courant', 'adverbe', ['alors', 'alors', 'al'], ['alor', 'allors'], 'La pluie tombe, … on rentre.'),
  mi('courant', 'adverbe', ['encore', 'encore', 'enc'], ['encorre', 'ancore'], 'Tu veux … un peu de soupe ?'),
  mi('courant', 'adverbe', ['assez', 'assez', 'ass'], ['asser', 'assé'], 'J’ai … mangé, merci.'),
  mi('courant', 'adverbe', ['demain', 'demain', 'dem'], ['demin', 'deumain'], 'Nous partirons … matin.'),
  mi('courant', 'préposition', ['chez', 'chez', 'ch'], ['ché', 'chés'], 'Je dors … ma tante.'),
  mi('courant', 'préposition', ['sans', 'sans', 'sa'], ['sant', 'sens'], 'Il sort … son manteau.'),
  mi('courant', 'préposition', ['sous', 'sous', 'so'], ['sou', 'souz'], 'Le chien se cache … le lit.'),
  mi('courant', 'préposition', ['pour', 'pour', 'po'], ['pourt', 'poure'], 'Ce cadeau est … toi.'),
  mi('courant', 'préposition', ['entre', 'entre', 'ent'], ['antre', 'entr'], 'La gomme est … la règle et le stylo.'),
  mi(
    'difficile',
    'adverbe',
    ['aujourd’hui', 'aujourdhui', 'aujourd'],
    ['aujourdui', 'aujourd’ui'],
    'Hier il pleuvait, mais … il fait beau.',
  ),
  mi(
    'difficile',
    'adverbe',
    ['longtemps', 'longtemps', 'longt'],
    ['lontemps', 'longtemp'],
    'Nous avons attendu … sous la pluie.',
  ),
  mi(
    'difficile',
    'adverbe',
    ['maintenant', 'maintenant', 'maint'],
    ['maintenan', 'mintenant'],
    'Assez joué : il faut … travailler !',
  ),
  mi('difficile', 'adverbe', ['beaucoup', 'beaucoup', 'beauc'], ['beaucou', 'bocoup'], 'Il a neigé … cette nuit.'),
  mi('difficile', 'adverbe', ['bientôt', 'bientot', 'bient'], ['bientot', 'bientaux'], 'Nous serons … en vacances.'),
  mi('difficile', 'adverbe', ['déjà', 'deja', 'dé'], ['déja', 'dejà'], 'Tu as … fini ton dessin ?'),
  mi(
    'difficile',
    'adverbe',
    ['enfin', 'enfin', 'enf'],
    ['enfain', 'anfin'],
    'Après une heure d’attente, voilà … le bus !',
  ),
];

export const MOTS_INVARIABLES: readonly MotInvariable[] = LISTE.map((x) => {
  const repere = REPERES[x.mot];
  if (!repere) throw new Error(`repère absent : ${x.mot}`);
  return { ...x, repere };
});

/** Mots qui changent d'écriture, avec une autre de leurs formes (intrus du niveau 2). */
export const MOTS_VARIABLES: readonly (readonly [string, string])[] = [
  ['petit', 'des petites'],
  ['cheval', 'des chevaux'],
  ['chanter', 'nous chantons'],
  ['joli', 'des jolies'],
  ['table', 'des tables'],
  ['finir', 'ils finissent'],
  ['vert', 'des feuilles vertes'],
  ['ami', 'des amies'],
  ['grand', 'une grande'],
  ['jouer', 'tu joues'],
];
