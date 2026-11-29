/**
 * Données du chapitre « Les accords » (4e) : faits cités et groupes ou phrases écrits pour l'exercice. Chaque fait
 * porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte. Aucun prénom.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';
import { FORMES_4E } from './modes-4e.donnees.ts';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const gram = fait('eduscol-grammaire-francais');
const moi = fait('academie-f4-moi');
const litVous = fait('littre-vous');
const litQui = fait('littre-qui');
const litMoi = fait('littre-moi');
const toi = fait('cnrtl-f4-toi');
const pron = fait('academie-questions-pronominaux');

export const FAITS_ACCORDS_4E: readonly Fait[] = [
  prog(
    'gn-programme-indefini',
    'Comprendre et maitriser le fonctionnement des chaines d’accord dans un groupe nominal présentant un déterminant indéfini.',
  ),
  gram(
    'indefini-definition',
    'Le déterminant indéfini contient, outre une valeur équivalente à celle d’un article indéfini, une information relative à la quantité',
  ),
  gram(
    'indefini-accord',
    'les déterminants indéfinis varient en genre et en nombre, selon le nom qu’ils accompagnent. Mais chaque, aucun(e), nul(le) sont toujours au singulier, et plusieurs est toujours au pluriel',
  ),
  gram('indefini-nulle', 'aucun/aucune ; pas un/pas une ; nul/nulle'),
  gram('indefini-vague', 'certain(es) ; plusieurs ; quelque(s) ; différent(es) ; maint(es)'),
  gram('indefini-total', 'chaque ; tout (toute ; tous ; toutes) ; n’importe quel(le)'),
  gram(
    'indefini-latin',
    'Le latin disposait d’une vingtaine de déterminants indéfinis dont seuls quatre ont fourni des formes au français',
  ),

  prog(
    'sujet-programme',
    'Comprendre, mémoriser et maitriser l’accord du verbe avec le sujet dans des cas complexes (sujet comportant plusieurs personnes et pronom relatif sujet).',
  ),
  moi(
    'moi-coordonne',
    'Lorsque le pronom est coordonné à un ou plusieurs noms ou pronoms de même fonction (l’accord du verbe se faisant alors à la première personne du pluriel).',
  ),
  moi('moi-lui', 'Son père, sa mère et moi l’avons décidé ainsi. Lui et moi sommes du même avis.'),
  litVous(
    'vous-troisieme',
    'Quand vous est joint à un sujet de 3e personne, le verbe se met à la seconde personne du pluriel',
  ),
  toi('toi-avez', 'le professeur et toi avez organisé l’ambulance idéale'),
  litVous('vous-histoire', 'C’est vers la fin de l’empire romain qu’on a commencé à dire vous au lieu de tu.'),

  gram('relatif-sujet', 'le GS du verbe publier est le pronom relatif qui'),
  litQui(
    'qui-personne',
    'Qui veut le verbe de la proposition subordonnée à la même personne que le nom ou le pronom auquel il se rapporte.',
  ),
  moi('moi-qui', 'Moi qui vous parle, j’ai vécu cela.'),
  moi('c-est-moi-qui', 'C’est moi qui en réponds.'),
  litMoi(
    'qui-histoire',
    'Dans l’ancien français, moi n’était jamais employé comme sujet, et l’on disait : je qui vous parle, et non, comme aujourd’hui, moi qui vous parle.',
  ),

  prog('pp-programme', 'Découvrir l’accord du participe passé des verbes pronominaux.'),
  pron(
    'pp-sujet',
    'Le pronom se ne peut pas être analysé comme un complément d’objet. Dans ce cas, l’accord du participe se fait en genre et en nombre avec le sujet.',
  ),
  pron(
    'pp-essentiels',
    'les verbes essentiellement pronominaux (comme s’absenter, s’abstenir, s’écrier, se souvenir ou se repentir)',
  ),
  pron('pp-passif', 'La propriété s’est vendue à bas prix'),
  pron(
    'pp-cod',
    'le participe s’accorde uniquement si son complément d’objet direct le précède : Elles se sont lavées, ils se sont battus',
  ),
  pron(
    'pp-invariable',
    'Si le complément d’objet direct est placé après le participe ou si se est un complément d’objet indirect, le participe ne varie pas : Elles se sont lavé les mains',
  ),
  pron('pp-parler', 'Elles se sont parlé'),
  gram(
    'pp-essentiel-definition',
    'le verbe essentiellement pronominal ne connaît pas d’autres constructions que la voix pronominale',
  ),
];

export const faitAccords4e = (id: string): Fait => {
  const f = FAITS_ACCORDS_4E.find((x) => x.id === id);
  if (!f) throw new Error(`fait inconnu : ${id}`);
  return f;
};

export const faitsAccords4e = (...ids: readonly string[]): Fait[] => ids.map(faitAccords4e);

const sens = (type: Sens['type'], text: string, f: string): Sens => {
  const { source, citation } = faitAccords4e(f);
  return { type, text, source, citation };
};

export const SENS_ACCORDS_4E = {
  indefini: [
    sens(
      'histoire',
      'Sur une vingtaine de déterminants indéfinis latins, quatre seulement ont donné des formes au français.',
      'indefini-latin',
    ),
  ],
  personnes: [
    sens(
      'histoire',
      'On a commencé à dire « vous » au lieu de « tu » vers la fin de l’Empire romain.',
      'vous-histoire',
    ),
  ],
  relatif: [
    sens(
      'histoire',
      'En ancien français, on disait « je qui vous parle » et non « moi qui vous parle ».',
      'qui-histoire',
    ),
  ],
  pronominaux: [
    sens(
      'savais-tu',
      'Certains verbes, comme « se souvenir », n’existent qu’à la voix pronominale.',
      'pp-essentiel-definition',
    ),
  ],
} as const;

// ───────────────────────── 1. Déterminant indéfini ─────────────────────────

export type Genre = 'm' | 'f';

export interface Groupe {
  readonly genre: Genre;
  readonly nom: readonly [singulier: string, pluriel: string];
  /** Adjectif : masculin singulier, féminin singulier, masculin pluriel, féminin pluriel. */
  readonly adj: readonly [ms: string, fs: string, mp: string, fp: string];
}

const groupe = (genre: Genre, nom: Groupe['nom'], adj: Groupe['adj']): Groupe => ({ genre, nom, adj });

export const GROUPES: readonly Groupe[] = [
  groupe('f', ['maison', 'maisons'], ['ancien', 'ancienne', 'anciens', 'anciennes']),
  groupe('f', ['fleur', 'fleurs'], ['blanc', 'blanche', 'blancs', 'blanches']),
  groupe('f', ['rue', 'rues'], ['étroit', 'étroite', 'étroits', 'étroites']),
  groupe('f', ['chanson', 'chansons'], ['joyeux', 'joyeuse', 'joyeux', 'joyeuses']),
  groupe('f', ['porte', 'portes'], ['fermé', 'fermée', 'fermés', 'fermées']),
  groupe('f', ['question', 'questions'], ['précis', 'précise', 'précis', 'précises']),
  groupe('f', ['route', 'routes'], ['mouillé', 'mouillée', 'mouillés', 'mouillées']),
  groupe('f', ['valise', 'valises'], ['plein', 'pleine', 'pleins', 'pleines']),
  groupe('m', ['jardin', 'jardins'], ['fleuri', 'fleurie', 'fleuris', 'fleuries']),
  groupe('m', ['livre', 'livres'], ['ancien', 'ancienne', 'anciens', 'anciennes']),
  groupe('m', ['sac', 'sacs'], ['lourd', 'lourde', 'lourds', 'lourdes']),
  groupe('m', ['dessin', 'dessins'], ['coloré', 'colorée', 'colorés', 'colorées']),
  groupe('m', ['chemin', 'chemins'], ['étroit', 'étroite', 'étroits', 'étroites']),
  groupe('m', ['gâteau', 'gâteaux'], ['délicieux', 'délicieuse', 'délicieux', 'délicieuses']),
  groupe('m', ['cahier', 'cahiers'], ['neuf', 'neuve', 'neufs', 'neuves']),
  groupe('m', ['volet', 'volets'], ['vert', 'verte', 'verts', 'vertes']),
];

export type Nombre = 'sg' | 'pl';

export interface Determinant {
  readonly nombre: Nombre;
  readonly m: string;
  readonly f: string;
}

export const DETERMINANTS = {
  chaque: { nombre: 'sg', m: 'chaque', f: 'chaque' },
  aucun: { nombre: 'sg', m: 'aucun', f: 'aucune' },
  plusieurs: { nombre: 'pl', m: 'plusieurs', f: 'plusieurs' },
  certains: { nombre: 'pl', m: 'certains', f: 'certaines' },
  quelques: { nombre: 'pl', m: 'quelques', f: 'quelques' },
} as const satisfies Record<string, Determinant>;
export type NomDeterminant = keyof typeof DETERMINANTS;

export const nomAu = (g: Groupe, n: Nombre): string => g.nom[n === 'sg' ? 0 : 1];
export const adjAu = (g: Groupe, genre: Genre, n: Nombre): string =>
  g.adj[(genre === 'm' ? 0 : 1) + (n === 'sg' ? 0 : 2)] ?? g.adj[0];
export const detAu = (d: NomDeterminant, genre: Genre): string => DETERMINANTS[d][genre];
/** « chaque maison ancienne » : le groupe bien accordé. */
export const groupeAccorde = (d: NomDeterminant, g: Groupe): string => {
  const n = DETERMINANTS[d].nombre;
  return `${detAu(d, g.genre)} ${nomAu(g, n)} ${adjAu(g, g.genre, n)}`;
};

// ───────────────────────── 2. Sujet de plusieurs personnes ─────────────────────────

export type Pronom = 'nous' | 'vous' | 'ils' | 'elles';

export interface Sujet {
  readonly texte: string;
  readonly pronom: Pronom;
  /** Sujets plus longs : trois personnes, ordre inhabituel (niveaux 4 et 5). */
  readonly long: boolean;
}

const s = (texte: string, pronom: Pronom, long = false): Sujet => ({ texte, pronom, long });

export const SUJETS: readonly Sujet[] = [
  s('Toi et moi', 'nous'),
  s('Lui et moi', 'nous'),
  s('Mon frère et moi', 'nous'),
  s('Elle et moi', 'nous'),
  s('Mes cousines et moi', 'nous'),
  s('Ton frère et toi', 'vous'),
  s('Toi et lui', 'vous'),
  s('Vous et elle', 'vous'),
  s('Ta voisine et toi', 'vous'),
  s('Toi et tes amis', 'vous'),
  s('Lui et elle', 'ils'),
  s('Mon frère et ma sœur', 'ils'),
  s('Ma sœur et sa copine', 'elles'),
  s('Ton père, ta mère et moi', 'nous', true),
  s('Ma sœur, toi et moi', 'nous', true),
  s('Vous, ton père et moi', 'nous', true),
  s('Mes voisins, leurs enfants et moi', 'nous', true),
  s('Ton cousin, sa mère et toi', 'vous', true),
  s('Vous, votre oncle et votre tante', 'vous', true),
  s('Toi, ta sœur et son ami', 'vous', true),
  s('Le maire, sa fille et le boulanger', 'ils', true),
  s('La directrice et l’infirmière', 'elles', true),
];

export interface VerbeAccord {
  readonly inf: string;
  readonly suite: string;
  /** Six formes (je, tu, il, nous, vous, ils) au présent et au futur. */
  readonly present: readonly string[];
  readonly futur: readonly string[];
}

const regulier = (inf: string, suite: string, terminaisons: readonly string[], radical: string): VerbeAccord => ({
  inf,
  suite,
  present: terminaisons.map((t) => `${radical}${t}`),
  futur: ['ai', 'as', 'a', 'ons', 'ez', 'ont'].map((t) => `${inf}${t}`),
});
const premier = (inf: string, suite: string): VerbeAccord =>
  regulier(inf, suite, ['e', 'es', 'e', 'ons', 'ez', 'ent'], inf.slice(0, -2));

type Irregulier = keyof typeof FORMES_4E;
const irregulier = (inf: Irregulier, suite: string): VerbeAccord => ({
  inf,
  suite,
  present: FORMES_4E[inf].present,
  futur: FORMES_4E[inf].futur,
});

export const VERBES_ACCORD: readonly VerbeAccord[] = [
  premier('chanter', 'dans la chorale'),
  premier('jouer', 'au ballon'),
  premier('préparer', 'le repas'),
  premier('visiter', 'le musée'),
  premier('porter', 'les cartons'),
  premier('aider', 'les nouveaux'),
  irregulier('faire', 'un dessin'),
  irregulier('aller', 'à la piscine'),
  irregulier('prendre', 'le train'),
  irregulier('venir', 'à la fête'),
  irregulier('être', 'en avance'),
  irregulier('avoir', 'raison'),
  irregulier('voir', 'le spectacle'),
];

/** Indice de la personne dans les formes. */
export const PERSONNE_PRONOM: Readonly<Record<Pronom, number>> = { nous: 3, vous: 4, ils: 5, elles: 5 };

// ───────────────────────── 3. Pronom relatif sujet ─────────────────────────

export interface Antecedent {
  /** Début de la phrase, jusqu'à « qui » compris. */
  readonly debut: string;
  readonly mot: string;
  readonly personne: number;
}

const ant = (debut: string, mot: string, personne: number): Antecedent => ({ debut, mot, personne });

/** Antécédents pronoms : niveaux 1 à 3. */
export const ANTECEDENTS: readonly Antecedent[] = [
  ant('C’est moi qui', 'moi', 0),
  ant('C’est toi qui', 'toi', 1),
  ant('C’est lui qui', 'lui', 2),
  ant('C’est elle qui', 'elle', 2),
  ant('C’est nous qui', 'nous', 3),
  ant('C’est vous qui', 'vous', 4),
  ant('Ce sont eux qui', 'eux', 5),
  ant('Ce sont elles qui', 'elles', 5),
];

/** Antécédents plus éloignés ou nominaux : niveaux 4 et 5. */
export const ANTECEDENTS_DIFFICILES: readonly Antecedent[] = [
  ant('Il compte sur moi, qui', 'moi', 0),
  ant('On compte sur toi, qui', 'toi', 1),
  ant('C’est toi, mon ami, qui', 'toi', 1),
  ant('C’est vous, mes voisins, qui', 'vous', 4),
  ant('C’est nous, les élèves, qui', 'nous', 3),
  ant('Voici les enfants qui', 'les enfants', 5),
  ant('Voici la voisine qui', 'la voisine', 2),
  ant('J’ai croisé les musiciens qui', 'les musiciens', 5),
  ant('Elle remercie les voisins qui', 'les voisins', 5),
];

export interface VerbeRelatif {
  readonly inf: string;
  readonly suite: string;
  readonly present: readonly string[];
  readonly futur: readonly string[];
}

export const VERBES_RELATIF: readonly VerbeRelatif[] = [
  premier('chanter', 'dans la chorale'),
  premier('préparer', 'le repas'),
  premier('porter', 'les cartons'),
  premier('fermer', 'la porte'),
  premier('garer', 'le vélo'),
  premier('garder', 'le chien'),
  irregulier('faire', 'la vaisselle'),
  irregulier('aller', 'à la piscine'),
  irregulier('prendre', 'le train'),
  irregulier('venir', 'à la fête'),
  irregulier('être', 'en avance'),
  irregulier('avoir', 'raison'),
];

// ───────────────────────── 4. Participe passé des verbes pronominaux ─────────────────────────

export type Regle = 'essentiel' | 'passif' | 'cod' | 'cod-apres' | 'coi';

/** Participes : masculin singulier, féminin singulier, masculin pluriel, féminin pluriel. */
export const PARTICIPES_PRON = {
  absenter: ['absenté', 'absentée', 'absentés', 'absentées'],
  écrier: ['écrié', 'écriée', 'écriés', 'écriées'],
  souvenir: ['souvenu', 'souvenue', 'souvenus', 'souvenues'],
  repentir: ['repenti', 'repentie', 'repentis', 'repenties'],
  évanouir: ['évanoui', 'évanouie', 'évanouis', 'évanouies'],
  écrouler: ['écroulé', 'écroulée', 'écroulés', 'écroulées'],
  abstenir: ['abstenu', 'abstenue', 'abstenus', 'abstenues'],
  égarer: ['égaré', 'égarée', 'égarés', 'égarées'],
  vendre: ['vendu', 'vendue', 'vendus', 'vendues'],
  jouer: ['joué', 'jouée', 'joués', 'jouées'],
  laver: ['lavé', 'lavée', 'lavés', 'lavées'],
  coiffer: ['coiffé', 'coiffée', 'coiffés', 'coiffées'],
  habiller: ['habillé', 'habillée', 'habillés', 'habillées'],
  blesser: ['blessé', 'blessée', 'blessés', 'blessées'],
  regarder: ['regardé', 'regardée', 'regardés', 'regardées'],
  embrasser: ['embrassé', 'embrassée', 'embrassés', 'embrassées'],
  battre: ['battu', 'battue', 'battus', 'battues'],
  brosser: ['brossé', 'brossée', 'brossés', 'brossées'],
  couper: ['coupé', 'coupée', 'coupés', 'coupées'],
  fouler: ['foulé', 'foulée', 'foulés', 'foulées'],
  écrire: ['écrit', 'écrite', 'écrits', 'écrites'],
  parler: ['parlé', 'parlée', 'parlés', 'parlées'],
  téléphoner: ['téléphoné', 'téléphonée', 'téléphonés', 'téléphonées'],
  sourire: ['souri', 'sourie', 'souris', 'souries'],
  succéder: ['succédé', 'succédée', 'succédés', 'succédées'],
  mentir: ['menti', 'mentie', 'mentis', 'menties'],
  nuire: ['nui', 'nuie', 'nuis', 'nuies'],
} as const;

export type VerbePron = keyof typeof PARTICIPES_PRON;
/** 0 = masculin singulier, 1 = féminin singulier, 2 = masculin pluriel, 3 = féminin pluriel. */
export type Rang = 0 | 1 | 2 | 3;

export interface Pronominale {
  readonly regle: Regle;
  /** Sujet et auxiliaire : « Elle s’est ». */
  readonly debut: string;
  readonly verbe: VerbePron;
  /** Genre et nombre du sujet. */
  readonly sujet: Rang;
  /** Suite de la phrase (espace comprise) et point final. */
  readonly suite: string;
}

const p =
  (regle: Regle) =>
  (debut: string, verbe: VerbePron, sujet: Rang, suite = '.'): Pronominale => ({ regle, debut, verbe, sujet, suite });
const ess = p('essentiel');
const passif = p('passif');
const cod = p('cod');
const apres = p('cod-apres');
const coi = p('coi');

export const PRONOMINALES: readonly Pronominale[] = [
  ess('Ma sœur s’est', 'évanouir', 1, ' de peur.'),
  ess('Les deux randonneuses se sont', 'égarer', 3, ' dans le bois.'),
  ess('Mes frères se sont', 'souvenir', 2, ' de ce voyage.'),
  ess('La directrice s’est', 'absenter', 1, ' une heure.'),
  ess('Les élèves, ravis, se sont', 'écrier', 2, ' : « Bravo ! »'),
  ess('La vieille grange s’est', 'écrouler', 1, ' pendant la tempête.'),
  ess('Les conseillères se sont', 'abstenir', 3, ' au moment du vote.'),
  ess('Elle s’est', 'repentir', 1, ' de sa colère.'),
  ess('Mes cousines se sont', 'souvenir', 3, ' de la chanson.'),
  ess('Les garçons se sont', 'évanouir', 2, ' de chaleur.'),
  passif('La propriété s’est', 'vendre', 1, ' à bas prix.'),
  passif('Les places se sont', 'vendre', 3, ' en une matinée.'),
  passif('Les journaux se sont', 'vendre', 2, ' très vite.'),
  passif('La partie s’est', 'jouer', 1, ' en trois manches.'),
  passif('Les deux rencontres se sont', 'jouer', 3, ' sous la pluie.'),
  cod('Elles se sont', 'laver', 3),
  cod('Mes sœurs se sont', 'habiller', 3, ' en vitesse.'),
  cod('Elle s’est', 'coiffer', 1, ' devant le miroir.'),
  cod('La fillette s’est', 'blesser', 1, ' en tombant.'),
  cod('Les deux amies se sont', 'embrasser', 3, ' à la gare.'),
  cod('Ils se sont', 'battre', 2, ' dans la cour.'),
  cod('Mes voisines se sont', 'regarder', 3, ' avec surprise.'),
  cod('La reine s’est', 'habiller', 1, ' pour la fête.'),
  apres('Elles se sont', 'laver', 3, ' les mains.'),
  apres('Elle s’est', 'brosser', 1, ' les dents.'),
  apres('Mes frères se sont', 'couper', 2, ' les cheveux.'),
  apres('La joueuse s’est', 'fouler', 1, ' la cheville.'),
  apres('Les filles se sont', 'écrire', 3, ' de longues lettres.'),
  apres('Ma sœur s’est', 'couper', 1, ' le doigt.'),
  apres('Les voyageuses se sont', 'laver', 3, ' les pieds.'),
  coi('Elles se sont', 'parler', 3, ' longtemps.'),
  coi('Les deux voisines se sont', 'téléphoner', 3, ' hier.'),
  coi('Les filles se sont', 'sourire', 3, ' de loin.'),
  coi('Les rois se sont', 'succéder', 2, ' sur ce trône.'),
  coi('Elles se sont', 'mentir', 3, ' pendant des jours.'),
  coi('Mes tantes se sont', 'nuire', 3, ' sans le vouloir.'),
];

/** Participe accordé selon la règle : invariable si le COD suit ou si « se » est un COI. */
export const participeAttendu = (x: Pronominale): string => {
  const rang: Rang = x.regle === 'cod-apres' || x.regle === 'coi' ? 0 : x.sujet;
  return PARTICIPES_PRON[x.verbe][rang];
};
