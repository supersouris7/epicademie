import { render, screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { campusState, initialData, type CampusData } from '@epicademie/content';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';
import { House } from './House.tsx';
import { lookAt } from './look.ts';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const open = { available: true } as const;
const base = initialData();
const withBuilding = (id: 'nature' | 'energie', patch: Partial<CampusData['buildings']['nature']>): CampusData => ({
  ...base,
  buildings: { ...base.buildings, [id]: { ...base.buildings[id], ...patch } },
});
/** Étape 1 de la Serre construite (3 étoiles) : prête à choisir une voie. */
const choosing = withBuilding('nature', { level: 1, stars: [3, 0, 0] });
/** Arbre terminé (voie Plantes, 230 pièces payées, 9 étoiles) avec sa variante en collection. */
const finished: CampusData = {
  ...withBuilding('nature', { level: 3, lane: 'a', stars: [3, 3, 3], lanePaid: 230 }),
  collection: { 'nature-a': 9 },
};

const page = (name: RegExp) => screen.getByRole('article', { name });
const node = (name: RegExp) =>
  within(screen.getByRole('region', { name: /bâtiments du campus/ })).getByRole('button', { name });
const dock = () =>
  screen.getByRole('button', { name: /Débloquer|Choisir ma voie|Continuer|Rejouer|Voie fermée|D’abord|Jouer/ });

/** Répond au chantier : essaie les réponses une à une (une erreur est expliquée et gratuite) jusqu'à la bonne. */
async function playSite(user: UserEvent) {
  const answers = () => [...document.querySelectorAll<HTMLButtonElement>('.cp-ans')];
  for (let question = 0; question < 3; question++) {
    await waitFor(() => expect(answers()).toHaveLength(3));
    for (const label of answers().map((a) => a.textContent)) {
      const button = answers().find((a) => a.textContent === label);
      if (button) await user.click(button);
      if (screen.queryByText(/^✓/)) break;
      expect(screen.getByText(/Pas tout à fait/)).toBeInTheDocument();
    }
    await waitFor(() => expect(screen.queryByText(/^✓/)).not.toBeInTheDocument(), { timeout: 4000 });
  }
}

describe('accueil : bande Campus', () => {
  it('absente avant la première partie terminée', async () => {
    renderApp('/hub', { campus: { available: false, coins: 500 } });
    await screen.findByRole('list', { name: 'Jouer' });
    expect(screen.queryByRole('region', { name: 'Campus' })).not.toBeInTheDocument();
  });

  it('présente ensuite et mène au campus', async () => {
    const { user, address } = renderApp('/hub', { campus: { ...open, coins: 100 } });
    const band = await screen.findByRole('region', { name: 'Campus' });
    await user.click(within(band).getByRole('button', { name: /Campus/ }));
    expect(address()).toBe('/campus');
  });

  it('pastille d’information seulement quand une étape peut être débloquée', async () => {
    renderApp('/hub', { campus: { ...open, coins: 0, data: choosing } });
    const band = await screen.findByRole('region', { name: 'Campus' });
    expect(within(band).queryByText('Nouveau projet')).not.toBeInTheDocument();
  });
});

describe('Campus : rendus d’un bâtiment', () => {
  const b = campusState(initialData(), 0, true).buildings.find((x) => x.id === 'energie');
  if (!b) throw new Error('Énergie absente');
  const renders = {
    terrain: lookAt(b, 0, null),
    etape1: lookAt(b, 1, null),
    a2: lookAt(b, 2, 'a'),
    a3: lookAt(b, 3, 'a'),
    b2: lookAt(b, 2, 'b'),
    b3: lookAt(b, 3, 'b'),
  };

  it('terrain, étape 1, A2, A3, B2, B3 et chantier : couleur, toit ou icône distincts', () => {
    const shots = [
      ...Object.values(renders).map((look) => render(<House look={look} />).container.firstElementChild),
      render(<House look={renders.a2} scaffold />).container.firstElementChild,
    ];
    const signature = shots.map((el) =>
      [
        el?.getAttribute('data-render'),
        el?.getAttribute('data-roof'),
        el?.getAttribute('data-color'),
        el?.textContent,
      ].join('|'),
    );
    expect(new Set(signature).size).toBe(7);
    expect(shots[6]?.querySelector('.cp-scaf')).not.toBeNull();
    // Les deux voies finales ne diffèrent pas que par un détail : toit, couleur et enseigne changent.
    expect(renders.a3.roof).not.toBe(renders.b3.roof);
    expect(renders.a3.color).not.toBe(renders.b3.color);
    expect(renders.a3.icon).not.toBe(renders.b3.icon);
    expect(renders.a2.icon).not.toBe(renders.b2.icon);
  });
});

describe('Campus : un bâtiment par page', () => {
  it('bâtiment, arbre de haut en bas, boutons de 44 px au libellé complet, un seul bouton principal', async () => {
    renderApp('/campus', { campus: { ...open, coins: 200, data: choosing } });
    await screen.findByRole('region', { name: /bâtiments du campus/ });
    expect(screen.getAllByRole('article')).toHaveLength(5);
    expect(page(/Serre, Nature, bâtiment 1 sur 5, niveau 1 sur 3/)).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '3 étoiles sur 45' })).toBeInTheDocument();
    expect(node(/Potager, étape 1 sur 3 de Serre, construite, 3 étoiles sur 3/)).toBeInTheDocument();
    expect(node(/Serre vitrée, étape 2 sur 3 de Serre, voie Plantes, à choisir, 80 pièces/)).toBeInTheDocument();
    expect(node(/Biodôme, étape 3 sur 3 de Serre, voie Plantes, verrouillée, 150 pièces/)).toBeInTheDocument();
    // « OU » entre les deux voies, jamais la couleur seule : les états sont écrits.
    expect(within(page(/Serre/)).getByText('OU')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Débloquer|Choisir ma voie|Jouer|D’abord/ })).toHaveLength(1);
  });

  it('flèches, pastilles et touches ← → changent de bâtiment ; le bouton du bas suit', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 200, data: choosing } });
    await screen.findByRole('region', { name: /bâtiments du campus/ });
    expect(dock()).toHaveTextContent('Choisir ma voie');
    await user.click(screen.getByRole('button', { name: 'Bâtiment suivant' }));
    expect(screen.getByRole('button', { name: /Énergie \(Centrale\), bâtiment 2 sur 5/ })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(dock()).toHaveTextContent(/D’abord « Atelier de l’énergie »|Débloquer/);
    await user.keyboard('{ArrowRight}');
    expect(
      screen.getByRole('button', { name: /Labo, bâtiment 3 sur 5|Robots \(Labo\), bâtiment 3 sur 5/ }),
    ).toHaveAttribute('aria-current', 'true');
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByRole('button', { name: /Nature \(Serre\), bâtiment 1 sur 5/ })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await user.click(screen.getByRole('button', { name: /Langues \(Maison du monde\), bâtiment 5 sur 5/ }));
    expect(dock()).toHaveTextContent('Débloquer');
    await user.click(screen.getByRole('button', { name: 'Bâtiment suivant' }));
    expect(screen.getByRole('button', { name: /Nature \(Serre\), bâtiment 1 sur 5/ })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });
});

describe('Campus : choisir sa voie', () => {
  it('carte « Si tu choisis… » puis confirmation ; « Non, je regarde encore » ne change rien', async () => {
    const { user, server } = renderApp('/campus', { campus: { ...open, coins: 200, data: choosing } });
    await screen.findByRole('region', { name: /bâtiments du campus/ });
    await user.click(node(/Serre vitrée/));
    const sheet = await screen.findByRole('dialog', { name: /Serre : choisis ta voie/ });
    expect(within(sheet).getByText(/Si tu choisis/)).toBeInTheDocument();
    expect(within(sheet).getByText(/Tu construis :/)).toBeInTheDocument();
    expect(within(sheet).getByText(/Tu apprends :/)).toBeInTheDocument();
    expect(within(sheet).getByText(/Tu gagnes :/)).toBeInTheDocument();
    expect(within(sheet).getByText(/Choix pour de bon/)).toBeInTheDocument();
    await user.click(within(sheet).getByRole('tab', { name: /Animaux/ }));
    expect(within(sheet).getByText(/Ami des abeilles/)).toBeInTheDocument();
    await user.click(within(sheet).getByRole('button', { name: /Je choisis Animaux/ }));
    const confirm = await screen.findByRole('dialog', { name: /C’est ton choix/ });
    await user.click(within(confirm).getByRole('button', { name: 'Non, je regarde encore' }));
    expect(await screen.findByRole('dialog', { name: /choisis ta voie/ })).toBeInTheDocument();
    expect(server.calls.filter((c) => c.path.endsWith('/campus/unlock'))).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: /Je choisis Animaux/ }));
    await user.click(await screen.findByRole('button', { name: 'Oui, je choisis Animaux' }));
    expect(await screen.findByRole('dialog', { name: /Chantier : Hôtel à insectes/ })).toBeInTheDocument();
    expect(server.calls.filter((c) => c.path.endsWith('/campus/unlock'))).toHaveLength(1);
  });

  it('solde insuffisant : le bouton du choix indique ce qui manque', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 50, data: choosing } });
    await screen.findByRole('region', { name: /bâtiments du campus/ });
    await user.click(node(/Hôtel à insectes/));
    expect(await screen.findByText('Il te manque 30 pièces')).toBeInTheDocument();
  });
});

describe('Campus : chantier', () => {
  it('trois briques, une erreur expliquée sans coût, étoiles, puis le bâtiment est construit', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 0 } });
    await screen.findByRole('region', { name: /bâtiments du campus/ });
    expect(dock()).toHaveTextContent('Débloquer · offert');
    await user.click(dock());
    const site = await screen.findByRole('dialog', { name: /Chantier : Potager/ });
    expect(within(site).getByText(/Chaque bonne réponse pose une brique \(0\/3\)/)).toBeInTheDocument();
    expect(
      within(site)
        .getAllByRole('button')
        .filter((x) => x.classList.contains('cp-ans')),
    ).toHaveLength(3);
    await playSite(user);
    await user.click(await screen.findByRole('button', { name: 'Voir mon campus' }, { timeout: 4000 }));
    expect(await screen.findByRole('status', { name: /étoiles sur 45/ })).toBeInTheDocument();
    await waitFor(() => expect(node(/Potager, étape 1 sur 3 de Serre, construite/)).toBeInTheDocument());
  }, 20000);

  it('quitter le chantier le laisse ouvert : « Continuer le chantier », sans repayer', async () => {
    const { user, server } = renderApp('/campus', { campus: { ...open, coins: 0 } });
    await screen.findByRole('region', { name: /bâtiments du campus/ });
    await user.click(dock());
    await user.click(await screen.findByRole('button', { name: /Quitter le chantier/ }));
    await user.click(await screen.findByRole('button', { name: /Continuer le chantier/ }));
    expect(await screen.findByRole('dialog', { name: /Chantier : Potager/ })).toBeInTheDocument();
    expect(server.calls.filter((c) => c.path.endsWith('/campus/unlock'))).toHaveLength(1);
  });
});

describe('Campus : recommencer l’arbre et collection', () => {
  it('confirmation en quatre lignes, moitié des pièces rendue, retour à l’étape 1, badge gardé', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 100, data: finished } });
    await screen.findByRole('region', { name: /bâtiments du campus/ });
    expect(node(/Biodôme, étape 3 sur 3 de Serre, voie Plantes, construite, 3 étoiles sur 3/)).toBeInTheDocument();
    expect(node(/Hôtel à insectes, étape 2 sur 3 de Serre, voie Animaux, voie fermée/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Recommencer l’arbre de Serre' }));
    const sheet = await screen.findByRole('dialog', { name: /Recommencer l’arbre/ });
    expect(within(sheet).getByText(/Tu reviens à l’étape 1/)).toBeInTheDocument();
    expect(within(sheet).getByText('115 pièces')).toBeInTheDocument();
    expect(within(sheet).getByText(/ton badge « Main verte »/)).toBeInTheDocument();
    await user.click(within(sheet).getByRole('button', { name: 'Oui, recommencer' }));
    expect(await screen.findByText(/Arbre recommencé : \+115 pièces/)).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '215 pièces' })).toBeInTheDocument();
    expect(node(/Serre vitrée, étape 2 sur 3 de Serre, voie Plantes, à choisir/)).toBeInTheDocument();
    expect(page(/Serre/)).toHaveAttribute('aria-label', expect.stringContaining('niveau 1 sur 3'));
    expect(screen.getByRole('button', { name: /Collection : 1 variantes construites sur 10/ })).toBeInTheDocument();
  });

  it('« Non, je garde ma voie » ne change rien', async () => {
    const { user, server } = renderApp('/campus', { campus: { ...open, coins: 100, data: finished } });
    await screen.findByRole('region', { name: /bâtiments du campus/ });
    await user.click(screen.getByRole('button', { name: 'Recommencer l’arbre de Serre' }));
    await user.click(await screen.findByRole('button', { name: 'Non, je garde ma voie' }));
    expect(server.calls.filter((c) => c.path.endsWith('/campus/reset'))).toHaveLength(0);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('collection : 10 variantes, « À découvrir » pour les autres', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 100, data: finished } });
    await screen.findByRole('region', { name: /bâtiments du campus/ });
    await user.click(screen.getByRole('button', { name: /Collection : 1 variantes/ }));
    const sheet = await screen.findByRole('dialog', { name: /Ma collection · 1\/10/ });
    expect(within(sheet).getByText('Biodôme')).toBeInTheDocument();
    expect(within(sheet).getByText(/Main verte/)).toBeInTheDocument();
    expect(within(sheet).getAllByText('À découvrir')).toHaveLength(9);
  });
});

describe('Mes progrès : badges du Campus', () => {
  it('une rangée « Mes badges » dans le bloc du titre, seulement pour les badges gagnés', async () => {
    renderApp('/progres', { campus: { ...open, coins: 0, data: finished } });
    const title = await screen.findByRole('region', { name: 'Mon titre' });
    const badges = await within(title).findByRole('region', { name: 'Mes badges' });
    expect(within(badges).getAllByRole('listitem')).toHaveLength(1);
    expect(badges).toHaveTextContent('Main verte');
  });

  it('rien tant qu’aucun badge n’est gagné', async () => {
    renderApp('/progres', { campus: { ...open, coins: 0, data: choosing } });
    await screen.findByRole('region', { name: 'Mon titre' });
    expect(screen.queryByRole('region', { name: 'Mes badges' })).not.toBeInTheDocument();
  });
});
