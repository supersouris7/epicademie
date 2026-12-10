import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { SessionSummary } from '@epicademie/shared';
import { Results } from './TrainingResults.tsx';
import { cupsIn } from '../../testing/cups.ts';
import { medalsIn } from '../../testing/medals.ts';

const summary = (bestBefore: number, bestAfter: number): SessionSummary => ({
  regular: { answered: 5, correct: 5 },
  variants: { answered: 0, correct: 0 },
  scoreOn20: 20,
  xpGained: 30,
  coinsGained: 0,
  perfect: true,
  levelBefore: 1,
  levelAfter: 1,
  skills: [
    {
      skillId: 'm5-tables',
      answered: 5,
      correct: 5,
      stageBefore: 3,
      stageAfter: 3,
      bestBefore,
      bestAfter,
      due: null,
    },
  ],
  chest: null,
  chests: [],
});

/** Libellés retirés de l'Entraînement. */
const BANNED = /à gagner|médaille visée|prochaine médaille|nouvelle médaille t’offre|médaille suivante/i;

const NEXT = '/jouer/entrainement/maths/m5-calcul/suivante';
const training = (s: SessionSummary, onExit: (to: string) => void = () => undefined, next: string | null = NEXT) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { enabled: false } } })}>
      <MemoryRouter>
        <Results
          profileId="p1"
          summary={s}
          missed={[]}
          gender={null}
          chapterId="m5-calcul"
          path={{ found: { alone: 3, total: 4 }, next }}
          onExit={onExit}
          onReplay={() => undefined}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe('fin de partie : coffres seulement quand un palier est atteint', () => {
  it.each([6, 5, 4, 0])('meilleure série %i sans palier : ni coffre ni annonce', (best) => {
    training(summary(best, best));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(BANNED);
    expect(screen.queryByText('pièces')).not.toBeInTheDocument();
  });

  it('paliers franchis d’un coup : les coffres s’ouvrent à la suite, puis la médaille du chapitre est annoncée', async () => {
    const user = userEvent.setup();
    const chest = (rarity: 'commun' | 'rare', coins: number) =>
      ({ rarity, from: 'Calcul mental', items: {}, coins, diamonds: 0, hero: null }) as const;
    training({
      ...summary(0, 4),
      chests: [chest('commun', 25), chest('rare', 30)],
      rewards: ['bronze', 'argent'].map((tier) => ({
        kind: 'chapitre' as const,
        target: 'm5-calcul',
        tier: tier as 'bronze' | 'argent',
      })),
    });
    // Aucun bouton à toucher : le premier coffre arrive tout seul, avant le bilan.
    expect(screen.queryByRole('button', { name: /coffres? à ouvrir/ })).not.toBeInTheDocument();
    for (const [i, name] of ['Coffre de bronze', 'Coffre d’argent'].entries()) {
      expect(screen.getAllByRole('dialog')).toHaveLength(1);
      const closed = screen.getByRole('dialog', { name: `Un ${name.toLowerCase()} !` });
      expect(closed).toHaveTextContent('Calcul mental');
      // Un seul coffre à la fois, et ce qu'il reste à ouvrir sous le coffre.
      expect(screen.getByTestId('chest-left')).toHaveTextContent(`${2 - i} coffre${i === 0 ? 's' : ''} à ouvrir`);
      await user.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
      expect(await screen.findByRole('dialog', { name })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Continuer' }));
    }
    // Bilan ensuite : le contenu gagné reste lisible dans une pastille non cliquable.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('2 coffres')).toBeInTheDocument();
    expect(screen.getByText(/\+55 pièces/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mes récompenses' }));
    const news = screen.getByRole('list', { name: 'Médailles et titres gagnés' });
    expect(news).toHaveTextContent('Médaille d’argent : Calcul mental');
    expect(news).not.toHaveTextContent('Médaille de bronze');
    expect(medalsIn(news)).toEqual(['argent']);
    expect(cupsIn(document.body)).toEqual([]);
  });
});

describe('bilan d’une notion : un seul écran', () => {
  const NEGATIVE = /raté|perdu|échec|dommage|insuffisant|nul|mauvais|pas (gagné|de coffre)|aucun/i;

  it('la médaille nouvelle en grand, 2 actions, « Trouvé seul » dans le récap', async () => {
    const user = userEvent.setup();
    const onExit = vi.fn();
    training(summary(4, 5), onExit);
    expect(screen.getByRole('heading', { name: 'Nouvelle médaille : Or !' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Médaille Or' })).toBeInTheDocument();
    expect(screen.queryByText(/Note :/)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(NEGATIVE);
    expect(document.body.textContent).not.toMatch(BANNED);
    // Un chiffre fort, et au plus 2 actions (le récap s'ouvre à la demande).
    expect(screen.getByTestId('end-value')).toHaveTextContent('5/5');
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Voir mon récap',
      'Notion suivante',
      'Rejouer',
    ]);
    await user.click(screen.getByRole('button', { name: 'Voir mon récap' }));
    expect(screen.getByText('Trouvé seul : 3/4')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(document.body.textContent).not.toMatch(NEGATIVE);
    await user.click(screen.getByRole('button', { name: 'Notion suivante' }));
    expect(onExit).toHaveBeenCalledWith(NEXT);
  });

  it('dernière notion du chemin : on revient au chapitre', async () => {
    const user = userEvent.setup();
    const onExit = vi.fn();
    training(summary(4, 5), onExit, null);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Voir mon récap',
      'Mon chemin',
      'Rejouer',
    ]);
    await user.click(screen.getByRole('button', { name: 'Mon chemin' }));
    expect(onExit).toHaveBeenCalledWith('/jouer/entrainement/maths/m5-calcul');
  });

  it('médaille déjà acquise : cap positif vers la suivante, aucun message négatif ni manquant', () => {
    // best 5 = Or, déjà acquis avant la série : pas de « Nouvelle médaille », mais la suite est dite.
    training(summary(5, 5));
    expect(screen.queryByRole('heading', { name: /Nouvelle médaille/ })).not.toBeInTheDocument();
    expect(screen.getByText(/Diamant t’attend : tout seul, du premier coup !/)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(NEGATIVE);
    expect(document.body.textContent).not.toMatch(BANNED);
  });

  it('série sans médaille : message encourageant, aucun message négatif', () => {
    training({ ...summary(0, 0), regular: { answered: 4, correct: 0 }, scoreOn20: 0, perfect: false, skills: [] });
    expect(screen.getByText('On s’accroche, ça va venir !')).toBeInTheDocument();
    // Série ratée : « Rejouer » devient l'action principale, la suite du chemin passe en second.
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Voir mon récap',
      'Rejouer',
      'Notion suivante',
    ]);
    expect(screen.queryByRole('heading', { name: /Nouvelle médaille/ })).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(NEGATIVE);
  });
});
