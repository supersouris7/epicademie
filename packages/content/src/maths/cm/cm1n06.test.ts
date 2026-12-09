import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { auditSkill } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { fmt, toNumber } from '../../rational.ts';
import { sensIssues } from '../../sens.ts';
import { skillLevels, skillVersion, type Figure, type Level, type Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { CM1, CM2 } from './index.ts';

/** Lot ma-cm1-n06 : « Les angles », « Tableaux et diagrammes », « Le hasard et les chances », « Proportionnalité » du CM1. */
const ANGLES = ['angles'];
const DONNEES = ['lire-donnees', 'probleme-donnees'];
const PROBAS = ['issues', 'chances', 'comparer-chances'];
const PROPOR = ['propor-identifier', 'propor-fois-plus'];
const IDS = [...ANGLES, ...DONNEES, ...PROBAS, ...PROPOR].map((x) => `mcm1-${x}`);
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SEEDS = Array.from({ length: 300 }, (_, i) => i);
const all = (id: string): Question[] => LEVELS.flatMap((l) => SEEDS.map((seed) => generate(id, l, seed)));
const niveau = (id: string, level: Level) => all(id).filter((q) => q.level === level);
const skill = (list: typeof CM1, id: string) => list.flatMap((c) => c.skills).find((s) => s.id === id);
const nombres = (texte: string) =>
  Array.from(texte.replace(/(\d)\s(?=\d{3})/g, '$1').matchAll(/\d+/g), (m) => Number(m[0]));
const bonne = (q: Question) => {
  const a = q.answer;
  if (a.kind === 'choice') return a.options[a.correct]!;
  if (a.kind === 'text') return a.accepted[0]!;
  if (a.kind === 'number') return fmt(a.value);
  return '';
};
const choix = (q: Question): string[] => (q.answer.kind === 'choice' ? [...q.answer.options] : []);
const valeur = (q: Question) => (q.answer.kind === 'number' ? toNumber(q.answer.value) : NaN);

describe('lot ma-cm1-n06', () => {
  it.each(IDS)('%s : 5 niveaux, sourcée, glossaire complet', (id) => {
    const s = skill(CM1, id)!;
    expect(skillLevels(s)).toBe(5);
    expect(skillVersion(s)).toBe(2);
    expect(s.lesson.sources).toEqual(['maths-cycle3-2025']);
    expect(auditSkill({ skill: s, chapter: { subject: 'maths' } })).toEqual([]);
  });

  it.each(IDS)('%s : 300 graines valides, niveaux distincts, au moins deux pièges expliqués', (id) => {
    const questions = all(id);
    expect(validateVariants(questions)).toEqual([]);
    expect(questions.some((q) => q.traps.length >= 2)).toBe(true);
    const parNiveau = LEVELS.map((l) =>
      questions
        .filter((q) => q.level === l)
        .map((q) => q.prompt)
        .join('|'),
    );
    expect(new Set(parNiveau).size).toBe(5);
  });

  it.each(IDS)('%s : la correction tient en 3 bulles et se clôt sur la solution en gras', (id) => {
    for (const q of all(id)) {
      expect(q.steps.at(-1), q.prompt).toMatch(/\*\*[^*]+\*\*/);
      expect(q.steps.length, q.prompt).toBe(3);
      if (q.answer.kind === 'choice') expect(q.answer.options.length, q.prompt).toBeGreaterThanOrEqual(3);
    }
  });

  it('la linéarité pour l’addition (CM2) n’est pas proposée au CM1 ; le CM2 garde ses notions', () => {
    expect(skill(CM1, 'mcm1-propor-additivite')).toBeUndefined();
    expect(CM1.find((c) => c.id === 'mcm1-proportionnalite')!.skills.map((s) => s.id)).toEqual([
      'mcm1-propor-identifier',
      'mcm1-propor-fois-plus',
    ]);
    // Portées à 5 niveaux par le lot ma-cm2-n06.
    expect(skillLevels(skill(CM2, 'mcm2-propor-additivite'))).toBe(5);
    for (const id of IDS) expect(skillLevels(skill(CM2, id.replace('cm1', 'cm2')))).toBe(5);
  });
});

describe('repasse du lot ma-cm1-n06', () => {
  it.each(IDS)('%s : le détecteur ne signale plus rien, le sens est écrit', (id) => {
    const s = getSkill(id)!;
    const report = analyzeSkill(s, { id: 'c', subject: 'maths', grade: 'cm1' });
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
    expect(s.sens?.length).toBeGreaterThan(0);
    expect(sensIssues(s)).toEqual([]);
  });

  it.each(IDS)('%s : la dernière bulle donne la réponse attendue en gras', (id) => {
    for (const q of all(id)) {
      const gras = /\*\*([^*]+)\*\*/.exec(q.steps.at(-1)!)![1]!.replace(/\s/g, '');
      const attendu =
        q.answer.kind === 'choice' || q.answer.kind === 'number' || q.answer.kind === 'text' ? [bonne(q)] : [];
      for (const x of attendu) expect(gras.toLowerCase(), q.prompt).toContain(x.replace(/\s/g, '').toLowerCase());
    }
  });
});

// ——— Angles : réponses recalculées depuis la figure ———

type Pt = readonly [number, number];
const points = (f: Figure | undefined): Pt[] =>
  f?.kind === 'polygon' ? f.vertices.map((v) => [v.x, v.y] as const) : [];
/** Angle intérieur (degrés) au sommet i d'un polygone convexe. */
const degres = (p: readonly Pt[], i: number) => {
  const c = p[i]!;
  const a = p[(i + p.length - 1) % p.length]!;
  const b = p[(i + 1) % p.length]!;
  const u = [a[0] - c[0], a[1] - c[1]] as const;
  const v = [b[0] - c[0], b[1] - c[1]] as const;
  const cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
};

describe('angles : réponses recalculées', () => {
  it('niveau 1 : le mot décrit bien l’angle au sommet nommé', () => {
    for (const q of niveau('mcm1-angles', 1)) {
      const sommet = /sommet ([ABC])/.exec(q.prompt)![1]!;
      const f = q.figure as Extract<Figure, { kind: 'polygon' }>;
      const i = f.vertices.findIndex((v) => v.name === sommet);
      const d = degres(points(f), i);
      const attendu = d < 89 ? 'aigu' : d > 91 ? 'obtus' : 'droit';
      expect(bonne(q), q.prompt).toBe(attendu);
    }
  });

  it('niveau 2 : l’angle choisi est bien le plus grand ou le plus petit', () => {
    for (const q of niveau('mcm1-angles', 2)) {
      const p = points(q.figure);
      const mesures = [0, 1, 2].map((i) => degres(p, i));
      const cible = q.prompt.includes('le plus grand') ? Math.max(...mesures) : Math.min(...mesures);
      const lettre = /en ([ABC])/.exec(bonne(q))![1]!;
      expect(mesures['ABC'.indexOf(lettre)], q.prompt).toBeCloseTo(cible, 5);
      // L'écart avec les autres angles reste visible à l'œil nu.
      const tri = [...mesures].sort((a, b) => a - b);
      expect(tri[1]! - tri[0]!, q.prompt).toBeGreaterThan(10);
      expect(tri[2]! - tri[1]!, q.prompt).toBeGreaterThan(10);
    }
  });

  it('niveaux 3 et 4 : nombre d’angles droits et d’angles aigus', () => {
    for (const [niv, mot, test] of [
      [3, 'droits', (d: number) => Math.abs(d - 90) < 0.01],
      [4, 'aigus', (d: number) => d < 89.99],
    ] as const) {
      for (const q of niveau('mcm1-angles', niv)) {
        const p = points(q.figure);
        expect(q.prompt).toContain(mot);
        expect(valeur(q), q.prompt).toBe(p.filter((_, i) => test(degres(p, i))).length);
      }
    }
  });

  it('niveau 5 : l’écart des aiguilles, par le plus court chemin', () => {
    for (const q of niveau('mcm1-angles', 5)) {
      const heures = choix(q).map((o) => Number.parseInt(o, 10));
      const ecart = (h: number) => Math.min(h, 12 - h);
      const bon = Number.parseInt(bonne(q), 10);
      const cible = q.prompt.includes('le plus grand')
        ? Math.max(...heures.map(ecart))
        : Math.min(...heures.map(ecart));
      expect(ecart(bon), q.prompt).toBe(cible);
      expect(new Set(heures.map(ecart)).size, q.prompt).toBe(heures.length);
    }
  });
});

// ——— Tableaux et diagrammes ———

const barres = (f: Figure | undefined) => (f?.kind === 'bars' ? f.bars : []);

describe('données : réponses recalculées', () => {
  it('niveau 1 : la barre la plus haute (ou la plus basse)', () => {
    for (const q of niveau('mcm1-lire-donnees', 1)) {
      const b = barres(q.figure);
      const plus = /le plus|plus vendu/.test(q.prompt);
      const cible = plus ? Math.max(...b.map((x) => x.value)) : Math.min(...b.map((x) => x.value));
      expect(b.find((x) => x.label === bonne(q))!.value, q.prompt).toBe(cible);
    }
  });

  it('niveau 2 : le nombre est dans la case de la bonne ligne et de la bonne colonne', () => {
    for (const q of niveau('mcm1-lire-donnees', 2)) {
      const rows = (q.figure as Extract<Figure, { kind: 'table' }>).rows;
      const [, ligne, colonne] = /ligne « (.+) », colonne « (.+) »/.exec(q.prompt)!;
      const l = rows.find((r) => r[0] === ligne)!;
      const c = rows[0]!.indexOf(colonne!);
      expect(bonne(q), q.prompt).toBe(l[c]);
    }
  });

  it('niveau 3 : la valeur lue sur la courbe', () => {
    for (const q of niveau('mcm1-lire-donnees', 3)) {
      const f = q.figure as Extract<Figure, { kind: 'chart' }>;
      const x = nombres(q.prompt)[0]!;
      expect(valeur(q), q.prompt).toBe(f.points.find((p) => p.x === x)!.y);
    }
  });

  it('niveau 4 : barres strictement au-dessus du seuil', () => {
    for (const q of niveau('mcm1-lire-donnees', 4)) {
      const seuil = nombres(q.prompt)[0]!;
      expect(valeur(q), q.prompt).toBe(barres(q.figure).filter((b) => b.value > seuil).length);
    }
  });

  it('niveau 5 : une seule phrase vraie parmi celles proposées', () => {
    let controles = 0;
    for (const q of niveau('mcm1-lire-donnees', 5)) {
      const b = barres(q.figure);
      const options = choix(q);
      const vraie = (t: string) => {
        const noms = b
          .map((x) => ({ x, i: t.toLowerCase().indexOf(x.label.toLowerCase()) }))
          .filter((m) => m.i >= 0)
          .sort((m, n) => m.i - n.i)
          .map((m) => m.x);
        const A = noms[0]!;
        const B = noms[1];
        const valeurs = b.map((x) => x.value);
        if (t.includes('la plus grande barre')) return A.value === Math.max(...valeurs);
        if (t.includes('la plus petite barre')) return A.value === Math.min(...valeurs);
        if (t.includes('dépasse')) return A.value > B!.value && A.value - B!.value === nombres(t).at(-1);
        if (t.includes('de plus que')) return A.value - B!.value === nombres(t).at(-1);
        throw new Error(t);
      };
      expect(options.filter(vraie), q.prompt).toEqual([bonne(q)]);
      controles++;
    }
    expect(controles).toBe(SEEDS.length);
  });

  it('problèmes : prix lus dans le tableau et calculés', () => {
    const prix = (q: Question) => {
      const rows = (q.figure as Extract<Figure, { kind: 'table' }>).rows;
      const entetes = rows[0]!.slice(1).map((t) => t.toLowerCase().slice(0, 4));
      const texte = q.prompt.toLowerCase();
      return entetes
        .map((e, i) => ({ i, pos: texte.indexOf(e), p: Number(rows[1]![i + 1]) }))
        .filter((m) => m.pos >= 0)
        .sort((a, b) => a.pos - b.pos)
        .map((m) => m.p);
    };
    for (const [niv, calcul] of [
      [3, (n: number[], p: number[]) => n[0]! * p[0]!],
      [4, (n: number[], p: number[]) => n[0]! * p[0]! + n[1]! * p[1]!],
      [5, (n: number[], p: number[]) => n[0]! - (n[1]! * p[0]! + n[2]! * p[1]!)],
    ] as const) {
      for (const q of niveau('mcm1-probleme-donnees', niv)) {
        expect(valeur(q), q.prompt).toBe(calcul(nombres(q.prompt), prix(q)));
      }
    }
    for (const q of niveau('mcm1-probleme-donnees', 2)) {
      const [n] = nombres(q.prompt);
      const p = prix(q)[0]!;
      expect(Number.parseInt(bonne(q), 10), q.prompt).toBe(n! * p);
    }
  });
});

// ——— Le hasard et les chances ———

/** Contenu d'un sac décrit dans l'énoncé : objets de la couleur visée, et total. */
const sac = (prompt: string) => {
  const contenu = /contient (.*?)\. On tire/.exec(prompt)![1]!;
  const cible = /tirer (?:une?) (?:boule|bille|jeton|bonbon) (\p{L}+)/u.exec(prompt)![1]!.slice(0, 4);
  let pour = 0;
  let total = 0;
  for (const part of contenu.split(' et ')) {
    const [, n, couleur] = /(\d+) \p{L}+ (\p{L}+)$/u.exec(part)!;
    total += Number(n);
    if (couleur!.slice(0, 4) === cible) pour += Number(n);
  }
  return { pour, total };
};

describe('hasard : réponses recalculées', () => {
  it('issues : décompte des résultats possibles', () => {
    for (const q of niveau('mcm1-issues', 3)) {
      const attendu = /jeton numéroté de 1 à (\d+)/.exec(q.prompt)
        ? Number(/à (\d+)/.exec(q.prompt)![1])
        : /: (.*?)\. On tire/.exec(q.prompt)![1]!.split(', ').length;
      expect(valeur(q), q.prompt).toBe(attendu);
    }
    for (const q of niveau('mcm1-issues', 4)) {
      const [a, b] = nombres(q.prompt);
      expect(valeur(q), q.prompt).toBe(b! - a! + 1);
    }
    for (const q of niveau('mcm1-issues', 5)) {
      const couleurs = /égaux : (.*?)\. On note/.exec(q.prompt)![1]!.split(', ');
      expect(valeur(q), q.prompt).toBe(new Set(couleurs.map((c) => c.replace(/^\d+ /, ''))).size);
    }
    for (const q of niveau('mcm1-issues', 2)) {
      const mots = /LIVRE|PLUME/.exec(q.prompt);
      if (mots) expect(Number.parseInt(bonne(q), 10), q.prompt).toBe(mots[0].length);
    }
  });

  it('certain, possible, impossible : mot recalculé depuis le contenu du sac', () => {
    for (const q of niveau('mcm1-chances', 1)) {
      const { pour, total } = sac(q.prompt);
      expect(bonne(q).toLowerCase(), q.prompt).toBe(
        pour === 0 ? 'impossible' : pour === total ? 'certain' : 'possible',
      );
    }
    for (const q of niveau('mcm1-chances', 2)) {
      const { pour, total } = sac(q.prompt);
      const attendu =
        pour === 0 ? 'impossible' : pour === total ? 'certain' : 2 * pour > total ? 'probable' : 'peu probable';
      expect(bonne(q).toLowerCase(), q.prompt).toBe(attendu);
    }
    for (const q of niveau('mcm1-chances', 3)) {
      const { pour, total } = sac(q.prompt);
      expect(bonne(q).toLowerCase(), q.prompt).toBe(
        pour === 0 ? 'impossible' : pour === total ? 'certain' : 'possible',
      );
    }
    for (const q of niveau('mcm1-chances', 4)) expect(valeur(q), q.prompt).toBe(nombres(q.prompt)[1]);
    for (const q of niveau('mcm1-chances', 5)) {
      const [, b, c] = nombres(q.prompt);
      expect(valeur(q), q.prompt).toBe(b! + c!);
    }
  });

  it('comparer des chances : la couleur, le sac, l’écart, la moitié, la roue', () => {
    for (const q of niveau('mcm1-comparer-chances', 1)) {
      const m = /contient (\d+) \p{L}+ (\p{L}+?)s? et (\d+) \p{L}+ (\p{L}+?)s?\./u.exec(q.prompt)!;
      const gagnante = Number(m[1]) > Number(m[3]) ? m[2]! : m[4]!;
      expect(bonne(q).toLowerCase().slice(0, 4), q.prompt).toBe(gagnante.slice(0, 4));
    }
    for (const q of niveau('mcm1-comparer-chances', 2)) {
      const sacA = /sac A contient (\d+) \p{L}+ \p{L}+s? et (\d+)/u.exec(q.prompt)!;
      const sacB = /sac B contient (\d+) \p{L}+ \p{L}+s? et (\d+)/u.exec(q.prompt)!;
      expect(sacA[1], q.prompt).toBe(sacB[1]);
      const meilleur = Number(sacA[2]) < Number(sacB[2]) ? 'Le sac A' : 'Le sac B';
      expect(bonne(q), q.prompt).toBe(meilleur);
    }
    for (const q of niveau('mcm1-comparer-chances', 3)) {
      const [a, b] = nombres(q.prompt);
      expect(valeur(q), q.prompt).toBe(a! - b!);
    }
    for (const q of niveau('mcm1-comparer-chances', 4)) expect(valeur(q) * 2, q.prompt).toBe(nombres(q.prompt)[0]);
    for (const q of niveau('mcm1-comparer-chances', 5)) {
      const options = choix(q);
      const plusDeLaMoitie = options.filter((o) => {
        const [w, n] = nombres(o);
        return 2 * w! > n!;
      });
      expect(plusDeLaMoitie, q.prompt).toEqual([bonne(q)]);
    }
  });
});

// ——— Proportionnalité ———

/** Situations dont les grandeurs ne sont pas proportionnelles, repérées par un mot de l'énoncé. */
const NON = [
  'joueurs',
  'numéro d’un élève',
  'frères',
  'chat',
  'jour du mois',
  'taxi',
  'abonnement',
  'enfant et sa taille',
  'arbre',
  'entrée au parc',
];
const estNon = (t: string) => NON.some((m) => t.includes(m));

describe('proportionnalité : réponses recalculées', () => {
  it('reconnaître une situation de proportionnalité', () => {
    for (const q of niveau('mcm1-propor-identifier', 1)) {
      const options = choix(q);
      expect(
        options.filter((o) => !estNon(o)),
        q.prompt,
      ).toEqual([bonne(q)]);
    }
    for (const q of niveau('mcm1-propor-identifier', 2)) {
      const options = choix(q);
      expect(
        options.filter((o) => !estNon(o)),
        q.prompt,
      ).toEqual([bonne(q)]);
    }
    for (const q of niveau('mcm1-propor-identifier', 3)) {
      const lignes = (q.figure as Extract<Figure, { kind: 'document' }>).lines;
      const oui = lignes.map((l, i) => (estNon(l) ? [] : [i + 1])).flat();
      expect(bonne(q), q.prompt).toBe(`Les situations ${oui[0]} et ${oui[1]}`);
      expect(oui.length).toBe(2);
    }
    for (const q of niveau('mcm1-propor-identifier', 4)) {
      const lignes = (q.figure as Extract<Figure, { kind: 'document' }>).lines;
      expect(valeur(q), q.prompt).toBe(lignes.filter((l) => !estNon(l)).length);
    }
    for (const q of niveau('mcm1-propor-identifier', 5)) {
      const options = choix(q);
      const sansForfait = options.filter((o) => !/réservation|première|premier/.test(o));
      expect(sansForfait, q.prompt).toEqual([bonne(q)]);
    }
  });

  it('fois plus, fois moins : la valeur se calcule par linéarité', () => {
    for (const q of niveau('mcm1-propor-fois-plus', 1)) {
      const [b, a] = nombres(q.prompt);
      expect(b! % a!, q.prompt).toBe(0);
      expect(bonne(q), q.prompt).toBe(`${b! / a!} fois plus que`);
    }
    for (const q of niveau('mcm1-propor-fois-plus', 2)) {
      const [a, va, b] = nombres(q.prompt);
      expect(Number.parseInt(bonne(q).replace(/\s/g, ''), 10), q.prompt).toBe((va! * b!) / a!);
    }
    for (const niv of [3, 4, 5] as const) {
      for (const q of niveau('mcm1-propor-fois-plus', niv)) {
        const [n, v, m] = nombres(q.prompt);
        expect(valeur(q), q.prompt).toBe((v! * m!) / n!);
        expect(Number.isInteger(valeur(q)), q.prompt).toBe(true);
      }
    }
  });
});
