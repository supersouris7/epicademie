import { render } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { describe, expect, it } from 'vitest';
import { Flame } from './Flame.tsx';
import { flameScale } from './flameLook.ts';

const view = (reduced: boolean, days = 0) =>
  render(
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <Flame size={64} days={days} />
    </MotionConfig>,
  );

describe('flamme en couches', () => {
  it('les quatre couches superposées dans un cadre carré de la taille passée', () => {
    const { container, getByTestId } = view(false, 3);
    const frame = getByTestId('flame');
    expect(frame).toHaveStyle({ width: '64px', height: '64px' });
    expect(frame).toHaveAttribute('data-days', '3');
    const names = [...container.querySelectorAll('img')].map((i) => /flame\/([\w-]+)\.webp/.exec(i.src)?.[1]);
    expect(names).toEqual(['couche-rouge', 'couche-jaune', 'couche-volute', 'couche-etincelles']);
  });

  it('animations réduites : l’image complète, figée', () => {
    const { container, getByTestId } = view(true, 3);
    expect(container.querySelectorAll('img')).toHaveLength(1);
    expect(container.querySelector('img')!.src).toMatch(/flame\/complete\.webp/);
    expect(getByTestId('flame')).toHaveAttribute('data-still', 'true');
  });

  it('plus grande avec les jours joués', () => {
    expect(flameScale(7)).toBe(1);
    expect(flameScale(1)).toBeLessThan(flameScale(4));
  });
});
