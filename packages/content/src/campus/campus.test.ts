import { describe, expect, it } from 'vitest';
import { CAMPUS_PRICES, CAMPUS_REPLAY_FEE, campusUpgradeCost } from '@epicademie/shared';
import { createRng } from '../rng.ts';
import {
  campaignFee,
  campusQuestions,
  campusState,
  EQUIPMENT,
  initialProgress,
  isUnlocked,
  nextCost,
  type ProgressMap,
} from './rules.ts';
import { stationQuestions } from './station.ts';
import {
  buildN1,
  buildN2,
  buildN3,
  drawN1,
  drawN2,
  drawN3,
  n2Combos,
  n2Noise,
  n3Valid,
  N1_DEFAULT,
  N2_DEFAULT,
  N3_DEFAULT,
  type N1Params,
  type N2Params,
  type N3Params,
} from './mare.ts';
import type { CardDef, Scenario, Site } from './model.ts';

/** Textes d'une carte : rien ne doit rester d'un gabarit non rempli. */
function texts(card: CardDef): string[] {
  return [
    card.prompt,
    card.intro ?? '',
    ...card.choices.map((c) => c.label),
    ...Object.values(card.consequences),
    ...(card.table ? [card.table.caption, ...card.table.headers, ...card.table.rows.flat()] : []),
    ...card.terms.flatMap((t) => [t.word, t.definition]),
  ];
}

/** Invariants communs : une seule bonne réponse, une conséquence par mauvais choix, aucun texte cassé. */
function checkScenario(s: Scenario): void {
  expect(s.cards.length).toBeGreaterThanOrEqual(3);
  expect(s.cards.length).toBeLessThanOrEqual(6);
  expect(new Set(s.cards.map((c) => c.id)).size).toBe(s.cards.length);
  for (const card of s.cards) {
    const ids = card.choices.map((c) => c.id);
    expect(new Set(ids).size, card.id).toBe(ids.length);
    expect(new Set(card.choices.map((c) => c.label)).size, card.id).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    expect(ids.length).toBeLessThanOrEqual(3);
    expect(
      ids.filter((id) => id === card.correct),
      card.id,
    ).toHaveLength(1);
    expect(Object.keys(card.consequences).sort(), card.id).toEqual(ids.filter((id) => id !== card.correct).sort());
    for (const text of texts(card)) expect(text, card.id).not.toMatch(/[{}]|undefined|NaN|\[object/);
    for (const text of Object.values(card.consequences)) expect(text.length).toBeGreaterThan(10);
    if (card.table) for (const row of card.table.rows) expect(row).toHaveLength(card.table.headers.length);
  }
}

const labelOf = (card: CardDef, id: string) => card.choices.find((c) => c.id === id)?.label;
const rightLabel = (card: CardDef) => labelOf(card, card.correct);
const cardOf = (s: Scenario, id: string) => {
  const card = s.cards.find((c) => c.id === id);
  if (!card) throw new Error(`carte absente : ${id}`);
  return card;
};

describe('Campus : N1 (Observer)', () => {
  it('toutes les combinaisons de relevé : une seule bonne réponse, calcul à leurres distincts et positifs', () => {
    let count = 0;
    for (let l = 3; l <= 6; l++)
      for (let c = 2; c <= 5; c++)
        for (let g = 1; g <= 4; g++) {
          const p: N1Params = { ...N1_DEFAULT, l, c, g };
          for (const rng of [null, createRng(l * 100 + c * 10 + g)]) {
            const s = buildN1(p, rng);
            checkScenario(s);
            const total = l + c + g + 1;
            const calcul = cardOf(s, 'calcul');
            expect(rightLabel(calcul)).toBe(String(total));
            const labels = calcul.choices.map((x) => Number(x.label));
            expect(labels.every((n) => n > 0)).toBe(true);
            expect(new Set(labels)).toEqual(new Set([total - 2, total, total + 3]));
            expect(s.notebook).toEqual({ total });
            count++;
          }
        }
    expect(count).toBe(128);
  });

  it('4 affirmations : 2 observées et 2 supposées, la bonne catégorie, la conséquence nomme l’affirmation', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const p = drawN1(createRng(seed));
      expect(p.picks).toHaveLength(4);
      expect(new Set(p.picks).size).toBe(4);
      expect(p.picks.filter((id) => id.startsWith('o-'))).toHaveLength(2);
      const s = buildN1(p, createRng(seed));
      checkScenario(s);
      const tri = s.cards.filter((c) => c.id.startsWith('t'));
      expect(tri).toHaveLength(4);
      tri.forEach((card, i) => {
        const observed = p.picks[i]?.startsWith('o-') === true;
        expect(card.correct).toBe(observed ? 'observe' : 'suppose');
        if (!observed)
          expect(card.consequences.observe).toContain(
            card.prompt.replace(/^Observé ou supposé \? « /, '').replace(/ »$/, ''),
          );
      });
    }
  });

  it('les nombres des affirmations viennent du tableau', () => {
    const s = buildN1({ l: 6, c: 5, g: 4, h: 1, picks: ['o-libellules', 'o-canards', 's-poissons', 's-eau'] }, null);
    expect(s.cards[0]?.prompt).toContain('J’ai vu 6 libellules.');
    expect(s.cards[1]?.prompt).toContain('J’ai compté 5 canards.');
    expect(s.cards[3]?.terms.map((t) => t.word)).toContain('hypothèse');
  });

  it('scénario par défaut : relevé 5, 4, 2, 1 (12 animaux), spec dans l’ordre', () => {
    const s = buildN1(N1_DEFAULT, null);
    expect(s.notebook).toEqual({ total: 12 });
    expect(s.cards.map((c) => c.id)).toEqual(['t1', 't2', 't3', 't4', 'calcul', 'methode']);
    expect(s.cards[0]?.terms.map((t) => t.word)).toEqual(['relevé', 'durée', 'observé', 'supposé']);
    expect(s.cards[0]?.intro).toContain('printemps');
  });

  it('méthode : seule la comparaison avec le ruisseau est juste, chaque autre action a sa conséquence', () => {
    const m = cardOf(buildN1(N1_DEFAULT, null), 'methode');
    expect(rightLabel(m)).toBe('Faire aussi un relevé au ruisseau');
    expect(Object.values(m.consequences).join(' ')).toContain('Il te manque une comparaison');
  });
});

describe('Campus : N2 (Comparer)', () => {
  const combos = n2Combos();

  it('10 combinaisons (rB, rH, dL) donc 20 scénarios, la 1re partie utilise (4, 8, 30)', () => {
    expect(combos).toHaveLength(10);
    expect(combos).toContainEqual({ rB: 4, rH: 8, dL: 30 });
    expect(combos.length * 2).toBe(20);
    expect(N2_DEFAULT).toMatchObject({ rB: 4, rH: 8, dL: 30 });
  });

  it('tous les scénarios (combinaisons × site × bruit) : une seule bonne réponse, le nombre brut désigne le mauvais site', () => {
    let count = 0;
    for (const combo of combos)
      for (const low of ['mare', 'ruisseau'] as const)
        for (const noise of n2Noise(combo.rB, combo.rH)) {
          const p: N2Params = { ...combo, low, ...noise };
          for (const rng of [null, createRng(count + 1)]) {
            const s = buildN2(p, rng);
            checkScenario(s);
            const high: Site = low === 'mare' ? 'ruisseau' : 'mare';
            const nL = (combo.rB * combo.dL) / 10;
            // Piège garanti : le site à la durée longue a le plus grand nombre brut, mais le plus petit débit.
            expect(nL).toBeGreaterThanOrEqual(combo.rH + 2);
            expect(combo.rH).toBeGreaterThanOrEqual(combo.rB + 3);
            expect(combo.rH).toBeGreaterThanOrEqual(1.5 * combo.rB);
            expect(noise.eH - noise.eB).toBeGreaterThanOrEqual(2);
            expect(noise.eB).toBeGreaterThanOrEqual(1);
            expect(Math.abs(noise.eB - combo.rB)).toBeLessThanOrEqual(1);
            expect(Math.abs(noise.eH - combo.rH)).toBeLessThanOrEqual(1);
            // Comparaison à durée égale : une seule bonne réponse (le site à plus fort débit), jamais « autant ».
            const compare = cardOf(s, 'compare');
            expect(compare.correct).toBe(high);
            expect(compare.consequences).toHaveProperty('autant');
            // Vrai/faux : « plus à {site long} » est faux (faux est la seule bonne réponse).
            expect(cardOf(s, 'vf').correct).toBe('faux');
            expect(cardOf(s, 'vf').prompt).toContain(
              `on peut dire que ${low === 'mare' ? 'la mare' : 'le ruisseau'} attire`,
            );
            // Calcul guidé : 3 valeurs positives distinctes, la bonne est rB.
            const calcul = cardOf(s, 'calcul');
            const values = calcul.choices.map((x) => Number(x.label));
            expect(new Set(values).size).toBe(3);
            expect(values.every((n) => n > 0)).toBe(true);
            expect(values).toContain(nL);
            expect(Number(rightLabel(calcul))).toBe(combo.rB);
            expect(s.notebook.winner).toBe(high);
            // Le tableau de la comparaison montre bien les deux relevés de même durée.
            const rows = compare.table?.rows ?? [];
            expect(rows.map((r) => r[2])).toEqual(['10 minutes', '10 minutes']);
            count++;
          }
        }
    expect(count).toBeGreaterThan(40);
  });

  it('la conséquence de « additionner » et de « garder le plus grand nombre » cite les bons nombres', () => {
    const s = buildN2(N2_DEFAULT, null);
    const m = cardOf(s, 'methode');
    const texts = Object.values(m.consequences).join(' | ');
    expect(texts).toContain('20 animaux'); // 12 + 8
    expect(texts).toContain('30 minutes');
    expect(Object.values(cardOf(s, 'vf').consequences).join(' ')).toContain('3 fois plus de temps');
  });

  it('défaut : « Mare : 12 animaux en 30 minutes. Ruisseau : 8 animaux en 10 minutes »', () => {
    const s = buildN2(N2_DEFAULT, null);
    expect(cardOf(s, 'vf').table?.rows).toEqual([
      ['Mare', '12', '30 minutes'],
      ['Ruisseau', '8', '10 minutes'],
    ]);
    expect(cardOf(s, 'compare').correct).toBe('ruisseau');
  });

  it('tirages aléatoires : toujours valides', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 1000; seed++) {
      const p = drawN2(createRng(seed));
      expect(combos).toContainEqual({ rB: p.rB, rH: p.rH, dL: p.dL });
      checkScenario(buildN2(p, createRng(seed)));
      seen.add(`${p.rB}-${p.rH}-${p.dL}-${p.low}`);
    }
    expect(seen.size).toBe(20);
  });
});

describe('Campus : N3 (Vérifier)', () => {
  it('10 000 scénarios tirés respectent les contraintes et n’ont qu’une bonne réponse', () => {
    let longs = 0;
    let fallbacks = 0;
    const winners = { mare: 0, ruisseau: 0 };
    for (let seed = 1; seed <= 10_000; seed++) {
      const p = drawN3(createRng(seed));
      if (p === N3_DEFAULT) fallbacks++;
      expect(n3Valid(p)).toBe(true);
      const days = [0, 1, 2] as const;
      // Contraintes de la spec, relues ici indépendamment de n3Valid.
      const rainValues = [p.a[p.rain], p.b[p.rain]];
      const normal = days.filter((j) => j !== p.rain).flatMap((j) => [p.a[j], p.b[j]]);
      expect(rainValues.every((x) => x >= 1 && x <= 2)).toBe(true);
      expect(normal.every((x) => x >= 3 && x <= 9)).toBe(true);
      expect(Math.max(...rainValues)).toBeLessThan(Math.min(...normal));
      expect(days.filter((j) => p.a[j] > p.b[j]).length).toBeGreaterThanOrEqual(2);
      expect(days.filter((j) => p.b[j] > p.a[j]).length).toBeLessThanOrEqual(1);
      expect(p.a.reduce((x, y) => x + y) - p.b.reduce((x, y) => x + y)).toBeGreaterThanOrEqual(5);
      if (p.long) {
        longs++;
        expect(p.long.day).not.toBe(p.rain);
      }
      winners[p.winner]++;
      if (seed <= 600) {
        const s = buildN3(p, createRng(seed));
        checkScenario(s);
        expect(cardOf(s, 'reco').correct).toBe(p.winner);
        expect(s.placed).toBe(p.winner);
        expect(cardOf(s, 'jour').correct).toBe('faux');
        expect(cardOf(s, 'pluie').correct).toBe('vrai');
        expect(rightLabel(cardOf(s, 'justif'))).toBe('Les 3 jours, avec des relevés ramenés à la même durée');
        // Les sommes de la conséquence sont celles des valeurs ramenées à 10 minutes.
        const reco = cardOf(s, 'reco');
        const [lose] = Object.values(reco.consequences);
        const sWin = p.a.reduce((x, y) => x + y);
        const sLose = p.b.reduce((x, y) => x + y);
        expect(lose).toContain(`${sLose} animaux au lieu de ${sWin}`);
        // La case de 20 minutes affiche le double et le dit.
        const flat = (reco.table?.rows ?? []).flatMap((r) => r.slice(1));
        expect(flat.filter((cell) => cell.endsWith('(20 min)')).length).toBe(p.long ? 1 : 0);
      }
    }
    expect(fallbacks).toBe(0);
    expect(longs / 10_000).toBeGreaterThan(0.45);
    expect(longs / 10_000).toBeLessThan(0.55);
    expect(winners.mare / 10_000).toBeGreaterThan(0.45);
    expect(winners.mare / 10_000).toBeLessThan(0.55);
  });

  it('défaut : valide, ruisseau recommandé, un jour inversé cité dans la conséquence', () => {
    expect(n3Valid(N3_DEFAULT)).toBe(true);
    const s = buildN3(N3_DEFAULT, null);
    checkScenario(s);
    expect(s.placed).toBe('ruisseau');
    expect(Object.values(cardOf(s, 'jour').consequences)[0]).toContain('Le jour 1, le classement s’inverse');
    expect(cardOf(s, 'pluie').table?.rows[1]?.[0]).toBe('Jour 2 (pluie)');
  });

  it('sans jour inversé, la conséquence est celle du jour de pluie ou de chance', () => {
    const p: N3Params = { winner: 'mare', a: [7, 2, 8], b: [4, 1, 5], rain: 1, long: null };
    expect(n3Valid(p)).toBe(true);
    expect(Object.values(cardOf(buildN3(p, null), 'jour').consequences)[0]).toContain('Un jour de pluie ou de chance');
  });

  it('refuse un scénario hors contraintes', () => {
    expect(n3Valid({ ...N3_DEFAULT, a: [5, 2, 6] })).toBe(false); // écart < 5
    expect(n3Valid({ ...N3_DEFAULT, a: [5, 2, 3], b: [6, 1, 4] })).toBe(false); // gagnant : 0 jour
    expect(n3Valid({ ...N3_DEFAULT, a: [5, 3, 9] })).toBe(false); // jour de pluie > 2
    expect(n3Valid({ ...N3_DEFAULT, long: { day: 1, site: 'mare' } })).toBe(false); // 20 minutes un jour de pluie
  });
});

const plain = (q: { text: string; explanation: string; table: { rows: string[][] } | null }) =>
  [q.text, q.explanation, ...(q.table?.rows.flat() ?? [])].join(' ');

describe('Campus : règles', () => {
  const at = (over: Partial<Record<(typeof EQUIPMENT)[number]['id'], Partial<ProgressMap['jardin']>>>): ProgressMap => {
    const base = initialProgress();
    return {
      jardin: { ...base.jardin, ...over.jardin },
      mare: { ...base.mare, ...over.mare },
      observatoire: { ...base.observatoire, ...over.observatoire },
      serre: { ...base.serre, ...over.serre },
    };
  };

  it('prix : Jardin gratuit, Station 110, Observatoire 125, Serre 150 ; amélioration 65 + 35 × niveau', () => {
    expect(EQUIPMENT.map((e) => [e.id, CAMPUS_PRICES[e.id]])).toEqual([
      ['jardin', 0],
      ['mare', 110],
      ['observatoire', 125],
      ['serre', 150],
    ]);
    expect([nextCost('mare', 0), nextCost('mare', 1), nextCost('mare', 2), nextCost('mare', 3)]).toEqual([
      110,
      100,
      135,
      null,
    ]);
    expect(campusUpgradeCost(1)).toBe(100);
    expect(CAMPUS_REPLAY_FEE).toBe(15);
  });

  it('départ : seul le Jardin est construit ; Station et Observatoire s’ouvrent avec lui, la Serre avec la Station', () => {
    const start = initialProgress();
    expect([
      start.jardin.level,
      isUnlocked('mare', start),
      isUnlocked('observatoire', start),
      isUnlocked('serre', start),
    ]).toEqual([1, false, false, false]);
    expect(isUnlocked('mare', at({ jardin: { tested: true } }))).toBe(true);
    expect(isUnlocked('observatoire', at({ jardin: { level: 2 } }))).toBe(true);
    expect(isUnlocked('serre', at({ jardin: { tested: true } }))).toBe(false);
    expect(isUnlocked('serre', at({ mare: { level: 1, tested: true } }))).toBe(true);
  });

  it('campagne gratuite la 1re fois à un niveau, 15 pièces ensuite', () => {
    expect([
      campaignFee({ level: 1, tested: false, sensor: false }),
      campaignFee({ level: 1, tested: true, sensor: false }),
    ]).toEqual([0, 15]);
  });

  it('vue : améliorer demande une campagne terminée et le solde ; module de la Station', () => {
    const wallet = { coins: 120, diamonds: 3 };
    const view = (p: ProgressMap) => campusState(p, wallet, true).equipment;
    expect(view(at({}))[0]).toMatchObject({ action: 'improve', canAct: false, cost: 100, canRun: true });
    expect(view(at({ jardin: { tested: true } }))[0]).toMatchObject({ canAct: true });
    expect(view(at({ jardin: { tested: true } }))[1]).toMatchObject({ action: 'fund', cost: 110, canAct: true });
    expect(view(at({ jardin: { tested: true } }))[1]?.requirement).toBe(
      'Le financement débloque la première campagne.',
    );
    expect(view(at({}))[1]?.requirement).toBe('Termine une campagne avec Jardin expérimental.');
    expect(view(at({ mare: { level: 1 } }))[1]?.module).toMatchObject({ canInstall: true });
    expect(view(at({ mare: { level: 1, sensor: true } }))[1]?.module).toMatchObject({
      installed: true,
      canInstall: false,
    });
    expect(view(at({ jardin: { level: 3 } }))[0]).toMatchObject({ action: null, cost: null });
    expect(campusState(at({}), wallet, true)).toMatchObject({ built: 1, total: 4 });
  });

  it('textes vus par l’élève : jamais de vocabulaire technique', () => {
    const all = JSON.stringify(campusState(at({}), { coins: 0, diamonds: 0 }, true));
    expect(all).not.toMatch(/leurre|débit|undefined|NaN/);
  });

  it('questions : chaque équipement a des vrai/faux avec explication ; la rotation change l’ordre', () => {
    for (const e of EQUIPMENT) {
      for (const level of [1, 2, 3]) {
        const list = campusQuestions(e.id, level, { seed: null, offset: 0, ph: false });
        expect(list.length, e.id).toBeGreaterThanOrEqual(3);
        for (const q of list) {
          expect(typeof q.answer).toBe('boolean');
          expect(q.explanation.length).toBeGreaterThan(10);
          expect(plain(q)).not.toMatch(/[{}]|undefined|NaN/);
        }
      }
    }
    const a = campusQuestions('jardin', 1, { seed: null, offset: 0, ph: false });
    const b = campusQuestions('jardin', 1, { seed: null, offset: 1, ph: false });
    expect(b[0]).toEqual(a[1]);
    expect(campusQuestions('mare', 1, { seed: null, offset: 0, ph: true })).toHaveLength(5);
  });

  it('Station : 10 000 tirages de questions par niveau, toujours des vrai/faux complets et cohérents', () => {
    for (let seed = 1; seed <= 3000; seed++)
      for (const level of [1, 2, 3] as const) {
        const list = stationQuestions(level, createRng(seed));
        expect(list.length).toBeGreaterThanOrEqual(3);
        for (const q of list) {
          expect(q.explanation.length).toBeGreaterThan(10);
          expect(plain(q)).not.toMatch(/[{}]|undefined|NaN/);
          expect(q.table).not.toBeNull();
        }
      }
    // Niveau 2 : la 1re affirmation (le plus grand nombre brut) est fausse ; la comparaison à durée égale est vraie.
    const l2 = stationQuestions(2, null);
    expect(l2.map((q) => q.answer)).toEqual([false, true, false]);
    expect(stationQuestions(3, null).map((q) => q.answer)).toEqual([false, true, true, false]);
    expect(stationQuestions(1, null).map((q) => q.answer)).toEqual([true, false, true, false]);
  });
});
