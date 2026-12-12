/**
 * Données du chapitre « Temps composés et voix passive » (4e) : faits cités, formes et phrases écrites pour l'exercice
 * (aucun prénom). Les formes conjuguées viennent des tables relevées sur les pages de conjugaison du CNRTL (chapitres
 * précédents) ; chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte.
 */
import type { Sens } from '../types.ts';
import {
  accorde,
  auxiliaireDe6,
  conditionnels,
  participeSeul,
  type SujetC,
  type VerbeCompose,
} from './conjugaison-6e.donnees.ts';
import { passeSimple } from './passe-simple.donnees.ts';
import type { Fait } from './phrases.donnees.ts';
import { PERSONNES, forme, sourceDe, type Personne, type Verbe } from './present.donnees.ts';
import { conjugue } from './temps.donnees.ts';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const gram = fait('eduscol-grammaire-francais');
const passif = fait('academie-passif');

// ───────────────────────── Temps composés ─────────────────────────

export type Temps4 = 'plus-que-parfait' | 'passé antérieur' | 'futur antérieur' | 'conditionnel passé';
export const TEMPS4: readonly Temps4[] = [
  'plus-que-parfait',
  'passé antérieur',
  'futur antérieur',
  'conditionnel passé',
];

type Auxiliaire = 'être' | 'avoir';

/** Le temps simple de l’auxiliaire. */
export const TEMPS_AUXILIAIRE: Readonly<Record<Temps4, string>> = {
  'plus-que-parfait': 'à l’imparfait',
  'passé antérieur': 'au passé simple',
  'futur antérieur': 'au futur',
  'conditionnel passé': 'au conditionnel présent',
};

/** Auxiliaire conjugué au temps simple qui forme le temps composé. */
export function auxiliaire4(t: Temps4, aux: Auxiliaire, p: Personne): string {
  switch (t) {
    case 'plus-que-parfait':
      return conjugue('imparfait', aux, p);
    case 'passé antérieur':
      return passeSimple(aux, p);
    case 'futur antérieur':
      return conjugue('futur', aux, p);
    case 'conditionnel passé':
      return conditionnels(aux, p)[0] ?? '';
  }
}

/** Groupe verbal d’un temps composé : « avait chanté », « furent parties ». */
export const compose4 = (t: Temps4, v: VerbeCompose, s: SujetC): string =>
  `${auxiliaire4(t, auxiliaireDe6(v), s.personne)} ${accorde(v, s)}`;

export const REGULIERS_AVOIR: readonly VerbeCompose[] = [
  'chanter',
  'jouer',
  'parler',
  'danser',
  'regarder',
  'écouter',
  'dessiner',
  'porter',
  'trouver',
  'finir',
  'choisir',
  'remplir',
  'réussir',
];
export const IRREGULIERS_AVOIR: readonly VerbeCompose[] = ['faire', 'dire', 'voir', 'prendre'];
export const ETRE4: readonly VerbeCompose[] = ['aller', 'venir', 'partir', 'arriver', 'tomber', 'rester'];

export const FINS4: Readonly<Record<string, string>> = {
  chanter: 'une chanson',
  jouer: 'au ballon',
  parler: 'au voisin',
  danser: 'dans la cour',
  regarder: 'les étoiles',
  écouter: 'le conteur',
  dessiner: 'un dragon',
  porter: 'le panier',
  trouver: 'la clé',
  finir: 'le puzzle',
  choisir: 'un livre',
  remplir: 'la gourde',
  réussir: 'le tour',
  faire: 'un gâteau',
  dire: 'la vérité',
  voir: 'la mer',
  prendre: 'le bus',
  aller: 'à la plage',
  venir: 'à la fête',
  partir: 'en voyage',
  arriver: 'au sommet',
  tomber: 'dans la neige',
  rester: 'au refuge',
};

const sujet = (texte: string, personne: Personne, genre: 'm' | 'f' = 'm'): SujetC => ({ texte, personne, genre });

/** Sujets des verbes avec « avoir » ; « je » est écarté pour éviter l’élision dans les trous. */
export const SUJETS_AVOIR: readonly SujetC[] = [
  sujet('tu', 'tu'),
  sujet('il', 'il'),
  sujet('elle', 'il', 'f'),
  sujet('nous', 'nous'),
  sujet('vous', 'vous'),
  sujet('ils', 'ils'),
  sujet('elles', 'ils', 'f'),
];
/** Troisièmes personnes : seules à donner un genre sans ambiguïté avec « être ». */
export const SUJETS_ETRE: readonly SujetC[] = [
  sujet('il', 'il'),
  sujet('elle', 'il', 'f'),
  sujet('ils', 'ils'),
  sujet('elles', 'ils', 'f'),
  sujet('la voyageuse', 'il', 'f'),
  sujet('les cousines', 'ils', 'f'),
];

/** « Dès que » s’élide devant « il » et « elle ». */
export const queDevant = (s: string): string => (/^(?:il|elle)/u.test(s) ? `qu’${s}` : `que ${s}`);

// ───────────────────────── Faits des temps composés ─────────────────────────

const NOM_SIMPLE: Readonly<Record<Temps4, string>> = {
  'plus-que-parfait': 'imparfait',
  'passé antérieur': 'passé simple',
  'futur antérieur': 'futur',
  'conditionnel passé': 'conditionnel présent',
};

/** Formes des auxiliaires, relevées sur leur page de conjugaison. */
const AUXILIAIRES: readonly Fait[] = TEMPS4.flatMap((t) =>
  (['avoir', 'être'] as const).map((aux): Fait => ({
    id: `f4-aux-${aux}-${NOM_SIMPLE[t]}`,
    source: sourceDe(aux as Verbe),
    citation: PERSONNES.map((p) => auxiliaire4(t, aux, p)).join(' … '),
  })),
);

export const faitsAuxiliaires = (t: Temps4): string[] =>
  (['avoir', 'être'] as const).map((aux) => `f4-aux-${aux}-${NOM_SIMPLE[t]}`);

const REGLES: readonly Fait[] = [
  prog(
    'f4-temps-programme',
    'Découvrir, comprendre et mémoriser les éléments qui caractérisent les temps composés (plus-que-parfait, passé antérieur, futur antérieur et conditionnel passé de l’indicatif).',
  ),
  prog(
    'f4-identifier-programme',
    'Identifier la morphologie du plus-que-parfait, du passé antérieur, du futur antérieur et du conditionnel dans un texte, en explicitant sa démarche.',
  ),
  prog(
    'f4-participes-programme',
    'Mémoriser les particularités orthographiques des participes passés en -é, -i, -u ainsi que les formes avec une consonne finale muette.',
  ),
  prog('f4-passive-programme', 'Comprendre la construction de la voix passive.'),
  gram('f4-formation', 'formé au moyen de l’auxiliaire être ou avoir et du participe passé'),
  gram('f4-pqp-modele', 'Plus-que-parfait : j’avais parlé ; j’étais sorti(e)'),
  gram('f4-pa-modele', 'Passé antérieur : j’eus parlé ; je fus sorti(e)'),
  gram('f4-fa-modele', 'Futur antérieur : j’aurai parlé ; je serai sorti(e)'),
  gram('f4-cp-modele', 'Conditionnel passé : j’aurais parlé ; je serais sorti(e)'),
  fait('academie-plus-que-parfait')(
    'f4-pqp-formation',
    "Le plus-que-parfait est formé de l'auxiliaire être ou avoir à l'imparfait et du participe passé",
  ),
  fait('academie-plus-que-parfait')(
    'f4-pqp-sens',
    "Temps composé, qui présente une action achevée au moment de l'énonciation et antérieure à une autre action, elle-même située dans le passé et prise comme point de référence.",
  ),
  fait('academie-plus-que-parfait')('f4-pqp-prononciation', 'PLUS-QUE-PARFAIT (s se fait généralement entendre)'),
  fait('academie-anterieur')(
    'f4-pa-sens',
    "Passé antérieur, temps de la conjugaison qui exprime l'antériorité d'une action par rapport à une autre, elle-même passée.",
  ),
  gram(
    'f4-pa-latin',
    'le français s’est doté de trois temps du passé (passé simple, passé composé, passé antérieur) là où le latin n’en possédait qu’un (le parfait)',
  ),
  fait('academie-futur')(
    'f4-fa-sens',
    "Futur antérieur, temps composé de l'indicatif, qui exprime l'antériorité d'une action à venir par rapport à un moment ou à une action futurs",
  ),
  gram(
    'f4-fa-conjecture',
    'Pourquoi n’est-elle pas encore arrivée ? Elle aura raté son train, sans doute. (valeur de conjecture)',
  ),
  gram('f4-cp-hypothese', 'Si j’avais pu, je serais venu'),
  gram(
    'f4-cp-irreel',
    'le conditionnel s’emploie pour indiquer la conséquence d’une hypothèse exclue dans le présent (irréel du présent : Si je le pouvais, je viendrais) ou exclue dans le passé (irréel du passé : Si j’avais pu, je serais venu)',
  ),
  gram('f4-cond-latin', 'le conditionnel, inconnu du latin, voit ses emplois exprimés notamment par le subjonctif'),
  gram('f4-participe-accompli', 'le participe passé qu’elle est accomplie'),
  gram(
    'f4-participe-emploi',
    'le participe est utilisé pour former les formes composées des temps du verbe (Elle a chanté ; Elle est partie) ainsi que le passif',
  ),
  gram(
    'f4-passive-phrase',
    'La phrase de forme passive est une phrase dont le verbe principal est employé à la voix passive.',
  ),
  gram(
    'f4-passive-transitif',
    'Seuls les verbes transitifs directs, c’est-à-dire se construisant avec un complément d’objet direct, sont susceptibles d’être employés à la fois à la voix active et à la voix passive',
  ),
  gram('f4-passive-agent', 'il correspond au sujet de la phrase active correspondante'),
  gram('f4-passive-latin', 'la forme passive est bien plus présente en latin qu’elle ne l’est en français'),
  passif(
    'f4-passive-sens',
    "Voix passive, ensemble des formes que peut prendre le verbe dans une phrase où le sujet grammatical n'accomplit pas l'action mais la subit.",
  ),
  passif('f4-passive-formes', "Les formes passives sont composées de l'auxiliaire être et du participe passé."),
  passif('f4-passive-complement', "Le complément d'agent d'un verbe au passif est introduit par « de » ou « par »"),
];

// ───────────────────────── Participes passés ─────────────────────────

export type Fin = '-é' | '-i' | '-u' | '-s' | '-t';

export interface Participe {
  readonly verbe: string;
  readonly source: string;
  readonly masculin: string;
  readonly feminin: string;
  readonly fin: Fin;
  readonly avant: string;
  readonly apres: string;
  /** Écritures fautives, toutes refusées dans cette phrase. */
  readonly fautes: readonly [string, string, string];
}

const pp = (
  [verbe, id]: readonly [string, string],
  [masculin, feminin]: readonly [string, string],
  [avant, apres]: readonly [string, string],
  fautes: readonly [string, string, string],
): Participe => ({
  verbe,
  source: `cnrtl-conj-${id}`,
  masculin,
  feminin,
  fin: `-${masculin.slice(-1)}` as Fin,
  avant,
  apres,
  fautes,
});

export const PARTICIPES: readonly Participe[] = [
  pp(['chanter', 'chanter'], ['chanté', 'chantée'], ['Il a', 'en chœur.'], ['chantai', 'chanter', 'chantez']),
  pp(['regarder', 'regarder'], ['regardé', 'regardée'], ['Elle a', 'la carte.'], ['regardai', 'regarder', 'regardez']),
  pp(['écouter', 'ecouter'], ['écouté', 'écoutée'], ['Il a', 'le conte.'], ['écoutai', 'écouter', 'écoutez']),
  pp(['jouer', 'jouer'], ['joué', 'jouée'], ['Elle a', 'une scène.'], ['jouai', 'jouer', 'jouez']),
  pp(['rester', 'rester'], ['resté', 'restée'], ['Il est', 'au refuge.'], ['restai', 'rester', 'restés']),
  pp(['arriver', 'arriver'], ['arrivé', 'arrivée'], ['Il est', 'à midi.'], ['arrivai', 'arriver', 'arrivés']),
  pp(['naître', 'naitre'], ['né', 'née'], ['Il est', 'en été.'], ['nait', 'nés', 'naître']),
  pp(['finir', 'finir'], ['fini', 'finie'], ['Elle a', 'son dessin.'], ['finit', 'finis', 'finir']),
  pp(['choisir', 'choisir'], ['choisi', 'choisie'], ['Il a', 'un roman.'], ['choisit', 'choisis', 'choisir']),
  pp(['partir', 'partir'], ['parti', 'partie'], ['Il est', 'tôt.'], ['partit', 'partis', 'partir']),
  pp(['dormir', 'dormir'], ['dormi', 'dormie'], ['Il a', 'au refuge.'], ['dormit', 'dormis', 'dormir']),
  pp(['servir', 'servir'], ['servi', 'servie'], ['Elle a', 'le dîner.'], ['servit', 'servis', 'servir']),
  pp(['sentir', 'sentir'], ['senti', 'sentie'], ['Il a', 'la fumée.'], ['sentit', 'sentis', 'sentir']),
  pp(
    ['cueillir', 'cueillir'],
    ['cueilli', 'cueillie'],
    ['Elle a', 'des cerises.'],
    ['cueillit', 'cueillis', 'cueillir'],
  ),
  pp(['sortir', 'sortir'], ['sorti', 'sortie'], ['Il est', 'du musée.'], ['sortit', 'sortis', 'sortir']),
  pp(['voir', 'voir'], ['vu', 'vue'], ['Elle a', 'la mer.'], ['vut', 'vus', 'voir']),
  pp(['venir', 'venir'], ['venu', 'venue'], ['Il est', 'à pied.'], ['venut', 'venus', 'venir']),
  pp(['tenir', 'tenir'], ['tenu', 'tenue'], ['Il a', 'la corde.'], ['tenut', 'tenus', 'tenir']),
  pp(['courir', 'courir'], ['couru', 'courue'], ['Elle a', 'dans le parc.'], ['courut', 'courus', 'courir']),
  pp(['savoir', 'savoir'], ['su', 'sue'], ['Il a', 'la réponse.'], ['sut', 'sus', 'savoir']),
  pp(['recevoir', 'recevoir'], ['reçu', 'reçue'], ['Elle a', 'une lettre.'], ['reçut', 'reçus', 'recevoir']),
  pp(['croire', 'croire'], ['cru', 'crue'], ['Il a', 'cette histoire.'], ['crut', 'crus', 'croire']),
  pp(['attendre', 'attendre'], ['attendu', 'attendue'], ['Elle a', 'le car.'], ['attendut', 'attendus', 'attendre']),
  pp(['perdre', 'perdre'], ['perdu', 'perdue'], ['Il a', 'sa clé.'], ['perdut', 'perdus', 'perdre']),
  pp(['rendre', 'rendre'], ['rendu', 'rendue'], ['Elle a', 'le livre.'], ['rendut', 'rendus', 'rendre']),
  pp(['prendre', 'prendre'], ['pris', 'prise'], ['Il a', 'le bus.'], ['pri', 'prit', 'prendu']),
  pp(['apprendre', 'apprendre'], ['appris', 'apprise'], ['Elle a', 'la leçon.'], ['appri', 'apprit', 'apprendu']),
  pp(
    ['comprendre', 'comprendre'],
    ['compris', 'comprise'],
    ['Il a', 'la consigne.'],
    ['compri', 'comprit', 'comprendu'],
  ),
  pp(['mettre', 'mettre'], ['mis', 'mise'], ['Elle a', 'son manteau.'], ['mi', 'mit', 'mettu']),
  pp(['promettre', 'promettre'], ['promis', 'promise'], ['Il a', 'une visite.'], ['promi', 'promit', 'promettu']),
  pp(['permettre', 'permettre'], ['permis', 'permise'], ['Elle a', 'la sortie.'], ['permi', 'permit', 'permettu']),
  pp(['asseoir', 'asseoir'], ['assis', 'assise'], ['Il est', 'sur un banc.'], ['assi', 'assit', 'asseyé']),
  pp(
    ['inclure', 'inclure'],
    ['inclus', 'incluse'],
    ['Elle a', 'une carte dans le dossier.'],
    ['inclu', 'inclut', 'inclué'],
  ),
  pp(['faire', 'faire'], ['fait', 'faite'], ['Il a', 'un gâteau.'], ['fai', 'fais', 'faire']),
  pp(['dire', 'dire'], ['dit', 'dite'], ['Elle a', 'la vérité.'], ['di', 'dis', 'dire']),
  pp(['écrire', 'ecrire'], ['écrit', 'écrite'], ['Il a', 'une lettre.'], ['écri', 'écris', 'écrire']),
  pp(['conduire', 'conduire'], ['conduit', 'conduite'], ['Elle a', 'le tracteur.'], ['condui', 'conduis', 'conduire']),
  pp(
    ['construire', 'construire'],
    ['construit', 'construite'],
    ['Il a', 'une cabane.'],
    ['construi', 'construis', 'construire'],
  ),
  pp(['peindre', 'peindre'], ['peint', 'peinte'], ['Elle a', 'un mur.'], ['pein', 'peins', 'peindu']),
  pp(['craindre', 'craindre'], ['craint', 'crainte'], ['Il a', 'l’orage.'], ['crain', 'crains', 'craindu']),
  pp(['éteindre', 'eteindre'], ['éteint', 'éteinte'], ['Elle a', 'la lampe.'], ['étein', 'éteins', 'éteindu']),
  pp(['joindre', 'joindre'], ['joint', 'jointe'], ['Il a', 'une photo.'], ['join', 'joins', 'joindu']),
  pp(['ouvrir', 'ouvrir'], ['ouvert', 'ouverte'], ['Elle a', 'la porte.'], ['ouver', 'ouvers', 'ouvri']),
  pp(['offrir', 'offrir'], ['offert', 'offerte'], ['Il a', 'des fleurs.'], ['offer', 'offers', 'offri']),
  pp(['couvrir', 'couvrir'], ['couvert', 'couverte'], ['Elle a', 'le cahier.'], ['couver', 'couvers', 'couvri']),
  pp(
    ['découvrir', 'decouvrir'],
    ['découvert', 'découverte'],
    ['Il a', 'un trésor.'],
    ['découver', 'découvers', 'découvri'],
  ),
];

const PARTICIPES_FAITS: readonly Fait[] = PARTICIPES.map((p): Fait => ({
  id: `f4-pp-${p.verbe}`,
  source: p.source,
  citation: `${p.masculin} … ${p.feminin}`,
}));

/** Pages de conjugaison des verbes des temps composés (participe passé). */
export const sourcesVerbes = (verbes: readonly VerbeCompose[]): Fait[] =>
  verbes.map((v) => ({ id: `f4-verbe-${v}`, source: sourceDe(v as Verbe), citation: participeSeul(v) }));

export const FAITS_TEMPS_PASSIF_4E: readonly Fait[] = [...REGLES, ...AUXILIAIRES, ...PARTICIPES_FAITS];

export const faitTemps4e = (id: string): Fait => {
  const x = FAITS_TEMPS_PASSIF_4E.find((y) => y.id === id);
  if (!x) throw new Error(`fait inconnu : ${id}`);
  return x;
};
export const faitsTemps4e = (...ids: readonly string[]): Fait[] => ids.map(faitTemps4e);

/** Formes du présent des auxiliaires : sert aux pièges du passé composé. */
export const passeCompose4 = (v: VerbeCompose, s: SujetC): string =>
  `${forme(auxiliaireDe6(v), s.personne)} ${accorde(v, s)}`;

const sens = (type: Sens['type'], text: string, f: string): Sens => {
  const { source, citation } = faitTemps4e(f);
  return { type, text, source, citation };
};

export const SENS_TEMPS_4E = {
  pqp: [
    sens(
      'savais-tu',
      'Dans « plus-que-parfait », le « s » de « plus » se fait généralement entendre.',
      'f4-pqp-prononciation',
    ),
  ],
  pa: [
    sens('histoire', 'Le latin avait un seul « parfait » ; le français s’est doté du passé antérieur.', 'f4-pa-latin'),
  ],
  fa: [
    sens(
      'usage',
      '« Elle aura raté son train » : le futur antérieur peut dire ce que tu supposes.',
      'f4-fa-conjecture',
    ),
  ],
  cp: [sens('histoire', 'Le latin ne connaissait pas le conditionnel que le français utilise.', 'f4-cond-latin')],
  participes: [sens('savais-tu', 'Le participe passé indique qu’une action est accomplie.', 'f4-participe-accompli')],
  passive: [sens('histoire', 'La forme passive est bien plus présente en latin qu’en français.', 'f4-passive-latin')],
} as const;

// ───────────────────────── Voix passive ─────────────────────────

export type TempsVoix = 'présent' | 'imparfait' | 'futur' | 'passé composé';
export const TEMPS_VOIX: readonly TempsVoix[] = ['présent', 'imparfait', 'futur', 'passé composé'];

export interface Action {
  readonly agent: string;
  readonly agentPluriel: boolean;
  readonly patient: string;
  readonly genre: 'm' | 'f';
  readonly pluriel: boolean;
  /** Infinitif d’un verbe en -er régulier. */
  readonly verbe: string;
}

const ac = (agent: string, verbe: string, patient: string, genre: 'm' | 'f'): Action => ({
  agent,
  agentPluriel: agent.startsWith('les '),
  patient,
  genre,
  pluriel: patient.startsWith('les '),
  verbe,
});

export const ACTIONS: readonly Action[] = [
  ac('le jardinier', 'arroser', 'les roses', 'f'),
  ac('le mécanicien', 'réparer', 'la voiture', 'f'),
  ac('la cuisinière', 'préparer', 'le repas', 'm'),
  ac('les élèves', 'décorer', 'la salle', 'f'),
  ac('le maire', 'planter', 'les arbres', 'm'),
  ac('la classe', 'visiter', 'le musée', 'm'),
  ac('les pompiers', 'laver', 'la façade', 'f'),
  ac('la gardienne', 'fermer', 'les portes', 'f'),
  ac('le facteur', 'porter', 'les colis', 'm'),
  ac('le menuisier', 'réparer', 'la table', 'f'),
  ac('les jardiniers', 'planter', 'les haies', 'f'),
  ac('le guide', 'présenter', 'les tableaux', 'm'),
];

const radical = (v: string): string => v.slice(0, -2);
const participeEr = (v: string): string => `${radical(v)}é`;

/** Verbe actif : accordé avec l’agent. */
export function actif(a: Action, t: TempsVoix): string {
  const pl = a.agentPluriel;
  switch (t) {
    case 'présent':
      return `${radical(a.verbe)}${pl ? 'ent' : 'e'}`;
    case 'imparfait':
      return `${radical(a.verbe)}${pl ? 'aient' : 'ait'}`;
    case 'futur':
      return `${a.verbe}${pl ? 'ont' : 'a'}`;
    case 'passé composé':
      return `${pl ? 'ont' : 'a'} ${participeEr(a.verbe)}`;
  }
}

const ETRE_VOIX: Readonly<Record<TempsVoix, readonly [string, string]>> = {
  présent: ['est', 'sont'],
  imparfait: ['était', 'étaient'],
  futur: ['sera', 'seront'],
  'passé composé': ['a été', 'ont été'],
};

export const etreVoix = (pluriel: boolean, t: TempsVoix): string => ETRE_VOIX[t][pluriel ? 1 : 0];

/** Participe passé accordé avec le sujet de la phrase passive. */
export const participeVoix = (a: Action, pluriel = a.pluriel, genre = a.genre): string =>
  `${participeEr(a.verbe)}${genre === 'f' ? 'e' : ''}${pluriel ? 's' : ''}`;

export const majuscule = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export const phraseActive = (a: Action, t: TempsVoix): string => `${majuscule(a.agent)} ${actif(a, t)} ${a.patient}.`;
export const verbePassif = (a: Action, t: TempsVoix): string => `${etreVoix(a.pluriel, t)} ${participeVoix(a)}`;
export const phrasePassive = (a: Action, t: TempsVoix): string =>
  `${majuscule(a.patient)} ${verbePassif(a, t)} par ${a.agent}.`;

/** Une phrase d’un court texte : son repère de temps, son temps et l’action. */
export interface PhraseSuivie {
  readonly repere: string;
  readonly temps: TempsVoix;
  readonly action: Action;
}

const ph = (repere: string, temps: TempsVoix, action: Action): PhraseSuivie => ({ repere, temps, action });

/** Textes du niveau 5 : trois phrases liées, trois temps et trois accords différents. */
export const TEXTES_PASSIFS: readonly { readonly titre: string; readonly phrases: readonly PhraseSuivie[] }[] = [
  {
    titre: 'La fête de l’école',
    phrases: [
      ph('Hier', 'passé composé', ac('les élèves', 'décorer', 'la salle', 'f')),
      ph('Ce matin', 'présent', ac('le cuisinier', 'préparer', 'les gâteaux', 'm')),
      ph('Ce soir', 'futur', ac('la directrice', 'présenter', 'le spectacle', 'm')),
    ],
  },
  {
    titre: 'Le parc',
    phrases: [
      ph('L’an dernier', 'passé composé', ac('les jardiniers', 'planter', 'les haies', 'f')),
      ph('Aujourd’hui', 'présent', ac('le voisin', 'admirer', 'le massif', 'm')),
      ph('Au printemps prochain', 'futur', ac('la mairie', 'planter', 'les arbustes', 'm')),
    ],
  },
  {
    titre: 'Le vieux musée',
    phrases: [
      ph('Autrefois', 'imparfait', ac('le gardien', 'fermer', 'les portes', 'f')),
      ph('Aujourd’hui', 'présent', ac('la guide', 'présenter', 'les tableaux', 'm')),
      ph('L’été prochain', 'futur', ac('les ouvriers', 'réparer', 'la toiture', 'f')),
    ],
  },
  {
    titre: 'La course',
    phrases: [
      ph('Ce matin', 'passé composé', ac('le maire', 'donner', 'le signal', 'm')),
      ph('En ce moment', 'présent', ac('les spectateurs', 'encourager', 'les coureuses', 'f')),
      ph('Ce soir', 'futur', ac('la mairie', 'récompenser', 'les gagnants', 'm')),
    ],
  },
  {
    titre: 'La maison',
    phrases: [
      ph('Autrefois', 'imparfait', ac('un fermier', 'habiter', 'la maison', 'f')),
      ph('Le mois dernier', 'passé composé', ac('les peintres', 'décorer', 'les chambres', 'f')),
      ph('Bientôt', 'futur', ac('mes voisins', 'louer', 'le grenier', 'm')),
    ],
  },
  {
    titre: 'Le port',
    phrases: [
      ph('Avant', 'imparfait', ac('les pêcheurs', 'réparer', 'les filets', 'm')),
      ph('Aujourd’hui', 'présent', ac('une entreprise', 'fabriquer', 'les voiles', 'f')),
      ph('Demain', 'futur', ac('le capitaine', 'laver', 'le pont', 'm')),
    ],
  },
  {
    titre: 'Au restaurant',
    phrases: [
      ph('Hier', 'passé composé', ac('la serveuse', 'dresser', 'les tables', 'f')),
      ph('Maintenant', 'présent', ac('le chef', 'préparer', 'la sauce', 'f')),
      ph('Tout à l’heure', 'futur', ac('les clients', 'goûter', 'les plats', 'm')),
    ],
  },
];

/** Phrases avec « être » qui ne sont pas passives : le sujet fait l’action. */
export const NON_PASSIVES: readonly string[] = [
  'Le train est arrivé à midi.',
  'La voisine est partie ce matin.',
  'Les élèves sont restés dans la cour.',
  'Le chat est tombé du mur.',
  'La capitaine est venue à pied.',
  'Les oiseaux sont revenus au printemps.',
];
