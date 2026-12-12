import { render, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeFire } from '../../testing/fakeApi.ts';
import { WeekLine } from './WeekLine.tsx';

const mount = (logs: number, pending: readonly number[] = []) =>
  render(<WeekLine fire={makeFire('2026-12-12', logs, pending)} />);

const list = (view: ReturnType<typeof mount>) => view.getByRole('list', { name: /^Feu de la semaine/ });

describe('feu de la semaine en plan de métro', () => {
  it('sept stations L M M J V S D, les jours joués allumés, la flamme sur le dernier jour joué', () => {
    const view = mount(3);
    const line = list(view);
    expect(line).toHaveAccessibleName('Feu de la semaine : 3 jours joués');
    const stations = within(line).getAllByTestId('week-station');
    expect(stations).toHaveLength(7);
    expect(stations.map((s) => s.dataset.played)).toEqual(['true', 'true', 'true', 'false', 'false', 'false', 'false']);
    expect(line.textContent).toContain('L');
    expect(line.textContent).toContain('D');
    const flame = within(line).getByTestId('flame');
    const target = flame.parentElement!;
    expect(target).toHaveAttribute('data-flame-target');
    expect(target.closest('li')).toBe(stations[2]!.closest('li'));
  });

  it('aucun jour joué : pas de flamme, objectifs assombris', () => {
    const view = mount(0);
    expect(list(view)).toHaveAccessibleName('Feu de la semaine : 0 jour joué');
    expect(view.queryByTestId('flame')).toBeNull();
    expect(view.getByTestId('fire-goal-2')).toHaveAttribute('data-granted', 'false');
    expect(view.getByTestId('coffre-flamme')).toHaveAttribute('data-state', 'locked');
    expect(view.getByTestId('fire-goal-7')).toHaveAttribute('data-granted', 'false');
  });

  it('objectifs sous la ligne aux stations 2, 4 et 7 ; le coffre gagné est un bouton', () => {
    const view = mount(4, [4]);
    expect(view.getByTestId('fire-goal-2')).toHaveAttribute('data-granted', 'true');
    const chest = view.getByTestId('coffre-flamme');
    expect(chest).toHaveAttribute('data-state', 'ready');
    expect(chest.tagName).toBe('BUTTON');
    expect(view.getByTestId('fire-goal-7')).toHaveAttribute('data-granted', 'false');
  });

  it('coffre ouvert : plus de bouton, objectif coché ; les 7 jours allument l’objectif objet', () => {
    const view = mount(7);
    const chest = view.getByTestId('coffre-flamme');
    expect(chest).toHaveAttribute('data-state', 'claimed');
    expect(chest.tagName).not.toBe('BUTTON');
    expect(view.getByTestId('fire-goal-7')).toHaveAttribute('data-granted', 'true');
  });

  it('le coffre gagne un appui appelle onOpenChest', () => {
    let opened = 0;
    const view = render(<WeekLine fire={makeFire('2026-12-12', 4, [4])} onOpenChest={() => (opened += 1)} />);
    view.getByTestId('coffre-flamme').click();
    expect(opened).toBe(1);
  });
});
