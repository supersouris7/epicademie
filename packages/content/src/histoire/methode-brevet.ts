import type { Skill } from '../types.ts';
import { NOTIONS_METHODE } from './methode-brevet-documents.ts';
import { notionBrevet, type NotionBrevet } from './methode-brevet-guide.ts';
import { NOTIONS_REPERES } from './methode-brevet-reperes.ts';

/**
 * 3e, « Repères et méthode (brevet) » (lot hi-3e-05) : compétences « Se repérer dans le temps », « Analyser et
 * comprendre un document » et lexique spécifique du programme du cycle 4, appliquées aux repères des classes de 5e,
 * 4e et 3e. Chaque fait cite sa source et la citation exacte (`methode-brevet-sources.ts`).
 */
export const SOURCE = 'cycle4-2020';

export const NOTIONS: readonly NotionBrevet[] = [...NOTIONS_REPERES, ...NOTIONS_METHODE];
export const SKILLS: readonly Skill[] = NOTIONS.map((n) => notionBrevet(n, SOURCE));
