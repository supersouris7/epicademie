import { describe, expect, it } from 'vitest';
import {
  CHAPTERS,
  RETIRED_CHAPTERS,
  allSkillEntries,
  allSkillIds,
  battlePools,
  chaptersOf,
  generate,
  getChapter,
  getChapterOfSkill,
  getOpenChapter,
  getSkill,
  isFreeChapter,
} from './catalog.ts';

describe('chapitres hors du programme du CM1 (arrêté du 22 avril 2026)', () => {
  const ids = (subject: string, grade: 'cm1' | 'cm2') => chaptersOf(subject, grade).map((c) => c.id);
  const retired = getChapter('gcm1-se-loger')!;

  it('géographie : « Se loger, travailler, avoir des loisirs » n’est plus proposé nulle part', () => {
    expect(ids('geographie', 'cm1')).not.toContain('gcm1-se-loger');
    expect(CHAPTERS.map((c) => c.id)).not.toContain('gcm1-se-loger');
    expect(getOpenChapter('gcm1-se-loger')).toBeUndefined();
    for (const s of retired.skills) {
      expect(allSkillIds()).not.toContain(s.id);
      expect(allSkillEntries().map((e) => e.skill.id)).not.toContain(s.id);
    }
  });

  it('l’historique reste affichable : titres retrouvés et questions régénérées', () => {
    expect(RETIRED_CHAPTERS.map((c) => c.id)).toEqual(['gcm1-se-loger']);
    expect(retired.title).toBe('Se loger, travailler, avoir des loisirs');
    expect(battlePools(retired.id)?.mobs).toHaveLength(retired.skills.length);
    for (const s of retired.skills) {
      expect(getSkill(s.id)?.title).toBe(s.title);
      expect(getChapterOfSkill(s.id)?.retired).toBe(true);
      expect(generate(s.id, 1, 1).prompt).toBeTruthy();
    }
  });

  it('histoire : « Révolution et Empire » passe du CM1 au CM2, avec les mêmes notions', () => {
    expect(ids('histoire', 'cm1')).not.toContain('hcm1-revolution-empire');
    expect(ids('histoire', 'cm2')).toContain('hcm1-revolution-empire');
    expect(getOpenChapter('hcm1-revolution-empire')?.skills.map((s) => s.id)).toEqual([
      'hcm1-1789-execution',
      'hcm1-nation',
      'hcm1-napoleon',
      'hcm1-heritages-revolution',
    ]);
  });

  it('les chapitres gratuits du CM1 et du CM2 ne changent pas', () => {
    // « Repères : la France » rebasculé au CM2 : le chapitre gratuit du CM1 en géographie est « Les lieux où j’habite ».
    for (const id of ['gcm1-lieux', 'hcm1-reperes', 'hcm2-reperes']) expect(isFreeChapter(id)).toBe(true);
    expect(isFreeChapter('gcm2-regions')).toBe(false);
    expect(isFreeChapter('hcm1-revolution-empire')).toBe(false);
  });
});
