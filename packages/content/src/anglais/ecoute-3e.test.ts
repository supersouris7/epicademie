import { describe, expect, it } from 'vitest';
import { generateWithAudio as generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { BULLETINS, DAYS, DEBATES, LANDMARKS, PLANS, VIEWS } from './ecoute-3e-donnees.ts';
import { FAITS } from './ecoute-3e-faits.ts';
import { ENGLISH_LISTENING_3E_CHAPTER as CHAPTER } from './ecoute-3e.ts';
import { de } from './temps.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const questions = (id: string, level: Level) => Array.from({ length: 400 }, (_, i) => generate(id, level, i + 1));
/** Texte entendu ou affiché. */
const content = (q: Question) => q.audio?.text ?? (q.figure?.kind === 'document' ? q.figure.lines.join(' ') : '');
const byListener = <T extends { readonly listener: string }>(list: readonly T[], q: Question): T =>
  list.find((x) => q.prompt.startsWith(`${x.listener} `))!;
const accepts = (q: Question, ...answers: string[]) => {
  for (const text of answers) expect(check(q, { kind: 'text', text }).correct, `${q.prompt} → ${text}`).toBe(true);
};
const refuses = (q: Question, ...answers: string[]) => {
  for (const text of answers) expect(check(q, { kind: 'text', text }).correct, `${q.prompt} → ${text}`).toBe(false);
};
const filled = (q: Question, answers: string[]) => check(q, { kind: 'cloze', answers }).correct;
const chosen = (q: Question) => (q.answer.kind === 'choice' ? q.answer.options[q.answer.correct] : undefined);
const count = (text: string, part: string) => text.split(part).length - 1;

describe('anglais 3e : écouter et comprendre', () => {
  it('3 notions à 5 niveaux, sources, sens, mots en gras définis et lisibilité sans signalement', () => {
    expect(CHAPTER.skills.map((s) => s.id)).toEqual(['a3-document-audio', 'a3-opinion-arguments', 'a3-ecoute-reperes']);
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
    for (const s of CHAPTER.skills.flatMap((s) => s.sens ?? []))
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

  it('écoute : le texte existe aussi à lire ; un même énoncé écouté attend la même réponse', () => {
    for (const skill of CHAPTER.skills)
      for (const level of [1, 2, 3, 5] as const) {
        const qs = questions(skill.id, level);
        expect(qs.some((q) => q.audio)).toBe(true);
        expect(qs.some((q) => q.figure)).toBe(true);
        if (level !== 3) continue;
        for (const q of qs) {
          if (q.answer.kind !== 'text') throw new Error('saisie attendue');
          for (const a of q.answer.accepted.filter((x) => x.length > 2))
            expect(q.hint.toLowerCase(), `${q.hint} / ${a}`).not.toContain(a.toLowerCase());
        }
      }
  }, 60_000);

  it('bulletins : seuls les deux nombres cités, saisie sur le nombre actuel, jamais l’ancien', () => {
    expect(new Set(BULLETINS.map((b) => b.listener)).size).toBe(BULLETINS.length);
    for (const b of BULLETINS) {
      const all = [b.main.en, b.detail.en, b.aside.en, b.count.before, b.count.now, b.action.en].join(' ');
      expect(all.match(/\d+/g), b.id).toEqual([`${b.count.old}`, `${b.count.current}`]);
      expect(b.oldDay, b.id).not.toBe(b.day);
    }
    for (const q of questions('a3-document-audio', 3)) {
      const b = byListener(BULLETINS, q);
      expect(content(q)).toContain(b.count.now);
      accepts(
        q,
        `${b.count.current}`,
        `${b.count.current} ${b.count.unit[0]}`,
        `${b.count.current} ${b.count.unit[1]}.`,
      );
      refuses(q, `${b.count.old}`);
    }
  }, 30_000);

  it('bulletins : classement et notes du niveau 5 suivent le texte entendu', () => {
    for (const q of questions('a3-document-audio', 4)) {
      const b = byListener(BULLETINS, q);
      if (q.answer.kind !== 'cloze') throw new Error('classement attendu');
      const { parts, blanks } = q.answer;
      expect(blanks).toHaveLength(4);
      expect(parts.join(' ')).not.toContain('La personne qui parle');
      const level = (part: string) =>
        part.includes(b.main.fr.slice(0, -1))
          ? 'l’essentiel'
          : part.includes(b.detail.fr.slice(0, -1))
            ? 'un détail utile'
            : 'pas dit';
      const expected = parts.slice(0, 4).map(level);
      expect([...expected].sort()).toEqual(['l’essentiel', 'pas dit', 'pas dit', 'un détail utile']);
      expect(filled(q, expected), q.prompt).toBe(true);
      expect(content(q)).toContain(b.main.en);
      expect(content(q)).toContain(b.detail.en);
      for (const [lure, why] of [b.unsaid.main, b.unsaid.detail]) {
        expect(q.steps.join(' ')).toContain(why);
        // La preuve citée dans l’explication fait partie du texte entendu.
        const proof = /« ([^»]+) »/.exec(why)![1]!;
        expect(content(q), `${b.id} ${lure}`).toContain(proof);
      }
    }
    for (const q of questions('a3-document-audio', 5)) {
      const b = byListener(BULLETINS, q);
      const day = DAYS[b.day]!;
      expect(content(q)).toContain(`but now the last day is ${day.en}.`);
      expect(filled(q, [b.topic, b.action.fr, `${b.count.current}`, day.fr]), q.prompt).toBe(true);
      expect(filled(q, [b.topic, b.action.fr, `${b.count.current}`, DAYS[b.oldDay]!.fr])).toBe(false);
    }
  }, 60_000);

  it('bulletins, niveau 1 : chaque piège ne s’appuie que sur le texte entendu', () => {
    // Mot entendu qui justifie l’explication d’un piège évoquant une remarque ou un détail.
    const evidence: Readonly<Record<string, readonly string[]>> = {
      library: ['read to young children'],
      beach: ['swimming', 'storm'],
      shelter: ['cat', 'shelter'],
      food: ['soup', 'collecting food'],
      garden: ['creating a garden', 'tired'],
      run: ['bus', 'river'],
      museum: ['colour is blue', 'painting'],
      coats: ['collecting warm coats', 'scarf'],
    };
    const seen = new Set<string>();
    for (const q of questions('a3-document-audio', 1)) {
      const b = byListener(BULLETINS, q);
      seen.add(b.id);
      expect(content(q)).toContain([b.main.en, b.detail.en, b.aside.en].join(' '));
      for (const word of evidence[b.id]!) expect(content(q), `${b.id} ${word}`).toContain(word);
      // L’action à faire (« bring tools »…) n’est pas dite à ce niveau : aucune explication ne la cite.
      expect(content(q)).not.toContain(b.action.en);
      expect(q.traps.map((t) => t.why).join(' ')).not.toContain('outils');
    }
    expect(seen.size).toBe(BULLETINS.length);
  }, 30_000);

  it('réponses justes acceptées : réactions sans « I », dates et noms de pays', () => {
    const extra: Readonly<Record<string, readonly string[]>> = {
      'I quite agree': ['agree', 'quite agree'],
      'I disagree': ['disagree', 'disagree with you'],
      'I don’t share your point of view': ['don’t share your point of view', 'do not share your point of view'],
    };
    const reactions = new Set<string>();
    for (const q of questions('a3-opinion-arguments', 3)) {
      if (q.prompt.includes('annoncent')) continue;
      const d = byListener(DEBATES, q);
      reactions.add(d.reply);
      accepts(q, ...(extra[d.reply] ?? []));
    }
    for (const reply of Object.keys(extra)) expect(reactions).toContain(reply);
    const forms: Readonly<Record<string, readonly string[]>> = {
      'australia-day': ['26th January', 'January 26', 'January 26th', '26th of January', '26 of January'],
      'sun-belt': ['United States of America', 'the United States of America', 'U.S.A.', 'U.S.', 'U.S.A', 'U.S'],
      bridges: ['November 1960', 'in November 1960', 'novembre 1960'],
    };
    const marks = new Set<string>();
    for (const q of questions('a3-ecoute-reperes', 3)) {
      const l = byListener(LANDMARKS, q);
      marks.add(l.id);
      accepts(q, ...(forms[l.id] ?? []));
    }
    for (const id of Object.keys(forms)) expect(marks).toContain(id);
  }, 30_000);

  it('avis courts : positions variées, une personne et un auditeur par avis', () => {
    expect(new Set(VIEWS.map((v) => v.listener)).size).toBe(VIEWS.length);
    expect(new Set(VIEWS.map((v) => v.stance)).size).toBe(3);
    for (const v of VIEWS) expect(v.line).toContain(v.clue);
    const label = { pour: 'est pour', contre: 'est contre', hésite: 'hésite' };
    for (const q of questions('a3-opinion-arguments', 1)) expect(chosen(q)).toBe(label[byListener(VIEWS, q).stance]);
  }, 30_000);

  it('débats : une seule expression d’avis et une seule de réaction, écritures usuelles acceptées', () => {
    expect(new Set(DEBATES.map((d) => d.listener)).size).toBe(DEBATES.length);
    for (const q of questions('a3-opinion-arguments', 3)) {
      const d = byListener(DEBATES, q);
      const text = content(q);
      expect(count(text, d.marker), d.id).toBe(1);
      if (q.prompt.includes('annoncent')) {
        accepts(q, d.marker, d.marker.toUpperCase(), `${d.marker}.`);
        refuses(q, 'because', 'Of course', d.reply);
        expect(text).not.toContain(d.reply);
      } else {
        expect(count(text, d.reply), d.id).toBe(1);
        accepts(q, d.reply, d.reply.replace('’', "'"), `${d.reply}.`);
        refuses(q, d.marker, 'Also');
        expect(q.prompt.includes('n’est pas d’accord')).toBe(d.reply !== 'I quite agree');
      }
    }
  }, 30_000);

  it('débats : comparaison et synthèse suivent l’accord ou le désaccord', () => {
    const label = { pour: 'est pour', contre: 'est contre' };
    for (const level of [4, 5] as const)
      for (const q of questions('a3-opinion-arguments', level)) {
        const d = byListener(DEBATES, q);
        const agree = d.reply === 'I quite agree';
        const other = d.stance === 'pour' ? 'contre' : 'pour';
        const answers =
          level === 4
            ? [label[d.stance], label[agree ? d.stance : other], (agree ? d.reason : d.concession).fr]
            : [label[d.stance], d.reason.fr, d.concession.fr, agree ? 'partage cet avis' : 'ne partage pas cet avis'];
        expect(filled(q, answers), q.prompt).toBe(true);
        expect(content(q)).toContain(level === 4 ? d.claim : d.implicit);
        if (level === 5) expect(content(q)).not.toMatch(/(good|bad) idea/);
      }
  }, 60_000);

  it('repères : réponses à écrire acceptées, erreur typique refusée', () => {
    expect(new Set(LANDMARKS.map((l) => l.listener)).size).toBe(LANDMARKS.length);
    expect(new Set(LANDMARKS.map((l) => l.clue)).size).toBe(LANDMARKS.length);
    expect(new Set(LANDMARKS.map((l) => l.topic)).size).toBe(LANDMARKS.length);
    for (const l of LANDMARKS) expect(l.lines.join(' ')).toContain(l.key);
    for (const q of questions('a3-ecoute-reperes', 3)) {
      const l = byListener(LANDMARKS, q);
      accepts(q, ...l.typed.accepted);
      refuses(q, l.typed.trap[0]);
    }
  }, 30_000);

  it('programmes de cours : ordre « before that » respecté', () => {
    expect(new Set(PLANS.map((p) => p.pupil)).size).toBe(PLANS.length);
    for (const q of questions('a3-ecoute-reperes', 5)) {
      const plan = PLANS.find((p) => q.prompt.includes(`${de(p.pupil)} annonce`))!;
      const stops = plan.stops.map((id) => LANDMARKS.find((l) => l.id === id)!);
      if (q.answer.kind !== 'order') throw new Error('ordre attendu');
      const { items, correct } = q.answer;
      expect(correct.map((i) => items[i])).toEqual(stops.map((l) => l.clue));
      const [a, b, c] = stops;
      expect(content(q)).toContain(`First, we will talk about ${a!.say!}.`);
      expect(content(q)).toContain(`Then we will talk about ${c!.say!}, but before that, about ${b!.say!}.`);
    }
  }, 30_000);
});
