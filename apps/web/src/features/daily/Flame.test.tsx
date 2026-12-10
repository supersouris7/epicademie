import { render } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { describe, expect, it } from 'vitest';
import { Flame } from './Flame.tsx';
import { flameScale } from './flameLook.ts';

const view = (reduced: boolean) =>
  render(
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <Flame size={64} />
    </MotionConfig>,
  );

describe('flamme en sprites', () => {
  it('la bande de 8 images dans un cadre carré, qui couvre tout le côté passé', () => {
    const { container, getByTestId } = view(false);
    const frame = getByTestId('flame');
    expect(frame).toHaveStyle({ width: '64px', height: '64px' });
    const img = container.querySelector('img')!;
    // L'image fait 8 fois le cadre : seule la première image est visible (cadre à overflow hidden).
    expect(img.src).toMatch(/flame\/strip\.webp/);
    expect(img.className).toContain('w-[800%]');
    expect(frame.className).toContain('overflow-hidden');
    expect(getByTestId('flame')).toHaveAttribute('data-still', 'false');
  });

  it('défile en boucle à 8 images/s ; figée sur la première image avec les animations réduites', () => {
    const animated = view(false);
    const img = animated.container.querySelector('img')!;
    expect(img.className).toContain('flame-sprites');
    animated.unmount();
    const still = view(true);
    const frozen = still.container.querySelector('img')!;
    expect(frozen.className).not.toContain('flame-sprites');
    expect(still.getByTestId('flame')).toHaveAttribute('data-still', 'true');
  });

  it('l’ouverture : plus grande avec les jours joués', () => {
    expect(flameScale(7)).toBe(1);
    expect(flameScale(1)).toBeLessThan(flameScale(4));
  });
});
