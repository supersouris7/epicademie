import { describe, expect, it } from 'vitest';
import { getAnySkill, chapterOfAnySkill } from './catalog.ts';
import {
  analyzeCatalog,
  analyzeSkill,
  memoIssues,
  questionIssues,
  saysWhatToDo,
  sentences,
  toTsv,
  undefinedWords,
  wordCount,
} from './lisibilite.ts';
import type { Question, Skill } from './types.ts';

const question = (over: Partial<Question> = {}): Question => ({
  skillId: 'x',
  level: 1,
  seed: 1,
  prompt: 'Calcule 6 × 7.',
  answer: { kind: 'number', value: { n: 42, d: 1 } },
  traps: [],
  steps: ['Regarde la table de 6.', 'Avance jusqu’à 7 fois.', 'Écris le résultat : **42**.'],
  hint: 'Pense à la table de 6.',
  targetSeconds: 10,
  ...over,
});

const skill = (memo: string[]): Skill => ({
  id: 'x',
  title: 'x',
  lesson: { memo, source: 's' },
  generate: () => question(),
});

describe('détecteur : mesures', () => {
  it('compte les mots, pas les nombres ni les calculs', () => {
    expect(wordCount('Calcule {3/4} + 12 × 5 = **27** m^2.')).toBe(1);
    expect(sentences('Regarde bien : compte les parts. Puis écris.')).toHaveLength(3);
  });

  it('reconnaît une bulle qui dit quoi faire', () => {
    expect(saysWhatToDo('Regarde le nombre du bas.')).toBe(true);
    expect(saysWhatToDo('Le total est 8, puis enlève 3.')).toBe(true);
    expect(saysWhatToDo('Le dénominateur dit la taille des parts.')).toBe(false);
  });

  it('une explication conforme ne déclenche rien', () => {
    expect(questionIssues(question(), 'cm1')).toEqual([]);
  });

  it('signale le nombre d’étapes, les bulles chargées ou sans action', () => {
    expect(questionIssues(question({ steps: ['Calcule.'] }), 'cm1')).toContain('etapes-nombre');
    const chargee = 'Regarde. Compte. Écris.';
    expect(questionIssues(question({ steps: [chargee, chargee, chargee] }), 'cm1')).toContain('bulle-chargee');
    expect(questionIssues(question({ steps: ['C’est 42.', 'Voilà.', 'Fin.'] }), 'cm1')).toContain('bulle-sans-action');
  });

  it('la longueur permise des phrases monte avec l’âge', () => {
    const hint = 'Pense à la grande table que tu as apprise avec ta classe pendant toute la semaine dernière.';
    expect(questionIssues(question({ hint }), 'cm1')).toContain('phrase-longue');
    expect(questionIssues(question({ hint }), '3e')).not.toContain('phrase-longue');
  });

  it('signale les consignes sans verbe, les énoncés longs et les propositions identiques', () => {
    expect(questionIssues(question({ prompt: '6 × 7' }), 'cm1')).toContain('consigne-sans-verbe');
    expect(questionIssues(question({ prompt: `Calcule ${'très '.repeat(60)}vite.` }), 'cm1')).toContain('enonce-long');
    const answer = { kind: 'choice' as const, options: ['a', ' a', 'b'], correct: 0 };
    expect(questionIssues(question({ answer }), 'cm1')).toContain('distracteur-double');
  });

  it('mémo de plus de 3 phrases, mot difficile non défini, trop peu de variantes', () => {
    expect(memoIssues(skill(['Un. Deux.', 'Trois. Quatre.']), 'cm1')).toEqual(['memo-long']);
    expect(undefinedWords(['Lis l’abscisse.'], 'maths', [])).toEqual(['abscisse']);
    expect(undefinedWords(['Lis l’abscisse.'], 'maths')).toEqual([]);
    const report = analyzeSkill(skill(['Un.']), { id: 'c', subject: 'maths', grade: 'cm1' });
    expect(report.counts).toEqual({ 'peu-de-variantes': 3 });
  });
});

/** Notions déjà reprises : le détecteur ne doit plus rien y signaler (bloquant). */
const REPRISES = [
  'f6-proposition',
  'f6-phrase-simple-complexe',
  'f6-juxtaposition',
  'f6-coordination',
  'f6-subordination',
  'f6-conjonctions',
  'f6-pronom-fonction',
  'f6-pronom-antecedent',
  'f6-groupe-nominal',
  'f6-epithete-complement-nom',
  'h6-debuts-humanite',
  'h6-revolution-neolithique',
  'h6-premiers-etats-ecritures',
  'emcm2-valeurs-symboles',
  'emcm2-droits-de-tous',
  'emcm2-commune-elus',
  'emcm2-vote',
  'emcm2-liberte-expression',
  'emcm2-liberte-information',
  'emcm2-verifier-information',
  'emcm2-sources',
  'a3-if-present',
  'a3-if-preterit',
  'a3-wish-preterit',
  'a3-wish-past-perfect',
  'a4-voc-ville',
  'a4-voc-technologie',
  'a4-voc-environnement',
  'a4-voc-metiers',
  'a4-reperes-axes',
  'a3-voc-engagement',
  'a3-voc-medias',
  'a3-voc-travail',
  'a3-voc-voyages',
  'a3-reperes-axes',
  'fcm2-accord-sujet-verbe',
  'fcm2-accord-attribut',
  'fcm2-participe-etre',
  'fcm2-participe-avoir-cod',
  'fcm2-pluriels-feminins',
  'fcm2-prepositions',
  'fcm2-conjonctions-subordination',
  'fcm2-pronoms-complements',
  'fcm2-variations-pronom',
  'fcm2-mots-variables',
  'fcm2-verbes-conjugues',
  'fcm2-phrase-simple-complexe',
  'fcm2-mots-qui-relient',
  'fcm2-ou-ou',
  'fcm2-la-la-la',
  'fcm2-ce-se',
  'fcm2-leur-leurs',
  'fcm2-quel-quelle',
  'fcm2-lettres-muettes',
  'a4-comparatif',
  'a4-superlatif',
  'a4-as-as',
  'a4-degres',
  'a4-partitifs',
  'fcm1-types-phrases',
  'fcm1-poser-question',
  'fcm1-forme-negative',
  'fcm1-forme-exclamative',
  'fcm1-ponctuation-fin',
  'acm2-pluriel',
  'acm2-articles',
  'acm2-this-that',
  'acm2-adjectif',
  'acm2-there-is',
  'acm2-prepositions',
  'acm2-maison',
  'acm2-ville',
  'acm2-present-simple',
  'acm2-heure',
  'acm2-routine',
  'acm2-frequence',
  'acm2-ecole',
  'acm2-nourriture',
  'acm2-some',
  'acm2-animaux',
  'acm2-id-like',
  'acm2-heure-entendue',
  'acm2-prix-dates',
  'acm2-dialogue',
  'acm2-reperes-culturels',
  'a6-present-affirmatif',
  'a6-present-3e-personne',
  'a6-present-negation',
  'a6-present-questions',
  'a6-be-present',
  'a6-have',
  'a6-be-preterit',
  'a6-there-was-were',
  'a6-articles',
  'a6-demonstratifs',
  'a6-pluriels-irreguliers',
  'a6-adjectif-place',
  'a6-genitif',
  'a6-pronoms-sujets',
  'a6-pronoms-complements',
  'a6-determinants-possessifs',
  'a6-pronoms-possessifs',
  'a6-mots-interrogatifs',
  'm5-euclide',
  'm6-fraction-quotient',
  'm6-boss-fractions-gateau',
  'm5-relatifs-droite',
  'm5-relatifs-sommes',
  'm5-boss-relatifs-piege-comparer',
  'mcm1-conversions-contenance',
  'mcm2-conversions-contenance',
  'mcm1-boss-mental-piege',
  'mcm2-boss-mental-piege',
  'mcm1-estimer',
  'mcm2-estimer',
  'm5-boss-operations-cinema',
  'm5-fractions-entier',
  'm5-fractions-addition',
  'm5-fractions-soustraction',
  'm5-fractions-problemes',
  'm5-boss-fractions-piege-comparer',
  'm5-boss-fractions-reste',
  'm6-arrondir',
  'p5-etats',
  'pcm2-materiaux',
  'pcm2-separer',
  'pcm2-dissolution',
  'p6-signal',
  'pcm2-trajectoire',
  'pcm2-vitesse',
  'pcm2-renouvelables',
  'pcm2-conversions-energie',
  'gcm2-internet-reseau',
  'gcm2-internet-cables',
  'gcm2-internet-inegalites',
  'gcm2-internet-usages',
  'fcm1-verbe-conjugue',
  'fcm1-infinitif',
  'fcm1-groupe-sujet',
  'fcm1-types-sujets',
  'fcm1-nom-ou-verbe',
  'hcm1-traces',
  'hcm1-heritages',
  'hcm1-mouvements',
  'hcm1-clovis-charlemagne',
  'hcm2-energies-machines',
  'hcm2-travail',
  'hcm2-ville-industrielle',
  'hcm2-monde-rural',
  'hcm2-premiere-guerre',
  'hcm2-seconde-guerre',
  'hcm2-construction-europeenne',
  'hcm2-lieux-memoire',
  'hcm2-frise-periodes',
  'hcm2-ordonner',
  'hcm2-durees',
  'hcm2-reperes-cycle3',
  'acm1-couleurs',
  'acm1-jours',
  'acm1-mois',
  'acm1-saisons',
  'acm1-date',
  'acm1-meteo',
  'a4-preterit-simple',
  'a4-preterit-be-ing',
  'a4-choisir-passe',
  'a4-marqueurs-passe',
  'a4-pp-formation',
  'a4-pp-for-since',
  'a4-pp-ou-preterit',
  'a4-pp-ever-yet',
  'a4-for-since-ago',
  'a4-dates-periodes',
  'a4-when-i-was',
  'a4-following-year',
  'acm1-like',
  'acm1-can',
  'acm1-sports-loisirs',
  'acm1-animaux',
  'a4-futur-trois-formes',
  'a4-would',
  'a4-politesse',
  'a4-probabilite',
  'a4-reflechis',
  'a4-each-other',
  'a4-ami-de-mine',
  'fcm1-gn-noyau',
  'fcm1-gn-composition',
  'fcm1-adjectif-epithete',
  'fcm1-gn-pronom',
  'acm1-nombres-entendus',
  'acm1-consignes',
  'acm1-mots-cles',
  'acm1-reperes-uk',
  'fcm1-imparfait',
  'fcm1-futur',
  'fcm1-passe-compose',
  'fcm1-infinitif-participe',
  'fcm1-passe-compose-negatif',
  'fcm1-a-a',
  'fcm1-et-est',
  'fcm1-son-sont',
  'fcm1-on-ont',
  'fcm1-ces-ses',
  'fcm1-mots-invariables',
  'fcm1-lire-qui-quoi',
  'fcm1-inferences',
  'fcm1-sens-mot-texte',
  'fcm1-ordre-recit',
  'fcm1-consigne-document',
  'fcm2-constituants-phrase',
  'fcm2-sujet-inverse',
  'fcm2-cod-coi',
  'fcm2-attribut-ou-objet',
  'fcm2-circonstanciels-temps-lieu-cause',
  'mcm1-lire-nombres',
  'mcm1-valeur-chiffre',
  'mcm1-comparer-entiers',
  'mcm1-demi-droite',
  'mcm1-multiples',
  'mcm1-lire-fraction',
  'mcm1-fraction-entier',
  'mcm1-comparer-fractions',
  'mcm1-additionner-fractions',
  'mcm1-fraction-quantite',
  'gcm2-quotidien',
  'gcm2-ville-en-ville',
  'gcm2-europe-monde',
  'gcm2-modes-transport',
  'fcm2-gn-expansions',
  'fcm2-complement-du-nom',
  'fcm2-epithete-attribut',
  'fcm2-chaine-accord-expansions',
  'f5-sens-dictionnaire',
  'f5-relations-sens',
  'f5-relations-forme',
  'f5-prefixes-suffixes',
  'f5-etymologie-emprunts',
  'f5-neologismes',
  'f5-derivation-orthographe',
  'f5-memes-radicaux',
  'f5-regularites-orthographiques',
  'fcm2-passe-simple-1er-groupe',
  'fcm2-passe-simple-2e-groupe',
  'fcm2-passe-simple-etre-avoir',
  'fcm2-passe-simple-irreguliers',
  'fcm2-passe-simple-ou-imparfait',
  'gcm2-nature-ville',
  'gcm2-recycler',
  'gcm2-ecoquartier',
  'gcm2-transition',
  'fcm2-plus-que-parfait',
  'fcm2-passe-compose-ou-plus-que-parfait',
  'fcm2-temps-composes-negatifs',
  'fcm2-marques-temps-personne',
  'fcm2-variations-radical',
  'gcm2-departements',
  'gcm2-europe-capitales',
  'gcm2-continents-oceans',
  'p4-vitesses-signaux',
  'p4-frequence',
  'p4-sons-audibles',
  'vcm2-digestion',
  'vcm2-alimentation',
  'vcm2-besoins-alimentaires',
  'vcm2-circulation',
  'fcm2-texte-narratif',
  'fcm2-texte-documentaire',
  'fcm2-inferences',
  'fcm2-sens-mot',
  'fcm2-personnages-narrateur',
  'fcm2-recit-narrateur',
  'fcm2-theatre',
  'fcm2-poesie',
  'fcm2-fable-morale',
  'fcm2-conte-merveilleux',
  'g6-metropoles-monde',
  'g6-ville-peripheries',
  'g6-mobilites',
  'g6-vocabulaire-urbain',
  'h6-cites-grecques',
  'h6-rome-mythe-histoire',
  'h6-monotheisme-juif',
  'h6-citoyennete-athenes',
  'h6-romanisation',
  'h6-chretiens-empire',
  'h6-route-soie-han',
  'vcm2-peuplement',
  'vcm2-relations',
  'vcm2-chaines-alimentaires',
  'vcm2-actions-humaines',
  'v6-decomposeurs',
  'f6-imperatif-present',
  'f6-conditionnel-present',
  'f6-marques-temps',
  'f6-passe-compose-plus-que-parfait',
  'f6-variations-radical',
  'a6-marqueurs-temps',
  'a6-dates-ordinaux',
  'a6-prepositions-lieu',
  'a6-suffixes',
  'a6-noms-composes',
];

describe('détecteur : catalogue', () => {
  it.each(REPRISES)('%s : plus aucun signalement', (id) => {
    const found = getAnySkill(id);
    const chapter = chapterOfAnySkill(id);
    expect(found && chapter).toBeTruthy();
    const report = analyzeSkill(found!, chapter!);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
  });

  it(
    'mode avertissement : liste triée par matière et classe, sans bloquer',
    { timeout: 120_000 },
    async ({ annotate }) => {
      const reports = analyzeCatalog();
      const lines = toTsv(reports).trim().split('\n');
      expect(lines[0]).toContain('matiere\tclasse');
      expect(lines).toHaveLength(reports.length + 1);
      const subjects = reports.map((r) => r.subject);
      expect(subjects).toEqual([...subjects].sort((a, b) => a.localeCompare(b)));
      if (reports.length > 0) await annotate(`Détecteur : ${reports.length} notions à reprendre.`, 'warning');
    },
  );
});
