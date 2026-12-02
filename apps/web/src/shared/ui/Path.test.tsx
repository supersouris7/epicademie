import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { PathList, PathStep } from './Path.tsx';

describe('Path', () => {
  it('tuiles sans traits de liaison ; les récompenses du bout prennent toute la largeur', () => {
    render(
      <MemoryRouter>
        <PathList label="Menu">
          <PathStep done>A</PathStep>
          <PathStep>B</PathStep>
          <PathStep reward>Coffre</PathStep>
          <PathStep last>Titre</PathStep>
        </PathList>
      </MemoryRouter>,
    );
    expect(screen.queryAllByTestId('path-link')).toHaveLength(0);
    const items = screen.getAllByRole('listitem');
    expect(items.map((i) => i.classList.contains('col-span-full'))).toEqual([false, false, true, true]);
  });
});
