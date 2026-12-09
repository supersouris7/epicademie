/**
 * Données du chapitre « Voix, modes et valeurs » (3e) : faits cités et phrases écrites pour l'exercice (aucun prénom,
 * aucune œuvre citée). Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte ; les
 * formes conjuguées demandées viennent de la table des pages de conjugaison du CNRTL (`conjugaison-3e.donnees.ts`).
 */
import type { Sens } from '../types.ts';
import { texteForme, type TempsId, type Verbe } from './conjugaison-3e.donnees.ts';
import type { Fait } from './phrases.donnees.ts';
import { faitModes4e } from './modes-4e.donnees.ts';
import { faitTemps4e } from './temps-passif-4e.donnees.ts';
import { faitValeursTemps } from './temps-valeurs-6e.donnees.ts';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const prog2020 = fait('cycle4-2020');
const gram = fait('eduscol-grammaire-francais');

const REGLES: readonly Fait[] = [
  prog(
    'v3-programme',
    'Maitriser l’emploi des voix, des modes (emplois élargis du subjonctif après certaines conjonctions) et des valeurs aspectuelles et temporelles des temps.',
  ),
  prog(
    'v3-conditionnel-programme',
    'Consolider la maitrise du conditionnel et comprendre ses différents emplois : temps verbal de l’indicatif qui présente des valeurs temporelles et modales.',
  ),
  prog2020('v3-passif-2020', 'Construire le passif et analyser ses effets de sens.'),
  prog2020(
    'v3-valeurs-2020',
    "En contexte (de lecture ou d'écriture), mise en évidence des valeurs des temps et des verbes et sensibilisation aux effets produits",
  ),
  fait('academie-avant')(
    'v3-avant-que',
    'Loc. conj. Avant que, suivi du subjonctif. Je rentrerai avant que la nuit soit tombée.',
  ),
  fait('academie-afin')(
    'v3-afin-que',
    "avec que, une locution conjonctive suivie du subjonctif, et qui marque le but d'une action",
  ),
  fait('academie-afin')(
    'v3-afin-que-exemple',
    'Ce livre est toujours sur mon bureau afin que vous puissiez le consulter.',
  ),
  fait('academie-jusque')(
    'v3-jusqua-ce-que',
    "Jusqu'à ce que ou, vieilli, jusqu'à tant que (suivi du subjonctif), en attendant le moment où tel fait se produit, et sans dépasser ce terme.",
  ),
  fait('cnrtl-quoique')('v3-quoique', 'suivi du subj. (sauf cas partic.)'),
  gram(
    'v3-concession',
    'Proposition subordonnée circonstancielle de concession (conjonctions bien que, quoique, encore que, etc.)',
  ),
  gram('v3-bien-que-exemple', 'Je déménagerai demain, bien que la maison ne soit pas achevée.'),
  gram('v3-cause', 'Proposition subordonnée circonstancielle de cause (conjonctions parce que, puisque, etc.)'),
  gram('v3-parce-que-exemple', 'La rivière ne coule plus parce que l’été a été très sec.'),
  gram(
    'v3-comparaison',
    'Proposition subordonnée circonstancielle de comparaison (conjonctions comme, ainsi que, de même que, etc.)',
  ),
  gram('v3-comme-exemple', 'Alice s’en alla comme elle était venue.'),
];

/** Faits repris des chapitres précédents (4e : voix passive, conditionnel, aspect ; 6e : valeurs des temps). */
const REPRISES_4E = [
  'f4-passive-sens',
  'f4-passive-formes',
  'f4-passive-complement',
  'f4-passive-transitif',
  'f4-participe-emploi',
  'f4-passive-latin',
  'f4-cp-modele',
  'f4-cp-irreel',
  'f4-cond-latin',
] as const;
const REPRISES_MODES = [
  'cond-indicatif',
  'cond-futur-passe',
  'cond-hypothese',
  'cond-eventualite',
  'cond-doute',
  'cond-temporelle',
  'cond-attenuation',
  'aspect-borne',
  'aspect-accompli',
  'aspect-duree',
  'subj-modales',
] as const;

export const FAITS_VOIX_MODES_3E: readonly Fait[] = REGLES;

export function faitVoixModes3e(id: string): Fait {
  const f = REGLES.find((x) => x.id === id);
  if (f) return f;
  if ((REPRISES_4E as readonly string[]).includes(id)) return faitTemps4e(id);
  if ((REPRISES_MODES as readonly string[]).includes(id)) return faitModes4e(id);
  if (id.startsWith('vt-')) return faitValeursTemps(id);
  throw new Error(`fait inconnu : ${id}`);
}
export const faitsVoixModes3e = (...ids: readonly string[]): Fait[] => ids.map(faitVoixModes3e);

const sens = (type: Sens['type'], text: string, id: string): Sens => {
  const { source, citation } = faitVoixModes3e(id);
  return { type, text, source, citation };
};

export const SENS_VOIX_MODES_3E = {
  voix: [
    sens('savais-tu', 'À la voix passive, le sujet ne fait pas l’action : il la subit.', 'f4-passive-sens'),
    sens('histoire', 'La forme passive est bien plus présente en latin qu’en français.', 'f4-passive-latin'),
  ],
  subjonctif: [
    sens(
      'usage',
      'Pour écrire « avant que la nuit soit tombée », il faut le subjonctif après « avant que ».',
      'v3-avant-que',
    ),
    sens(
      'savais-tu',
      'La locution « afin que » marque le but d’une action et se construit avec le subjonctif.',
      'v3-afin-que',
    ),
  ],
  conditionnel: [
    sens('savais-tu', 'Le conditionnel doit être considéré comme un temps de l’indicatif.', 'cond-indicatif'),
    sens('histoire', 'Le latin ne connaissait pas le conditionnel du français.', 'f4-cond-latin'),
  ],
  valeurs: [
    sens(
      'savais-tu',
      'Un même temps prend un sens différent selon le contexte : on parle de « valeurs » du temps.',
      'vt-valeurs',
    ),
  ],
} as const;

// ───────────────────────── 1. Voix active et voix passive ─────────────────────────

export type TempsVoix = 'présent' | 'imparfait' | 'futur' | 'passé composé' | 'plus-que-parfait';
export const TEMPS_VOIX: readonly TempsVoix[] = ['présent', 'imparfait', 'futur', 'passé composé', 'plus-que-parfait'];

/** Une action dite à la voix active puis à la voix passive. */
export interface Voix {
  readonly actif: string;
  readonly passif: string;
  readonly temps: TempsVoix;
  /** Sujet de la phrase active (complément d'agent de la phrase passive), sans « par ». */
  readonly agent: string;
  /** Complément d'objet direct de la phrase active (sujet de la phrase passive). */
  readonly patient: string;
  readonly verbeActif: string;
  readonly verbePassif: string;
  /** Verbe passif écrit à un autre temps (erreur typique). */
  readonly tempsFaux: string;
  /** Verbe passif dont le participe n'est pas accordé avec le sujet (erreur typique), s'il y a lieu. */
  readonly accordFaux?: string;
}

const v = (
  [actif, passif]: readonly [string, string],
  temps: TempsVoix,
  [agent, patient]: readonly [string, string],
  [verbeActif, verbePassif]: readonly [string, string],
  [tempsFaux, accordFaux]: readonly [string, string?],
): Voix => ({
  actif,
  passif,
  temps,
  agent,
  patient,
  verbeActif,
  verbePassif,
  tempsFaux,
  ...(accordFaux ? { accordFaux } : {}),
});

export const VOIX: readonly Voix[] = [
  v(
    ['Les voisins ont repeint la façade.', 'La façade a été repeinte par les voisins.'],
    'passé composé',
    ['les voisins', 'la façade'],
    ['ont repeint', 'a été repeinte'],
    ['est repeinte', 'a été repeint'],
  ),
  v(
    ['Le maire inaugurera le stade.', 'Le stade sera inauguré par le maire.'],
    'futur',
    ['le maire', 'le stade'],
    ['inaugurera', 'sera inauguré'],
    ['est inauguré'],
  ),
  v(
    ['Un jury choisissait les projets.', 'Les projets étaient choisis par un jury.'],
    'imparfait',
    ['un jury', 'les projets'],
    ['choisissait', 'étaient choisis'],
    ['sont choisis', 'étaient choisi'],
  ),
  v(
    ['La directrice lit le règlement.', 'Le règlement est lu par la directrice.'],
    'présent',
    ['la directrice', 'le règlement'],
    ['lit', 'est lu'],
    ['a été lu'],
  ),
  v(
    ['Les élèves avaient écrit les affiches.', 'Les affiches avaient été écrites par les élèves.'],
    'plus-que-parfait',
    ['les élèves', 'les affiches'],
    ['avaient écrit', 'avaient été écrites'],
    ['ont été écrites', 'avaient été écrits'],
  ),
  v(
    ['Les ouvriers construisent un pont.', 'Un pont est construit par les ouvriers.'],
    'présent',
    ['les ouvriers', 'un pont'],
    ['construisent', 'est construit'],
    ['était construit'],
  ),
  v(
    ['Le club a ouvert les inscriptions.', 'Les inscriptions ont été ouvertes par le club.'],
    'passé composé',
    ['le club', 'les inscriptions'],
    ['a ouvert', 'ont été ouvertes'],
    ['sont ouvertes', 'ont été ouvert'],
  ),
  v(
    ['La tempête a détruit la toiture.', 'La toiture a été détruite par la tempête.'],
    'passé composé',
    ['la tempête', 'la toiture'],
    ['a détruit', 'a été détruite'],
    ['est détruite', 'a été détruit'],
  ),
  v(
    ['Le facteur apportait les colis.', 'Les colis étaient apportés par le facteur.'],
    'imparfait',
    ['le facteur', 'les colis'],
    ['apportait', 'étaient apportés'],
    ['sont apportés', 'étaient apporté'],
  ),
  v(
    ['Le conseil prendra la décision.', 'La décision sera prise par le conseil.'],
    'futur',
    ['le conseil', 'la décision'],
    ['prendra', 'sera prise'],
    ['est prise', 'sera pris'],
  ),
  v(
    ['Mon oncle a fait ce gâteau.', 'Ce gâteau a été fait par mon oncle.'],
    'passé composé',
    ['mon oncle', 'ce gâteau'],
    ['a fait', 'a été fait'],
    ['est fait'],
  ),
  v(
    ['Le public applaudit les musiciens.', 'Les musiciens sont applaudis par le public.'],
    'présent',
    ['le public', 'les musiciens'],
    ['applaudit', 'sont applaudis'],
    ['étaient applaudis', 'sont applaudi'],
  ),
  v(
    ['La pluie avait effacé les traces.', 'Les traces avaient été effacées par la pluie.'],
    'plus-que-parfait',
    ['la pluie', 'les traces'],
    ['avait effacé', 'avaient été effacées'],
    ['ont été effacées', 'avaient été effacés'],
  ),
];

/** Phrases avec « être » qui ne sont pas passives : le sujet fait l'action (passé composé de verbes de mouvement). */
export const NON_PASSIVES: readonly string[] = [
  'Le train est arrivé à midi.',
  'La voisine est partie ce matin.',
  'Les élèves sont restés dans la cour.',
  'Mes cousins sont allés à la mer.',
  'La gardienne est venue à pied.',
  'Les oiseaux sont revenus au printemps.',
];

// ───────────────────────── 2. Subjonctif après certaines conjonctions ─────────────────────────

export type Conjonction = 'avant que' | 'afin que' | 'jusqu’à ce que' | 'quoique' | 'bien que';
export const CONJONCTIONS: readonly Conjonction[] = ['avant que', 'afin que', 'jusqu’à ce que', 'quoique', 'bien que'];

/** Phrase à trou : ce qui précède (conjonction comprise), le sujet de la subordonnée, le verbe et la suite. */
export interface PhraseConj {
  readonly conj: Conjonction | 'parce que';
  readonly debut: string;
  readonly sujet: string;
  /** Personne du verbe : 2 (il, elle, on, chacun…) ou 5 (ils, elles…). */
  readonly p: 2 | 5;
  readonly verbe: Verbe;
  readonly fin: string;
}

const ph = (
  conj: PhraseConj['conj'],
  debut: string,
  [sujet, p]: readonly [string, 2 | 5],
  verbe: Verbe,
  fin = '',
): PhraseConj => ({
  conj,
  debut,
  sujet,
  p,
  verbe,
  fin,
});

/** Phrases dont le verbe de la subordonnée est au subjonctif présent. */
export const SUBJONCTIFS: readonly PhraseConj[] = [
  ph('avant que', 'Nous rangeons la salle avant que', ['le professeur', 2], 'venir'),
  ph('avant que', 'Je termine mon exposé avant que', ['mon frère', 2], 'prendre', 'l’ordinateur'),
  ph('avant que', 'Mets ton manteau avant que', ['le bus', 2], 'être', 'là'),
  ph('avant que', 'Range tes jouets avant que', ['tes cousins', 5], 'être', 'là'),
  ph('afin que', 'Le professeur répète la consigne afin que', ['chacun', 2], 'savoir', 'quoi faire'),
  ph('afin que', 'Elle parle fort afin que', ['tout le monde', 2], 'pouvoir', 'l’entendre'),
  ph('afin que', 'On affiche le programme afin que', ['chaque élève', 2], 'avoir', 'une copie'),
  ph('afin que', 'Nous préparons un goûter afin que', ['les invités', 5], 'avoir', 'de quoi manger'),
  ph('jusqu’à ce que', 'Nous attendons jusqu’à ce que', ['le maître', 2], 'dire', 'de commencer'),
  ph('jusqu’à ce que', 'Reste ici jusqu’à ce que', ['ton père', 2], 'venir', 'te chercher'),
  ph('jusqu’à ce que', 'Les élèves travaillent jusqu’à ce que', ['le gardien', 2], 'aller', 'fermer la grille'),
  ph('quoique', 'Elle sourit quoique', ['la journée', 2], 'être', 'difficile'),
  ph('quoique', 'Il joue au tennis quoique', ['son bras lui', 2], 'faire', 'mal'),
  ph('quoique', 'Elle continue quoique', ['ses jambes lui', 5], 'faire', 'mal'),
  ph('bien que', 'Il avance bien que', ['le chemin', 2], 'être', 'difficile'),
  ph('bien que', 'Il sort bien que', ['sa mère', 2], 'savoir', 'qu’il pleut'),
  ph('bien que', 'Elle réussit bien que', ['sa classe', 2], 'avoir', 'peu de temps'),
];

/** Phrases avec « parce que » : le verbe est à l'indicatif présent. */
export const INDICATIFS: readonly PhraseConj[] = [
  ph('parce que', 'Il reste à la maison parce que', ['le temps', 2], 'être', 'mauvais'),
  ph('parce que', 'Elle sourit parce que', ['son frère', 2], 'venir', 'la chercher'),
  ph('parce que', 'Nous attendons parce que', ['le car', 2], 'avoir', 'du retard'),
  ph('parce que', 'Il se dépêche parce que', ['le cours', 2], 'aller', 'commencer'),
  ph('parce que', 'Ils rentrent parce que', ['les magasins', 5], 'être', 'fermés'),
];

/** Phrases dont le verbe de la subordonnée est au subjonctif passé (action achevée avant celle de la principale). */
export const PASSES: readonly PhraseConj[] = [
  ph('quoique', 'Il a réussi quoique', ['le sujet', 2], 'être', 'difficile'),
  ph('bien que', 'Elle a gagné bien que', ['son adversaire', 2], 'avoir', 'plus d’entraînement'),
  ph('quoique', 'Nous avons terminé quoique', ['notre chef', 2], 'prendre', 'du retard'),
  ph('bien que', 'Ils ont réussi bien que', ['leur chef', 2], 'dire', 'le contraire'),
];

export const forme = (r: PhraseConj, t: TempsId): string => texteForme(r.verbe, t, r.p);

/** La phrase écrite avec la forme donnée (ou un trou « … » si `verbe` est vide). */
export const phraseConj = (r: PhraseConj, verbe: string): string =>
  `${r.debut} ${r.sujet} ${verbe}${r.fin ? ` ${r.fin}` : ''}.`;

// ───────────────────────── 3. Conditionnel : temps et mode ─────────────────────────

/** Phrase « si + imparfait (ou plus-que-parfait), conditionnel » dont le verbe principal est à écrire. */
export interface PhraseSi {
  readonly debut: string;
  readonly sujet: string;
  readonly p: 0 | 1 | 2 | 3 | 4 | 5;
  readonly verbe: Verbe;
  readonly fin: string;
}

const si = (debut: string, sujet: string, p: PhraseSi['p'], verbe: Verbe, fin: string): PhraseSi => ({
  debut,
  sujet,
  p,
  verbe,
  fin,
});

/** Hypothèse au passé de l'imparfait : le verbe principal est au conditionnel présent. */
export const SI_PRESENT: readonly PhraseSi[] = [
  si('S’il faisait beau,', 'nous', 3, 'aller', 'au parc.'),
  si('Si j’avais un vélo,', 'je', 0, 'venir', 'plus vite.'),
  si('Si le bus passait ici,', 'nous', 3, 'prendre', 'ce bus tous les matins.'),
  si('Si vous étiez prêts,', 'vous', 4, 'partir', 'tout de suite.'),
  si('Si tu m’aidais,', 'tu', 1, 'finir', 'plus tôt.'),
  si('Si elles le savaient,', 'elles', 5, 'dire', 'la vérité.'),
  si('Si j’avais le temps,', 'je', 0, 'faire', 'un gâteau.'),
  si('Si nous étions riches,', 'nous', 3, 'voir', 'le monde entier.'),
  si('Si le ciel se dégageait,', 'on', 2, 'pouvoir', 'sortir.'),
  si('Si le roi était juste,', 'il', 2, 'tenir', 'sa parole.'),
  si('Si l’orage éclatait,', 'nous', 3, 'mettre', 'les bateaux à l’abri.'),
];

/** Hypothèse au plus-que-parfait : le verbe principal est au conditionnel passé. */
export const SI_PASSE: readonly PhraseSi[] = [
  si('Si j’avais pu,', 'j’', 0, 'faire', 'ce voyage.'),
  si('Si tu avais su,', 'tu', 1, 'dire', 'la vérité.'),
  si('Si nous avions eu le temps,', 'nous', 3, 'voir', 'le musée.'),
  si('Si vous aviez entendu l’alarme,', 'vous', 4, 'prendre', 'la sortie de secours.'),
  si('S’il avait gelé,', 'les élèves', 5, 'mettre', 'leurs gants.'),
  si('Si elle avait travaillé,', 'elle', 2, 'finir', 'son exposé.'),
  si('Si tu avais voulu,', 'tu', 1, 'pouvoir', 'gagner.'),
];

/** Verbes dont les formes se distinguent bien (radical du futur et du conditionnel différent de l'imparfait). */
export const VERBES_COND: readonly Verbe[] = [
  'aller',
  'venir',
  'faire',
  'voir',
  'pouvoir',
  'savoir',
  'vouloir',
  'être',
  'avoir',
];
/** Verbes conjugués avec « avoir » : leur temps composé ne se confond pas avec un accord. */
export const VERBES_AVOIR: readonly Verbe[] = [
  'faire',
  'dire',
  'voir',
  'prendre',
  'pouvoir',
  'vouloir',
  'mettre',
  'avoir',
];

export type ValeurCond = 'futur' | 'hypothese' | 'eventualite' | 'attenuation' | 'imaginaire';

export const NOM_VALEUR_COND: Readonly<Record<ValeurCond, string>> = {
  futur: 'futur dans le passé (valeur temporelle)',
  hypothese: 'hypothèse (valeur modale)',
  eventualite: 'information non confirmée (valeur modale)',
  attenuation: 'demande polie (valeur modale)',
  imaginaire: 'jeu d’imagination (valeur modale)',
};

export type TempsCond = 'conditionnel présent' | 'conditionnel passé';

export interface PhraseCond {
  readonly phrase: string;
  /** Le verbe tel qu'il est écrit dans la phrase. */
  readonly verbe: string;
  readonly temps: TempsCond;
  readonly valeur: ValeurCond;
}

const c = (valeur: ValeurCond, temps: TempsCond, phrase: string, verbe: string): PhraseCond => ({
  phrase,
  verbe,
  temps,
  valeur,
});
const cp = (valeur: ValeurCond, phrase: string, verbe: string) => c(valeur, 'conditionnel présent', phrase, verbe);
const cc = (valeur: ValeurCond, phrase: string, verbe: string) => c(valeur, 'conditionnel passé', phrase, verbe);

export const CONDITIONNELS: readonly PhraseCond[] = [
  cp('futur', 'Elle a promis qu’elle viendrait samedi.', 'viendrait'),
  cp('futur', 'Le guide annonçait que la visite durerait une heure.', 'durerait'),
  cp('futur', 'Je savais que tu réussirais.', 'réussirais'),
  cp('futur', 'Nous pensions que le match commencerait tôt.', 'commencerait'),
  cp('hypothese', 'Si tu écoutais, tu comprendrais.', 'comprendrais'),
  cp('hypothese', 'S’il faisait beau, nous mangerions dehors.', 'mangerions'),
  cp('hypothese', 'Si le bus passait ici, je le prendrais.', 'prendrais'),
  cc('hypothese', 'Si j’avais pu, je serais venu.', 'serais venu'),
  cc('hypothese', 'Si nous avions su, nous aurions prévenu les voisins.', 'aurions prévenu'),
  cp('eventualite', 'Selon la radio, la route serait fermée.', 'serait'),
  cp('eventualite', 'D’après un voisin, le magasin ouvrirait bientôt.', 'ouvrirait'),
  cc('eventualite', 'Selon la presse, le ministre aurait quitté la ville.', 'aurait quitté'),
  cc('eventualite', 'D’après des témoins, le voleur serait entré par la fenêtre.', 'serait entré'),
  cp('attenuation', 'Je voudrais un verre d’eau, s’il vous plaît.', 'voudrais'),
  cp('attenuation', 'Pourriez-vous m’indiquer la gare ?', 'Pourriez'),
  cp('attenuation', 'Nous souhaiterions réserver une table.', 'souhaiterions'),
  cp('imaginaire', 'Jouons : le salon serait une jungle.', 'serait'),
  cp('imaginaire', 'Dans notre jeu, je serais astronaute et tu piloterais la fusée.', 'serais'),
];

// ───────────────────────── 4. Valeurs aspectuelles et temporelles ─────────────────────────

export type TempsSimple = 'présent' | 'imparfait' | 'passé simple' | 'passé composé';
export const TEMPS_SIMPLES: readonly TempsSimple[] = ['présent', 'imparfait', 'passé simple', 'passé composé'];

export type ValeurId =
  'verite' | 'futur-proche' | 'narration' | 'duree' | 'repetition' | 'description' | 'evenement' | 'lien-present';

export interface ValeurTemps {
  readonly temps: TempsSimple;
  /** Nom de la valeur, tel qu'il est proposé à l'enfant. */
  readonly nom: string;
  /** Fin de consigne : « le verbe … ». */
  readonly consigne: string;
  /** Ce qui la fait reconnaître. */
  readonly indice: string;
  /** Aspect (borné ou non borné) pour l'imparfait et le passé simple. */
  readonly aspect?: 'borné' | 'non borné';
  readonly fait: string;
}

export const VALEURS_TEMPS: Readonly<Record<ValeurId, ValeurTemps>> = {
  verite: {
    temps: 'présent',
    nom: 'une vérité générale',
    consigne: 'dit une vérité générale',
    indice: 'une vérité générale reste vraie en tout temps, sans date ni moment précis',
    fait: 'vt-present-verite',
  },
  'futur-proche': {
    temps: 'présent',
    nom: 'un futur proche',
    consigne: 'annonce un futur proche',
    indice: 'un futur proche annonce ce qui va arriver très bientôt',
    fait: 'vt-futur-proche',
  },
  narration: {
    temps: 'présent',
    nom: 'une narration au présent',
    consigne: 'raconte un fait passé au présent',
    indice: 'le présent de narration raconte un fait daté du passé pour rendre le récit vivant',
    fait: 'vt-present-narration',
  },
  duree: {
    temps: 'imparfait',
    nom: 'une durée',
    consigne: 'montre une action qui dure',
    indice: 'l’imparfait de durée montre l’action en train de se dérouler, avec « depuis » ou « pendant »',
    aspect: 'non borné',
    fait: 'vt-imparfait-roles',
  },
  repetition: {
    temps: 'imparfait',
    nom: 'une répétition',
    consigne: 'montre une action qui se répète',
    indice: 'l’imparfait de répétition revient avec « chaque », « tous les » ou « autrefois »',
    aspect: 'non borné',
    fait: 'vt-imparfait-roles',
  },
  description: {
    temps: 'imparfait',
    nom: 'une description',
    consigne: 'décrit un état',
    indice: 'l’imparfait de description dit comment sont les choses, sans action qui avance',
    aspect: 'non borné',
    fait: 'vt-imparfait-roles',
  },
  evenement: {
    temps: 'passé simple',
    nom: 'un événement vu en entier',
    consigne: 'montre un événement vu en entier',
    indice: 'le passé simple montre l’action en entier, avec son début et sa fin',
    aspect: 'borné',
    fait: 'vt-ps-totalite',
  },
  'lien-present': {
    temps: 'passé composé',
    nom: 'une action achevée liée au présent',
    consigne: 'montre une action achevée, liée au présent',
    indice: 'le passé composé montre une action finie dont le résultat compte maintenant',
    fait: 'vt-pc-lien',
  },
};

export const VALEUR_IDS = Object.keys(VALEURS_TEMPS) as ValeurId[];

export interface LigneTemps {
  readonly phrase: string;
  /** Le verbe dont on demande la valeur, tel qu'il est écrit. */
  readonly verbe: string;
  readonly valeur: ValeurId;
}

const l = (valeur: ValeurId, phrase: string, verbe: string): LigneTemps => ({ valeur, phrase, verbe });

export const LIGNES_TEMPS: readonly LigneTemps[] = [
  l('verite', 'L’eau bout à cent degrés.', 'bout'),
  l('verite', 'Les jours rallongent au printemps.', 'rallongent'),
  l('verite', 'Un triangle a trois côtés.', 'a'),
  l('verite', 'La Terre tourne autour du Soleil.', 'tourne'),
  l('futur-proche', 'Le spectacle commence dans cinq minutes.', 'commence'),
  l('futur-proche', 'Nous partons demain à l’aube.', 'partons'),
  l('futur-proche', 'Je rentre dans un instant.', 'rentre'),
  l('futur-proche', 'Le train arrive dans dix minutes.', 'arrive'),
  l('narration', 'En 1789, le peuple de Paris prend la Bastille.', 'prend'),
  l('narration', 'En 1944, les troupes alliées débarquent en Normandie.', 'débarquent'),
  l('narration', 'En 1969, deux hommes marchent sur la Lune.', 'marchent'),
  l('duree', 'Il pleuvait depuis une heure.', 'pleuvait'),
  l('duree', 'Nous marchions depuis le matin.', 'marchions'),
  l('duree', 'Pendant la leçon, la neige tombait sans arrêt.', 'tombait'),
  l('duree', 'Le vent soufflait depuis la veille.', 'soufflait'),
  l('repetition', 'Chaque été, nous allions à la mer.', 'allions'),
  l('repetition', 'Autrefois, le facteur passait tous les matins.', 'passait'),
  l('repetition', 'Tous les soirs, mon grand-père lisait le journal.', 'lisait'),
  l('repetition', 'Chaque dimanche, ils jouaient aux cartes.', 'jouaient'),
  l('description', 'Le ciel était gris et la rue semblait vide.', 'était'),
  l('description', 'La maison paraissait abandonnée.', 'paraissait'),
  l('description', 'Le vieux pont était étroit.', 'était'),
  l('description', 'Elle avait les cheveux longs.', 'avait'),
  l('evenement', 'Soudain, la porte s’ouvrit.', 's’ouvrit'),
  l('evenement', 'Le roi mourut au petit matin.', 'mourut'),
  l('evenement', 'Elle franchit la ligne d’arrivée.', 'franchit'),
  l('evenement', 'Les voyageurs atteignirent le sommet.', 'atteignirent'),
  l('lien-present', 'J’ai fini mes devoirs : je peux jouer.', 'ai fini'),
  l('lien-present', 'Il a cassé son stylo : il en cherche un autre.', 'a cassé'),
  l('lien-present', 'Nous avons rangé la salle : elle est prête.', 'avons rangé'),
  l('lien-present', 'Tu as réussi : bravo !', 'as réussi'),
];

/** Petits textes du niveau 5 : trois lignes, une valeur à reconnaître dans chacune. */
export interface PassageTemps {
  readonly titre: string;
  readonly lignes: readonly LigneTemps[];
}

export const PASSAGES_TEMPS: readonly PassageTemps[] = [
  {
    titre: 'Souvenirs de vacances',
    lignes: [
      l('repetition', 'Autrefois, nous passions nos étés au bord de la mer.', 'passions'),
      l('evenement', 'Un soir, une tempête éclata.', 'éclata'),
      l('duree', 'Le vent soufflait depuis midi.', 'soufflait'),
    ],
  },
  {
    titre: 'La vieille maison',
    lignes: [
      l('description', 'La maison paraissait abandonnée.', 'paraissait'),
      l('evenement', 'Soudain, un volet claqua.', 'claqua'),
      l('repetition', 'Chaque nuit, le même bruit revenait.', 'revenait'),
    ],
  },
  {
    titre: 'Un soir tranquille',
    lignes: [
      l('repetition', 'Mon grand-père lisait le journal tous les soirs.', 'lisait'),
      l('evenement', 'Un soir, il s’endormit sur son fauteuil.', 's’endormit'),
      l('description', 'La pièce était silencieuse.', 'était'),
    ],
  },
  {
    titre: 'Le port',
    lignes: [
      l('description', 'Le port était calme.', 'était'),
      l('evenement', 'Un matin, une flotte parut à l’horizon.', 'parut'),
      l('repetition', 'Chaque jour, des soldats arrivaient.', 'arrivaient'),
    ],
  },
  {
    titre: 'Avant la fête',
    lignes: [
      l('lien-present', 'Mon frère a fini ses devoirs : il peut sortir.', 'a fini'),
      l('futur-proche', 'Le dîner commence dans dix minutes.', 'commence'),
      l('verite', 'Dans notre pays, le soleil se couche tôt en hiver.', 'se couche'),
    ],
  },
];
