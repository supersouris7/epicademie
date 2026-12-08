import { describe, expect, it } from 'vitest';
import { balanceTeams, canJoinTeam, levelSchedule, presentLevels, quizPoints, teamScore } from './quiz.ts';

describe('niveaux et calendrier', () => {
  it('niveaux présents : sans doublon, dans l’ordre de la scolarité', () => {
    expect(presentLevels(['adulte', '3e', 'cm2', '3e', 'cm2'])).toEqual(['cm2', '3e', 'adulte']);
    expect(presentLevels([])).toEqual([]);
  });

  it('chaque niveau reçoit le même nombre de questions, à tour de rôle', () => {
    const s = levelSchedule(['cm2', '3e', 'adulte'], 10);
    expect(s.perLevel).toBe(4);
    expect(s.total).toBe(12);
    expect(s.targets.slice(0, 4)).toEqual(['cm2', '3e', 'adulte', 'cm2']);
    for (const g of ['cm2', '3e', 'adulte']) expect(s.targets.filter((t) => t === g)).toHaveLength(4);
  });

  it('un seul niveau : le nombre demandé ; multiple exact : inchangé ; sept niveaux : arrondi supérieur', () => {
    expect(levelSchedule(['5e'], 10).total).toBe(10);
    expect(levelSchedule(['cm2', '6e'], 10).total).toBe(10);
    expect(levelSchedule(['cm1', 'cm2', '6e', '5e', '4e', '3e', 'adulte'], 15).total).toBe(21);
    expect(levelSchedule([], 10)).toEqual({ total: 0, perLevel: 0, targets: [] });
  });
});

describe('points', () => {
  it('500 + bonus de rapidité jusqu’à 500, rien sinon', () => {
    expect(quizPoints(true, 0, 20_000)).toBe(1000);
    expect(quizPoints(true, 10_000, 20_000)).toBe(750);
    expect(quizPoints(true, 20_000, 20_000)).toBe(500);
    expect(quizPoints(true, 99_000, 20_000)).toBe(500);
    expect(quizPoints(false, 0, 20_000)).toBe(0);
    expect(quizPoints(true, -5, 20_000)).toBe(1000);
  });
});

describe('score d’équipe', () => {
  it('même niveau partout : moyenne simple des points, équipes inégales comprises', () => {
    const team4 = [1000, 500, 0, 500].map((points) => ({ points, eligible: 10 }));
    const team2 = [800, 600].map((points) => ({ points, eligible: 10 }));
    expect(teamScore(team4, 10)).toBe(500);
    expect(teamScore(team2, 10)).toBe(700);
  });

  it('niveaux différents, personne absent : la moyenne des points affichés', () => {
    // 3 niveaux, 4 questions chacun : tout le monde a pu répondre à 4 questions.
    const members = [
      { points: 3000, eligible: 4 },
      { points: 1500, eligible: 4 },
    ];
    expect(teamScore(members, 4)).toBe(2250);
  });

  it('un membre absent à des questions n’est pas pénalisé : ses points sont ramenés aux questions qu’il pouvait jouer', () => {
    // Zoé a eu 2 questions sur 4 (déconnectée aux autres) et a tout trouvé : 2 000 points, comme 4 000 sur 4.
    const members = [
      { points: 2000, eligible: 2 },
      { points: 1000, eligible: 4 },
    ];
    expect(teamScore(members, 4)).toBe(2500);
  });

  it('en cours de partie : référence = questions déjà posées à un même niveau', () => {
    // Après 2 tours : le niveau en tête a eu 2 questions, les autres 1.
    const members = [
      { points: 1900, eligible: 2 },
      { points: 900, eligible: 1 },
    ];
    expect(teamScore(members, 2)).toBe(1850);
  });

  it('un membre sans question n’entre pas dans la moyenne ; équipe vide : 0', () => {
    expect(
      teamScore(
        [
          { points: 400, eligible: 1 },
          { points: 0, eligible: 0 },
        ],
        1,
      ),
    ).toBe(400);
    expect(teamScore([], 10)).toBe(0);
  });
});

describe('équipes', () => {
  const sizes = (teams: readonly number[], count: number) =>
    Array.from({ length: count }, (_, t) => teams.filter((x) => x === t).length);

  it('répartition auto : l’écart ne dépasse jamais 1, quel que soit le nombre de joueurs et d’équipes', () => {
    for (let count = 2; count <= 4; count++) {
      for (let n = 0; n <= 10; n++) {
        const teams = balanceTeams(
          Array.from({ length: n }, () => null),
          count,
        );
        const s = sizes(teams, count);
        expect(Math.max(...s) - Math.min(...s)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('un départ ne bouscule que le nécessaire : au plus un joueur change d’équipe', () => {
    const before = balanceTeams([null, null, null, null, null, null], 3);
    expect(before).toEqual([0, 1, 2, 0, 1, 2]);
    const after = balanceTeams(
      before.filter((_, i) => i !== 0),
      3,
    );
    const moved = after.filter((t, i) => t !== before[i + 1]).length;
    expect(moved).toBeLessThanOrEqual(1);
    expect(Math.max(...sizes(after, 3)) - Math.min(...sizes(after, 3))).toBeLessThanOrEqual(1);
  });

  it('moins d’équipes : les joueurs des équipes supprimées sont répartis', () => {
    expect(balanceTeams([0, 1, 2, 3], 2)).toEqual([0, 1, 0, 1]);
  });

  it('« chacun choisit » : une équipe avec 2 joueurs de plus que la plus petite est fermée', () => {
    expect(canJoinTeam([2, 0], 0)).toBe(false);
    expect(canJoinTeam([2, 1], 0)).toBe(true);
    expect(canJoinTeam([2, 0, 1], 1)).toBe(true);
    expect(canJoinTeam([0, 0], 1)).toBe(true);
  });
});
