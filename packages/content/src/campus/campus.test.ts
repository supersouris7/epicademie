import { describe, expect, it, vi } from 'vitest';
import { CAMPUS_COSTS, CAMPUS_EVENT_EVERY, type CampusEquipmentId, type CampusTargetId } from '@epicademie/shared';
import { createRng } from '../rng.ts';
import { buildCampaign, GENERATORS, quarterOf } from './campaigns.ts';
import { nth } from './cards.ts';
import { CDC_MATERIALS, CDC_VARIANTS } from './tech.ts';
import { blockLabel, runRobot, type Block } from './info.ts';
import { DECOR, EQUIPMENT, EVENTS, MONUMENTS, PROJECTS, QUARTERS } from './catalog.ts';
import type { CardDef } from './model.ts';
import {
  campusState,
  CampusRefusal,
  checkDecorBuy,
  checkFund,
  checkRun,
  checkSensor,
  complete,
  initialData,
  isFirstRun,
  isUnlocked,
  nextCost,
  nextObjective,
  openEvent,
  placeDecor,
  starsFor,
  starsTotal,
  step,
  type CampusData,
  type RunState,
} from './rules.ts';
import { createCampusSim } from './sim.ts';

// Ces tests parcourent toutes les campagnes (des milliers de cartes) : délai large pour la CI chargée.
vi.setConfig({ testTimeout: 60_000 });

const SEEDS = 2000;

/** Textes d'une carte : rien ne doit rester d'un gabarit non rempli. */
function texts(card: CardDef): string[] {
  return [
    card.prompt,
    card.intro ?? '',
    ...card.choices.map((c) => c.label),
    ...Object.values(card.consequences),
    ...(card.table ? [card.table.caption, ...card.table.headers, ...card.table.rows.flat()] : []),
    ...(card.visual ? [card.visual.caption] : []),
    ...card.terms.flatMap((t) => [t.word, t.definition]),
  ];
}

/** Invariants communs à toutes les cartes : une seule bonne réponse, une conséquence par mauvais choix. */
function checkCards(cards: readonly CardDef[], max = 6, min = 4): void {
  expect(cards.length).toBeGreaterThanOrEqual(min);
  expect(cards.length).toBeLessThanOrEqual(max);
  expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
  for (const card of cards) {
    const ids = card.choices.map((c) => c.id);
    expect(new Set(ids).size, card.id).toBe(ids.length);
    expect(new Set(card.choices.map((c) => c.label)).size, card.id).toBe(ids.length);
    expect(ids.length, card.id).toBeGreaterThanOrEqual(2);
    expect(ids.length, card.id).toBeLessThanOrEqual(card.kind === 'ordre' ? 5 : 3);
    if (card.kind === 'ordre') {
      // La bonne réponse est une remise en ordre de toutes les étiquettes ; elle n'est pas affichée dans le bon ordre.
      expect(card.correct.split(',').sort(), card.id).toEqual([...ids].sort());
      expect(card.correct, card.id).not.toBe(ids.join(','));
      expect(Object.keys(card.consequences), card.id).toEqual(['*']);
    } else {
      expect(
        ids.filter((id) => id === card.correct),
        card.id,
      ).toHaveLength(1);
      expect(Object.keys(card.consequences).sort(), card.id).toEqual(ids.filter((id) => id !== card.correct).sort());
    }
    for (const text of texts(card)) expect(text, card.id).not.toMatch(/[{}]|undefined|NaN|\[object|Infinity/);
    for (const text of Object.values(card.consequences)) expect(text.length, card.id).toBeGreaterThan(15);
    if (card.table) for (const row of card.table.rows) expect(row, card.id).toHaveLength(card.table.headers.length);
    expect(card.prompt.length).toBeGreaterThan(10);
  }
}

const right = (card: CardDef) => card.choices.find((c) => c.id === card.correct)?.label ?? '';
const byId = (cards: readonly CardDef[], id: string) => {
  const found = cards.find((c) => c.id === id);
  if (!found) throw new Error(`carte absente : ${id}`);
  return found;
};
const num = (label: string) => Number(label.replace(/[^\d,.-]/g, '').replace(',', '.'));

describe('Campus v3 : générateurs de cartes (2 000 graines par équipement et par niveau)', () => {
  for (const equipment of EQUIPMENT)
    for (const level of [1, 2, 3] as const)
      it(`${equipment.id} niveau ${level} : 4 à 6 cartes, une seule bonne réponse, conséquences complètes`, () => {
        for (let seed = 1; seed <= SEEDS; seed++)
          checkCards(buildCampaign({ target: equipment.id, level, seed }).cards);
        checkCards(buildCampaign({ target: equipment.id, level, seed: null }).cards);
      });

  it('la 1re partie (graine nulle) est toujours le même scénario par défaut', () => {
    for (const e of EQUIPMENT)
      for (const level of [1, 2, 3])
        expect(buildCampaign({ target: e.id, level, seed: null })).toEqual(
          buildCampaign({ target: e.id, level, seed: null }),
        );
  });

  it('deux graines différentes donnent des parties différentes (rejouer ne répète pas la même carte)', () => {
    for (const e of EQUIPMENT)
      if (e.id !== 'eco-mare') {
        const variants = new Set<string>();
        for (let seed = 1; seed <= 12; seed++)
          variants.add(JSON.stringify(buildCampaign({ target: e.id, level: 2, seed }).cards));
        expect(variants.size, e.id).toBeGreaterThan(3);
      }
  });

  it('chaque campagne a sa phrase de carnet (« J’ai décidé… », « Je me suis appuyé sur… »), sans texte cassé', () => {
    for (const e of EQUIPMENT)
      for (const level of [1, 2, 3]) {
        const { journal } = buildCampaign({ target: e.id, level, seed: 5 });
        expect(journal.decided).toMatch(/^J’ai /);
        expect(journal.basedOn).toMatch(/^(Je me suis appuyé|Le relevé)/);
        expect(`${journal.decided}${journal.basedOn}`).not.toMatch(/[{}]|undefined|NaN/);
      }
  });

  it('le capteur de pH ajoute une carte à la Station, et à elle seule', () => {
    const plain = buildCampaign({ target: 'eco-mare', level: 2, seed: 3 }).cards.length;
    expect(buildCampaign({ target: 'eco-mare', level: 2, seed: 3, ph: true }).cards).toHaveLength(plain + 1);
    expect(buildCampaign({ target: 'eco-serre', level: 2, seed: 3, ph: true }).cards).toHaveLength(
      buildCampaign({ target: 'eco-serre', level: 2, seed: 3 }).cards.length,
    );
    checkCards(buildCampaign({ target: 'eco-mare', level: 1, seed: null, ph: true }).cards, 7);
  });

  it('les campagnes mixtes (Défi de quartier, projets, événements) : cartes valides, ordre et introduction', () => {
    const targets: CampusTargetId[] = [
      ...MONUMENTS.map((m) => m.id),
      ...PROJECTS.map((p) => p.id),
      ...EVENTS.map((e) => e.id),
    ];
    for (const target of targets) {
      for (let seed = 1; seed <= 300; seed++) {
        const { cards } = buildCampaign({ target, level: 1, seed });
        checkCards(cards, 6, 3);
        expect(cards[0]?.intro, target).toBeTruthy();
        expect(
          cards.slice(1).every((c) => c.intro === null),
          target,
        ).toBe(true);
      }
      checkCards(buildCampaign({ target, level: 1, seed: null }).cards, 6, 3);
    }
    for (const m of MONUMENTS) expect(buildCampaign({ target: m.id, level: 1, seed: 2 }).cards).toHaveLength(6);
  }, 60_000);

  it('chaque quartier ouvert a 3 équipements et un monument ; Langues est bâché', () => {
    for (const q of QUARTERS.filter((x) => x.id !== 'langues')) {
      expect(q.equipment).toHaveLength(3);
      expect(q.monument).not.toBeNull();
      expect(EQUIPMENT.filter((e) => e.quarter === q.id).map((e) => e.order)).toEqual([1, 2, 3]);
    }
    const langues = QUARTERS.find((q) => q.id === 'langues');
    expect(langues?.equipment).toEqual([]);
    expect(langues?.soon).toMatch(/Bientôt/);
  });

  it('le texte vu par l’élève ne contient aucun emoji ni vocabulaire technique', () => {
    const emoji = /\p{Extended_Pictographic}/u;
    const pieces: string[] = [
      ...EQUIPMENT.flatMap((e) => [e.name, e.icon, ...e.levels, e.notions]),
      ...QUARTERS.flatMap((q) => [q.name, q.problem, q.referent.name, q.referent.line]),
      ...PROJECTS.flatMap((p) => [p.name, p.summary, p.intro]),
      ...EVENTS.flatMap((e) => [e.name, e.intro]),
      ...DECOR.flatMap((d) => [d.name, d.how]),
    ];
    for (const text of pieces) {
      expect(text).not.toMatch(emoji);
      expect(text).not.toMatch(/\b(API|serveur|base de données|JSON|endpoint)\b/i);
    }
    for (const q of QUARTERS) expect(q.referent.line.length).toBeLessThanOrEqual(90);
  });
});

describe('Campus v3 : cohérence des valeurs (recalcul indépendant)', () => {
  it('Jardin 3 : le mois du pic est le maximum de la courbe ; Solaire 1 : l’heure du pic aussi', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const j = buildCampaign({ target: 'eco-jardin', level: 3, seed }).cards;
      const v = byId(j, 'pic').visual;
      if (v?.kind !== 'courbe') throw new Error('courbe attendue');
      const top = v.points.reduce((a, b) => (b.y > a.y ? b : a));
      expect(right(byId(j, 'pic'))).toBe(top.x);
      const s = buildCampaign({ target: 'tech-solaire', level: 1, seed }).cards;
      const vs = byId(s, 'pic').visual;
      if (vs?.kind !== 'courbe') throw new Error('courbe attendue');
      expect(right(byId(s, 'pic'))).toBe(vs.points.reduce((a, b) => (b.y > a.y ? b : a)).x);
      expect(right(byId(s, 'creux'))).toBe(vs.points.reduce((a, b) => (b.y < a.y ? b : a)).x);
    }
  });

  it('Éolienne 2 : la moyenne annoncée est celle du tableau, le meilleur site a la meilleure moyenne', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const cards = buildCampaign({ target: 'tech-eolienne', level: 2, seed }).cards;
      const rows = cards[0]?.table?.rows ?? [];
      const means = new Map(rows.map((r) => [r[0], r.slice(1).reduce((s, x) => s + Number(x), 0) / 5]));
      const asked = /« (.*) »/.exec(byId(cards, 'moyenne').prompt)?.[1] ?? '';
      expect(num(right(byId(cards, 'moyenne')))).toBe(means.get(asked));
      const best = [...means.entries()].reduce((a, b) => (b[1] > a[1] ? b : a));
      expect(right(byId(cards, 'site'))).toBe(best[0]);
    }
  });

  it('Cantine 3 et Stade 3 : moyenne, médiane et étendue recalculées', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const c = buildCampaign({ target: 'maths-cantine', level: 3, seed }).cards;
      const bars = byId(c, 'moyenne').visual;
      if (bars?.kind !== 'barres') throw new Error('barres attendues');
      const values = bars.bars.map((b) => b.value).sort((a, b) => a - b);
      expect(num(right(byId(c, 'moyenne')))).toBe(values.reduce((a, b) => a + b, 0) / 5);
      expect(num(right(byId(c, 'mediane')))).toBe(values[2]);
      expect(right(byId(c, 'resume'))).toContain('médiane');
      const s = buildCampaign({ target: 'maths-stade', level: 3, seed }).cards;
      const [a, b] = s[0]?.table?.rows ?? [];
      const stat = (row: string[] | undefined) => {
        const v = (row ?? [])
          .slice(1)
          .map(Number)
          .sort((x, y) => x - y);
        return { med: v[2], range: (v[4] ?? 0) - (v[0] ?? 0) };
      };
      expect(num(right(byId(s, 'med')))).toBe(stat(a).med);
      expect(num(right(byId(s, 'etA')))).toBe(stat(a).range);
      expect(num(right(byId(s, 'etB')))).toBe(stat(b).range);
      expect(right(byId(s, 'equilibre'))).toBe(stat(a).range < stat(b).range ? 'L’équipe A' : 'L’équipe B');
    }
  });

  it('Plans 2 : l’aire et le périmètre du tableau ; l’enclos le plus spacieux est le plus proche d’un carré', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const cards = buildCampaign({ target: 'maths-plans', level: 2, seed }).cards;
      const rows = (cards[0]?.table?.rows ?? []).map((r) => ({ name: r[0], l: num(r[1] ?? ''), w: num(r[2] ?? '') }));
      const first = rows[0];
      expect(num(right(byId(cards, 'perim')))).toBe(2 * ((first?.l ?? 0) + (first?.w ?? 0)));
      expect(num(right(byId(cards, 'aire')))).toBe((first?.l ?? 0) * (first?.w ?? 0));
      const best = rows.reduce((a, b) => (b.l * b.w > a.l * a.w ? b : a));
      expect(right(byId(cards, 'place'))).toBe(`L’enclos ${best.name}`);
      const perimeter = 2 * ((first?.l ?? 0) + (first?.w ?? 0));
      expect(num(right(byId(cards, 'carre')))).toBe((perimeter / 4) ** 2);
    }
  });

  it('Navette 3 : le plus court trajet recalculé sur le plan', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const cards = buildCampaign({ target: 'info-navette', level: 3, seed }).cards;
      const plan = byId(cards, 'court').visual;
      if (plan?.kind !== 'plan') throw new Error('plan attendu');
      const d = (a: string, b: string) =>
        num(plan.links.find((l) => (l.from === a && l.to === b) || (l.from === b && l.to === a))?.label ?? '');
      const sums = {
        'Gare → Bibliothèque → Château': d('G', 'B') + d('B', 'X'),
        'Gare → Cantine → Château': d('G', 'C') + d('C', 'X'),
        'Gare → Bibliothèque → Cantine → Château': d('G', 'B') + d('B', 'C') + d('C', 'X'),
      };
      const entries = Object.entries(sums);
      expect(right(byId(cards, 'court'))).toBe(entries.reduce((a, b) => (b[1] < a[1] ? b : a))[0]);
      const open = entries.slice(1);
      expect(right(byId(cards, 'ferme'))).toBe(open.reduce((a, b) => (b[1] < a[1] ? b : a))[0]);
      expect(num(right(byId(cards, 'ecart')))).toBe(
        Math.max(...entries.map((e) => e[1])) - Math.min(...entries.map((e) => e[1])),
      );
    }
  });

  it('Robots 1 : les blocs dans le bon ordre mènent le robot sur la case d’arrivée', () => {
    const toBlock = (label: string): Block => {
      const m = /Avancer de (\d)/.exec(label);
      return m ? { k: 'av', n: Number(m[1]) } : label.includes('droite') ? { k: 'd' } : { k: 'g' };
    };
    for (let seed = 1; seed <= 300; seed++) {
      const order = byId(buildCampaign({ target: 'info-robots', level: 1, seed }).cards, 'ordre');
      const v = order.visual;
      if (v?.kind !== 'grille') throw new Error('grille attendue');
      const program = order.correct
        .split(',')
        .map((id) => toBlock(order.choices.find((c) => c.id === id)?.label ?? ''));
      expect(runRobot(v.start, program)).toEqual(v.goal);
      expect(program.map(blockLabel)).toEqual(
        order.correct.split(',').map((id) => order.choices.find((c) => c.id === id)?.label),
      );
    }
  });

  it('Robots 3 : une seule ligne fausse ; la case de la mare est celle où mène le programme fautif', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const cards = buildCampaign({ target: 'info-robots', level: 3, seed }).cards;
      const v = byId(cards, 'ligne').visual;
      if (v?.kind !== 'grille') throw new Error('grille attendue');
      const hazard = v.hazards[0];
      expect(right(byId(cards, 'predire'))).toBe(`colonne ${(hazard?.x ?? 0) + 1}, ligne ${(hazard?.y ?? 0) + 1}`);
      expect(hazard).not.toEqual(v.goal);
    }
  });

  it('Atelier 2 : chaque cahier des charges désigne exactement un matériau', () => {
    for (const variant of CDC_VARIANTS) {
      const ok = CDC_MATERIALS.filter((m) => variant.rules.every((r) => r.ok(m)));
      expect(ok.map((m) => m.name)).toEqual([variant.answer]);
    }
  });

  it('Cantine 1 : quantité × (personnes ÷ 4) pour chaque ingrédient', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const cards = buildCampaign({ target: 'maths-cantine', level: 1, seed }).cards;
      const rows = cards[0]?.table?.rows ?? [];
      for (const [i, id] of ['q1', 'q2', 'q3'].entries()) {
        const people = Number(/pour (\d+) personnes/.exec(byId(cards, id).prompt)?.[1]);
        expect(num(right(byId(cards, id)))).toBe(num(rows[i]?.[1] ?? '') * (people / 4));
      }
    }
  });
});

// ——— Règles ——————————————————————————————————————————————————————————————

const built = (
  patch: Partial<Record<CampusEquipmentId, Partial<CampusData['equipment'][CampusEquipmentId]>>>,
  extra: Partial<CampusData> = {},
): CampusData => {
  const base = initialData();
  const equipment = { ...base.equipment };
  for (const [id, p] of Object.entries(patch))
    equipment[id as CampusEquipmentId] = { ...equipment[id as CampusEquipmentId], ...p };
  return { ...base, ...extra, equipment };
};
const STARS_FULL: [number, number, number] = [3, 3, 3];
const STARS_GAP: [number, number, number] = [3, 1, 3];
const doneUnlocks = (ids: string[]): CampusData['unlocks'] =>
  Object.fromEntries(ids.map((id) => [id, { state: 'done' as const, stars: 3 }]));
const full = (level = 3, tested = true) =>
  built(Object.fromEntries(EQUIPMENT.map((e) => [e.id, { level, tested, stars: [3, 3, 3] }])));

describe('Campus v3 : prix et prérequis', () => {
  it('barème : Jardin gratuit, 40 / 120 / 180, améliorations 90 et 150, monument 200', () => {
    expect(nextCost('eco-jardin', 0)).toBe(0);
    for (const q of QUARTERS.filter((x) => x.equipment.length)) {
      if (q.id !== 'eco') expect(nextCost(nth(q.equipment, 0), 0)).toBe(40);
      expect(nextCost(nth(q.equipment, 1), 0)).toBe(120);
      expect(nextCost(nth(q.equipment, 2), 0)).toBe(180);
    }
    expect([nextCost('tech-eolienne', 1), nextCost('tech-eolienne', 2), nextCost('tech-eolienne', 3)]).toEqual([
      90,
      150,
      null,
    ]);
    expect(CAMPUS_COSTS.monument).toBe(200);
    // Un quartier complet : 40 + 120 + 180 + 3 × (90 + 150) = 1 060 pièces, plus 200 pour son monument.
    expect(CAMPUS_COSTS.first + CAMPUS_COSTS.second + CAMPUS_COSTS.third + 3 * (90 + 150)).toBe(1060);
  });

  it('départ : seul le Jardin est construit ; le premier bâtiment de chaque autre quartier est ouvert', () => {
    const d = initialData();
    expect(EQUIPMENT.filter((e) => d.equipment[e.id].level > 0).map((e) => e.id)).toEqual(['eco-jardin']);
    for (const e of EQUIPMENT) expect(isUnlocked(e.id, d), e.id).toBe(e.order === 1);
  });

  it('les bâtiments 2 et 3 s’ouvrent quand le premier du quartier a une campagne terminée (ou a été amélioré)', () => {
    expect(isUnlocked('tech-eolienne', built({ 'tech-atelier': { level: 1, tested: true } }))).toBe(true);
    expect(isUnlocked('tech-solaire', built({ 'tech-atelier': { level: 2, tested: false } }))).toBe(true);
    expect(isUnlocked('tech-solaire', built({ 'tech-atelier': { level: 1, tested: false } }))).toBe(false);
    expect(isUnlocked('info-navette', built({ 'tech-atelier': { level: 1, tested: true } }))).toBe(false);
  });

  it('financer : solde, ouverture, campagne terminée avant d’améliorer, niveau maximal', () => {
    const d = initialData();
    expect(checkFund(d, 40, 'tech-atelier')).toBe(40);
    expect(() => checkFund(d, 39, 'tech-atelier')).toThrow('Il te faut 40 pièces.');
    expect(() => checkFund(d, 500, 'tech-eolienne')).toThrow(/Termine d’abord une campagne avec Atelier/);
    expect(() => checkFund(d, 500, 'eco-jardin')).toThrow('Termine une campagne au niveau actuel');
    expect(checkFund(built({ 'eco-jardin': { level: 1, tested: true } }), 90, 'eco-jardin')).toBe(90);
    expect(() => checkFund(full(), 999, 'tech-solaire')).toThrow('Niveau maximal (3).');
    expect(() => checkFund(d, 999, 'eco-biodome')).toThrow(/niveau 3/);
  });

  it('monument : conditions (3 bâtiments au niveau 3) puis 200 pièces, une seule fois', () => {
    const partial = built({
      'tech-atelier': { level: 3 },
      'tech-eolienne': { level: 3 },
      'tech-solaire': { level: 2 },
    });
    expect(() => checkFund(partial, 999, 'tech-phare')).toThrow(/niveau 3/);
    const ready = built({ 'tech-atelier': { level: 3 }, 'tech-eolienne': { level: 3 }, 'tech-solaire': { level: 3 } });
    expect(() => checkFund(ready, 199, 'tech-phare')).toThrow('Il te faut 200 pièces.');
    expect(checkFund(ready, 200, 'tech-phare')).toBe(200);
    const done = { ...ready, unlocks: { 'tech-phare': { state: 'built' as const, stars: 0 } } };
    expect(() => checkFund(done, 999, 'tech-phare')).toThrow('déjà construit');
  });

  it('capteur de pH : Station construite, 3 diamants, une seule fois', () => {
    expect(() => checkSensor(initialData(), 9)).toThrow('Construis d’abord la Station');
    const mare = built({ 'eco-mare': { level: 1 } });
    expect(() => checkSensor(mare, 2)).toThrow('Il te faut 3 diamants.');
    expect(checkSensor(mare, 3)).toBe(3);
    expect(() => checkSensor({ ...mare, sensor: true }, 9)).toThrow('déjà installé');
  });

  it('une campagne ne se lance que sur ce qui est construit, ouvert ou en cours', () => {
    expect(checkRun(initialData(), 'eco-jardin')).toBe(1);
    expect(() => checkRun(initialData(), 'tech-atelier')).toThrow(/Construis d’abord/);
    expect(() => checkRun(initialData(), 'tech-phare')).toThrow('Construis d’abord le monument.');
    expect(() => checkRun(initialData(), 'stade-eclaire')).toThrow('pas encore ouvert');
    expect(() => checkRun(initialData(), 'panne-courant')).toThrow('pas en cours');
    expect(checkRun(built({ 'tech-atelier': { level: 2 } }), 'tech-atelier')).toBe(2);
  });
});

describe('Campus v3 : étoiles, campagnes terminées, événements, projets', () => {
  const run = (target: CampusTargetId, errors: number, level = 1): RunState => ({
    target,
    level,
    seed: null,
    ph: false,
    position: 4,
    score: 4 - errors,
    errors,
    missed: false,
  });

  it('étoiles : 3 sans erreur, 2 avec une ou deux erreurs, 1 sinon ; le meilleur score reste', () => {
    expect([0, 1, 2, 3, 9].map(starsFor)).toEqual([3, 2, 2, 1, 1]);
    const d = built({ 'eco-jardin': { level: 1, stars: [3, 0, 0] } });
    expect(complete(d, run('eco-jardin', 4)).equipment?.stars).toBe(3);
    expect(complete(d, run('eco-jardin', 0)).stars).toBe(3);
  });

  it('une campagne terminée ne rend ni pièces ni XP : le résultat ne contient que des étoiles et des déblocages', () => {
    const result = complete(initialData(), run('eco-jardin', 0));
    expect(Object.keys(result).sort()).toEqual(['campaigns', 'equipment', 'event', 'reward', 'stars', 'unlock']);
  });

  it('rejouer ne coûte jamais rien : aucune règle de débit pour une campagne', () => {
    const sim = createCampusSim({ coins: 0 });
    for (let i = 0; i < 3; i++) {
      sim.start('eco-jardin');
      expect(sim.coins()).toBe(0);
    }
  });

  it('événement : après la 3e campagne, un seul à la fois, jamais d’expiration, ignorable', () => {
    let d = built({ 'tech-solaire': { level: 2 }, 'tech-eolienne': { level: 1 }, 'eco-jardin': { level: 1 } });
    d = { ...d, campaigns: CAMPUS_EVENT_EVERY - 1 };
    const first = complete(d, run('eco-jardin', 0));
    expect(first.campaigns).toBe(3);
    expect(first.event).toBe('panne-courant');
    expect(complete({ ...d, campaigns: 0 }, run('eco-jardin', 0)).event).toBeNull();
    // Un événement en attente : aucun autre n'apparaît, même à la 6e campagne.
    const waiting = { ...d, campaigns: 5, unlocks: { 'panne-courant': { state: 'open' as const, stars: 0 } } };
    expect(complete(waiting, run('eco-jardin', 0)).event).toBeNull();
    expect(openEvent(waiting)?.id).toBe('panne-courant');
    // Sans date limite : le temps ne change rien à l'état ; ignoré, le suivant peut apparaître (jamais le même).
    const ignored = { ...d, campaigns: 5, unlocks: { 'panne-courant': { state: 'ignored' as const, stars: 0 } } };
    expect(openEvent(ignored)).toBeNull();
    expect(complete(ignored, run('eco-jardin', 0)).event).toBeNull();
    expect(
      complete(
        {
          ...ignored,
          equipment: { ...ignored.equipment, 'tech-eolienne': { level: 2, tested: false, stars: [0, 0, 0] } },
        },
        run('eco-jardin', 0),
      ).event,
    ).toBe('coup-de-vent');
  });

  it('événement : une campagne d’événement ne compte pas pour en déclencher un autre, et donne son décor une fois', () => {
    const d = {
      ...built({ 'tech-eolienne': { level: 2 } }),
      campaigns: 2,
      unlocks: { 'coup-de-vent': { state: 'open' as const, stars: 0 } },
    };
    const result = complete(d, run('coup-de-vent', 0));
    expect(result.campaigns).toBe(2);
    expect(result.event).toBeNull();
    expect(result.reward).toBe('gain-girouette');
    expect(complete({ ...d, decor: { 'gain-girouette': null } }, run('coup-de-vent', 0)).reward).toBeNull();
  });

  it('projets transverses : ouverts exactement à leurs conditions', () => {
    const cases: [string, Partial<Record<CampusEquipmentId, number>>][] = [
      ['serre-intelligente', { 'eco-serre': 2, 'info-arrosage': 2 }],
      ['stade-eclaire', { 'tech-solaire': 3, 'maths-stade': 2 }],
      ['passerelle-ruisseau', { 'tech-atelier': 3, 'eco-mare': 2 }],
    ];
    for (const [id, needs] of cases) {
      const state = (patch: Partial<Record<CampusEquipmentId, number>>) =>
        campusState(
          built(Object.fromEntries(Object.entries(patch).map(([k, level]) => [k, { level }]))),
          { coins: 0, diamonds: 0 },
          true,
        ).projects.find((p) => p.id === id)?.state;
      expect(state(needs)).toBe('open');
      for (const [k, level] of Object.entries(needs))
        expect(state({ ...needs, [k]: level - 1 }), `${id} sans ${k}`).toBe('locked');
      expect(
        campusState(initialData(), { coins: 0, diamonds: 0 }, true).projects.find((p) => p.id === id)?.condition,
      ).toMatch(/^S’ouvre quand/);
    }
  });

  it('projet terminé : décor gagné une seule fois, étoiles gardées au meilleur résultat', () => {
    const d = built({ 'tech-atelier': { level: 3 }, 'eco-mare': { level: 2 } });
    const first = complete(d, run('passerelle-ruisseau', 1));
    expect(first.unlock).toEqual({ id: 'passerelle-ruisseau', kind: 'projet', stars: 2 });
    expect(first.reward).toBe('gain-pont');
    const again = complete(
      { ...d, decor: { 'gain-pont': null }, unlocks: { 'passerelle-ruisseau': { state: 'done', stars: 3 } } },
      run('passerelle-ruisseau', 4),
    );
    expect(again.reward).toBeNull();
    expect(again.unlock?.stars).toBe(3);
  });

  it('titres, population (4 par niveau) et étoiles totales', () => {
    const d = built({ 'tech-eolienne': { level: 3, stars: [3, 3, 3] }, 'eco-jardin': { level: 1 } });
    const state = campusState(d, { coins: 0, diamonds: 0 }, true);
    expect(state.population).toBe(16);
    expect(state.stars).toBe(9);
    expect(state.titles.filter((t) => t.earned).map((t) => t.id)).toEqual(['pelle', 'vent']);
    expect(state.title).toBe('Ingénieur du vent');
    const everything = campusState(full(), { coins: 0, diamonds: 0 }, true);
    expect(everything.titles.filter((t) => t.earned).map((t) => t.id)).toEqual([
      'pelle',
      'vent',
      'boucles',
      'plans',
      'allume',
      'chercheur',
    ]);
    expect(everything.population).toBe(12 * 3 * 4);
    expect(starsTotal(full())).toBe(12 * 9);
  });

  it('décors : achat au prix du catalogue, une seule fois, placement sur 3 emplacements par quartier', () => {
    const d = initialData();
    expect(checkDecorBuy(d, 20, 'eco-buisson')).toBe(20);
    expect(() => checkDecorBuy(d, 19, 'eco-buisson')).toThrow('Il te faut 20 pièces.');
    expect(() => checkDecorBuy(d, 999, 'gain-pont')).toThrow('se gagne en jouant');
    expect(() => checkDecorBuy({ ...d, decor: { 'eco-buisson': null } }, 99, 'eco-buisson')).toThrow('déjà ce décor');
    const owned = { ...d, decor: { 'eco-buisson': null, 'eco-arbre': 'eco-1' } };
    expect(placeDecor(owned, 'eco-buisson', 'eco-1')).toEqual({ 'eco-buisson': 'eco-1', 'eco-arbre': null });
    expect(() => placeDecor(owned, 'eco-buisson', 'eco-9')).toThrow('Emplacement inconnu');
    expect(() => placeDecor(owned, 'maths-banc', 'eco-1')).toThrow('ne possèdes pas');
    expect(DECOR.filter((x) => x.price !== null).every((x) => x.price !== null && x.price >= 20 && x.price <= 60)).toBe(
      true,
    );
    expect(DECOR.length).toBeGreaterThanOrEqual(20);
  });
});

describe('Campus v3 : objectif du moment (Questy)', () => {
  const state = (data: CampusData, coins: number) => nextObjective(data, { coins, diamonds: 0 });

  it('rien de construit (le Jardin offert, pas encore testé) : lancer sa campagne gratuite', () => {
    expect(state(initialData(), 0)).toEqual({
      text: 'Lance la campagne : Jardin expérimental, niveau 1 (gratuite).',
      action: 'run',
      target: 'eco-jardin',
    });
  });

  it('pièces insuffisantes : le manque exact, jamais « reviens demain »', () => {
    const d = built({ 'eco-jardin': { level: 1, tested: true } });
    expect(state(d, 15)).toMatchObject({
      text: 'Il te manque 25 pièces pour ouvrir un quartier (40 pièces).',
      action: 'none',
    });
    const second = built({ 'eco-jardin': { level: 1, tested: true }, 'tech-atelier': { level: 1, tested: true } });
    expect(state(second, 10).text).toBe('Il te manque 30 pièces pour : Salle des robots.');
  });

  it('quartier à choisir quand les pièces suffisent', () => {
    expect(state(built({ 'eco-jardin': { level: 1, tested: true } }), 40)).toMatchObject({
      text: 'Choisis un quartier à ouvrir : un premier bâtiment coûte 40 pièces.',
      action: 'fund',
    });
  });

  it('campagne due : un bâtiment construit ou amélioré sans campagne terminée passe avant les achats', () => {
    const d = built({ 'eco-jardin': { level: 1, tested: true }, 'tech-eolienne': { level: 2, tested: false } });
    expect(state(d, 999)).toEqual({
      text: 'Lance la campagne : Éolienne, niveau 2 (gratuite).',
      action: 'run',
      target: 'tech-eolienne',
    });
  });

  it('événement, projet, monument construit : leur campagne gratuite est l’objectif', () => {
    const ev = {
      ...built({ 'eco-jardin': { level: 1, tested: true } }),
      unlocks: { 'bug-cantine': { state: 'open' as const, stars: 0 } },
    };
    expect(state(ev, 0)).toMatchObject({ action: 'run', target: 'bug-cantine' });
    const project = full();
    expect(state(project, 0)).toMatchObject({ action: 'run', target: 'serre-intelligente' });
    const monument = {
      ...full(),
      unlocks: {
        ...Object.fromEntries(PROJECTS.map((p) => [p.id, { state: 'done', stars: 3 }])),
        'info-serveurs': { state: 'built', stars: 0 },
      },
    } as CampusData;
    expect(state(monument, 0)).toMatchObject({ action: 'run', target: 'info-serveurs' });
  });

  it('tout fini : rejouer pour compléter les étoiles, puis un message de fin', () => {
    const unlocks = doneUnlocks([...PROJECTS.map((p) => p.id), ...MONUMENTS.map((m) => m.id)]);
    const finished = { ...full(), unlocks };
    expect(state(finished, 0)).toEqual({
      text: 'Bravo : tout ce que le campus propose est terminé pour l’instant.',
      action: 'none',
      target: null,
    });
    const incomplete = built(
      Object.fromEntries(
        EQUIPMENT.map((e) => [
          e.id,
          { level: 3, tested: true, stars: e.id === 'maths-stade' ? STARS_GAP : STARS_FULL },
        ]),
      ),
      { unlocks },
    );
    expect(state(incomplete, 0)).toEqual({
      text: 'Rejoue Stade, niveau 2, pour gagner des étoiles.',
      action: 'run',
      target: 'maths-stade',
    });
  });

  it('toujours un objectif exact, sur des profils variés', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const rng = createRng(seed);
      const patch = Object.fromEntries(
        EQUIPMENT.map((e) => [
          e.id,
          { level: rng.int(0, 3), tested: rng.next() < 0.6, stars: [rng.int(0, 3), rng.int(0, 3), rng.int(0, 3)] },
        ]),
      );
      const objective = state(built(patch), rng.int(0, 300));
      expect(objective.text.length).toBeGreaterThan(10);
      expect(objective.text).not.toMatch(/demain|undefined|NaN/);
      if (objective.action === 'run')
        expect(() => checkRun(built(patch), objective.target ?? 'eco-jardin')).not.toThrow();
    }
  });
});

describe('Campus v3 : étapes d’une campagne', () => {
  const base: RunState = {
    target: 'eco-jardin',
    level: 1,
    seed: null,
    ph: false,
    position: 0,
    score: 0,
    errors: 0,
    missed: false,
  };

  it('une erreur montre sa conséquence, garde la carte, puis la bonne réponse avance ; pas de point après erreur', () => {
    const cards = buildCampaign({ target: 'eco-jardin', level: 1, seed: null }).cards;
    const first = nth(cards, 0);
    const wrong = first.choices.find((c) => c.id !== first.correct)?.id ?? '';
    const miss = step(base, cards, 0, wrong);
    expect(miss).toMatchObject({ correct: false, scene: 'eco', finished: false });
    expect(miss.message).toBe(first.consequences[wrong]);
    expect(miss.run).toMatchObject({ position: 0, errors: 1, missed: true });
    const retry = step(miss.run, cards, 0, first.correct);
    expect(retry.run).toMatchObject({ position: 1, score: 0, errors: 1, missed: false });
    const direct = step(base, cards, 0, first.correct);
    expect(direct.run.score).toBe(1);
  });

  it('refuse un choix inconnu ou une carte qui n’est plus en cours', () => {
    const cards = buildCampaign({ target: 'eco-jardin', level: 1, seed: null }).cards;
    expect(() => step(base, cards, 0, 'zzz')).toThrow(CampusRefusal);
    expect(() => step(base, cards, 2, 'a')).toThrow('plus en cours');
  });

  it('carte « ordre » : seule l’ordonnance exacte est juste, toute autre a la conséquence commune', () => {
    const cards = buildCampaign({ target: 'tech-eolienne', level: 1, seed: null }).cards;
    const order = nth(cards, 0);
    expect(order.kind).toBe('ordre');
    const ids = order.choices.map((c) => c.id);
    const wrong = [...ids].reverse().join(',');
    expect(step({ ...base, target: 'tech-eolienne' }, cards, 0, wrong).message).toBe(order.consequences['*']);
    expect(step({ ...base, target: 'tech-eolienne' }, cards, 0, order.correct).correct).toBe(true);
  });

  it('la 1re campagne d’un niveau suit le scénario par défaut, les suivantes un tirage', () => {
    expect(isFirstRun(initialData(), 'eco-jardin', 1)).toBe(true);
    expect(isFirstRun(built({ 'eco-jardin': { level: 1, stars: [2, 0, 0] } }), 'eco-jardin', 1)).toBe(false);
    expect(isFirstRun(built({ 'eco-jardin': { level: 1, stars: [2, 0, 0] } }), 'eco-jardin', 2)).toBe(true);
  });

  it('la simulation joue un parcours complet : construire, jouer en commettant une erreur, étoiles et carnet', () => {
    const sim = createCampusSim({ coins: 200 });
    const first = sim.start('eco-jardin');
    expect(first.card.position).toBe(0);
    expect(JSON.stringify(first)).not.toContain('correct');
    const cards = buildCampaign({ target: 'eco-jardin', level: 1, seed: null }).cards;
    let last = sim.answer({ position: 0, choice: cards[0]?.choices.find((c) => c.id !== cards[0]?.correct)?.id ?? '' });
    expect(last.correct).toBe(false);
    cards.forEach((c, i) => {
      last = sim.answer({ position: i, choice: c.correct });
    });
    expect(last.done).toMatchObject({ score: cards.length - 1, total: cards.length, errors: 1, stars: 2 });
    expect(sim.state().equipment.find((e) => e.id === 'eco-jardin')).toMatchObject({ tested: true, stars: [2, 0, 0] });
    expect(sim.notebook()[0]).toMatchObject({ targetId: 'eco-jardin', stars: 2 });
    sim.fund('tech-atelier');
    expect(sim.coins()).toBe(160);
    expect(sim.state().equipment.find((e) => e.id === 'tech-atelier')?.level).toBe(1);
  });
});

describe('Campus v3 : états de l’interface', () => {
  it('chaque bâtiment est décrit sans emoji, avec 3 niveaux et ses étoiles', () => {
    const state = campusState(initialData(), { coins: 10, diamonds: 0 }, true);
    expect(state.equipment).toHaveLength(12);
    expect(state.quarters.map((q) => q.state)).toEqual(['open', 'open', 'open', 'open', 'soon']);
    for (const e of state.equipment) {
      expect(e.levels).toHaveLength(3);
      expect(e.stars).toEqual([0, 0, 0]);
      expect(e.icon).toMatch(/^icons-/);
      expect(quarterOf(e.id)).toBe(e.quarter);
    }
    expect(state.built).toBe(1);
    expect(state.total).toBe(12);
  });

  it('chaque générateur existe pour 3 niveaux', () => {
    for (const e of EQUIPMENT) expect(GENERATORS[e.id]).toHaveLength(3);
  });
});
