import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { generate, type Question } from '@epicademie/content';
import { renderApp } from '../../testing/renderApp.tsx';
import { passDelay } from '../../testing/passDelay.ts';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const PATH = '/partie/entrainement/m5-calcul/m5-tables';
/** Touche de validation : « OK » (grisée tant que rien n'est saisi). */
const ANSWER_KEY = 'OK';

/** Saisit un nombre au pavé et valide. */
async function answer(user: ReturnType<typeof renderApp>['user'], text: string) {
  for (const key of text) await user.click(screen.getByRole('button', { name: key === '-' ? 'Moins' : key }));
  await user.click(screen.getByRole('button', { name: 'OK' }));
}

/** Question de la dernière réponse envoyée au serveur (pour trouver la bonne réponse). */
function lastQuestion(server: ReturnType<typeof renderApp>['server']): Question {
  const sent = server.calls.filter((c) => c.path.endsWith('/answers')).at(-1)?.body as
    { skillId: string; level: 1 | 2 | 3; seed: number } | undefined;
  if (!sent) throw new Error('aucune réponse envoyée');
  return generate(sent.skillId, sent.level, sent.seed);
}
const rightAnswer = (q: Question) => (q.answer.kind === 'number' ? q.answer.value.n.toString() : '');

describe('partie d’entraînement', () => {
  it('pause : Recommencer relance la même série, sans bilan ni confirmation', async () => {
    const { user, server } = renderApp(PATH);
    await screen.findByRole('button', { name: ANSWER_KEY });
    const starts = () => server.calls.filter((c) => c.path.endsWith('/sessions') && c.method === 'POST').length;
    const before = starts();
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Pause' });
    const names = within(dialog)
      .getAllByRole('button')
      .map((b) => b.textContent);
    expect(names).toEqual(['Reprendre', 'Recommencer', 'Quitter la série']);
    await user.click(within(dialog).getByRole('button', { name: 'Recommencer' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    await screen.findByRole('button', { name: ANSWER_KEY });
    await waitFor(() => expect(starts()).toBe(before + 1));
    expect(server.calls.some((c) => c.path.endsWith('/finish'))).toBe(false);
  });

  it('quitter par la Pause : confirmation, puis retour au menu principal', async () => {
    const { user } = renderApp(PATH);
    await screen.findByRole('button', { name: ANSWER_KEY });
    expect(screen.queryByRole('button', { name: 'Quitter' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    await user.click(screen.getByRole('button', { name: 'Quitter la série' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Quitter la série ?' });
    await passDelay();
    await user.click(within(dialog).getByRole('button', { name: 'Quitter la série' }));
    expect(await screen.findByRole('group', { name: 'Mon joueur' })).toBeInTheDocument();
    // La partie quittée est marquée pour cet onglet : les tests suivants repartent à neuf.
    sessionStorage.clear();
  });

  it('erreur, indice, 2e essai réussi, puis série complète jusqu’au bilan', { timeout: 90_000 }, async () => {
    const { user, server } = renderApp(PATH);
    expect(await screen.findByRole('progressbar', { name: 'Progression de la série' })).toBeInTheDocument();
    await screen.findByRole('button', { name: ANSWER_KEY });

    // 1re erreur : indice de Questy, on réessaie la même question.
    await answer(user, '-1');
    expect(await screen.findByText(/Essaie encore !/)).toBeInTheDocument();
    await answer(user, rightAnswer(lastQuestion(server)));
    // Bonne réponse : pas de bouton, on passe tout seul à la suite.
    expect(await screen.findByText('Bien rattrapé !')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Suivant/ })).not.toBeInTheDocument();

    // Puis, à chaque question : une erreur (indice), et la bonne réponse au 2e essai.
    const finished = () => server.calls.some((c) => c.path.endsWith('/finish'));
    for (let i = 0; i < 30 && !finished(); i++) {
      const step = screen.queryByRole('button', { name: /^Suivant|^Continuer$|Oui, j’essaie/ });
      if (step) {
        await user.click(step);
        continue;
      }
      const ok = await screen.findByRole('button', { name: ANSWER_KEY }, { timeout: 4000 }).catch(() => null);
      if (!ok) continue;
      await answer(user, '-1');
      if (await screen.findByText(/Essaie encore !/).catch(() => null))
        await answer(user, rightAnswer(lastQuestion(server)));
      await waitFor(() => expect(screen.queryByRole('button', { name: ANSWER_KEY })).not.toBeInTheDocument());
    }
    expect(finished()).toBe(true);
    // Bilan : 1re réponse fausse à chaque question.
    expect(await screen.findByText(/On s’accroche/)).toBeInTheDocument();
  });

  const STOCK = { bouclier: 2, soin: 2, indice: 3 };
  const bubble = () => document.querySelector<HTMLElement>('[data-hint-bubble]');
  const sent = (server: ReturnType<typeof renderApp>['server']) =>
    server.calls
      .filter((c) => c.path.endsWith('/answers'))
      .map((c) => c.body as { attempt: number; response: unknown });
  const hintCalls = (server: ReturnType<typeof renderApp>['server']) =>
    server.calls.filter((c) => c.path.endsWith('/hints'));
  /** Question du dernier indice demandé au serveur (pour trouver la bonne réponse). */
  const hintedQuestion = (server: ReturnType<typeof renderApp>['server']): Question => {
    const sent = hintCalls(server).at(-1)?.body as { skillId: string; level: 1 | 2 | 3; seed: number } | undefined;
    if (!sent) throw new Error('aucun indice demandé');
    return generate(sent.skillId, sent.level, sent.seed);
  };
  const counter = () => screen.getByText(/Indices : \d+ restants?/);

  it('compteur « Indices : 3 restants » (aria-live) ; pas de « Le truc à retenir » avant la réponse', async () => {
    renderApp(PATH, { inventory: STOCK });
    await screen.findByRole('button', { name: ANSWER_KEY });
    expect(counter()).toHaveTextContent('Indices : 3 restants');
    expect(counter().closest('[aria-live="polite"]')).not.toBeNull();
    // « Explique-moi » retiré avant la réponse (il reste après).
    expect(screen.queryByRole('button', { name: 'Le truc à retenir' })).not.toBeInTheDocument();
    expect(document.querySelector('[aria-label="Objets équipés"]')).toBeNull();
  });

  it('indice demandé avant la réponse : bulle, quota décompté (3 → 2), 50 % d’XP, bouton grisé ensuite', async () => {
    const { user, server } = renderApp(PATH);
    await screen.findByRole('button', { name: ANSWER_KEY });
    await user.click(screen.getByRole('button', { name: 'Utiliser un indice, il t’en reste 3' }));
    expect(await screen.findByText('Indice :')).toBeInTheDocument();
    expect(hintCalls(server)).toHaveLength(1);
    await waitFor(() => expect(counter()).toHaveTextContent('Indices : 2 restants'));
    // Un seul indice par question : le bouton est grisé.
    expect(screen.getByRole('button', { name: 'Indice déjà pris pour cette question' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    await answer(user, rightAnswer(hintedQuestion(server)));
    // 50 % d'XP sur la question (5 au lieu de 10).
    expect(await screen.findByText(/\+5 XP/)).toBeInTheDocument();
  });

  it('4e indice refusé : bouton grisé avec le message positif, aucun appel de plus', async () => {
    const { user, server } = renderApp(PATH);
    await screen.findByRole('button', { name: ANSWER_KEY });
    for (let i = 0; i < 3; i++) {
      await user.click(screen.getByRole('button', { name: /Utiliser un indice, il t’en reste \d/ }));
      await screen.findByText('Indice :');
      await user.click(screen.getByRole('button', { name: 'Fermer' }));
      await answer(user, rightAnswer(hintedQuestion(server)));
      await screen.findByRole('button', { name: ANSWER_KEY });
    }
    expect(counter()).toHaveTextContent('Indices : 0 restants');
    expect(hintCalls(server)).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Tu as utilisé tes 3 indices, tu peux y arriver !' })).toBeDisabled();
  });

  it('« OK » sans réponse : actif, coup de pouce sans erreur annoncée, tentative ratée, pas de double envoi', async () => {
    const { user, server } = renderApp(PATH);
    const ok = await screen.findByRole('button', { name: ANSWER_KEY });
    expect(ok).toBeEnabled();
    await user.click(ok);
    expect(await screen.findByText('Pas de souci, voici un coup de pouce !')).toBeInTheDocument();
    expect(bubble()).not.toBeNull();
    expect(screen.queryByText(/Pas encore|faux|raté/i)).not.toBeInTheDocument();
    // Double toucher : le 2e essai n'est pas brûlé.
    await user.click(screen.getByRole('button', { name: ANSWER_KEY }));
    expect(sent(server)).toEqual([expect.objectContaining({ attempt: 1, response: { kind: 'unknown' } })]);
    // Puis la vraie réponse au 2e essai.
    await passDelay();
    await answer(user, rightAnswer(lastQuestion(server)));
    expect(await screen.findByText('Bien rattrapé !')).toBeInTheDocument();
    expect(sent(server).map((a) => a.attempt)).toEqual([1, 2]);
  });

  it('serveur injoignable au démarrage : message et retour à l’accueil', async () => {
    renderApp(PATH, {
      setup: (server) =>
        server.override('startSession', () => {
          throw new Error('panne');
        }),
    });
    expect(await screen.findByText(/Le serveur est-il joignable/)).toBeInTheDocument();
    expect(within(document.body).getByRole('button', { name: /Retour à l’accueil/ })).toBeInTheDocument();
  });

  it('ancienne adresse de l’Épreuve : retour au chemin du chapitre, aucune partie lancée', async () => {
    const { server } = renderApp('/partie/entrainement/m5-calcul/epreuve');
    expect(await screen.findByRole('list', { name: 'Chemin des notions' })).toBeInTheDocument();
    expect(screen.queryByText(/Épreuve du chapitre/)).not.toBeInTheDocument();
    expect(server.calls.some((c) => c.path === '/sessions')).toBe(false);
  });
});

describe('fin de séance : sans « à quoi ça sert »', () => {
  it('après une réussite : pas de phrase de sens (retirée, client 06/12)', { timeout: 90_000 }, async () => {
    const summary = (correct: number) => ({
      regular: { answered: 5, correct },
      variants: { answered: 0, correct: 0 },
      scoreOn20: 4 * correct,
      xpGained: 0,
      coinsGained: 0,
      perfect: false,
      levelBefore: 1,
      levelAfter: 1,
      chest: null,
      chests: [],
      skills: [
        {
          skillId: 'm6-rang',
          answered: 4,
          correct,
          stageBefore: 0,
          stageAfter: 1,
          bestBefore: 0,
          bestAfter: 0,
          due: null,
        },
      ],
    });
    const { user, server } = renderApp(PATH, {
      setup: (s) => s.override('finishSession', () => summary(3)),
    });
    await screen.findByRole('button', { name: ANSWER_KEY });
    const finished = () => server.calls.some((c) => c.path.endsWith('/finish'));
    for (let i = 0; i < 80 && !finished(); i++) {
      const step = screen.queryByRole('button', { name: /^Suivant|^Continuer$|Oui, j’essaie/ });
      if (step) {
        await user.click(step);
        continue;
      }
      const ok = await screen.findByRole('button', { name: ANSWER_KEY }, { timeout: 4000 }).catch(() => null);
      if (!ok) continue;
      await answer(user, '-1');
      if (await screen.findByText(/Essaie encore !/).catch(() => null)) await answer(user, '-1');
      await waitFor(() => expect(screen.queryByRole('button', { name: ANSWER_KEY })).not.toBeInTheDocument());
    }
    // Notion réussie : le récap s'ouvre à la demande, sans phrase de sens.
    await user.click(await screen.findByRole('button', { name: 'Voir mon récap' }));
    expect(screen.queryByText(/Avec un boulier ou un abaque/)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/^(À quoi ça sert|Le sais-tu \?|Qui s’en sert|Un peu d’histoire)$/),
    ).not.toBeInTheDocument();
  });
});
