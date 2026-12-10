import type { Chapter } from '../types.ts';
import { FCM1_ACCORDS } from './accords.ts';
import { FCM1_COMPLEMENTS } from './complements.ts';
import { FCM1_GROUPE_NOMINAL } from './groupe-nominal.ts';
import { FCM1_LECTURE } from './lecture.ts';
import { FCM2_LECTURE } from './lecture-cm2.ts';
import { FCM2_CULTURE } from './culture-cm2.ts';
import { FCM1_NATURE } from './nature.ts';
import { FCM1_ORTHOGRAPHE_MOTS } from './orthographe-mots.ts';
import { FCM1_PHRASES } from './phrases.ts';
import { FCM1_PRESENT } from './present.ts';
import { FCM1_TEMPS } from './temps.ts';
import { FCM2_NATURE } from './nature-cm2.ts';
import { FCM1_VERBE_SUJET } from './verbe-sujet.ts';
import { FCM1_VOCABULAIRE } from './vocabulaire.ts';
import { FCM2_GROUPE_NOMINAL } from './groupe-nominal-cm2.ts';
import { FCM2_PHRASE_SIMPLE } from './phrase-simple.ts';
import { FCM2_PHRASE_COMPLEXE } from './phrase-complexe.ts';
import { FCM2_ACCORDS } from './accords-cm2.ts';
import { FCM2_PASSE_SIMPLE } from './passe-simple.ts';
import { FCM2_TEMPS_COMPOSES } from './temps-composes.ts';
import { FCM2_VOCABULAIRE } from './vocabulaire-cm2.ts';
import { FCM2_ORTHOGRAPHE_MOTS } from './orthographe-mots-cm2.ts';
import { F6_PHRASE_SIMPLE } from './phrase-simple-6e.ts';
import { F6_PRONOMS_GN } from './pronoms-gn-6e.ts';
import { F6_PHRASE_COMPLEXE } from './phrase-complexe-6e.ts';
import { F6_CONJUGAISON } from './conjugaison-6e.ts';
import { F6_ACCORDS } from './accords-6e.ts';
import { F6_VOCABULAIRE } from './vocabulaire-6e.ts';
import { F6_ORTHOGRAPHE } from './orthographe-6e.ts';
import { F6_VALEURS_TEMPS } from './temps-valeurs-6e.ts';
import { F6_LECTURE } from './lecture-6e.ts';
import { F6_CULTURE } from './culture-6e.ts';
import { F5_PHRASE } from './comprendre-phrase-5e.ts';
import { F5_CONSTITUANTS } from './constituants-5e.ts';
import { F5_PAROLES } from './paroles-5e.ts';
import { F5_FORMES } from './formes-5e.ts';
import { F5_TEMPS_MODES } from './temps-modes-5e.ts';
import { F5_ACCORDS } from './accords-5e.ts';
import { F5_VOCABULAIRE } from './vocabulaire-5e.ts';
import { F5_ORTHOGRAPHE } from './orthographe-5e.ts';
import { F5_LECTURE } from './lecture-5e.ts';
import { F5_CULTURE } from './culture-5e.ts';
import { F3_PHRASE_COMPLEXE } from './phrase-complexe-3e.ts';
import { F3_FONCTIONS } from './fonctions-3e.ts';
import { F3_PAROLES } from './paroles-3e.ts';
import { F3_CONJUGAISON } from './conjugaison-3e.ts';
import { F3_VOIX_MODES } from './voix-modes-3e.ts';
import { F3_ACCORDS } from './accords-3e.ts';
import { F3_VOCABULAIRE } from './vocabulaire-3e.ts';
import { F3_ORTHOGRAPHE } from './orthographe-3e.ts';
import { F3_LECTURE } from './lecture-3e.ts';
import { F3_CULTURE } from './culture-3e.ts';
import { F4_SUBORDINATION } from './subordination-4e.ts';
import { F4_FONCTIONS } from './fonctions-4e.ts';
import { F4_PAROLES } from './paroles-4e.ts';
import { F4_TEMPS_PASSIF } from './temps-passif-4e.ts';
import { F4_MODES } from './modes-4e.ts';
import { F4_ACCORDS } from './accords-4e.ts';
import { F4_VOCABULAIRE } from './vocabulaire-4e.ts';
import { F4_ORTHOGRAPHE } from './orthographe-4e.ts';
import { F4_LECTURE } from './lecture-4e.ts';
import { F4_CULTURE } from './culture-4e.ts';

/** Français : chapitres publiés (ADR 0034). Le lot de contenu ajoute ses chapitres ici, sans toucher à catalog.ts. */
export const FRANCAIS_CHAPTERS: readonly Chapter[] = [
  {
    id: 'fcm1-phrases',
    subject: 'francais',
    grade: 'cm1',
    domain: 'grammaire',
    title: 'Types et formes de phrases',
    skills: FCM1_PHRASES,
  },
  {
    id: 'fcm1-verbe-sujet',
    subject: 'francais',
    grade: 'cm1',
    domain: 'grammaire',
    title: 'Le verbe et le sujet',
    skills: FCM1_VERBE_SUJET,
  },
  {
    id: 'fcm1-complements',
    subject: 'francais',
    grade: 'cm1',
    domain: 'grammaire',
    title: 'Les compléments',
    skills: FCM1_COMPLEMENTS,
  },
  {
    id: 'fcm1-nature-mots',
    subject: 'francais',
    grade: 'cm1',
    domain: 'grammaire',
    title: 'Nature des mots',
    skills: FCM1_NATURE,
  },
  {
    id: 'fcm1-groupe-nominal',
    subject: 'francais',
    grade: 'cm1',
    domain: 'grammaire',
    title: 'Le groupe nominal',
    skills: FCM1_GROUPE_NOMINAL,
  },
  {
    id: 'fcm1-accords',
    subject: 'francais',
    grade: 'cm1',
    domain: 'grammaire',
    title: 'Les accords',
    skills: FCM1_ACCORDS,
  },
  {
    id: 'fcm1-present',
    subject: 'francais',
    grade: 'cm1',
    domain: 'conjugaison',
    title: 'Conjuguer au présent',
    skills: FCM1_PRESENT,
  },
  {
    id: 'fcm1-temps',
    subject: 'francais',
    grade: 'cm1',
    domain: 'conjugaison',
    title: 'Imparfait, futur et passé composé',
    skills: FCM1_TEMPS,
  },
  {
    id: 'fcm1-vocabulaire',
    subject: 'francais',
    grade: 'cm1',
    domain: 'vocabulaire',
    title: 'Vocabulaire',
    skills: FCM1_VOCABULAIRE,
  },
  {
    id: 'fcm1-orthographe-mots',
    subject: 'francais',
    grade: 'cm1',
    domain: 'orthographe',
    title: 'Orthographe des mots',
    skills: FCM1_ORTHOGRAPHE_MOTS,
  },
  {
    id: 'fcm1-lecture',
    subject: 'francais',
    grade: 'cm1',
    domain: 'lecture',
    title: 'Lire et comprendre',
    skills: FCM1_LECTURE,
  },
  {
    id: 'fcm2-phrase-simple',
    subject: 'francais',
    grade: 'cm2',
    domain: 'grammaire',
    title: 'Analyser la phrase simple',
    skills: FCM2_PHRASE_SIMPLE,
  },
  {
    id: 'fcm2-nature-mots',
    subject: 'francais',
    grade: 'cm2',
    domain: 'grammaire',
    title: 'Nature des mots',
    skills: FCM2_NATURE,
  },
  {
    id: 'fcm2-groupe-nominal',
    subject: 'francais',
    grade: 'cm2',
    domain: 'grammaire',
    title: 'Le groupe nominal enrichi',
    skills: FCM2_GROUPE_NOMINAL,
  },
  {
    id: 'fcm2-phrase-complexe',
    subject: 'francais',
    grade: 'cm2',
    domain: 'grammaire',
    title: 'Phrase simple et phrase complexe',
    skills: FCM2_PHRASE_COMPLEXE,
  },
  {
    id: 'fcm2-accords',
    subject: 'francais',
    grade: 'cm2',
    domain: 'orthographe',
    title: 'Les accords',
    skills: FCM2_ACCORDS,
  },
  {
    id: 'fcm2-passe-simple',
    subject: 'francais',
    grade: 'cm2',
    domain: 'conjugaison',
    title: 'Le passé simple',
    skills: FCM2_PASSE_SIMPLE,
  },
  {
    id: 'fcm2-temps-composes',
    subject: 'francais',
    grade: 'cm2',
    domain: 'conjugaison',
    title: 'Les temps composés',
    skills: FCM2_TEMPS_COMPOSES,
  },
  {
    id: 'fcm2-vocabulaire',
    subject: 'francais',
    grade: 'cm2',
    domain: 'vocabulaire',
    title: 'Vocabulaire',
    skills: FCM2_VOCABULAIRE,
  },
  {
    id: 'fcm2-orthographe-mots',
    subject: 'francais',
    grade: 'cm2',
    domain: 'orthographe',
    title: 'Orthographe des mots',
    skills: FCM2_ORTHOGRAPHE_MOTS,
  },
  {
    id: 'fcm2-lecture',
    subject: 'francais',
    grade: 'cm2',
    domain: 'lecture',
    title: 'Lire et comprendre',
    skills: FCM2_LECTURE,
  },
  {
    id: 'fcm2-culture-litteraire',
    subject: 'francais',
    grade: 'cm2',
    domain: 'litterature',
    title: 'Culture littéraire',
    skills: FCM2_CULTURE,
  },
  {
    id: 'f6-phrase-simple',
    subject: 'francais',
    grade: '6e',
    domain: 'grammaire',
    title: 'La phrase simple',
    skills: F6_PHRASE_SIMPLE,
  },
  {
    id: 'f6-pronoms-gn',
    subject: 'francais',
    grade: '6e',
    domain: 'grammaire',
    title: 'Pronoms et groupe nominal',
    skills: F6_PRONOMS_GN,
  },
  {
    id: 'f6-phrase-complexe',
    subject: 'francais',
    grade: '6e',
    domain: 'grammaire',
    title: 'La phrase complexe',
    skills: F6_PHRASE_COMPLEXE,
  },
  {
    id: 'f6-conjugaison',
    subject: 'francais',
    grade: '6e',
    domain: 'conjugaison',
    title: 'Conjugaison',
    skills: F6_CONJUGAISON,
  },
  {
    id: 'f6-accords',
    subject: 'francais',
    grade: '6e',
    domain: 'orthographe',
    title: 'Les accords',
    skills: F6_ACCORDS,
  },
  {
    id: 'f6-vocabulaire',
    subject: 'francais',
    grade: '6e',
    domain: 'vocabulaire',
    title: 'Vocabulaire',
    skills: F6_VOCABULAIRE,
  },
  {
    id: 'f6-orthographe',
    subject: 'francais',
    grade: '6e',
    domain: 'orthographe',
    title: 'Orthographe',
    skills: F6_ORTHOGRAPHE,
  },
  {
    id: 'f6-valeurs-temps',
    subject: 'francais',
    grade: '6e',
    domain: 'conjugaison',
    title: 'Valeurs des temps',
    skills: F6_VALEURS_TEMPS,
  },
  {
    id: 'f6-lecture',
    subject: 'francais',
    grade: '6e',
    domain: 'lecture',
    title: 'Lire et comprendre',
    skills: F6_LECTURE,
  },
  {
    id: 'f6-culture-litteraire',
    subject: 'francais',
    grade: '6e',
    domain: 'litterature',
    title: 'Culture littéraire',
    skills: F6_CULTURE,
  },
  {
    id: 'f5-phrase',
    subject: 'francais',
    grade: '5e',
    domain: 'grammaire',
    title: 'Comprendre la phrase',
    skills: F5_PHRASE,
  },
  {
    id: 'f5-constituants',
    subject: 'francais',
    grade: '5e',
    domain: 'grammaire',
    title: 'Les constituants de la phrase',
    skills: F5_CONSTITUANTS,
  },
  {
    id: 'f5-paroles-registres',
    subject: 'francais',
    grade: '5e',
    domain: 'grammaire',
    title: 'Paroles rapportées et registres',
    skills: F5_PAROLES,
  },
  {
    id: 'f5-formes-verbales',
    subject: 'francais',
    grade: '5e',
    domain: 'conjugaison',
    title: 'Formes verbales',
    skills: F5_FORMES,
  },
  {
    id: 'f5-temps-modes',
    subject: 'francais',
    grade: '5e',
    domain: 'conjugaison',
    title: 'Emploi des temps et des modes',
    skills: F5_TEMPS_MODES,
  },
  {
    id: 'f5-accords',
    subject: 'francais',
    grade: '5e',
    domain: 'orthographe',
    title: 'Les accords',
    skills: F5_ACCORDS,
  },
  {
    id: 'f5-vocabulaire',
    subject: 'francais',
    grade: '5e',
    domain: 'vocabulaire',
    title: 'Vocabulaire',
    skills: F5_VOCABULAIRE,
  },
  {
    id: 'f5-orthographe',
    subject: 'francais',
    grade: '5e',
    domain: 'orthographe',
    title: 'Orthographe',
    skills: F5_ORTHOGRAPHE,
  },
  {
    id: 'f5-lecture',
    subject: 'francais',
    grade: '5e',
    domain: 'lecture',
    title: 'Lire et comprendre',
    skills: F5_LECTURE,
  },
  {
    id: 'f5-culture-litteraire',
    subject: 'francais',
    grade: '5e',
    domain: 'litterature',
    title: 'Culture littéraire',
    skills: F5_CULTURE,
  },
  {
    id: 'f4-subordination',
    subject: 'francais',
    grade: '4e',
    domain: 'grammaire',
    title: 'La subordination',
    skills: F4_SUBORDINATION,
  },
  {
    id: 'f4-fonctions',
    subject: 'francais',
    grade: '4e',
    domain: 'grammaire',
    title: 'Fonctions',
    skills: F4_FONCTIONS,
  },
  {
    id: 'f4-paroles-registres',
    subject: 'francais',
    grade: '4e',
    domain: 'grammaire',
    title: 'Paroles rapportées et registres',
    skills: F4_PAROLES,
  },
  {
    id: 'f4-temps-passif',
    subject: 'francais',
    grade: '4e',
    domain: 'conjugaison',
    title: 'Temps composés et voix passive',
    skills: F4_TEMPS_PASSIF,
  },
  {
    id: 'f4-modes-valeurs',
    subject: 'francais',
    grade: '4e',
    domain: 'conjugaison',
    title: 'Modes et valeurs',
    skills: F4_MODES,
  },
  {
    id: 'f4-accords',
    subject: 'francais',
    grade: '4e',
    domain: 'orthographe',
    title: 'Les accords',
    skills: F4_ACCORDS,
  },
  {
    id: 'f4-vocabulaire',
    subject: 'francais',
    grade: '4e',
    domain: 'vocabulaire',
    title: 'Vocabulaire',
    skills: F4_VOCABULAIRE,
  },
  {
    id: 'f4-orthographe',
    subject: 'francais',
    grade: '4e',
    domain: 'orthographe',
    title: 'Orthographe',
    skills: F4_ORTHOGRAPHE,
  },
  {
    id: 'f4-lecture',
    subject: 'francais',
    grade: '4e',
    domain: 'lecture',
    title: 'Lire et comprendre',
    skills: F4_LECTURE,
  },
  {
    id: 'f4-culture-litteraire',
    subject: 'francais',
    grade: '4e',
    domain: 'litterature',
    title: 'Culture littéraire',
    skills: F4_CULTURE,
  },
  {
    id: 'f3-phrase-complexe',
    subject: 'francais',
    grade: '3e',
    domain: 'grammaire',
    title: 'La phrase complexe',
    skills: F3_PHRASE_COMPLEXE,
  },
  {
    id: 'f3-fonctions',
    subject: 'francais',
    grade: '3e',
    domain: 'grammaire',
    title: 'Fonctions dans les structures complexes',
    skills: F3_FONCTIONS,
  },
  {
    id: 'f3-paroles',
    subject: 'francais',
    grade: '3e',
    domain: 'grammaire',
    title: 'Paroles rapportées et registres',
    skills: F3_PAROLES,
  },
  {
    id: 'f3-conjugaison',
    subject: 'francais',
    grade: '3e',
    domain: 'conjugaison',
    title: 'Conjugaison',
    skills: F3_CONJUGAISON,
  },
  {
    id: 'f3-voix-modes',
    subject: 'francais',
    grade: '3e',
    domain: 'conjugaison',
    title: 'Voix, modes et valeurs',
    skills: F3_VOIX_MODES,
  },
  {
    id: 'f3-accords',
    subject: 'francais',
    grade: '3e',
    domain: 'grammaire',
    title: 'Les accords',
    skills: F3_ACCORDS,
  },
  {
    id: 'f3-vocabulaire',
    subject: 'francais',
    grade: '3e',
    domain: 'vocabulaire',
    title: 'Vocabulaire',
    skills: F3_VOCABULAIRE,
  },
  {
    id: 'f3-orthographe',
    subject: 'francais',
    grade: '3e',
    domain: 'orthographe',
    title: 'Orthographe (type brevet)',
    skills: F3_ORTHOGRAPHE,
  },
  {
    id: 'f3-lecture',
    subject: 'francais',
    grade: '3e',
    domain: 'lecture',
    title: 'Lire et comprendre (type brevet)',
    skills: F3_LECTURE,
  },
  {
    id: 'f3-culture-litteraire',
    subject: 'francais',
    grade: '3e',
    domain: 'litterature',
    title: 'Culture littéraire',
    skills: F3_CULTURE,
  },
];
