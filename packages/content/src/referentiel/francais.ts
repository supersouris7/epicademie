import { E, o } from './gabarit.ts';
import type { Referential } from './types.ts';

/**
 * Référentiel d'évaluation du français, CM1 → 3e. Une compétence par chapitre de `francais/`
 * (domaines : grammaire, conjugaison, orthographe, vocabulaire, lecture, littérature).
 * Les prérequis suivent la progression du programme : la phrase, puis la conjugaison,
 * puis les accords, la lecture restant essentielle à chaque classe.
 */
export const FRANCAIS_REFERENTIAL: Referential = {
  subject: 'francais',
  version: 1,
  grades: {
    cm1: [
      E('fcm1-phrases'),
      E('fcm1-verbe-sujet', 'fcm1-phrases'),
      E('fcm1-complements', 'fcm1-verbe-sujet'),
      E('fcm1-nature-mots', 'fcm1-verbe-sujet'),
      E('fcm1-groupe-nominal', 'fcm1-nature-mots'),
      E('fcm1-accords', 'fcm1-groupe-nominal'),
      E('fcm1-present', 'fcm1-verbe-sujet'),
      o('fcm1-temps', 'fcm1-present'),
      o('fcm1-vocabulaire'),
      o('fcm1-orthographe-mots'),
      E('fcm1-lecture', 'fcm1-phrases'),
    ],
    cm2: [
      E('fcm2-phrase-simple', 'fcm1-verbe-sujet', 'fcm1-complements'),
      E('fcm2-nature-mots', 'fcm1-nature-mots'),
      E('fcm2-groupe-nominal', 'fcm1-groupe-nominal'),
      E('fcm2-phrase-complexe', 'fcm2-phrase-simple'),
      E('fcm2-accords', 'fcm1-accords', 'fcm2-groupe-nominal'),
      o('fcm2-passe-simple', 'fcm1-temps'),
      o('fcm2-temps-composes', 'fcm2-passe-simple', 'fcm1-temps'),
      o('fcm2-vocabulaire', 'fcm1-vocabulaire'),
      o('fcm2-orthographe-mots', 'fcm1-orthographe-mots'),
      E('fcm2-lecture', 'fcm1-lecture'),
      o('fcm2-culture-litteraire', 'fcm2-lecture'),
    ],
    '6e': [
      E('f6-phrase-simple', 'fcm2-phrase-simple'),
      E('f6-pronoms-gn', 'fcm2-groupe-nominal'),
      E('f6-phrase-complexe', 'fcm2-phrase-complexe', 'f6-phrase-simple'),
      E('f6-conjugaison', 'fcm1-present', 'fcm2-temps-composes'),
      E('f6-accords', 'fcm2-accords'),
      o('f6-vocabulaire', 'fcm2-vocabulaire'),
      o('f6-orthographe', 'fcm2-orthographe-mots'),
      E('f6-valeurs-temps', 'f6-conjugaison', 'fcm2-temps-composes'),
      E('f6-lecture', 'fcm2-lecture'),
      o('f6-culture-litteraire', 'fcm2-culture-litteraire'),
    ],
    '5e': [
      E('f5-phrase', 'f6-phrase-complexe'),
      E('f5-constituants', 'f6-pronoms-gn', 'f6-phrase-simple'),
      o('f5-paroles-registres', 'f6-phrase-complexe'),
      E('f5-formes-verbales', 'f6-conjugaison'),
      E('f5-temps-modes', 'f6-valeurs-temps', 'f5-formes-verbales'),
      E('f5-accords', 'f6-accords'),
      o('f5-vocabulaire', 'f6-vocabulaire'),
      o('f5-orthographe', 'f6-orthographe'),
      E('f5-lecture', 'f6-lecture'),
      o('f5-culture-litteraire', 'f6-culture-litteraire'),
    ],
    '4e': [
      E('f4-subordination', 'f5-phrase'),
      E('f4-fonctions', 'f5-constituants'),
      o('f4-paroles-registres', 'f5-paroles-registres'),
      E('f4-temps-passif', 'f5-temps-modes'),
      E('f4-modes-valeurs', 'f5-temps-modes'),
      E('f4-accords', 'f5-accords'),
      o('f4-vocabulaire', 'f5-vocabulaire'),
      o('f4-orthographe', 'f5-orthographe'),
      E('f4-lecture', 'f5-lecture'),
      o('f4-culture-litteraire', 'f5-culture-litteraire'),
    ],
    '3e': [
      E('f3-phrase-complexe', 'f4-subordination', 'f5-phrase'),
      E('f3-fonctions', 'f4-fonctions'),
      o('f3-paroles', 'f4-paroles-registres'),
      E('f3-conjugaison', 'f6-conjugaison', 'f5-formes-verbales'),
      E('f3-voix-modes', 'f4-modes-valeurs', 'f3-conjugaison'),
      E('f3-accords', 'f4-accords'),
      o('f3-vocabulaire', 'f4-vocabulaire'),
      E('f3-orthographe', 'f4-orthographe'),
      E('f3-lecture', 'f4-lecture'),
      o('f3-culture-litteraire', 'f4-culture-litteraire'),
    ],
  },
};
