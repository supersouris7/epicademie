import { describe, expect, it } from 'vitest';
import { allSkillEntries, generate } from './catalog.ts';
import { createRng } from './rng.ts';
import { skillLevels, type Level } from './types.ts';

/**
 * Plus de synthèse vocale (ADR 0061) : aucune question avec `audio` n'est posée. Notions ENTIÈREMENT fondées sur l'écoute
 * (toutes leurs questions ont un audio), à retirer des parcours jouables : aucune à ce jour, car chaque notion d'écoute
 * garde ses variantes de lecture (document « Lis le texte »). Toute nouvelle notion 100 % audio fera échouer ce test
 * tant qu'elle n'est pas retirée des chapitres.
 */
const NOTIONS_ENTIEREMENT_AUDIO: readonly string[] = [];
const SEEDS = 60;

describe('questions sans audio', () => {
  const entries = allSkillEntries();

  it('generate() ne renvoie jamais de question avec audio (notions d’entraînement et de boss)', () => {
    const withAudio: string[] = [];
    for (const { skill } of entries) {
      for (let level = 1; level <= skillLevels(skill); level++) {
        for (let seed = 0; seed < SEEDS; seed++) {
          if (generate(skill.id, level as Level, seed).audio) withAudio.push(`${skill.id} n${level} #${seed}`);
        }
      }
    }
    expect(withAudio).toEqual([]);
  }, 60_000); // parcourt toutes les notions : plusieurs secondes sur la CI

  it('la graine reste celle demandée et la question est déterministe', () => {
    const { skill } = entries.find((e) => e.skill.id === 'a6-message-court')!;
    for (let seed = 0; seed < 20; seed++) {
      const a = generate(skill.id, 1, seed);
      expect(a.seed).toBe(seed);
      expect(generate(skill.id, 1, seed)).toEqual(a);
    }
  });

  it('la liste des notions entièrement audio retirées est explicite et à jour', () => {
    const entierement: string[] = [];
    let avecAudio = 0;
    for (const { skill } of entries) {
      let sansAudio = 0;
      for (let level = 1; level <= skillLevels(skill); level++) {
        for (let seed = 0; seed < SEEDS; seed++) {
          if (skill.generate(createRng(seed), level as Level).audio) avecAudio++;
          else sansAudio++;
        }
      }
      if (sansAudio === 0) entierement.push(skill.id);
    }
    expect(avecAudio).toBeGreaterThan(0); // le test garde un sens : le contenu a encore des audio
    expect(entierement).toEqual(NOTIONS_ENTIEREMENT_AUDIO);
    const listed = new Set(entries.map((e) => e.skill.id));
    for (const id of NOTIONS_ENTIEREMENT_AUDIO) expect(listed.has(id)).toBe(false); // retirées des parcours
  }, 60_000); // parcourt toutes les notions : plusieurs secondes sur la CI

  it('chaque niveau d’une notion garde des questions sans audio', () => {
    const vides: string[] = [];
    for (const { skill } of entries) {
      for (let level = 1; level <= skillLevels(skill); level++) {
        let ok = false;
        for (let seed = 0; seed < SEEDS && !ok; seed++) ok = !skill.generate(createRng(seed), level as Level).audio;
        if (!ok) vides.push(`${skill.id} n${level}`);
      }
    }
    expect(vides).toEqual([]);
  }, 60_000); // parcourt toutes les notions : plusieurs secondes sur la CI
});
