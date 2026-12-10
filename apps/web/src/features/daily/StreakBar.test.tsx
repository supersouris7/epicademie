import { render, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeStreak } from '../../testing/fakeApi.ts';
import { STREAK_SIZES, StreakBar } from './StreakBar.tsx';

const mount = (days: number) => render(<StreakBar streak={makeStreak(days)} />);
const list = (view: ReturnType<typeof mount>) => view.getByRole('list', { name: /^Série quotidienne/ });

describe('barre de la série « plus épaisse » (repère de 360 px, 1 unité = 1/16 rem)', () => {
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
    ]);
    for (const pill of within(list(view)).getAllByTestId('fire-pill')) {
      expect(pill.getAttribute('style')).toContain('width: 1.375rem');
      expect(pill.previousElementSibling!.getAttribute('style')).toContain('width: 1.875rem');
    }
  });

  it('coffres du 4e et du 7e inchangés : 2,25 rem, le dernier 2,75 rem, posés sur leur pastille', () => {
    const view = mount(7);
    const chests = within(list(view))
      .getAllByTestId('streak-chest')
      .map((c) => c.parentElement!.getAttribute('style'));
    expect(chests).toEqual([expect.stringContaining('width: 2.25rem'), expect.stringContaining('width: 2.75rem')]);
  });

  it('espace titre → barre réduit : marge haute d’un quart de rem, rien ne monte au-dessus de la barre', () => {
    const view = mount(3);
    const root = list(view).parentElement!.parentElement!;
    expect(root.className).toContain('pt-1');
    expect(root.className).toContain('pr-[0.4375rem]');
  });

  it('une flamme en sprites couvre entièrement chaque pastille atteinte (sauf sous un coffre)', () => {
    const view = mount(3);
    const flames = within(list(view)).getAllByTestId('streak-flame');
    expect(flames).toHaveLength(3);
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
