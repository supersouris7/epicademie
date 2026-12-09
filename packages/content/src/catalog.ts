import { MATHS_CHAPTERS } from './maths/index.ts';
import { ANGLAIS_CHAPTERS } from './anglais/index.ts';
import { ESPAGNOL_CHAPTERS } from './espagnol/index.ts';
import { PHYSIQUE_CHAPTERS } from './physique/index.ts';
import { GEOGRAPHIE_CHAPTERS, GEOGRAPHIE_RETIRED_CHAPTERS } from './geographie/index.ts';
import { HISTOIRE_CHAPTERS } from './histoire/index.ts';
import { FRANCAIS_CHAPTERS } from './francais/index.ts';
import { EMC_CHAPTERS } from './emc/index.ts';
import { ST_CHAPTERS } from './sciences/st/index.ts';
import { SVT_CHAPTERS } from './sciences/svt/index.ts';
import { TECHNO_CHAPTERS } from './sciences/techno/index.ts';
import type { SubjectId } from '@epicademie/shared';
import * as core from './catalog-core.ts';

/**
 * Catalogue complet, installé à l'import : serveur et tests (le contenu y est toujours là, de façon
 * synchrone). Le web prend `catalog-lazy.ts` à la place (alias de `vite.config.ts`).
 */
core.installContent('maths', MATHS_CHAPTERS);
core.installContent('francais', FRANCAIS_CHAPTERS);
core.installContent('anglais', ANGLAIS_CHAPTERS);
core.installContent('espagnol', ESPAGNOL_CHAPTERS);
core.installContent('histoire', [...HISTOIRE_CHAPTERS, ...EMC_CHAPTERS]);
core.installContent('geographie', GEOGRAPHIE_CHAPTERS, GEOGRAPHIE_RETIRED_CHAPTERS);
core.installContent('sciences', [...PHYSIQUE_CHAPTERS, ...ST_CHAPTERS, ...SVT_CHAPTERS, ...TECHNO_CHAPTERS]);

/**
 * Les exports sont des constantes de ce module (et non `export * from` le noyau) : les bundlers ne peuvent pas
 * contourner ce fichier, donc l'installation ci-dessus a toujours lieu (serveur compris).
 */
export const CHAPTERS = core.CHAPTERS;
export const RETIRED_CHAPTERS = core.RETIRED_CHAPTERS;
export const isContentLoaded = core.isContentLoaded;
export const getSkill = core.getSkill;
export const getChapterOfSkill = core.getChapterOfSkill;
export const getChapter = core.getChapter;
export const getOpenChapter = core.getOpenChapter;
export const ADULT_PATHS = core.ADULT_PATHS;
export const chaptersOf = core.chaptersOf;
export const gradesOf = core.gradesOf;
export const allSkillIds = core.allSkillIds;
export const getAnySkill = core.getAnySkill;
export const isBossSkill = core.isBossSkill;
export const chapterOfAnySkill = core.chapterOfAnySkill;
export const gradeOfSkill = core.gradeOfSkill;
export const isFreeChapter = core.isFreeChapter;
export const allSkillEntries = core.allSkillEntries;
export const bossChapters = core.bossChapters;
export const battlePools = core.battlePools;
export const maxLevelOf = core.maxLevelOf;
export const generate = core.generate;
export const generateWithAudio = core.generateWithAudio;

/** Tout est déjà là : rien à attendre (même signature que dans `catalog-lazy.ts`). */
export const loadContent: (subjects?: readonly SubjectId[]) => Promise<void> = () => Promise.resolve();
