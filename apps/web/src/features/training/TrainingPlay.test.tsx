import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { generate, type Question } from '@epicademie/content';
import { interfaceText } from '../../testing/interfaceText.ts';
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
  const USE = (n: number) => `Utiliser un Indice, il t’en reste ${n}`;
  const bubble = () => document.querySelector<HTMLElement>('[data-hint-bubble]');

  it('Indice du sac : un toucher, bulle hors de l’énoncé, aucun coût ; rouvrir est gratuit', async () => {
    const { user, server } = renderApp(PATH, { inventory: STOCK });
    const hints = () => server.calls.filter((c) => c.path.endsWith('/hints'));
    const noCost = () => expect(interfaceText()).not.toMatch(/XP|moitié|coût|restant/i);
    await screen.findByRole('button', { name: USE(3) });
    noCost();
    // Bouclier et Soin n'ont pas de sens sans combat.
    expect(screen.queryByRole('button', { name: /Bouclier|Soin/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: USE(3) }));
    expect(await screen.findByText('Indice :')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 }).closest('section')).not.toContainElement(bubble());
    noCost();
    expect(hints()).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(bubble()).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Revoir l’indice' }));
    expect(bubble()).not.toBeNull();
    await user.keyboard('{Escape}');
    expect(bubble()).toBeNull();
    // L'Indice est un équipement du HUD ; le bouton OK ne donne plus d'indice.
    expect(screen.queryByRole('button', { name: /Je ne sais pas/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'OK' })).toBeDisabled();
    await user.keyboard('?');
    expect(bubble()).toBeNull();
    const equipment = document.querySelector<HTMLElement>('[data-hud] [aria-label="Objets équipés"]')!;
    await user.click(within(equipment).getByRole('button', { name: 'Revoir l’indice' }));
    expect(bubble()).not.toBeNull();
    expect(hints()).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Utiliser un autre Indice, il t’en reste 2' }));
    expect(await screen.findByText('Indice renforcé :')).toBeInTheDocument();
    expect(hints().map((c) => (c.body as { rank: number }).rank)).toEqual([1, 2]);
    expect(server.overview.inventory).toEqual({ ...STOCK, indice: 1 });
    expect(screen.queryByRole('button', { name: /autre Indice/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Explique-moi' })).not.toBeInTheDocument();
    expect(server.calls.some((c) => c.path.endsWith('/answers'))).toBe(false);
  });

  it('sac vide : aucun indice, Questy dit où en gagner', async () => {
    const { user, server } = renderApp(PATH);
    await user.click(await screen.findByRole('button', { name: 'Indice : tu n’en as plus' }));
    expect(screen.getByText(/Ton sac est vide/)).toBeInTheDocument();
    expect(screen.queryByText('Indice :')).not.toBeInTheDocument();
    expect(server.calls.some((c) => c.path.endsWith('/hints'))).toBe(false);
  });

  it('Épreuve du chapitre : aucune aide, pas de correction entre les questions', async () => {
    const { user, server } = renderApp('/partie/entrainement/m5-calcul/epreuve');
    await screen.findByRole('button', { name: 'OK' });
    expect(screen.getByText(/Pas d’aide pendant l’épreuve/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Indice/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Je ne sais pas/ })).not.toBeInTheDocument();
    // Répond (quel que soit le type de question tiré au pavé) : on passe à la suite sans correction.
    await user.keyboard('-1{Enter}');
    await waitFor(() => expect(server.calls.filter((c) => c.path.endsWith('/answers'))).toHaveLength(1));
    expect(screen.queryByText(/Essaie encore/)).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Explication de Questy' })).not.toBeInTheDocument();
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

  it('révisions du jour : proposées sur la page de la matière, série sur les notions dues', async () => {
    const recent = Array.from({ length: 10 }, () => true);
    const { user, server } = renderApp('/jouer/entrainement/maths', {
      skills: [
        // Due depuis une semaine : à réviser.
        {
          skillId: 'm5-tables',
          stage: 2,
          due: '2026-01-01',
          attempts: 10,
          correct: 10,
          recent,
          maintained: 0,
          best: 5,
          lastPracticed: '2025-12-25',
        },
      ],
    });
    await user.click(await screen.findByRole('button', { name: /Révisions du jour/ }));
    await screen.findByRole('progressbar', { name: 'Progression de la série' });
    const started = server.calls.find((c) => c.path === '/sessions');
    expect(started?.body).toMatchObject({ chapterId: 'revisions', subject: 'maths', skillId: 'm5-tables' });
  });

  it('pas de révision due : pas de bouton, et l’adresse directe ramène à la matière', async () => {
    renderApp('/partie/entrainement/revisions/maths', { skills: [] });
    expect(await screen.findByRole('heading', { name: /Entraînement · Maths/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Révisions du jour/ })).not.toBeInTheDocument();
  });

  it('Épreuve du chapitre : bouton expliqué, série de 10 questions, démarrée comme épreuve', async () => {
    const { user, server } = renderApp('/jouer/entrainement/maths/m5-calcul');
    const exam = await screen.findByRole('button', { name: /Épreuve du chapitre/ });
    expect(exam).toHaveTextContent('Réussis 80 % pour valider le chapitre et gagner son coffre');
    expect(screen.queryByText(/Tout le chapitre/)).not.toBeInTheDocument();
    await user.click(exam);
    await screen.findByRole('progressbar', { name: 'Progression de la série' });
    const started = server.calls.find((c) => c.path === '/sessions');
    expect(started?.body).toMatchObject({ chapterId: 'm5-calcul', skillId: null, epreuve: true });
  });

  it('Épreuve pas encore réussie : pas de coffre, conseil sur la notion à renforcer', { timeout: 90_000 }, async () => {
    const { user, server } = renderApp('/partie/entrainement/m5-calcul/epreuve', {
      epreuve: { passed: false, weakestSkillId: 'm5-tables' },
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
      // Pas de correction : la question suivante (nouveau pavé) arrive toute seule.
      await waitFor(() => expect(ok).not.toBeInTheDocument());
    }
    expect(finished()).toBe(true);
    // Étape valorisée avant le seuil, avec ce qu'il reste à faire.
    expect(await screen.findByText('Premier pas fait !')).toBeInTheDocument();
    expect(screen.getByText(/son coffre est à toi\. Encore \d+ bonnes réponses et tu y es/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Suite' }));
    expect(await screen.findByText(/c’est ta notion à renforcer/)).toBeInTheDocument();
    // La correction pas à pas vient après l'épreuve.
    expect(screen.getAllByRole('list', { name: 'Correction pas à pas' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /S’entraîner sur cette notion/ })).toBeInTheDocument();
  });
});

describe('fin de séance : sens et « Je me sens capable ? »', () => {
  it(
    'après une réussite : une phrase de sens ; puis 3 smileys, envoyés avec la séance',
    { timeout: 90_000 },
    async () => {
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
        skills: ['m6-rang', 'm6-arrondir'].map((skillId, i) => ({
          skillId,
          answered: 4,
          correct: i === 0 ? correct : 0,
          stageBefore: 0,
          stageAfter: 1,
          bestBefore: 0,
          bestAfter: 0,
          due: null,
        })),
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
      // Une seule notion réussie : une seule phrase.
      expect(await screen.findByText(/Avec un boulier ou un abaque/)).toBeInTheDocument();
      expect(screen.getAllByText(/^(À quoi ça sert|Le sais-tu \?|Qui s’en sert|Un peu d’histoire)$/)).toHaveLength(1);
      await user.click(screen.getByRole('button', { name: 'Suite' }));
      const question = await screen.findByRole('group', { name: 'Je me sens capable ?' });
      const smileys = within(question).getAllByRole('button');
      expect(smileys.map((b) => b.textContent)).toEqual(['😕Pas encore', '🙂Un peu', '😄Oui']);
      expect(question).toHaveTextContent('Tes parents verront tes réponses.');
      await user.click(within(question).getByRole('button', { name: 'Oui' }));
      expect(await within(question).findByText('Merci, c’est noté !')).toBeInTheDocument();
      expect(within(question).getByRole('button', { name: 'Oui' })).toHaveAttribute('aria-pressed', 'true');
      expect(server.feelings).toEqual([3]);
    },
  );
});
