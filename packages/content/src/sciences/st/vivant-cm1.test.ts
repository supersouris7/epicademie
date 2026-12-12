import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import type { Level, Question, QuestionDraft } from '../../types.ts';
import { RESEAUX } from './besoins-animaux.ts';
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
    for (const id of ['vcm1-besoins-animaux', 'vcm1-developpement'])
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

  it('un mode de reproduction demandé en saisie : aucun des deux mots n’est soufflé', () => {
    for (const level of [4, 5] as const)
      for (const q of tirages('vcm1-developpement', level)) {
        if (q.answer.kind !== 'text') continue;
        const mot = q.answer.accepted[0] ?? '';
        const texte = `${q.prompt} ${q.hint}`.toLowerCase();
        if (mot.endsWith('ipare')) expect(texte).not.toMatch(/ovipare|vivipare/);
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
      expect(['number', 'choice']).toContain(q.answer.kind);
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
    for (const boite of ['boîte des vertébrés', 'mais pas des mammifères']) {
      const reponses = new Set<number>();
      for (const q of tirages('vcm1-classer', 5))
        if (q.answer.kind === 'number' && q.prompt.includes(boite)) {
          const n = q.answer.value.n;
          reponses.add(n);
          const lignes = q.figure?.kind === 'document' ? q.figure.lines : [];
          expect(lignes).toHaveLength(6);
          const compte = lignes.filter((l) =>
            (boite.includes('pas') ? /plumes|branchies|têtard/ : /mamelles|plumes|branchies|têtard/).test(l),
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
      if (q.answer.kind !== 'choice' || q.figure?.kind !== 'document') throw new Error(q.prompt);
      const pots = q.figure.lines.slice(1).map((l) => l.replace(/^Pot . : |\.$/g, '').split(' ; '));
      const lettres = ['A', 'B', 'C'];
      const doubles = [
        [0, 1],
        [0, 2],
        [1, 2],
      ].filter(([i = 0, j = 0]) => pots[i]?.filter((v, k) => v !== pots[j]?.[k]).length === 2);
      expect(doubles.map((p) => p.map((i) => lettres[i]).join(' et '))).toEqual([q.answer.options[q.answer.correct]]);
    }
  });

  it('les animaux : au niveau 1, la réponse n’est pas toujours la même', () => {
    const reponses = tirages('vcm1-besoins-animaux', 1).map((q) =>
      q.answer.kind === 'choice' ? q.answer.options[q.answer.correct] : '',
    );
    expect(new Set(reponses).size).toBeGreaterThan(2);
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
    const attendu: Record<string, number> = { blé: 4, chêne: 3, plantes: 2, herbe: 3, rosier: 2 };
    for (const q of tirages('vcm1-besoins-animaux', 4)) {
      if (q.answer.kind !== 'number') continue;
      const base = Object.keys(attendu).find((b) => q.prompt.includes(b)) ?? '';
      expect(q.answer.value.n, q.prompt).toBe(attendu[base]);
    }
  });

  const juste = (q: QuestionDraft, text: string) => check(q as Question, { kind: 'text', text }).correct;

  it('classer : au niveau 5, les comptages d’invertébrés ne citent que des animaux des fiches', () => {
    for (const q of tirages('vcm1-classer', 5)) {
      const ligne = q.steps.find((s) => s.startsWith('Écarte les invertébrés'));
      if (!ligne) continue;
      for (const nom of ligne.replace(/^.* : |\.$/g, '').split(', '))
        expect(JSON.stringify(q.figure).toLowerCase(), ligne).toContain(nom);
    }
  });

  it('classer : en saisie, le groupe est accepté avec article, au singulier et au pluriel', () => {
    const paires = [
      ['le mammifère', 'des mammifères'],
      ['l’oiseau', 'des oiseaux'],
      ['l’insecte', 'des insectes'],
      ['le poisson', 'des poissons'],
      ['le mollusque', 'des mollusques'],
      ['l’arachnide', 'des arachnides'],
      ['le batracien', 'des batraciens'],
    ] as const;
    const vus = new Set<string>();
    for (const q of tirages('vcm1-classer', 3)) {
      if (q.answer.kind !== 'text') continue;
      const paire = paires.find(([un]) => juste(q, un));
      expect(paire, q.prompt).toBeDefined();
      for (const mot of paire ?? []) expect(juste(q, mot), mot).toBe(true);
      vus.add(paire?.[0] ?? '');
    }
    expect(vus.size).toBe(paires.length);
  });

  it('végétaux : les réponses naturelles « lumière du soleil » et « besoin en … » sont acceptées', () => {
    for (const level of [3, 4] as const)
      for (const q of tirages('vcm1-besoins-vegetaux', level)) {
        if (q.answer.kind !== 'text') continue;
        if (juste(q, 'eau')) for (const m of ['le besoin d’eau', 'besoin en eau']) expect(juste(q, m), m).toBe(true);
        if (juste(q, 'lumière'))
          for (const m of ['la lumière du soleil', 'lumière du soleil', 'le besoin de lumière'])
            expect(juste(q, m), m).toBe(true);
      }
  });

  it.each([
    ['vcm1-classer', 5],
    ['vcm1-besoins-vegetaux', 2],
    ['vcm1-besoins-vegetaux', 5],
    ['vcm1-besoins-animaux', 4],
    ['vcm1-besoins-animaux', 5],
    ['vcm1-developpement', 5],
  ] as const)('%s niveau %i : aucune forme de question n’a une réponse constante', (id, level) => {
    const formes = new Map<string, Set<string>>();
    for (const q of tirages(id, level)) {
      const { answer } = q;
      if (answer.kind !== 'choice' && answer.kind !== 'number' && answer.kind !== 'text') continue;
      // La forme : la fin de la consigne, sans les noms ni les nombres tirés.
      const forme = [
        'plus petite boîte',
        'proche parent',
        'boîte des vertébrés',
        'pas des mammifères',
        'pousser le moins bien',
        'Quel besoin teste-t-on',
        'pour tester le besoin',
        'permettent-ils de montrer',
        'deux choses',
        'seule chaîne',
        'Combien de chaînes',
        'kilogrammes',
        'plus rien à manger',
        'conséquence',
        'avant la sortie',
        'deux périodes',
        'ce qui arrive',
        'genre d’animal',
      ].find((f) => q.prompt.includes(f));
      expect(forme, q.prompt).toBeDefined();
      const reponse =
        answer.kind === 'choice'
          ? (answer.options[answer.correct] ?? '')
          : answer.kind === 'number'
            ? String(answer.value.n)
            : (answer.accepted[0] ?? '');
      formes.set(forme ?? '', (formes.get(forme ?? '') ?? new Set()).add(reponse));
    }
    for (const [forme, reponses] of formes) expect(reponses.size, forme).toBeGreaterThan(1);
  });

  it('les animaux : chaque retrait prive un seul animal de toute sa nourriture', () => {
    for (const { fleches, retrait } of RESEAUX) {
      const retiree = fleches.flat().find((b) => b.accepte.includes(retrait.espece));
      const mangeurs = new Set(fleches.map(([, mangeur]) => mangeur));
      const prives = [...mangeurs].filter(
        (m) => m !== retiree && fleches.every(([mange, mangeur]) => mangeur !== m || mange === retiree),
      );
      expect(prives, retrait.espece).toEqual([retrait.prive]);
    }
  });

  it('les animaux : au niveau 4, une seule chaîne proposée suit les flèches du réseau', () => {
    for (const q of tirages('vcm1-besoins-animaux', 4)) {
      if (q.answer.kind !== 'choice' || q.figure?.kind !== 'document') continue;
      const texte = q.figure.lines[0];
      const reseau = RESEAUX.find((n) => n.texte === texte);
      const vraies = q.answer.options.filter((o) => {
        const noms = o.split(' → ');
        return noms.slice(1).every((nom, i) => reseau?.fleches.some(([a, b]) => a.nom === noms[i] && b.nom === nom));
      });
      expect(vraies, q.prompt).toEqual([q.answer.options[q.answer.correct]]);
      expect(q.answer.options).toHaveLength(4);
    }
  });

  it('les animaux : pas d’article faux dans les réponses acceptées', () => {
    for (const level of [3, 5] as const)
      for (const q of tirages('vcm1-besoins-animaux', level))
        expect(JSON.stringify(q.answer)).not.toMatch(/un (herbe|glands)/);
  });
});
