import { describe, expect, it } from 'vitest';
import { CHAPTERS, generate, getSkill } from '@epicademie/content';
import { toolTabs } from './tools.ts';
import { erasedBy, textBox } from './tools/brouillonDraw.ts';

const tabs = (skillId: string) => toolTabs(generate(skillId, 2, 3), getSkill(skillId));

describe('outils proposés', () => {
  it('pas de calculatrice quand calculer est l’objectif', () => {
    for (const id of ['m5-tables', 'm5-carres', 'm5-relatifs-addition', 'm5-fractions-addition', 'm5-priorites'])
      expect(tabs(id), id).not.toContain('calculatrice');
  });
  it('langues, histoire, géographie : la réponse seule, sans calculatrice ni brouillon', () => {
    for (const subject of ['anglais', 'espagnol', 'histoire', 'geographie'])
      for (const chapter of CHAPTERS.filter((c) => c.subject === subject))
        for (const skill of chapter.skills) expect(tabs(skill.id), skill.id).toEqual(['reponse']);
  });
  it('physique-chimie : calculatrice et brouillon quand il y a des nombres ; question de cours : brouillon seul', () => {
    expect(tabs('p5-unites')).toEqual(['reponse', 'brouillon']);
    const skill = CHAPTERS.filter((c) => c.subject === 'sciences')
      .flatMap((c) => c.skills)
      .find((s) => /\d/.test(generate(s.id, 2, 3).prompt));
    expect(skill).toBeDefined();
    if (skill) expect(tabs(skill.id)).toEqual(expect.arrayContaining(['calculatrice', 'brouillon']));
  });
  it('calculatrice partout ailleurs en maths, même pour un calcul annexe (carrés, aires…)', () => {
    for (const id of ['m5-disque', 'm5-triangle-aire', 'm5-pourcentages'])
      expect(tabs(id), id).toContain('calculatrice');
  });
});

describe('règle des outils : poser, calculatrice, rien', () => {
  const at = (id: string, level: 1 | 2 | 3 | 4 | 5, seed = 3) => toolTabs(generate(id, level, seed), getSkill(id));
  it('poser une opération : uniquement les notions de technique opératoire, sans calculatrice', () => {
    for (const id of [
      'mcm1-addition-posee',
      'mcm1-multiplication-posee',
      'mcm1-division',
      'mcm2-multiplication-posee',
    ]) {
      let numeric = 0;
      for (const level of [1, 2, 3, 4, 5] as const)
        for (let seed = 1; seed <= 8; seed++) {
          const q = generate(id, level, seed);
          const tabs = toolTabs(q, getSkill(id));
          expect(tabs, id).not.toContain('calculatrice');
          if (q.answer.kind === 'number') {
            numeric++;
            expect(tabs, id).toContain('operation');
          } else expect(tabs, id).not.toContain('operation');
        }
      expect(numeric, id).toBeGreaterThan(0);
    }
  });
  it('jamais « poser » ailleurs : substitution, puissances, priorités, calcul de tête, problèmes', () => {
    for (const id of [
      'm5-substitution',
      'm5-puissances-notation',
      'm5-puissances-expressions',
      'm5-priorites',
      'm5-pourcentages',
      'm5-disque',
    ])
      for (const level of [1, 2, 3] as const) expect(at(id, level), id).not.toContain('operation');
  });
  it('m5-substitution (signalement 675, graine 15770558) : ni calculatrice ni poser', () => {
    const tabs = toolTabs(generate('m5-substitution', 1, 15770558), getSkill('m5-substitution'));
    expect(tabs).not.toContain('calculatrice');
    expect(tabs).not.toContain('operation');
  });
  it('puissances : sans calculatrice aux niveaux 1 et 2, avec à partir du niveau 3', () => {
    for (const id of ['m5-puissances-notation', 'm5-puissances-expressions']) {
      for (const level of [1, 2] as const) expect(at(id, level), id).not.toContain('calculatrice');
      expect(at(id, 3), id).toContain('calculatrice');
    }
  });
  it('puissances (signalement 461) : au niveau 2, pas de calculatrice et la décomposition en produit', () => {
    let cubes = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const g = generate('m5-puissances-notation', 2, seed);
      const m = /(\d+)\^(\d)/.exec(g.prompt);
      expect(m, g.prompt).not.toBeNull();
      const a = Number(m?.[1]);
      const produit = m?.[2] === '3' ? `${a} × ${a} × ${a}` : `${a} × ${a}`;
      expect(g.steps.join(' ')).toContain(produit);
      expect(toolTabs(g, getSkill(g.skillId))).not.toContain('calculatrice');
      if (m?.[2] === '3') cubes++;
    }
    expect(cubes).toBeGreaterThan(0);
  });
  it('proportionnalité avec grands nombres : calculatrice, pas de poser', () => {
    const id = 'm5-propor-calcul';
    const tabs = at(id, 3);
    expect(tabs).toContain('calculatrice');
    expect(tabs).not.toContain('operation');
  });
});

describe('signalement 674 : explication des puissances', () => {
  it('« 4 + 5^2 » : explication en texte, sans dessin d’aire ou de volume', () => {
    const q = generate('m5-puissances-expressions', 1, 207608383);
    expect(q.prompt).toBe('Choisis la valeur de 4 + 5^2.');
    expect(q.demo).toBeUndefined();
    expect(q.steps.join(' ')).toContain('5^2 = 25');
    expect(q.steps.join(' ')).toContain('**29**');
  });
});

describe('signalement 673 : conquête arabe', () => {
  it('la question est sans ambiguïté et la bonne réponse est conservée', () => {
    const q = generate('h5-byzance-carolingiens', 2, 1380609538);
    expect(q.prompt).toContain(
      'Au VIIᵉ siècle, les Arabes conquièrent une partie de l’Empire byzantin. Quelles régions les Byzantins perdent-ils ?',
    );
    if (q.answer.kind === 'choice')
      expect(q.answer.options[q.answer.correct]).toBe('la Syrie, l’Égypte et toute l’Afrique');
  });
});

describe('outils sur téléphone : seulement pour une réponse qui se calcule', () => {
  const phoneTabs = (q: ReturnType<typeof generate>) => toolTabs(q, getSkill(q.skillId), true);
  const questions = CHAPTERS.filter((c) => c.subject === 'maths' || c.subject === 'sciences').flatMap((c) =>
    c.skills.flatMap((s) => ([1, 2] as const).map((level) => generate(s.id, level, 3))),
  );
  it('QCM, texte, ordre, paires, zone, point : la réponse seule', () => {
    const touched = questions.filter((q) => q.answer.kind !== 'number' && q.answer.kind !== 'fraction');
    expect(touched.length).toBeGreaterThan(0);
    for (const q of touched) expect(phoneTabs(q), `${q.skillId} (${q.answer.kind})`).toEqual(['reponse']);
  });
  it('nombre et fraction : les outils habituels', () => {
    const numeric = questions.filter((q) => q.answer.kind === 'number' && /\d/.test(q.prompt));
    expect(numeric.some((q) => phoneTabs(q).includes('brouillon'))).toBe(true);
    for (const q of questions.filter((x) => x.answer.kind === 'number' || x.answer.kind === 'fraction'))
      expect(phoneTabs(q)).toEqual(toolTabs(q, getSkill(q.skillId)));
  });
});

describe('brouillon : texte et gomme', () => {
  const texte = { color: '#000', text: 'abc\ndef', points: [[100, 100, 0.5]] as const };
  const trait = { color: '#000', points: [[10, 10, 0.5]] as const };

  it('la gomme efface un texte touché, pas un texte éloigné', () => {
    expect(erasedBy(texte, [[110, 110, 0.5]])).toBe(true);
    expect(erasedBy(texte, [[300, 300, 0.5]])).toBe(false);
  });
  it('la gomme efface toujours les traits à proximité', () => {
    expect(erasedBy(trait, [[12, 12, 0.5]])).toBe(true);
    expect(erasedBy(trait, [[200, 200, 0.5]])).toBe(false);
  });
  it('un texte occupe autant de lignes que de retours à la ligne', () => {
    expect(textBox(texte)?.h).toBe(2 * 19);
    expect(textBox(trait)).toBeNull();
  });
});
