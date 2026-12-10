import { describe, expect, it } from 'vitest';
import { CAMPUS_BUILDING_IDS, CAMPUS_STEP_PRICES, type CampusBuildingId } from '@epicademie/shared';
import {
  ALL_STEPS,
  BANK,
  BUILDINGS,
  CampusConflict,
  answer,
  campusState,
  choiceOrder,
  createCampusSim,
  initialData,
  pickQuestions,
  priceOf,
  refundOf,
  replay,
  reset,
  siteView,
  starsFor,
  unlock,
  type CampusData,
} from './index.ts';

describe('contenu : arbres et banques de questions', () => {
  it('cinq bâtiments, 25 étapes (5 communes + 20 de voie), 10 variantes', () => {
    expect(BUILDINGS.map((b) => b.id)).toEqual([...CAMPUS_BUILDING_IDS]);
    expect(ALL_STEPS).toHaveLength(25);
    expect(new Set(ALL_STEPS.map((s) => s.id)).size).toBe(25);
    expect(BUILDINGS.flatMap((b) => b.lanes)).toHaveLength(10);
  });

  it('chaque bâtiment a ses notions et sa source, marquée « à vérifier » tant qu’elle ne l’est pas', () => {
    for (const b of BUILDINGS) {
      expect(b.notions.length).toBeGreaterThan(10);
      expect(b.source.ref.length).toBeGreaterThan(10);
      if (!b.source.checked) expect(b.source.ref).toContain('à vérifier');
    }
  });

  it('chaque voie a un badge, une couleur et un toit propres', () => {
    for (const b of BUILDINGS) {
      const [a, c] = b.lanes;
      expect(a.badge).not.toBe(c.badge);
      expect(a.roof).not.toBe(c.roof);
      expect(a.color).not.toBe(c.color);
    }
  });

  it('au moins 12 questions par étape, et rien en trop au catalogue', () => {
    expect(Object.keys(BANK).sort()).toEqual(ALL_STEPS.map((s) => s.id).sort());
    for (const step of ALL_STEPS) expect(BANK[step.id]?.length, step.id).toBeGreaterThanOrEqual(12);
  });

  it('une seule bonne réponse, trois réponses différentes, une explication, aucune question en double', () => {
    for (const step of ALL_STEPS) {
      const questions = BANK[step.id] ?? [];
      expect(new Set(questions.map((x) => x.prompt)).size, `${step.id} : énoncés en double`).toBe(questions.length);
      for (const x of questions) {
        const labels = [x.right, ...x.wrong];
        expect(new Set(labels).size, `${step.id} : « ${x.prompt} » a deux réponses identiques`).toBe(3);
        for (const label of labels) {
          expect(label.trim().length, x.prompt).toBeGreaterThan(0);
          expect(label.length, x.prompt).toBeLessThanOrEqual(80);
        }
        expect(x.prompt.trim().length).toBeGreaterThan(8);
        expect(x.why.trim().length, x.prompt).toBeGreaterThanOrEqual(6);
      }
    }
  });

  it('aucun texte provisoire ni variable non remplie', () => {
    for (const step of ALL_STEPS)
      for (const x of BANK[step.id] ?? [])
        expect([x.prompt, x.right, ...x.wrong, x.why].join(' ')).not.toMatch(/undefined|\{\w+\}|TODO|\?\?\?/);
  });

  it('le tirage de 3 questions est stable pour une graine, sans doublon, et change selon la graine', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 50; seed++) {
      const picks = pickQuestions('maths-b3', seed);
      expect(picks).toHaveLength(3);
      expect(new Set(picks).size).toBe(3);
      expect(pickQuestions('maths-b3', seed)).toEqual(picks);
      seen.add(picks.join());
    }
    expect(seen.size).toBeGreaterThan(10);
  });

  it('l’ordre des réponses est une permutation stable où la bonne n’est pas toujours en première position', () => {
    const firsts = new Set<number>();
    for (let seed = 1; seed <= 60; seed++) {
      const order = choiceOrder(seed, 0);
      expect([...order].sort()).toEqual([0, 1, 2]);
      expect(choiceOrder(seed, 0)).toEqual(order);
      firsts.add(order.indexOf(0));
    }
    expect(firsts.size).toBe(3);
  });
});

const play = (data: CampusData, id: CampusBuildingId, errors = 0): { data: CampusData; stars: number } => {
  let current = data;
  let wrongLeft = errors;
  let stars = 0;
  for (let position = 0; position < 3; position++) {
    const view = siteView(current, id);
    // On repère la bonne réponse en essayant chaque lettre sur une copie (les erreurs sont gratuites).
    const right = (['a', 'b', 'c'] as const).find(
      (choice) => answer(current, { building: id, position, choice }).result.correct,
    );
    const wrong = (['a', 'b', 'c'] as const).find((choice) => choice !== right);
    expect(view.question.choices).toHaveLength(3);
    if (wrongLeft > 0 && wrong) {
      current = answer(current, { building: id, position, choice: wrong }).data;
      wrongLeft--;
    }
    const done = answer(current, { building: id, position, choice: right ?? 'a' });
    current = done.data;
    stars = done.result.done?.stars ?? stars;
  }
  return { data: current, stars };
};

describe('règles : prix, ordre, choix de voie', () => {
  it('prix 30 · 80 · 150, la toute première étape du joueur est offerte', () => {
    expect([...CAMPUS_STEP_PRICES]).toEqual([30, 80, 150]);
    const data = initialData();
    expect(priceOf(data, 1)).toBe(0);
    const first = unlock(data, 0, { building: 'nature', step: 1 }, 5);
    expect(first.price).toBe(0);
    expect(priceOf(first.data, 1)).toBe(30);
    expect(() => unlock(first.data, 29, { building: 'maths', step: 1 }, 6)).toThrow(CampusConflict);
    expect(unlock(first.data, 30, { building: 'maths', step: 1 }, 6).price).toBe(30);
  });

  it('jamais de saut : étape 1, voie, étape 2, étape 3', () => {
    const data = initialData();
    expect(() => unlock(data, 999, { building: 'nature', step: 2, lane: 'a' }, 1)).toThrow(/Potager/);
    expect(() => unlock(data, 999, { building: 'nature', step: 3 }, 1)).toThrow(CampusConflict);
    const built = play(unlock(data, 0, { building: 'nature', step: 1 }, 1).data, 'nature').data;
    expect(() => unlock(built, 999, { building: 'nature', step: 3 }, 1)).toThrow(/voie/);
    expect(() => unlock(built, 999, { building: 'nature', step: 2 }, 1)).toThrow(/voie/);
    expect(() => unlock(built, 999, { building: 'nature', step: 1 }, 1)).toThrow(/déjà construite/);
  });

  it('tant qu’aucune voie n’est choisie, les deux étapes 2 sont « à choisir » ; après le choix, l’autre est « fermée »', () => {
    let data = play(unlock(initialData(), 0, { building: 'energie', step: 1 }, 1).data, 'energie').data;
    let b = campusState(data, 500, true).buildings.find((x) => x.id === 'energie');
    expect(b?.lanes.map((l) => l.nodes[0].state)).toEqual(['choice', 'choice']);
    expect(b?.lanes.map((l) => l.nodes[1].state)).toEqual(['lock', 'lock']);
    data = unlock(data, 500, { building: 'energie', step: 2, lane: 'b' }, 2).data;
    b = campusState(data, 500, true).buildings.find((x) => x.id === 'energie');
    expect(b?.lane).toBe('b');
    expect(b?.lanes.map((l) => l.nodes[0].state)).toEqual(['closed', 'build']);
    expect(b?.lanes.map((l) => l.status)).toEqual(['closed', 'mine']);
    expect(() => unlock(data, 500, { building: 'energie', step: 2, lane: 'a' }, 3)).toThrow(/fermée/);
  });

  it('étoiles : 3 sans erreur, 2 avec une erreur, 1 sinon', () => {
    expect([0, 1, 2, 5].map(starsFor)).toEqual([3, 2, 1, 1]);
    const base = unlock(initialData(), 0, { building: 'robots', step: 1 }, 9).data;
    expect(play(base, 'robots', 0).stars).toBe(3);
    expect(play(base, 'robots', 1).stars).toBe(2);
    expect(play(base, 'robots', 2).stars).toBe(1);
  });

  it('une erreur explique et laisse la même question ; une réponse en double est refusée', () => {
    const data = unlock(initialData(), 0, { building: 'langues', step: 1 }, 4).data;
    const choices = ['a', 'b', 'c'] as const;
    const wrong =
      choices.find((c) => !answer(data, { building: 'langues', position: 0, choice: c }).result.correct) ?? 'a';
    const miss = answer(data, { building: 'langues', position: 0, choice: wrong });
    expect(miss.result).toMatchObject({ correct: false, position: 0, next: null, done: null });
    expect(miss.result.explanation.length).toBeGreaterThan(5);
    expect(siteView(miss.data, 'langues').errors).toBe(1);
    const right =
      choices.find((c) => answer(data, { building: 'langues', position: 0, choice: c }).result.correct) ?? 'a';
    const ok = answer(data, { building: 'langues', position: 0, choice: right });
    expect(ok.result.position).toBe(1);
    expect(() => answer(ok.data, { building: 'langues', position: 0, choice: right })).toThrow(/déjà passée/);
  });
});

describe('règles : arbre complet, collection, recommencer', () => {
  function treeTo(level: 1 | 2 | 3, lane: 'a' | 'b', stars = 0) {
    let data = play(unlock(initialData(), 0, { building: 'nature', step: 1 }, 1).data, 'nature', stars).data;
    if (level >= 2) data = play(unlock(data, 500, { building: 'nature', step: 2, lane }, 2).data, 'nature', stars).data;
    if (level >= 3) data = play(unlock(data, 500, { building: 'nature', step: 3 }, 3).data, 'nature', stars).data;
    return data;
  }

  it('l’étape 3 ajoute la variante et le badge une seule fois ; rejouer met à jour le meilleur score', () => {
    let data = unlock(initialData(), 0, { building: 'nature', step: 1 }, 1).data;
    data = play(data, 'nature', 2).data;
    data = play(unlock(data, 500, { building: 'nature', step: 2, lane: 'a' }, 2).data, 'nature', 2).data;
    const third = unlock(data, 500, { building: 'nature', step: 3 }, 3).data;
    let last = answer(third, { building: 'nature', position: 0, choice: 'a' });
    expect(last.result.done).toBeNull();
    const done = play(third, 'nature', 1);
    expect(done.data.collection).toEqual({ 'nature-a': 1 + 1 + 2 });
    expect(campusState(done.data, 0, true).collected).toBe(1);
    // Le badge n'est annoncé qu'à la première fois.
    const rerun = play(replay(done.data, { building: 'nature', step: 3 }, 7), 'nature', 0);
    expect(rerun.data.collection['nature-a']).toBe(1 + 1 + 3);
    expect(rerun.data.buildings.nature.level).toBe(3);
    last = answer(replay(done.data, { building: 'nature', step: 3 }, 8), {
      building: 'nature',
      position: 0,
      choice: 'a',
    });
    expect(last.result.done?.badge ?? null).toBeNull();
    expect(done.data.buildings.nature.stars[2]).toBe(2);
  });

  it('le premier passage rapporte le badge de la voie, pas le suivant', () => {
    const data = treeTo(2, 'b');
    let current = unlock(data, 500, { building: 'nature', step: 3 }, 3).data;
    let badge: string | null = null;
    for (let position = 0; position < 3; position++) {
      const right = (['a', 'b', 'c'] as const).find(
        (c) => answer(current, { building: 'nature', position, choice: c }).result.correct,
      );
      const out = answer(current, { building: 'nature', position, choice: right ?? 'a' });
      current = out.data;
      badge = out.result.done?.badge ?? badge;
    }
    expect(badge).toBe('Ami des abeilles');
  });

  it('rejouer est gratuit, ne change ni niveau ni voie, et garde les meilleures étoiles', () => {
    const data = treeTo(2, 'a', 1);
    const sim = createCampusSim({ coins: 0, data });
    const before = sim.state();
    expect(() => sim.replay({ building: 'nature', step: 3 })).toThrow(/pas encore construite/);
    sim.replay({ building: 'nature', step: 2 });
    expect(sim.coins()).toBe(0);
    expect(sim.state().buildings[0]?.level).toBe(before.buildings[0]?.level);
    expect(sim.state().buildings[0]?.site).toEqual({ step: 2, lane: 'a', replay: true });
  });

  it('recommencer : niveau 1, aucune voie, étoiles 2-3 à zéro, moitié des pièces payées pour la voie rendue', () => {
    const data = treeTo(3, 'a', 0);
    expect(data.buildings.nature).toMatchObject({ level: 3, lane: 'a', lanePaid: 230, stars: [3, 3, 3] });
    expect(refundOf(data.buildings.nature)).toBe(115);
    const out = reset(data, 'nature');
    expect(out.refund).toBe(115);
    expect(out.data.buildings.nature).toEqual({ level: 1, lane: null, stars: [3, 0, 0], lanePaid: 0 });
    expect(out.data.collection).toEqual({ 'nature-a': 9 });
    expect(() => reset(out.data, 'nature')).toThrow(CampusConflict);
  });

  it('recommencer rend 40 si seule l’étape 2 est payée, y compris un chantier non terminé', () => {
    const built = treeTo(1, 'a');
    const started = unlock(built, 500, { building: 'nature', step: 2, lane: 'b' }, 2).data;
    expect(started.buildings.nature.lanePaid).toBe(80);
    const out = reset(started, 'nature');
    expect(out.refund).toBe(40);
    expect(out.data.sites).toEqual({});
    // On peut rechoisir la même voie ou l'autre.
    expect(unlock(out.data, 500, { building: 'nature', step: 2, lane: 'b' }, 3).price).toBe(80);
  });

  it('un double clic sur « Je choisis » ne débite qu’une fois', () => {
    const built = treeTo(1, 'a');
    const first = unlock(built, 500, { building: 'nature', step: 2, lane: 'a' }, 2);
    const second = unlock(first.data, 500 - first.price, { building: 'nature', step: 2, lane: 'a' }, 99);
    expect(first.price).toBe(80);
    expect(second).toMatchObject({ price: 0, existing: true });
    expect(second.data).toBe(first.data);
  });

  it('un bâtiment doré : les trois étapes de la voie à trois étoiles', () => {
    const state = campusState(treeTo(3, 'b', 0), 0, true);
    expect(state.buildings[0]?.golden).toBe(true);
    expect(state.stars).toBe(9);
    expect(state.starsMax).toBe(45);
  });
});

describe('simulation (tests d’interface)', () => {
  it('suit les mêmes règles : solde, chantier, reprise sans repayer, recommencer', () => {
    const sim = createCampusSim({ coins: 100 });
    expect(sim.unlock({ building: 'maths', step: 1 }).site.question.choices).toHaveLength(3);
    expect(sim.coins()).toBe(100);
    expect(sim.site('maths').site.position).toBe(0);
    expect(sim.state().buildings.find((b) => b.id === 'maths')?.site).toMatchObject({ step: 1, replay: false });
    expect(() => sim.unlock({ building: 'maths', step: 3 })).toThrow(CampusConflict);
  });
});
