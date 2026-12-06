import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import {
  ACTIVITIES,
  AXES,
  AXIS_FACTS,
  COMMIT,
  COMMIT_RIDDLES,
  MEDIA,
  MEDIA_RIDDLES,
  REFERENCES,
  TRAVEL_3E,
  TRAVEL_RIDDLES,
  WORD_FACTS,
  WORK,
  WORK_RIDDLES,
} from './vocabulaire-3e-faits.ts';
import { ENGLISH_VOCABULARY_3E_CHAPTER } from './vocabulaire-3e.ts';
import { blanked } from './vocabulaire-5e.ts';

const CHAPTER = ENGLISH_VOCABULARY_3E_CHAPTER;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const THEMES = [
  { id: 'a3-voc-engagement', words: COMMIT, riddles: COMMIT_RIDDLES },
  { id: 'a3-voc-medias', words: MEDIA, riddles: MEDIA_RIDDLES },
  { id: 'a3-voc-travail', words: WORK, riddles: WORK_RIDDLES },
  { id: 'a3-voc-voyages', words: TRAVEL_3E, riddles: TRAVEL_RIDDLES },
];
const cache = new Map<string, Question[]>();
const questions = (id: string, level: Level) => {
  const key = `${id}-${level}`;
  const found = cache.get(key) ?? Array.from({ length: 500 }, (_, i) => generate(id, level, i + 1));
  cache.set(key, found);
  return found;
};
const text = (q: Question, t: string) => check(q, { kind: 'text', text: t }).correct;

describe('anglais 3e : vocabulaire thématique', () => {
  it('5 notions à 5 niveaux, sources, sens et mots en gras définis', () => {
    expect(CHAPTER.skills.map((s) => s.id)).toEqual([...THEMES.map((t) => t.id), 'a3-reperes-axes']);
    for (const skill of CHAPTER.skills) {
      expect(skillLevels(skill)).toBe(5);
      expect(skill.lesson.sources).toContain('anglais-college-2025');
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(skill.sens?.length, skill.id).toBeGreaterThan(0);
      expect(sensIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter: CHAPTER }), skill.id).toEqual([]);
    }
  });

  it('chaque fait a un identifiant unique, une source autorisée et une citation', () => {
    const facts = [...WORD_FACTS, ...AXIS_FACTS];
    expect(new Set(facts.map((f) => f.id)).size).toBe(facts.length);
    for (const f of facts) {
      expect(isAllowedUrl(getSource(f.sourceId)!.url), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    for (const r of REFERENCES)
      expect(
        AXIS_FACTS.some((f) => f.id === r.fact),
        r.name,
      ).toBe(true);
  });

  it('chaque mot figure dans une citation et a sa phrase à trou', () => {
    const quotes = WORD_FACTS.map((f) => f.quote.toLowerCase()).join(' | ');
    for (const { words } of THEMES) {
      expect(new Set(words.map((t) => t.en)).size).toBe(words.length);
      expect(new Set(words.map((t) => t.fr)).size).toBe(words.length);
      for (const t of words) {
        const forms = [t.en, ...t.alt].map((f) => f.replace(/^to /, ''));
        expect(
          forms.some((f) => quotes.includes(f)),
          t.en,
        ).toBe(true);
        expect(blanked(t), t.en).toContain('…');
        expect(blanked(t).toLowerCase(), t.en).not.toContain(t.en);
        expect([t.en, ...t.alt], t.en).not.toContain(t.typo);
      }
    }
  });

  it('une même forme anglaise ne désigne pas deux mots d’un thème', () => {
    for (const { words } of THEMES) {
      const forms = words.flatMap((t) => [t.en, ...t.alt]);
      expect(new Set(forms).size, forms.join()).toBe(forms.length);
    }
  });

  it('questions valides, niveaux distincts, au moins deux erreurs expliquées', () => {
    for (const skill of CHAPTER.skills) {
      const byLevel = LEVELS.map((l) => questions(skill.id, l));
      for (const qs of byLevel) expect(validateVariants(qs), skill.id).toEqual([]);
      expect(
        new Set(byLevel.map((qs) => qs.map((q) => `${q.prompt} ${q.figure?.kind ?? ''}`).join('|'))).size,
        skill.id,
      ).toBe(5);
      const reasons = new Set(byLevel.flatMap((qs) => qs.flatMap((q) => q.traps.map((t) => t.why))));
      expect(reasons.size, skill.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('explications lisibles sans adulte et variété suffisante : aucun indice du détecteur', () => {
    for (const skill of CHAPTER.skills) expect(analyzeSkill(skill, CHAPTER).counts, skill.id).toEqual({});
  });

  it('saisie : variantes acceptées, pièges refusés', () => {
    for (const skill of CHAPTER.skills)
      for (const l of LEVELS)
        for (const q of questions(skill.id, l)) {
          if (q.answer.kind !== 'text') continue;
          for (const a of q.answer.accepted) expect(text(q, a), `${q.prompt} ${a}`).toBe(true);
          for (const t of q.traps) if ('text' in t) expect(text(q, t.text), `${q.prompt} ${t.text}`).toBe(false);
          expect(q.hint.toLowerCase(), q.prompt).not.toContain(q.answer.accepted[0]!.toLowerCase());
        }
  });

  it('synonymes et variantes d’écriture', () => {
    const find = (id: string, level: Level, needle: string) =>
      questions(id, level).find((q) => q.answer.kind === 'text' && q.answer.accepted.includes(needle))!;
    const talk = find('a3-voc-medias', 4, 'to give a speech');
    for (const t of ['give a speech', 'To make a speech.', 'to deliver a speech']) expect(text(talk, t), t).toBe(true);
    const boss = find('a3-voc-travail', 4, 'odd job');
    for (const t of ['part-time job', 'an odd job', 'the odd job']) expect(text(boss, t), t).toBe(true);
    const asylum = find('a3-voc-voyages', 4, 'to seek asylum');
    for (const t of ['seek asylum', 'to ask for asylum']) expect(text(asylum, t), t).toBe(true);
  });

  it('niveau 5 : définitions sans le mot, première lettre donnée, réponses acceptées', () => {
    for (const { id, words, riddles } of THEMES) {
      expect(new Set(riddles.map((r) => r[0])).size).toBe(riddles.length);
      for (const [en, clue] of riddles) {
        const t = words.find((w) => w.en === en);
        expect(t, en).toBeDefined();
        for (const form of [en, ...t!.alt]) expect(clue, `${en} ${form}`).not.toMatch(new RegExp(`\\b${form}\\b`, 'i'));
      }
      for (const q of questions(id, 5)) {
        if (q.answer.kind !== 'cloze' || q.figure?.kind !== 'document') throw new Error('texte à trous attendu');
        const { lines } = q.figure;
        q.answer.blanks.forEach((b, i) => {
          if (b.mode !== 'text') throw new Error('saisie attendue');
          const line = lines[i]!;
          expect(line).toContain(`(${b.accepted[0]!.slice(0, 1)}…)`);
        });
      }
    }
  });

  it('le mémo ne donne aucun mot attendu aux niveaux 4 et 5', () => {
    for (const { id, riddles } of THEMES) {
      const memo = CHAPTER.skills
        .find((s) => s.id === id)!
        .lesson.memo.join(' ')
        .toLowerCase();
      const asked = new Set(riddles.map((r) => r[0]));
      for (const q of questions(id, 4)) if (q.answer.kind === 'text') asked.add(q.answer.accepted[0]!);
      for (const word of asked) expect(memo, `${id} ${word}`).not.toContain(`« ${word} »`);
    }
  });

  it('repères : présentations sans le nom, descriptions distinctes', () => {
    for (const key of ['about', 'short', 'clue'] as const)
      expect(new Set(REFERENCES.map((r) => r[key])).size, key).toBe(REFERENCES.length);
    for (const r of REFERENCES) {
      for (const form of r.accepted) expect(r.clue.toLowerCase(), r.name).not.toContain(form.toLowerCase());
      expect(r.accepted, r.name).not.toContain(r.typo);
    }
  });

  it('axes : les six axes officiels, deux activités par axe', () => {
    expect(AXES).toHaveLength(6);
    for (const [i] of AXES.entries()) expect(ACTIVITIES.filter((a) => a[0] === i)).toHaveLength(2);
  });
});
