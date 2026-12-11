import { describe, expect, it } from 'vitest';
import { generateWithAudio as generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { de } from './temps.ts';
import { DOCS, EVENTS, INTENTS, LANDMARKS, PLANS, STORIES } from './ecoute-4e-donnees.ts';
import { FAITS } from './ecoute-4e-faits.ts';
import { ENGLISH_LISTENING_4E_CHAPTER as CHAPTER } from './ecoute-4e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const questions = (id: string, level: Level) => Array.from({ length: 600 }, (_, i) => generate(id, level, i + 1));
/** Texte entendu ou affiché. */
const content = (q: Question) => q.audio?.text ?? (q.figure?.kind === 'document' ? q.figure.lines.join(' ') : '');
const accepts = (q: Question, ...answers: string[]) => {
  for (const text of answers) expect(check(q, { kind: 'text', text }).correct, `${q.prompt} → ${text}`).toBe(true);
};
const refuses = (q: Question, ...answers: string[]) => {
  for (const text of answers) expect(check(q, { kind: 'text', text }).correct, `${q.prompt} → ${text}`).toBe(false);
};
const STOP = new Set(
  (
    'a an and are at be before by can do does for from has have here i in is it its me my no not now of on or our ' +
    'put some take that the their them these this to today tonight was we will with you your what when how ' +
    'did all after also first then next finally who she he her his'
  ).split(' '),
);
const counts = (lines: readonly string[]) => {
  const out = new Map<string, number>();
  for (const w of lines
    .join(' ')
    .toLowerCase()
    .match(/[a-z’]+/g) ?? [])
    if (!STOP.has(w)) out.set(w, (out.get(w) ?? 0) + 1);
  return out;
};

describe('anglais 4e : écouter et comprendre', () => {
  it('3 notions à 5 niveaux, sources, sens, mots en gras définis et lisibilité sans signalement', () => {
    expect(CHAPTER.skills.map((s) => s.id)).toEqual([
      'a4-document-audio',
      'a4-informations-essentielles',
      'a4-ecoute-reperes',
    ]);
    for (const skill of CHAPTER.skills) {
      expect(skillLevels(skill)).toBe(5);
      expect(skill.lesson.sources).toContain('anglais-college-2025');
      expect(sourceIssues(skill)).toEqual([]);
      expect(glossaryIssues({ skill, chapter: CHAPTER })).toEqual([]);
      expect(skill.sens?.length).toBeGreaterThan(0);
      expect(sensIssues(skill)).toEqual([]);
      for (const id of skill.lesson.sources ?? [])
        expect(
          FAITS.some((f) => f.sourceId === id),
          `${skill.id} ${id}`,
        ).toBe(true);
      const report = analyzeSkill(skill, CHAPTER);
      expect({ id: skill.id, counts: report.counts }).toEqual({ id: skill.id, counts: {} });
    }
  }, 60_000);

  it('chaque fait cite une source du registre (domaine autorisé) et une citation non vide', () => {
    expect(new Set(FAITS.map((f) => f.id)).size).toBe(FAITS.length);
    for (const f of FAITS) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    for (const l of LANDMARKS)
      for (const id of l.facts)
        expect(
          FAITS.some((f) => f.id === id),
          `${l.id} ${id}`,
        ).toBe(true);
    const sensQuotes = CHAPTER.skills.flatMap((s) => s.sens ?? []);
    for (const s of sensQuotes)
      expect(FAITS.some((f) => f.sourceId === s.source && f.quote.includes(s.citation))).toBe(true);
  });

  it('questions valides, niveaux distincts, au moins deux erreurs typiques, 6 variantes par niveau', () => {
    for (const skill of CHAPTER.skills) {
      const byLevel = LEVELS.map((l) => questions(skill.id, l));
      for (const qs of byLevel) {
        expect(validateVariants(qs), skill.id).toEqual([]);
        const variants = new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.audio, q.answer])));
        expect(variants.size, skill.id).toBeGreaterThanOrEqual(6);
      }
      expect(new Set(byLevel.map((qs) => qs.map((q) => q.prompt).join('|'))).size, skill.id).toBe(5);
      const reasons = new Set(byLevel.flatMap((qs) => qs.flatMap((q) => q.traps.map((t) => t.why))));
      expect(reasons.size, skill.id).toBeGreaterThanOrEqual(2);
    }
  }, 120_000);

  it('écoute : le même texte existe à lire ; indice sans la réponse', () => {
    for (const skill of CHAPTER.skills) {
      const qs = questions(skill.id, 3);
      expect(qs.some((q) => q.audio)).toBe(true);
      expect(qs.some((q) => q.figure)).toBe(true);
      for (const q of qs) {
        if (q.answer.kind !== 'text') throw new Error('saisie attendue');
        for (const a of q.answer.accepted.filter((x) => x.length > 2))
          expect(q.hint.toLowerCase(), `${q.hint} / ${a}`).not.toContain(a.toLowerCase());
      }
    }
  }, 60_000);

  it('documents : un seul mot de sens dit au moins trois fois (version courte et longue)', () => {
    for (const d of DOCS)
      for (const lines of [d.lines, [...d.lines, ...d.more]]) {
        const repeated = [...counts(lines)].filter(([, n]) => n >= 3).map(([w]) => w);
        expect(repeated, d.id).toEqual([d.keyword]);
        expect(counts(lines).get(d.once), `${d.id} ${d.once}`).toBe(1);
        expect(lines.join(' ')).toContain(d.clue);
      }
    expect(new Set(DOCS.map((d) => d.listener)).size).toBe(DOCS.length);
  });

  it('documents : mot répété accepté, mot entendu une fois refusé', () => {
    for (const q of questions('a4-document-audio', 3)) {
      const d = DOCS.find((x) => q.prompt.startsWith(`${x.listener} `))!;
      expect(content(q)).toBe(d.lines.join(' '));
      accepts(q, d.keyword, `${d.keyword}.`, d.keyword.toUpperCase());
      refuses(q, d.once, 'the');
    }
  }, 30_000);

  it('fiche du niveau 5 : la nature, le mot et l’intention suivent le document entendu', () => {
    for (const q of questions('a4-document-audio', 5)) {
      const d = DOCS.find((x) => q.prompt.startsWith(`${x.listener} `))!;
      expect(content(q)).toBe([...d.lines, ...d.more].join(' '));
      const answers = [d.genre, d.keyword, INTENTS[d.intent]];
      expect(check(q, { kind: 'cloze', answers }).correct, q.prompt).toBe(true);
      if (q.answer.kind !== 'cloze') throw new Error('fiche attendue');
      const [genres, , intents] = q.answer.blanks;
      if (genres?.mode !== 'list' || intents?.mode !== 'list') throw new Error('listes attendues');
      for (const id of d.notGenres ?? []) expect(genres.options).not.toContain(DOCS.find((x) => x.id === id)!.genre);
      for (const i of d.notIntents) expect(intents.options).not.toContain(INTENTS[i]);
    }
  }, 30_000);

  it('informations : jours différents, la saisie suit le message et refuse la digression', () => {
    for (const e of EVENTS) {
      expect(new Set([e.day, e.oldDay]).size, e.name).toBe(2);
      expect(e.lastDay, e.name).not.toBe(e.day);
      expect(e.oldSpot, e.name).not.toBe(e.spot);
    }
    for (const q of questions('a4-informations-essentielles', 3)) {
      const e = EVENTS.find((x) => q.prompt.startsWith(`${x.listener} `))!;
      expect(content(q)).toContain(`This year, it is on ${e.day.en}.`);
      if (q.prompt.includes('le jour')) {
        accepts(q, e.day.fr, `Le ${e.day.fr}.`);
        refuses(q, e.lastDay.fr, e.day.en);
      } else if (q.prompt.includes('le lieu')) {
        accepts(q, ...e.spot.fr);
        refuses(q, e.spot.en);
      } else {
        accepts(q, `${e.tickets}`, `${e.tickets} billets`);
        refuses(q, `${e.tickets + 10}`);
      }
    }
    for (const q of questions('a4-informations-essentielles', 4)) {
      const e = EVENTS.find((x) => q.prompt.startsWith(`${x.listener} `))!;
      const good = [e.day.fr, e.spot.fr[0], `${e.tickets}`];
      expect(check(q, { kind: 'cloze', answers: good }).correct).toBe(true);
      expect(check(q, { kind: 'cloze', answers: [e.oldDay.fr, e.oldSpot.fr[0], `${e.tickets}`] }).correct).toBe(false);
    }
  }, 60_000);

  it('récits : ordre jamais déjà rangé, quatre actions distinctes', () => {
    for (const s of STORIES) expect(new Set(s.actions).size).toBe(4);
    for (const q of questions('a4-informations-essentielles', 5)) {
      if (q.answer.kind !== 'order') throw new Error('ordre attendu');
      expect(q.answer.correct).not.toEqual(q.answer.items.map((_, i) => i));
      const s = STORIES.find((x) => q.prompt.startsWith(`${x.listener} `))!;
      expect(q.answer.correct.map((i) => (q.answer.kind === 'order' ? q.answer.items[i] : ''))).toEqual([...s.actions]);
    }
  }, 30_000);

  it('repères : chaque réponse à écrire figure dans le texte, écritures usuelles acceptées', () => {
    expect(new Set(LANDMARKS.map((l) => l.listener)).size).toBe(LANDMARKS.length);
    expect(new Set(LANDMARKS.map((l) => l.clue)).size).toBe(LANDMARKS.length);
    expect(new Set(LANDMARKS.map((l) => l.name)).size).toBe(LANDMARKS.length);
    for (const l of LANDMARKS) expect(l.lines.join(' ')).toContain(l.key);
    for (const q of questions('a4-ecoute-reperes', 3)) {
      const l = LANDMARKS.find((x) => q.prompt.startsWith(`${x.listener} `))!;
      accepts(q, ...l.typed.accepted);
      refuses(q, l.typed.trap[0]);
      if (l.readOnly) expect(q.audio).toBeUndefined();
    }
  }, 30_000);

  it('programmes de cours : noms dits, ordre « before that » respecté', () => {
    expect(new Set(PLANS.map((p) => p.pupil)).size).toBe(PLANS.length);
    for (const q of questions('a4-ecoute-reperes', 5)) {
      const plan = PLANS.find((p) => q.prompt.includes(`${de(p.pupil)} annonce`))!;
      const stops = plan.stops.map((id) => LANDMARKS.find((l) => l.id === id)!);
      if (q.answer.kind !== 'order') throw new Error('ordre attendu');
      const { items, correct } = q.answer;
      expect(correct.map((i) => items[i])).toEqual(stops.map((l) => l.clue));
      const heardText = content(q);
      const [a, b, c] = stops;
      expect(heardText).toContain(`First, we will talk about ${a!.say!}.`);
      expect(heardText).toContain(`Then we will talk about ${c!.say!}, but before that, about ${b!.say!}.`);
    }
  }, 30_000);
});
