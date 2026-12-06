import { Suspense } from 'react';
import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const loaded = new Set<string>();
let release: () => void = () => undefined;
const loadContent = vi.fn(
  (subjects: readonly string[]) =>
    new Promise<void>((resolve) => {
      release = () => {
        for (const s of subjects) loaded.add(s);
        resolve();
      };
    }),
);

vi.mock('@epicademie/content', () => ({
  isContentLoaded: (subject: string) => loaded.has(subject),
  loadContent: (subjects: readonly string[]) => loadContent(subjects),
}));

const { preloadContent, useContent } = await import('./content.ts');

function Screen({ subject }: { readonly subject: string }) {
  useContent(subject);
  return <p>écran prêt</p>;
}

describe('contenu des matières à la demande', () => {
  beforeEach(() => {
    loaded.clear();
    loadContent.mockClear();
    localStorage.clear();
  });

  it('un écran attend le contenu de sa matière (silhouette), puis s’affiche', async () => {
    await act(async () => {
      render(
        <Suspense fallback={<p>silhouette</p>}>
          <Screen subject="maths" />
        </Suspense>,
      );
    });
    expect(screen.getByText('silhouette')).toBeInTheDocument();
    expect(loadContent).toHaveBeenCalledTimes(1);
    expect(loadContent).toHaveBeenCalledWith(['maths']);
    await act(async () => release());
    expect(await screen.findByText('écran prêt')).toBeInTheDocument();
    expect(localStorage.getItem('epicademie.lastSubject')).toBe('maths');
  });

  it('contenu déjà là : aucun téléchargement ni attente', () => {
    loaded.add('histoire');
    render(
      <Suspense fallback={<p>silhouette</p>}>
        <Screen subject="histoire" />
      </Suspense>,
    );
    expect(screen.getByText('écran prêt')).toBeInTheDocument();
    expect(loadContent).not.toHaveBeenCalled();
  });

  it('matière inconnue (adresse saisie à la main) : rien n’est demandé', () => {
    render(
      <Suspense fallback={<p>silhouette</p>}>
        <Screen subject="inconnue" />
      </Suspense>,
    );
    expect(screen.getByText('écran prêt')).toBeInTheDocument();
    expect(loadContent).not.toHaveBeenCalled();
  });

  it('préchargement : une seule demande par ensemble de matières, sans attente', () => {
    preloadContent('anglais');
    preloadContent('anglais');
    preloadContent('sciences');
    expect(loadContent).toHaveBeenCalledTimes(2);
  });
});
