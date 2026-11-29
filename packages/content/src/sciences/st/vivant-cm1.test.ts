import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import type { Level, Question, QuestionDraft } from '../../types.ts';
import { ST_CHAPTERS } from './index.ts';

const chapitre = ST_CHAPTERS.find((c) => c.id === 'vcm1-vivant');
if (!chapitre) throw new Error('chapitre absent');
const NIVEAUX = [1, 2, 3, 4, 5] as const;
const skillDe = (id: string) => {
  const skill = chapitre.skills.find((s) => s.id === id);
  if (!skill) throw new Error(id);
  return skill;
};
const tirages = (id: string, level: Level): QuestionDraft[] =>
  Array.from({ length: 200 }, (_, seed) => skillDe(id).generate(createRng(seed), level));
describe('sciences CM1 « Le vivant » : repasse', () => {
  it.each(chapitre.skills)('$id : détecteur muet, sens sourcé, version 2', (skill) => {
    expect(analyzeSkill(skill, chapitre).counts).toEqual({});
    expect(skill.sens?.length).toBe(1);
    expect(sensIssues(skill)).toEqual([]);
    expect(skill.version).toBe(2);
    expect(skill.lesson.sources).toContain('cycle3-st-2026');
  });

  it.each(chapitre.skills)('$id : la dernière bulle donne la réponse en gras, au moins deux pièges', (skill) => {
    for (const level of NIVEAUX)
      for (const q of tirages(skill.id, level)) {
        expect(q.steps.at(-1), q.prompt).toContain('**');
        if (q.answer.kind === 'choice') expect(q.traps?.length, q.prompt).toBeGreaterThanOrEqual(2);
      }
  });

  it('le développement s’arrête au programme du CM1 : ni cycle des plantes ni métamorphose', () => {
    for (const level of NIVEAUX)
      for (const q of tirages('vcm1-developpement', level))
        expect(JSON.stringify(q)).not.toMatch(/germination|plantule|graine|fruit|chrysalide/i);
  });

  it('les animaux : plus de régimes ni d’activité physique (hors programme du CM1)', () => {
    for (const level of NIVEAUX)
      for (const q of tirages('vcm1-besoins-animaux', level))
        expect(JSON.stringify(q)).not.toMatch(/vore\b|activité physique/i);
  });

  it('les calculs du niveau 5 sont justes', () => {
    for (const id of ['vcm1-besoins-vegetaux', 'vcm1-besoins-animaux', 'vcm1-developpement'])
      for (const q of tirages(id, 5)) {
        if (q.answer.kind !== 'number') continue;
        // La dernière soustraction du corrigé donne la réponse ; chaque donnée vient du carnet.
        const calculs = [...q.steps.join(' ').matchAll(/(\d+) − (\d+)/g)];
        const [, a, b] = calculs.at(-1) ?? [];
        expect(q.answer.value.d).toBe(1);
        expect(q.answer.value.n, q.prompt).toBe(Number(a) - Number(b));
        const carnet = JSON.stringify(q.figure);
        const donnees = calculs.length > 1 ? calculs.slice(0, -1) : calculs;
        for (const [, x, y] of donnees) for (const n of [x, y]) expect(carnet).toMatch(new RegExp(`\\b${n}\\b`));
      }
  });

  it('un mode de reproduction demandé : les deux mots sont proposés, jamais un seul', () => {
    for (const level of [4, 5] as const)
      for (const q of tirages('vcm1-developpement', level)) {
        if (q.answer.kind !== 'text') continue;
        const mot = q.answer.accepted[0] ?? '';
        const texte = `${q.prompt} ${q.hint}`.toLowerCase();
        if (mot.endsWith('ipare')) expect(texte).toContain('ovipare ou vivipare');
        else expect(texte).not.toContain(mot);
      }
  });

  it('besoins des végétaux : en saisie, l’énoncé n’écrit pas la réponse', () => {
    for (const level of [3, 4] as const)
      for (const q of tirages('vcm1-besoins-vegetaux', level)) {
        if (q.answer.kind !== 'text') continue;
        for (const mot of q.answer.accepted) expect(q.prompt.toLowerCase()).not.toMatch(new RegExp(`\\b${mot}\\b`));
      }
  });

  it('classer : une case demandée « au pluriel » refuse le singulier', () => {
    for (const q of tirages('vcm1-classer', 4)) {
      if (q.answer.kind !== 'cloze') continue;
      const blank = q.answer.blanks[0];
      if (blank?.mode !== 'text') throw new Error(q.prompt);
      expect(blank.accepted.length).toBeGreaterThan(0);
      for (const mot of blank.accepted) expect(mot).toMatch(/^(?!(une?|les) ).*[sx]$/);
    }
  });

  it('classer : au niveau 4, « les » déjà écrit ne peut pas être répété', () => {
    for (const draft of tirages('vcm1-classer', 4)) {
      if (draft.answer.kind !== 'cloze') continue;
      const [groupe, boite] = draft.answer.blanks;
      if (groupe?.mode !== 'text' || boite?.mode !== 'text') throw new Error(draft.prompt);
      const q = draft as Question;
      const reponse = (g: string) => check(q, { kind: 'cloze', answers: [g, boite.accepted[0] ?? ''] }).correct;
      for (const mot of groupe.accepted) {
        expect(reponse(mot), mot).toBe(true);
        expect(reponse(`les ${mot}`), mot).toBe(false);
      }
    }
  });

  it('besoins des végétaux : au niveau 1, l’énoncé ne nomme pas le manque en sels', () => {
    for (const q of tirages('vcm1-besoins-vegetaux', 1)) expect(q.prompt).not.toContain('sans sels minéraux');
  });

  it('les animaux : au niveau 4, aucune réponse à recopier dans l’énoncé', () => {
    for (const q of tirages('vcm1-besoins-animaux', 4)) {
      expect(['number', 'order']).toContain(q.answer.kind);
      if (q.answer.kind === 'number') expect(q.prompt).not.toMatch(/\d/);
    }
  });

  it('les animaux : au niveau 2, chaque flèche proposée parle d’êtres cités dans l’énoncé', () => {
    for (const q of tirages('vcm1-besoins-animaux', 2)) {
      if (q.answer.kind !== 'choice') continue;
      for (const option of q.answer.options)
        for (const nom of option.split(' → '))
          expect(q.prompt.toLowerCase(), option).toContain(nom.replace(/^(le |la |les |l’)/, ''));
    }
  });

  it('les animaux : au niveau 2, aucune flèche piège n’est vraie dans une autre chaîne', () => {
    const repas = new Set<string>();
    for (const q of tirages('vcm1-besoins-animaux', 2))
      if (q.answer.kind === 'choice') repas.add(q.answer.options[q.answer.correct] ?? '');
    for (const q of tirages('vcm1-besoins-animaux', 2)) {
      if (q.answer.kind !== 'choice') continue;
      const { options, correct } = q.answer;
      for (const [i, piege] of options.entries()) if (i !== correct) expect(repas, q.prompt).not.toContain(piege);
    }
  });

  it('aucun article non contracté dans les textes montrés à l’élève', () => {
    for (const skill of chapitre.skills)
      for (const level of NIVEAUX)
        for (const q of tirages(skill.id, level))
          expect(JSON.stringify(q)).not.toMatch(/(?<![\p{L}])(de|à) (le|les) /u);
  });

  it('classer : le mémo garde les deux conditions et distingue le poisson de la baleine', () => {
    const memo = JSON.stringify(skillDe('vcm1-classer').lesson.memo);
    expect(memo).toContain('peau nue et petits têtards');
    expect(memo).toContain('corps mou sans squelette');
    expect(memo).toContain('écailles et **branchies**');
    for (const level of NIVEAUX)
      for (const q of tirages('vcm1-classer', level))
        expect(JSON.stringify(q)).not.toContain('nageoires et des vertèbres');
  });

  it('classer : au niveau 5, les comptages n’ont pas toujours la même réponse', () => {
    for (const boite of ['vertébrés', 'mammifères']) {
      const reponses = new Set<number>();
      for (const q of tirages('vcm1-classer', 5))
        if (q.answer.kind === 'number' && q.prompt.includes(`boîte des ${boite}`)) {
          const n = q.answer.value.n;
          reponses.add(n);
          const lignes = q.figure?.kind === 'document' ? q.figure.lines : [];
          expect(lignes).toHaveLength(6);
          const compte = lignes.filter((l) =>
            boite === 'mammifères' ? l.includes('mamelles') : /mamelles|plumes|branchies|têtard/.test(l),
          );
          expect(compte).toHaveLength(n);
        }
      expect(reponses.size).toBeGreaterThan(1);
    }
  });

  it('végétaux : l’eau n’est jamais testée sur du sable, où l’arrosage apporte les sels', () => {
    for (const level of NIVEAUX)
      for (const q of tirages('vcm1-besoins-vegetaux', level)) {
        const montre = JSON.stringify([q.prompt, q.figure, q.answer]);
        if (montre.includes('sable') && q.answer.kind !== 'match') expect(montre).not.toContain('jamais arrosé');
      }
  });

  it('végétaux : au niveau 5, une seule paire de pots diffère par deux choses', () => {
    const paires = tirages('vcm1-besoins-vegetaux', 5).filter((q) => q.prompt.includes('deux choses'));
    expect(paires.length).toBeGreaterThan(0);
    for (const q of paires) {
      if (q.answer.kind !== 'choice') throw new Error(q.prompt);
      expect(q.answer.options[q.answer.correct]).toBe('A et C');
      expect(JSON.stringify(q.figure)).toMatch(/Pot C[^"]*le reste comme A/);
    }
  });

  it('les animaux : au niveau 1, on demande de quoi l’animal a besoin', () => {
    for (const q of tirages('vcm1-besoins-animaux', 1)) expect(q.prompt).toContain('de quoi a-t-il besoin ?');
  });

  it('les animaux : tout repas décrit est annoncé comme concernant des animaux inventés', () => {
    for (const level of [2, 3, 4, 5] as const)
      for (const q of tirages('vcm1-besoins-animaux', level)) {
        const montre = `${q.prompt} ${q.figure?.kind === 'document' ? q.figure.title : ''}`;
        expect(montre).toMatch(/animaux( \S+)? inventés|animaux inventés/);
        expect(JSON.stringify(q)).not.toMatch(/mésange|coccinelle|héron|renard|brochet|puceron|chouette/i);
      }
  });

  it('les animaux : au niveau 4, le nombre de chaînes suit les embranchements du réseau', () => {
    const attendu: Record<string, number> = { blé: 3, chêne: 3, plantes: 2, herbe: 3, rosier: 2 };
    for (const q of tirages('vcm1-besoins-animaux', 4)) {
      if (q.answer.kind !== 'number') continue;
      const base = Object.keys(attendu).find((b) => q.prompt.includes(b)) ?? '';
      expect(q.answer.value.n, q.prompt).toBe(attendu[base]);
    }
  });
});
