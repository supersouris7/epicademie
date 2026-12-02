import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { PathList, PathStep } from './Path.tsx';

describe('Path', () => {
  it('trace un trait entre les étapes, rempli après une étape atteinte, et aucun après la dernière', () => {
    render(
      <MemoryRouter>
        <PathList label="Chemin">
          <PathStep done>A</PathStep>
          <PathStep>B</PathStep>
          <PathStep last>C</PathStep>
        </PathList>
      </MemoryRouter>,
    );
    const links = screen.getAllByTestId('path-link');
    expect(links).toHaveLength(2);
    expect(links.map((l) => l.getAttribute('data-done'))).toEqual(['true', 'false']);
  });
});
