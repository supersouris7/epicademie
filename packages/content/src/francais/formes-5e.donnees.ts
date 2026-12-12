/**
 * Données du chapitre « Formes verbales » (5e) : faits cités et phrases écrites pour l'exercice (aucun prénom). Les
 * formes conjuguées viennent des tables relevées sur les pages de conjugaison du CNRTL (chapitres précédents).
 */
import type { Sens } from '../types.ts';
import {
  composeAu,
  conditionnels,
  imperatifs,
  participeSeul,
  accorde,
  auxiliaireDe6,
  type PersonneImp,
  type SujetC,
  type VerbeCompose,
} from './conjugaison-6e.donnees.ts';
import { passeSimple } from './passe-simple.donnees.ts';
import type { Fait } from './phrases.donnees.ts';
import { forme, sourceDe, type Personne, type Verbe } from './present.donnees.ts';
import { conjugue } from './temps.donnees.ts';

const PROGRAMME = 'francais-cycle4-2026';
const GRAMMAIRE = 'eduscol-grammaire-francais';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait(PROGRAMME);
const gram = fait(GRAMMAIRE);
const anterieur = fait('academie-anterieur');

const REGLES: readonly Fait[] = [
  prog(
    'v5-forme',
    'Découvrir, comprendre et mémoriser les éléments qui constituent une forme verbale : radical verbal et terminaison (marques de temps et de personne).',
  ),
  prog(
    'v5-temps',
    'Comprendre la morphologie des temps simples (présent, futur simple, imparfait, passé simple de l’indicatif, conditionnel et présent de l’impératif) et des temps composés (passé composé et plus-que-parfait de l’indicatif).',
  ),
  prog('v5-anterieurs', 'Conjuguer un verbe par imitation, au passé antérieur et au futur antérieur de l’indicatif.'),
  prog(
    'v5-variation',
    'Consolider la conjugaison des verbes réguliers et des principaux verbes irréguliers en fonction de la variation de leur radical.',
  ),
  gram(
    'v5-radical',
    'le radical contient le sens lexical stable du verbe. Par exemple, pour le verbe chanter, le radical est chant-',
  ),
  gram(
    'v5-desinence',
    'la désinence est le morphème, placé à droite du radical, qui varie selon le temps, le mode et la personne du verbe.',
  ),
  gram('v5-terminaison', 'Dans la pratique de classe, le terme « désinence » peut être remplacé par « terminaison ».'),
  gram(
    'v5-marques',
    'dans ils chantaient, la désinence -aient comporte une marque de temps -ai- (que l’on retrouve dans je chantais, il chantait, etc.) et une marque de personne -ent',
  ),
  gram(
    'v5-deux-radicaux',
    'verbes à deux radicaux : par exemple, lire (radical li- dans je lis, tu lis, etc. ; radical lis- dans nous lisons, vous lisez, etc.)',
  ),
  gram(
    'v5-plus-radicaux',
    'verbes à plus de trois radicaux : auxiliaires être et avoir ; savoir, pouvoir, aller, etc.',
  ),
  gram(
    'v5-ancien-parler',
    'le verbe parler, issu du verbe latin parabolare, qui se conjuguait sur un seul radical, a abouti en ancien français à une conjugaison sur deux radicaux, parl- et parol-',
  ),
  gram('v5-imp-ordre', 'L’impératif est le mode utilisé pour donner un ordre.'),
  gram(
    'v5-imp-s',
    'Une erreur fréquemment commise en français consiste à ajouter un -s à la deuxième personne du singulier des verbes du premier groupe conjugués à l’impératif.',
  ),
  gram(
    'v5-cond',
    'le conditionnel, en dépit d’une tradition encore vivace, doit bien être considéré comme un temps de l’indicatif.',
  ),
  gram('v5-compose', 'formé au moyen de l’auxiliaire être ou avoir et du participe passé'),
  gram('v5-pc', 'Passé composé : j’ai parlé ; je suis sorti(e)'),
  gram('v5-pqp', 'Plus-que-parfait : j’avais parlé ; j’étais sorti(e)'),
  gram('v5-pa', 'Passé antérieur : j’eus parlé ; je fus sorti(e)'),
  gram('v5-fa', 'Futur antérieur : j’aurai parlé ; je serai sorti(e)'),
  gram('v5-accompli', 'les temps composés signifient l’aspect accompli des temps simples'),
  anterieur(
    'v5-pa-sens',
    "Passé antérieur, temps de la conjugaison qui exprime l'antériorité d'une action par rapport à une autre, elle-même passée.",
  ),
  anterieur(
    'v5-fa-sens',
    "Futur antérieur, temps de la conjugaison qui exprime l'antériorité d'une action future par rapport à une autre action future",
  ),
];

export const FAITS_FORMES_5E: readonly Fait[] = REGLES;

export const faitFormes = (id: string): Fait => {
  const x = FAITS_FORMES_5E.find((y) => y.id === id);
  if (!x) throw new Error(`fait inconnu : ${id}`);
  return x;
};

export const sourcesFormes = (faits: readonly string[], verbes: readonly string[]): string[] => [
  ...new Set([PROGRAMME, ...faits.map((id) => faitFormes(id).source), ...verbes.map((v) => sourceDe(v as Verbe))]),
];

// ───────────────────────── Verbes et temps ─────────────────────────

export type TempsSimple5 =
  'présent' | 'imparfait' | 'futur simple' | 'passé simple' | 'conditionnel présent' | 'impératif présent';

/** Temps de l'indicatif (le conditionnel présent en fait partie), sans l'impératif. */
export const INDICATIF: readonly TempsSimple5[] = [
  'présent',
  'imparfait',
  'futur simple',
  'passé simple',
  'conditionnel présent',
];

export const REGULIERS_ER5 = [
  'chanter',
  'jouer',
  'parler',
  'danser',
  'marcher',
  'sauter',
  'regarder',
  'écouter',
  'dessiner',
  'porter',
  'trouver',
  'aimer',
] as const;
export const REGULIERS_IR5 = [
  'finir',
  'choisir',
  'remplir',
  'rougir',
  'réussir',
  'applaudir',
  'bondir',
  'obéir',
] as const;
export const IRREGULIERS5 = [
  'être',
  'avoir',
  'faire',
  'aller',
  'dire',
  'venir',
  'pouvoir',
  'voir',
  'vouloir',
  'prendre',
] as const;
export const TOUS5 = [...REGULIERS_ER5, ...REGULIERS_IR5, ...IRREGULIERS5] as const;

export type Verbe5 = (typeof TOUS5)[number];
export type VerbeEr5 = (typeof REGULIERS_ER5)[number];

export const PERSONNES_IMP5: readonly PersonneImp[] = ['tu', 'nous', 'vous'];

/** Écritures justes (la première est affichée). « pouvoir » n'a pas d'impératif. */
export function formes5(t: TempsSimple5, v: Verbe5, p: Personne): string[] {
  switch (t) {
    case 'présent':
      return v === 'pouvoir' && p === 'je' ? ['peux', 'puis'] : [forme(v, p)];
    case 'imparfait':
      return [conjugue('imparfait', v, p)];
    case 'futur simple':
      return [conjugue('futur', v, p)];
    case 'passé simple':
      return [passeSimple(v, p)];
    case 'conditionnel présent':
      return conditionnels(v, p);
    case 'impératif présent':
      if (v === 'pouvoir') throw new Error('pas d’impératif : pouvoir');
      return imperatifs(v, p as PersonneImp);
  }
}
export const forme5 = (t: TempsSimple5, v: Verbe5, p: Personne): string => formes5(t, v, p)[0] ?? '';

// ───────────────────────── Temps composés ─────────────────────────

export type TempsCompose5 = 'passé composé' | 'plus-que-parfait' | 'passé antérieur' | 'futur antérieur';

/** Auxiliaire (au temps voulu) suivi du participe passé, accordé avec « être ». */
export function compose5(t: TempsCompose5, v: VerbeCompose, s: SujetC): string {
  if (t === 'passé composé' || t === 'plus-que-parfait') return composeAu(t, v, s);
  const aux = auxiliaireDe6(v);
  const auxiliaire = t === 'passé antérieur' ? passeSimple(aux, s.personne) : conjugue('futur', aux, s.personne);
  return `${auxiliaire} ${accorde(v, s)}`;
}
export const participe5 = participeSeul;

export const VERBES_AVOIR5: readonly VerbeCompose[] = [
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
  'faire',
  'dire',
  'voir',
  'prendre',
];
export const VERBES_ETRE5: readonly VerbeCompose[] = ['aller', 'venir', 'partir', 'arriver', 'tomber', 'rester'];

/** Fin de phrase qui convient au verbe, avec tous les sujets. */
export const FINS5: Record<string, string> = {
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

// ───────────────────────── Verbes irréguliers : formes fautives ─────────────────────────

/** Erreurs typiques au présent : un radical d'une autre personne ou une terminaison régulière. */
export const FAUTES_PRESENT: readonly (readonly [Verbe5, Personne, readonly [string, string]])[] = [
  ['venir', 'ils', ['venent', 'viennont']],
  ['venir', 'nous', ['viennons', 'vienons']],
  ['prendre', 'ils', ['prendent', 'prennont']],
  ['prendre', 'nous', ['prennons', 'prendons']],
  ['faire', 'vous', ['faisez', 'faitez']],
  ['faire', 'ils', ['faisent', 'faient']],
  ['dire', 'vous', ['disez', 'ditez']],
  ['pouvoir', 'ils', ['pouvent', 'peuvont']],
  ['pouvoir', 'nous', ['peuvons', 'pouvont']],
  ['vouloir', 'ils', ['voulent', 'veulont']],
  ['vouloir', 'nous', ['veulons', 'voulont']],
  ['aller', 'nous', ['vons', 'allont']],
  ['aller', 'ils', ['allent', 'allont']],
  ['voir', 'nous', ['voions', 'voiyons']],
  ['voir', 'ils', ['voyent', 'voivent']],
  ['être', 'vous', ['êtez', 'estes']],
];

/** Récits à compléter (niveau 5) : `[avant, trou, après]` ; le verbe et le temps sont donnés à l’élève. */
export interface Trou5 {
  readonly avant: string;
  readonly v: Verbe5;
  readonly p: Personne;
  readonly t: TempsSimple5;
  readonly apres: string;
}
const trou = (avant: string, v: Verbe5, p: Personne, t: TempsSimple5, apres: string): Trou5 => ({
  avant,
  v,
  p,
  t,
  apres,
});

export interface Recit5 {
  readonly titre: string;
  readonly trous: readonly [Trou5, Trou5, Trou5];
}

/** Récits mêlant les temps simples (notion des temps simples). */
export const RECITS_SIMPLES: readonly Recit5[] = [
  {
    titre: 'La nuit au refuge',
    trous: [
      trou('Le vent soufflait et nous', 'être', 'nous', 'imparfait', 'inquiets.'),
      trou('Soudain, un randonneur', 'venir', 'il', 'passé simple', 'frapper.'),
      trou('Demain, nous', 'voir', 'nous', 'futur simple', 'la neige.'),
    ],
  },
  {
    titre: 'Le départ du bateau',
    trous: [
      trou('Chaque soir, le marin', 'regarder', 'il', 'imparfait', 'la mer.'),
      trou('Un matin, il', 'prendre', 'il', 'passé simple', 'le large.'),
      trou('Si le vent tombait, il', 'finir', 'il', 'conditionnel présent', 'ses filets.'),
    ],
  },
  {
    titre: 'Les conseils du guide',
    trous: [
      trou('Le guide dit : «', 'écouter', 'vous', 'impératif présent', 'bien. »'),
      trou('Dans une heure, nous', 'faire', 'nous', 'futur simple', 'une pause.'),
      trou('Si vous couriez, vous', 'avoir', 'vous', 'conditionnel présent', 'trop chaud.'),
    ],
  },
  {
    titre: 'Le concert du village',
    trous: [
      trou('Les musiciens', 'jouer', 'ils', 'imparfait', 'sur la place.'),
      trou('Tout à coup, la foule', 'applaudir', 'il', 'passé simple', 'très fort.'),
      trou('L’année prochaine, ils', 'aller', 'ils', 'futur simple', 'plus loin.'),
    ],
  },
  {
    titre: 'La visite au château',
    trous: [
      trou('Autrefois, des gardes', 'être', 'ils', 'imparfait', 'devant la porte.'),
      trou('Un soir, le roi', 'vouloir', 'il', 'passé simple', 'sortir.'),
      trou('Avec une lampe, nous', 'pouvoir', 'nous', 'conditionnel présent', 'avancer.'),
    ],
  },
  {
    titre: 'La recette',
    trous: [
      trou('Voici un conseil :', 'prendre', 'tu', 'impératif présent', 'un grand bol.'),
      trou('Hier, la pâte', 'être', 'il', 'imparfait', 'trop liquide.'),
      trou('Demain, tu', 'réussir', 'tu', 'futur simple', 'ton gâteau.'),
    ],
  },
];

/** Récits à l’imparfait (radical, terminaison et marques). */
export const RECITS_IMPARFAIT: readonly { readonly titre: string; readonly trous: readonly [Trou5, Trou5, Trou5] }[] = [
  {
    titre: 'Souvenir d’été',
    trous: [
      trou('Le soir, nous', 'chanter', 'nous', 'imparfait', 'près du feu.'),
      trou('Les enfants', 'danser', 'ils', 'imparfait', 'dans la cour.'),
      trou('Je', 'dessiner', 'je', 'imparfait', 'la montagne.'),
    ],
  },
  {
    titre: 'Le marché d’autrefois',
    trous: [
      trou('La marchande', 'parler', 'il', 'imparfait', 'fort.'),
      trou('Tu', 'regarder', 'tu', 'imparfait', 'les étals.'),
      trou('Vous', 'porter', 'vous', 'imparfait', 'les paniers.'),
    ],
  },
  {
    titre: 'La classe en promenade',
    trous: [
      trou('Nous', 'marcher', 'nous', 'imparfait', 'sous les arbres.'),
      trou('Un élève', 'sauter', 'il', 'imparfait', 'les flaques.'),
      trou('Les autres', 'écouter', 'ils', 'imparfait', 'les oiseaux.'),
    ],
  },
  {
    titre: 'La maison du pêcheur',
    trous: [
      trou('Le pêcheur', 'aimer', 'il', 'imparfait', 'la mer.'),
      trou('Ses filles', 'jouer', 'ils', 'imparfait', 'sur le sable.'),
      trou('Tu', 'trouver', 'tu', 'imparfait', 'des coquillages.'),
    ],
  },
  {
    titre: 'Une soirée au théâtre',
    trous: [
      trou('Les acteurs', 'parler', 'ils', 'imparfait', 'lentement.'),
      trou('Je', 'regarder', 'je', 'imparfait', 'la scène.'),
      trou('La salle', 'écouter', 'il', 'imparfait', 'en silence.'),
    ],
  },
  {
    titre: 'Le jardin',
    trous: [
      trou('Vous', 'chanter', 'vous', 'imparfait', 'en travaillant.'),
      trou('Le jardinier', 'porter', 'il', 'imparfait', 'l’arrosoir.'),
      trou('Nous', 'aimer', 'nous', 'imparfait', 'ses roses.'),
    ],
  },
];

/** Temps composés dans un court récit : trois verbes avec leur temps. */
export interface TrouC {
  readonly avant: string;
  readonly v: VerbeCompose;
  readonly s: SujetC;
  readonly t: TempsCompose5;
  readonly apres: string;
}
const s = (texte: string, personne: Personne, genre: 'm' | 'f' = 'm'): SujetC => ({ texte, personne, genre });
const trouC = (avant: string, v: VerbeCompose, sujet: SujetC, t: TempsCompose5, apres: string): TrouC => ({
  avant,
  v,
  s: sujet,
  t,
  apres,
});

export interface RecitC {
  readonly titre: string;
  readonly trous: readonly [TrouC, TrouC, TrouC];
}

const il = s('il', 'il');
const elle = s('elle', 'il', 'f');
const ils = s('ils', 'ils');
const elles = s('elles', 'ils', 'f');
const nous = s('nous', 'nous');

export const RECITS_COMPOSES: readonly RecitC[] = [
  {
    titre: 'La randonnée',
    trous: [
      trouC('Hier, elle', 'partir', elle, 'passé composé', 'tôt.'),
      trouC('Avant ce jour, elle', 'voir', elle, 'plus-que-parfait', 'la carte.'),
      trouC('Au retour, ils', 'faire', ils, 'passé composé', 'un feu.'),
    ],
  },
  {
    titre: 'Le spectacle',
    trous: [
      trouC('Ce matin, nous', 'choisir', nous, 'passé composé', 'les costumes.'),
      trouC('La veille, ils', 'dessiner', ils, 'plus-que-parfait', 'le décor.'),
      trouC('Ce soir, elles', 'arriver', elles, 'passé composé', 'à l’heure.'),
    ],
  },
  {
    titre: 'La lettre',
    trous: [
      trouC('Il', 'dire', il, 'passé composé', 'merci au facteur.'),
      trouC('La semaine d’avant, il', 'prendre', il, 'plus-que-parfait', 'un timbre.'),
      trouC('Puis elle', 'venir', elle, 'passé composé', 'la lire.'),
    ],
  },
  {
    titre: 'La tempête',
    trous: [
      trouC('La nuit, ils', 'rester', ils, 'passé composé', 'au refuge.'),
      trouC('Avant l’orage, ils', 'remplir', ils, 'plus-que-parfait', 'les gourdes.'),
      trouC('Au matin, elles', 'aller', elles, 'passé composé', 'au village.'),
    ],
  },
  {
    titre: 'L’exposé',
    trous: [
      trouC('Elle', 'finir', elle, 'passé composé', 'son exposé.'),
      trouC('La veille, elle', 'trouver', elle, 'plus-que-parfait', 'des images.'),
      trouC('Les élèves', 'écouter', ils, 'passé composé', 'avec intérêt.'),
    ],
  },
  {
    titre: 'La chute',
    trous: [
      trouC('Il', 'tomber', il, 'passé composé', 'de vélo.'),
      trouC('Avant la sortie, il', 'regarder', il, 'plus-que-parfait', 'le chemin.'),
      trouC('Sa sœur', 'porter', elle, 'passé composé', 'son sac.'),
    ],
  },
];

/** Récits avec passé antérieur et futur antérieur. */
export const RECITS_ANTERIEURS: readonly { readonly titre: string; readonly trous: readonly [TrouC, TrouC] }[] = [
  {
    titre: 'Après le travail',
    trous: [
      trouC('Dès qu’il', 'finir', il, 'passé antérieur', 'son dessin, il sortit.'),
      trouC('Quand tu liras ceci, elles', 'partir', elles, 'futur antérieur', 'depuis longtemps.'),
    ],
  },
  {
    titre: 'Le départ',
    trous: [
      trouC('Lorsqu’elle', 'arriver', elle, 'passé antérieur', 'au port, le bateau partit.'),
      trouC('Demain soir, nous', 'voir', nous, 'futur antérieur', 'la mer.'),
    ],
  },
  {
    titre: 'La fête',
    trous: [
      trouC('Quand ils', 'prendre', ils, 'passé antérieur', 'place, le spectacle commença.'),
      trouC('Avant midi, elle', 'faire', elle, 'futur antérieur', 'les gâteaux.'),
    ],
  },
  {
    titre: 'La course',
    trous: [
      trouC('Dès qu’elles', 'venir', elles, 'passé antérieur', 'sur la ligne de départ, la course démarra.'),
      trouC('Ce soir, ils', 'choisir', ils, 'futur antérieur', 'le vainqueur.'),
    ],
  },
  {
    titre: 'La cabane',
    trous: [
      trouC('Après qu’il', 'trouver', il, 'passé antérieur', 'du bois, il construisit la cabane.'),
      trouC('À la fin de l’été, elle', 'rester', elle, 'futur antérieur', 'un mois ici.'),
    ],
  },
  {
    titre: 'Le conte',
    trous: [
      trouC('Quand le roi', 'dire', il, 'passé antérieur', 'son secret, il se tut.'),
      trouC('Dans un an, elles', 'aller', elles, 'futur antérieur', 'très loin.'),
    ],
  },
];

// ───────────────────────── Sens des notions ─────────────────────────

export const SENS_FORMES = {
  radical: {
    type: 'usage',
    text: 'Le radical garde le sens du verbe : on retrouve « chant- » dans le verbe « chanter ».',
    source: GRAMMAIRE,
    citation:
      'le radical contient le sens lexical stable du verbe. Par exemple, pour le verbe chanter, le radical est chant-',
  },
  simples: {
    type: 'usage',
    text: 'Pour donner un ordre, tu emploies le mode impératif.',
    source: GRAMMAIRE,
    citation: 'L’impératif est le mode utilisé pour donner un ordre.',
  },
  composes: {
    type: 'savais-tu',
    text: 'Le latin n’avait qu’un auxiliaire, « être » ; le français en a deux : être et avoir.',
    source: GRAMMAIRE,
    citation:
      'Le latin, par ailleurs, ne possédait qu’un seul auxiliaire, le verbe sum « être ». Le français n’a que très partiellement conservé l’héritage latin en réorganisant les verbes en trois groupes et en se dotant de deux auxiliaires, être et avoir.',
  },
  anterieurs: {
    type: 'usage',
    text: 'Le futur antérieur place une action future avant une autre action future.',
    source: 'academie-anterieur',
    citation:
      "Futur antérieur, temps de la conjugaison qui exprime l'antériorité d'une action future par rapport à une autre action future",
  },
  variation: {
    type: 'histoire',
    text: 'En ancien français, « parler » se conjuguait sur deux radicaux : parl- et parol-.',
    source: GRAMMAIRE,
    citation: 'a abouti en ancien français à une conjugaison sur deux radicaux, parl- et parol-',
  },
} as const satisfies Record<string, Sens>;

/** Récits à compléter avec des verbes irréguliers (notion du radical variable). */
export const RECITS_IRREGULIERS: readonly Recit5[] = [
  {
    titre: 'Le sentier',
    trous: [
      trou('Autrefois, nous', 'prendre', 'nous', 'imparfait', 'ce sentier.'),
      trou('Demain, il', 'venir', 'il', 'futur simple', 'avec nous.'),
      trou('Ce matin, ils', 'faire', 'ils', 'présent', 'les sacs.'),
    ],
  },
  {
    titre: 'La tour',
    trous: [
      trou('Un soir, le garde', 'voir', 'il', 'passé simple', 'une lumière.'),
      trou('Aujourd’hui, vous', 'dire', 'vous', 'présent', 'la vérité.'),
      trou('Bientôt, tu', 'pouvoir', 'tu', 'futur simple', 'monter.'),
    ],
  },
  {
    titre: 'Le voyage',
    trous: [
      trou('Chaque été, elles', 'aller', 'ils', 'imparfait', 'à la mer.'),
      trou('Un jour, elles', 'vouloir', 'ils', 'passé simple', 'partir plus loin.'),
      trou('Maintenant, nous', 'venir', 'nous', 'présent', 'avec elles.'),
    ],
  },
  {
    titre: 'La fête',
    trous: [
      trou('Ce soir, les voisins', 'venir', 'ils', 'présent', 'chez nous.'),
      trou('Demain, nous', 'avoir', 'nous', 'futur simple', 'du travail.'),
      trou('Hier, tu', 'être', 'tu', 'imparfait', 'de bonne humeur.'),
    ],
  },
  {
    titre: 'La pêche',
    trous: [
      trou('Soudain, le pêcheur', 'prendre', 'il', 'passé simple', 'un gros poisson.'),
      trou('Aujourd’hui, ses amis', 'pouvoir', 'ils', 'présent', 'le regarder.'),
      trou('La prochaine fois, il', 'aller', 'il', 'futur simple', 'au lac.'),
    ],
  },
  {
    titre: 'Le secret',
    trous: [
      trou('La reine', 'dire', 'il', 'passé simple', 'un seul mot.'),
      trou('Les gardes', 'vouloir', 'ils', 'imparfait', 'tout savoir.'),
      trou('Un jour, vous', 'voir', 'vous', 'futur simple', 'la suite.'),
    ],
  },
];
