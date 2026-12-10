import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MatchCorrection } from './MatchLines.tsx';
import { correctionLines } from './matchPairs.ts';

const spec = {
  kind: 'match',
  left: ['France', 'Italie', 'Espagne'],
  right: ['Rome', 'Madrid', 'Paris'],
  pairs: [2, 0, 1],
} as const;

describe('correction : traits de liaison', () => {
  it('vert et ✓ pour une paire juste, rouge et ✗ pour une faute, bonne liaison en pointillés', () => {
    render(<MatchCorrection spec={spec} given={[2, 1, 0]} />);
    const lines = Array.from(document.querySelectorAll<SVGGElement>('[data-line]'));
    expect(lines.filter((g) => g.dataset.line === 'ok')).toHaveLength(1);
    expect(lines.filter((g) => g.dataset.line === 'ko')).toHaveLength(2);
    // Un signe par liaison donnée, lisible sans la couleur.
    expect(Array.from(document.querySelectorAll('[data-sign]')).map((g) => g.textContent)).toEqual(['✓', '✗', '✗']);
    // Les deux bonnes liaisons manquées sont rappelées en pointillés.
    expect(document.querySelectorAll('[stroke-dasharray]')).toHaveLength(2);
    expect(screen.getByText('France relié à Paris : juste')).toBeInTheDocument();
    expect(screen.getByText('Italie relié à Madrid : faux')).toBeInTheDocument();
  });

  it('tout juste : que des traits verts, aucun pointillé', () => {
    expect(correctionLines(spec.pairs, [2, 0, 1]).every((l) => l.ok && !l.dashed)).toBe(true);
    render(<MatchCorrection spec={spec} given={[2, 0, 1]} />);
    expect(document.querySelectorAll('[data-line="ko"]')).toHaveLength(0);
    expect(document.querySelectorAll('[stroke-dasharray]')).toHaveLength(0);
  });
});
