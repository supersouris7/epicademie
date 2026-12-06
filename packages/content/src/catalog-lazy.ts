import type { SubjectId } from '@epicademie/shared';
import { installContent, isContentLoaded } from './catalog-core.ts';
import type { Chapter } from './types.ts';

export {
  CHAPTERS,
  RETIRED_CHAPTERS,
  isContentLoaded,
  getSkill,
  getChapterOfSkill,
  getChapter,
  getOpenChapter,
  ADULT_PATHS,
  chaptersOf,
  gradesOf,
  allSkillIds,
  getAnySkill,
  isBossSkill,
  chapterOfAnySkill,
  gradeOfSkill,
  isFreeChapter,
  allSkillEntries,
  bossChapters,
  battlePools,
  maxLevelOf,
  generate,
  generateWithAudio,
} from './catalog-core.ts';

interface Subject {
  readonly chapters: readonly Chapter[];
  readonly retired?: readonly Chapter[];
}

/** Contenu de chaque matière : un morceau de code par matière, téléchargé à la première demande. */
const LOADERS: Record<SubjectId, () => Promise<Subject>> = {
  maths: async () => ({ chapters: (await import('./maths/index.ts')).MATHS_CHAPTERS }),
  francais: async () => ({ chapters: (await import('./francais/index.ts')).FRANCAIS_CHAPTERS }),
  anglais: async () => ({ chapters: (await import('./anglais/index.ts')).ANGLAIS_CHAPTERS }),
  espagnol: async () => ({ chapters: (await import('./espagnol/index.ts')).ESPAGNOL_CHAPTERS }),
  histoire: async () => {
    const [histoire, emc] = await Promise.all([import('./histoire/index.ts'), import('./emc/index.ts')]);
    return { chapters: [...histoire.HISTOIRE_CHAPTERS, ...emc.EMC_CHAPTERS] };
  },
  geographie: async () => {
    const geographie = await import('./geographie/index.ts');
    return { chapters: geographie.GEOGRAPHIE_CHAPTERS, retired: geographie.GEOGRAPHIE_RETIRED_CHAPTERS };
  },
  sciences: async () => {
    const [physique, st, svt, techno] = await Promise.all([
      import('./physique/index.ts'),
      import('./sciences/st/index.ts'),
      import('./sciences/svt/index.ts'),
      import('./sciences/techno/index.ts'),
    ]);
    return {
      chapters: [...physique.PHYSIQUE_CHAPTERS, ...st.ST_CHAPTERS, ...svt.SVT_CHAPTERS, ...techno.TECHNO_CHAPTERS],
    };
  },
};

const pending = new Map<SubjectId, Promise<void>>();

function load(subject: SubjectId): Promise<void> {
  let request = pending.get(subject);
  if (!request) {
    request = LOADERS[subject]().then(
      ({ chapters, retired }) => installContent(subject, chapters, retired),
      (error: unknown) => {
        pending.delete(subject);
        throw error;
      },
    );
    pending.set(subject, request);
  }
  return request;
}

/**
 * Charge le contenu complet de matières (toutes si `subjects` est omis) : leçons et générateurs de
 * questions. Les menus et la progression n'en ont pas besoin (index) ; les écrans de jeu, si.
 * Un échec (réseau) n'est pas mémorisé : la demande suivante réessaie.
 */
export async function loadContent(subjects: readonly SubjectId[] = Object.keys(LOADERS) as SubjectId[]): Promise<void> {
  await Promise.all(subjects.filter((subject) => !isContentLoaded(subject)).map(load));
}
