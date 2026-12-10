import { render, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeStreak } from '../../testing/fakeApi.ts';
import { STREAK_SIZES, StreakBar } from './StreakBar.tsx';

const mount = (weekDays: number) => render(<StreakBar weekDays={weekDays} chests={makeStreak(weekDays).chests} />);
const list = (view: ReturnType<typeof mount>) => view.getByRole('list', { name: /^Série quotidienne/ });

describe('barre du feu de la semaine « plus épaisse » (repère de 360 px, 1 unité = 1/16 rem)', () => {
  it('géométrie de la barre : bordure 20, gris 12, pastilles 30/22, contour de 8 unités partout', () => {
    expect(STREAK_SIZES).toEqual({ border: 20, grey: 12, pillBorder: 30, pillGrey: 22 });
    // Bordure noire visible partout : même contour de 8 unités autour du gris (trait et pastille).
    expect(STREAK_SIZES.border - STREAK_SIZES.grey).toBe(8);
    expect(STREAK_SIZES.pillBorder - STREAK_SIZES.pillGrey).toBe(8);

    const view = mount(3);
    const track = [...list(view).parentElement!.querySelectorAll(':scope > span')];
    expect(track.map((s) => s.getAttribute('style'))).toEqual([
      expect.stringContaining('height: 1.25rem'),
      expect.stringContaining('height: 0.75rem'),
      expect.stringContaining('height: 0.75rem'),
    ]);
    for (const pill of within(list(view)).getAllByTestId('fire-pill')) {
      expect(pill.getAttribute('style')).toContain('width: 1.375rem');
      expect(pill.previousElementSibling!.getAttribute('style')).toContain('width: 1.875rem');
    }
  });

  it('remplissage jaune selon les jours joués cette semaine : 0 à 7, jusqu’au centre de la dernière pastille atteinte', () => {
    const view = mount(3);
    const fill = view.getByTestId('fire-fill');
    expect(fill).toHaveAttribute('data-days', '3');
    expect(fill.getAttribute('style')).toContain('width: calc(');
    view.rerender(<StreakBar weekDays={0} chests={makeStreak(0).chests} />);
    expect(view.getByTestId('fire-fill')).toHaveAttribute('data-days', '0');
    expect(view.getByTestId('fire-fill').getAttribute('style')).toContain('width: 0');
  });

  it('coffres du 4e et du 7e inchangés : 2,25 rem, le dernier 2,75 rem, posés sur leur pastille', () => {
    const view = mount(7);
    const chests = within(list(view))
      .getAllByTestId('streak-chest')
      .map((c) => c.parentElement!.getAttribute('style'));
    expect(chests).toEqual([expect.stringContaining('width: 2.25rem'), expect.stringContaining('width: 2.75rem')]);
  });

  it('espace titre → barre : la récompense du 2e jour monte au-dessus ; marge droite pour le dernier coffre', () => {
    const view = mount(3);
    const root = list(view).parentElement!.parentElement!;
    expect(root.className).toContain('pt-3');
    expect(root.className).toContain('pr-[0.4375rem]');
    // Pièces du 2e jour au-dessus de la pastille 2, gagnées dès 2 jours joués cette semaine.
    const prize = within(list(view)).getByTestId('streak-prize');
    expect(prize).toHaveAttribute('data-day', '2');
    expect(prize).toHaveAttribute('data-won', 'true');
  });

  it('une flamme en sprites couvre entièrement chaque pastille atteinte (sauf sous un coffre)', () => {
    const view = mount(3);
    const flames = within(list(view)).getAllByTestId('streak-flame');
    expect(flames).toHaveLength(3);
    expect(flames.map((f) => f.dataset.day)).toEqual(['1', '2', '3']);
    for (const flame of flames) {
      // Taille couvrant entièrement la pastille (1,875 rem de diamètre, bordure comprise).
      const box = within(flame).getByTestId('flame');
      expect(box.style.width).toBe('2.1rem');
      expect(box.style.height).toBe('2.1rem');
    }
    // Aux jours de coffre (4e et 7e ici), pas de flamme : le coffre pose par-dessus.
    expect(within(list(view)).queryByTestId('fire-trail')).toBeNull();
  });
});
