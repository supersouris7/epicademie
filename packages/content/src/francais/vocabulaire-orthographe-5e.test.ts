import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { generate, getSkill } from '../catalog.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { FAITS_ORTHOGRAPHE_5E, PREFIXES, RADICAUX, REGULIERS, VERBES_REGULIERS } from './orthographe-5e.donnees.ts';
import { F5_ORTHOGRAPHE } from './orthographe-5e.ts';
import {
  AFFIXES,
  ARTICLES,
  CONSTRUITS,
  DERIVES,
  ECRIT_DANS,
  ELEMENTS,
  FABRIQUES,
  FAITS_VOCABULAIRE_5E,
  LECTURES,
  PHRASES_DERIVES,
  RANGEMENTS,
  VERBES,
  VERBES_DIFFICILES,
} from './vocabulaire-5e.donnees.ts';
import { F5_VOCABULAIRE } from './vocabulaire-5e.ts';

const NOTIONS = [...F5_VOCABULAIRE, ...F5_ORTHOGRAPHE];
const NIVEAUX: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level, n = 60): Question[] =>
  Array.from({ length: n }, (_, i) => generate(id, level, i + 1));
const juste = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const sansAccent = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');

describe('français 5e : vocabulaire et orthographe', () => {
  it('neuf notions à cinq niveaux, avec sens et sources du registre', () => {
    expect(NOTIONS).toHaveLength(9);
    for (const s of NOTIONS) {
      expect(getSkill(s.id)?.levels, s.id).toBe(5);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
    }
  });

  it('chaque fait a une source connue et une citation', () => {
    for (const f of [...FAITS_VOCABULAIRE_5E, ...FAITS_ORTHOGRAPHE_5E]) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim(), f.id).not.toBe('');
    }
  });

  it('verbes : l’entrée attendue est l’infinitif, jamais la forme conjuguée', () => {
    for (const v of [...VERBES, ...VERBES_DIFFICILES]) {
      expect(v.phrase).toContain(v.forme);
      expect(v.infinitif).toMatch(/(er|ir|re|oir)$/);
    }
    for (const q of tirages('f5-sens-dictionnaire', 3)) {
      const v = [...VERBES, ...VERBES_DIFFICILES].find((x) => q.prompt.includes(`« ${x.forme} »`));
      if (!v) throw new Error(q.prompt);
      expect(juste(q, v.infinitif)).toBe(true);
      expect(juste(q, v.forme)).toBe(false);
    }
  });

  it('ordre alphabétique : le rangement attendu suit le français', () => {
    for (const g of RANGEMENTS) expect(new Set(g).size).toBe(5);
    for (const q of tirages('f5-sens-dictionnaire', 4)) {
      if (q.answer.kind !== 'order') throw new Error('ordre attendu');
      const { items, correct } = q.answer;
      const range = correct.map((i) => items[i] ?? '');
      const cle = range.map(sansAccent);
      expect(cle).toEqual([...cle].sort());
      expect(range).not.toEqual(items);
    }
  });

  it('textes de lecture : le mot et le verbe figurent dans le texte', () => {
    for (const l of LECTURES) {
      expect(l.texte).toContain(l.mot);
      expect(l.texte).toContain(l.verbe.forme);
      expect(new Set(l.sens).size).toBe(3);
    }
    for (const a of ARTICLES) for (const s of a.sens) expect(s.phrase.toLowerCase()).toContain(a.mot);
  });

  it('relations de forme : chaque dérivé a deux phrases qui contiennent les mots', () => {
    for (const d of DERIVES) {
      const [p, q] = PHRASES_DERIVES[d.mot] ?? ['', ''];
      expect(p.toLowerCase(), d.mot).toContain(d.base);
      expect(q.toLowerCase(), d.mot).toContain(d.mot);
    }
  });

  it('affixes : chaque mot porte son affixe ; la fabrication a une seule réponse', () => {
    for (const m of [...CONSTRUITS, ...FABRIQUES]) {
      const a = AFFIXES.find((x) => x.affixe === m.affixe);
      expect(a, m.mot).toBeDefined();
      const nu = sansAccent(m.affixe.replaceAll('-', ''));
      const mot = sansAccent(m.mot);
      expect(m.affixe.startsWith('-') ? mot.endsWith(nu) : mot.startsWith(nu), m.mot).toBe(true);
    }
    for (const f of FABRIQUES) expect(f.pieges).not.toContain(f.mot);
  });

  it('éléments anciens : l’élément est au début ou à la fin du mot', () => {
    for (const e of ELEMENTS) {
      const ecrit = ECRIT_DANS[e.mot] ?? e.element;
      expect(e.mot.startsWith(ecrit), e.mot).toBe(true);
    }
  });

  it('dérivation : la jonction suit la règle annoncée', () => {
    for (const p of PREFIXES) {
      const initiale = sansAccent(p.base.charAt(0));
      if (p.ajout === 'in-') {
        const prefixe = initiale === 'l' ? 'il' : initiale === 'r' ? 'ir' : 'mbp'.includes(initiale) ? 'im' : 'in';
        expect(p.mot).toBe(`${prefixe}${p.base}`);
      } else if (p.regle === 'double-s') {
        expect(p.mot).toBe(`${p.ajout === 're-' ? 're' : 'de'}s${p.base}`);
      } else {
        expect(p.mot).toBe(`${p.ajout === 're-' ? 'ré' : 'dés'}${p.base}`);
      }
      expect(p.fautes).not.toContain(p.mot);
    }
  });

  it('radicaux : le mot et son témoin partagent la forme attendue ; les fautes sont refusées', () => {
    for (const r of RADICAUX) {
      expect(r.fautes).not.toContain(r.mot);
      expect(r.intrus).not.toContain(r.parent);
      expect(r.phrase).toContain('{}');
    }
    for (const q of tirages('f5-memes-radicaux', 3)) {
      const r = RADICAUX.find((x) => q.prompt.includes(`« ${x.parent} »`));
      if (!r) throw new Error(q.prompt);
      expect(juste(q, r.mot)).toBe(true);
      for (const f of r.fautes) expect(juste(q, f), f).toBe(false);
    }
  });

  it('régularités : chaque mot respecte le réflexe annoncé', () => {
    const motif = { cedille: /ç[aou]/, 'double-s': /[aeiouy]ss[aeiouy]/, gu: /gu[eiyê]/, ge: /ge[aoâ]/ } as const;
    for (const m of REGULIERS) {
      expect(m.mot, m.mot).toMatch(motif[m.reflexe]);
      const [debut = '', fin = ''] = m.masque.split('…');
      expect(m.mot.startsWith(debut) && m.mot.endsWith(fin), m.mot).toBe(true);
      expect(m.fautes).not.toContain(m.mot);
    }
    for (const v of VERBES_REGULIERS) {
      const radical = v.infinitif.slice(0, -2);
      const attendu = v.infinitif.endsWith('cer') ? `${radical.slice(0, -1)}çons` : `${radical}eons`;
      expect(v.forme).toBe(attendu);
    }
  });

  it.each(NOTIONS.map((s) => s.id))('%s : l’indice ne contient pas la réponse écrite', (id) => {
    for (const level of NIVEAUX) {
      for (const q of tirages(id, level, 20)) {
        if (q.answer.kind !== 'text') continue;
        const mot = q.answer.accepted[0] ?? '';
        expect(new RegExp(`(^|[^\\p{L}])${mot}($|[^\\p{L}])`, 'u').test(q.hint), `${id} ${mot}`).toBe(false);
      }
    }
  });
});
