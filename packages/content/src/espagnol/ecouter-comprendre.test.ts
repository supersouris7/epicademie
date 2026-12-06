import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';
import { COUNTRIES, FAITS_ECOUTER_COMPRENDRE, ORDERS } from './ecouter-comprendre-faits.ts';
import { ECOUTER_COMPRENDRE_SKILLS as skills } from './ecouter-comprendre.ts';
import { numberWord } from './se-presenter-faits.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const typed = (q: Question, text: string) => check(q, { kind: 'text', text });
const textOf = (q: Question) => (q.answer.kind === 'text' ? (q.answer.accepted[0] ?? '') : '');

describe('espagnol 5e : écouter et comprendre', () => {
  it('3 notions à 5 niveaux dans le chapitre, sources, sens et termes définis', () => {
    expect(skills.map((s) => [s.id, s.version])).toEqual([
      ['e5-nombres-entendus', 1],
      ['e5-consignes', 1],
      ['e5-reperes-culturels', 1],
    ]);
    const chapter = ESPAGNOL_CHAPTERS.find((c) => c.id === 'e5-ecouter-comprendre')!;
    expect(chapter.skills).toEqual(skills);
    for (const s of skills) {
      expect(skillLevels(s)).toBe(5);
      expect(s.lesson.sources).toContain('espagnol-college-2025');
      expect(sourceIssues(s)).toEqual([]);
      expect(glossaryIssues({ skill: s, chapter })).toEqual([]);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('chaque fait cite une source du registre (domaine autorisé), citée par une notion, avec une citation', () => {
    const cited = new Set(skills.flatMap((s) => [...(s.lesson.sources ?? []), ...(s.sens ?? []).map((x) => x.source)]));
    for (const f of FAITS_ECOUTER_COMPRENDRE) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(cited.has(f.sourceId), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    expect(new Set(FAITS_ECOUTER_COMPRENDRE.map((f) => f.id)).size).toBe(FAITS_ECOUTER_COMPRENDRE.length);
  });

  it('chaque consigne et chaque pays renvoie à un fait cité', () => {
    const ids = new Set(FAITS_ECOUTER_COMPRENDRE.map((f) => f.id));
    for (const o of ORDERS) {
      expect(ids.has(o.factId), o.id).toBe(true);
      expect(
        ORDERS.some((x) => x.verb === o.foil),
        `${o.id} : verbe voisin`,
      ).toBe(true);
    }
    for (const c of COUNTRIES) expect(ids.has(c.factId), c.id).toBe(true);
  });

  it('5 niveaux valides sur 200 graines, avec au moins deux erreurs typiques expliquées', () => {
    for (const s of skills) {
      const reasons = new Set<string>();
      for (const level of LEVELS) {
        const questions = many(s.id, level);
        expect(validateVariants(questions), `${s.id} niveau ${level}`).toEqual([]);
        for (const q of questions)
          for (const t of q.traps) {
            expect(t.why.length, `${s.id} niveau ${level}`).toBeGreaterThan(0);
            reasons.add(t.why);
          }
      }
      expect(reasons.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('nombres : la réponse est le nombre dont le mot figure dans la phrase', () => {
    for (const level of [1, 2, 3] as const)
      for (const q of many('e5-nombres-entendus', level, 300)) {
        if (q.answer.kind === 'choice') {
          const n = Number(q.answer.options[q.answer.correct]);
          expect(q.prompt.toLowerCase(), q.prompt).toMatch(
            new RegExp(`${numberWord(n).replace(/uno$/, 'un')}|${numberWord(n)}`),
          );
        } else if (q.answer.kind === 'text' && !q.prompt.includes('Apunta')) {
          const n = Number(textOf(q));
          const w = numberWord(n);
          expect(q.prompt.toLowerCase(), q.prompt).toMatch(new RegExp(`${w.replace(/uno$/, 'un')}|${w}`));
        }
      }
  });

  it.each([
    ['treinta y un', 31],
    ['veintiún', 21],
    ['cuarenta y ocho', 48],
    ['sesenta y dos', 62],
  ])('nombres niveau 3 : « %s » vaut %i', (word, n) => {
    const q = many('e5-nombres-entendus', 3, 3000).find((x) => textOf(x) === String(n) && x.prompt.includes(word));
    expect(q, word).toBeDefined();
    expect(typed(q!, String(n)).correct).toBe(true);
    expect(typed(q!, `${n}.`).correct).toBe(true);
  });

  it('nombres niveau 4 : un numéro de trois groupes, les chiffres inversés refusés', () => {
    for (const q of many('e5-nombres-entendus', 4, 100)) {
      const right = textOf(q);
      expect(right).toMatch(/^\d{6}$/);
      expect(typed(q, `${right.slice(0, 2)} ${right.slice(2, 4)} ${right.slice(4)}`).correct).toBe(true);
      for (const t of q.traps) expect('text' in t && typed(q, t.text).correct, t.why).toBe(false);
    }
  });

  it('nombres niveau 5 : un document, trois nombres à relever, jamais recopiés', () => {
    for (const q of many('e5-nombres-entendus', 5, 80)) {
      expect(q.figure?.kind).toBe('document');
      if (q.answer.kind !== 'cloze' || q.figure?.kind !== 'document') throw new Error('texte à trous attendu');
      expect(q.answer.blanks).toHaveLength(3);
      expect(q.figure.lines.join(' ')).not.toMatch(/\d/);
    }
  });

  it.each(ORDERS.map((o) => [o.verb, o.tu, o.vos] as const))(
    'consignes : « %s » donne « %s » à une personne et « %s » à plusieurs',
    (verb, tu, vos) => {
      expect(vos).toBe(`${verb.slice(0, -1)}d`.replace(/^ir$/, 'id'));
      const cases = [...many('e5-consignes', 3, 800), ...many('e5-consignes', 4, 800)].filter(
        (q) => q.answer.kind === 'text' && q.prompt.includes(`(verbe ${verb})`),
      );
      const one = cases.find((q) => textOf(q) === tu);
      const several = cases.find((q) => textOf(q) === vos);
      expect(one, `${verb} à « tú »`).toBeDefined();
      expect(several, `${verb} à « vosotros »`).toBeDefined();
      expect(typed(one!, tu).correct).toBe(true);
      expect(typed(one!, vos).correct).toBe(false);
      expect(typed(several!, verb).correct).toBe(false);
      expect(typed(several!, verb).why).toBeTruthy();
    },
  );

  it('consignes niveau 5 : le prénom donne « tú », « Todos » donne « vosotros »', () => {
    for (const q of many('e5-consignes', 5, 120)) {
      if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
      const labels = q.answer.parts.map((p) => p.trim().replace(/^[^,]*\.\s*/, ''));
      q.answer.blanks.forEach((b, i) => {
        if (b.mode !== 'text') return;
        const label = (labels[i] ?? '').split(',')[0] ?? '';
        const verb = ORDERS.find((o) => o.tu === b.accepted[0] || o.vos === b.accepted[0]);
        expect(verb, `${label} ${b.accepted[0]}`).toBeDefined();
        expect(b.accepted[0] === verb!.vos, `${label} : ${b.accepted[0]}`).toBe(label === 'Todos');
      });
    }
  });

  it('culture : la capitale d’un pays se saisit en espagnol, sans confusion avec le pays', () => {
    const q = many('e5-reperes-culturels', 3, 600).find((x) => x.prompt.includes('Cuba'));
    expect(q).toBeDefined();
    for (const good of ['La Habana', 'la habana', 'Habana', 'La Havane'])
      expect(typed(q!, good).correct, good).toBe(true);
    for (const t of q!.traps) {
      if (!('text' in t)) continue;
      expect(typed(q!, t.text).correct, t.text).toBe(false);
      expect(typed(q!, t.text).why).toMatch(/capitale/);
    }
    const mx = many('e5-reperes-culturels', 3, 600).filter((x) => x.prompt.includes('Mexique'));
    expect(mx, 'le Mexique n’est pas demandé en saisie de la capitale').toEqual([]);
  });

  it.each(COUNTRIES.filter((c) => c.textOk).map((c) => [c.name, c.capital] as const))(
    'culture niveau 4 : la capitale « %s » ← %s',
    (name, cap) => {
      const q = many('e5-reperes-culturels', 4, 800).find((x) => x.prompt.includes(`« ${cap} »`));
      expect(q, cap).toBeDefined();
      expect(typed(q!, name).correct).toBe(true);
      expect(typed(q!, `${name}.`).correct).toBe(true);
    },
  );

  it('culture niveau 4 : « Ciudad de México » n’est pas posée (elle contient la réponse)', () => {
    expect(many('e5-reperes-culturels', 4, 600).filter((x) => x.prompt.includes('Ciudad de México'))).toEqual([]);
  });

  it('culture niveau 5 : un document et trois trous', () => {
    for (const q of many('e5-reperes-culturels', 5, 60)) {
      expect(q.figure?.kind).toBe('document');
      if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
      expect(q.answer.blanks).toHaveLength(3);
    }
  });
});
